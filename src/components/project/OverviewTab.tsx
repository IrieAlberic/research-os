import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { CheckCircle2, Clock, Circle } from "lucide-react";
import { AgentProgressRail } from "@/components/pipeline/AgentProgressRail";
import { AgentErrorCard } from "@/components/pipeline/AgentErrorCard";
import { PipelineResultsAccordion } from "@/components/pipeline/PipelineResultsAccordion";
import { LiveThinkingPanel } from "@/components/LiveThinkingPanel";
import { QuotaWarning } from "@/components/QuotaWarning";
import { useUsageTracking } from "@/hooks/useUsageTracking";
import type { QuotaInfo } from "@/hooks/useUsageTracking";
import type { AgentState, PipelineState } from "@/hooks/usePipeline";

interface OverviewTabProps {
  project: any;
  onUpdate: (updates: Record<string, any>) => Promise<void>;
  // Pipeline props
  pipelineState: PipelineState;
  agents: AgentState[];
  currentAgent: AgentState | undefined;
  onStartPipeline: () => void;
  onRetryAgent: (name: string) => void;
  onSkipAgent: (name: string) => void;
  onNavigateToTab: (tab: string) => void;
}

export function OverviewTab({
  project,
  onUpdate,
  pipelineState,
  agents,
  currentAgent,
  onStartPipeline,
  onRetryAgent,
  onSkipAgent,
  onNavigateToTab,
}: OverviewTabProps) {
  const [editingQuestion, setEditingQuestion] = useState(false);
  const [editingNotes, setEditingNotes] = useState(false);
  const [question, setQuestion] = useState(project.research_question || "");
  const [notes, setNotes] = useState(project.notes || "");
  const [stats, setStats] = useState({ papers: 0, gaps: 0, sections: 0, days: 0, projectTokens: 0, projectCost: 0 });
  const { checkQuota } = useUsageTracking();
  const [quota, setQuota] = useState<QuotaInfo | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!project.id || !user) return;
    Promise.all([
      supabase.from("papers").select("id", { count: "exact", head: true }).eq("project_id", project.id),
      supabase.from("agent_results").select("id", { count: "exact", head: true }).eq("project_id", project.id).eq("agent_type", "synthesizer"),
      supabase.from("agent_results").select("id", { count: "exact", head: true }).eq("project_id", project.id).eq("agent_type", "writer"),
      supabase.from("usage_logs").select("total_tokens, estimated_cost_usd").eq("project_id", project.id),
    ]).then(([papersRes, gapsRes, sectionsRes, usageRes]) => {
      const projectTokens = (usageRes.data || []).reduce((s: number, r: any) => s + (r.total_tokens || 0), 0);
      const projectCost = (usageRes.data || []).reduce((s: number, r: any) => s + Number(r.estimated_cost_usd || 0), 0);
      setStats({
        papers: papersRes.count || 0,
        gaps: gapsRes.count || 0,
        sections: sectionsRes.count || 0,
        days: Math.max(1, Math.floor((Date.now() - new Date(project.created_at).getTime()) / 86400000)),
        projectTokens,
        projectCost,
      });
    });
    checkQuota().then(setQuota);
  }, [project.id, user, checkQuota]);

  const saveQuestion = async () => {
    await onUpdate({ research_question: question });
    setEditingQuestion(false);
  };

  const saveNotes = async () => {
    await onUpdate({ notes });
    setEditingNotes(false);
  };

  const isRunning = pipelineState.startsWith("running_");
  const isPipelineActive = isRunning || pipelineState === "paused" || pipelineState === "error" || pipelineState === "complete";
  const errorAgent = agents.find((a) => a.status === "error");

  return (
    <div className="space-y-8">
      {/* Research question & notes */}
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 lg:w-[60%] space-y-8">
          <div>
            <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Research question</label>
            {editingQuestion ? (
              <textarea
                autoFocus
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onBlur={saveQuestion}
                className="w-full min-h-[100px] bg-bg-surface border border-border-default rounded-md p-3 text-body text-text-primary focus:border-accent focus:outline-none transition-base resize-y"
              />
            ) : (
              <p
                onClick={() => setEditingQuestion(true)}
                className="text-body text-text-primary cursor-pointer hover:text-accent transition-base min-h-[40px]"
              >
                {project.research_question || "Click to define your research question..."}
              </p>
            )}
          </div>

          <div>
            <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Project notes</label>
            {editingNotes ? (
              <textarea
                autoFocus
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                onBlur={saveNotes}
                className="w-full min-h-[120px] bg-bg-surface border border-border-default rounded-md p-3 text-body text-text-secondary focus:border-accent focus:outline-none transition-base resize-y"
              />
            ) : (
              <p
                onClick={() => setEditingNotes(true)}
                className="text-body text-text-secondary cursor-pointer hover:text-text-primary transition-base min-h-[40px]"
              >
                {project.notes || "Click to add notes..."}
              </p>
            )}
          </div>

          {/* Quota warning */}
          {pipelineState === "idle" && quota && (
            <QuotaWarning quota={quota} onProceed={onStartPipeline} />
          )}

          {/* Run Full Pipeline button — only when idle */}
          {pipelineState === "idle" && (!quota || quota.allowed) && (
            <div>
              <button
                onClick={onStartPipeline}
                disabled={!project.research_question?.trim()}
                className="w-full h-11 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base disabled:opacity-50"
              >
                Run Full Pipeline
              </button>
              <p className="text-micro text-text-muted mt-2 text-center">
                Scout → Synthesizer → MethodCoach → Writer → Tracker will run automatically in sequence.
              </p>
            </div>
          )}
        </div>

        {/* Right column: metrics */}
        <div className="lg:w-[40%] space-y-6">
          <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
            <label className="text-micro uppercase tracking-label text-text-muted block mb-4">Metrics</label>
            <div className="space-y-4">
              {[
                { label: "Papers indexed", value: stats.papers },
                { label: "Syntheses generated", value: stats.gaps },
                { label: "Sections written", value: stats.sections },
                { label: "Days active", value: stats.days },
                { label: "Project tokens", value: stats.projectTokens >= 1000 ? `${(stats.projectTokens / 1000).toFixed(1)}K` : stats.projectTokens },
                { label: "Est. project cost", value: `$${stats.projectCost.toFixed(2)}` },
              ].map((m) => (
                <div key={m.label} className="flex items-center justify-between">
                  <span className="text-body-sm text-text-secondary">{m.label}</span>
                  <span className="text-body-sm font-medium text-text-primary">{m.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Pipeline Command Center — only when active */}
      {isPipelineActive && (
        <div className="space-y-6 animate-fade-up">
          {/* Agent Progress Rail */}
          <div>
            <label className="text-micro uppercase tracking-label text-text-muted block mb-3">Agent progress</label>
            <AgentProgressRail agents={agents} onRetry={onRetryAgent} onSkip={onSkipAgent} />
          </div>

          {/* Live Thinking Panel for current agent */}
          {currentAgent && currentAgent.thoughts.length > 0 && (
            <LiveThinkingPanel
              agentName={currentAgent.name.charAt(0).toUpperCase() + currentAgent.name.slice(1)}
              thoughts={currentAgent.thoughts}
              isComplete={currentAgent.status === "complete"}
              elapsedSeconds={currentAgent.elapsedSeconds}
            />
          )}

          {/* Error card */}
          {errorAgent && (
            <AgentErrorCard
              agentName={errorAgent.name}
              error={errorAgent.error || "Unknown error"}
              errorType={errorAgent.errorType}
              onRetry={() => onRetryAgent(errorAgent.name)}
              onSkip={() => onSkipAgent(errorAgent.name)}
            />
          )}

          {/* Results accordion */}
          <PipelineResultsAccordion agents={agents} onNavigateToTab={onNavigateToTab} />
        </div>
      )}

      {/* Static agent progress when idle (no pipeline active) */}
      {pipelineState === "idle" && (
          <div>
            <label className="text-micro uppercase tracking-label text-text-muted block mb-3">Agent progress</label>
            <div className="space-y-0">
              {["Alberic", "Irie", "Foster", "Bi", "Tra"].map((name) => (
                <div key={name} className="flex items-center justify-between py-3 border-b border-border-subtle">
                  <div className="flex items-center gap-3">
                    <Circle className="w-4 h-4 text-text-muted" />
                    <span className="text-body-sm text-text-primary">{name}</span>
                  </div>
                  <span className="text-micro text-text-muted">Not started</span>
                </div>
              ))}
            </div>
          </div>
      )}
    </div>
  );
}
