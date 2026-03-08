import { useTranslation } from "react-i18next";
import { CheckCircle2, AlertCircle, PauseCircle } from "lucide-react";
import type { AgentState } from "@/hooks/usePipeline";
import { DB_TYPE_TO_DISPLAY, DB_TYPE_TO_ROLE_KEY } from "@/lib/agentConfig";

interface PipelineStatusBarProps {
  agents: AgentState[];
  totalElapsed: number;
  pipelineState: string;
  interceptAgent: string | null;
  interceptCountdown: number;
  onPause: () => void;
  onResume: () => void;
  onInterceptReview: () => void;
}

const formatTime = (s: number) => {
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

export function PipelineStatusBar({
  agents,
  totalElapsed,
  pipelineState,
  interceptAgent,
  interceptCountdown,
  onPause,
  onResume,
  onInterceptReview,
}: PipelineStatusBarProps) {
  const { t } = useTranslation();
  const isRunning = pipelineState.startsWith("running_");
  const isPaused = pipelineState === "paused";
  const isError = pipelineState === "error";
  const failedAgent = agents.find((a) => a.status === "error");

  return (
    <div className="w-full bg-bg-overlay border-b border-border-default h-12 px-6 flex items-center justify-between z-10">
      <div className="flex items-center gap-3">
        {isRunning && <div className="w-2 h-2 rounded-full bg-accent animate-pulse-dot" />}
        {isPaused && <PauseCircle className="w-4 h-4 text-warning" />}
        {isError && <AlertCircle className="w-4 h-4 text-danger" />}
        {pipelineState === "complete" && <CheckCircle2 className="w-4 h-4 text-success" />}
        
        <span className="text-body-sm font-medium text-text-primary">
          {isRunning && t("pipeline.running")}
          {isPaused && (failedAgent ? `${t("pipeline.paused")} — ${DB_TYPE_TO_DISPLAY[failedAgent.name]} failed` : t("pipeline.paused"))}
          {isError && `Stopped at ${DB_TYPE_TO_DISPLAY[failedAgent?.name || ""]}`}
          {pipelineState === "complete" && t("pipeline.complete")}
        </span>
        <span className="text-body-sm text-text-muted">{formatTime(totalElapsed)}</span>
      </div>

      {/* Center: agent chain with role subtitles */}
      <div className="hidden md:flex items-center gap-1">
        {agents.map((agent, i) => {
          const displayName = DB_TYPE_TO_DISPLAY[agent.name] || agent.name;
          const roleKey = DB_TYPE_TO_ROLE_KEY[agent.name];
          return (
            <div key={agent.name} className="flex items-center gap-1">
              {agent.status === "complete" && <CheckCircle2 className="w-3.5 h-3.5 text-success" />}
              {agent.status === "running" && <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-dot" />}
              {agent.status === "error" && <AlertCircle className="w-3.5 h-3.5 text-danger" />}
              <div className="text-center">
                <span className={`text-body-sm block leading-tight ${
                  agent.status === "complete" ? "text-success" :
                  agent.status === "running" ? "text-text-primary" :
                  agent.status === "error" ? "text-danger" : "text-text-muted"
                }`}>
                  {displayName}
                </span>
                {roleKey && (
                  <span className="text-[10px] text-text-muted block leading-tight">{t(roleKey)}</span>
                )}
              </div>
              {i < agents.length - 1 && <span className="text-text-muted mx-1">→</span>}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        {interceptAgent && (
          <div className="flex items-center gap-2">
            <span className="text-body-sm text-text-muted">
              {DB_TYPE_TO_DISPLAY[interceptAgent]} starting in {interceptCountdown}s...
            </span>
            <button onClick={onInterceptReview} className="text-body-sm text-accent hover:text-accent-hover transition-base">
              Review first
            </button>
          </div>
        )}
        {isRunning && (
          <button onClick={onPause} className="px-3 py-1 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base">
            {t("pipeline.pause")}
          </button>
        )}
        {(isPaused || isError) && (
          <button onClick={onResume} className="px-3 py-1 bg-accent text-text-inverse rounded-md text-body-sm hover:bg-accent-hover transition-base">
            {t("pipeline.resume")}
          </button>
        )}
      </div>
    </div>
  );
}
