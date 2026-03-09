import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Plus, FolderOpen, X, Download, Trash2, MessageSquare, Play, Upload, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppShell } from "@/components/AppShell";
import { SEOHead } from "@/components/SEOHead";
import { useChat } from "@/hooks/useChat";
import { ChatMessageItem, TypingIndicator } from "@/components/chat/ChatMessageItem";
import { ChatComposer } from "@/components/chat/ChatComposer";
import { AGENTS } from "@/lib/agentConfig";
import { formatDistanceToNow } from "date-fns";

export default function ChatPage() {
  const { id: projectId } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isGlobal = !projectId;

  const [project, setProject] = useState<any>(null);
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [contextTab, setContextTab] = useState<"global" | "projects">(isGlobal ? "global" : "projects");
  const [dismissedBanner, setDismissedBanner] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  // Load project if in project context
  useEffect(() => {
    if (!projectId) return;
    supabase.from("projects").select("*").eq("id", projectId).single().then(({ data }) => {
      if (data) setProject(data);
    });
    const dismissed = localStorage.getItem(`chat-banner-${projectId}`);
    if (dismissed) setDismissedBanner(true);
  }, [projectId]);

  // Load conversations
  useEffect(() => {
    if (!user) return;
    const loadConvs = async () => {
      let query = supabase.from("conversations").select("*").eq("user_id", user.id);
      if (contextTab === "global") {
        query = query.eq("is_global", true);
      }
      const { data } = await query.order("created_at", { ascending: false }).limit(50);
      setConversations(data || []);
    };
    loadConvs();
  }, [user, contextTab]);

  const projectContext = project ? {
    title: project.name,
    researchQuestion: project.research_question || "",
    domain: project.domain || "",
  } : undefined;

  const { messages, isLoading, isStreaming, sendMessage, conversationId } = useChat({
    projectId,
    isGlobal,
    projectContext,
  });

  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  const dismissBanner = () => {
    setDismissedBanner(true);
    if (projectId) localStorage.setItem(`chat-banner-${projectId}`, "1");
  };

  const streamingAgent = isStreaming
    ? messages[messages.length - 1]?.agent_type || "orchestrator"
    : null;

  const showEmpty = messages.length === 0 && !isLoading;
  const suggestedPrompts = t("chat.suggestedPrompts", { returnObjects: true }) as string[];

  // Group conversations by date
  const groupConversations = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const groups: { label: string; items: any[] }[] = [
      { label: t("chat.today"), items: [] },
      { label: t("chat.yesterday"), items: [] },
      { label: t("chat.thisWeek"), items: [] },
    ];

    conversations.forEach((c) => {
      const d = new Date(c.created_at);
      if (d >= today) groups[0].items.push(c);
      else if (d >= yesterday) groups[1].items.push(c);
      else groups[2].items.push(c);
    });

    return groups.filter((g) => g.items.length > 0);
  };

  const insertMentionToComposer = (agentName: string) => {
    // We'll handle this by focusing the composer - for now just a placeholder
    const event = new CustomEvent("insert-mention", { detail: agentName });
    window.dispatchEvent(event);
  };

  return (
    <AppShell>
      <SEOHead title="Chat — ResearchOS" noindex />
      <div className="flex h-[calc(100vh-48px)] lg:h-screen overflow-hidden">
        {/* Left Column: Conversation History */}
        <div className={`${historyOpen ? "fixed inset-0 z-40 bg-bg-base lg:relative lg:inset-auto lg:z-auto" : "hidden"} lg:flex flex-col w-[240px] min-w-[240px] border-r border-border-subtle bg-bg-surface`}>
          {/* New conversation button */}
          <div className="p-3">
            <button
              onClick={() => {
                // Reset conversation - navigate fresh
                if (projectId) navigate(`/project/${projectId}/chat`);
                else navigate("/chat");
                window.location.reload();
              }}
              className="w-full flex items-center justify-center gap-2 h-9 bg-bg-elevated border border-border-default rounded-lg text-body-sm text-text-primary hover:bg-bg-overlay transition-fast"
            >
              <Plus className="w-3.5 h-3.5" />
              {t("chat.newConversation")}
            </button>
          </div>

          {/* Context switcher */}
          <div className="px-3 pb-3">
            <div className="flex bg-bg-overlay rounded-md p-0.5">
              <button
                onClick={() => setContextTab("global")}
                className={`flex-1 text-center py-1.5 rounded text-micro font-medium transition-fast ${contextTab === "global" ? "bg-bg-elevated text-text-primary" : "text-text-muted"}`}
              >
                {t("chat.globalTab")}
              </button>
              <button
                onClick={() => setContextTab("projects")}
                className={`flex-1 text-center py-1.5 rounded text-micro font-medium transition-fast ${contextTab === "projects" ? "bg-bg-elevated text-text-primary" : "text-text-muted"}`}
              >
                {t("chat.projectsTab")}
              </button>
            </div>
          </div>

          {/* Conversation list */}
          <div className="flex-1 overflow-y-auto px-2">
            {conversations.length === 0 ? (
              <p className="text-micro text-text-muted text-center px-3 py-6">{t("chat.noConversations")}</p>
            ) : (
              groupConversations().map((group) => (
                <div key={group.label} className="mb-3">
                  <p className="text-[10px] uppercase tracking-label text-text-muted px-2 py-1.5 font-medium">{group.label}</p>
                  {group.items.map((conv) => (
                    <button
                      key={conv.id}
                      onClick={() => setActiveConvId(conv.id)}
                      className={`w-full text-left px-2.5 py-2 rounded-md transition-fast ${
                        activeConvId === conv.id || conversationId === conv.id
                          ? "bg-bg-elevated border-l-2 border-accent"
                          : "hover:bg-bg-overlay"
                      }`}
                    >
                      <p className="text-body-sm font-medium text-text-primary truncate">
                        {conv.title || "New conversation"}
                      </p>
                      <p className="text-[11px] text-text-muted truncate">
                        {conv.is_global ? "Global" : conv.project_id ? "Project" : "Global"} · {formatDistanceToNow(new Date(conv.created_at), { addSuffix: true })}
                      </p>
                    </button>
                  ))}
                </div>
              ))
            )}
          </div>

          {/* Close button on mobile */}
          <button
            onClick={() => setHistoryOpen(false)}
            className="lg:hidden absolute top-3 right-3 text-text-muted"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Center Column: Active Conversation */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Conversation header */}
          <div className="h-[52px] flex items-center justify-between px-4 lg:px-6 border-b border-border-subtle shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setHistoryOpen(true)}
                className="lg:hidden text-text-muted"
              >
                <MessageSquare className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <p className="text-body-sm font-medium text-text-primary truncate">
                  {isGlobal ? t("nav.chat") : project?.name || t("nav.chat")}
                </p>
                <p className="text-[11px] text-text-muted truncate">
                  {isGlobal
                    ? t("chat.globalSubtitle")
                    : t("chat.projectSubtitle", { name: project?.name || "" })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="h-7 px-2.5 text-micro text-text-muted hover:text-text-primary transition-fast flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t("chat.export")}</span>
              </button>
              <button className="h-7 px-2.5 text-micro text-text-muted hover:text-text-primary transition-fast flex items-center gap-1.5">
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t("chat.clear")}</span>
              </button>
            </div>
          </div>

          {/* Message area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto">
            <div className="max-w-[760px] mx-auto px-4 lg:px-10 py-6">
              {/* Project context banner */}
              {projectId && !dismissedBanner && (
                <div className="bg-bg-elevated border border-border-subtle rounded-lg px-4 py-2.5 mb-6 flex items-center gap-3">
                  <FolderOpen className="w-4 h-4 text-text-muted shrink-0" />
                  <p className="text-body-sm text-text-secondary flex-1">{t("chat.projectContextBanner")}</p>
                  <button onClick={dismissBanner} className="text-text-muted hover:text-text-primary transition-fast">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Empty state */}
              {showEmpty && (
                <div className="flex flex-col items-center justify-center py-20">
                  {/* Agent avatar stack */}
                  <div className="flex -space-x-2 mb-4">
                    {AGENTS.map((agent) => (
                      <div
                        key={agent.key}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-medium border-2 border-bg-surface"
                        style={{ backgroundColor: `${agent.color}20`, color: agent.color, borderColor: `${agent.color}40` }}
                      >
                        {agent.initial}
                      </div>
                    ))}
                  </div>
                  <h2 className="font-display text-[20px] text-text-primary text-center mb-2">
                    {t("chat.emptyHeading")}
                  </h2>
                  <p className="text-body-sm text-text-secondary text-center mb-8 max-w-[400px]">
                    {t("chat.emptySubheading")}
                  </p>
                  {/* Suggested prompts */}
                  <div className="w-full max-w-[520px] space-y-2">
                    {Array.isArray(suggestedPrompts) && suggestedPrompts.map((prompt, i) => (
                      <button
                        key={i}
                        onClick={() => sendMessage(prompt)}
                        className="w-full text-left bg-bg-elevated border border-border-subtle rounded-lg px-4 py-3 text-body-sm text-text-secondary hover:bg-bg-overlay hover:border-border-default hover:text-text-primary transition-fast"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Loading */}
              {isLoading && (
                <div className="flex justify-center py-8">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-dot" />
                </div>
              )}

              {/* Messages */}
              {messages.map((msg) => (
                <ChatMessageItem key={msg.id} message={msg} />
              ))}

              {isStreaming && messages[messages.length - 1]?.content === "" && streamingAgent && (
                <TypingIndicator agentType={streamingAgent} />
              )}
            </div>
          </div>

          {/* Input area */}
          <div className="shrink-0">
            <div className="max-w-[760px] mx-auto px-4 lg:px-10 pb-6">
              <ChatComposer onSend={sendMessage} disabled={isStreaming} />
            </div>
          </div>
        </div>

        {/* Right Column: Agent Info Panel */}
        <div className="hidden xl:flex flex-col w-[260px] min-w-[260px] border-l border-border-subtle bg-bg-surface overflow-y-auto">
          <div className="p-4">
            {/* Agents header */}
            <p className="text-[11px] uppercase tracking-label text-text-muted pb-3 mb-4 border-b border-border-subtle font-medium">
              {t("chat.agentsLabel")}
            </p>

            {/* Agent cards */}
            <div className="space-y-2 mb-6">
              {AGENTS.map((agent) => (
                <button
                  key={agent.key}
                  onClick={() => insertMentionToComposer(agent.name)}
                  className="w-full text-left p-3 bg-bg-elevated border border-border-subtle rounded-lg hover:border-border-default hover:bg-bg-overlay transition-fast group"
                >
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-medium"
                      style={{ backgroundColor: `${agent.color}15`, color: agent.color, border: `1px solid ${agent.color}40` }}
                    >
                      {agent.initial}
                    </div>
                    <div>
                      <p className="text-body-sm font-medium text-text-primary">{agent.name}</p>
                      <p className="text-[11px] text-text-muted">{t(`${agent.i18nKey}.role`)}</p>
                    </div>
                  </div>
                  <p className="text-micro text-text-secondary leading-relaxed">{t(`${agent.i18nKey}.description`)}</p>
                  <p className="text-[10px] text-text-muted mt-1.5 opacity-0 group-hover:opacity-100 transition-fast">
                    {t("chat.clickToMention")}
                  </p>
                </button>
              ))}
            </div>

            {/* Quick actions */}
            <p className="text-[11px] uppercase tracking-label text-text-muted pb-3 mb-3 border-b border-border-subtle font-medium">
              {t("chat.quickActions")}
            </p>
            <div className="space-y-1.5">
              {projectId && (
                <button
                  onClick={() => navigate(`/project/${projectId}`)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-body-sm text-text-secondary hover:text-text-primary hover:bg-bg-overlay rounded-md transition-fast"
                >
                  <Play className="w-3.5 h-3.5" />
                  {t("chat.runPipeline")}
                </button>
              )}
              <button className="w-full flex items-center gap-2.5 px-3 py-2 text-body-sm text-text-secondary hover:text-text-primary hover:bg-bg-overlay rounded-md transition-fast">
                <Upload className="w-3.5 h-3.5" />
                {t("chat.uploadPaper")}
              </button>
              {projectId && (
                <button
                  onClick={() => navigate(`/project/${projectId}`)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-body-sm text-text-secondary hover:text-text-primary hover:bg-bg-overlay rounded-md transition-fast"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {t("chat.viewProject")}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
