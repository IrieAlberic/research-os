import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useAgentStream } from "@/hooks/useAgentStream";
import { LiveThinkingPanel } from "@/components/LiveThinkingPanel";

interface WriterTabProps {
  projectId: string;
}

const sectionTypes = ["Abstract", "Introduction", "Related Work", "Methodology", "Results & Discussion", "Conclusion"];
const writingStyles = ["Conference paper", "Journal article", "Technical report", "Thesis chapter"];
const wordCounts = [400, 600, 800, 1000, 1500, 2000];

export function WriterTab({ projectId }: WriterTabProps) {
  const { user } = useAuth();
  const [section, setSection] = useState("Abstract");
  const [journal, setJournal] = useState("");
  const [style, setStyle] = useState("Conference paper");
  const [context, setContext] = useState("");
  const [wordCount, setWordCount] = useState(800);
  const [results, setResults] = useState<any>(null);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sections, setSections] = useState<Record<string, any>>({});
  const [showAssembly, setShowAssembly] = useState(false);
  const typeRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { thoughts, isRunning, isComplete, error, elapsedSeconds, run } = useAgentStream({
    functionName: "agent-writer",
    onResult: async (data) => {
      setResults(data);
      // Typewriter effect
      if (data.content) {
        setIsTyping(true);
        setDisplayedText("");
        let i = 0;
        typeRef.current = setInterval(() => {
          i += 2;
          if (i >= data.content.length) {
            setDisplayedText(data.content);
            setIsTyping(false);
            if (typeRef.current) clearInterval(typeRef.current);
          } else {
            setDisplayedText(data.content.slice(0, i));
          }
        }, 25);
      }
      // Save
      setSections((prev) => ({ ...prev, [data.section || section]: data }));
      if (user) {
        await supabase.from("agent_results").insert({
          project_id: projectId, user_id: user.id, agent_type: "writer",
          input_params: { section, journal, style, wordCount },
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
      .eq("agent_type", "writer")
      .order("created_at", { ascending: false })
      .limit(1)
      .single()
      .then(({ data }) => {
        if (data?.output_data) {
          const d = data.output_data as any;
          setResults(d);
          setDisplayedText(d.content || "");
          if (d.section) setSections((prev) => ({ ...prev, [d.section]: d }));
        }
      });
  }, [projectId]);

  const skipTypewriter = () => {
    if (typeRef.current) clearInterval(typeRef.current);
    if (results?.content) setDisplayedText(results.content);
    setIsTyping(false);
  };

  const handleRun = () => {
    if (!context.trim()) return;
    setResults(null);
    setDisplayedText("");
    run({ section, journal, style, context, wordCount });
  };

  return (
    <div className="space-y-6">
      {/* Input */}
      <div className="space-y-4">
        <div>
          <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Section</label>
          <div className="flex gap-2 flex-wrap">
            {sectionTypes.map((s) => (
              <button key={s} onClick={() => setSection(s)} className={`px-3 py-1.5 rounded-md text-body-sm transition-base ${section === s ? "bg-accent text-text-inverse" : "bg-bg-surface border border-border-default text-text-secondary hover:bg-bg-overlay"}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Target journal or conference</label>
            <input value={journal} onChange={(e) => setJournal(e.target.value)} placeholder="e.g. NeurIPS 2025" className="w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none transition-base" />
          </div>
          <div>
            <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Writing style</label>
            <select value={style} onChange={(e) => setStyle(e.target.value)} className="w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary focus:border-accent focus:outline-none transition-base">
              {writingStyles.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Your research notes and context</label>
          <textarea value={context} onChange={(e) => setContext(e.target.value)} placeholder="Enter your research notes, findings, and context for this section..." className="w-full min-h-[120px] p-4 bg-bg-surface border border-border-default rounded-md text-body text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none transition-base resize-y" />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Target length: {wordCount} words</label>
            <input type="range" min={400} max={2000} step={200} value={wordCount} onChange={(e) => setWordCount(parseInt(e.target.value))} className="w-48 accent-accent" />
          </div>
          <button onClick={handleRun} disabled={isRunning || !context.trim()} className="px-6 py-2.5 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base disabled:opacity-50">
            Generate Section
          </button>
        </div>
      </div>

      {(isRunning || isComplete) && thoughts.length > 0 && (
        <LiveThinkingPanel agentName="Writer" thoughts={thoughts} isComplete={isComplete} elapsedSeconds={elapsedSeconds} />
      )}

      {error && <p className="text-body-sm text-danger">{error}</p>}

      {/* Results */}
      {results && (
        <div className="flex flex-col lg:flex-row gap-8 animate-fade-up">
          {/* Left: Document */}
          <div className="lg:w-[65%]" onClick={isTyping ? skipTypewriter : undefined}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <span className="text-body-sm text-text-muted">{results.word_count || 0} words</span>
                {results.venue_fit && (
                  <span className="text-body-sm text-text-muted">Venue fit: {results.venue_fit}%</span>
                )}
              </div>
              <div className="flex gap-3">
                <button onClick={() => navigator.clipboard.writeText(results.content || "")} className="text-body-sm text-text-muted hover:text-text-primary transition-base">Copy</button>
              </div>
            </div>
            <div className="max-w-[680px]">
              <p className="text-body text-text-primary leading-[1.7] whitespace-pre-line">
                {displayedText}
                {isTyping && <span className="inline-block w-0.5 h-4 bg-accent animate-blink ml-0.5" />}
              </p>
            </div>
          </div>

          {/* Right panel */}
          <div className="lg:w-[35%] space-y-6">
            {results.suggested_citations && (
              <div>
                <label className="text-micro uppercase tracking-label text-text-muted block mb-3">Suggested citations</label>
                <ol className="space-y-2">
                  {results.suggested_citations.map((c: string, i: number) => (
                    <li key={i} className="text-body-sm text-text-secondary cursor-pointer hover:text-text-primary transition-base" onClick={() => navigator.clipboard.writeText(c)}>
                      [{i + 1}] {c}
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {results.structural_notes && (
              <div>
                <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Structural notes</label>
                <p className="text-body-sm text-text-secondary">{results.structural_notes}</p>
              </div>
            )}
            {results.improvement_suggestions && (
              <div>
                <label className="text-micro uppercase tracking-label text-text-muted block mb-3">Improvements</label>
                <div className="space-y-2">
                  {results.improvement_suggestions.map((s: string, i: number) => (
                    <div key={i} className="bg-bg-elevated border border-border-subtle rounded-lg p-3">
                      <p className="text-body-sm text-text-secondary">{s}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Paper Assembly */}
      {Object.keys(sections).length > 0 && (
        <div className="mt-8 border-t border-border-subtle pt-6">
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => setShowAssembly(!showAssembly)} className="text-body-sm font-medium text-text-primary hover:text-accent transition-base">
              {showAssembly ? "Hide" : "Show"} Paper Assembly ({Object.keys(sections).length} sections)
            </button>
          </div>
          {showAssembly && (
            <div className="space-y-6">
              {sectionTypes.map((s) => {
                const data = sections[s];
                return (
                  <div key={s} className="border-b border-border-subtle pb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-micro uppercase tracking-label text-text-muted">{s}</span>
                      {data ? (
                        <span className="text-micro text-success">Generated — {data.word_count || 0} words</span>
                      ) : (
                        <button onClick={() => setSection(s)} className="text-body-sm text-text-muted hover:text-text-primary transition-base">Generate</button>
                      )}
                    </div>
                    {data && (
                      <p className="text-body text-text-primary leading-[1.7] whitespace-pre-line">{data.content}</p>
                    )}
                    {!data && <p className="text-body-sm text-text-muted italic">Not yet written</p>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
