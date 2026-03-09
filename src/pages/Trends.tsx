import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { TrendingUp, ArrowRight } from "lucide-react";

interface TrendItem {
  topic: string;
  domain: string;
  search_count: number;
  gap_mentions: number;
  paper_count: number;
  week: string;
}

export default function Trends() {
  const [topTopics, setTopTopics] = useState<TrendItem[]>([]);
  const [totalProjects, setTotalProjects] = useState(0);

  useEffect(() => {
    const fourWeeksAgo = new Date();
    fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);
    
    Promise.all([
      supabase
        .from("trend_data")
        .select("*")
        .gte("week", fourWeeksAgo.toISOString().split("T")[0])
        .order("search_count", { ascending: false })
        .limit(20),
      supabase
        .from("projects")
        .select("id", { count: "exact", head: true }),
    ]).then(([trendsRes, projectsRes]) => {
      if (trendsRes.data) setTopTopics(trendsRes.data);
      if (projectsRes.count) setTotalProjects(projectsRes.count);
    });
  }, []);

  const domainColors: Record<string, string> = {
    "Computer Science": "#5B5BD6",
    "Biomedical": "#00B4A0",
    "Engineering": "#F59E0B",
    "Physics": "#22C55E",
    "Social Sciences": "#8888A8",
    "Mathematics": "#C084FC",
  };

  const aggregateByTopic = (topics: TrendItem[]) => {
    const map = new Map<string, TrendItem>();
    topics.forEach((t) => {
      const existing = map.get(t.topic);
      if (existing) {
        existing.search_count += t.search_count;
        existing.gap_mentions += t.gap_mentions;
        existing.paper_count += t.paper_count;
      } else {
        map.set(t.topic, { ...t });
      }
    });
    return Array.from(map.values()).sort((a, b) => b.search_count - a.search_count).slice(0, 10);
  };

  const aggregated = aggregateByTopic(topTopics);
  const maxCount = aggregated[0]?.search_count || 1;

  return (
    <div className="min-h-screen bg-bg-base">
      <Helmet>
        <title>Research Trends — ResearchOS</title>
        <meta name="description" content="Discover what the global research community is exploring this week. Anonymized research intelligence from ResearchOS." />
        <meta name="robots" content="index, follow" />
      </Helmet>

      {/* Header */}
      <header className="border-b border-border-subtle bg-bg-surface/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="text-[15px] font-medium text-text-primary tracking-[-0.02em]">
            Research<span className="text-accent">OS</span>
          </Link>
          <nav className="flex items-center gap-6">
            <Link to="/docs" className="text-[13px] text-text-muted hover:text-text-primary transition-colors">
              Documentation
            </Link>
            <Link to="/login" className="text-[13px] text-accent hover:text-accent/80 transition-colors">
              Sign In
            </Link>
          </nav>
        </div>
      </header>

      <div className="p-6 lg:p-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-[28px] font-medium text-text-primary mb-2">
            Research Intelligence
          </h1>
          <p className="text-[15px] text-text-secondary mb-4">
            What the global research community is exploring this week. Updated every Monday · Anonymized · {totalProjects}+ active projects
          </p>
          <div className="flex items-center gap-3">
            <Link to="/login" className="inline-flex items-center gap-2 h-9 px-4 bg-accent text-text-inverse rounded-md text-[13px] font-medium hover:bg-accent-hover transition-colors">
              Sign up to start researching <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <span className="text-[11px] text-text-muted">No account required to view</span>
          </div>
        </div>

        {/* Top Research Topics */}
        <section className="mb-12">
          <h2 className="text-[20px] font-medium text-text-primary mb-4">Top Research Topics (This Week)</h2>
          <div className="space-y-3">
            {aggregated.map((item, i) => {
              const width = (item.search_count / maxCount) * 100;
              return (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-[11px] text-text-muted w-6 text-right">{i + 1}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[13px] text-text-primary">{item.topic}</span>
                      <span className="text-[11px] text-text-muted">{item.search_count} searches</span>
                    </div>
                    <div className="h-7 bg-bg-elevated rounded overflow-hidden">
                      <div
                        className="h-full bg-accent/80 transition-all"
                        style={{ width: `${width}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Trending Domains */}
        <section className="mb-12">
          <h2 className="text-[20px] font-medium text-text-primary mb-4">Trending Domains</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.keys(domainColors).map((domain) => {
              const domainTopics = topTopics.filter((t) => t.domain === domain);
              const totalSearches = domainTopics.reduce((sum, t) => sum + t.search_count, 0);
              const topTopic = domainTopics.sort((a, b) => b.search_count - a.search_count)[0];
              return (
                <div key={domain} className="bg-bg-elevated border border-border-subtle rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[13px] font-medium text-text-primary">{domain}</span>
                    <TrendingUp className="w-4 h-4 text-success" />
                  </div>
                  <p className="text-[20px] font-medium text-text-primary mb-1">{totalSearches}</p>
                  <p className="text-[11px] text-text-muted">searches · {topTopic?.topic || "—"}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Most Identified Research Gaps */}
        <section>
          <h2 className="text-[20px] font-medium text-text-primary mb-4">Most Identified Research Gaps</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border-subtle">
                  <th className="text-left text-[10px] uppercase tracking-[0.08em] text-text-muted font-medium pb-3 pr-4">Topic</th>
                  <th className="text-left text-[10px] uppercase tracking-[0.08em] text-text-muted font-medium pb-3 pr-4">Domain</th>
                  <th className="text-right text-[10px] uppercase tracking-[0.08em] text-text-muted font-medium pb-3 pr-4">Times Identified</th>
                  <th className="text-right text-[10px] uppercase tracking-[0.08em] text-text-muted font-medium pb-3">Opportunity Score</th>
                </tr>
              </thead>
              <tbody>
                {aggregated.slice(0, 8).map((item, i) => (
                  <tr key={i} className={i % 2 === 0 ? "bg-bg-surface/50" : ""}>
                    <td className="py-3 pr-4 text-[13px] text-text-primary">{item.topic}</td>
                    <td className="py-3 pr-4 text-[13px] text-text-secondary">{item.domain || "—"}</td>
                    <td className="py-3 pr-4 text-[13px] text-text-muted text-right">{item.gap_mentions}</td>
                    <td className="py-3 text-[13px] text-text-muted text-right">{(item.gap_mentions * 10 + item.search_count).toFixed(0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="border-t border-border-subtle py-8 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-[12px] text-text-muted">
          <span>© {new Date().getFullYear()} ResearchOS. All rights reserved.</span>
          <Link to="/" className="hover:text-text-primary transition-colors">← Back to Home</Link>
        </div>
      </footer>
    </div>
  );
}
