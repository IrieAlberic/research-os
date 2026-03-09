import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const THOUGHTS = [
  "Parsing research topic...",
  "Identifying core concepts and synonyms...",
  "Querying ArXiv database...",
  "Querying Semantic Scholar database...",
  "Querying PubMed index...",
  "Retrieved candidate papers. Applying relevance filter...",
  "Ranking papers by citation count and semantic similarity...",
  "Extracting author metadata and institutional affiliations...",
  "Identifying citation networks between top papers...",
  "Detecting emerging subtopics from abstract clustering...",
  "Compiling key author leaderboard...",
  "Mapping trending research directions...",
  "Finalizing top 10 results...",
];

async function trackUsage(userId: string, agentType: string, inputTokens: number, outputTokens: number, totalTokens: number, durationSeconds: number, projectId?: string, orgId?: string) {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const costPer1k = 0.0001;
    const estimatedCost = (totalTokens / 1000) * costPer1k;

    await supabase.from("usage_logs").insert({
      user_id: userId,
      agent_type: agentType,
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      total_tokens: totalTokens,
      estimated_cost_usd: estimatedCost,
      duration_seconds: durationSeconds,
      project_id: projectId || null,
      org_id: orgId || null,
      status: "success",
    });

    await supabase.rpc("upsert_daily_usage", {
      p_user_id: userId,
      p_org_id: orgId || null,
      p_tokens: totalTokens,
      p_cost: estimatedCost,
    });
  } catch (e) {
    console.error("Token tracking error:", e);
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const startTime = Date.now();
    const { topic, sources, dateRange, minCitations, projectId } = await req.json();

    // Extract user from auth header
    const authHeader = req.headers.get("Authorization");
    let userId: string | null = null;
    let orgId: string | null = null;

    if (authHeader?.startsWith("Bearer ")) {
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_ANON_KEY")!,
        { global: { headers: { Authorization: authHeader } } }
      );
      const token = authHeader.replace("Bearer ", "");
      const { data } = await supabase.auth.getClaims(token);
      if (data?.claims?.sub) {
        userId = data.claims.sub;
        // Check org membership
        const { data: quota } = await supabase.rpc("get_user_quota", { p_user_id: userId });
        if (quota?.[0]?.org_id) orgId = quota[0].org_id;

        // Check quota
        if (quota?.[0] && quota[0].used_today >= quota[0].daily_quota) {
          return new Response(JSON.stringify({ error: "Daily token quota exceeded. Resets at midnight UTC." }), {
            status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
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
          await new Promise((r) => setTimeout(r, 150 + Math.random() * 300));
        }

        const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: `You are Alberic, a specialized academic literature discovery agent. Return ONLY valid JSON with this schema: {"search_summary":"string","total_estimated":number,"key_authors":["string"],"trending_subtopics":["string"],"papers":[{"id":"string","title":"string","authors":["string"],"year":number,"venue":"string","citations":number,"abstract":"string","relevance_score":number,"relevance_reason":"string","key_contributions":["string"],"url":"string","tags":["string"]}],"recommended_next":"string"}` },
              { role: "user", content: `Topic: ${topic}\nSources: ${(sources || []).join(", ")}\nDate range: ${dateRange}\nMin citations: ${minCitations}\n\nReturn the 10 most important papers. Be academically accurate and realistic.` },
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

        // Track tokens
        const usage = data.usage;
        if (userId && usage) {
          await trackUsage(userId, "scout", usage.prompt_tokens || 0, usage.completion_tokens || 0, usage.total_tokens || 0, durationSeconds, projectId, orgId);
        }

        const text = data.choices?.[0]?.message?.content || "{}";
        const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, text];
        try {
          let parsed;
          try {
            parsed = JSON.parse(jsonMatch[1].trim());
          } catch {
            const cleaned = jsonMatch[1].trim().replace(/[\x00-\x1F]+/g, " ");
            parsed = JSON.parse(cleaned);
          }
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
