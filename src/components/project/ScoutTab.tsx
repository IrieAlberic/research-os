import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useAgentStream } from "@/hooks/useAgentStream";
import { LiveThinkingPanel } from "@/components/LiveThinkingPanel";

interface ScoutTabProps {
  projectId: string;
}

export function ScoutTab({ projectId }: ScoutTabProps) {
  const { user } = useAuth();
  const [topic, setTopic] = useState("");
  const [sources, setSources] = useState<string[]>(["ArXiv", "Semantic Scholar"]);
  const [dateFrom, setDateFrom] = useState("2020");
  const [dateTo, setDateTo] = useState("2026");
  const [minCitations, setMinCitations] = useState(0);
  const [results, setResults] = useState<any>(null);
  const [expandedPaper, setExpandedPaper] = useState<string | null>(null);

  const { thoughts, isRunning, isComplete, error, elapsedSeconds, run } = useAgentStream({
    functionName: "agent-scout",
    onResult: async (data) => {
      setResults(data);
      // Save papers to DB
      if (data.papers && user) {
        for (const paper of data.papers) {
          await supabase.from("papers").upsert({
            project_id: projectId,
            user_id: user.id,
            title: paper.title,
            authors: paper.authors,
            year: paper.year,
            venue: paper.venue,
            abstract: paper.abstract,
            relevance_score: paper.relevance_score,
            tags: paper.tags,
            url: paper.url,
            citations: paper.citations,
            relevance_reason: paper.relevance_reason,
            key_contributions: paper.key_contributions,
          }, { onConflict: "id" });
        }
        // Save agent result
        await supabase.from("agent_results").insert({
          project_id: projectId,
          user_id: user.id,
          agent_type: "scout",
          input_params: { topic, sources, dateFrom, dateTo, minCitations },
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
      .eq("agent_type", "scout")
      .order("created_at", { ascending: false })
      .limit(1)
      .single()
      .then(({ data }) => {
        if (data?.output_data) setResults(data.output_data as any);
      });
  }, [projectId]);

  const toggleSource = (s: string) => {
    setSources((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  };

  const handleRun = () => {
    if (!topic.trim()) return;
    setResults(null);
    run({ topic, sources, dateRange: `${dateFrom}-${dateTo}`, minCitations });
  };

  return (
    <div className="space-y-6">
      {/* Input panel */}
      <div className="space-y-4">
        <div>
          <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Research topic</label>
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Transformer architectures for low-resource NLP"
            className="w-full h-12 px-4 bg-bg-surface border border-border-default rounded-md text-body text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none transition-base"
            onKeyDown={(e) => e.key === "Enter" && handleRun()}
          />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            {["ArXiv", "Semantic Scholar", "PubMed", "CrossRef"].map((s) => (
              <label key={s} className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sources.includes(s)}
                  onChange={() => toggleSource(s)}
                  className="rounded border-border-default bg-bg-surface text-accent"
                />
                <span className="text-body-sm text-text-secondary">{s}</span>
              </label>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-16 h-8 px-2 bg-bg-surface border border-border-default rounded text-body-sm text-text-primary text-center focus:border-accent focus:outline-none" />
            <span className="text-body-sm text-text-muted">to</span>
            <input value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-16 h-8 px-2 bg-bg-surface border border-border-default rounded text-body-sm text-text-primary text-center focus:border-accent focus:outline-none" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <label className="text-body-sm text-text-muted">Min citations:</label>
            <input
              type="number"
              value={minCitations}
              onChange={(e) => setMinCitations(parseInt(e.target.value) || 0)}
              className="w-20 h-8 px-2 bg-bg-surface border border-border-default rounded text-body-sm text-text-primary text-center focus:border-accent focus:outline-none"
            />
          </div>
          <button
            onClick={handleRun}
            disabled={isRunning || !topic.trim()}
            className="px-6 py-2.5 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base disabled:opacity-50"
          >
            Run Scout
          </button>
        </div>
      </div>

      {/* Thinking Panel */}
      {(isRunning || isComplete) && thoughts.length > 0 && (
        <LiveThinkingPanel
          agentName="Scout"
          thoughts={thoughts}
          isComplete={isComplete}
          elapsedSeconds={elapsedSeconds}
        />
      )}

      {error && <p className="text-body-sm text-danger">{error}</p>}

      {/* Results */}
      {results && (
        <div className="space-y-6 animate-fade-up">
          {/* Summary */}
          <div className="bg-bg-elevated border border-border-subtle rounded-lg px-5 py-4 flex items-center justify-between">
            <p className="text-body-sm text-text-secondary">{results.search_summary}</p>
          </div>

          {/* Papers table */}
          {results.papers && results.papers.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border-subtle">
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-3">Title</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-3">Authors</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-3">Year</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-3">Venue</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-3">Citations</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-3">Relevance</th>
                    <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3">Tags</th>
                  </tr>
                </thead>
                <tbody>
                  {results.papers.map((paper: any, i: number) => (
                    <>
                      <tr
                        key={paper.id || i}
                        className={`cursor-pointer ${i % 2 === 0 ? "bg-bg-surface/50" : ""}`}
                        onClick={() => setExpandedPaper(expandedPaper === paper.id ? null : paper.id)}
                      >
                        <td className="py-3 pr-3 text-body-sm font-medium text-text-primary max-w-[250px]">
                          <span className="line-clamp-2">{paper.title}</span>
                        </td>
                        <td className="py-3 pr-3 text-body-sm text-text-secondary max-w-[150px] truncate">
                          {(paper.authors || []).slice(0, 2).join(", ")}
                        </td>
                        <td className="py-3 pr-3 text-body-sm text-text-muted">{paper.year}</td>
                        <td className="py-3 pr-3 text-body-sm text-text-muted">{paper.venue}</td>
                        <td className="py-3 pr-3 text-body-sm text-text-muted">{paper.citations}</td>
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-bg-overlay rounded-full overflow-hidden">
                              <div className="h-full bg-accent rounded-full" style={{ width: `${paper.relevance_score}%` }} />
                            </div>
                            <span className="text-micro text-text-muted">{paper.relevance_score}</span>
                          </div>
                        </td>
                        <td className="py-3">
                          <div className="flex gap-1 flex-wrap">
                            {(paper.tags || []).slice(0, 2).map((tag: string) => (
                              <span key={tag} className="text-micro bg-bg-overlay text-text-muted border border-border-subtle px-1.5 py-0.5 rounded">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                      {expandedPaper === paper.id && (
                        <tr key={`${paper.id}-expanded`}>
                          <td colSpan={7} className="py-4 px-4 bg-bg-surface/30">
                            <p className="text-body-sm text-text-secondary mb-2">{paper.abstract}</p>
                            {paper.url && (
                              <a href={paper.url} target="_blank" rel="noopener noreferrer" className="text-body-sm text-accent hover:text-accent-hover transition-base">
                                View paper
                              </a>
                            )}
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Key authors and subtopics */}
          <div className="grid md:grid-cols-2 gap-6">
            {results.key_authors && (
              <div>
                <h3 className="text-body-sm font-medium text-text-primary mb-3">Key authors</h3>
                <div className="space-y-2">
                  {results.key_authors.map((author: string, i: number) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-micro text-text-muted w-4">{i + 1}</span>
                      <span className="text-body-sm text-text-secondary">{author}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {results.trending_subtopics && (
              <div>
                <h3 className="text-body-sm font-medium text-text-primary mb-3">Emerging subtopics</h3>
                <div className="space-y-2">
                  {results.trending_subtopics.map((topic: string, i: number) => (
                    <div key={i} className="text-body-sm text-text-secondary">{topic}</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
