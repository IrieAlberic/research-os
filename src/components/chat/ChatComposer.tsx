import { useState, useRef, useCallback, KeyboardEvent, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ArrowUp } from "lucide-react";
import { AgentMentionMenu, AgentMentionToolbar } from "./AgentMentionMenu";
import { AGENTS } from "@/lib/agentConfig";

interface ChatComposerProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

// Build mention lookup: name -> display name
const MENTION_NAMES = [
  ...AGENTS.map((a) => ({ key: a.dbType, label: a.name })),
  { key: "all", label: "All" },
];
const MENTION_KEYS = MENTION_NAMES.map((m) => m.key);
const KEY_TO_LABEL: Record<string, string> = Object.fromEntries(MENTION_NAMES.map((m) => [m.key, m.label]));

export function ChatComposer({ onSend, disabled }: ChatComposerProps) {
  const { t } = useTranslation();
  const [value, setValue] = useState("");
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState("");
  const [mentionIndex, setMentionIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Listen for external mention insertion (from agent panel clicks)
  useEffect(() => {
    const handler = (e: Event) => {
      const agentName = (e as CustomEvent<string>).detail;
      const mention = `@${agentName} `;
      setValue((prev) => {
        const newVal = prev.startsWith(mention) ? prev : mention + prev;
        return newVal;
      });
      setTimeout(() => {
        const ta = textareaRef.current;
        if (ta) {
          ta.focus();
          ta.setSelectionRange(mention.length, mention.length);
        }
      }, 0);
    };
    window.addEventListener("insert-mention", handler);
    return () => window.removeEventListener("insert-mention", handler);
  }, []);

  const getMentioned = (text: string): string[] => {
    const mentions: string[] = [];
    // Match both old names and new names
    const allNames = AGENTS.map((a) => a.name).join("|");
    const regex = new RegExp(`@(${allNames}|All|scout|synthesizer|methodcoach|writer|tracker|all)`, "gi");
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

    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = "auto";
      ta.style.height = Math.min(ta.scrollHeight, 144) + "px";
    }
  };

  const insertMention = useCallback((mentionKey: string) => {
    const ta = textareaRef.current;
    if (!ta) return;

    const cursorPos = ta.selectionStart;
    const textBeforeCursor = value.slice(0, cursorPos);
    const atIdx = textBeforeCursor.lastIndexOf("@");
    const label = KEY_TO_LABEL[mentionKey] || mentionKey;

    const newValue = value.slice(0, atIdx) + `@${label} ` + value.slice(cursorPos);
    setValue(newValue);
    setShowMentions(false);

    setTimeout(() => {
      const newPos = atIdx + label.length + 2;
      ta.setSelectionRange(newPos, newPos);
      ta.focus();
    }, 0);
  }, [value]);

  const toggleMention = useCallback((mentionKey: string) => {
    const label = KEY_TO_LABEL[mentionKey] || mentionKey;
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
      const filtered = MENTION_NAMES.filter((m) =>
        m.label.toLowerCase().startsWith(mentionFilter.toLowerCase())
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
          insertMention(filtered[mentionIndex].key);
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
          placeholder={t("chat.placeholder")}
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
