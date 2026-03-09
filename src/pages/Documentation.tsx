import { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  Book, Code, Zap, Database, Shield, Terminal, ArrowRight,
  Search, GitMerge, FlaskConical, FileText, ClipboardList, Rocket,
  ChevronDown, ChevronRight, ExternalLink, Play
} from "lucide-react";

/* ─── Quick Start Steps ─── */
const quickStartSteps = [
  {
    num: "01",
    title: "Create your account",
    desc: "Sign up with your email. No credit card required. Your free plan includes 20,000 tokens/day and access to all 6 agents.",
  },
  {
    num: "02",
    title: "Create a research project",
    desc: "Enter your research topic, a research question, and select your domain (Computer Science, Biomedical, etc.). This becomes the context all agents share.",
  },
  {
    num: "03",
    title: "Run the pipeline",
    desc: 'Click "Run Full Pipeline" to launch all 6 agents in sequence: Alberic \u2192 Irie \u2192 Foster \u2192 Bi \u2192 Tra \u2192 Nova. Or run agents individually from their dedicated tabs.',
  },
  {
    num: "04",
    title: "Review & export",
    desc: "Each agent produces structured output you can review, edit, and export. Nova assembles everything into a submission-ready package with cover letter and LaTeX export.",
  },
];

/* ─── Agent Guides ─── */
const agentGuides = [
  {
    num: "01", name: "Alberic", role: "Literature Discovery", icon: Search, color: "#5B5BD6",
    features: [
      "Searches ArXiv, Semantic Scholar, PubMed, and CrossRef simultaneously",
      "Ranks papers by semantic relevance, not just keyword matching",
      "Identifies citation networks, key authors, and emerging subtopics",
      "Filters by date range, venue, minimum citations, and open access",
    ],
    tips: [
      'Use specific research questions, not broad topics \u2014 "differential privacy in federated learning for medical imaging" works better than "privacy"',
      "The min_citations filter removes noise from low-impact papers",
      'Check the "key authors" list to discover researchers you should be citing',
    ],
  },
  {
    num: "02", name: "Irie", role: "Synthesis & Gap Analysis", icon: GitMerge, color: "#00B4A0",
    features: [
      "Reads your entire paper corpus and generates a structured literature review",
      "Identifies research gaps ranked by impact and feasibility",
      "Recommends unexplored research angles based on the gap analysis",
      "Organizes papers into thematic clusters automatically",
    ],
    tips: [
      "Irie works best with 8-25 papers. Fewer than 5 limits gap detection",
      "Review the thematic sections - they often reveal connections you missed",
      "The recommended research angle is based on the most promising gap",
    ],
  },
  {
    num: "03", name: "Foster", role: "Methodology & Code", icon: FlaskConical, color: "#F59E0B",
    features: [
      "Designs experimental methodology based on your research question",
      "Generates ready-to-run Python code with proper imports and structure",
      "Suggests statistical tests, sample sizes, and evaluation metrics",
      "Adapts to your research type: empirical, theoretical, survey, etc.",
    ],
    tips: [
      "Specify your available tools and datasets in the research question for better results",
      "The generated Python code is a starting scaffold - customize it to your setup",
      "Foster's methodology section is structured for direct use in your paper",
    ],
  },
  {
    num: "04", name: "Bi", role: "Academic Writing", icon: FileText, color: "#22C55E",
    features: [
      "Drafts journal-formatted sections: abstract, introduction, methodology, results, discussion, conclusion",
      "Adapts tone, structure, and citation format to target journal guidelines",
      "Supports IEEE, ACM, APA, Nature, and custom journal styles",
      "Generates section-appropriate academic language and transitions",
    ],
    tips: [
      "Always specify your target journal - Bi adjusts structure and tone accordingly",
      "Use the word count parameter to match journal requirements",
      "Review and customize the output - Bi provides a strong first draft, not a final paper",
    ],
  },
  {
    num: "05", name: "Tra", role: "Submission Tracking", icon: ClipboardList, color: "#8888A8",
    features: [
      "Tracks submission status across multiple journals",
      "Monitors deadlines, reviewer responses, and revision timelines",
      "Generates response-to-reviewer drafts with diplomatic language",
      "Maintains a complete submission history per project",
    ],
    tips: [
      "Add journal impact factors to prioritize submissions",
      "Use the notes field to capture informal editor feedback",
      "Tra helps draft reviewer responses but always review the tone before sending",
    ],
  },
  {
    num: "06", name: "Nova", role: "Publication Assembly", icon: Rocket, color: "#C084FC",
    features: [
      "Assembles all agent outputs into a complete, submission-ready package",
      "Generates a polished cover letter addressed to the editor",
      "Runs consistency checks across all sections (citations, terminology, figures)",
      "Estimates acceptance probability and suggests strengthening areas",
      "Provides LaTeX export and submission checklist",
    ],
    tips: [
      "Run Nova after all other agents have completed for best results",
      "Review the consistency check carefully - it catches mismatched citations and terminology",
      "The acceptance probability estimate is based on structural completeness, not content quality",
    ],
  },
];

