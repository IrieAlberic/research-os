import { useState, useEffect, useRef } from "react";
import { CheckCircle2 } from "lucide-react";

interface LiveThinkingPanelProps {
  agentName: string;
  thoughts: string[];
  isComplete: boolean;
  elapsedSeconds: number;
}

export function LiveThinkingPanel({ agentName, thoughts, isComplete, elapsedSeconds }: LiveThinkingPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [thoughts]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatTimestamp = (index: number) => {
    const t = Math.min(index + 1, elapsedSeconds);
    return `[${formatTime(t).padStart(5, "0")}]`;
  };

  if (thoughts.length === 0) return null;

  if (collapsed) {
    return (
      <div className="w-full bg-bg-base border border-border-default rounded-lg px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-4 h-4 text-success" />
          <span className="text-body-sm text-text-secondary">
            {agentName} — Complete — {formatTime(elapsedSeconds)}
          </span>
        </div>
        <button
          onClick={() => setCollapsed(false)}
          className="text-body-sm text-text-muted hover:text-text-primary transition-base"
        >
          View log
        </button>
      </div>
    );
  }

  return (
    <div className="w-full bg-bg-base border border-border-default rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3 border-b border-border-subtle">
        <div className="flex items-center gap-2">
          {isComplete ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-success" />
          ) : (
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse-dot" />
          )}
          <span className="text-micro uppercase tracking-label text-text-muted">
            {agentName} {isComplete ? "Complete" : "Working..."}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-micro text-text-muted">{formatTime(elapsedSeconds)}</span>
          {isComplete && (
            <button
              onClick={() => setCollapsed(true)}
              className="text-micro text-text-muted hover:text-text-primary transition-base"
            >
              Collapse
            </button>
          )}
        </div>
      </div>

      <div
        ref={scrollRef}
        className="h-[240px] overflow-y-auto thinking-scroll px-5 py-4 space-y-1"
      >
        {thoughts.map((thought, i) => (
          <div
            key={i}
            className="flex gap-3 text-body-sm font-mono"
            style={{ animation: "fade-in-line 200ms ease-out forwards" }}
          >
            <span className="text-text-muted shrink-0">{formatTimestamp(i)}</span>
            <span className="text-text-secondary">{thought}</span>
          </div>
        ))}
        {!isComplete && (
          <span className="inline-block w-2 h-4 bg-text-secondary animate-blink ml-[72px]" />
        )}
      </div>
    </div>
  );
}
