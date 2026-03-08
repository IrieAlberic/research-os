import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { CheckCircle2, Clock, Circle } from "lucide-react";

interface OverviewTabProps {
  project: any;
  onUpdate: (updates: Record<string, any>) => Promise<void>;
}

export function OverviewTab({ project, onUpdate }: OverviewTabProps) {
  const [editingQuestion, setEditingQuestion] = useState(false);
  const [editingNotes, setEditingNotes] = useState(false);
  const [question, setQuestion] = useState(project.research_question || "");
  const [notes, setNotes] = useState(project.notes || "");
  const [stats, setStats] = useState({ papers: 0, gaps: 0, sections: 0, days: 0 });

  const saveQuestion = async () => {
    await onUpdate({ research_question: question });
    setEditingQuestion(false);
  };

  const saveNotes = async () => {
    await onUpdate({ notes });
    setEditingNotes(false);
  };

  const agentStages = [
    { name: "Scout", status: "not_started" },
    { name: "Synthesizer", status: "not_started" },
    { name: "MethodCoach", status: "not_started" },
    { name: "Writer", status: "not_started" },
    { name: "Tracker", status: "not_started" },
  ];

  const StatusIcon = ({ status }: { status: string }) => {
    if (status === "complete") return <CheckCircle2 className="w-4 h-4 text-success" />;
    if (status === "running") return <Clock className="w-4 h-4 text-accent" />;
    return <Circle className="w-4 h-4 text-text-muted" />;
  };

  const statusLabel = (s: string) => {
    if (s === "complete") return "Complete";
    if (s === "running") return "Running";
    return "Not started";
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Left column */}
      <div className="flex-1 lg:w-[60%] space-y-8">
        {/* Research question */}
        <div>
          <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Research question</label>
          {editingQuestion ? (
            <div>
              <textarea
                autoFocus
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onBlur={saveQuestion}
                className="w-full min-h-[100px] bg-bg-surface border border-border-default rounded-md p-3 text-body text-text-primary focus:border-accent focus:outline-none transition-base resize-y"
              />
            </div>
          ) : (
            <p
              onClick={() => setEditingQuestion(true)}
              className="text-body text-text-primary cursor-pointer hover:text-accent transition-base min-h-[40px]"
            >
              {project.research_question || "Click to define your research question..."}
            </p>
          )}
        </div>

        {/* Project notes */}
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

        {/* Agent stages */}
        <div>
          <label className="text-micro uppercase tracking-label text-text-muted block mb-3">Agent progress</label>
          <div className="space-y-0">
            {agentStages.map((stage) => (
              <div key={stage.name} className="flex items-center justify-between py-3 border-b border-border-subtle">
                <div className="flex items-center gap-3">
                  <StatusIcon status={stage.status} />
                  <span className="text-body-sm text-text-primary">{stage.name}</span>
                </div>
                <span className={`text-micro ${stage.status === "complete" ? "text-success" : stage.status === "running" ? "text-accent" : "text-text-muted"}`}>
                  {statusLabel(stage.status)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right column */}
      <div className="lg:w-[40%] space-y-6">
        {/* Metrics */}
        <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
          <label className="text-micro uppercase tracking-label text-text-muted block mb-4">Metrics</label>
          <div className="space-y-4">
            {[
              { label: "Papers indexed", value: stats.papers },
              { label: "Gaps found", value: stats.gaps },
              { label: "Sections written", value: stats.sections },
              { label: "Days active", value: Math.max(1, Math.floor((Date.now() - new Date(project.created_at).getTime()) / 86400000)) },
            ].map((m) => (
              <div key={m.label} className="flex items-center justify-between">
                <span className="text-body-sm text-text-secondary">{m.label}</span>
                <span className="text-body-sm font-medium text-text-primary">{m.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Knowledge graph placeholder */}
        <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
          <label className="text-micro uppercase tracking-label text-text-muted block mb-4">Knowledge graph</label>
          <div className="h-[200px] flex items-center justify-center">
            <p className="text-body-sm text-text-muted">Run Scout to populate the knowledge graph.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
