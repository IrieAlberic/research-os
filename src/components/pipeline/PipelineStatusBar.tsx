import { CheckCircle2, AlertCircle, PauseCircle } from "lucide-react";
import type { AgentState } from "@/hooks/usePipeline";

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

const LABELS: Record<string, string> = {
  scout: "Scout",
  synthesizer: "Synthesizer",
  methodcoach: "MethodCoach",
  writer: "Writer",
  tracker: "Tracker",
};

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
  const isRunning = pipelineState.startsWith("running_");
  const isPaused = pipelineState === "paused";
  const isError = pipelineState === "error";
  const failedAgent = agents.find((a) => a.status === "error");

  return (
    <div className="w-full bg-bg-overlay border-b border-border-default h-12 px-6 flex items-center justify-between z-10">
      {/* Left */}
      <div className="flex items-center gap-3">
        {isRunning && <div className="w-2 h-2 rounded-full bg-accent animate-pulse-dot" />}
        {isPaused && <PauseCircle className="w-4 h-4 text-warning" />}
        {isError && <AlertCircle className="w-4 h-4 text-danger" />}
        {pipelineState === "complete" && <CheckCircle2 className="w-4 h-4 text-success" />}
        
        <span className="text-body-sm font-medium text-text-primary">
          {isRunning && "Pipeline running"}
          {isPaused && (failedAgent ? `Paused — ${LABELS[failedAgent.name]} failed` : "Pipeline paused")}
          {isError && `Stopped at ${LABELS[failedAgent?.name || ""]}`}
          {pipelineState === "complete" && "Pipeline complete"}
        </span>
        <span className="text-body-sm text-text-muted">{formatTime(totalElapsed)}</span>
      </div>

      {/* Center: agent chain */}
      <div className="hidden md:flex items-center gap-1">
        {agents.map((agent, i) => (
          <div key={agent.name} className="flex items-center gap-1">
            {agent.status === "complete" && <CheckCircle2 className="w-3.5 h-3.5 text-success" />}
            {agent.status === "running" && <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-dot" />}
            {agent.status === "error" && <AlertCircle className="w-3.5 h-3.5 text-danger" />}
            <span
              className={`text-body-sm ${
                agent.status === "complete"
                  ? "text-success"
                  : agent.status === "running"
                  ? "text-text-primary"
                  : agent.status === "error"
                  ? "text-danger"
                  : "text-text-muted"
              }`}
            >
              {LABELS[agent.name]}
            </span>
            {i < agents.length - 1 && <span className="text-text-muted mx-1">→</span>}
          </div>
        ))}
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {interceptAgent && (
          <div className="flex items-center gap-2">
            <span className="text-body-sm text-text-muted">
              {LABELS[interceptAgent]} starting in {interceptCountdown}s...
            </span>
            <button
              onClick={onInterceptReview}
              className="text-body-sm text-accent hover:text-accent-hover transition-base"
            >
              Review first
            </button>
          </div>
        )}
        {isRunning && (
          <button
            onClick={onPause}
            className="px-3 py-1 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base"
          >
            Pause Pipeline
          </button>
        )}
        {(isPaused || isError) && (
          <button
            onClick={onResume}
            className="px-3 py-1 bg-accent text-text-inverse rounded-md text-body-sm hover:bg-accent-hover transition-base"
          >
            Resume Pipeline
          </button>
        )}
      </div>
    </div>
  );
}
