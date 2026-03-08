import { useEffect, useRef, useState } from "react";
import { Search, GitMerge, FlaskConical, FileText, ClipboardList } from "lucide-react";

const agents = [
  { id: "scout", name: "Scout", icon: Search, x: 15, y: 20 },
  { id: "synthesizer", name: "Synthesizer", icon: GitMerge, x: 30, y: 55 },
  { id: "methodcoach", name: "MethodCoach", icon: FlaskConical, x: 50, y: 30 },
  { id: "writer", name: "Writer", icon: FileText, x: 70, y: 60 },
  { id: "tracker", name: "Tracker", icon: ClipboardList, x: 85, y: 35 },
];

const connections = [
  [0, 1], [1, 2], [2, 3], [3, 4],
];

const descriptions: Record<string, string> = {
  scout: "Discovers papers across ArXiv, Semantic Scholar & PubMed",
  synthesizer: "Generates literature reviews with gap analysis",
  methodcoach: "Recommends experimental design & generates code",
  writer: "Drafts publication-ready sections for your target journal",
  tracker: "Manages submissions & drafts reviewer responses",
};

export default function AgentNetworkViz() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setActiveIdx((i) => (i + 1) % agents.length);
    }, 1800);
    return () => clearInterval(intervalRef.current);
  }, []);

  return (
    <div className="relative w-full aspect-square max-w-[480px] mx-auto" style={{ animation: "landing-slow-rotate 120s linear infinite" }}>
      {/* Connection lines */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" fill="none">
        {connections.map(([from, to], i) => {
          const a = agents[from];
          const b = agents[to];
          const isActive = activeIdx === from || activeIdx === to;
          return (
            <line
              key={i}
              x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              stroke={isActive ? "hsl(var(--border-strong))" : "hsl(var(--border-subtle))"}
              strokeWidth="0.3"
              className="transition-all duration-500"
            />
          );
        })}
        {/* Traveling dot */}
        {connections.map(([from, to], i) => {
          const a = agents[from];
          const b = agents[to];
          return (
            <circle key={`dot-${i}`} r="0.8" fill="hsl(var(--accent))">
              <animateMotion
                dur={`${1.5 + i * 0.2}s`}
                repeatCount="indefinite"
                path={`M${a.x},${a.y} L${b.x},${b.y}`}
                begin={`${i * 1.5}s`}
              />
            </circle>
          );
        })}
      </svg>

      {/* Agent nodes */}
      {agents.map((agent, i) => {
        const isActive = activeIdx === i;
        const isHovered = hoveredId === agent.id;
        const Icon = agent.icon;
        return (
          <div
            key={agent.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2 z-10"
            style={{ left: `${agent.x}%`, top: `${agent.y}%` }}
            onMouseEnter={() => setHoveredId(agent.id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            {/* Pulse ring */}
            {isActive && (
              <div
                className="absolute w-14 h-14 rounded-full border border-accent"
                style={{ animation: "landing-pulse-ring 1.2s ease-out infinite" }}
              />
            )}
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 ${
                isActive
                  ? "bg-bg-elevated border border-border-strong"
                  : "bg-bg-elevated border border-border-default"
              }`}
            >
              <Icon
                size={16}
                className={`transition-colors duration-300 ${isActive ? "text-accent" : "text-text-muted"}`}
              />
            </div>
            <span className="text-[11px] font-sans tracking-[0.04em] text-text-muted whitespace-nowrap">
              {agent.name}
            </span>

            {/* Tooltip */}
            {isHovered && (
              <div className="absolute top-full mt-3 bg-bg-elevated border border-border-default rounded-md px-3 py-2 text-[12px] text-text-secondary max-w-[200px] text-center whitespace-normal z-50 shadow-lg">
                {descriptions[agent.id]}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
