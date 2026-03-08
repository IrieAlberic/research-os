import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useAgentStream } from "@/hooks/useAgentStream";
import { LiveThinkingPanel } from "@/components/LiveThinkingPanel";

interface SynthesizerTabProps {
  projectId: string;
}

const modes = ["Literature Review", "Gap Analysis", "Methodology Comparison", "Chronological"];

export function SynthesizerTab({ projectId }: SynthesizerTabProps) {
  const { user } = useAuth();
  const [papers, setPapers] = useState<any[]>([]);
  const [selectedPapers, setSelectedPapers] = useState<string[]>([]);
  const [mode, setMode] = useState("Literature Review");
  const [results, setResults] = useState<any>(null);

  const { thoughts, isRunning, isComplete, error, elapsedSeconds, run } = useAgentStream({
    functionName: "agent-synthesizer",
    onResult: async (data) => {
      setResults(data);
      if (user) {
        await supabase.from("agent_results").insert({
          project_id: projectId,
          user_id: user.id,
          agent_type: "synthesizer",
          input_params: { selectedPapers, mode },
          output_data: data,
          duration_seconds: Math.round(elapsedSeconds),
        });
      }
    },
  });

  // Load last results on mount
  useEffect(() => {
    supabase
      .from("agent_results")
      .select("output_data")
      .eq("project_id", projectId)
      .eq("agent_type", "synthesizer")
      .order("created_at", { ascending: false })
      .limit(1)
      .single()
      .then(({ data }) => {
        if (data?.output_data) setResults(data.output_data as any);
      });
  }, [projectId]);

  useEffect(() => {
    supabase.from("papers").select("*").eq("project_id", projectId).then(({ data }) => {
      if (data) setPapers(data);
    });
  }, [projectId]);

  const togglePaper = (id: string) => {
    setSelectedPapers((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  const handleRun = () => {
    if (selectedPapers.length === 0) return;
    const selected = papers.filter((p) => selectedPapers.includes(p.id));
    setResults(null);
    run({
      papers: selected.map((p) => ({ title: p.title, authors: p.authors, year: p.year, abstract: p.abstract })),
      mode,
    });
  };

  return (
    <div className="space-y-6">
      {/* Input */}
      <div className="space-y-4">
        <div>
          <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Select papers from Scout</label>
          {papers.length === 0 ? (
            <p className="text-body-sm text-text-muted">No papers found. Run Scout first to discover papers.</p>
          ) : (
            <div className="max-h-[200px] overflow-y-auto space-y-1 bg-bg-surface border border-border-default rounded-md p-3">
              {papers.map((p) => (
                <label key={p.id} className="flex items-start gap-2 cursor-pointer py-1">
                  <input
                    type="checkbox"
                    checked={selectedPapers.includes(p.id)}
                    onChange={() => togglePaper(p.id)}
                    className="mt-1 rounded border-border-default"
                  />
                  <span className="text-body-sm text-text-secondary">{p.title}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Synthesis mode</label>
          <div className="flex gap-2 flex-wrap">
            {modes.map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-4 py-2 rounded-md text-body-sm transition-base ${
                  mode === m
                    ? "bg-accent text-text-inverse"
                    : "bg-bg-surface border border-border-default text-text-secondary hover:bg-bg-overlay"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleRun}
            disabled={isRunning || selectedPapers.length === 0}
            className="px-6 py-2.5 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base disabled:opacity-50"
          >
            Run Synthesizer
          </button>
        </div>
      </div>

      {/* Thinking */}
      {(isRunning || isComplete) && thoughts.length > 0 && (
        <LiveThinkingPanel agentName="Synthesizer" thoughts={thoughts} isComplete={isComplete} elapsedSeconds={elapsedSeconds} />
      )}

      {error && <p className="text-body-sm text-danger">{error}</p>}

      {/* Results */}
      {results && (
        <div className="flex flex-col lg:flex-row gap-8 animate-fade-up">
          {/* Left: Literature review */}
          <div className="lg:w-[60%]">
            <div className="flex items-center justify-between mb-4">
              <label className="text-micro uppercase tracking-label text-text-muted">Literature review</label>
              <button
                onClick={() => navigator.clipboard.writeText(results.literature_review || "")}
                className="text-body-sm text-text-muted hover:text-text-primary transition-base"
              >
                Copy
              </button>
            </div>
            <div className="prose-sm max-w-[680px]">
              <p className="text-body text-text-primary leading-[1.7] whitespace-pre-line">
                {results.literature_review}
              </p>
            </div>
          </div>

          {/* Right panel */}
          <div className="lg:w-[40%] space-y-6">
            {/* Recommended angle */}
            {results.recommended_angle && (
              <div className="border-l-2 border-accent bg-teal-muted rounded-r-lg p-4">
                <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Recommended angle</label>
                <p className="text-body-sm text-text-primary">{results.recommended_angle}</p>
              </div>
            )}

            {/* Research gaps */}
            {results.research_gaps && (
              <div>
                <label className="text-micro uppercase tracking-label text-text-muted block mb-3">Research gaps</label>
                <div className="space-y-3">
                  {results.research_gaps.map((gap: any) => (
                    <div key={gap.id} className="bg-bg-elevated border border-border-subtle rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-body-sm font-medium text-text-primary">{gap.title}</span>
                        <span className={`text-micro uppercase tracking-label px-1.5 py-0.5 rounded ${
                          gap.impact === "High" ? "text-danger bg-danger-muted" : "text-warning bg-warning/10"
                        }`}>{gap.impact}</span>
                        <span className="text-micro text-text-muted">{gap.feasibility}</span>
                      </div>
                      <p className="text-body-sm text-text-secondary line-clamp-2">{gap.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Open debates & Consensus */}
            <div className="grid grid-cols-2 gap-4">
              {results.open_debates && (
                <div>
                  <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Open debates</label>
                  <ul className="space-y-1">
                    {results.open_debates.map((d: string, i: number) => (
                      <li key={i} className="text-body-sm text-text-secondary">{d}</li>
                    ))}
                  </ul>
                </div>
              )}
              {results.consensus && (
                <div>
                  <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Consensus</label>
                  <ul className="space-y-1">
                    {results.consensus.map((c: string, i: number) => (
                      <li key={i} className="text-body-sm text-text-secondary">{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
