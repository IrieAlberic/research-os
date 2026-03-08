import { useTranslation } from "react-i18next";
import { CheckCircle2, XCircle, Circle, MinusCircle } from "lucide-react";
import type { AgentState } from "@/hooks/usePipeline";
import { DB_TYPE_TO_DISPLAY, DB_TYPE_TO_ROLE_KEY } from "@/lib/agentConfig";

interface AgentProgressRailProps {
  agents: AgentState[];
  onRetry: (name: string) => void;
  onSkip: (name: string) => void;
}

const formatTime = (s: number) => {
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

export function AgentProgressRail({ agents, onRetry, onSkip }: AgentProgressRailProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-0">
      {agents.map((agent, i) => {
        const displayName = DB_TYPE_TO_DISPLAY[agent.name] || agent.name;
        const roleKey = DB_TYPE_TO_ROLE_KEY[agent.name];

        return (
          <div
            key={agent.name}
            className={`flex items-start gap-4 py-3 ${
              i < agents.length - 1 ? "border-b border-border-subtle" : ""
            }`}
            style={{
              animation: agent.status === "running" ? "fade-up 0.3s ease-out forwards" : undefined,
            }}
          >
            <div className="w-6 flex justify-center pt-0.5">
              {agent.status === "pending" && <Circle className="w-4 h-4 text-text-muted" />}
              {agent.status === "running" && (
                <div className="w-4 h-4 rounded-full border-2 border-accent animate-pulse-dot" />
              )}
              {agent.status === "complete" && <CheckCircle2 className="w-4 h-4 text-success" />}
              {agent.status === "error" && <XCircle className="w-4 h-4 text-danger" />}
              {agent.status === "skipped" && <MinusCircle className="w-4 h-4 text-text-muted" />}
              {agent.status === "paused" && <Circle className="w-4 h-4 text-warning" />}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-body-sm font-medium text-text-primary">{displayName}</p>
              {roleKey && (
                <p className="text-[11px] text-text-muted">{t(roleKey)}</p>
              )}
              <p className={`text-micro ${
                agent.status === "complete" ? "text-success" :
                agent.status === "running" ? "text-accent" :
                agent.status === "error" ? "text-danger" :
                "text-text-muted"
              }`}>
                {agent.status === "pending" && "Not started"}
                {agent.status === "running" && `Running — ${formatTime(agent.elapsedSeconds)}`}
                {agent.status === "complete" && `Completed in ${formatTime(agent.elapsedSeconds)}`}
                {agent.status === "error" && "Failed — see error below"}
                {agent.status === "skipped" && "Skipped"}
                {agent.status === "paused" && "Paused"}
              </p>
              {agent.status === "error" && agent.error && (
                <p className="text-micro text-text-muted mt-0.5 truncate">{agent.error}</p>
              )}
            </div>

            <div className="flex items-center gap-2">
              {agent.status === "complete" && agent.summary && (
                <span className="text-micro text-text-muted">{agent.summary}</span>
              )}
              {agent.status === "error" && (
                <div className="flex gap-2">
                  <button
                    onClick={() => onRetry(agent.name)}
                    className="text-body-sm text-accent hover:text-accent-hover transition-base"
                  >
                    {t("errors.retry", { agent: displayName })}
                  </button>
                  <button
                    onClick={() => onSkip(agent.name)}
                    className="text-body-sm text-text-muted hover:text-text-primary transition-base"
                  >
                    {t("errors.skip")}
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
