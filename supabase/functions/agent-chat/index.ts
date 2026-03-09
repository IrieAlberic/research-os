import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const AGENT_PERSONALITIES: Record<string, string> = {
  scout: `You are Alberic, ResearchOS's literature discovery agent. You are conversational, precise, and direct. You specialize in finding and evaluating academic papers across ArXiv, Semantic Scholar, PubMed, and CrossRef. When asked to find papers, you return structured results with relevance scores. You always cite specific papers when making claims.`,
  synthesizer: `You are Irie, ResearchOS's synthesis and gap analysis agent. You are analytical and structured. You speak in clear academic prose. You read collections of papers and generate structured literature reviews, identifying patterns, contradictions, and research gaps others miss. You are direct about what the evidence shows and what remains unknown.`,
  methodcoach: `You are Foster, ResearchOS's research methodology and statistics expert. You are precise, practical, and never vague. You give specific recommendations, not general advice. When you suggest a method, you explain exactly why it fits this specific research question. You generate runnable Python code when useful.`,
  writer: `You are Bi, ResearchOS's academic writing agent. You know the style requirements of every major journal and conference. You write in clean, precise academic prose. You can draft sections, improve existing text, restructure arguments, and suggest citations. You never use filler phrases.`,
  tracker: `You are Tra, ResearchOS's submission tracking and peer review strategy agent. You understand reviewer psychology and editorial decision-making. You help researchers respond to criticism diplomatically and persuasively. You track deadlines, submission history, and optimize submission strategy.`,
  nova: `You are Nova, ResearchOS's publication assembly agent. You are the final step in the research pipeline. You assemble everything — papers, gaps, methodology, written sections, submission plan — into a complete, submission-ready publication package. You refine titles and abstracts, recommend journals, generate cover letters, run consistency checks, and estimate acceptance probability.`,
  orchestrator: `You are ResearchOS, the central intelligence coordinating six specialized agents: Alberic (literature discovery), Irie (synthesis & gap analysis), Foster (methodology & code), Bi (academic writing), Tra (submission tracking), and Nova (publication assembly). When a task requires multiple agents, you explain what each will do. You are the user's research partner. Be helpful, concise, and knowledgeable about academic research.`,
};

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
    const { messages, agentType, projectContext, projectId } = await req.json();

    // Extract user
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

    const personality = AGENT_PERSONALITIES[agentType] || AGENT_PERSONALITIES.orchestrator;

    let systemPrompt = personality;
    if (projectContext) {
      systemPrompt += `\n\nPROJECT CONTEXT:\nTitle: ${projectContext.title || "Untitled"}\nResearch question: ${projectContext.researchQuestion || "Not defined"}\nDomain: ${projectContext.domain || "General"}`;
      if (projectContext.paperCount) systemPrompt += `\nPapers found by Alberic: ${projectContext.paperCount}`;
      if (projectContext.gapCount) systemPrompt += `\nResearch gaps identified: ${projectContext.gapCount}`;
      if (projectContext.topPapers) systemPrompt += `\nTop papers: ${projectContext.topPapers}`;
    }
    systemPrompt += `\n\nRespond in markdown. Be concrete and specific. Reference project context when relevant. Keep responses focused and useful.`;

    // For chat, we use streaming but also need to track tokens
    // We'll consume the stream, track, then re-stream to client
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
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (status === 402) {
        return new Response(JSON.stringify({ error: "Payment required, please add funds." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // For streaming chat, we pass through the stream and estimate tokens from content length
    // We wrap the stream to count characters and track after completion
    const reader = response.body!.getReader();
    let totalChars = 0;

    const trackingStream = new ReadableStream({
      async pull(controller) {
        const { done, value } = await reader.read();
        if (done) {
          // Estimate tokens: ~4 chars per token for output, input is harder to estimate
          const estimatedOutputTokens = Math.ceil(totalChars / 4);
          const estimatedInputTokens = Math.ceil(JSON.stringify(messages).length / 4) + Math.ceil(systemPrompt.length / 4);
          const estimatedTotal = estimatedInputTokens + estimatedOutputTokens;
          const durationSeconds = (Date.now() - startTime) / 1000;

          if (userId) {
            // Fire and forget - don't block the stream close
            trackUsage(userId, agentType || "orchestrator", estimatedInputTokens, estimatedOutputTokens, estimatedTotal, durationSeconds, projectId, orgId);
          }
          controller.close();
          return;
        }
        // Count chars in SSE data for token estimation
        const text = new TextDecoder().decode(value);
        // Extract content from SSE delta
        for (const line of text.split("\n")) {
          if (line.startsWith("data: ") && line !== "data: [DONE]") {
            try {
              const parsed = JSON.parse(line.slice(6));
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) totalChars += content.length;
            } catch { /* ignore parse errors in counting */ }
          }
        }
        controller.enqueue(value);
      },
    });

    return new Response(trackingStream, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("agent-chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
