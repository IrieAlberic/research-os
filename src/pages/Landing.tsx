import { Link } from "react-router-dom";
import { Compass, GitMerge, FlaskConical, PenTool, ClipboardCheck, ArrowRight } from "lucide-react";

const agents = [
  { name: "Scout", desc: "Discovers and ranks relevant papers across ArXiv, Semantic Scholar, PubMed, and CrossRef.", tag: "Discovery", icon: Compass },
  { name: "Synthesizer", desc: "Reads your paper set and generates a structured literature review with identified research gaps.", tag: "Analysis", icon: GitMerge },
  { name: "MethodCoach", desc: "Recommends experimental design, validates statistical approaches, and generates analysis code.", tag: "Methodology", icon: FlaskConical },
  { name: "Writer", desc: "Drafts publication-quality sections formatted to your target journal's style and guidelines.", tag: "Writing", icon: PenTool },
  { name: "Tracker", desc: "Manages submission pipelines, deadlines, and generates responses to peer reviewers.", tag: "Submission", icon: ClipboardCheck },
];

const steps = [
  { num: "1", title: "Define your research", desc: "Create a project and define your research question." },
  { num: "2", title: "Agents run autonomously", desc: "Agents run autonomously, each handing results to the next." },
  { num: "3", title: "Export everything", desc: "Export your review, paper draft, and submission materials." },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 h-14 flex items-center justify-between px-6 lg:px-12 bg-background/80 backdrop-blur-sm border-b border-border-subtle">
        <span className="text-body font-medium text-text-primary tracking-[-0.02em]">ResearchOS</span>
        <div className="flex items-center gap-6">
          <Link to="/login" className="text-body-sm text-text-secondary hover:text-text-primary transition-base">
            Sign in
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 bg-accent text-text-inverse px-4 py-2 rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base"
          >
            Get Started
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-40 pb-24 px-6">
        <div className="max-w-[720px] mx-auto text-center">
          <p className="text-micro uppercase tracking-label text-text-muted mb-6">
            AGENTIC RESEARCH PLATFORM
          </p>
          <h1 className="font-display text-display tracking-display mb-6">
            <span className="text-text-secondary">Research at the</span>
            <br />
            <span className="text-text-primary">speed of thought.</span>
          </h1>
          <p className="text-body-lg text-text-secondary max-w-[540px] mx-auto mb-10">
            Five autonomous agents that handle your entire academic workflow — from literature discovery to journal submission.
          </p>
          <div className="flex items-center justify-center gap-4 mb-8">
            <Link
              to="/login"
              className="inline-flex items-center bg-accent text-text-inverse px-6 py-2.5 rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base"
            >
              Start for free
            </Link>
            <a
              href="#agents"
              className="inline-flex items-center text-body-sm text-text-muted hover:text-text-primary transition-base"
            >
              View documentation
            </a>
          </div>
          <p className="text-body-sm text-text-muted">
            Trusted by researchers at Ecole Centrale, INSA, and 40+ institutions.
          </p>
        </div>
      </section>

      <hr className="border-border-subtle max-w-4xl mx-auto" />

      {/* Agents */}
      <section id="agents" className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-h2 font-medium text-text-primary mb-2">Your research team.</h2>
          <p className="text-body text-text-secondary mb-12">
            Five specialized agents, each an expert in their domain. They work autonomously and in sequence.
          </p>
          <div className="space-y-0">
            {agents.map((agent) => (
              <div
                key={agent.name}
                className="flex items-center justify-between py-4 border-b border-border-subtle group"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="text-body font-medium text-text-primary">{agent.name}</span>
                  <span className="text-micro uppercase tracking-label text-text-muted bg-bg-overlay border border-border-subtle px-2 py-0.5 rounded">
                    {agent.tag}
                  </span>
                </div>
                <div className="hidden md:block flex-1 text-body-sm text-text-secondary text-right px-8 truncate">
                  {agent.desc}
                </div>
                <agent.icon className="w-5 h-5 text-text-muted group-hover:text-accent transition-base shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <hr className="border-border-subtle max-w-4xl mx-auto" />

      {/* How it works */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-h2 font-medium text-text-primary mb-12">How it works.</h2>
          <div className="grid md:grid-cols-3 gap-12">
            {steps.map((step) => (
              <div key={step.num}>
                <span className="font-display text-[64px] leading-none text-text-muted">{step.num}</span>
                <h3 className="text-body-lg font-medium text-text-primary mt-2 mb-2">{step.title}</h3>
                <p className="text-body-sm text-text-secondary">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <hr className="border-border-subtle max-w-4xl mx-auto" />

      {/* Footer */}
      <footer className="py-16 px-6">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row justify-between gap-8">
          <div>
            <span className="text-body font-medium text-text-primary">ResearchOS</span>
            <p className="text-body-sm text-text-muted mt-1">Research at the speed of thought.</p>
            <p className="text-micro text-text-muted mt-4">&copy; {new Date().getFullYear()} ResearchOS</p>
          </div>
          <div className="flex gap-8 text-body-sm text-text-secondary">
            <a href="#" className="hover:text-text-primary transition-base">Documentation</a>
            <a href="#" className="hover:text-text-primary transition-base">Privacy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
