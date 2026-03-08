import { useRef, useEffect, useState } from "react";
import { X, MessageSquare } from "lucide-react";
import { useChat } from "@/hooks/useChat";
import { ChatMessageItem, TypingIndicator } from "./ChatMessageItem";
import { ChatComposer } from "./ChatComposer";
import type { PresenceUser } from "@/hooks/usePresence";

const SUGGESTED_PROMPTS = [
  '@Scout find the 10 most cited papers on federated learning',
  '@Synthesizer what are the biggest gaps in the current literature?',
  '@Writer draft the abstract for IEEE TMI, 250 words',
  '@MethodCoach what\'s the best experimental design for my hypothesis?',
];

interface ChatPanelProps {
  projectId?: string;
  isGlobal?: boolean;
  isOpen: boolean;
  onClose: () => void;
  projectContext?: {
    title: string;
    researchQuestion: string;
    domain: string;
    paperCount?: number;
    gapCount?: number;
    topPapers?: string;
  };
  onlineUsers?: PresenceUser[];
}

export function ChatPanel({ projectId, isGlobal, isOpen, onClose, projectContext, onlineUsers }: ChatPanelProps) {
  const { messages, isLoading, isStreaming, sendMessage } = useChat({
    projectId,
    isGlobal,
    projectContext,
  });
  const scrollRef = useRef<HTMLDivElement>(null);
  const [hasScrolled, setHasScrolled] = useState(false);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current && !hasScrolled) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    setHasScrolled(scrollHeight - scrollTop - clientHeight > 100);
  };

  if (!isOpen) return null;

  const streamingAgent = isStreaming
    ? messages[messages.length - 1]?.agent_type || "orchestrator"
    : null;

  const showSuggested = messages.length === 0 && !isLoading;

  return (
    <div className="fixed right-0 top-0 bottom-0 w-[380px] max-w-full bg-bg-surface border-l border-border-default z-50 flex flex-col lg:relative lg:w-[380px] lg:min-w-[380px]">
      {/* Header */}
      <div className="h-12 flex items-center justify-between px-4 border-b border-border-subtle shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-text-muted" />
          <span className="text-body-sm font-medium text-text-primary">
            {isGlobal ? "Global Chat" : "Project Chat"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {/* Presence avatars */}
          {onlineUsers && onlineUsers.length > 0 && (
            <div className="flex -space-x-1.5">
              {onlineUsers.slice(0, 3).map((u) => (
                <div
                  key={u.user_id}
                  className="w-6 h-6 rounded-full bg-bg-overlay border-2 border-bg-surface flex items-center justify-center text-[9px] font-medium text-text-primary"
                  title={`${u.name} — viewing ${u.current_tab}`}
                >
                  {u.name.slice(0, 2).toUpperCase()}
                </div>
              ))}
              {onlineUsers.length > 3 && (
                <div className="w-6 h-6 rounded-full bg-bg-overlay border-2 border-bg-surface flex items-center justify-center text-[9px] text-text-muted">
                  +{onlineUsers.length - 3}
                </div>
              )}
            </div>
          )}
          <button onClick={onClose} className="text-text-muted hover:text-text-primary transition-fast">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-3 py-3 space-y-0"
      >
        {isLoading && (
          <div className="flex justify-center py-8">
            <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-dot" />
          </div>
        )}

        {showSuggested && (
          <div className="space-y-2 mt-4">
            <p className="text-micro text-text-muted text-center mb-3">Try one of these prompts</p>
            {SUGGESTED_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => sendMessage(prompt)}
                className="w-full text-left bg-bg-elevated border border-border-subtle rounded-lg px-3 py-2.5 text-body-sm text-text-secondary hover:bg-bg-overlay hover:border-border-default transition-fast"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {messages.map((msg) => (
          <ChatMessageItem key={msg.id} message={msg} />
        ))}

        {isStreaming && messages[messages.length - 1]?.content === "" && streamingAgent && (
          <TypingIndicator agentType={streamingAgent} />
        )}
      </div>

      {/* Composer */}
      <ChatComposer onSend={sendMessage} disabled={isStreaming} />
    </div>
  );
}