/* ─── Core Concepts ─── */
const coreConcepts = [
  {
    term: "Agent",
    definition: "An autonomous AI module specialized in one part of the research workflow. Each agent has a specific role, accepts structured input, and produces structured output. ResearchOS has 6 agents: Alberic, Irie, Foster, Bi, Tra, and Nova.",
  },
  {
    term: "Pipeline",
    definition: 'A sequential execution of all 6 agents. When you click "Run Full Pipeline," agents execute in order: Alberic \u2192 Irie \u2192 Foster \u2192 Bi \u2192 Tra \u2192 Nova. Each agent automatically receives the output of the previous one.',
  },
  {
    term: "Project",
    definition: "A container for one research effort. It holds your research question, domain, discovered papers, agent results, section drafts, and submission history. All agents operate within the context of a project.",
  },
  {
    term: "Tokens",
    definition: "The unit of measurement for AI usage. One token is approximately 4 characters. Each agent call consumes tokens based on input and output length. Your plan defines a daily token quota that resets at midnight UTC.",
  },
  {
    term: "Organization",
    definition: "A shared workspace for research teams. An admin creates the org, sets quotas per member, and shares an 8-character join code. Members work under the org's token allocation.",
  },
  {
    term: "Quota",
    definition: "Your daily token limit. Free plan: 20,000. Starter: 100,000. Pro: 500,000. Organization admins can set custom per-member quotas. Quotas reset daily at midnight UTC.",
  },
];

/* ─── Sections nav ─── */
const sections = [
  { id: "quick-start", label: "Quick Start", icon: Zap },
  { id: "agents", label: "Agent Guides", icon: Book },
  { id: "concepts", label: "Core Concepts", icon: Database },
  { id: "api", label: "API Reference", icon: Code },
  { id: "security", label: "Security & Privacy", icon: Shield },
  { id: "sdks", label: "CLI & SDKs", icon: Terminal },
];

