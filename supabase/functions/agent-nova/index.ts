import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const THOUGHTS = [
  "Loading outputs from all previous agents...",
  "Analyzing paper title for publication readiness...",
  "Refining abstract structure and word count...",
  "Extracting and validating keywords...",
  "Evaluating journal fit based on topic, methodology, and scope...",
  "Running consistency check across all sections...",
  "Checking citation format consistency...",
  "Verifying section word counts match target venue guidelines...",
  "Identifying missing elements before submission...",
  "Drafting cover letter to editor...",
  "Building submission checklist...",
  "Estimating acceptance probability...",
  "Generating strengthening suggestions...",
  "Assembling final publication package...",
];

async function trackUsage(userId: string, agentType: string, inputTokens: number, outputTokens: number, totalTokens: number, durationSeconds: number, projectId?: string, orgId?: string) {
  try {
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const costPer1k = 0.0001;
    const estimatedCost = (totalTokens / 1000) * costPer1k;
    await supabase.from("usage_logs").insert({
      user_id: userId, agent_type: agentType, input_tokens: inputTokens, output_tokens: outputTokens,
      total_tokens: totalTokens, estimated_cost_usd: estimatedCost, duration_seconds: durationSeconds,
      project_id: projectId || null, org_id: orgId || null, status: "success",
    });
    await supabase.rpc("upsert_daily_usage", { p_user_id: userId, p_org_id: orgId || null, p_tokens: totalTokens, p_cost: estimatedCost });
  } catch (e) { console.error("Token tracking error:", e); }
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const startTime = Date.now();
    const { projectId, papers, gaps, methodology, sections, submissions, targetJournal } = await req.json();

    const authHeader = req.headers.get("Authorization");
    let userId: string | null = null;
    let orgId: string | null = null;
    if (authHeader?.startsWith("Bearer ")) {
      const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
      const token = authHeader.replace("Bearer ", "");
      const { data } = await supabase.auth.getClaims(token);
      if (data?.claims?.sub) {
        userId = data.claims.sub;
        const { data: quota } = await supabase.rpc("get_user_quota", { p_user_id: userId });
        if (quota?.[0]?.org_id) orgId = quota[0].org_id;
        if (quota?.[0] && quota[0].used_today >= quota[0].daily_quota) {
          return new Response(JSON.stringify({ error: "Daily token quota exceeded." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        }
      }
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("API key not configured");

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        for (const thought of THOUGHTS) {
          controller.enqueue(encoder.encode(`THOUGHT: ${thought}\n`));
          await new Promise((r) => setTimeout(r, 200 + Math.random() * 400));
        }

        const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              {
                role: "system",
                content: `You are Nova, the publication assembly agent of ResearchOS. You receive all outputs from the 5 previous agents and assemble them into a complete, submission-ready publication package.

Return ONLY valid JSON with this schema:
{
  "refined_title": "string",
  "refined_abstract": { "text": "string", "word_count": number },
  "keywords": ["string"],
  "journal_recommendation": { "name": "string", "impact_factor": number, "rationale": "string", "fit_score": number },
  "cover_letter": "string",
  "consistency_check": { "passed": boolean, "issues": ["string"] },
  "citation_check": { "format_consistent": boolean, "total_citations": number, "issues": ["string"] },
  "section_word_counts": [{ "section": "string", "current": number, "target": number, "status": "ok|over|under" }],
  "missing_elements": ["string"],
  "submission_checklist": [{ "item": "string", "status": "done|pending|missing" }],
  "acceptance_probability": number,
  "strengthening_suggestions": ["string"],
  "package_status": "ready|needs_revision"
}`
              },
              {
                role: "user",
                content: `Target journal: ${targetJournal || "best fit"}
Papers found: ${JSON.stringify(papers || [])}
Research gaps: ${JSON.stringify(gaps || [])}
Methodology: ${JSON.stringify(methodology || {})}
Written sections: ${JSON.stringify(sections || [])}
Submission history: ${JSON.stringify(submissions || [])}`
              },
            ],
          }),
        });

        if (!response.ok) {
          const status = response.status;
          controller.enqueue(encoder.encode(`ERROR: ${status === 429 ? "Rate limit exceeded" : status === 402 ? "Credits exhausted" : "AI gateway error"}\n`));
          controller.close();
          return;
        }

        const data = await response.json();
        const durationSeconds = (Date.now() - startTime) / 1000;
        if (userId && data.usage) {
          await trackUsage(userId, "nova", data.usage.prompt_tokens || 0, data.usage.completion_tokens || 0, data.usage.total_tokens || 0, durationSeconds, projectId, orgId);
        }

        const text = data.choices?.[0]?.message?.content || "{}";
        const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, text];
        try {
          let parsed;
          try { parsed = JSON.parse(jsonMatch[1].trim()); } catch { parsed = JSON.parse(jsonMatch[1].trim().replace(/[\x00-\x1F]+/g, " ")); }
          controller.enqueue(encoder.encode(`RESULT: ${JSON.stringify(parsed)}\n`));
        } catch (e) {
          controller.enqueue(encoder.encode(`ERROR: Failed to parse AI response\n`));
        }
        controller.close();
      },
    });

    return new Response(stream, { headers: { ...corsHeaders, "Content-Type": "text/plain; charset=utf-8" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
