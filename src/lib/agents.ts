import { supabase } from "@/integrations/supabase/client";

export interface AgentStreamCallbacks {
  onThought: (thought: string) => void;
  onResult: (data: any) => void;
  onError: (error: string) => void;
}

export async function streamAgent(
  functionName: string,
  body: Record<string, any>,
  callbacks: AgentStreamCallbacks
) {
  const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${functionName}`;
  const session = (await supabase.auth.getSession()).data.session;

  const resp = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session?.access_token || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    if (resp.status === 429) {
      callbacks.onError("Rate limit exceeded. Please try again in a moment.");
      return;
    }
    if (resp.status === 402) {
      callbacks.onError("AI credits exhausted. Please add credits to continue.");
      return;
    }
    callbacks.onError("Something went wrong. Try again.");
    return;
  }

  if (!resp.body) {
    callbacks.onError("No response stream available.");
    return;
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    let newlineIndex: number;
    while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
      const line = buffer.slice(0, newlineIndex).trim();
      buffer = buffer.slice(newlineIndex + 1);

      if (!line) continue;

      if (line.startsWith("THOUGHT: ")) {
        callbacks.onThought(line.slice(9));
      } else if (line.startsWith("RESULT: ")) {
        try {
          const json = JSON.parse(line.slice(8));
          callbacks.onResult(json);
        } catch {
          callbacks.onError("Failed to parse agent results.");
        }
      } else if (line.startsWith("ERROR: ")) {
        callbacks.onError(line.slice(7));
      }
    }
  }

  // Flush remaining
  if (buffer.trim()) {
    const line = buffer.trim();
    if (line.startsWith("RESULT: ")) {
      try {
        callbacks.onResult(JSON.parse(line.slice(8)));
      } catch {
        callbacks.onError("Failed to parse agent results.");
      }
    }
  }
}
