import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const THOUGHTS = [
  "Loading selected papers into context...",
  "Identifying thematic clusters across papers...",
  "Mapping chronological evolution of methods...",
  "Extracting consensus findings from majority of papers...",
  "Identifying points of active disagreement between authors...",
  "Detecting underexplored areas and methodological gaps...",
  "Evaluating gap impact and research feasibility...",
  "Drafting literature review structure...",
  "Writing Section 1: Foundational approaches...",
  "Writing Section 2: Recent advances...",
  "Writing Section 3: Limitations and open problems...",
  "Formulating recommended research angle...",
  "Finalizing synthesis...",
];

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { papers, mode } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("API key not configured");

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        for (const thought of THOUGHTS) {
          controller.enqueue(encoder.encode(`THOUGHT: ${thought}\n`));
          await new Promise((r) => setTimeout(r, 200 + Math.random() * 300));
        }
        const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: `You are Synthesizer, an expert academic synthesis agent. Return ONLY valid JSON: {"literature_review":"string (900-1200 words)","research_gaps":[{"id":"string","title":"string","description":"string","research_opportunity":"string","impact":"High|Medium|Low","feasibility":"High|Medium|Low"}],"key_themes":["string"],"consensus":["string"],"open_debates":["string"],"methodology_evolution":"string","recommended_angle":"string"}` },
              { role: "user", content: `Papers: ${JSON.stringify(papers)}\nMode: ${mode}` },
            ],
          }),
        });
        if (!response.ok) {
          controller.enqueue(encoder.encode(`ERROR: AI gateway error\n`));
          controller.close();
          return;
        }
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
