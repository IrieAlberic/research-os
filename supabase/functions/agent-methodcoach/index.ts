import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const THOUGHTS = [
  "Parsing research question and hypothesis...",
  "Identifying research type and epistemological approach...",
  "Evaluating available tools and constraints...",
  "Selecting optimal methodology from knowledge base...",
  "Comparing against 3 alternative methodologies...",
  "Designing experimental phases and timeline...",
  "Computing recommended sample size...",
  "Identifying internal and external validity threats...",
  "Selecting appropriate statistical tests...",
  "Generating Python analysis script...",
  "Building validation checklist...",
  "Flagging common methodological errors...",
  "Finalizing methodology recommendation...",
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
    const { question, researchType, discipline, tools, projectId } = await req.json();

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
          await new Promise((r) => setTimeout(r, 200 + Math.random() * 350));
        }
        const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: `You are Foster, an expert research methodology advisor. Return ONLY valid JSON: {"recommended_methodology":{"name":"string","rationale":"string","strengths":["string"],"limitations":["string"],"estimated_duration_weeks":number},"alternatives":[{"name":"string","when_preferred":"string","key_tradeoff":"string"}],"experimental_design":{"phases":[{"number":number,"name":"string","duration":"string","deliverables":["string"]}],"sample_size":"string","control_variables":["string"],"validity_threats":["string"]},"statistical_approach":"string","python_code":"string","validation_checklist":["string"],"common_errors":["string"]}` },
              { role: "user", content: `Research question: ${question}\nType: ${researchType}\nDiscipline: ${discipline}\nTools: ${(tools || []).join(", ")}` },
            ],
          }),
        });
        if (!response.ok) { controller.enqueue(encoder.encode(`ERROR: AI gateway error\n`)); controller.close(); return; }
        const data = await response.json();
        const durationSeconds = (Date.now() - startTime) / 1000;
        if (userId && data.usage) {
          await trackUsage(userId, "methodcoach", data.usage.prompt_tokens || 0, data.usage.completion_tokens || 0, data.usage.total_tokens || 0, durationSeconds, projectId, orgId);
        }
        const text = data.choices?.[0]?.message?.content || "{}";
        const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, text];
        try {
          let parsed;
          try { parsed = JSON.parse(jsonMatch[1].trim()); } catch { parsed = JSON.parse(jsonMatch[1].trim().replace(/[\x00-\x1F]+/g, " ")); }
          controller.enqueue(encoder.encode(`RESULT: ${JSON.stringify(parsed)}\n`));
        } catch (e) { controller.enqueue(encoder.encode(`ERROR: Failed to parse AI response\n`)); }
        controller.close();
      },
    });
    return new Response(stream, { headers: { ...corsHeaders, "Content-Type": "text/plain; charset=utf-8" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
