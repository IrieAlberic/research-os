import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const THOUGHTS = [
  "Loading section context and research notes...",
  "Analyzing target venue style and formatting requirements...",
  "Reviewing accepted papers for register and tone...",
  "Structuring section outline...",
  "Drafting opening paragraph...",
  "Building argumentation arc...",
  "Integrating citation markers at relevant claims...",
  "Expanding body paragraphs to meet word count target...",
  "Checking logical transitions between paragraphs...",
  "Refining vocabulary for target venue register...",
  "Verifying section meets venue's typical structure...",
  "Generating suggested citation list...",
  "Finalizing section...",
];

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { section, journal, style, context, wordCount } = await req.json();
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
              { role: "system", content: `You are Writer, an expert academic writing agent. Return ONLY valid JSON: {"section":"string","content":"string (publication-ready text, meet the requested word count)","word_count":number,"suggested_citations":["string"],"structural_notes":"string","venue_fit":number,"venue_fit_notes":"string","improvement_suggestions":["string"]}` },
              { role: "user", content: `Section: ${section}\nTarget venue: ${journal}\nStyle: ${style}\nContext/notes: ${context}\nWord count: ${wordCount}` },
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
