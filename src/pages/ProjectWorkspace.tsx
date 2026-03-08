import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppShell } from "@/components/AppShell";
import { OverviewTab } from "@/components/project/OverviewTab";
import { ScoutTab } from "@/components/project/ScoutTab";
import { SynthesizerTab } from "@/components/project/SynthesizerTab";
import { MethodCoachTab } from "@/components/project/MethodCoachTab";
import { WriterTab } from "@/components/project/WriterTab";
import { TrackerTab } from "@/components/project/TrackerTab";

const tabs = ["Overview", "Scout", "Synthesizer", "MethodCoach", "Writer", "Tracker"];

export default function ProjectWorkspace() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [project, setProject] = useState<any>(null);
  const [activeTab, setActiveTab] = useState(() => {
    const saved = localStorage.getItem(`project-tab-${id}`);
    return saved && tabs.includes(saved) ? saved : "Overview";
  });
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState("");

  useEffect(() => {
    localStorage.setItem(`project-tab-${id}`, activeTab);
  }, [activeTab, id]);

  useEffect(() => {
    if (!id) return;
    supabase.from("projects").select("*").eq("id", id).single().then(({ data }) => {
      if (data) {
        setProject(data);
        setNameValue(data.name);
      }
    });
  }, [id]);

  const updateProject = useCallback(async (updates: Record<string, any>) => {
    if (!id) return;
    await supabase.from("projects").update(updates).eq("id", id);
    setProject((prev: any) => prev ? { ...prev, ...updates } : prev);
  }, [id]);

  const saveName = async () => {
    if (nameValue.trim()) {
      await updateProject({ name: nameValue.trim() });
    }
    setEditingName(false);
  };

  if (!project) {
    return (
      <AppShell>
        <div className="p-10">
          <div className="h-px w-48 bg-border-default overflow-hidden">
            <div className="h-full bg-accent animate-[progress-bar_2s_ease-in-out_infinite]" />
          </div>
        </div>
      </AppShell>
    );
  }

  const statusColors: Record<string, string> = {
    active: "text-teal bg-teal-muted",
    paused: "text-warning bg-warning/10",
    complete: "text-success bg-success/10",
  };

  return (
    <AppShell>
      <div className="p-6 lg:p-10 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            {editingName ? (
              <input
                autoFocus
                value={nameValue}
                onChange={(e) => setNameValue(e.target.value)}
                onBlur={saveName}
                onKeyDown={(e) => e.key === "Enter" && saveName()}
                className="text-h3 font-medium text-text-primary bg-transparent border-b border-accent outline-none"
              />
            ) : (
              <h1
                onClick={() => setEditingName(true)}
                className="text-h3 font-medium text-text-primary cursor-pointer hover:text-accent transition-base"
              >
                {project.name}
              </h1>
            )}
            {project.domain && (
              <span className="text-micro uppercase tracking-label bg-bg-overlay text-text-muted border border-border-subtle px-2 py-0.5 rounded">
                {project.domain}
              </span>
            )}
            <span className={`text-micro uppercase tracking-label px-2 py-0.5 rounded ${statusColors[project.status] || "text-text-muted"}`}>
              {project.status}
            </span>
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex gap-0 border-b border-border-subtle mb-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-body-sm font-medium transition-base whitespace-nowrap relative ${
                activeTab === tab
                  ? "text-text-primary"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === "Overview" && <OverviewTab project={project} onUpdate={updateProject} />}
        {activeTab === "Scout" && <ScoutTab projectId={project.id} />}
        {activeTab === "Synthesizer" && <SynthesizerTab projectId={project.id} />}
        {activeTab === "MethodCoach" && <MethodCoachTab projectId={project.id} />}
        {activeTab === "Writer" && <WriterTab projectId={project.id} />}
        {activeTab === "Tracker" && <TrackerTab projectId={project.id} />}
      </div>
    </AppShell>
  );
}