export default function Documentation() {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedAgent, setExpandedAgent] = useState<number | null>(null);

  const filteredAgents = searchQuery
    ? agentGuides.filter(
        (a) =>
          a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          a.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
          a.features.some((f) => f.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : agentGuides;

  const filteredConcepts = searchQuery
    ? coreConcepts.filter(
        (c) =>
          c.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.definition.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : coreConcepts;

  return (
    <div className="min-h-screen bg-bg-base">
      <Helmet>
        <title>Documentation — ResearchOS</title>
        <meta name="description" content="Complete documentation for ResearchOS. Learn how to use 6 autonomous AI agents for academic research — from quick start to advanced API integration." />
        <meta name="robots" content="index, follow" />
      </Helmet>

      {/* Header */}
      <header className="border-b border-border-subtle bg-bg-surface/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="text-[15px] font-medium text-text-primary tracking-[-0.02em]">
            Research<span className="text-accent">OS</span>
          </Link>
          <nav className="flex items-center gap-6">
            <Link to="/api/docs" className="text-[13px] text-text-muted hover:text-text-primary transition-colors">
              API Reference
            </Link>
            <Link to="/login" className="text-[13px] text-accent hover:text-accent/80 transition-colors">
              Sign In
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero + Search */}
      <section className="py-16 px-6 border-b border-border-subtle">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-[32px] font-medium text-text-primary mb-4">Documentation</h1>
          <p className="text-[16px] text-text-secondary max-w-2xl mx-auto mb-8">
            Everything you need to build, integrate, and scale your research workflow with ResearchOS.
          </p>
          <div className="max-w-xl mx-auto relative">
            <input
              type="text"
              placeholder="Search documentation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 pl-12 bg-bg-surface border border-border-default rounded-lg text-[14px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-12 flex gap-12">
        {/* Sidebar nav */}
        <aside className="hidden lg:block w-48 shrink-0 sticky top-20 h-fit">
          <nav className="space-y-1">
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="flex items-center gap-2.5 px-3 py-2 rounded-md text-[13px] text-text-muted hover:text-text-primary hover:bg-bg-overlay transition-colors"
              >
                <s.icon className="w-4 h-4" />
                {s.label}
              </a>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <div className="flex-1 min-w-0 space-y-20">
          {/* ─── Quick Start ─── */}
          <section id="quick-start">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <Zap className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h2 className="text-[22px] font-medium text-text-primary">Quick Start</h2>
                <p className="text-[13px] text-text-muted">Set up your first project in under 5 minutes</p>
              </div>
            </div>
            <div className="space-y-6">
              {quickStartSteps.map((step) => (
                <div key={step.num} className="flex gap-5">
                  <span className="text-[32px] font-display text-text-muted/30 leading-none mt-1 shrink-0 w-10">{step.num}</span>
                  <div>
                    <h3 className="text-[16px] font-medium text-text-primary mb-1">{step.title}</h3>
                    <p className="text-[14px] text-text-secondary leading-[1.7]">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8">
              <Link to="/login" className="inline-flex items-center gap-2 bg-accent text-text-inverse h-10 px-5 rounded-md text-[13px] font-medium hover:bg-accent-hover transition-colors">
                Create free account <ArrowRight size={14} />
              </Link>
            </div>
          </section>

          {/* ─── Agent Guides ─── */}
          <section id="agents">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <Book className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h2 className="text-[22px] font-medium text-text-primary">Agent Guides</h2>
                <p className="text-[13px] text-text-muted">Detailed guide for each of the 6 agents</p>
              </div>
            </div>
            <div className="space-y-4">
              {filteredAgents.map((agent, i) => {
                const isExpanded = expandedAgent === i;
                const Icon = agent.icon;
                return (
                  <div key={agent.name} className="border border-border-subtle rounded-lg overflow-hidden">
                    <button
                      onClick={() => setExpandedAgent(isExpanded ? null : i)}
                      className="w-full flex items-center gap-4 p-5 text-left hover:bg-bg-overlay/50 transition-colors"
                    >
                      <span className="text-[24px] font-display text-text-muted/30 w-8">{agent.num}</span>
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${agent.color}15` }}>
                        <Icon className="w-4.5 h-4.5" style={{ color: agent.color }} />
                      </div>
                      <div className="flex-1">
                        <span className="text-[15px] font-medium text-text-primary">{agent.name}</span>
                        <span className="text-[13px] text-text-muted ml-2">— {agent.role}</span>
                      </div>
                      {isExpanded ? <ChevronDown size={16} className="text-text-muted" /> : <ChevronRight size={16} className="text-text-muted" />}
                    </button>
                    {isExpanded && (
                      <div className="px-5 pb-5 border-t border-border-subtle pt-5">
                        <h4 className="text-[13px] font-medium text-text-primary mb-3">Capabilities</h4>
                        <ul className="space-y-2 mb-6">
                          {agent.features.map((f, j) => (
                            <li key={j} className="flex items-start gap-2.5">
                              <div className="w-[3px] h-4 rounded-full mt-0.5 shrink-0" style={{ backgroundColor: agent.color }} />
                              <span className="text-[13px] text-text-secondary">{f}</span>
                            </li>
                          ))}
                        </ul>
                        <h4 className="text-[13px] font-medium text-text-primary mb-3">Tips</h4>
                        <ul className="space-y-2">
                          {agent.tips.map((tip, j) => (
                            <li key={j} className="flex items-start gap-2.5">
                              <span className="text-accent text-[13px] mt-px shrink-0">→</span>
                              <span className="text-[13px] text-text-secondary">{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* ─── Core Concepts ─── */}
          <section id="concepts">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <Database className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h2 className="text-[22px] font-medium text-text-primary">Core Concepts</h2>
                <p className="text-[13px] text-text-muted">Key terminology and how things work</p>
              </div>
            </div>
            <div className="space-y-6">
              {filteredConcepts.map((concept) => (
                <div key={concept.term} className="border-l-2 border-accent/30 pl-5">
                  <h3 className="text-[15px] font-medium text-text-primary mb-1">{concept.term}</h3>
                  <p className="text-[14px] text-text-secondary leading-[1.7]">{concept.definition}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ─── API Reference ─── */}
          <section id="api">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <Code className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h2 className="text-[22px] font-medium text-text-primary">API Reference</h2>
                <p className="text-[13px] text-text-muted">Programmatic access to all 6 agents</p>
              </div>
            </div>
            <div className="bg-bg-surface border border-border-subtle rounded-lg p-6 space-y-4">
              <p className="text-[14px] text-text-secondary leading-[1.7]">
                ResearchOS provides a REST API for integrating agents into your own tools, LMS, or research pipelines.
                Authentication uses API keys generated from your account settings.
              </p>
              <div className="bg-bg-elevated border border-border-subtle rounded-md p-4">
                <p className="text-[10px] uppercase tracking-[0.08em] text-text-muted mb-2">Base URL</p>
                <code className="text-[14px] font-mono text-accent">https://api.researchos.app/v1</code>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                {[
                  { method: "POST", path: "/projects", desc: "Create a project" },
                  { method: "POST", path: "/projects/:id/pipeline", desc: "Run full pipeline" },
                  { method: "POST", path: "/projects/:id/agents/alberic", desc: "Run Alberic" },
                  { method: "POST", path: "/projects/:id/agents/nova", desc: "Run Nova" },
                  { method: "GET", path: "/usage", desc: "Get usage stats" },
                  { method: "GET", path: "/projects/:id", desc: "Get project details" },
                ].map((ep, i) => (
                  <div key={i} className="flex items-center gap-2 text-[13px]">
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${ep.method === "GET" ? "text-success bg-success/10" : "text-accent bg-accent/10"}`}>
                      {ep.method}
                    </span>
                    <code className="text-text-primary font-mono">{ep.path}</code>
                    <span className="text-text-muted">— {ep.desc}</span>
                  </div>
                ))}
              </div>
              <Link to="/api/docs" className="inline-flex items-center gap-2 text-[13px] text-accent hover:text-accent-hover transition-colors mt-2">
                View full API documentation <ArrowRight size={14} />
              </Link>
            </div>
          </section>

          {/* ─── Security ─── */}
          <section id="security">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <Shield className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h2 className="text-[22px] font-medium text-text-primary">Security & Privacy</h2>
                <p className="text-[13px] text-text-muted">How we protect your research data</p>
              </div>
            </div>
            <div className="space-y-6">
              {[
                {
                  title: "Data Isolation",
                  desc: "All projects, papers, and agent outputs are private to your account. Row-level security ensures no user can access another's data. Organization members only see projects explicitly shared within the org.",
                },
                {
                  title: "Encryption",
                  desc: "All data is encrypted in transit (TLS 1.3) and at rest (AES-256). API keys are stored as salted hashes — we never store your raw key. Session tokens expire after 24 hours.",
                },
                {
                  title: "AI Data Usage",
                  desc: "We do not use your research data to train AI models. Your queries, papers, and generated outputs are processed in real-time and not retained for model training purposes.",
                },
                {
                  title: "Compliance",
                  desc: "ResearchOS infrastructure runs on enterprise-grade cloud services with SOC 2 Type II compliance. We support GDPR data deletion requests and provide data export on demand.",
                },
              ].map((item) => (
                <div key={item.title} className="border-l-2 border-accent/30 pl-5">
                  <h3 className="text-[15px] font-medium text-text-primary mb-1">{item.title}</h3>
                  <p className="text-[14px] text-text-secondary leading-[1.7]">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ─── SDKs ─── */}
          <section id="sdks">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <Terminal className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h2 className="text-[22px] font-medium text-text-primary">CLI & SDKs</h2>
                <p className="text-[13px] text-text-muted">Integrate ResearchOS into your workflow</p>
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                {
                  title: "Python SDK",
                  desc: "pip install researchos — Full access to all 6 agents from Python. Ideal for Jupyter notebooks and data pipelines.",
                  code: "pip install researchos",
                },
                {
                  title: "JavaScript SDK",
                  desc: "npm install @researchos/sdk — Build custom integrations, dashboards, or browser extensions.",
                  code: "npm install @researchos/sdk",
                },
                {
                  title: "cURL / REST",
                  desc: "Direct HTTP access to all endpoints. Works with any language or tool that can make HTTP requests.",
                  code: "curl -X POST api.researchos.app/v1/...",
                },
              ].map((sdk) => (
                <div key={sdk.title} className="bg-bg-surface border border-border-subtle rounded-lg p-5">
                  <h3 className="text-[15px] font-medium text-text-primary mb-2">{sdk.title}</h3>
                  <p className="text-[13px] text-text-secondary leading-[1.6] mb-3">{sdk.desc}</p>
                  <code className="text-[12px] font-mono text-accent bg-bg-elevated px-2 py-1 rounded">{sdk.code}</code>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* CTA */}
      <section className="py-16 px-6 border-t border-border-subtle">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-[22px] font-medium text-text-primary mb-4">Can't find what you're looking for?</h2>
          <p className="text-[15px] text-text-secondary mb-6">
            Our support team is here to help. Reach out and we'll get back to you within 24 hours.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link to="/contact" className="px-5 py-2.5 bg-accent text-bg-base rounded-md text-[13px] font-medium hover:bg-accent/90 transition-colors">
              Contact Support
            </Link>
            <Link to="/guide" className="px-5 py-2.5 border border-border-default text-text-primary rounded-md text-[13px] font-medium hover:bg-bg-overlay transition-colors">
              Usage Guide
            </Link>
          </div>
        </div>
      </section>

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
