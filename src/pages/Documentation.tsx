import { Link } from "react-router-dom";
import { Book, Code, Zap, Database, Shield, Terminal, ArrowRight, ExternalLink } from "lucide-react";

const sections = [
  {
    title: "Getting Started",
    icon: Zap,
    items: [
      { title: "Quick Start Guide", desc: "Set up your first project in under 5 minutes" },
      { title: "Core Concepts", desc: "Understand agents, pipelines, and workflows" },
      { title: "Your First Research Project", desc: "Step-by-step tutorial for beginners" },
    ],
  },
  {
    title: "Agent Guides",
    icon: Book,
    items: [
      { title: "Alberic - Literature Discovery", desc: "Search across ArXiv, PubMed, Semantic Scholar" },
      { title: "Irie - Synthesis & Gap Analysis", desc: "Generate literature reviews and identify gaps" },
      { title: "Foster - Methodology & Code", desc: "Experimental design and Python pipelines" },
      { title: "Bi - Academic Writing", desc: "Journal-formatted section drafting" },
      { title: "Tra - Submission Tracking", desc: "Manage submissions and reviewer responses" },
    ],
  },
  {
    title: "API Reference",
    icon: Code,
    items: [
      { title: "Authentication", desc: "API keys, OAuth, and access tokens" },
      { title: "Projects Endpoint", desc: "Create, update, and manage research projects" },
      { title: "Papers Endpoint", desc: "Search, import, and organize papers" },
      { title: "Agents Endpoint", desc: "Trigger agents and retrieve results" },
    ],
  },
  {
    title: "Integrations",
    icon: Database,
    items: [
      { title: "Zotero Integration", desc: "Sync your Zotero library automatically" },
      { title: "Mendeley Integration", desc: "Import references from Mendeley" },
      { title: "Overleaf Export", desc: "Export drafts directly to Overleaf" },
      { title: "Webhooks", desc: "Real-time notifications for pipeline events" },
    ],
  },
  {
    title: "Security & Privacy",
    icon: Shield,
    items: [
      { title: "Data Handling", desc: "How we process and store your research data" },
      { title: "Encryption", desc: "End-to-end encryption and secure storage" },
      { title: "Compliance", desc: "GDPR, SOC 2, and academic data policies" },
    ],
  },
  {
    title: "CLI & SDKs",
    icon: Terminal,
    items: [
      { title: "CLI Installation", desc: "Command-line interface for power users" },
      { title: "Python SDK", desc: "Integrate ResearchOS into your Python workflow" },
      { title: "JavaScript SDK", desc: "Build custom integrations with our JS library" },
    ],
  },
];

export default function Documentation() {
  return (
    <div className="min-h-screen bg-bg-base">
      {/* Header */}
      <header className="border-b border-border-subtle bg-bg-surface/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="text-body font-medium text-text-primary tracking-[-0.02em]">
            ResearchOS
          </Link>
          <nav className="flex items-center gap-6">
            <Link to="/api/docs" className="text-body-sm text-text-muted hover:text-text-primary transition-base">
              API Reference
            </Link>
            <Link to="/login" className="text-body-sm text-accent hover:text-accent/80 transition-base">
              Sign In
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="py-16 px-6 border-b border-border-subtle">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-display font-medium text-text-primary mb-4">Documentation</h1>
          <p className="text-body-lg text-text-secondary max-w-2xl mx-auto">
            Everything you need to build, integrate, and scale your research workflow with ResearchOS.
          </p>
          
          {/* Search */}
          <div className="mt-8 max-w-xl mx-auto">
            <div className="relative">
              <input
                type="text"
                placeholder="Search documentation..."
                className="w-full px-4 py-3 pl-12 bg-bg-surface border border-border-default rounded-lg text-body text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-base"
              />
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {sections.map((section) => (
              <div key={section.title} className="bg-bg-surface border border-border-subtle rounded-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                    <section.icon className="w-5 h-5 text-accent" />
                  </div>
                  <h2 className="text-body font-medium text-text-primary">{section.title}</h2>
                </div>
                <ul className="space-y-3">
                  {section.items.map((item) => (
                    <li key={item.title}>
                      <a href="#" className="group block">
                        <span className="text-body-sm text-text-primary group-hover:text-accent transition-base flex items-center gap-1">
                          {item.title}
                          <ArrowRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                        </span>
                        <span className="text-micro text-text-muted">{item.desc}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 border-t border-border-subtle">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-heading font-medium text-text-primary mb-4">Can't find what you're looking for?</h2>
          <p className="text-body text-text-secondary mb-6">
            Our support team is here to help. Reach out and we'll get back to you within 24 hours.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link to="/contact" className="px-5 py-2.5 bg-accent text-bg-base rounded-md text-body-sm font-medium hover:bg-accent/90 transition-base">
              Contact Support
            </Link>
            <a href="https://github.com/researchos" target="_blank" rel="noopener noreferrer" className="px-5 py-2.5 border border-border-default text-text-primary rounded-md text-body-sm font-medium hover:bg-bg-overlay transition-base flex items-center gap-2">
              GitHub Discussions
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border-subtle py-8 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-micro text-text-muted">
          <span>© 2026 ResearchOS. All rights reserved.</span>
          <Link to="/" className="hover:text-text-primary transition-base">← Back to Home</Link>
        </div>
      </footer>
    </div>
  );
}
