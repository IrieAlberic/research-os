import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useAgentStream } from "@/hooks/useAgentStream";
import { LiveThinkingPanel } from "@/components/LiveThinkingPanel";
import { Plus, X } from "lucide-react";

interface TrackerTabProps {
  projectId: string;
}

const statusColumns = ["in_preparation", "submitted", "under_review", "revision_required", "accepted", "rejected"];
const statusLabels: Record<string, string> = {
  in_preparation: "In Preparation",
  submitted: "Submitted",
  under_review: "Under Review",
  revision_required: "Revision Required",
  accepted: "Accepted",
  rejected: "Rejected",
};

export function TrackerTab({ projectId }: TrackerTabProps) {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ journal_name: "", submitted_at: "", deadline: "", status: "in_preparation", notes: "" });
  const [reviewerTarget, setReviewerTarget] = useState<any>(null);
  const [reviewerComments, setReviewerComments] = useState("");
  const [reviewerResults, setReviewerResults] = useState<any>(null);

  const { thoughts, isRunning, isComplete, error, elapsedSeconds, run } = useAgentStream({
    functionName: "agent-tracker",
    onResult: async (data) => {
      setReviewerResults(data);
      if (user) {
        await supabase.from("agent_results").insert({
          project_id: projectId, user_id: user.id, agent_type: "tracker",
          input_params: { reviewerComments, submissionId: reviewerTarget?.id },
          output_data: data, duration_seconds: Math.round(elapsedSeconds),
        });
      }
    },
  });

  useEffect(() => {
    loadSubmissions();
  }, [projectId]);

  const loadSubmissions = async () => {
    const { data } = await supabase.from("submissions").select("*").eq("project_id", projectId).order("created_at", { ascending: false });
    if (data) setSubmissions(data);
  };

  const addSubmission = async () => {
    if (!formData.journal_name || !user) return;
    await supabase.from("submissions").insert({
      ...formData,
      project_id: projectId,
      user_id: user.id,
      submitted_at: formData.submitted_at || null,
      deadline: formData.deadline || null,
    });
    setShowForm(false);
    setFormData({ journal_name: "", submitted_at: "", deadline: "", status: "in_preparation", notes: "" });
    loadSubmissions();
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from("submissions").update({ status }).eq("id", id);
    loadSubmissions();
  };

  const handleReviewerResponse = (sub: any) => {
    setReviewerTarget(sub);
    setReviewerComments(sub.reviewer_comments || "");
    setReviewerResults(null);
  };

  const generateResponse = () => {
    if (!reviewerComments.trim()) return;
    run({ reviewerComments, paperContext: reviewerTarget?.notes || "" });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 bg-accent text-text-inverse px-4 py-2 rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base">
          <Plus className="w-4 h-4" />
          Add submission
        </button>
      </div>

      {/* Slide-over form */}
      {showForm && (
        <div className="fixed inset-y-0 right-0 w-full max-w-md bg-bg-elevated border-l border-border-subtle z-40 p-6 overflow-y-auto" style={{ animation: "slide-in-right 0.2s ease-out" }}>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-body-lg font-medium text-text-primary">Add submission</h3>
            <button onClick={() => setShowForm(false)} className="text-text-muted hover:text-text-primary"><X className="w-5 h-5" /></button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Journal / Conference</label>
              <input value={formData.journal_name} onChange={(e) => setFormData({ ...formData, journal_name: e.target.value })} className="w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary focus:border-accent focus:outline-none transition-base" />
            </div>
            <div>
              <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Submission date</label>
              <input type="date" value={formData.submitted_at} onChange={(e) => setFormData({ ...formData, submitted_at: e.target.value })} className="w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary focus:border-accent focus:outline-none transition-base" />
            </div>
            <div>
              <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Response deadline</label>
              <input type="date" value={formData.deadline} onChange={(e) => setFormData({ ...formData, deadline: e.target.value })} className="w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary focus:border-accent focus:outline-none transition-base" />
            </div>
            <div>
              <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Status</label>
              <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary focus:border-accent focus:outline-none transition-base">
                {statusColumns.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
              </select>
            </div>
            <div>
              <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Notes</label>
              <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className="w-full min-h-[80px] p-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary focus:border-accent focus:outline-none transition-base resize-y" />
            </div>
            <div className="flex gap-3">
              <button onClick={addSubmission} className="px-4 py-2 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base">Save</button>
              <button onClick={() => setShowForm(false)} className="px-4 py-2 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Kanban */}
      <div className="overflow-x-auto">
        <div className="flex gap-4 min-w-[900px]">
          {statusColumns.map((col) => {
            const colSubs = submissions.filter((s) => s.status === col);
            return (
              <div key={col} className="flex-1 min-w-[150px]">
                <h4 className="text-micro uppercase tracking-label text-text-muted mb-3">{statusLabels[col]}</h4>
                <div className="space-y-3">
                  {colSubs.map((sub) => (
                    <div key={sub.id} className="bg-bg-elevated border border-border-subtle rounded-lg p-4">
                      <p className="text-body-sm font-medium text-text-primary mb-1">{sub.journal_name}</p>
                      {sub.submitted_at && <p className="text-micro text-text-muted">Submitted: {sub.submitted_at}</p>}
                      {sub.submitted_at && (
                        <p className="text-micro text-text-muted">
                          {Math.floor((Date.now() - new Date(sub.submitted_at).getTime()) / 86400000)} days elapsed
                        </p>
                      )}
                      {col === "revision_required" && (
                        <button onClick={() => handleReviewerResponse(sub)} className="mt-2 text-body-sm text-text-secondary hover:text-text-primary transition-base">
                          Generate reviewer response
                        </button>
                      )}
                    </div>
                  ))}
                  {colSubs.length === 0 && (
                    <p className="text-micro text-text-muted text-center py-4">Empty</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Reviewer response generator */}
      {reviewerTarget && (
        <div className="border-t border-border-subtle pt-6 space-y-4">
          <h3 className="text-body-lg font-medium text-text-primary">Reviewer Response — {reviewerTarget.journal_name}</h3>
          <textarea
            value={reviewerComments}
            onChange={(e) => setReviewerComments(e.target.value)}
            placeholder="Paste reviewer comments here..."
            className="w-full min-h-[120px] p-4 bg-bg-surface border border-border-default rounded-md text-body text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none transition-base resize-y"
          />
          <button onClick={generateResponse} disabled={isRunning || !reviewerComments.trim()} className="px-6 py-2.5 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base disabled:opacity-50">
            Generate Response
          </button>

          {(isRunning || isComplete) && thoughts.length > 0 && (
            <LiveThinkingPanel agentName="Tracker" thoughts={thoughts} isComplete={isComplete} elapsedSeconds={elapsedSeconds} />
          )}

          {error && <p className="text-body-sm text-danger">{error}</p>}

          {reviewerResults && (
            <div className="space-y-6 animate-fade-up">
              {reviewerResults.editor_letter && (
                <div>
                  <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Cover letter to editor</label>
                  <p className="text-body text-text-primary leading-[1.7] whitespace-pre-line">{reviewerResults.editor_letter}</p>
                </div>
              )}
              {reviewerResults.responses && (
                <div>
                  <label className="text-micro uppercase tracking-label text-text-muted block mb-3">Responses</label>
                  <div className="space-y-4">
                    {reviewerResults.responses.map((r: any, i: number) => (
                      <div key={i} className="bg-bg-elevated border border-border-subtle rounded-lg p-4">
                        <p className="text-body-sm font-medium text-text-primary mb-1">{r.reviewer}</p>
                        <p className="text-body-sm text-text-muted mb-2 italic">{r.comment}</p>
                        <p className="text-body-sm text-text-secondary">{r.response}</p>
                        {r.revision && (
                          <p className="text-body-sm text-teal mt-2">Revision: {r.revision}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
