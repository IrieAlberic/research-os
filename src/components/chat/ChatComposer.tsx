import { useState, useRef, useCallback, KeyboardEvent } from "react";
import { ArrowUp } from "lucide-react";
import { AgentMentionMenu, AgentMentionToolbar } from "./AgentMentionMenu";

interface ChatComposerProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

const AGENT_NAMES = ["scout", "synthesizer", "methodcoach", "writer", "tracker", "all"];
const AGENT_LABELS: Record<string, string> = {
  scout: "Scout",
  synthesizer: "Synthesizer",
  methodcoach: "MethodCoach",
  writer: "Writer",
  tracker: "Tracker",
  all: "All",
};

export function ChatComposer({ onSend, disabled }: ChatComposerProps) {
  const [value, setValue] = useState("");
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState("");
  const [mentionIndex, setMentionIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const getMentioned = (text: string): string[] => {
    const mentions: string[] = [];
    const regex = /@(scout|synthesizer|methodcoach|writer|tracker|all)/gi;
    let match;
    while ((match = regex.exec(text)) !== null) {
      const name = match[1].toLowerCase();
      if (!mentions.includes(name)) mentions.push(name);
    }
    return mentions;
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setValue(text);

    // Check for @ trigger
    const cursorPos = e.target.selectionStart;
    const textBeforeCursor = text.slice(0, cursorPos);
    const atMatch = textBeforeCursor.match(/@(\w*)$/);

    if (atMatch) {
      setShowMentions(true);
      setMentionFilter(atMatch[1]);
      setMentionIndex(0);
    } else {
      setShowMentions(false);
    }

    // Auto-resize
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = "auto";
      ta.style.height = Math.min(ta.scrollHeight, 144) + "px";
    }
  };

  const insertMention = useCallback((agentName: string) => {
    const ta = textareaRef.current;
    if (!ta) return;

    const cursorPos = ta.selectionStart;
    const textBeforeCursor = value.slice(0, cursorPos);
    const atIdx = textBeforeCursor.lastIndexOf("@");
    const label = AGENT_LABELS[agentName] || agentName;

    const newValue = value.slice(0, atIdx) + `@${label} ` + value.slice(cursorPos);
    setValue(newValue);
    setShowMentions(false);

    setTimeout(() => {
      const newPos = atIdx + label.length + 2;
      ta.setSelectionRange(newPos, newPos);
      ta.focus();
    }, 0);
  }, [value]);

  const toggleMention = useCallback((agentName: string) => {
    const label = AGENT_LABELS[agentName];
    const mention = `@${label}`;
    if (value.includes(mention)) {
      setValue(value.replace(new RegExp(`@${label}\\s?`, "g"), ""));
    } else {
      setValue((prev) => `${mention} ${prev}`);
    }
    textareaRef.current?.focus();
  }, [value]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (showMentions) {
      const filtered = AGENT_NAMES.filter((a) =>
        (AGENT_LABELS[a] || a).toLowerCase().startsWith(mentionFilter.toLowerCase())
      );

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setMentionIndex((i) => Math.min(i + 1, filtered.length - 1));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setMentionIndex((i) => Math.max(i - 1, 0));
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        if (filtered[mentionIndex]) {
          insertMention(filtered[mentionIndex]);
        }
        return;
      }
      if (e.key === "Escape") {
        setShowMentions(false);
        return;
      }
    }

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !disabled) {
        onSend(value.trim());
        setValue("");
        if (textareaRef.current) {
          textareaRef.current.style.height = "auto";
        }
      }
    }
  };

  const mentioned = getMentioned(value);

  return (
    <div className="border-t border-border-subtle p-3">
      <AgentMentionToolbar mentioned={mentioned} onToggle={toggleMention} />
      <div className="relative">
        {showMentions && (
          <AgentMentionMenu
            filter={mentionFilter}
            onSelect={insertMention}
            activeIndex={mentionIndex}
          />
        )}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything or @mention an agent..."
          disabled={disabled}
          rows={1}
          className="w-full bg-bg-elevated border border-border-default rounded-lg px-3 py-2.5 pr-10 text-body-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none transition-fast resize-none"
          style={{ minHeight: "40px", maxHeight: "144px" }}
        />
        <button
          onClick={() => {
            if (value.trim() && !disabled) {
              onSend(value.trim());
              setValue("");
              if (textareaRef.current) textareaRef.current.style.height = "auto";
            }
          }}
          disabled={!value.trim() || disabled}
          className={`absolute bottom-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center transition-fast ${
            value.trim() && !disabled
              ? "bg-accent text-text-inverse"
              : "bg-bg-overlay text-text-muted"
          }`}
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
