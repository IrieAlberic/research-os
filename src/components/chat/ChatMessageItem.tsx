import { Search, GitMerge, FlaskConical, FileText, ClipboardList, Bot } from "lucide-react";
import type { ChatMessage } from "@/hooks/useChat";

const AGENT_META: Record<string, { icon: any; color: string; label: string }> = {
  scout: { icon: Search, color: "#5B5BD6", label: "Scout" },
  synthesizer: { icon: GitMerge, color: "#00B4A0", label: "Synthesizer" },
  methodcoach: { icon: FlaskConical, color: "#F59E0B", label: "MethodCoach" },
  writer: { icon: FileText, color: "#22C55E", label: "Writer" },
  tracker: { icon: ClipboardList, color: "#8888A8", label: "Tracker" },
  orchestrator: { icon: Bot, color: "hsl(240, 60%, 60%)", label: "ResearchOS" },
};

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function renderContent(content: string) {
  // Simple markdown-ish rendering: bold, italic, code, mentions
  let html = content
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, '<code class="bg-bg-base px-1 py-0.5 rounded text-micro font-mono">$1</code>')
    .replace(/@(Scout|Synthesizer|MethodCoach|Writer|Tracker|All)/gi,
      '<span class="inline-flex items-center bg-accent-muted text-accent text-micro font-medium px-1.5 py-0.5 rounded">@$1</span>')
    .replace(/\n/g, "<br />");
  return html;
}

export function ChatMessageItem({ message }: { message: ChatMessage }) {
  if (message.role === "system") {
    return (
      <div className="flex justify-center py-2">
        <span className="text-micro text-text-muted italic">{message.content}</span>
      </div>
    );
  }

  if (message.role === "user") {
    return (
      <div className="flex justify-end mb-3">
        <div className="max-w-[85%]">
          <div className="bg-accent-muted border border-border-default rounded-xl rounded-br-sm px-3.5 py-2.5">
            <div
              className="text-body-sm text-text-primary leading-relaxed"
              dangerouslySetInnerHTML={{ __html: renderContent(message.content) }}
            />
          </div>
          <p className="text-[10px] text-text-muted mt-1 text-right">{formatTime(message.created_at)}</p>
        </div>
      </div>
    );
  }

  // Agent message
  const meta = AGENT_META[message.agent_type || "orchestrator"] || AGENT_META.orchestrator;
  const Icon = meta.icon;

  return (
    <div className="flex justify-start mb-3">
      <div className="max-w-[90%]">
        <div className="bg-bg-elevated border border-border-default rounded-xl rounded-tl-sm px-3.5 py-2.5">
          <div className="flex items-center gap-2 mb-1.5">
            <Icon className="w-3.5 h-3.5" style={{ color: meta.color }} />
            <span className="text-body-sm font-medium text-text-primary">{meta.label}</span>
            <span className="text-[10px] text-text-muted">{formatTime(message.created_at)}</span>
          </div>
          <div
            className="text-body-sm text-text-secondary leading-relaxed"
            dangerouslySetInnerHTML={{ __html: renderContent(message.content) }}
          />
        </div>
      </div>
    </div>
  );
}

export function TypingIndicator({ agentType }: { agentType: string }) {
  const meta = AGENT_META[agentType] || AGENT_META.orchestrator;
  const Icon = meta.icon;

  return (
    <div className="flex justify-start mb-3">
      <div className="bg-bg-elevated border border-border-default rounded-xl rounded-tl-sm px-3.5 py-2.5">
        <div className="flex items-center gap-2 mb-1">
          <Icon className="w-3.5 h-3.5" style={{ color: meta.color }} />
          <span className="text-body-sm font-medium text-text-primary">{meta.label}</span>
          <span className="text-[10px] text-text-muted">thinking...</span>
        </div>
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-dot"
              style={{ animationDelay: `${i * 200}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
