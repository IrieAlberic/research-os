import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppShell } from "@/components/AppShell";
import { Plus, MoreHorizontal, Copy, Archive, Trash2, Play, RotateCcw } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { formatDistanceToNow } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { AGENTS, DB_TYPE_TO_DISPLAY } from "@/lib/agentConfig";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const statusColors: Record<string, string> = {
  active: "text-teal bg-teal-muted",
  paused: "text-warning bg-warning/10",
  complete: "text-success bg-success/10",
  archived: "text-text-muted bg-bg-overlay",
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const [projects, setProjects] = useState<any[]>([]);
  const [agentActivity, setAgentActivity] = useState<any[]>([]);
  const [stats, setStats] = useState({ papers: 0, reviews: 0, sections: 0, submissions: 0 });
  const [showNewProject, setShowNewProject] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDomain, setNewDomain] = useState("Computer Science");

  useEffect(() => {
    if (searchParams.get("new") === "1") setShowNewProject(true);
    if (searchParams.get("subscription") === "success") {
      toast({ title: "Subscription activated!", description: "Your plan is now active. Enjoy ResearchOS!" });
    }
  }, [searchParams, toast]);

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

  const duplicateProject = async (project: any) => {
    if (!user) return;
    const { data } = await supabase
      .from("projects")
      .insert({
        name: `${project.name} (copy)`,
        domain: project.domain,
        research_question: project.research_question,
        notes: project.notes,
        user_id: user.id,
      })
      .select()
      .single();
    if (data) {
      toast({ title: t("common.duplicate"), description: `"${data.name}" created.` });
      loadData();
    }
  };

  const archiveProject = async (project: any) => {
    const newStatus = project.status === "archived" ? "active" : "archived";
    await supabase.from("projects").update({ status: newStatus }).eq("id", project.id);
    toast({ title: newStatus === "archived" ? t("common.archive") : t("common.restore") });
    loadData();
  };

  const resetPipeline = async (projectId: string) => {
    await supabase.from("projects").update({
      pipeline_status: "idle",
      pipeline_current_agent: null,
      pipeline_started_at: null,
      pipeline_completed_at: null,
      pipeline_error: null,
    }).eq("id", projectId);
    toast({ title: t("common.resetPipeline") });
    loadData();
  };

  const deleteProject = async (project: any) => {
    await supabase.from("projects").delete().eq("id", project.id);
    toast({ title: t("common.delete"), description: `"${project.name}" has been permanently deleted.` });
    loadData();
  };

  const getPipelineStatus = (project: any) => {
    const status = project.pipeline_status || "idle";
    if (status.startsWith("running_")) {
      const agent = project.pipeline_current_agent;
      const displayName = DB_TYPE_TO_DISPLAY[agent] || agent;
      return { text: `${displayName} running...`, cls: "text-text-primary", dot: true };
    }
    if (status === "error" && project.pipeline_error) {
      const agent = project.pipeline_error.agent;
      const displayName = DB_TYPE_TO_DISPLAY[agent] || agent;
      return { text: `Stopped at ${displayName}`, cls: "text-danger", dot: false };
    }
    const labels: Record<string, { text: string; cls: string }> = {
      idle: { text: "Not started", cls: "text-text-muted" },
      complete: { text: t("pipeline.complete"), cls: "text-success" },
      error: { text: "Pipeline error", cls: "text-danger" },
      paused: { text: t("pipeline.paused"), cls: "text-warning" },
    };
    const label = labels[status] || labels.idle;
    return { ...label, dot: false };
  };

  const activeProjects = projects.filter((p) => p.status !== "archived");
  const archivedProjects = projects.filter((p) => p.status === "archived");

  return (
    <AppShell>
      <SEOHead title="Dashboard — ResearchOS" noindex />
      <div className="p-6 lg:p-10 max-w-6xl">
        <div className="flex items-center justify-between mb-10">
          <h1 className="text-h3 font-medium text-text-primary">{t("dashboard.title")}</h1>
          <button
            onClick={() => setShowNewProject(true)}
            className="inline-flex items-center gap-2 bg-accent text-text-inverse px-4 py-2 rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base"
          >
            <Plus className="w-4 h-4" />
            {t("common.newProject")}
          </button>
        </div>

        {showNewProject && (
          <div className="mb-8 bg-bg-elevated border border-border-subtle rounded-lg p-5">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={t("common.projectName")}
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
                {t("common.create")}
              </button>
              <button onClick={() => setShowNewProject(false)} className="h-10 px-4 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base">
                {t("common.cancel")}
              </button>
            </div>
          </div>
        )}

        {activeProjects.length === 0 && !showNewProject && (
          <p className="text-body text-text-muted mb-10">
            {t("dashboard.noProjects")}{" "}
            <button onClick={() => setShowNewProject(true)} className="text-accent hover:text-accent-hover transition-base">
              {t("dashboard.createFirst")}
            </button>{" "}
            {t("dashboard.toGetStarted")}
          </p>
        )}

        {activeProjects.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <h2 className="text-body-lg font-medium text-text-primary">{t("dashboard.activeProjects")}</h2>
              <span className="text-micro bg-bg-overlay text-text-muted border border-border-subtle px-2 py-0.5 rounded">
                {activeProjects.length}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border-subtle">
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">{t("dashboard.name")}</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">{t("dashboard.domain")}</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">{t("dashboard.pipeline")}</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">{t("dashboard.lastUpdated")}</th>
                    <th className="text-right text-micro uppercase tracking-label text-text-muted font-medium pb-3">{t("dashboard.actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {activeProjects.map((project, i) => {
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
                          <div className="flex items-center gap-1.5">
                            {ps.dot && <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-dot" />}
                            <span className={`text-body-sm ${ps.cls}`}>{ps.text}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-body-sm text-text-muted">
                          {project.updated_at ? formatDistanceToNow(new Date(project.updated_at), { addSuffix: true }) : "—"}
                        </td>
                        <td className="py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Link to={`/project/${project.id}`} className="text-body-sm text-text-secondary hover:text-text-primary transition-base mr-2">
                              {t("common.open")}
                            </Link>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button className="h-7 w-7 flex items-center justify-center rounded hover:bg-bg-overlay transition-base text-text-muted hover:text-text-primary">
                                  <MoreHorizontal className="w-4 h-4" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-48">
                                <DropdownMenuItem onClick={() => navigate(`/project/${project.id}`)}>
                                  <Play className="w-3.5 h-3.5 mr-2" />
                                  {t("common.openProject")}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => duplicateProject(project)}>
                                  <Copy className="w-3.5 h-3.5 mr-2" />
                                  {t("common.duplicate")}
                                </DropdownMenuItem>
                                {project.pipeline_status === "error" && (
                                  <DropdownMenuItem onClick={() => resetPipeline(project.id)}>
                                    <RotateCcw className="w-3.5 h-3.5 mr-2" />
                                    {t("common.resetPipeline")}
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem onClick={() => archiveProject(project)}>
                                  <Archive className="w-3.5 h-3.5 mr-2" />
                                  {t("common.archive")}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => deleteProject(project)}
                                  className="text-danger focus:text-danger"
                                >
                                  <Trash2 className="w-3.5 h-3.5 mr-2" />
                                  {t("common.delete")}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {archivedProjects.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <h2 className="text-body-lg font-medium text-text-muted">{t("dashboard.archived")}</h2>
              <span className="text-micro bg-bg-overlay text-text-muted border border-border-subtle px-2 py-0.5 rounded">
                {archivedProjects.length}
              </span>
            </div>
            <div className="space-y-0">
              {archivedProjects.map((project) => (
                <div key={project.id} className="flex items-center justify-between py-3 border-b border-border-subtle">
                  <div className="flex items-center gap-3">
                    <span className="text-body-sm text-text-muted">{project.name}</span>
                    {project.domain && (
                      <span className="text-micro bg-bg-overlay text-text-muted border border-border-subtle px-2 py-0.5 rounded">
                        {project.domain}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => archiveProject(project)} className="text-micro text-text-muted hover:text-text-primary transition-base">
                      {t("common.restore")}
                    </button>
                    <button onClick={() => deleteProject(project)} className="text-micro text-danger hover:text-danger/80 transition-base">
                      {t("common.delete")}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {agentActivity.length > 0 && (
          <section className="mb-12">
            <h2 className="text-body-lg font-medium text-text-primary mb-4">{t("dashboard.agentActivity")}</h2>
            <div className="space-y-0">
              {agentActivity.map((activity) => {
                const agentInfo = AGENTS.find((a) => a.dbType === activity.agent_type);
                const Icon = agentInfo?.icon;
                const displayName = agentInfo?.name || activity.agent_type;
                return (
                  <div key={activity.id} className="flex items-center justify-between py-3 border-b border-border-subtle">
                    <div className="flex items-center gap-3">
                      {Icon && <Icon className="w-4 h-4 text-text-muted" />}
                      <span className="text-body-sm font-medium text-text-muted">{displayName}</span>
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

        <section>
          <h2 className="text-body-lg font-medium text-text-primary mb-4">{t("dashboard.quickStats")}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: t("dashboard.papersIndexed"), value: stats.papers },
              { label: t("dashboard.reviewsGenerated"), value: stats.reviews },
              { label: t("dashboard.sectionsDrafted"), value: stats.sections },
              { label: t("dashboard.activeSubmissions"), value: stats.submissions },
            ].map((stat) => (
              <div key={stat.label} className="bg-bg-elevated border border-border-subtle rounded-lg p-4">
                <p className="text-[28px] font-medium text-text-primary">{stat.value}</p>
                <p className="text-micro uppercase tracking-label text-text-muted mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
