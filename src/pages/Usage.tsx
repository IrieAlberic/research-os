import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppShell } from "@/components/AppShell";
import { useUsageTracking, USER_PLAN_QUOTAS } from "@/hooks/useUsageTracking";
import type { QuotaInfo } from "@/hooks/useUsageTracking";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, ReferenceLine } from "recharts";
import { useNavigate } from "react-router-dom";
import { AGENTS, ORCHESTRATOR, agentByDbType } from "@/lib/agentConfig";
import { SEOHead } from "@/components/SEOHead";

// Build color + label maps from central config
const AGENT_COLORS: Record<string, string> = Object.fromEntries(
  AGENTS.map((a) => [a.dbType, a.color])
);
AGENT_COLORS.orchestrator = ORCHESTRATOR.color;
AGENT_COLORS.chat = "hsl(240, 60%, 60%)";

const AGENT_DISPLAY: Record<string, string> = Object.fromEntries(
  AGENTS.map((a) => [a.dbType, a.name])
);
AGENT_DISPLAY.orchestrator = ORCHESTRATOR.name;
AGENT_DISPLAY.chat = "Chat";

export default function UsagePage() {
  const { user } = useAuth();
  const { checkQuota } = useUsageTracking();
  const navigate = useNavigate();
  const [quota, setQuota] = useState<QuotaInfo | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [dailyData, setDailyData] = useState<any[]>([]);
  const [agentBreakdown, setAgentBreakdown] = useState<any[]>([]);
  const [page, setPage] = useState(0);
  const [totalLogs, setTotalLogs] = useState(0);
  const [filterAgent, setFilterAgent] = useState("all");
  const [showPricingModal, setShowPricingModal] = useState(false);

  useEffect(() => {
    if (!user) return;
    checkQuota().then(setQuota);
  }, [user, checkQuota]);

  // Fetch logs
  useEffect(() => {
    if (!user) return;
    const from = page * 20;
    let query = supabase
      .from("usage_logs")
      .select("*", { count: "exact" })
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .range(from, from + 19);

    if (filterAgent !== "all") {
      query = query.eq("agent_type", filterAgent);
    }

    query.then(({ data, count }) => {
      setLogs(data || []);
      setTotalLogs(count || 0);
    });
  }, [user, page, filterAgent]);

  // Fetch daily usage for last 14 days
  useEffect(() => {
    if (!user) return;
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    supabase
      .from("daily_usage")
      .select("*")
      .eq("user_id", user.id)
      .gte("date", fourteenDaysAgo.toISOString().split("T")[0])
      .order("date", { ascending: true })
      .then(({ data }) => setDailyData(data || []));
  }, [user]);

  // Agent breakdown today
  useEffect(() => {
    if (!user) return;
    const today = new Date().toISOString().split("T")[0];
    supabase
      .from("usage_logs")
      .select("agent_type, total_tokens")
      .eq("user_id", user.id)
      .gte("created_at", today)
      .then(({ data }) => {
        const grouped: Record<string, number> = {};
        (data || []).forEach((r: any) => {
          grouped[r.agent_type] = (grouped[r.agent_type] || 0) + r.total_tokens;
        });
        const total = Object.values(grouped).reduce((a, b) => a + b, 0) || 1;
        setAgentBreakdown(
          Object.entries(grouped).map(([agent, tokens]) => ({
            agent,
            tokens,
            pct: Math.round((tokens / total) * 100),
          }))
        );
      });
  }, [user]);

  const monthTotal = useMemo(() => {
    return dailyData.reduce((s, d) => s + Number(d.total_tokens || 0), 0);
  }, [dailyData]);

  const monthCost = useMemo(() => {
    return dailyData.reduce((s, d) => s + Number(d.total_cost_usd || 0), 0);
  }, [dailyData]);

  const todayCalls = useMemo(() => {
    const today = dailyData.find((d) => d.date === new Date().toISOString().split("T")[0]);
    return today?.agent_calls || 0;
  }, [dailyData]);

  const chartData = useMemo(() => {
    const days: any[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const entry = dailyData.find((r) => r.date === dateStr);
      days.push({
        date: dateStr.slice(5),
        tokens: Number(entry?.total_tokens || 0),
      });
    }
    return days;
  }, [dailyData]);

  const formatTokens = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n));

  const exportCsv = () => {
    const header = "Time,Agent,Tokens,Cost,Duration,Status\n";
    const rows = logs.map((l) =>
      `${l.created_at},${l.agent_type},${l.total_tokens},${l.estimated_cost_usd},${l.duration_seconds},${l.status}`
    ).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "usage-export.csv";
    a.click();
  };

  const inputClass = "h-9 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary focus:border-accent focus:outline-none transition-base";

  return (
    <AppShell>
      <SEOHead title="Usage — ResearchOS" noindex />
      <div className="p-6 lg:p-10 max-w-7xl">
        <h1 className="text-h3 font-medium text-text-primary mb-8">Usage</h1>

        {/* Top stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            {
              label: "Tokens today",
              value: formatTokens(quota?.usedToday || 0),
              sub: `/ ${formatTokens(quota?.dailyQuota || 20000)}`,
              pct: quota?.percentUsed || 0,
            },
            { label: "Tokens this month", value: formatTokens(monthTotal), sub: "" },
            { label: "Agent calls today", value: String(todayCalls), sub: "" },
            { label: "Est. cost this month", value: `$${monthCost.toFixed(2)}`, sub: "estimated" },
          ].map((s) => (
            <div key={s.label} className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
              <p className="text-micro uppercase tracking-label text-text-muted mb-2">{s.label}</p>
              <p className="text-h3 font-medium text-text-primary">
                {s.value}
                {s.sub && <span className="text-body-sm text-text-muted ml-1">{s.sub}</span>}
              </p>
              {s.pct !== undefined && s.label === "Tokens today" && (
                <div className="w-full h-1 bg-bg-overlay rounded-full mt-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      s.pct >= 90 ? "bg-danger" : s.pct >= 70 ? "bg-warning" : "bg-accent"
                    }`}
                    style={{ width: `${s.pct}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row gap-8 mb-8">
          {/* Charts */}
          <div className="flex-1 space-y-8">
            {/* Agent breakdown */}
            <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
              <p className="text-micro uppercase tracking-label text-text-muted mb-4">Today by agent</p>
              <div className="space-y-3">
                {agentBreakdown.length === 0 ? (
                  <p className="text-body-sm text-text-muted">No usage today</p>
                ) : (
                  agentBreakdown.map((a) => (
                    <div key={a.agent} className="space-y-1">
                      <div className="flex justify-between text-body-sm">
                        <span className="text-text-primary">{AGENT_DISPLAY[a.agent] || a.agent}</span>
                        <span className="text-text-muted">{formatTokens(a.tokens)} ({a.pct}%)</span>
                      </div>
                      <div className="w-full h-2 bg-bg-overlay rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${a.pct}%`, backgroundColor: AGENT_COLORS[a.agent] || "#888" }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 14-day chart */}
            <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
              <p className="text-micro uppercase tracking-label text-text-muted mb-4">Last 14 days</p>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(240 12% 37%)" }} />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(240 12% 37%)" }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                    <Tooltip
                      contentStyle={{ background: "hsl(240 22% 10%)", border: "1px solid hsl(240 18% 15%)", borderRadius: 6, fontSize: 12 }}
                      labelStyle={{ color: "hsl(240 12% 64%)" }}
                    />
                    {quota && (
                      <ReferenceLine y={quota.dailyQuota} stroke="hsl(0 84% 60%)" strokeDasharray="4 4" />
                    )}
                    <Area type="monotone" dataKey="tokens" stroke="hsl(240 60% 60%)" fill="hsl(240 60% 60% / 0.2)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Quota panel */}
          <div className="lg:w-[280px]">
            <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5 sticky top-4">
              <p className="text-micro uppercase tracking-label text-text-muted mb-4">Your plan</p>
              {quota?.orgName ? (
                <>
                  <p className="text-body font-medium text-text-primary mb-1">{quota.orgName}</p>
                  <p className="text-body-sm text-text-secondary capitalize mb-1">{quota.planName} Plan</p>
                  <p className="text-body-sm text-text-secondary">{formatTokens(quota.dailyQuota)} tokens / day</p>
                  <p className="text-micro text-text-muted mt-2">Set by your organization</p>
                </>
              ) : (
                <>
                  <p className="text-body font-medium text-text-primary mb-1 capitalize">{quota?.planName || "Free"}</p>
                  <p className="text-body-sm text-text-secondary">{formatTokens(quota?.dailyQuota || 20000)} tokens / day</p>
                  <p className="text-micro text-text-muted mt-1">Resets daily at midnight UTC</p>
                  <button
                    onClick={() => setShowPricingModal(true)}
                    className="mt-4 w-full h-9 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base"
                  >
                    Upgrade Plan →
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Detailed log */}
        <div className="bg-bg-elevated border border-border-subtle rounded-lg">
          <div className="p-5 flex items-center justify-between border-b border-border-subtle">
            <p className="text-micro uppercase tracking-label text-text-muted">Detailed log</p>
            <div className="flex items-center gap-3">
              <select value={filterAgent} onChange={(e) => { setFilterAgent(e.target.value); setPage(0); }} className={inputClass}>
                <option value="all">All agents</option>
                {AGENTS.map((a) => (
                  <option key={a.dbType} value={a.dbType}>{a.name}</option>
                ))}
                <option value="orchestrator">{ORCHESTRATOR.name}</option>
              </select>
              <button onClick={exportCsv} className="h-9 px-4 border border-border-default rounded-md text-body-sm text-text-secondary hover:bg-bg-overlay transition-base">
                Export CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-body-sm">
              <thead>
                <tr className="border-b border-border-subtle text-text-muted">
                  <th className="text-left px-5 py-3 font-medium">Time</th>
                  <th className="text-left px-5 py-3 font-medium">Agent</th>
                  <th className="text-left px-5 py-3 font-medium">Tokens</th>
                  <th className="text-left px-5 py-3 font-medium">Cost</th>
                  <th className="text-left px-5 py-3 font-medium">Duration</th>
                  <th className="text-left px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id} className="border-b border-border-subtle hover:bg-bg-overlay transition-base">
                    <td className="px-5 py-3 text-text-secondary">
                      {new Date(l.created_at).toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-text-primary">
                      <span className="flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full inline-block shrink-0"
                          style={{ backgroundColor: AGENT_COLORS[l.agent_type] || "#888" }}
                        />
                        {AGENT_DISPLAY[l.agent_type] || l.agent_type}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-text-primary font-mono">{l.total_tokens}</td>
                    <td className="px-5 py-3 text-text-secondary font-mono">${Number(l.estimated_cost_usd).toFixed(4)}</td>
                    <td className="px-5 py-3 text-text-secondary">{l.duration_seconds}s</td>
                    <td className="px-5 py-3">
                      <span className={`text-micro px-2 py-0.5 rounded ${l.status === "success" ? "text-success bg-success/10" : "text-danger bg-danger/10"}`}>
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr><td colSpan={6} className="px-5 py-8 text-center text-text-muted">No usage logged yet</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {totalLogs > 20 && (
            <div className="p-4 flex items-center justify-between border-t border-border-subtle">
              <button disabled={page === 0} onClick={() => setPage(page - 1)} className="text-body-sm text-text-muted hover:text-text-primary disabled:opacity-30">
                ← Previous
              </button>
              <span className="text-micro text-text-muted">Page {page + 1} of {Math.ceil(totalLogs / 20)}</span>
              <button disabled={(page + 1) * 20 >= totalLogs} onClick={() => setPage(page + 1)} className="text-body-sm text-text-muted hover:text-text-primary disabled:opacity-30">
                Next →
              </button>
            </div>
          )}
        </div>

        {/* Pricing Modal */}
        {showPricingModal && (
          <PricingModal onClose={() => setShowPricingModal(false)} currentPlan={quota?.planName || "free"} />
        )}
      </div>
    </AppShell>
  );
}

function PricingModal({ onClose, currentPlan }: { onClose: () => void; currentPlan: string }) {
  const plans = [
    { name: "Free", tokens: "20K", price: "$0", key: "free" },
    { name: "Starter", tokens: "100K", price: "$9 / month", key: "starter", recommended: true },
    { name: "Pro", tokens: "500K", price: "$29 / month", key: "pro" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg-base/80" onClick={onClose}>
      <div className="bg-bg-elevated border border-border-default rounded-lg p-8 max-w-[640px] w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-h3 font-medium text-text-primary mb-6">Upgrade ResearchOS</h2>

        <div className="grid grid-cols-3 gap-4 mb-6">
          {plans.map((p) => (
            <div
              key={p.key}
              className={`bg-bg-surface rounded-lg p-5 text-center ${
                p.recommended ? "border-2 border-accent" : "border border-border-subtle"
              }`}
            >
              <p className="text-body font-medium text-text-primary mb-3">{p.name}</p>
              <p className="text-h3 font-medium text-text-primary mb-1">{p.tokens}</p>
              <p className="text-body-sm text-text-muted mb-1">tokens per day</p>
              <p className="text-body font-medium text-text-primary mt-4 mb-4">{p.price}</p>
              {currentPlan === p.key ? (
                <span className="text-body-sm text-text-muted">Current</span>
              ) : (
                <button className="w-full h-9 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base">
                  Upgrade
                </button>
              )}
            </div>
          ))}
        </div>

        <p className="text-micro text-text-muted text-center mb-4">
          All plans include: 6 AI agents, unlimited projects, full pipeline automation, PDF export
        </p>

        <div className="text-center">
          <button onClick={onClose} className="text-body-sm text-text-muted hover:text-text-primary transition-base">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
