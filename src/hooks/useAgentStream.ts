import { useState, useRef, useCallback } from "react";
import { streamAgent } from "@/lib/agents";

interface UseAgentStreamOptions {
  functionName: string;
  onResult?: (data: any) => void;
}

export function useAgentStream({ functionName, onResult }: UseAgentStreamOptions) {
  const [thoughts, setThoughts] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const run = useCallback(async (body: Record<string, any>) => {
    setThoughts([]);
    setIsRunning(true);
    setIsComplete(false);
    setError(null);
    setElapsedSeconds(0);

    timerRef.current = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);

    await streamAgent(functionName, body, {
      onThought: (thought) => {
        setThoughts((prev) => [...prev, thought]);
      },
      onResult: (data) => {
        setIsRunning(false);
        setIsComplete(true);
        if (timerRef.current) clearInterval(timerRef.current);
        onResult?.(data);
      },
      onError: (err) => {
        setIsRunning(false);
        setIsComplete(true);
        setError(err);
        if (timerRef.current) clearInterval(timerRef.current);
      },
    });
  }, [functionName, onResult]);

  const reset = useCallback(() => {
    setThoughts([]);
    setIsRunning(false);
    setIsComplete(false);
    setError(null);
    setElapsedSeconds(0);
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  return {
    thoughts,
    isRunning,
    isComplete,
    error,
    elapsedSeconds,
    run,
    reset,
  };
}
