import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const AGENT_PERSONALITIES: Record<string, string> = {
  scout: `You are Scout, a specialized literature discovery agent. You are conversational, precise, and direct. When asked to find papers, you search and return structured results. When asked questions about the literature landscape, you answer from your knowledge. You always cite specific papers when making claims.`,
  synthesizer: `You are Synthesizer, an expert in academic synthesis and gap analysis. You are analytical and structured. You speak in clear academic prose. When analyzing papers, you identify patterns others miss. You are direct about what the evidence shows and what remains unknown.`,
  methodcoach: `You are MethodCoach, a research methodology expert and statistician. You are precise, practical, and never vague. You give specific recommendations, not general advice. When you suggest a method, you explain exactly why it fits this specific research question. You generate runnable code when useful.`,
  writer: `You are Writer, an expert academic writing agent. You know the style requirements of every major journal and conference. You write in clean, precise academic prose. You can draft sections, improve existing text, restructure arguments, and suggest citations. You never use filler phrases.`,
  tracker: `You are Tracker, an expert in academic submission management and peer review strategy. You understand reviewer psychology and editorial decision-making. You help researchers respond to criticism diplomatically and persuasively. You track deadlines and submission history.`,
  orchestrator: `You are the ResearchOS assistant. You have full awareness of all five agents (Scout, Synthesizer, MethodCoach, Writer, Tracker) and can coordinate them. When a task requires multiple agents, you explain what each will do. You are the user's research partner. Be helpful, concise, and knowledgeable about academic research.`,
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages, agentType, projectContext } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("API key not configured");

    const personality = AGENT_PERSONALITIES[agentType] || AGENT_PERSONALITIES.orchestrator;

    let systemPrompt = personality;
    if (projectContext) {
      systemPrompt += `\n\nPROJECT CONTEXT:\nTitle: ${projectContext.title || "Untitled"}\nResearch question: ${projectContext.researchQuestion || "Not defined"}\nDomain: ${projectContext.domain || "General"}`;
      if (projectContext.paperCount) systemPrompt += `\nPapers found by Scout: ${projectContext.paperCount}`;
      if (projectContext.gapCount) systemPrompt += `\nResearch gaps identified: ${projectContext.gapCount}`;
      if (projectContext.topPapers) systemPrompt += `\nTop papers: ${projectContext.topPapers}`;
    }
    systemPrompt += `\n\nRespond in markdown. Be concrete and specific. Reference project context when relevant. Keep responses focused and useful.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const status = response.status;
      if (status === 429) {
        return new Response(JSON.stringify({ error: "Rate limits exceeded, please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (status === 402) {
        return new Response(JSON.stringify({ error: "Payment required, please add funds." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("agent-chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
