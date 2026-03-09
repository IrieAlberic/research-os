import { useEffect, useRef, useState } from "react";
import { Search, GitMerge, FlaskConical, FileText, ClipboardList, Rocket } from "lucide-react";

const agents = [
  { id: "alberic", name: "Alberic", icon: Search, x: 10, y: 30 },
  { id: "irie", name: "Irie", icon: GitMerge, x: 25, y: 60 },
  { id: "foster", name: "Foster", icon: FlaskConical, x: 42, y: 25 },
  { id: "bi", name: "Bi", icon: FileText, x: 58, y: 55 },
  { id: "tra", name: "Tra", icon: ClipboardList, x: 75, y: 30 },
  { id: "nova", name: "Nova", icon: Rocket, x: 90, y: 50 },
];

const connections = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5],
];

const descriptions: Record<string, string> = {
  alberic: "Discovers papers across ArXiv, Semantic Scholar & PubMed",
  irie: "Generates literature reviews with gap analysis",
  foster: "Recommends experimental design & generates code",
  bi: "Drafts publication-ready sections for your target journal",
  tra: "Manages submissions & drafts reviewer responses",
  nova: "Assembles complete publication package for submission",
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
