import { useTranslation } from "react-i18next";
import { DB_TYPE_TO_DISPLAY, DB_TYPE_TO_ROLE_KEY } from "@/lib/agentConfig";

interface AgentErrorCardProps {
  agentName: string;
  error: string;
  errorType?: string;
  onRetry: () => void;
  onSkip: () => void;
  onEditInputs?: () => void;
}

export function AgentErrorCard({ agentName, error, errorType, onRetry, onSkip, onEditInputs }: AgentErrorCardProps) {
  const { t } = useTranslation();

  const displayName = DB_TYPE_TO_DISPLAY[agentName] || agentName;
  const roleKey = DB_TYPE_TO_ROLE_KEY[agentName];

  const errorMessages: Record<string, { title: string; message: string }> = {
    rate_limit: { title: "stopped", message: t("errors.apiLimit") },
    credits_exhausted: { title: "stopped", message: "AI credits exhausted. Please add credits to continue." },
    network: { title: "Connection lost", message: t("errors.network") },
    invalid_output: { title: "returned an incomplete result", message: t("errors.incomplete") },
    stall: { title: "is taking longer than expected", message: t("errors.stalled") },
  };

  const info = errorMessages[errorType || ""] || {
    title: "encountered an error",
    message: error || "Something went wrong. Try again.",
  };

  return (
    <div className="bg-bg-elevated border border-danger/40 rounded-lg p-5 animate-fade-up">
      <h4 className="text-body-sm font-medium text-text-primary mb-0.5">
        {displayName} {info.title}
      </h4>
      {roleKey && (
        <p className="text-[11px] text-text-muted mb-2">{t(roleKey)}</p>
      )}
      <p className="text-body-sm text-text-secondary mb-4">{info.message}</p>
      <div className="flex gap-3">
        <button
          onClick={onRetry}
          className="px-4 py-2 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base"
        >
          {errorType === "stall" ? t("errors.keepWaiting") : t("errors.retry", { agent: displayName })}
        </button>
        {errorType === "stall" ? (
          <>
            <button onClick={onRetry} className="px-4 py-2 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base">
              Cancel and retry
            </button>
            <button onClick={onSkip} className="px-4 py-2 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base">
              {t("errors.skip")}
            </button>
          </>
        ) : (
          <button
            onClick={onSkip}
            className="px-4 py-2 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base"
          >
            {t("errors.continueWithout", { agent: displayName })}
          </button>
        )}
      </div>
    </div>
  );
}
