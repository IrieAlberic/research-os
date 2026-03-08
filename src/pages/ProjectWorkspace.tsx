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
import { PipelineStatusBar } from "@/components/pipeline/PipelineStatusBar";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { CollaboratePanel } from "@/components/chat/CollaboratePanel";
import { usePipeline } from "@/hooks/usePipeline";
import { usePresence } from "@/hooks/usePresence";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, UserPlus } from "lucide-react";

const tabs = ["Overview", "Scout", "Synthesizer", "MethodCoach", "Writer", "Tracker"];

const agentTabMap: Record<string, string> = {
  scout: "Scout",
  synthesizer: "Synthesizer",
  methodcoach: "MethodCoach",
  writer: "Writer",
  tracker: "Tracker",
};

export default function ProjectWorkspace() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [project, setProject] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [activeTab, setActiveTab] = useState(() => {
    const saved = localStorage.getItem(`project-tab-${id}`);
    return saved && tabs.includes(saved) ? saved : "Overview";
  });
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState("");
  const [chatOpen, setChatOpen] = useState(() => localStorage.getItem(`chat-open-${id}`) === "true");
  const [collabOpen, setCollabOpen] = useState(false);
  const { onlineUsers } = usePresence(id, activeTab);

  useEffect(() => {
    localStorage.setItem(`project-tab-${id}`, activeTab);
  }, [activeTab, id]);

  useEffect(() => {
    localStorage.setItem(`chat-open-${id}`, String(chatOpen));
  }, [chatOpen, id]);

  useEffect(() => {
    if (!id) return;
    supabase.from("projects").select("*").eq("id", id).single().then(({ data }) => {
      if (data) {
        setProject(data);
        setNameValue(data.name);
      }
    });
  }, [id]);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("user_id", user.id).single().then(({ data }) => {
      if (data) setProfile(data);
    });
  }, [user]);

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

  const pipeline = usePipeline({
    projectId: id || "",
    userId: user?.id || "",
    project,
    profile,
    onComplete: () => {
      toast({
        title: "Pipeline complete",
        description: `All 5 agents finished for ${project?.name || "project"}.`,
        duration: 0, // persistent
      });
    },
  });

  const handleInterceptReview = () => {
    pipeline.pause();
    if (pipeline.interceptAgent) {
      // Navigate to the previous agent's tab to review
      const agentNames = ["scout", "synthesizer", "methodcoach", "writer", "tracker"];
      const idx = agentNames.indexOf(pipeline.interceptAgent);
      if (idx > 0) {
        setActiveTab(agentTabMap[agentNames[idx - 1]]);
      }
    }
  };

  const showStatusBar = pipeline.isRunning || pipeline.pipelineState === "paused" || pipeline.pipelineState === "error" || pipeline.pipelineState === "complete";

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

  // Tab indicators
  const getTabIndicator = (tab: string) => {
    const agentName = tab.toLowerCase();
    const agent = pipeline.agents.find((a) => a.name === agentName);
    if (!agent || pipeline.pipelineState === "idle") return null;
    if (agent.status === "running") return <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-dot ml-1.5" />;
    if (agent.status === "complete") return <div className="w-1.5 h-1.5 rounded-full bg-success ml-1.5" />;
    if (agent.status === "error") return <div className="w-1.5 h-1.5 rounded-full bg-danger ml-1.5" />;
    return null;
  };

  return (
    <AppShell>
      {/* Pipeline Status Bar */}
      {showStatusBar && (
        <PipelineStatusBar
          agents={pipeline.agents}
          totalElapsed={pipeline.totalElapsed}
          pipelineState={pipeline.pipelineState}
          interceptAgent={pipeline.interceptAgent}
          interceptCountdown={pipeline.interceptCountdown}
          onPause={pipeline.pause}
          onResume={pipeline.resume}
          onInterceptReview={handleInterceptReview}
        />
      )}

      <div className={`flex-1 transition-all duration-300 ${chatOpen ? "lg:mr-[380px]" : ""}`}>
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
          <div className="flex items-center gap-2">
            {/* Presence avatars */}
            {onlineUsers.length > 0 && (
              <div className="flex -space-x-1.5 mr-2">
                {onlineUsers.slice(0, 3).map((u) => (
                  <div
                    key={u.user_id}
                    className="w-7 h-7 rounded-full bg-bg-overlay border-2 border-bg-surface flex items-center justify-center text-[9px] font-medium text-text-primary relative"
                    title={`${u.name} — viewing ${u.current_tab}`}
                  >
                    {u.name.slice(0, 2).toUpperCase()}
                    <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-success border border-bg-surface" />
                  </div>
                ))}
              </div>
            )}
            <button
              onClick={() => { setCollabOpen(!collabOpen); setChatOpen(false); }}
              className="inline-flex items-center gap-1.5 h-8 px-3 text-body-sm text-text-secondary hover:text-text-primary border border-border-subtle rounded-md hover:bg-bg-overlay transition-fast"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Collaborate</span>
            </button>
            <button
              onClick={() => { setChatOpen(!chatOpen); setCollabOpen(false); }}
              className={`inline-flex items-center gap-1.5 h-8 px-3 text-body-sm rounded-md transition-fast ${
                chatOpen
                  ? "bg-accent text-text-inverse"
                  : "text-text-secondary hover:text-text-primary border border-border-subtle hover:bg-bg-overlay"
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Chat</span>
            </button>
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex gap-0 border-b border-border-subtle mb-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-body-sm font-medium transition-base whitespace-nowrap relative flex items-center ${
                activeTab === tab
                  ? "text-text-primary"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              {tab}
              {getTabIndicator(tab)}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === "Overview" && (
          <OverviewTab
            project={project}
            onUpdate={updateProject}
            pipelineState={pipeline.pipelineState}
            agents={pipeline.agents}
            currentAgent={pipeline.currentAgent}
            onStartPipeline={pipeline.start}
            onRetryAgent={pipeline.retryAgent}
            onSkipAgent={pipeline.skipAgent}
            onNavigateToTab={setActiveTab}
          />
        )}
        {activeTab === "Scout" && <ScoutTab projectId={project.id} />}
        {activeTab === "Synthesizer" && <SynthesizerTab projectId={project.id} />}
        {activeTab === "MethodCoach" && <MethodCoachTab projectId={project.id} />}
        {activeTab === "Writer" && <WriterTab projectId={project.id} />}
        {activeTab === "Tracker" && <TrackerTab projectId={project.id} />}
      </div>
      </div>

      {/* Chat Panel */}
      <ChatPanel
        projectId={project.id}
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        projectContext={{
          title: project.name,
          researchQuestion: project.research_question || "",
          domain: project.domain || "",
        }}
        onlineUsers={onlineUsers}
      />

      {/* Collaborate Panel */}
      <CollaboratePanel
        projectId={project.id}
        isOpen={collabOpen}
        onClose={() => setCollabOpen(false)}
        onlineUsers={onlineUsers}
      />
    </AppShell>
  );
}
