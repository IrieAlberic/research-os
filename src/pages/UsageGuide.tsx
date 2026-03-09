import { Link } from "react-router-dom";
import { BookOpen, Lightbulb, Target, Workflow, CheckCircle, ArrowRight, Play } from "lucide-react";

const guides = [
  {
    id: "getting-started",
    title: "Getting Started",
    duration: "5 min read",
    icon: Play,
    steps: [
      "Create your account and set up your profile",
      "Start a new research project with your topic",
      "Run Alberic to discover relevant literature",
      "Review and select papers for your corpus",
      "Generate your first literature review with Irie",
    ],
  },
  {
    id: "literature-discovery",
    title: "Literature Discovery with Alberic",
    duration: "8 min read",
    icon: BookOpen,
    steps: [
      "Define your research question clearly",
      "Use specific keywords and Boolean operators",
      "Filter by date range, venue, and citation count",
      "Review relevance scores and key contributions",
      "Save papers to your project library",
      "Export citations in your preferred format",
    ],
  },
  {
    id: "synthesis",
    title: "Synthesis & Gap Analysis",
    duration: "10 min read",
    icon: Lightbulb,
    steps: [
      "Select papers from your library for analysis",
      "Run Irie to generate thematic clusters",
      "Review identified research gaps",
      "Evaluate gap impact and feasibility scores",
      "Choose your recommended research angle",
      "Export your literature review draft",
    ],
  },
  {
    id: "methodology",
    title: "Designing Your Methodology",
    duration: "12 min read",
    icon: Target,
    steps: [
      "Input your research question and hypothesis",
      "Review Foster's methodology recommendations",
      "Compare alternative approaches",
      "Validate sample size calculations",
      "Review generated Python analysis code",
      "Check for common methodological pitfalls",
    ],
  },
  {
    id: "writing",
    title: "Academic Writing with Bi",
    duration: "10 min read",
    icon: BookOpen,
    steps: [
      "Select your target journal or venue",
      "Choose the section you want to draft",
      "Provide context and key points to include",
      "Review the generated draft",
      "Edit and refine with Bi's suggestions",
      "Export in journal-specific format",
    ],
  },
  {
    id: "pipeline",
    title: "Running the Full Pipeline",
    duration: "15 min read",
    icon: Workflow,
    steps: [
      "Configure your project settings and preferences",
      "Start the pipeline from the project overview",
      "Monitor progress through each agent stage",
      "Review intermediate results at each step",
      "Handle any errors or retries",
      "Export your complete publication package",
    ],
  },
];

const tips = [
  {
    title: "Be Specific with Research Questions",
    content: "The more specific your research question, the better results you'll get from all agents. Avoid overly broad topics.",
  },
  {
    title: "Curate Your Paper Selection",
    content: "Quality over quantity. Select the most relevant papers for synthesis rather than including everything Alberic finds.",
  },
  {
    title: "Iterate on Drafts",
    content: "Use Bi multiple times to refine sections. Each iteration improves clarity and academic rigor.",
  },
  {
    title: "Check Methodology Early",
    content: "Run Foster before writing to ensure your experimental design is sound. It's easier to fix methodology than rewrite entire sections.",
  },
];

export default function UsageGuide() {
  return (
    <div className="min-h-screen bg-bg-base">
      {/* Header */}
      <header className="border-b border-border-subtle bg-bg-surface/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="text-body font-medium text-text-primary tracking-[-0.02em]">
            ResearchOS
          </Link>
          <nav className="flex items-center gap-6">
            <Link to="/docs" className="text-body-sm text-text-muted hover:text-text-primary transition-base">
              Documentation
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
          <h1 className="text-display font-medium text-text-primary mb-4">Usage Guide</h1>
          <p className="text-body-lg text-text-secondary max-w-2xl mx-auto">
            Step-by-step tutorials to help you get the most out of ResearchOS and your AI research team.
          </p>
        </div>
      </section>

      {/* Guides Grid */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-heading font-medium text-text-primary mb-8">Tutorials</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {guides.map((guide) => (
              <div key={guide.id} className="bg-bg-surface border border-border-subtle rounded-xl p-6 hover:border-accent/50 transition-base group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                      <guide.icon className="w-5 h-5 text-accent" />
                    </div>
                    <div>
                      <h3 className="text-body font-medium text-text-primary">{guide.title}</h3>
                      <span className="text-micro text-text-muted">{guide.duration}</span>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-text-muted group-hover:text-accent group-hover:translate-x-1 transition-all" />
                </div>
                <ol className="space-y-2 pl-1">
                  {guide.steps.slice(0, 4).map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-body-sm text-text-secondary">
                      <span className="text-micro text-text-muted mt-0.5">{idx + 1}.</span>
                      {step}
                    </li>
                  ))}
                  {guide.steps.length > 4 && (
                    <li className="text-micro text-accent cursor-pointer hover:underline">
                      +{guide.steps.length - 4} more steps
                    </li>
                  )}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pro Tips */}
      <section className="py-16 px-6 border-t border-border-subtle bg-bg-surface/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-heading font-medium text-text-primary mb-8">Pro Tips</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {tips.map((tip, idx) => (
              <div key={idx} className="flex items-start gap-4 p-5 bg-bg-surface border border-border-subtle rounded-xl">
                <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                </div>
                <div>
                  <h3 className="text-body font-medium text-text-primary mb-1">{tip.title}</h3>
                  <p className="text-body-sm text-text-secondary">{tip.content}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 border-t border-border-subtle">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-heading font-medium text-text-primary mb-4">Ready to start?</h2>
          <p className="text-body text-text-secondary mb-6">
            Create your first project and experience the power of AI-assisted research.
          </p>
          <Link to="/login" className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-bg-base rounded-md text-body font-medium hover:bg-accent/90 transition-base">
            Get Started Free
            <ArrowRight className="w-4 h-4" />
          </Link>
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
