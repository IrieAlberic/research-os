import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useAgentStream } from "@/hooks/useAgentStream";
import { LiveThinkingPanel } from "@/components/LiveThinkingPanel";
import { Progress } from "@/components/ui/progress";
import { AGENTS } from "@/lib/agentConfig";
import {
  CheckCircle2, AlertTriangle, XCircle, Rocket,
  Copy, Download, Plus, X
} from "lucide-react";

interface NovaTabProps {
  projectId: string;
}

interface ConsistencyItem {
  item: string;
  status: "pass" | "warning" | "fail";
  note: string;
}

interface ChecklistItem {
  item: string;
  completed: boolean;
  note: string;
}

export function NovaTab({ projectId }: NovaTabProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [agentStatuses, setAgentStatuses] = useState<Record<string, { done: boolean; summary: string }>>({});
  const [results, setResults] = useState<any>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAbstract, setEditAbstract] = useState("");
  const [editCoverLetter, setEditCoverLetter] = useState("");
  const [keywords, setKeywords] = useState<string[]>([]);
  const [newKeyword, setNewKeyword] = useState("");

  const { thoughts, isRunning, isComplete, error, elapsedSeconds, run } = useAgentStream({
    functionName: "agent-nova",
    onResult: async (data) => {
      setResults(data);
      setEditTitle(data.paper_title || "");
      setEditAbstract(data.abstract || "");
      setEditCoverLetter(data.cover_letter || "");
      setKeywords(data.keywords || []);
      if (user) {
        await supabase.from("agent_results").insert({
          project_id: projectId,
          user_id: user.id,
          agent_type: "nova",
          output_data: data,
          status: "success",
        });
      }
    },
  });

  // Check which agents have completed
  useEffect(() => {
    if (!projectId) return;
    const agentTypes = ["scout", "synthesizer", "methodcoach", "writer", "tracker"];
    Promise.all(
      agentTypes.map((type) =>
        supabase
          .from("agent_results")
          .select("output_data")
          .eq("project_id", projectId)
          .eq("agent_type", type)
          .eq("status", "success")
          .order("created_at", { ascending: false })
          .limit(1)
      )
    ).then((responses) => {
      const statuses: Record<string, { done: boolean; summary: string }> = {};
      agentTypes.forEach((type, i) => {
        const data = responses[i].data?.[0]?.output_data as any;
        statuses[type] = {
          done: !!data,
          summary: data
            ? type === "scout" ? `${data.papers?.length || 0} papers`
            : type === "synthesizer" ? `${data.research_gaps?.length || 0} gaps`
            : type === "methodcoach" ? data.recommended_methodology?.name || "Ready"
            : type === "writer" ? `${data.word_count || 0} words`
            : "Tracked"
            : "",
        };
      });
      setAgentStatuses(statuses);
    });

    // Load existing Nova results
    supabase
      .from("agent_results")
      .select("output_data")
      .eq("project_id", projectId)
      .eq("agent_type", "nova")
      .eq("status", "success")
      .order("created_at", { ascending: false })
      .limit(1)
      .then(({ data }) => {
        if (data?.[0]?.output_data) {
          const d = data[0].output_data as any;
          setResults(d);
          setEditTitle(d.paper_title || "");
          setEditAbstract(d.abstract || "");
          setEditCoverLetter(d.cover_letter || "");
          setKeywords(d.keywords || []);
        }
      });
  }, [projectId]);

  const allDone = ["scout", "synthesizer", "methodcoach", "writer", "tracker"].every(
    (k) => agentStatuses[k]?.done
  );
  const pending = ["scout", "synthesizer", "methodcoach", "writer", "tracker"].filter(
    (k) => !agentStatuses[k]?.done
  );

  const agentDisplayName = (dbType: string) => {
    const agent = AGENTS.find((a) => a.dbType === dbType);
    return agent?.name || dbType;
  };

  const handleRun = () => {
    run({
      projectTitle: "",
      researchQuestion: "",
      targetJournal: "IEEE",
    });
  };

  const wordCount = editAbstract.split(/\s+/).filter(Boolean).length;

  const statusIcon = (status: string) => {
    if (status === "pass") return <CheckCircle2 className="w-4 h-4 text-success shrink-0" />;
    if (status === "warning") return <AlertTriangle className="w-4 h-4 text-warning shrink-0" />;
    return <XCircle className="w-4 h-4 text-danger shrink-0" />;
  };

  return (
    <div className="space-y-8">
      {/* Pipeline status check */}
      <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
        <label className="text-micro uppercase tracking-label text-text-muted block mb-4">
          {t("nova.pipelineStatus", "Pipeline Status")}
        </label>
        <div className="space-y-2 mb-4">
          {["scout", "synthesizer", "methodcoach", "writer", "tracker"].map((type) => {
            const done = agentStatuses[type]?.done;
            return (
              <div key={type} className="flex items-center justify-between py-1.5">
                <div className="flex items-center gap-2">
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-success" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-border-default" />
                  )}
                  <span className="text-body-sm text-text-primary">{agentDisplayName(type)}</span>
                </div>
                <span className="text-micro text-text-muted">
                  {agentStatuses[type]?.summary || t("nova.notStarted", "Not started")}
                </span>
              </div>
            );
          })}
        </div>

        {allDone && !results && !isRunning && (
          <button
            onClick={handleRun}
            className="w-full h-11 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base flex items-center justify-center gap-2"
          >
            <Rocket className="w-4 h-4" />
            {t("nova.assemble", "Assemble Publication Package")}
          </button>
        )}

        {!allDone && !isRunning && (
          <div className="flex items-center gap-2 p-3 bg-warning/10 border border-warning/20 rounded-md">
            <AlertTriangle className="w-4 h-4 text-warning shrink-0" />
            <p className="text-body-sm text-text-secondary">
              {t("nova.pendingWarning", "Complete all agent steps before running Nova.")}
              {" "}{t("nova.pending", "Pending")}: {pending.map(agentDisplayName).join(", ")}
            </p>
          </div>
        )}
      </div>

      {/* Live thinking */}
      {isRunning && thoughts.length > 0 && (
        <LiveThinkingPanel
          agentName="Nova"
          thoughts={thoughts}
          isComplete={isComplete}
          elapsedSeconds={elapsedSeconds}
        />
      )}

      {/* Error */}
      {error && (
        <div className="bg-danger/10 border border-danger/20 rounded-lg p-4">
          <p className="text-body-sm text-danger">{error}</p>
        </div>
      )}

      {/* Results */}
      {results && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left panel — Publication Package (60%) */}
          <div className="lg:col-span-3 space-y-6">
            {/* Title */}
            <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
              <label className="text-micro uppercase tracking-label text-text-muted block mb-2">
                {t("nova.refinedTitle", "Refined Title")}
              </label>
              <input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full bg-transparent text-h4 font-medium text-text-primary border-b border-transparent hover:border-border-default focus:border-accent outline-none transition-base pb-1"
              />
            </div>

            {/* Abstract */}
            <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
              <div className="flex items-center justify-between mb-2">
                <label className="text-micro uppercase tracking-label text-text-muted">
                  {t("nova.finalAbstract", "Final Abstract")}
                </label>
                <span className="text-micro text-text-muted">{wordCount} / 250</span>
              </div>
              <textarea
                value={editAbstract}
                onChange={(e) => setEditAbstract(e.target.value)}
                rows={6}
                className="w-full bg-transparent text-body text-text-primary border border-border-default rounded-md p-3 focus:border-accent outline-none transition-base resize-y"
              />
            </div>

            {/* Keywords */}
            <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
              <label className="text-micro uppercase tracking-label text-text-muted block mb-3">
                {t("nova.keywords", "Keywords")}
              </label>
              <div className="flex flex-wrap gap-2">
                {keywords.map((kw, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 bg-bg-overlay border border-border-subtle text-text-secondary text-body-sm px-2.5 py-1 rounded-md"
                  >
                    {kw}
                    <button onClick={() => setKeywords(keywords.filter((_, j) => j !== i))} className="text-text-muted hover:text-danger">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <div className="inline-flex items-center gap-1">
                  <input
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newKeyword.trim()) {
                        setKeywords([...keywords, newKeyword.trim()]);
                        setNewKeyword("");
                      }
                    }}
                    placeholder="+ Add"
                    className="w-20 bg-transparent text-body-sm text-text-primary placeholder:text-text-muted outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Cover Letter */}
            <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
              <label className="text-micro uppercase tracking-label text-text-muted block mb-2">
                {t("nova.coverLetter", "Cover Letter")}
              </label>
              <textarea
                value={editCoverLetter}
                onChange={(e) => setEditCoverLetter(e.target.value)}
                rows={8}
                className="w-full bg-transparent text-body-sm text-text-secondary border border-border-default rounded-md p-3 focus:border-accent outline-none transition-base resize-y"
              />
            </div>

            <button className="w-full h-11 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base flex items-center justify-center gap-2">
              <Download className="w-4 h-4" />
              {t("nova.exportPackage", "Export Complete Package")}
            </button>
          </div>

          {/* Right panels (40%) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Journal Recommendation */}
            {results.target_journal_recommendation && (
              <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
                <label className="text-micro uppercase tracking-label text-text-muted block mb-3">
                  {t("nova.recommendedJournal", "Recommended Journal")}
                </label>
                <p className="text-body font-medium text-text-primary">
                  {results.target_journal_recommendation.primary}
                </p>
                <p className="text-micro text-text-muted mt-1">
                  IF: {results.target_journal_recommendation.impact_factor}
                  {results.target_journal_recommendation.submission_deadline &&
                    ` · ${results.target_journal_recommendation.submission_deadline}`}
                </p>
                <p className="text-body-sm text-text-secondary mt-3 italic">
                  "{results.target_journal_recommendation.rationale}"
                </p>
                {results.target_journal_recommendation.alternatives?.length > 0 && (
                  <p className="text-micro text-text-muted mt-2">
                    {t("nova.alternatives", "Alternatives")}: {results.target_journal_recommendation.alternatives.join(" · ")}
                  </p>
                )}
              </div>
            )}

            {/* Consistency Check */}
            {results.consistency_check && (
              <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
                <label className="text-micro uppercase tracking-label text-text-muted block mb-3">
                  {t("nova.consistencyCheck", "Consistency Check")}
                </label>
                <div className="space-y-2">
                  {(results.consistency_check as ConsistencyItem[]).map((item, i) => (
                    <div key={i} className="flex items-start gap-2">
                      {statusIcon(item.status)}
                      <div>
                        <span className="text-body-sm text-text-primary">{item.item}</span>
                        {item.note && <span className="text-micro text-text-muted ml-1">— {item.note}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Submission Checklist */}
            {results.submission_checklist && (
              <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
                <label className="text-micro uppercase tracking-label text-text-muted block mb-3">
                  {t("nova.submissionChecklist", "Submission Checklist")}
                </label>
                <div className="space-y-2 mb-4">
                  {(results.submission_checklist as ChecklistItem[]).map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                        item.completed ? "bg-success border-success" : "border-border-default"
                      }`}>
                        {item.completed && <CheckCircle2 className="w-3 h-3 text-text-inverse" />}
                      </div>
                      <span className={`text-body-sm ${item.completed ? "text-text-primary" : "text-text-muted"}`}>
                        {item.item}
                        {item.note && <span className="text-text-muted"> — {item.note}</span>}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Acceptance probability */}
                {results.estimated_acceptance_probability != null && (
                  <div className="pt-3 border-t border-border-subtle">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-micro text-text-muted">
                        {t("nova.acceptanceProbability", "Acceptance probability")}
                      </span>
                      <span className="text-body-sm font-medium text-text-primary">
                        {results.estimated_acceptance_probability}%
                      </span>
                    </div>
                    <Progress value={results.estimated_acceptance_probability} className="h-2" />
                  </div>
                )}

                {/* Strengthening suggestions */}
                {results.strengthening_suggestions?.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-border-subtle">
                    <label className="text-micro text-text-muted block mb-2">
                      {t("nova.suggestions", "Strengthening suggestions")}
                    </label>
                    <ol className="list-decimal list-inside space-y-1">
                      {results.strengthening_suggestions.map((s: string, i: number) => (
                        <li key={i} className="text-body-sm text-text-secondary">{s}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
