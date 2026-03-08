import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppShell } from "@/components/AppShell";
import { Plus, Compass, GitMerge, FlaskConical, PenTool, ClipboardCheck } from "lucide-react";
import { GlobalChatFAB } from "@/components/chat/GlobalChatFAB";
import { formatDistanceToNow } from "date-fns";

const agentIcons: Record<string, any> = {
  scout: Compass,
  synthesizer: GitMerge,
  methodcoach: FlaskConical,
  writer: PenTool,
  tracker: ClipboardCheck,
};

const statusColors: Record<string, string> = {
  active: "text-teal bg-teal-muted",
  paused: "text-warning bg-warning/10",
  complete: "text-success bg-success/10",
};

const pipelineLabels: Record<string, { text: string; cls: string }> = {
  idle: { text: "Not started", cls: "text-text-muted" },
  complete: { text: "All agents complete", cls: "text-success" },
  error: { text: "Pipeline error", cls: "text-danger" },
  paused: { text: "Pipeline paused", cls: "text-warning" },
};

const AGENT_LABELS: Record<string, string> = {
  scout: "Scout",
  synthesizer: "Synthesizer",
  methodcoach: "MethodCoach",
  writer: "Writer",
  tracker: "Tracker",
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [projects, setProjects] = useState<any[]>([]);
  const [agentActivity, setAgentActivity] = useState<any[]>([]);
  const [stats, setStats] = useState({ papers: 0, reviews: 0, sections: 0, submissions: 0 });
  const [showNewProject, setShowNewProject] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDomain, setNewDomain] = useState("Computer Science");

  useEffect(() => {
    if (searchParams.get("new") === "1") setShowNewProject(true);
  }, [searchParams]);

  useEffect(() => {
    if (!user) return;
    loadData();
  }, [user]);

  const loadData = async () => {
    const [projRes, papersRes, resultsRes, subsRes] = await Promise.all([
      supabase.from("projects").select("*").order("updated_at", { ascending: false }),
      supabase.from("papers").select("id", { count: "exact", head: true }),
      supabase.from("agent_results").select("*").order("created_at", { ascending: false }).limit(10),
      supabase.from("submissions").select("id", { count: "exact", head: true }),
    ]);

    if (projRes.data) setProjects(projRes.data);
    if (resultsRes.data) setAgentActivity(resultsRes.data);

    const reviewCount = resultsRes.data?.filter((r) => r.agent_type === "synthesizer").length || 0;
    const sectionCount = resultsRes.data?.filter((r) => r.agent_type === "writer").length || 0;

    setStats({
      papers: papersRes.count || 0,
      reviews: reviewCount,
      sections: sectionCount,
      submissions: subsRes.count || 0,
    });
  };

  const createProject = async () => {
    if (!newName.trim() || !user) return;
    const { data } = await supabase
      .from("projects")
      .insert({ name: newName, domain: newDomain, user_id: user.id })
      .select()
      .single();
    if (data) {
      setShowNewProject(false);
      setNewName("");
      navigate(`/project/${data.id}`);
    }
  };

  const getPipelineStatus = (project: any) => {
    const status = project.pipeline_status || "idle";
    if (status.startsWith("running_")) {
      const agent = project.pipeline_current_agent;
      return {
        text: `${AGENT_LABELS[agent] || agent} running...`,
        cls: "text-text-primary",
        dot: true,
      };
    }
    if (status === "error" && project.pipeline_error) {
      const agent = project.pipeline_error.agent;
      return { text: `Stopped at ${AGENT_LABELS[agent] || agent}`, cls: "text-danger", dot: false };
    }
    const label = pipelineLabels[status] || pipelineLabels.idle;
    return { ...label, dot: false };
  };

  return (
    <AppShell>
      <div className="p-6 lg:p-10 max-w-6xl">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-10">
          <h1 className="text-h3 font-medium text-text-primary">Dashboard</h1>
          <button
            onClick={() => setShowNewProject(true)}
            className="inline-flex items-center gap-2 bg-accent text-text-inverse px-4 py-2 rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base"
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        </div>

        {/* New project inline form */}
        {showNewProject && (
          <div className="mb-8 bg-bg-elevated border border-border-subtle rounded-lg p-5">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Project name"
                className="flex-1 h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none transition-base"
                onKeyDown={(e) => e.key === "Enter" && createProject()}
              />
              <select
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                className="h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary focus:border-accent focus:outline-none transition-base"
              >
                {["Computer Science", "Biomedical", "Engineering", "Physics", "Social Sciences", "Economics", "Mathematics", "Other"].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <button onClick={createProject} className="h-10 px-4 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base">
                Create
              </button>
              <button onClick={() => setShowNewProject(false)} className="h-10 px-4 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Empty state */}
        {projects.length === 0 && !showNewProject && (
          <p className="text-body text-text-muted mb-10">
            No projects yet.{" "}
            <button onClick={() => setShowNewProject(true)} className="text-accent hover:text-accent-hover transition-base">
              Create your first project
            </button>{" "}
            to get started.
          </p>
        )}

        {/* Projects table */}
        {projects.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <h2 className="text-body-lg font-medium text-text-primary">Active projects</h2>
              <span className="text-micro bg-bg-overlay text-text-muted border border-border-subtle px-2 py-0.5 rounded">
                {projects.length}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border-subtle">
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Name</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Domain</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Status</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Pipeline</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">Last updated</th>
                    <th className="text-right text-micro uppercase tracking-label text-text-muted font-medium pb-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project, i) => {
                    const ps = getPipelineStatus(project);
                    return (
                      <tr key={project.id} className={i % 2 === 0 ? "bg-bg-surface/50" : ""}>
                        <td className="py-3 pr-4">
                          <Link to={`/project/${project.id}`} className="text-body-sm font-medium text-text-primary hover:text-accent transition-base">
                            {project.name}
                          </Link>
                        </td>
                        <td className="py-3 pr-4">
                          {project.domain && (
                            <span className="text-micro bg-bg-overlay text-text-muted border border-border-subtle px-2 py-0.5 rounded">
                              {project.domain}
                            </span>
                          )}
                        </td>
                        <td className="py-3 pr-4">
                          <span className={`text-micro uppercase tracking-label px-2 py-0.5 rounded ${statusColors[project.status] || "text-text-muted"}`}>
                            {project.status}
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-1.5">
                            {ps.dot && <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-dot" />}
                            <span className={`text-body-sm ${ps.cls}`}>{ps.text}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-body-sm text-text-muted">
                          {project.updated_at ? formatDistanceToNow(new Date(project.updated_at), { addSuffix: true }) : "—"}
                        </td>
                        <td className="py-3 text-right">
                          <Link to={`/project/${project.id}`} className="text-body-sm text-text-secondary hover:text-text-primary transition-base">
                            Open
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Agent Activity */}
        {agentActivity.length > 0 && (
          <section className="mb-12">
            <h2 className="text-body-lg font-medium text-text-primary mb-4">Agent activity</h2>
            <div className="space-y-0">
              {agentActivity.map((activity) => {
                const Icon = agentIcons[activity.agent_type] || Compass;
                return (
                  <div key={activity.id} className="flex items-center justify-between py-3 border-b border-border-subtle">
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-text-muted" />
                      <span className="text-body-sm font-medium text-text-muted capitalize">{activity.agent_type}</span>
                      <span className="text-body-sm text-text-secondary">
                        {activity.status === "error" ? "Failed" : "Completed task"}
                      </span>
                      {activity.status === "error" && (
                        <span className="text-micro text-danger bg-danger-muted px-1.5 py-0.5 rounded">Error</span>
                      )}
                    </div>
                    <span className="text-micro text-text-muted">
                      {activity.created_at ? formatDistanceToNow(new Date(activity.created_at), { addSuffix: true }) : "—"}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Quick Stats */}
        <section>
          <h2 className="text-body-lg font-medium text-text-primary mb-4">Quick stats</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "PAPERS INDEXED", value: stats.papers },
              { label: "REVIEWS GENERATED", value: stats.reviews },
              { label: "SECTIONS DRAFTED", value: stats.sections },
              { label: "ACTIVE SUBMISSIONS", value: stats.submissions },
            ].map((stat) => (
              <div key={stat.label} className="bg-bg-elevated border border-border-subtle rounded-lg p-4">
                <p className="text-[28px] font-medium text-text-primary">{stat.value}</p>
                <p className="text-micro uppercase tracking-label text-text-muted mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
      <GlobalChatFAB />
    </AppShell>
  );
}
