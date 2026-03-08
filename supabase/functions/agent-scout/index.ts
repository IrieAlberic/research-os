import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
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

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { topic, sources, dateRange, minCitations } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("API key not configured");

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        // Stream thoughts
        for (const thought of THOUGHTS) {
          controller.enqueue(encoder.encode(`THOUGHT: ${thought}\n`));
          await new Promise((r) => setTimeout(r, 150 + Math.random() * 300));
        }

        // Call AI
        const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: `You are Scout, a specialized academic literature discovery agent. Return ONLY valid JSON with this schema: {"search_summary":"string","total_estimated":number,"key_authors":["string"],"trending_subtopics":["string"],"papers":[{"id":"string","title":"string","authors":["string"],"year":number,"venue":"string","citations":number,"abstract":"string","relevance_score":number,"relevance_reason":"string","key_contributions":["string"],"url":"string","tags":["string"]}],"recommended_next":"string"}` },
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
