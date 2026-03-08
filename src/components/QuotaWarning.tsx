import { useNavigate } from "react-router-dom";
import type { QuotaInfo } from "@/hooks/useUsageTracking";
import { AGENT_TYPICAL_TOKENS } from "@/hooks/useUsageTracking";

interface QuotaWarningProps {
  quota: QuotaInfo;
  agentType?: string;
  onProceed: () => void;
}

export function QuotaWarning({ quota, agentType, onProceed }: QuotaWarningProps) {
  const navigate = useNavigate();
  const typical = agentType ? AGENT_TYPICAL_TOKENS[agentType] : null;

  if (quota.percentUsed < 80) return null;

  if (!quota.allowed) {
    return (
      <div className="bg-bg-elevated border border-danger/40 rounded-lg p-5">
        <p className="text-body font-medium text-text-primary mb-2">Daily quota reached</p>
        <p className="text-body-sm text-text-secondary mb-4">
          You've used all {(quota.dailyQuota / 1000).toFixed(0)}K tokens available today.
          Your quota resets at midnight UTC.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => navigate("/usage")}
            className="h-9 px-4 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base"
          >
            Upgrade Plan
          </button>
          <button
            onClick={() => navigate("/usage")}
            className="h-9 px-4 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base"
          >
            Learn about quotas
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-bg-elevated border border-warning/30 rounded-lg p-4">
      <p className="text-body-sm text-text-secondary">
        You have <span className="text-text-primary font-medium">{(quota.remainingTokens / 1000).toFixed(1)}K</span> tokens remaining today ({100 - quota.percentUsed}% of your daily quota).
        {typical && (
          <span className="text-text-muted"> This agent typically uses {(typical.min / 1000).toFixed(0)}K–{(typical.max / 1000).toFixed(0)}K tokens.</span>
        )}
      </p>
      <div className="flex gap-3 mt-3">
        <button onClick={onProceed} className="h-8 px-3 border border-border-default text-text-secondary rounded-md text-micro hover:bg-bg-overlay transition-base">
          Run anyway
        </button>
        <button onClick={() => navigate("/usage")} className="h-8 px-3 text-accent text-micro hover:underline transition-base">
          Upgrade
        </button>
      </div>
    </div>
  );
}
