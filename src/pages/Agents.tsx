import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppShell } from "@/components/AppShell";
import { Compass, GitMerge, FlaskConical, PenTool, ClipboardCheck, ChevronDown, ChevronUp } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const agentDefs = [
  { name: "Scout", icon: Compass, desc: "Literature discovery" },
  { name: "Synthesizer", icon: GitMerge, desc: "Analysis & synthesis" },
  { name: "MethodCoach", icon: FlaskConical, desc: "Methodology design" },
  { name: "Writer", icon: PenTool, desc: "Academic writing" },
  { name: "Tracker", icon: ClipboardCheck, desc: "Submission tracking" },
];

export default function Agents() {
  const { user } = useAuth();
  const [results, setResults] = useState<any[]>([]);
  const [errors, setErrors] = useState<any[]>([]);
  const [expandedError, setExpandedError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase
        .from("agent_results")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20),
      supabase
        .from("agent_results")
        .select("*")
        .eq("status", "error")
        .order("created_at", { ascending: false })
        .limit(20),
    ]).then(([allRes, errRes]) => {
      if (allRes.data) setResults(allRes.data);
      if (errRes.data) setErrors(errRes.data);
    });
  }, [user]);

  const getAgentStats = (type: string) => {
    const agentResults = results.filter((r) => r.agent_type === type.toLowerCase());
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
      <div className="p-6 lg:p-10 max-w-6xl">
        <h1 className="text-h3 font-medium text-text-primary mb-1">Research agents</h1>
        <p className="text-body text-text-secondary mb-10">Five specialized agents, autonomously orchestrated.</p>

        {/* Pipeline diagram */}
        <div className="mb-12 overflow-x-auto">
          <svg viewBox="0 0 900 80" className="w-full max-w-4xl h-20">
            {agentDefs.map((agent, i) => {
              const x = i * 180;
              return (
                <g key={agent.name}>
                  <rect x={x} y={15} width={140} height={50} rx={6} fill="hsl(240, 22%, 10%)" stroke="hsl(240, 14%, 18%)" strokeWidth={1} />
                  <text x={x + 70} y={45} textAnchor="middle" fill="hsl(240, 10%, 94%)" fontSize={13} fontFamily="Geist, system-ui, sans-serif">
                    {agent.name}
                  </text>
                  {i < agentDefs.length - 1 && (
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
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Status</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Completed</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Errors</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Avg. time</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3">Last run</th>
                </tr>
              </thead>
              <tbody>
                {agentDefs.map((agent, i) => {
                  const stats = getAgentStats(agent.name);
                  return (
                    <tr key={agent.name} className={i % 2 === 0 ? "bg-bg-surface/50" : ""}>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <agent.icon className="w-4 h-4 text-text-muted" />
                          <span className="text-body-sm font-medium text-text-primary">{agent.name}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <span className={`text-micro uppercase tracking-label px-2 py-0.5 rounded ${
                          stats.completed > 0 ? "text-success bg-success/10" : "text-text-muted"
                        }`}>
                          {stats.completed > 0 ? "Active" : "Idle"}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-body-sm text-text-secondary">{stats.completed}</td>
                      <td className="py-3 pr-4 text-body-sm text-text-muted">
                        {stats.errors > 0 ? (
                          <span className="text-danger">{stats.errors}</span>
                        ) : (
                          "0"
                        )}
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
                      <td className="py-3 pr-4 text-body-sm text-text-secondary capitalize">{r.agent_type}</td>
                      <td className="py-3 pr-4 text-body-sm text-text-muted">{r.duration_seconds || 0}s</td>
                      <td className="py-3">
                        <span className={`text-micro uppercase tracking-label px-2 py-0.5 rounded ${
                          r.status === "error"
                            ? "text-danger bg-danger-muted"
                            : "text-success bg-success/10"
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
              {errors.map((err) => (
                <div key={err.id} className="bg-bg-elevated border border-border-subtle rounded-lg overflow-hidden">
                  <button
                    onClick={() => setExpandedError(expandedError === err.id ? null : err.id)}
                    className="w-full flex items-center justify-between px-4 py-3 hover:bg-bg-overlay transition-base"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-micro text-text-muted">
                        {err.created_at ? formatDistanceToNow(new Date(err.created_at), { addSuffix: true }) : "—"}
                      </span>
                      <span className="text-body-sm font-medium text-text-primary capitalize">{err.agent_type}</span>
                      {err.error_type && (
                        <span className="text-micro bg-danger-muted text-danger px-1.5 py-0.5 rounded">
                          {err.error_type}
                        </span>
                      )}
                      <span className="text-body-sm text-text-muted truncate max-w-[300px]">
                        {err.error_message || "Unknown error"}
                      </span>
                    </div>
                    {expandedError === err.id ? (
                      <ChevronUp className="w-4 h-4 text-text-muted" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-text-muted" />
                    )}
                  </button>
                  {expandedError === err.id && (
                    <div className="px-4 pb-4 border-t border-border-subtle pt-3">
                      <p className="text-body-sm text-text-secondary">{err.error_message || "No details available."}</p>
                      {err.input_params && (
                        <details className="mt-2">
                          <summary className="text-micro text-text-muted cursor-pointer">Input parameters</summary>
                          <pre className="text-micro text-text-muted mt-1 bg-bg-base p-2 rounded overflow-x-auto">
                            {JSON.stringify(err.input_params, null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
