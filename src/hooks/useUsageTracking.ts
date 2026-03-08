import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const estimateTokens = (inputText: string, outputText: string) => {
  const inputTokens = Math.ceil((inputText || "").length / 4);
  const outputTokens = Math.ceil((outputText || "").length / 4);
  return {
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
    estimatedCostUsd:
      (inputTokens / 1000) * 0.003 + (outputTokens / 1000) * 0.015,
  };
};

export const USER_PLAN_QUOTAS: Record<string, number> = {
  free: 20000,
  starter: 100000,
  pro: 500000,
};

export const ORG_PLAN_QUOTAS: Record<string, { per_user_daily: number; org_daily: number }> = {
  academic: { per_user_daily: 50000, org_daily: 500000 },
  professional: { per_user_daily: 150000, org_daily: 2000000 },
  enterprise: { per_user_daily: 500000, org_daily: 10000000 },
};

export const AGENT_TYPICAL_TOKENS: Record<string, { min: number; max: number; typical: number }> = {
  scout: { min: 1500, max: 4000, typical: 2500 },
  synthesizer: { min: 3000, max: 8000, typical: 5000 },
  methodcoach: { min: 2000, max: 6000, typical: 4000 },
  writer: { min: 2500, max: 7000, typical: 4500 },
  tracker: { min: 1500, max: 4000, typical: 2500 },
};

export interface QuotaInfo {
  allowed: boolean;
  usedToday: number;
  dailyQuota: number;
  remainingTokens: number;
  percentUsed: number;
  orgId?: string;
  orgName?: string;
  planName: string;
}

export function useUsageTracking() {
  const { user } = useAuth();

  const checkQuota = useCallback(async (): Promise<QuotaInfo> => {
    if (!user) {
      return { allowed: false, usedToday: 0, dailyQuota: 0, remainingTokens: 0, percentUsed: 0, planName: "free" };
    }

    const { data } = await supabase.rpc("get_user_quota", { p_user_id: user.id });
    const row = data?.[0];

    if (!row) {
      return { allowed: true, usedToday: 0, dailyQuota: 20000, remainingTokens: 20000, percentUsed: 0, planName: "free" };
    }

    const dailyQuota = Number(row.daily_quota) || 20000;
    const usedToday = Number(row.used_today) || 0;
    const remaining = Math.max(0, dailyQuota - usedToday);

    return {
      allowed: usedToday < dailyQuota,
      usedToday,
      dailyQuota,
      remainingTokens: remaining,
      percentUsed: Math.min(100, Math.round((usedToday / dailyQuota) * 100)),
      orgId: row.org_id || undefined,
      orgName: row.org_name || undefined,
      planName: row.plan_name || "free",
    };
  }, [user]);

  const recordUsage = useCallback(
    async (
      projectId: string,
      agentType: string,
      inputText: string,
      outputText: string,
      durationSeconds: number,
      status: string,
      errorType?: string
    ) => {
      if (!user) return;

      const { inputTokens, outputTokens, totalTokens, estimatedCostUsd } = estimateTokens(inputText, outputText);

      // Get org membership
      const { data: membership } = await supabase
        .from("org_members")
        .select("org_id")
        .eq("user_id", user.id)
        .limit(1)
        .maybeSingle();

      const orgId = membership?.org_id || null;

      await supabase.from("usage_logs").insert({
        user_id: user.id,
        org_id: orgId,
        project_id: projectId,
        agent_type: agentType,
        input_tokens: inputTokens,
        output_tokens: outputTokens,
        total_tokens: totalTokens,
        estimated_cost_usd: estimatedCostUsd,
        duration_seconds: durationSeconds,
        status,
        error_type: errorType || null,
      });

      // Upsert daily aggregate
      await supabase.rpc("upsert_daily_usage", {
        p_user_id: user.id,
        p_org_id: orgId,
        p_tokens: totalTokens,
        p_cost: estimatedCostUsd,
      });
    },
    [user]
  );

  return { checkQuota, recordUsage, estimateTokens };
}
