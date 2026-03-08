import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const THOUGHTS = [
  "Parsing reviewer comments...",
  "Identifying distinct concerns across reviewers...",
  "Classifying concerns by type...",
  "Assessing severity and required effort per concern...",
  "Drafting diplomatic framing strategy...",
  "Writing response to Reviewer 1...",
  "Writing response to Reviewer 2...",
  "Crafting cover letter to editor...",
  "Compiling revision summary...",
  "Verifying tone consistency across all responses...",
  "Finalizing reviewer response package...",
];

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { reviewerComments, paperContext } = await req.json();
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
              { role: "system", content: `You are Tracker, an expert in academic peer review response strategy. Return ONLY valid JSON: {"editor_letter":"string","responses":[{"reviewer":"string","comment":"string","response":"string","revision":"string"}],"revision_summary":"string","strategy_notes":"string"}` },
              { role: "user", content: `Reviewer comments: ${reviewerComments}\nPaper context: ${paperContext}` },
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
