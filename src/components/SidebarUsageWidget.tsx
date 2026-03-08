import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUsageTracking } from "@/hooks/useUsageTracking";
import type { QuotaInfo } from "@/hooks/useUsageTracking";

export function SidebarUsageWidget() {
  const { checkQuota } = useUsageTracking();
  const [quota, setQuota] = useState<QuotaInfo | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    checkQuota().then(setQuota);
    const interval = setInterval(() => checkQuota().then(setQuota), 30000);
    return () => clearInterval(interval);
  }, [checkQuota]);

  if (!quota) return null;

  const barColor =
    quota.percentUsed >= 90
      ? "bg-danger"
      : quota.percentUsed >= 70
      ? "bg-warning"
      : "bg-accent";

  const formatTokens = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n);

  return (
    <button
      onClick={() => navigate("/usage")}
      className="w-full px-3 py-2 text-left hover:bg-bg-overlay rounded-md transition-base"
    >
      <p className="text-[10px] uppercase tracking-[0.08em] text-text-muted mb-1.5 font-medium">
        Today's usage
      </p>
      <div className="w-full h-1 bg-bg-overlay rounded-full overflow-hidden mb-1.5">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${quota.percentUsed}%` }}
        />
      </div>
      <p className="text-[11px] font-mono text-text-muted">
        {formatTokens(quota.usedToday)} / {formatTokens(quota.dailyQuota)} tokens
      </p>
    </button>
  );
}
