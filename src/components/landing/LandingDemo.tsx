import { useState, useRef } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";

const presets = ["Federated Learning", "Large Language Models", "CRISPR Gene Editing"];

// Simulated results for the demo (no real API call without auth)
const mockResults = [
  { title: "Communication-Efficient Learning of Deep Networks from Decentralized Data", year: 2017, venue: "AISTATS", relevance: 97 },
  { title: "Federated Optimization in Heterogeneous Networks", year: 2020, venue: "MLSys", relevance: 91 },
  { title: "The Future of Digital Health with Federated Learning", year: 2020, venue: "NPJ Digital Medicine", relevance: 88 },
  { title: "End-to-End Privacy Preserving Deep Learning on Multi-Institutional Data", year: 2021, venue: "Nature Medicine", relevance: 84 },
  { title: "Federated Machine Learning: Concept and Applications", year: 2019, venue: "ACM TIST", relevance: 79 },
];

const thinkingLines = [
  "Initializing Alberic agent...",
  "Querying ArXiv, Semantic Scholar, PubMed...",
  "Found 1,247 candidate papers.",
  "Ranking by semantic relevance...",
  "Filtering top results by citation impact...",
  "Analysis complete. Returning top 5 papers.",
];

export default function LandingDemo() {
  const [topic, setTopic] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [thoughts, setThoughts] = useState<string[]>([]);
  const [results, setResults] = useState<typeof mockResults>([]);
  const [showResults, setShowResults] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const runDemo = (inputTopic: string) => {
    if (!inputTopic.trim() || isRunning) return;
    setTopic(inputTopic);
    setIsRunning(true);
    setThoughts([]);
    setResults([]);
    setShowResults(false);

    // Clear any previous timers
    timerRef.current.forEach(clearTimeout);
    timerRef.current = [];

    // Stream thinking lines
    thinkingLines.forEach((line, i) => {
      const t = setTimeout(() => {
        setThoughts((prev) => [...prev, line]);
      }, 400 * (i + 1));
      timerRef.current.push(t);
    });

    // Show results after thinking
    const resultTimer = setTimeout(() => {
      setResults(mockResults);
      setShowResults(true);
      setIsRunning(false);
    }, 400 * (thinkingLines.length + 1));
    timerRef.current.push(resultTimer);
  };

  return (
    <div className="bg-bg-elevated border border-border-default rounded-lg p-6 md:p-8 max-w-[760px] mx-auto">
      {/* Presets */}
      <div className="flex flex-wrap gap-2 mb-4">
        {presets.map((p) => (
          <button
            key={p}
            onClick={() => { setTopic(p); runDemo(p); }}
            disabled={isRunning}
            className="text-[12px] text-text-muted border border-border-subtle rounded px-3 py-1.5 hover:text-text-secondary hover:border-border-default transition-all duration-150 disabled:opacity-50"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && runDemo(topic)}
          placeholder="Enter a research topic..."
          readOnly={isRunning || showResults}
          className="flex-1 h-12 bg-bg-base border border-border-default rounded-md px-4 text-[15px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-border-strong transition-colors"
        />
        <button
          onClick={() => runDemo(topic)}
          disabled={isRunning || !topic.trim()}
          className="h-12 px-5 bg-accent text-text-inverse rounded-md text-[13px] font-medium flex items-center gap-2 hover:bg-accent-hover transition-colors disabled:opacity-50"
        >
          {isRunning ? <Loader2 size={14} className="animate-spin" /> : <>Run Alberic <ArrowRight size={14} /></>}
        </button>
      </div>

      {/* Thinking panel */}
      {thoughts.length > 0 && (
        <div className="mt-4 bg-bg-base border border-border-subtle rounded-md p-4 font-mono text-[13px] max-h-[200px] overflow-y-auto">
          {thoughts.map((t, i) => (
            <div key={i} className="text-text-muted leading-relaxed" style={{ animation: "fade-up 0.3s ease-out forwards" }}>
              <span className="text-text-muted mr-2">[{String(Math.floor((i * 0.4) / 60)).padStart(2, "0")}:{String(Math.round((i * 0.4) % 60 * 10)).padStart(2, "0").slice(0,2)}]</span>
              {t}
            </div>
          ))}
          {isRunning && <span className="inline-block w-1.5 h-4 bg-accent animate-blink ml-1" />}
        </div>
      )}

      {/* Results */}
      {showResults && (
        <div className="mt-4 space-y-2">
          {results.map((r, i) => (
            <div
              key={i}
              className="flex items-center justify-between py-2 border-b border-border-subtle last:border-0"
              style={{ animation: `fade-up 0.3s ease-out ${i * 80}ms forwards`, opacity: 0 }}
            >
              <div className="min-w-0 flex-1 mr-4">
                <p className="text-[13px] text-text-primary truncate">{r.title}</p>
                <p className="text-[11px] text-text-muted">{r.year} · {r.venue}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="w-16 h-1.5 bg-bg-overlay rounded-full overflow-hidden">
                  <div className="h-full bg-accent rounded-full" style={{ width: `${r.relevance}%` }} />
                </div>
                <span className="text-[11px] text-text-muted font-mono w-8 text-right">{r.relevance}%</span>
              </div>
            </div>
          ))}

          {/* Conversion nudge */}
          <div className="mt-6 bg-accent-muted border border-accent/20 rounded-lg p-5 text-center">
            <p className="text-[14px] text-text-secondary mb-3">
              Scout found 10 papers. Sign up to see all results, run Synthesizer, and start your full pipeline.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 bg-accent text-text-inverse px-5 py-2 rounded-md text-[13px] font-medium hover:bg-accent-hover transition-colors"
            >
              Create free account <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
