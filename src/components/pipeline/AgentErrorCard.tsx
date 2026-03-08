interface AgentErrorCardProps {
  agentName: string;
  error: string;
  errorType?: string;
  onRetry: () => void;
  onSkip: () => void;
  onEditInputs?: () => void;
}

const LABELS: Record<string, string> = {
  scout: "Scout",
  synthesizer: "Synthesizer",
  methodcoach: "MethodCoach",
  writer: "Writer",
  tracker: "Tracker",
};

const errorMessages: Record<string, { title: string; message: string }> = {
  rate_limit: {
    title: "stopped",
    message: "The API rate limit was reached. This is temporary. Your progress has been saved.",
  },
  credits_exhausted: {
    title: "stopped",
    message: "AI credits exhausted. Please add credits to continue.",
  },
  network: {
    title: "Connection lost",
    message: "Could not reach the server. Check your connection and try again. The pipeline has been paused.",
  },
  invalid_output: {
    title: "returned an incomplete result",
    message: "The agent couldn't generate a full output. This may be due to insufficient input content.",
  },
  stall: {
    title: "is taking longer than expected",
    message: "The agent has been running for 90 seconds. This sometimes happens with complex research questions.",
  },
};

export function AgentErrorCard({ agentName, error, errorType, onRetry, onSkip, onEditInputs }: AgentErrorCardProps) {
  const info = errorMessages[errorType || ""] || {
    title: "encountered an error",
    message: error || "Something went wrong. Try again.",
  };

  const label = LABELS[agentName] || agentName;

  return (
    <div className="bg-bg-elevated border border-danger/40 rounded-lg p-5 animate-fade-up">
      <h4 className="text-body-sm font-medium text-text-primary mb-2">
        {label} {info.title}
      </h4>
      <p className="text-body-sm text-text-secondary mb-4">{info.message}</p>
      <div className="flex gap-3">
        <button
          onClick={onRetry}
          className="px-4 py-2 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base"
        >
          {errorType === "stall" ? "Keep waiting" : `Retry ${label}`}
        </button>
        {errorType === "stall" ? (
          <>
            <button onClick={onRetry} className="px-4 py-2 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base">
              Cancel and retry
            </button>
            <button onClick={onSkip} className="px-4 py-2 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base">
              Skip agent
            </button>
          </>
        ) : (
          <button
            onClick={onSkip}
            className="px-4 py-2 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base"
          >
            {errorType === "invalid_output" && onEditInputs ? "Edit inputs manually" : `Continue without ${label}`}
          </button>
        )}
      </div>
    </div>
  );
}
