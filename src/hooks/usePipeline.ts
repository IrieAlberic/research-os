import { useState, useRef, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { streamAgent } from "@/lib/agents";
import { useUsageTracking } from "@/hooks/useUsageTracking";

export type PipelineState =
  | "idle"
  | "running_scout"
  | "running_synthesizer"
  | "running_methodcoach"
  | "running_writer"
  | "running_tracker"
  | "running_nova"
  | "complete"
  | "error"
  | "paused";

export type AgentStatus = "pending" | "running" | "complete" | "error" | "skipped" | "paused";

export interface AgentState {
  name: string;
  status: AgentStatus;
  startedAt?: number;
  completedAt?: number;
  elapsedSeconds: number;
  summary?: string;
  error?: string;
  errorType?: string;
  result?: any;
  thoughts: string[];
}

const AGENT_NAMES = ["scout", "synthesizer", "methodcoach", "writer", "tracker", "nova"] as const;
const AGENT_LABELS: Record<string, string> = {
  scout: "Scout",
  synthesizer: "Synthesizer",
  methodcoach: "MethodCoach",
  writer: "Writer",
  tracker: "Tracker",
  nova: "Nova",
};

const STALL_TIMEOUT = 90;

interface UsePipelineOptions {
  projectId: string;
  userId: string;
  project: any;
  profile: any;
  onComplete?: () => void;
}

function inferResearchType(domain: string): string {
  const map: Record<string, string> = {
    "Computer Science": "Computational",
    Biomedical: "Experimental",
    Engineering: "Experimental",
    Physics: "Theoretical",
    "Social Sciences": "Qualitative",
    Economics: "Quantitative",
    Mathematics: "Theoretical",
  };
  return map[domain] || "Quantitative";
}

export function usePipeline({ projectId, userId, project, profile, onComplete }: UsePipelineOptions) {
  const { recordUsage, checkQuota } = useUsageTracking();
  const [pipelineState, setPipelineState] = useState<PipelineState>("idle");
  const [agents, setAgents] = useState<AgentState[]>(
    AGENT_NAMES.map((name) => ({
      name,
      status: "pending",
      elapsedSeconds: 0,
      thoughts: [],
    }))
  );
  const [totalElapsed, setTotalElapsed] = useState(0);
  const [interceptAgent, setInterceptAgent] = useState<string | null>(null);
  const [interceptCountdown, setInterceptCountdown] = useState(0);

  const pausedRef = useRef(false);
  const abortRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stallTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastThoughtTimeRef = useRef(0);
  const pipelineResultsRef = useRef<Record<string, any>>({});

  // Total elapsed timer
  useEffect(() => {
    if (pipelineState.startsWith("running_")) {
      timerRef.current = setInterval(() => setTotalElapsed((s) => s + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [pipelineState]);

  // Load pipeline state from DB on mount
  useEffect(() => {
    if (project?.pipeline_status && project.pipeline_status !== "idle") {
      // If the project had a running pipeline, it may have been interrupted
      if (project.pipeline_status.startsWith("running_")) {
        // Mark as paused/error
      }
    }
  }, [project]);

  const updateAgent = useCallback((agentName: string, updates: Partial<AgentState>) => {
    setAgents((prev) =>
      prev.map((a) => (a.name === agentName ? { ...a, ...updates } : a))
    );
  }, []);

  const updateProjectPipeline = useCallback(
    async (updates: Record<string, any>) => {
      await supabase.from("projects").update(updates).eq("id", projectId);
    },
    [projectId]
  );

  const buildAgentInput = useCallback(
    (agentName: string): Record<string, any> => {
      const results = pipelineResultsRef.current;
      const rq = project?.research_question || "";
      const name = project?.name || "";
      const domain = project?.domain || "Computer Science";
      const currentYear = new Date().getFullYear();

      switch (agentName) {
        case "scout":
          return {
            topic: `${name} ${rq}`.trim().slice(0, 200),
            sources: ["ArXiv", "Semantic Scholar", "PubMed"],
            dateRange: `2020-${currentYear}`,
            minCitations: 0,
          };
        case "synthesizer": {
          const papers = results.scout?.papers || [];
          return {
            papers: papers.map((p: any) => ({
              title: p.title,
              authors: p.authors,
              year: p.year,
              abstract: p.abstract,
            })),
            mode: "Gap Analysis",
          };
        }
        case "methodcoach":
          return {
            question: rq,
            researchType: inferResearchType(domain),
            discipline: domain,
            tools: ["Python"],
          };
        case "writer": {
          const synth = results.synthesizer;
          let contextText = "";
          if (synth) {
            const review = synth.literature_review || "";
            const angle = synth.recommended_angle || "";
            contextText = `${review.slice(0, 300)} ${angle}`.trim().slice(0, 400);
          }
          return {
            section: "Introduction",
            journal: profile?.default_journal_style || "IEEE",
            style: "Journal article",
            context: contextText || rq,
            wordCount: 800,
          };
        }
        case "tracker":
          return {
            reviewerComments: "",
            paperContext: rq,
          };
        case "nova": {
          const results = pipelineResultsRef.current;
          return {
            projectTitle: name,
            researchQuestion: rq,
            scoutResults: results.scout,
            synthesizerResults: results.synthesizer,
            methodCoachResults: results.methodcoach,
            writerResults: results.writer,
            trackerResults: results.tracker,
            targetJournal: profile?.default_journal_style || "IEEE",
          };
        }
        default:
          return {};
      }
    },
    [project, profile]
  );

  const getSummary = (agentName: string, result: any): string => {
    if (!result) return "";
    switch (agentName) {
      case "scout":
        return `${result.papers?.length || 0} papers found`;
      case "synthesizer":
        return `${result.research_gaps?.length || 0} gaps identified`;
      case "methodcoach":
        return result.recommended_methodology?.name || "Methodology designed";
      case "writer":
        return `${result.word_count || 0} words written`;
      case "tracker":
        return "Submission initialized";
      case "nova":
        return "Publication package assembled";
      default:
        return "Done";
    }
  };

  const runSingleAgent = useCallback(
    async (agentName: string): Promise<{ success: boolean; result?: any; error?: string; errorType?: string }> => {
      return new Promise((resolve) => {
        const startTime = Date.now();
        let agentElapsed = 0;
        const agentTimer = setInterval(() => {
          agentElapsed++;
          updateAgent(agentName, { elapsedSeconds: agentElapsed });
        }, 1000);

        lastThoughtTimeRef.current = Date.now();

        // Stall detection
        const checkStall = () => {
          if (Date.now() - lastThoughtTimeRef.current > STALL_TIMEOUT * 1000) {
            updateAgent(agentName, {
              error: `${AGENT_LABELS[agentName]} is taking longer than expected`,
              errorType: "stall",
            });
          }
        };
        stallTimerRef.current = setTimeout(checkStall, STALL_TIMEOUT * 1000);

        const body = buildAgentInput(agentName);
        const functionName = `agent-${agentName}`;

        // Special case: tracker just creates a submission, no streaming needed if no reviewer comments
        if (agentName === "tracker" && !body.reviewerComments) {
          clearInterval(agentTimer);
          if (stallTimerRef.current) clearTimeout(stallTimerRef.current);

          // Create submission directly
          const createSubmission = async () => {
            const deadline = new Date();
            deadline.setDate(deadline.getDate() + 60);
            await supabase.from("submissions").insert({
              project_id: projectId,
              user_id: userId,
              journal_name: profile?.default_journal_style || "IEEE",
              status: "in_preparation",
              deadline: deadline.toISOString().split("T")[0],
              notes: project?.research_question || "",
            });
            const result = { status: "Submission created", journal: profile?.default_journal_style || "IEEE" };
            resolve({ success: true, result });
          };
          createSubmission();
          return;
        }

        streamAgent(functionName, body, {
          onThought: (thought) => {
            lastThoughtTimeRef.current = Date.now();
            updateAgent(agentName, {
              thoughts: [], // will be appended below
            });
            setAgents((prev) =>
              prev.map((a) =>
                a.name === agentName ? { ...a, thoughts: [...a.thoughts, thought] } : a
              )
            );
          },
          onResult: async (data) => {
            clearInterval(agentTimer);
            if (stallTimerRef.current) clearTimeout(stallTimerRef.current);

            const durationSec = Math.round((Date.now() - startTime) / 1000);

            // Save to DB
            await supabase.from("agent_results").insert({
              project_id: projectId,
              user_id: userId,
              agent_type: agentName,
              input_params: body,
              output_data: data,
              duration_seconds: durationSec,
              status: "success",
            });

            // Record usage
            await recordUsage(
              projectId,
              agentName,
              JSON.stringify(body),
              JSON.stringify(data),
              durationSec,
              "success"
            );

            // Save papers for scout
            if (agentName === "scout" && data.papers) {
              for (const paper of data.papers) {
                await supabase.from("papers").upsert(
                  {
                    project_id: projectId,
                    user_id: userId,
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
                  },
                  { onConflict: "id" }
                );
              }
            }

            resolve({ success: true, result: data });
          },
          onError: async (err) => {
            clearInterval(agentTimer);
            if (stallTimerRef.current) clearTimeout(stallTimerRef.current);

            let errorType = "unknown";
            if (err.includes("Rate limit")) errorType = "rate_limit";
            else if (err.includes("credits")) errorType = "credits_exhausted";
            else if (err.includes("connection") || err.includes("fetch")) errorType = "network";
            else if (err.includes("parse")) errorType = "invalid_output";

            const durationSec = Math.round((Date.now() - startTime) / 1000);

            await supabase.from("agent_results").insert({
              project_id: projectId,
              user_id: userId,
              agent_type: agentName,
              input_params: body,
              duration_seconds: durationSec,
              status: "error",
              error_type: errorType,
              error_message: err,
            });

            // Record usage even on error
            await recordUsage(
              projectId,
              agentName,
              JSON.stringify(body),
              "",
              durationSec,
              "error",
              errorType
            );

            resolve({ success: false, error: err, errorType });
          },
        });
      });
    },
    [projectId, userId, buildAgentInput, updateAgent, profile, project]
  );

  const start = useCallback(async () => {
    pausedRef.current = false;
    abortRef.current = false;
    setTotalElapsed(0);
    pipelineResultsRef.current = {};

    setAgents(
      AGENT_NAMES.map((name) => ({
        name,
        status: "pending",
        elapsedSeconds: 0,
        thoughts: [],
      }))
    );

    await updateProjectPipeline({
      pipeline_status: "running_scout",
      pipeline_current_agent: "scout",
      pipeline_started_at: new Date().toISOString(),
      pipeline_completed_at: null,
      pipeline_error: null,
    });

    for (const agentName of AGENT_NAMES) {
      if (abortRef.current) break;

      // Wait if paused
      while (pausedRef.current && !abortRef.current) {
        await new Promise((r) => setTimeout(r, 500));
      }
      if (abortRef.current) break;

      const state = `running_${agentName}` as PipelineState;
      setPipelineState(state);
      updateAgent(agentName, { status: "running", startedAt: Date.now() });

      await updateProjectPipeline({
        pipeline_status: state,
        pipeline_current_agent: agentName,
      });

      // Show intercept window (2 seconds) for agents after scout
      if (agentName !== "scout") {
        setInterceptAgent(agentName);
        setInterceptCountdown(2);
        
        // Countdown
        for (let i = 2; i > 0; i--) {
          setInterceptCountdown(i);
          await new Promise((r) => setTimeout(r, 1000));
          if (pausedRef.current || abortRef.current) break;
        }
        setInterceptAgent(null);
        setInterceptCountdown(0);

        if (pausedRef.current) {
          // Set remaining agents to paused
          setAgents((prev) =>
            prev.map((a) =>
              a.name === agentName
                ? { ...a, status: "paused" }
                : a.status === "pending"
                ? { ...a, status: "paused" }
                : a
            )
          );
          setPipelineState("paused");
          await updateProjectPipeline({ pipeline_status: "paused" });
          return;
        }
      }

      const { success, result, error, errorType } = await runSingleAgent(agentName);

      if (success) {
        pipelineResultsRef.current[agentName] = result;
        updateAgent(agentName, {
          status: "complete",
          completedAt: Date.now(),
          result,
          summary: getSummary(agentName, result),
        });
      } else {
        updateAgent(agentName, {
          status: "error",
          error: error || "Unknown error",
          errorType: errorType || "unknown",
        });

        // Pause remaining agents
        setAgents((prev) =>
          prev.map((a) =>
            a.status === "pending" ? { ...a, status: "paused" } : a
          )
        );

        setPipelineState("error");
        await updateProjectPipeline({
          pipeline_status: "error",
          pipeline_error: { agent: agentName, type: errorType, message: error },
        });
        return;
      }
    }

    setPipelineState("complete");
    await updateProjectPipeline({
      pipeline_status: "complete",
      pipeline_completed_at: new Date().toISOString(),
      pipeline_current_agent: null,
    });
    onComplete?.();
  }, [runSingleAgent, updateAgent, updateProjectPipeline, onComplete]);

  const pause = useCallback(() => {
    pausedRef.current = true;
    setPipelineState("paused");
  }, []);

  const resume = useCallback(async () => {
    pausedRef.current = false;

    // Find the first non-complete agent
    const currentAgents = agents;
    const nextAgent = currentAgents.find(
      (a) => a.status === "paused" || a.status === "pending"
    );
    if (!nextAgent) return;

    // Reset paused agents to pending
    setAgents((prev) =>
      prev.map((a) => (a.status === "paused" ? { ...a, status: "pending" } : a))
    );

    // Continue pipeline from where we left off
    const startIdx = AGENT_NAMES.indexOf(nextAgent.name as any);
    
    for (let i = startIdx; i < AGENT_NAMES.length; i++) {
      const agentName = AGENT_NAMES[i];
      if (abortRef.current || pausedRef.current) break;

      const state = `running_${agentName}` as PipelineState;
      setPipelineState(state);
      updateAgent(agentName, { status: "running", startedAt: Date.now(), thoughts: [], error: undefined });

      await updateProjectPipeline({
        pipeline_status: state,
        pipeline_current_agent: agentName,
      });

      if (i > startIdx) {
        setInterceptAgent(agentName);
        setInterceptCountdown(2);
        for (let c = 2; c > 0; c--) {
          setInterceptCountdown(c);
          await new Promise((r) => setTimeout(r, 1000));
          if (pausedRef.current || abortRef.current) break;
        }
        setInterceptAgent(null);
        setInterceptCountdown(0);
        if (pausedRef.current) {
          setAgents((prev) =>
            prev.map((a) =>
              a.name === agentName ? { ...a, status: "paused" } : a.status === "pending" ? { ...a, status: "paused" } : a
            )
          );
          setPipelineState("paused");
          await updateProjectPipeline({ pipeline_status: "paused" });
          return;
        }
      }

      const { success, result, error, errorType } = await runSingleAgent(agentName);
      if (success) {
        pipelineResultsRef.current[agentName] = result;
        updateAgent(agentName, {
          status: "complete",
          completedAt: Date.now(),
          result,
          summary: getSummary(agentName, result),
        });
      } else {
        updateAgent(agentName, {
          status: "error",
          error: error || "Unknown error",
          errorType: errorType || "unknown",
        });
        setAgents((prev) => prev.map((a) => (a.status === "pending" ? { ...a, status: "paused" } : a)));
        setPipelineState("error");
        await updateProjectPipeline({
          pipeline_status: "error",
          pipeline_error: { agent: agentName, type: errorType, message: error },
        });
        return;
      }
    }

    setPipelineState("complete");
    await updateProjectPipeline({
      pipeline_status: "complete",
      pipeline_completed_at: new Date().toISOString(),
      pipeline_current_agent: null,
    });
    onComplete?.();
  }, [agents, runSingleAgent, updateAgent, updateProjectPipeline, onComplete]);

  const retryAgent = useCallback(
    async (agentName: string) => {
      updateAgent(agentName, {
        status: "running",
        error: undefined,
        errorType: undefined,
        thoughts: [],
        elapsedSeconds: 0,
      });

      const state = `running_${agentName}` as PipelineState;
      setPipelineState(state);

      const { success, result, error, errorType } = await runSingleAgent(agentName);

      if (success) {
        pipelineResultsRef.current[agentName] = result;
        updateAgent(agentName, {
          status: "complete",
          completedAt: Date.now(),
          result,
          summary: getSummary(agentName, result),
        });
        // Resume remaining pipeline
        await resume();
      } else {
        updateAgent(agentName, {
          status: "error",
          error: error || "Unknown error",
          errorType: errorType || "unknown",
        });
        setPipelineState("error");
      }
    },
    [runSingleAgent, updateAgent, resume]
  );

  const skipAgent = useCallback(
    (agentName: string) => {
      updateAgent(agentName, { status: "skipped" });
      resume();
    },
    [updateAgent, resume]
  );

  const reset = useCallback(() => {
    abortRef.current = true;
    pausedRef.current = false;
    setPipelineState("idle");
    setTotalElapsed(0);
    setInterceptAgent(null);
    pipelineResultsRef.current = {};
    setAgents(
      AGENT_NAMES.map((name) => ({
        name,
        status: "pending",
        elapsedSeconds: 0,
        thoughts: [],
      }))
    );
    updateProjectPipeline({ pipeline_status: "idle", pipeline_current_agent: null, pipeline_error: null });
  }, [updateProjectPipeline]);

  const isRunning = pipelineState.startsWith("running_");
  const currentAgent = agents.find((a) => a.status === "running");

  return {
    pipelineState,
    agents,
    totalElapsed,
    isRunning,
    currentAgent,
    interceptAgent,
    interceptCountdown,
    start,
    pause,
    resume,
    retryAgent,
    skipAgent,
    reset,
    AGENT_LABELS,
  };
}
