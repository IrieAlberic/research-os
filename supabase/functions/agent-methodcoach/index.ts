import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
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

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { question, researchType, discipline, tools } = await req.json();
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
              { role: "system", content: `You are MethodCoach, an expert research methodology advisor. Return ONLY valid JSON: {"recommended_methodology":{"name":"string","rationale":"string","strengths":["string"],"limitations":["string"],"estimated_duration_weeks":number},"alternatives":[{"name":"string","when_preferred":"string","key_tradeoff":"string"}],"experimental_design":{"phases":[{"number":number,"name":"string","duration":"string","deliverables":["string"]}],"sample_size":"string","control_variables":["string"],"validity_threats":["string"]},"statistical_approach":"string","python_code":"string","validation_checklist":["string"],"common_errors":["string"]}` },
              { role: "user", content: `Research question: ${question}\nType: ${researchType}\nDiscipline: ${discipline}\nTools: ${(tools || []).join(", ")}` },
            ],
          }),
        });
        if (!response.ok) { controller.enqueue(encoder.encode(`ERROR: AI gateway error\n`)); controller.close(); return; }
        const data = await response.json();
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
