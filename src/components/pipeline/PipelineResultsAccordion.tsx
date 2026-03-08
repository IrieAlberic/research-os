import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { AgentState } from "@/hooks/usePipeline";

interface PipelineResultsAccordionProps {
  agents: AgentState[];
  onNavigateToTab: (tab: string) => void;
}

const LABELS: Record<string, string> = {
  scout: "Scout",
  synthesizer: "Synthesizer",
  methodcoach: "MethodCoach",
  writer: "Writer",
  tracker: "Tracker",
};

const TAB_MAP: Record<string, string> = {
  scout: "Scout",
  synthesizer: "Synthesizer",
  methodcoach: "MethodCoach",
  writer: "Writer",
  tracker: "Tracker",
};

const formatTime = (s: number) => {
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

export function PipelineResultsAccordion({ agents, onNavigateToTab }: PipelineResultsAccordionProps) {
  const completedAgents = agents.filter((a) => a.status === "complete" && a.result);
  const [openItems, setOpenItems] = useState<Set<string>>(() => {
    // Open the most recently completed
    if (completedAgents.length > 0) return new Set([completedAgents[completedAgents.length - 1].name]);
    return new Set();
  });

  const toggle = (name: string) => {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  if (completedAgents.length === 0) return null;

  return (
    <div className="space-y-2">
      <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Completed results</label>
      {completedAgents.map((agent) => {
        const isOpen = openItems.has(agent.name);
        return (
          <div key={agent.name} className="bg-bg-elevated border border-border-subtle rounded-lg overflow-hidden">
            <button
              onClick={() => toggle(agent.name)}
              className="w-full flex items-center justify-between px-4 py-3 hover:bg-bg-overlay transition-base"
            >
              <div className="flex items-center gap-3">
                <span className="text-body-sm font-medium text-text-primary">{LABELS[agent.name]}</span>
                <span className="text-micro text-text-muted">{formatTime(agent.elapsedSeconds)}</span>
                {agent.summary && (
                  <span className="text-micro bg-bg-overlay text-text-muted border border-border-subtle px-2 py-0.5 rounded">
                    {agent.summary}
                  </span>
                )}
              </div>
              {isOpen ? <ChevronUp className="w-4 h-4 text-text-muted" /> : <ChevronDown className="w-4 h-4 text-text-muted" />}
            </button>
            {isOpen && (
              <div className="px-4 pb-4 border-t border-border-subtle">
                <div className="pt-3">
                  <AgentResultPreview agent={agent} />
                  <button
                    onClick={() => onNavigateToTab(TAB_MAP[agent.name])}
                    className="mt-3 text-body-sm text-accent hover:text-accent-hover transition-base"
                  >
                    View full results in {LABELS[agent.name]} tab →
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function AgentResultPreview({ agent }: { agent: AgentState }) {
  const r = agent.result;
  if (!r) return null;

  switch (agent.name) {
    case "scout":
      return (
        <div className="space-y-2">
          {(r.papers || []).slice(0, 5).map((p: any, i: number) => (
            <div key={i} className="flex items-center gap-3">
              <span className="text-body-sm text-text-primary flex-1 truncate">{p.title}</span>
              <span className="text-micro text-text-muted">{p.year}</span>
              {p.relevance_score && (
                <div className="flex items-center gap-1">
                  <div className="w-12 h-1 bg-bg-overlay rounded-full overflow-hidden">
                    <div className="h-full bg-accent rounded-full" style={{ width: `${p.relevance_score}%` }} />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      );
    case "synthesizer":
      return (
        <div className="space-y-3">
          {r.literature_review && (
            <div className="relative">
              <p className="text-body-sm text-text-secondary line-clamp-3">{r.literature_review}</p>
              <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-bg-elevated to-transparent" />
            </div>
          )}
          {r.research_gaps && (
            <div className="flex gap-2 flex-wrap">
              {r.research_gaps.slice(0, 3).map((g: any, i: number) => (
                <span key={i} className="text-micro bg-bg-overlay text-text-muted border border-border-subtle px-2 py-0.5 rounded">
                  {g.title}
                  {g.impact && <span className={`ml-1 ${g.impact === "High" ? "text-danger" : "text-warning"}`}>• {g.impact}</span>}
                </span>
              ))}
            </div>
          )}
        </div>
      );
    case "methodcoach":
      return (
        <div>
          {r.recommended_methodology && (
            <div>
              <p className="text-body-sm font-medium text-text-primary">{r.recommended_methodology.name}</p>
              <p className="text-body-sm text-text-secondary line-clamp-2 mt-1">{r.recommended_methodology.rationale}</p>
              {r.experimental_design?.phases && (
                <p className="text-micro text-text-muted mt-1">
                  {r.experimental_design.phases.length} phases • {r.recommended_methodology.estimated_duration_weeks} weeks
                </p>
              )}
            </div>
          )}
        </div>
      );
    case "writer":
      return (
        <div className="relative">
          <p className="text-body-sm text-text-secondary line-clamp-4">{r.content?.slice(0, 300)}</p>
          <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-bg-elevated to-transparent" />
          <p className="text-micro text-text-muted mt-2">{r.word_count || 0} words</p>
        </div>
      );
    case "tracker":
      return (
        <div className="flex items-center gap-3">
          <span className="text-body-sm text-text-primary">{r.journal || "Submission"}</span>
          <span className="text-micro bg-bg-overlay text-text-muted border border-border-subtle px-2 py-0.5 rounded">
            In Preparation
          </span>
        </div>
      );
    default:
      return null;
  }
}
