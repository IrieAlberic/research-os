import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppShell } from "@/components/AppShell";
import { Compass, GitMerge, FlaskConical, PenTool, ClipboardCheck, ChevronRight } from "lucide-react";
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

  useEffect(() => {
    if (!user) return;
    supabase
      .from("agent_results")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data }) => {
        if (data) setResults(data);
      });
  }, [user]);

  const getAgentStats = (type: string) => {
    const agentResults = results.filter((r) => r.agent_type === type.toLowerCase());
    return {
      completed: agentResults.length,
      avgTime: agentResults.length > 0
        ? Math.round(agentResults.reduce((sum, r) => sum + (r.duration_seconds || 0), 0) / agentResults.length)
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
                  <rect
                    x={x}
                    y={15}
                    width={140}
                    height={50}
                    rx={6}
                    fill="hsl(240, 22%, 10%)"
                    stroke="hsl(240, 14%, 18%)"
                    strokeWidth={1}
                  />
                  <text
                    x={x + 70}
                    y={45}
                    textAnchor="middle"
                    fill="hsl(240, 10%, 94%)"
                    fontSize={13}
                    fontFamily="Geist, system-ui, sans-serif"
                  >
                    {agent.name}
                  </text>
                  {i < agentDefs.length - 1 && (
                    <line
                      x1={x + 140}
                      y1={40}
                      x2={x + 180}
                      y2={40}
                      stroke="hsl(240, 18%, 15%)"
                      strokeWidth={1}
                      markerEnd="url(#arrow)"
                    />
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
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Tasks completed</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Avg. response time</th>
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
          <section>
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
                        <span className="text-micro uppercase tracking-label text-success bg-success/10 px-2 py-0.5 rounded">
                          Complete
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
