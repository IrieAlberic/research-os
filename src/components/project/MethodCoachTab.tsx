import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useAgentStream } from "@/hooks/useAgentStream";
import { LiveThinkingPanel } from "@/components/LiveThinkingPanel";

interface MethodCoachTabProps {
  projectId: string;
}

const researchTypes = ["Quantitative", "Qualitative", "Mixed", "Experimental", "Computational", "Theoretical"];
const disciplines = ["Computer Science", "Biomedical", "Social Sciences", "Engineering", "Physics", "Other"];
const toolOptions = ["Python", "R", "MATLAB", "SPSS", "Qualtrics", "Lab equipment"];

export function MethodCoachTab({ projectId }: MethodCoachTabProps) {
  const { user } = useAuth();
  const [question, setQuestion] = useState("");
  const [researchType, setResearchType] = useState("Quantitative");
  const [discipline, setDiscipline] = useState("Computer Science");
  const [tools, setTools] = useState<string[]>(["Python"]);
  const [results, setResults] = useState<any>(null);
  const [checklist, setChecklist] = useState<boolean[]>([]);

  const { thoughts, isRunning, isComplete, error, elapsedSeconds, run } = useAgentStream({
    functionName: "agent-methodcoach",
    onResult: async (data) => {
      setResults(data);
      if (data.validation_checklist) {
        setChecklist(new Array(data.validation_checklist.length).fill(false));
      }
      if (user) {
        await supabase.from("agent_results").insert({
          project_id: projectId, user_id: user.id, agent_type: "methodcoach",
          input_params: { question, researchType, discipline, tools },
          output_data: data, duration_seconds: Math.round(elapsedSeconds),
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
      .eq("agent_type", "methodcoach")
      .order("created_at", { ascending: false })
      .limit(1)
      .single()
      .then(({ data }) => {
        if (data?.output_data) {
          setResults(data.output_data as any);
          if ((data.output_data as any).validation_checklist) {
            setChecklist(new Array((data.output_data as any).validation_checklist.length).fill(false));
          }
        }
      });
  }, [projectId]);

  const toggleTool = (t: string) => setTools((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]);

  const handleRun = () => {
    if (!question.trim()) return;
    setResults(null);
    run({ question, researchType, discipline, tools });
  };

  return (
    <div className="space-y-6">
      {/* Input */}
      <div className="space-y-4">
        <div>
          <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Research question and hypothesis</label>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Describe your research question and hypothesis..."
            className="w-full min-h-[120px] p-4 bg-bg-surface border border-border-default rounded-md text-body text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none transition-base resize-y"
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Research type</label>
            <select value={researchType} onChange={(e) => setResearchType(e.target.value)} className="w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary focus:border-accent focus:outline-none transition-base">
              {researchTypes.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Discipline</label>
            <select value={discipline} onChange={(e) => setDiscipline(e.target.value)} className="w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary focus:border-accent focus:outline-none transition-base">
              {disciplines.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Available tools</label>
          <div className="flex flex-wrap gap-2">
            {toolOptions.map((t) => (
              <label key={t} className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={tools.includes(t)} onChange={() => toggleTool(t)} className="rounded border-border-default" />
                <span className="text-body-sm text-text-secondary">{t}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="flex justify-end">
          <button onClick={handleRun} disabled={isRunning || !question.trim()} className="px-6 py-2.5 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base disabled:opacity-50">
            Run MethodCoach
          </button>
        </div>
      </div>

      {(isRunning || isComplete) && thoughts.length > 0 && (
        <LiveThinkingPanel agentName="MethodCoach" thoughts={thoughts} isComplete={isComplete} elapsedSeconds={elapsedSeconds} />
      )}

      {error && <p className="text-body-sm text-danger">{error}</p>}

      {results && (
        <div className="space-y-6 animate-fade-up">
          {/* Recommended methodology */}
          {results.recommended_methodology && (
            <div className="bg-bg-elevated border-l-2 border-accent rounded-r-lg p-5">
              <h3 className="text-body-lg font-medium text-text-primary mb-2">{results.recommended_methodology.name}</h3>
              <p className="text-body text-text-secondary mb-4">{results.recommended_methodology.rationale}</p>
              <div className="flex gap-8 text-body-sm">
                <div>
                  <span className="text-text-muted">Duration:</span>{" "}
                  <span className="text-text-primary">{results.recommended_methodology.estimated_duration_weeks} weeks</span>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="text-micro uppercase tracking-label text-text-muted mb-1 block">Strengths</label>
                  <ul className="space-y-1">
                    {(results.recommended_methodology.strengths || []).map((s: string, i: number) => (
                      <li key={i} className="text-body-sm text-text-secondary">{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <label className="text-micro uppercase tracking-label text-text-muted mb-1 block">Limitations</label>
                  <ul className="space-y-1">
                    {(results.recommended_methodology.limitations || []).map((l: string, i: number) => (
                      <li key={i} className="text-body-sm text-text-secondary">{l}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Experimental design phases */}
          {results.experimental_design?.phases && (
            <div>
              <label className="text-micro uppercase tracking-label text-text-muted block mb-3">Experimental design</label>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {results.experimental_design.phases.map((phase: any) => (
                  <div key={phase.number} className="min-w-[160px] bg-bg-elevated border border-border-subtle rounded-lg p-4 shrink-0">
                    <span className="text-micro text-text-muted">Phase {phase.number}</span>
                    <h4 className="text-body-sm font-medium text-text-primary mt-1">{phase.name}</h4>
                    <p className="text-micro text-text-muted mt-1">{phase.duration}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Alternatives table */}
          {results.alternatives && (
            <div>
              <label className="text-micro uppercase tracking-label text-text-muted block mb-3">Alternative methodologies</label>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border-subtle">
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-2 pr-4">Name</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-2 pr-4">When preferred</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-2">Key tradeoff</th>
                  </tr>
                </thead>
                <tbody>
                  {results.alternatives.map((alt: any, i: number) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-bg-surface/50" : ""}>
                      <td className="py-2 pr-4 text-body-sm font-medium text-text-primary">{alt.name}</td>
                      <td className="py-2 pr-4 text-body-sm text-text-secondary">{alt.when_preferred}</td>
                      <td className="py-2 text-body-sm text-text-muted">{alt.key_tradeoff}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Python code */}
          {results.python_code && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-micro uppercase tracking-label text-text-muted">Python analysis script</label>
                <button onClick={() => navigator.clipboard.writeText(results.python_code)} className="text-body-sm text-text-muted hover:text-text-primary transition-base">
                  Copy code
                </button>
              </div>
              <pre className="bg-bg-base border border-border-default rounded-lg p-5 overflow-x-auto">
                <code className="text-body-sm font-mono text-text-secondary">{results.python_code}</code>
              </pre>
            </div>
          )}

          {/* Validation checklist */}
          {results.validation_checklist && (
            <div>
              <label className="text-micro uppercase tracking-label text-text-muted block mb-3">Validation checklist</label>
              <div className="space-y-2">
                {results.validation_checklist.map((item: string, i: number) => (
                  <label key={i} className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checklist[i] || false}
                      onChange={() => setChecklist((prev) => prev.map((v, j) => j === i ? !v : v))}
                      className="mt-1 rounded border-border-default"
                    />
                    <span className={`text-body-sm transition-base ${checklist[i] ? "text-text-muted line-through" : "text-text-secondary"}`}>
                      {item}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
