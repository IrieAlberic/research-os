import { useTranslation } from "react-i18next";
import { AGENTS, ORCHESTRATOR } from "@/lib/agentConfig";

interface AgentMentionMenuProps {
  filter: string;
  onSelect: (name: string) => void;
  activeIndex: number;
}

const ALL_MENTIONABLES = [
  ...AGENTS.map((a) => ({
    mentionKey: a.dbType,
    name: a.name,
    i18nKey: a.i18nKey,
    icon: a.icon,
    color: a.color,
  })),
  {
    mentionKey: "all",
    name: "All",
    i18nKey: null,
    icon: ORCHESTRATOR.icon,
    color: ORCHESTRATOR.color,
  },
];

export function AgentMentionMenu({ filter, onSelect, activeIndex }: AgentMentionMenuProps) {
  const { t } = useTranslation();

  const filtered = ALL_MENTIONABLES.filter((a) =>
    a.name.toLowerCase().startsWith(filter.toLowerCase())
  );

  if (filtered.length === 0) return null;

  return (
    <div className="absolute bottom-full left-0 mb-1 w-64 bg-bg-elevated border border-border-default rounded-lg shadow-lg z-50 overflow-hidden">
      {filtered.map((agent, i) => (
        <button
          key={agent.mentionKey}
          onMouseDown={(e) => { e.preventDefault(); onSelect(agent.mentionKey); }}
          className={`w-full flex items-center gap-3 px-3 py-2 text-left transition-fast ${
            i === activeIndex
              ? "bg-accent-muted text-text-primary"
              : "text-text-secondary hover:bg-bg-overlay hover:text-text-primary"
          }`}
        >
          <agent.icon className="w-3.5 h-3.5 shrink-0" style={{ color: agent.color }} />
          <div className="min-w-0">
            <span className="text-body-sm font-medium">@{agent.name}</span>
            {agent.i18nKey && (
              <span className="text-micro text-text-muted ml-2">{t(`${agent.i18nKey}.role`)}</span>
            )}
          </div>
        </button>
      ))}
    </div>
  );
}

export function AgentMentionToolbar({
  mentioned,
  onToggle,
}: {
  mentioned: string[];
  onToggle: (name: string) => void;
}) {
  return (
    <div className="flex gap-1 px-1 pb-1">
      {AGENTS.map((agent) => {
        const active = mentioned.includes(agent.dbType) || mentioned.includes(agent.name.toLowerCase());
        return (
          <button
            key={agent.key}
            onClick={() => onToggle(agent.dbType)}
            className={`h-6 px-2 rounded text-micro font-medium transition-fast ${
              active
                ? "bg-accent-muted text-accent"
                : "text-text-muted hover:text-text-secondary hover:bg-bg-overlay"
            }`}
          >
            @{agent.name}
          </button>
        );
      })}
    </div>
  );
}
