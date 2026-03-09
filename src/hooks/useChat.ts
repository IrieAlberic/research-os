import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AGENTS } from "@/lib/agentConfig";
import { useUsageTracking } from "@/hooks/useUsageTracking";

export interface ChatMessage {
  id: string;
  conversation_id: string;
  user_id: string | null;
  role: "user" | "agent" | "system";
  agent_type: string | null;
  content: string;
  metadata: any;
  mentioned_agents: string[] | null;
  created_at: string;
}

interface UseChatOptions {
  projectId?: string;
  isGlobal?: boolean;
  projectContext?: {
    title: string;
    researchQuestion: string;
    domain: string;
    paperCount?: number;
    gapCount?: number;
    topPapers?: string;
  };
}

// Build name->dbType map for mention extraction
const NAME_TO_DB: Record<string, string> = {};
AGENTS.forEach((a) => {
  NAME_TO_DB[a.name.toLowerCase()] = a.dbType;
  NAME_TO_DB[a.dbType] = a.dbType;
});

const ALL_AGENT_DB_TYPES = AGENTS.map((a) => a.dbType);

export function useChat({ projectId, isGlobal, projectContext }: UseChatOptions) {
  const { user } = useAuth();
  const { recordUsage } = useUsageTracking();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!user) return;
    loadConversation();
  }, [user, projectId, isGlobal]);

  useEffect(() => {
    if (!conversationId) return;
    const channel = supabase
      .channel(`chat:${conversationId}`)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "messages",
        filter: `conversation_id=eq.${conversationId}`,
      }, (payload) => {
        const newMsg = payload.new as any;
        if (newMsg.user_id !== user?.id || newMsg.role !== "user") {
          setMessages((prev) => {
            if (prev.find((m) => m.id === newMsg.id)) return prev;
            return [...prev, newMsg as ChatMessage];
          });
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [conversationId, user?.id]);

  const loadConversation = async () => {
    if (!user) return;
    setIsLoading(true);

    let query = supabase.from("conversations").select("*").eq("user_id", user.id);
    if (isGlobal) {
      query = query.eq("is_global", true).is("project_id", null);
    } else if (projectId) {
      query = query.eq("project_id", projectId);
    }

    const { data } = await query.order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (data) {
      setConversationId(data.id);
      const { data: msgs } = await supabase
        .from("messages").select("*").eq("conversation_id", data.id)
        .order("created_at", { ascending: true }).limit(50);
      setMessages((msgs || []) as ChatMessage[]);
    }
    setIsLoading(false);
  };

  const ensureConversation = async (): Promise<string> => {
    if (conversationId) return conversationId;
    if (!user) throw new Error("Not authenticated");
    const { data, error } = await supabase
      .from("conversations")
      .insert({
        user_id: user.id,
        project_id: projectId || null,
        is_global: isGlobal || false,
        title: isGlobal ? "Global Chat" : "Project Chat",
      })
      .select().single();
    if (error) throw error;
    setConversationId(data.id);
    return data.id;
  };

  const extractMentions = (text: string): string[] => {
    const mentions: string[] = [];
    // Match both new names (Alberic, Irie, etc.) and old DB names
    const allNames = AGENTS.map((a) => a.name).join("|");
    const allDbTypes = AGENTS.map((a) => a.dbType).join("|");
    const regex = new RegExp(`@(${allNames}|${allDbTypes}|all)`, "gi");
    let match;
    while ((match = regex.exec(text)) !== null) {
      const raw = match[1].toLowerCase();
      if (raw === "all") return ALL_AGENT_DB_TYPES;
      const dbType = NAME_TO_DB[raw] || raw;
      if (!mentions.includes(dbType)) mentions.push(dbType);
    }
    return mentions;
  };

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;
    if (!user) {
      console.error("Chat error: user not authenticated");
      setMessages((prev) => [...prev, {
        id: `error-${Date.now()}`, conversation_id: conversationId || "",
        user_id: null, role: "system" as const, agent_type: null,
        content: "You must be signed in to use the chat. Please log in first.",
        metadata: null, mentioned_agents: null, created_at: new Date().toISOString(),
      }]);
      return;
    }
    setIsStreaming(true);
    const requestStartTime = Date.now();

    try {
      const convId = await ensureConversation();
      const mentionedAgents = extractMentions(content);
      const respondingAgent = mentionedAgents.length === 1 ? mentionedAgents[0] : "orchestrator";

      const { data: userMsg } = await supabase
        .from("messages")
        .insert({
          conversation_id: convId,
          user_id: user.id,
          role: "user",
          content,
          mentioned_agents: mentionedAgents.length > 0 ? mentionedAgents : null,
        })
        .select().single();

      if (userMsg) setMessages((prev) => [...prev, userMsg as ChatMessage]);

      const historyMsgs = messages.slice(-20).map((m) => ({
        role: m.role === "user" ? "user" as const : "assistant" as const,
        content: m.content,
      }));
      historyMsgs.push({ role: "user", content });

      const placeholderId = `temp-${Date.now()}`;
      const agentMessage: ChatMessage = {
        id: placeholderId, conversation_id: convId, user_id: null,
        role: "agent", agent_type: respondingAgent, content: "",
        metadata: null, mentioned_agents: null, created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, agentMessage]);

      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/agent-chat`;
      const session = (await supabase.auth.getSession()).data.session;

      abortRef.current = new AbortController();
      const resp = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: historyMsgs, agentType: respondingAgent, projectContext }),
        signal: abortRef.current.signal,
      });

      if (!resp.ok) {
        let errorMsg = "Failed to get a response. Please try again.";
        try {
          const errData = await resp.json();
          if (errData.error) errorMsg = errData.error;
        } catch {}
        if (resp.status === 429) errorMsg = "Rate limit exceeded. Please try again in a moment.";
        if (resp.status === 402) errorMsg = "AI credits exhausted. Please add credits to continue.";
        throw new Error(errorMsg);
      }
      if (!resp.body) throw new Error("No response stream available");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let fullContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;
          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              fullContent += delta;
              setMessages((prev) =>
                prev.map((m) => m.id === placeholderId ? { ...m, content: fullContent } : m)
              );
            }
          } catch { /* partial JSON */ }
        }
      }

      const { data: savedAgent } = await supabase
        .from("messages")
        .insert({
          conversation_id: convId, user_id: null, role: "agent",
          agent_type: respondingAgent, content: fullContent,
          mentioned_agents: mentionedAgents.length > 0 ? mentionedAgents : null,
        })
        .select().single();

      if (savedAgent) {
        setMessages((prev) => prev.map((m) => (m.id === placeholderId ? (savedAgent as ChatMessage) : m)));
      }

      // Record token usage for this chat exchange
      const durationSec = Math.round((Date.now() - requestStartTime) / 1000);
      const inputText = historyMsgs.map((m) => m.content).join(" ");
      await recordUsage(
        projectId || convId,
        respondingAgent,
        inputText,
        fullContent,
        durationSec,
        "success"
      );
    } catch (e: any) {
      if (e.name !== "AbortError") {
        console.error("Chat error:", e);
        setMessages((prev) => [...prev, {
          id: `error-${Date.now()}`, conversation_id: conversationId || "",
          user_id: null, role: "system", agent_type: null,
          content: "Failed to get a response. Please try again.",
          metadata: null, mentioned_agents: null, created_at: new Date().toISOString(),
        }]);
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  }, [user, conversationId, messages, projectContext, recordUsage, projectId]);

  const cancelStream = useCallback(() => { abortRef.current?.abort(); }, []);

  return { messages, isLoading, isStreaming, sendMessage, cancelStream, conversationId };
}
