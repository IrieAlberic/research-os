import { useTranslation } from "react-i18next";
import { Search, GitMerge, FlaskConical, FileText, ClipboardList, Bot } from "lucide-react";
import { AGENTS, ORCHESTRATOR, agentByDbType, DB_TYPE_TO_DISPLAY } from "@/lib/agentConfig";
import type { ChatMessage } from "@/hooks/useChat";

const ICON_MAP: Record<string, any> = {
  scout: Search,
  synthesizer: GitMerge,
  methodcoach: FlaskConical,
  writer: FileText,
  tracker: ClipboardList,
  orchestrator: Bot,
};

const COLOR_MAP: Record<string, string> = Object.fromEntries(
  AGENTS.map((a) => [a.dbType, a.color])
);
COLOR_MAP.orchestrator = ORCHESTRATOR.color;

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function renderContent(content: string) {
  let html = content
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, '<code class="bg-bg-base px-1 py-0.5 rounded text-micro font-mono">$1</code>')
    .replace(/@(Alberic|Irie|Foster|Bi|Tra|Scout|Synthesizer|MethodCoach|Writer|Tracker|All)/gi,
      '<span class="inline-flex items-center bg-accent-muted text-accent text-micro font-medium px-1.5 py-0.5 rounded">@$1</span>')
    .replace(/\n/g, "<br />");
  return html;
}

export function ChatMessageItem({ message }: { message: ChatMessage }) {
  const { t } = useTranslation();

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
  const dbType = message.agent_type || "orchestrator";
  const agentInfo = agentByDbType(dbType);
  const displayName = agentInfo?.name || DB_TYPE_TO_DISPLAY[dbType] || dbType;
  const Icon = ICON_MAP[dbType] || Bot;
  const color = COLOR_MAP[dbType] || ORCHESTRATOR.color;
  const roleKey = agentInfo ? `${agentInfo.i18nKey}.role` : null;

  return (
    <div className="flex justify-start mb-3">
      <div className="max-w-[90%]">
        <div className="bg-bg-elevated border border-border-default rounded-xl rounded-tl-sm px-3.5 py-2.5">
          <div className="flex items-start gap-2 mb-1.5">
            <Icon className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color }} />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-body-sm font-medium text-text-primary">{displayName}</span>
                <span className="text-[10px] text-text-muted">{formatTime(message.created_at)}</span>
              </div>
              {roleKey && (
                <p className="text-[11px] text-text-muted">{t(roleKey)}</p>
              )}
            </div>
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
  const { t } = useTranslation();
  const agentInfo = agentByDbType(agentType);
  const displayName = agentInfo?.name || DB_TYPE_TO_DISPLAY[agentType] || agentType;
  const Icon = ICON_MAP[agentType] || Bot;
  const color = COLOR_MAP[agentType] || ORCHESTRATOR.color;
  const roleKey = agentInfo ? `${agentInfo.i18nKey}.role` : null;

  return (
    <div className="flex justify-start mb-3">
      <div className="bg-bg-elevated border border-border-default rounded-xl rounded-tl-sm px-3.5 py-2.5">
        <div className="flex items-start gap-2 mb-1">
          <Icon className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color }} />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-body-sm font-medium text-text-primary">{displayName}</span>
              <span className="text-[10px] text-text-muted">thinking...</span>
            </div>
            {roleKey && (
              <p className="text-[11px] text-text-muted">{t(roleKey)}</p>
            )}
          </div>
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
