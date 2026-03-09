import { useState } from "react";
import { Link } from "react-router-dom";
import { Copy, Check, ArrowLeft } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { useToast } from "@/hooks/use-toast";

const endpoints = [
  {
    method: "POST",
    path: "/api/v1/projects",
    desc: "Create a new project",
    body: { name: "string", research_question: "string", domain: "string" },
    response: { project_id: "uuid", created_at: "timestamp" },
  },
  {
    method: "GET",
    path: "/api/v1/projects/:id",
    desc: "Get project details and agent status",
    response: { id: "uuid", name: "string", status: "string", agents: "object[]" },
  },
  {
    method: "POST",
    path: "/api/v1/projects/:id/pipeline",
    desc: "Run the full pipeline",
    body: { agents: "string[] (optional)" },
    response: { pipeline_id: "uuid", status: "running" },
  },
  {
    method: "GET",
    path: "/api/v1/projects/:id/pipeline/:pipeline_id",
    desc: "Get pipeline status and results",
    response: { status: "string", results: "object" },
  },
  {
    method: "POST",
    path: "/api/v1/projects/:id/agents/alberic",
    desc: "Run Alberic — Literature Discovery",
    body: { topic: "string", sources: "string[]", date_range: "object", min_citations: "number" },
    response: { papers: "object[]", search_summary: "string", key_authors: "string[]" },
  },
  {
    method: "POST",
    path: "/api/v1/projects/:id/agents/irie",
    desc: "Run Irie — Synthesis & Gap Analysis",
    body: { paper_ids: "string[]", mode: "string" },
    response: { literature_review: "string", research_gaps: "object[]", recommended_angle: "string" },
  },
  {
    method: "POST",
    path: "/api/v1/projects/:id/agents/foster",
    desc: "Run Foster — Methodology & Code",
    body: { research_question: "string", research_type: "string", tools: "string[]" },
    response: { methodology: "object", experimental_design: "object", python_code: "string" },
  },
  {
    method: "POST",
    path: "/api/v1/projects/:id/agents/bi",
    desc: "Run Bi — Academic Writing",
    body: { section: "string", journal: "string", style: "string", context: "string", word_count: "number" },
    response: { content: "string", word_count: "number", suggested_citations: "string[]" },
  },
  {
    method: "POST",
    path: "/api/v1/projects/:id/agents/tra",
    desc: "Run Tra — Submission Tracking",
    body: { journal_name: "string", status: "string" },
    response: { submission: "object", timeline: "object[]" },
  },
  {
    method: "POST",
    path: "/api/v1/projects/:id/agents/nova",
    desc: "Run Nova — Publication Assembly",
    body: { target_journal: "string", include_cover_letter: "boolean" },
    response: { package: "object", cover_letter: "string", checklist: "object[]", acceptance_estimate: "number" },
  },
  {
    method: "GET",
    path: "/api/v1/usage",
    desc: "Get current usage stats",
    response: { tokens_today: "number", tokens_month: "number", quota_daily: "number", calls_today: "number" },
  },
];

