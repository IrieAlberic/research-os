import { Search, GitMerge, FlaskConical, FileText, ClipboardList, Zap } from "lucide-react";

const AGENTS = [
  { name: "scout", label: "Scout", desc: "Find and rank papers", icon: Search, color: "#5B5BD6" },
  { name: "synthesizer", label: "Synthesizer", desc: "Analyze and find gaps", icon: GitMerge, color: "#00B4A0" },
  { name: "methodcoach", label: "MethodCoach", desc: "Design methodology", icon: FlaskConical, color: "#F59E0B" },
  { name: "writer", label: "Writer", desc: "Draft paper sections", icon: FileText, color: "#22C55E" },
  { name: "tracker", label: "Tracker", desc: "Manage submissions", icon: ClipboardList, color: "#8888A8" },
  { name: "all", label: "All", desc: "Coordinate all agents", icon: Zap, color: "hsl(240, 60%, 60%)" },
];

interface AgentMentionMenuProps {
  filter: string;
  onSelect: (name: string) => void;
  activeIndex: number;
}

export function AgentMentionMenu({ filter, onSelect, activeIndex }: AgentMentionMenuProps) {
  const filtered = AGENTS.filter((a) =>
    a.label.toLowerCase().startsWith(filter.toLowerCase())
  );

  if (filtered.length === 0) return null;

  return (
    <div className="absolute bottom-full left-0 mb-1 w-64 bg-bg-elevated border border-border-default rounded-lg shadow-lg z-50 overflow-hidden">
      {filtered.map((agent, i) => (
        <button
          key={agent.name}
          onMouseDown={(e) => { e.preventDefault(); onSelect(agent.name); }}
          className={`w-full flex items-center gap-3 px-3 py-2 text-left transition-fast ${
            i === activeIndex
              ? "bg-accent-muted text-text-primary"
              : "text-text-secondary hover:bg-bg-overlay hover:text-text-primary"
          }`}
        >
          <agent.icon className="w-3.5 h-3.5 shrink-0" style={{ color: agent.color }} />
          <div className="min-w-0">
            <span className="text-body-sm font-medium">@{agent.label}</span>
            <span className="text-micro text-text-muted ml-2">{agent.desc}</span>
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
      {AGENTS.slice(0, 5).map((agent) => {
        const active = mentioned.includes(agent.name);
        return (
          <button
            key={agent.name}
            onClick={() => onToggle(agent.name)}
            className={`h-6 px-2 rounded text-micro font-medium transition-fast ${
              active
                ? "bg-accent-muted text-accent"
                : "text-text-muted hover:text-text-secondary hover:bg-bg-overlay"
            }`}
          >
            @{agent.label}
          </button>
        );
      })}
    </div>
  );
}
