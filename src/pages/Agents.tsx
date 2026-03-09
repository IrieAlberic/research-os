import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppShell } from "@/components/AppShell";
import { SEOHead } from "@/components/SEOHead";
import { ChevronDown, ChevronUp } from "lucide-react";
import { AGENTS, DB_TYPE_TO_DISPLAY, DB_TYPE_TO_ROLE_KEY } from "@/lib/agentConfig";
import { formatDistanceToNow } from "date-fns";

export default function Agents() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [results, setResults] = useState<any[]>([]);
  const [errors, setErrors] = useState<any[]>([]);
  const [expandedError, setExpandedError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from("agent_results").select("*").order("created_at", { ascending: false }).limit(20),
      supabase.from("agent_results").select("*").eq("status", "error").order("created_at", { ascending: false }).limit(20),
    ]).then(([allRes, errRes]) => {
      if (allRes.data) setResults(allRes.data);
      if (errRes.data) setErrors(errRes.data);
    });
  }, [user]);

  const getAgentStats = (dbType: string) => {
    const agentResults = results.filter((r) => r.agent_type === dbType);
    const successResults = agentResults.filter((r) => r.status !== "error");
    const errorResults = agentResults.filter((r) => r.status === "error");
    return {
      completed: successResults.length,
      errors: errorResults.length,
      avgTime: successResults.length > 0
        ? Math.round(successResults.reduce((sum, r) => sum + (r.duration_seconds || 0), 0) / successResults.length)
        : 0,
      lastRun: agentResults[0]?.created_at || null,
    };
  };

  return (
    <AppShell>
      <SEOHead title="Agents — ResearchOS" noindex />
      <div className="p-6 lg:p-10 max-w-6xl">
        <h1 className="text-h3 font-medium text-text-primary mb-1">{t("nav.agents")}</h1>
        <p className="text-body text-text-secondary mb-10">Six specialized agents, autonomously orchestrated.</p>

        {/* Pipeline diagram */}
        <div className="mb-12 overflow-x-auto">
          <svg viewBox="0 0 900 100" className="w-full max-w-4xl h-24">
            {AGENTS.map((agent, i) => {
              const x = i * 180;
              return (
                <g key={agent.key}>
                  <rect x={x} y={10} width={140} height={60} rx={6} fill="hsl(240, 22%, 10%)" stroke="hsl(240, 14%, 18%)" strokeWidth={1} />
                  <text x={x + 70} y={37} textAnchor="middle" fill="hsl(240, 10%, 94%)" fontSize={13} fontFamily="Geist, system-ui, sans-serif">
                    {agent.name}
                  </text>
                  <text x={x + 70} y={55} textAnchor="middle" fill="hsl(240, 12%, 37%)" fontSize={10} fontFamily="Geist, system-ui, sans-serif">
                    {t(`${agent.i18nKey}.role`)}
                  </text>
                  {i < AGENTS.length - 1 && (
                    <line x1={x + 140} y1={40} x2={x + 180} y2={40} stroke="hsl(240, 18%, 15%)" strokeWidth={1} markerEnd="url(#arrow)" />
                  )}
                </g>
              );
            })}
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(240, 18%, 15%)" />
              </marker>
            </defs>
          </svg>
        </div>

        {/* Agent table */}
        <section className="mb-12">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border-subtle">
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Agent</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Role</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Status</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Completed</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Errors</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Avg. time</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3">Last run</th>
                </tr>
              </thead>
              <tbody>
                {AGENTS.map((agent, i) => {
                  const stats = getAgentStats(agent.dbType);
                  return (
                    <tr key={agent.key} className={i % 2 === 0 ? "bg-bg-surface/50" : ""}>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-medium"
                            style={{ backgroundColor: `${agent.color}15`, color: agent.color }}
                          >
                            {agent.initial}
                          </div>
                          <span className="text-body-sm font-medium text-text-primary">{agent.name}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-body-sm text-text-muted">{t(`${agent.i18nKey}.role`)}</td>
                      <td className="py-3 pr-4">
                        <span className={`text-micro uppercase tracking-label px-2 py-0.5 rounded ${
                          stats.completed > 0 ? "text-success bg-success/10" : "text-text-muted"
                        }`}>
                          {stats.completed > 0 ? "Active" : "Idle"}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-body-sm text-text-secondary">{stats.completed}</td>
                      <td className="py-3 pr-4 text-body-sm text-text-muted">
                        {stats.errors > 0 ? <span className="text-danger">{stats.errors}</span> : "0"}
                      </td>
                      <td className="py-3 pr-4 text-body-sm text-text-muted">{stats.avgTime}s</td>
                      <td className="py-3 text-body-sm text-text-muted">
                        {stats.lastRun ? formatDistanceToNow(new Date(stats.lastRun), { addSuffix: true }) : "Never"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent runs */}
        {results.length > 0 && (
          <section className="mb-12">
            <h2 className="text-body-lg font-medium text-text-primary mb-4">Recent runs</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border-subtle">
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Timestamp</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Agent</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Duration</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {results.slice(0, 10).map((r, i) => (
                    <tr key={r.id} className={i % 2 === 0 ? "bg-bg-surface/50" : ""}>
                      <td className="py-3 pr-4 text-body-sm text-text-muted">
                        {r.created_at ? formatDistanceToNow(new Date(r.created_at), { addSuffix: true }) : "—"}
                      </td>
                      <td className="py-3 pr-4 text-body-sm text-text-secondary">{DB_TYPE_TO_DISPLAY[r.agent_type] || r.agent_type}</td>
                      <td className="py-3 pr-4 text-body-sm text-text-muted">{r.duration_seconds || 0}s</td>
                      <td className="py-3">
                        <span className={`text-micro uppercase tracking-label px-2 py-0.5 rounded ${
                          r.status === "error" ? "text-danger bg-danger-muted" : "text-success bg-success/10"
                        }`}>
                          {r.status === "error" ? "Error" : "Complete"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Error log */}
        {errors.length > 0 && (
          <section>
            <h2 className="text-body-lg font-medium text-text-primary mb-4">Error log</h2>
            <div className="space-y-2">
              {errors.map((err) => {
                const displayName = DB_TYPE_TO_DISPLAY[err.agent_type] || err.agent_type;
                const roleKey = DB_TYPE_TO_ROLE_KEY[err.agent_type];
                return (
                  <div key={err.id} className="bg-bg-elevated border border-border-subtle rounded-lg overflow-hidden">
                    <button
                      onClick={() => setExpandedError(expandedError === err.id ? null : err.id)}
                      className="w-full flex items-center justify-between px-4 py-3 hover:bg-bg-overlay transition-base"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-micro text-text-muted">
                          {err.created_at ? formatDistanceToNow(new Date(err.created_at), { addSuffix: true }) : "—"}
                        </span>
                        <div>
                          <span className="text-body-sm font-medium text-text-primary">{displayName}</span>
                          {roleKey && <span className="text-micro text-text-muted ml-2">{t(roleKey)}</span>}
                        </div>
                        {err.error_type && (
                          <span className="text-micro bg-danger-muted text-danger px-1.5 py-0.5 rounded">{err.error_type}</span>
                        )}
                      </div>
                      {expandedError === err.id ? <ChevronUp className="w-4 h-4 text-text-muted" /> : <ChevronDown className="w-4 h-4 text-text-muted" />}
                    </button>
                    {expandedError === err.id && (
                      <div className="px-4 pb-4 border-t border-border-subtle pt-3">
                        <p className="text-body-sm text-text-secondary">{err.error_message || "No details available."}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
