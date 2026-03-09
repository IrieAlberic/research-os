import { Link } from "react-router-dom";
import { Users, Target, Lightbulb, Award, ArrowRight, Linkedin, Twitter } from "lucide-react";

const values = [
  {
    icon: Target,
    title: "Research-First",
    description: "Every feature is designed with researchers in mind. We understand the unique challenges of academic work because we've lived them.",
  },
  {
    icon: Lightbulb,
    title: "Innovation",
    description: "We push the boundaries of what's possible with AI, creating tools that augment human intelligence rather than replace it.",
  },
  {
    icon: Users,
    title: "Collaboration",
    description: "Science advances through collaboration. We build tools that make it easier for researchers to work together across disciplines and continents.",
  },
  {
    icon: Award,
    title: "Excellence",
    description: "We hold ourselves to the highest standards of quality, security, and reliability. Your research deserves nothing less.",
  },
];

const team = [
  {
    name: "Dr. Sarah Chen",
    role: "CEO & Co-founder",
    bio: "Former Stanford NLP researcher. PhD in Computer Science. 10+ publications in top venues.",
    image: "SC",
  },
  {
    name: "Marcus Weber",
    role: "CTO & Co-founder",
    bio: "Ex-Google AI. Built ML infrastructure serving billions of requests. MSc from ETH Zurich.",
    image: "MW",
  },
  {
    name: "Dr. Aisha Patel",
    role: "Head of Research",
    bio: "Published author in Nature and Science. Expert in research methodology and meta-analysis.",
    image: "AP",
  },
  {
    name: "James Liu",
    role: "Head of Product",
    bio: "Previously led product at Notion. Passionate about building tools for knowledge workers.",
    image: "JL",
  },
  {
    name: "Dr. Emma Thompson",
    role: "Head of AI",
    bio: "Led LLM research at DeepMind. Pioneer in retrieval-augmented generation systems.",
    image: "ET",
  },
  {
    name: "Carlos Rodriguez",
    role: "Head of Engineering",
    bio: "Scaled systems at Stripe and Figma. Expert in distributed systems and API design.",
    image: "CR",
  },
];

const milestones = [
  { year: "2023", event: "Founded in San Francisco" },
  { year: "2024", event: "Launched beta with 500 researchers" },
  { year: "2024", event: "Raised $12M Series A" },
  { year: "2025", event: "10,000+ active researchers" },
  { year: "2025", event: "Partnerships with 50+ universities" },
  { year: "2026", event: "100,000+ papers analyzed daily" },
];

export default function About() {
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
      <section className="py-20 px-6 border-b border-border-subtle">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-display font-medium text-text-primary mb-6">
            Accelerating the pace of research
          </h1>
          <p className="text-body-lg text-text-secondary max-w-2xl mx-auto">
            We're building AI tools that help researchers discover, synthesize, and publish faster—without sacrificing rigor.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-heading font-medium text-text-primary mb-6">Our Mission</h2>
              <p className="text-body text-text-secondary mb-4">
                Research is the engine of human progress. Yet researchers spend 80% of their time on tasks that don't require their unique expertise—searching literature, formatting citations, managing submissions.
              </p>
              <p className="text-body text-text-secondary mb-4">
                We're building ResearchOS to change that. Our AI agents handle the mechanical work so researchers can focus on what matters: asking better questions, designing better experiments, and pushing the boundaries of human knowledge.
              </p>
              <p className="text-body text-text-secondary">
                We believe the next great scientific breakthrough shouldn't be delayed by administrative overhead.
              </p>
            </div>
            <div className="bg-bg-surface border border-border-subtle rounded-2xl p-8">
              <h3 className="text-body font-medium text-text-primary mb-6">Our Impact</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-display font-medium text-accent">100K+</p>
                  <p className="text-body-sm text-text-muted">Active researchers</p>
                </div>
                <div>
                  <p className="text-display font-medium text-accent">2M+</p>
                  <p className="text-body-sm text-text-muted">Papers analyzed</p>
                </div>
                <div>
                  <p className="text-display font-medium text-accent">50K+</p>
                  <p className="text-body-sm text-text-muted">Reviews generated</p>
                </div>
                <div>
                  <p className="text-display font-medium text-accent">500+</p>
                  <p className="text-body-sm text-text-muted">Institutions</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 px-6 border-t border-border-subtle bg-bg-surface/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-heading font-medium text-text-primary mb-12 text-center">Our Values</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value) => (
              <div key={value.title} className="bg-bg-surface border border-border-subtle rounded-xl p-6">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4">
                  <value.icon className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-body font-medium text-text-primary mb-2">{value.title}</h3>
                <p className="text-body-sm text-text-secondary">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 px-6 border-t border-border-subtle">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-heading font-medium text-text-primary mb-4 text-center">Meet the Team</h2>
          <p className="text-body text-text-secondary text-center mb-12 max-w-2xl mx-auto">
            We're researchers, engineers, and builders united by a shared mission to accelerate scientific discovery.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {team.map((member) => (
              <div key={member.name} className="bg-bg-surface border border-border-subtle rounded-xl p-6 group hover:border-accent/50 transition-base">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-14 h-14 rounded-xl bg-accent/10 flex items-center justify-center text-body font-medium text-accent">
                    {member.image}
                  </div>
                  <div>
                    <h3 className="text-body font-medium text-text-primary">{member.name}</h3>
                    <p className="text-body-sm text-accent">{member.role}</p>
                  </div>
                </div>
                <p className="text-body-sm text-text-secondary mb-4">{member.bio}</p>
                <div className="flex items-center gap-3">
                  <a href="#" className="text-text-muted hover:text-accent transition-base">
                    <Linkedin className="w-4 h-4" />
                  </a>
                  <a href="#" className="text-text-muted hover:text-accent transition-base">
                    <Twitter className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20 px-6 border-t border-border-subtle bg-bg-surface/50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-heading font-medium text-text-primary mb-12 text-center">Our Journey</h2>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-border-default" />
            <div className="space-y-8">
              {milestones.map((milestone, idx) => (
                <div key={idx} className="flex items-start gap-6 relative">
                  <div className="w-8 h-8 rounded-full bg-accent/10 border-2 border-accent flex items-center justify-center relative z-10">
                    <div className="w-2 h-2 rounded-full bg-accent" />
                  </div>
                  <div className="pt-1">
                    <span className="text-micro text-accent font-medium">{milestone.year}</span>
                    <p className="text-body text-text-primary">{milestone.event}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 border-t border-border-subtle">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-heading font-medium text-text-primary mb-4">Join us</h2>
          <p className="text-body text-text-secondary mb-8 max-w-xl mx-auto">
            We're always looking for talented people who share our passion for accelerating research.
          </p>
          <div className="flex items-center justify-center gap-4">
            <a href="#" className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-bg-base rounded-md text-body font-medium hover:bg-accent/90 transition-base">
              View Open Positions
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link to="/contact" className="px-6 py-3 border border-border-default text-text-primary rounded-md text-body font-medium hover:bg-bg-overlay transition-base">
              Contact Us
            </Link>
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