export default function ApiDocs() {
  const { toast } = useToast();
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyCode = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    toast({ title: "Copied to clipboard" });
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const methodColor = (method: string) => {
    if (method === "GET") return "text-success bg-success/10";
    if (method === "POST") return "text-accent bg-accent/10";
    if (method === "PUT") return "text-warning bg-warning/10";
    if (method === "DELETE") return "text-danger bg-danger/10";
    return "text-text-muted bg-bg-overlay";
  };

  return (
    <div className="min-h-screen bg-bg-base">
      <Helmet>
        <title>API Documentation — ResearchOS</title>
        <meta name="description" content="ResearchOS REST API documentation. Integrate 6 autonomous research agents into your institution's tools and LMS." />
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

      <div className="flex min-h-[calc(100vh-56px)]">
        {/* Sidebar */}
        <div className="hidden lg:block w-64 border-r border-border-subtle bg-bg-surface p-6 overflow-y-auto sticky top-14 h-[calc(100vh-56px)]">
          <Link to="/docs" className="flex items-center gap-2 text-[13px] text-text-muted hover:text-text-primary transition-colors mb-6">
            <ArrowLeft size={14} /> Back to docs
          </Link>
          <h3 className="text-[10px] uppercase tracking-[0.08em] text-text-muted mb-4">API Reference</h3>
          <div className="space-y-1">
            {endpoints.map((ep, i) => (
              <a
                key={i}
                href={`#endpoint-${i}`}
                className="block text-[13px] text-text-secondary hover:text-text-primary transition-colors py-1"
              >
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${methodColor(ep.method)} mr-2`}>
                  {ep.method}
                </span>
                {ep.path.split("/").pop()}
              </a>
            ))}
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-10">
          <div className="max-w-4xl">
            <h1 className="text-[28px] font-medium text-text-primary mb-2">API Reference</h1>
            <p className="text-[15px] text-text-secondary mb-4">
              REST API for programmatic access to ResearchOS. Integrate all 6 agents into your tools.
            </p>
            <div className="bg-bg-elevated border border-border-subtle rounded-lg p-4 mb-8">
              <p className="text-[10px] uppercase tracking-[0.08em] text-text-muted mb-2">Base URL</p>
              <code className="text-[14px] font-mono text-accent">
                https://api.researchos.app/v1
              </code>
            </div>

            {/* Authentication */}
            <section className="mb-12">
              <h2 className="text-[20px] font-medium text-text-primary mb-4">Authentication</h2>
              <p className="text-[15px] text-text-secondary mb-4">
                All API requests must include your API key in the Authorization header.
                Generate an API key in your account settings after signing in.
              </p>
              <div className="bg-bg-elevated border border-border-subtle rounded-lg p-4 relative group">
                <button
                  onClick={() => copyCode("Authorization: Bearer rso_live_your_api_key", -1)}
                  className="absolute top-3 right-3 p-2 text-text-muted hover:text-text-primary transition-colors"
                >
                  {copiedIndex === -1 ? <Check size={14} /> : <Copy size={14} />}
                </button>
                <pre className="text-[12px] font-mono text-text-secondary">
                  Authorization: Bearer rso_live_your_api_key
                </pre>
              </div>
            </section>

            {/* Rate Limiting */}
            <section className="mb-12">
              <h2 className="text-[20px] font-medium text-text-primary mb-4">Rate Limiting</h2>
              <p className="text-[15px] text-text-secondary">
                API requests are limited to <strong className="text-text-primary">60 requests per minute</strong> per API key.
                Exceeding this limit returns a <code className="text-accent">429 Too Many Requests</code> response.
              </p>
            </section>

            {/* Endpoints */}
            <section>
              <h2 className="text-[20px] font-medium text-text-primary mb-6">Endpoints</h2>
              <div className="space-y-12">
                {endpoints.map((ep, i) => (
                  <div key={i} id={`endpoint-${i}`} className="scroll-mt-20">
                    <div className="flex items-center gap-3 mb-4">
                      <span className={`text-[11px] font-mono px-2 py-1 rounded ${methodColor(ep.method)}`}>
                        {ep.method}
                      </span>
                      <code className="text-[14px] font-mono text-text-primary">{ep.path}</code>
                    </div>
                    <p className="text-[14px] text-text-secondary mb-4">{ep.desc}</p>

                    {ep.body && (
                      <div className="mb-4">
                        <h4 className="text-[13px] font-medium text-text-primary mb-2">Request Body</h4>
                        <div className="bg-bg-elevated border border-border-subtle rounded-lg p-4 relative group">
                          <button
                            onClick={() => copyCode(JSON.stringify(ep.body, null, 2), i * 2)}
                            className="absolute top-3 right-3 p-2 text-text-muted hover:text-text-primary transition-colors opacity-0 group-hover:opacity-100"
                          >
                            {copiedIndex === i * 2 ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                          <pre className="text-[12px] font-mono text-text-secondary">
                            {JSON.stringify(ep.body, null, 2)}
                          </pre>
                        </div>
                      </div>
                    )}

                    <div>
                      <h4 className="text-[13px] font-medium text-text-primary mb-2">Response</h4>
                      <div className="bg-bg-elevated border border-border-subtle rounded-lg p-4 relative group">
                        <button
                          onClick={() => copyCode(JSON.stringify(ep.response, null, 2), i * 2 + 1)}
                          className="absolute top-3 right-3 p-2 text-text-muted hover:text-text-primary transition-colors opacity-0 group-hover:opacity-100"
                        >
                          {copiedIndex === i * 2 + 1 ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                        <pre className="text-[12px] font-mono text-text-secondary">
                          {JSON.stringify(ep.response, null, 2)}
                        </pre>
                      </div>
                    </div>

                    <div className="mt-4">
                      <h4 className="text-[13px] font-medium text-text-primary mb-2">Example</h4>
                      <div className="bg-bg-elevated border border-border-subtle rounded-lg p-4 relative group">
                        <button
                          onClick={() =>
                            copyCode(
                              `curl -X ${ep.method} https://api.researchos.app/v1${ep.path}\\n  -H "Authorization: Bearer rso_live_your_api_key"${
                                ep.body ? `\\n  -H "Content-Type: application/json"\\n  -d '${JSON.stringify(ep.body)}'` : ""
                              }`,
                              i * 100
                            )
                          }
                          className="absolute top-3 right-3 p-2 text-text-muted hover:text-text-primary transition-colors opacity-0 group-hover:opacity-100"
                        >
                          {copiedIndex === i * 100 ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                        <pre className="text-[12px] font-mono text-text-secondary overflow-x-auto">
                          {`curl -X ${ep.method} https://api.researchos.app/v1${ep.path}\n  -H "Authorization: Bearer rso_live_your_api_key"${
                            ep.body ? `\n  -H "Content-Type: application/json"\n  -d '${JSON.stringify(ep.body)}'` : ""
                          }`}
                        </pre>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Error codes */}
            <section className="mt-16 mb-12">
              <h2 className="text-[20px] font-medium text-text-primary mb-4">Error Codes</h2>
              <div className="bg-bg-elevated border border-border-subtle rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-bg-surface">
                    <tr className="border-b border-border-subtle">
                      <th className="text-left text-[10px] uppercase tracking-[0.08em] text-text-muted font-medium p-4">Code</th>
                      <th className="text-left text-[10px] uppercase tracking-[0.08em] text-text-muted font-medium p-4">Meaning</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { code: "400", meaning: "Bad Request — Invalid parameters" },
                      { code: "401", meaning: "Unauthorized — Invalid API key" },
                      { code: "403", meaning: "Forbidden — Insufficient permissions" },
                      { code: "404", meaning: "Not Found — Resource does not exist" },
                      { code: "429", meaning: "Too Many Requests — Rate limit exceeded" },
                      { code: "500", meaning: "Internal Server Error" },
                    ].map((err, i) => (
                      <tr key={i} className="border-b border-border-subtle last:border-0">
                        <td className="p-4 font-mono text-[13px] text-text-primary">{err.code}</td>
                        <td className="p-4 text-[13px] text-text-secondary">{err.meaning}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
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
