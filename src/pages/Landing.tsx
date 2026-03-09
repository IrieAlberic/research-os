import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import {
  ArrowRight, Search, GitMerge, FlaskConical, FileText, ClipboardList, Rocket,
  ChevronRight, Check, Plus, Minus, Menu, X
} from "lucide-react";
import AgentNetworkViz from "@/components/landing/AgentNetworkViz";
import LandingDemo from "@/components/landing/LandingDemo";
import SectionReveal from "@/components/landing/SectionReveal";
import { jsonLd } from "@/lib/jsonLd";

/* ─── Agent data ─── */
const agentDetails = [
  {
    num: "01", name: "Alberic", role: "Literature Discovery", icon: Search,
    desc: "Searches ArXiv, Semantic Scholar, PubMed, and CrossRef simultaneously. Ranks papers by semantic relevance to your research question, not just keywords. Surfaces key authors, citation networks, and emerging subtopics you wouldn't find manually.",
    tags: ["Literature discovery", "Citation analysis", "Author mapping"],
    capabilities: ["Queries 4 academic databases in parallel", "Semantic relevance ranking, not keyword matching", "Identifies citation networks & emerging subtopics"],
    mock: `RESEARCH TOPIC
Federated Learning for Medical Imaging

DISCOVERED                    1,247 papers
TOP RESULT                    relevance 97%
─────────────────────────────────────────
McMahan et al., 2017          ████████████  97%
Li et al., 2020               ███████████   91%
Rieke et al., 2020            ██████████    88%
Kaissis et al., 2021          █████████     84%
Yang et al., 2019             ████████      79%`,
  },
  {
    num: "02", name: "Irie", role: "Synthesis & Gap Analysis", icon: GitMerge,
    desc: "Reads your entire paper set and produces a structured literature review with thematic sections, identified research gaps ranked by impact and feasibility, and a recommended research angle no one has fully explored.",
    tags: ["Literature review", "Gap analysis", "Synthesis"],
    capabilities: ["Structured thematic literature review", "Research gaps ranked by impact & feasibility", "Recommended unexplored research angles"],
    mock: `LITERATURE REVIEW             Gap Analysis

3 RESEARCH GAPS IDENTIFIED
─────────────────────────────────────────
G1  Privacy-utility tradeoff             HIGH IMPACT
    No study has systematically
    quantified the accuracy cost...

G2  Cross-modal federated learning       MED IMPACT
    Existing work focuses on single...

RECOMMENDED ANGLE  ──────────────────────
Differential privacy in heterogeneous
multi-modal hospital federations`,
  },
  {
    num: "03", name: "Foster", role: "Methodology & Code", icon: FlaskConical,
    desc: "Recommends the optimal experimental design for your research question, generates a complete Python analysis pipeline, computes sample size requirements, and flags common methodological errors before you make them.",
    tags: ["Experimental design", "Statistical analysis", "Code generation"],
    capabilities: ["Optimal experimental design recommendation", "Complete Python analysis pipeline", "Sample size computation & error detection"],
    mock: `# Generated analysis pipeline
import torch
import torch.nn as nn
from opacus import PrivacyEngine

# Federated training with DP
privacy_engine = PrivacyEngine()
model, optimizer, data_loader = (
    privacy_engine.make_private(
        module=model,
        optimizer=optimizer,
        data_loader=train_loader,
        noise_multiplier=1.1,
        max_grad_norm=1.0,
    )
)`,
  },
  {
    num: "04", name: "Bi", role: "Academic Writing", icon: FileText,
    desc: "Drafts publication-ready sections in the exact register and format of your target journal. Understands the difference between NeurIPS and Nature Medicine. Generates suggested citations and flags structural weaknesses.",
    tags: ["Academic writing", "Journal formatting", "Section drafting"],
    capabilities: ["Journal-specific formatting & register", "Auto-generated citation suggestions", "Structural weakness detection"],
    mock: `INTRODUCTION                  IEEE TMI  •  847 words

The proliferation of medical imaging data across
distributed healthcare institutions presents both
an unprecedented opportunity and a fundamental
challenge for machine learning research. While
centralized training approaches have demonstrated
remarkable diagnostic accuracy [1], the sensitive
nature of patient data and increasingly stringent
privacy regulations — including HIPAA and GDPR —
render data centralization...

                              ██ Venue fit  91%`,
  },
  {
    num: "05", name: "Tra", role: "Submission Tracking", icon: ClipboardList,
    desc: "Manages your entire submission pipeline across journals and conferences. When reviewers respond, it drafts diplomatic, thorough responses that address every concern. Tracks deadlines and submission history.",
    tags: ["Submission management", "Reviewer responses", "Pipeline tracking"],
    capabilities: ["Multi-journal submission tracking", "Diplomatic reviewer response drafting", "Deadline management & history"],
    mock: `SUBMISSION PIPELINE

  ● Submitted        IEEE TMI        Mar 8, 2026
  ● Under Review     MICCAI 2026     Apr 15, 2026
  ◐ Revision Req.    ICLR Workshop   —

REVIEWER RESPONSE DRAFTED
─────────────────────────────────────────
"We thank Reviewer 2 for their thorough
assessment. Regarding the concern about
sample size justification, we have added..."`,
  },
  {
    num: "06", name: "Nova", role: "Publication Assembly", icon: Rocket,
    desc: "Assembles everything—papers from Alberic, gaps from Irie, methodology from Foster, sections from Bi, submission plan from Tra—into a complete, submission-ready publication package. Refines titles, abstracts, recommends journals, and estimates acceptance probability.",
    tags: ["Publication assembly", "Journal recommendation", "Submission readiness"],
    capabilities: ["Complete publication package assembly", "Journal fit analysis & recommendations", "Acceptance probability estimation"],
    mock: `PUBLICATION PACKAGE READY
─────────────────────────────────────────
✓  Refined title & abstract (247 words)
✓  Keywords validated (5 terms)
✓  Cover letter drafted (312 words)
✓  Consistency check passed

RECOMMENDED JOURNAL
IEEE Transactions on Medical Imaging
Impact Factor: 10.6  ·  Deadline: Apr 30

ACCEPTANCE PROBABILITY
████████████████████░░░░  72%

Strengthening suggestions:
1. Add quantitative results section`,
  },
];

const pipelineSteps = [
  { name: "Alberic", role: "Literature Discovery", icon: Search, stat: "10 papers ranked" },
  { name: "Irie", role: "Synthesis & Gap Analysis", icon: GitMerge, stat: "3 gaps found" },
  { name: "Foster", role: "Methodology & Code", icon: FlaskConical, stat: "Python pipeline" },
  { name: "Bi", role: "Academic Writing", icon: FileText, stat: "847 words" },
  { name: "Tra", role: "Submission Tracking", icon: ClipboardList, stat: "Submission tracked" },
  { name: "Nova", role: "Publication Assembly", icon: Rocket, stat: "Package ready" },
];

const individualPlans = [
  { name: "Free", price: "$0", period: "/month", tokens: "20,000", features: ["6 AI agents", "Unlimited projects", "PDF & DOCX export", "Community support"], cta: "Get started free", ghost: true },
  { name: "Starter", price: "$9", period: "/month", tokens: "100,000", features: ["Everything in Free", "Priority agent processing", "Usage analytics", "Email support"], cta: "Upgrade to Starter", ghost: false, recommended: true },
  { name: "Pro", price: "$29", period: "/month", tokens: "500,000", features: ["Everything in Starter", "API access", "Advanced usage reports", "Priority support"], cta: "Upgrade to Pro", ghost: true },
];

const orgPlans = [
  { name: "Academic", price: "$49", period: "/month", tokens: "50,000 / user", features: ["Up to 50 members", "Admin portal", "Member quota management", "Usage analytics per member"], cta: "Get Academic plan", ghost: true },
  { name: "Professional", price: "$149", period: "/month", tokens: "150,000 / user", features: ["Up to 200 members", "Everything in Academic", "Priority processing for all", "Dedicated onboarding"], cta: "Get Professional plan", ghost: false, recommended: true },
  { name: "Enterprise", price: "Custom", period: "", tokens: "Custom quotas", features: ["Unlimited members", "Custom integrations", "SLA guarantee", "Dedicated account manager"], cta: "Contact sales", ghost: true },
];

const testimonials = [
  { quote: "ResearchOS cut my literature review time from three weeks to an afternoon. Irie's gap analysis found an angle I hadn't considered — it ended up being the core contribution of my paper.", initials: "A.M.", name: "A.M.", role: "PhD Candidate, Computer Science", institution: "INSA Lyon" },
  { quote: "As a supervisor managing 12 students, the organization dashboard changed everything. I can see exactly where each student is in their research pipeline and who needs help.", initials: "K.B.", name: "Prof. K.B.", role: "Research Director", institution: "École Centrale Casablanca" },
  { quote: "Bi understands the difference between IEEE and ACM formatting. I stopped reformatting manually. It just works.", initials: "S.O.", name: "S.O.", role: "Postdoctoral Researcher", institution: "University of Cape Town" },
];

const faqItems = [
  { q: "Is the AI making up papers?", a: "No. Alberic queries real academic databases including ArXiv, Semantic Scholar, and PubMed. The papers returned are real, indexed publications with real DOIs and citation counts. The relevance analysis and summaries are AI-generated, but the underlying papers are verified sources." },
  { q: "How are tokens counted?", a: "Each character you send to an agent and each character it returns counts toward your token usage. One token is approximately 4 characters. A typical Alberic run uses 2,000–4,000 tokens. A full 6-agent pipeline typically uses 15,000–30,000 tokens." },
  { q: "Can I use ResearchOS without a coding background?", a: "Completely. ResearchOS requires no programming knowledge. You enter a research topic and a research question — the agents handle everything else. Foster generates Python code, but it's provided as a ready-to-run script, not something you write yourself." },
  { q: "How do organization accounts work?", a: "An organization admin creates an org, sets a daily token quota for members, and shares an 8-character join code with their students or colleagues. Members join using that code and immediately get access under the org's quota. Admins can adjust individual member quotas at any time." },
  { q: "Is my research data private?", a: "Yes. All your projects, papers, and agent outputs are private to your account and protected by row-level security. We do not use your research data to train AI models. Your data is stored securely with enterprise-grade PostgreSQL infrastructure." },
  { q: "Can I export my work?", a: "Yes. Every generated section can be exported as .docx or PDF. Your full paper draft (all sections assembled) can be exported as a single document. Your paper library can be exported as CSV." },
  { q: "What happens when I reach my daily quota?", a: "Agents stop running and you see a clear message explaining the situation. Your quota resets at midnight UTC every day. You can upgrade your plan at any time for immediate quota increase." },
];

const institutions = ["École Centrale Casablanca", "MIT CSAIL", "INSA Lyon", "University of Cape Town", "IIT Delhi"];

export default function Landing() {
  const { i18n, t } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pricingTab, setPricingTab] = useState<"individual" | "organization">("individual");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const plans = pricingTab === "individual" ? individualPlans : orgPlans;

  return (
    <div className="min-h-screen bg-bg-base" style={{ scrollBehavior: "smooth" }}>
      <Helmet>
        <title>ResearchOS — Agentic AI Research Platform for Academic Researchers</title>
        <meta name="description" content="6 autonomous AI agents that automate your entire academic research workflow — from literature discovery to publication-ready output. Free plan available." />
        <link rel="canonical" href="https://researchos.app/" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>
      {/* ─── NAV ─── */}
      <nav className={`fixed top-0 left-0 right-0 z-[100] h-14 flex items-center justify-between px-6 lg:px-12 transition-all duration-200 ${scrolled ? "bg-bg-base/90 backdrop-blur-xl border-b border-border-subtle" : "bg-transparent"}`}>
        <Link to="/" className="text-[15px] font-medium tracking-[-0.02em] text-text-primary">
          Research<span className="text-accent">OS</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          <a href="#agents" className="text-[14px] text-text-muted hover:text-text-primary transition-colors duration-150">{t("landing.nav.features")}</a>
          <a href="#pipeline" className="text-[14px] text-text-muted hover:text-text-primary transition-colors duration-150">{t("landing.nav.agents")}</a>
          <a href="#pricing" className="text-[14px] text-text-muted hover:text-text-primary transition-colors duration-150">{t("landing.nav.pricing")}</a>
          <a href="#faq" className="text-[14px] text-text-muted hover:text-text-primary transition-colors duration-150">{t("landing.nav.faq")}</a>
        </div>

        <div className="hidden md:flex items-center gap-4">
          {/* Language switcher */}
          <div className="flex items-center gap-1 border border-border-subtle rounded-md p-0.5">
            {(["en", "fr", "ar"] as const).map((lang) => {
              const label = lang.toUpperCase();
              const isActive = i18n.language?.startsWith(lang);
              return (
                <button
                  key={lang}
                  onClick={() => i18n.changeLanguage(lang)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${isActive ? "bg-bg-elevated text-text-primary" : "text-text-muted hover:text-text-secondary"}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <Link to="/login" className="text-[14px] text-text-secondary hover:text-text-primary transition-colors">Sign in</Link>
          <Link to="/login" className="inline-flex items-center gap-2 bg-accent text-text-inverse px-3.5 py-1.5 rounded-md text-[13px] font-medium hover:bg-accent-hover transition-colors">
            Start for free <ArrowRight size={14} />
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden text-text-primary" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[99] bg-bg-base pt-14 px-6 flex flex-col gap-6 md:hidden">
          <a href="#agents" onClick={() => setMobileMenuOpen(false)} className="text-[16px] text-text-primary py-3 border-b border-border-subtle">{t("landing.nav.features")}</a>
          <a href="#pipeline" onClick={() => setMobileMenuOpen(false)} className="text-[16px] text-text-primary py-3 border-b border-border-subtle">{t("landing.nav.agents")}</a>
          <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="text-[16px] text-text-primary py-3 border-b border-border-subtle">{t("landing.nav.pricing")}</a>
          <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="text-[16px] text-text-primary py-3 border-b border-border-subtle">{t("landing.nav.faq")}</a>
          <div className="mt-4 flex flex-col gap-3">
            <div className="flex items-center justify-center gap-1 border border-border-subtle rounded-md p-0.5 mb-2">
              {(["en", "fr", "ar"] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => { i18n.changeLanguage(lang); setMobileMenuOpen(false); }}
                  className={`flex-1 text-center py-1.5 rounded text-[12px] font-medium transition-colors ${i18n.language?.startsWith(lang) ? "bg-bg-elevated text-text-primary" : "text-text-muted"}`}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>
            <Link to="/login" className="text-center py-2.5 text-text-secondary border border-border-default rounded-md">Sign in</Link>
            <Link to="/login" className="text-center py-2.5 bg-accent text-text-inverse rounded-md font-medium">Start for free</Link>
          </div>
        </div>
      )}

      {/* ─── HERO ─── */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse 800px 600px at 50% 60%, hsla(240,60%,60%,0.03) 0%, transparent 70%)",
        }} />
        <div className="absolute inset-0 opacity-[0.08]" style={{
          backgroundImage: "radial-gradient(circle, hsl(var(--text-muted)) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }} />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-12 pt-20 pb-16">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-8 items-center">
            {/* Left */}
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-text-muted mb-6" style={{ animation: "fade-up 0.5s ease-out forwards" }}>
                {t("landing.hero.tagline")}
              </p>
              <h1 className="mb-6">
                <span className="block font-display text-[clamp(42px,6vw,68px)] leading-[1.05] tracking-[-0.03em] text-text-secondary italic" style={{ animation: "fade-up 0.6s ease-out forwards" }}>
                  {t("landing.hero.headline").split('.')[0]}.
                </span>
                <span className="block font-display text-[clamp(42px,6vw,68px)] leading-[1.05] tracking-[-0.03em] text-text-primary" style={{ animation: "fade-up 0.6s ease-out 200ms forwards", opacity: 0 }}>
                  {t("landing.hero.headline").split('.').slice(1).join('.')}
                </span>
              </h1>
              <p className="text-[17px] text-text-secondary leading-[1.65] max-w-[460px] mb-8" style={{ animation: "fade-up 0.6s ease-out 400ms forwards", opacity: 0 }}>
                {t("landing.hero.subheadline")}
              </p>
              <div className="flex flex-wrap items-center gap-3 mb-4" style={{ animation: "fade-up 0.6s ease-out 600ms forwards", opacity: 0 }}>
                <Link to="/login" className="inline-flex items-center gap-2 bg-accent text-text-inverse h-11 px-5 rounded-md text-[13px] font-medium hover:bg-accent-hover transition-colors">
                  {t("landing.hero.getStartedFree")} <ArrowRight size={14} />
                </Link>
                <a href="#demo" className="inline-flex items-center gap-2 text-[13px] text-text-muted hover:text-text-primary h-11 px-4 rounded-md border border-border-subtle hover:border-border-default transition-all duration-150">
                  {t("landing.howItWorks.tryDemo")}
                </a>
              </div>
              <p className="text-[12px] text-text-muted" style={{ animation: "fade-up 0.6s ease-out 700ms forwards", opacity: 0 }}>
                {t("landing.hero.noCard")}
              </p>
            </div>

            {/* Right — Agent Visualization */}
            <div className="hidden lg:flex items-center justify-center" style={{ animation: "fade-up 0.8s ease-out 400ms forwards", opacity: 0 }}>
              <AgentNetworkViz />
            </div>
          </div>
        </div>
      </section>

      {/* ─── SOCIAL PROOF BAR ─── */}
      <div className="border-t border-b border-border-subtle bg-bg-surface">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 h-16 flex items-center justify-between overflow-hidden">
          <span className="text-[13px] text-text-muted whitespace-nowrap shrink-0 mr-6">Trusted by researchers at</span>
          <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
            {institutions.map((inst, i) => (
              <span key={i} className="flex items-center gap-4 whitespace-nowrap">
                {i > 0 && <span className="w-px h-4 bg-border-subtle shrink-0" />}
                <span className="text-[13px] font-medium text-text-secondary">{inst}</span>
              </span>
            ))}
            <span className="flex items-center gap-4 whitespace-nowrap">
              <span className="w-px h-4 bg-border-subtle shrink-0" />
              <span className="text-[11px] text-text-muted bg-bg-overlay border border-border-subtle rounded px-2 py-0.5">50+ institutions</span>
            </span>
          </div>
        </div>
      </div>

      {/* ─── PROBLEM STATEMENT ─── */}
      <section className="py-30 px-6">
        <SectionReveal className="max-w-[800px] mx-auto text-center">
          <blockquote className="font-display text-[clamp(24px,4vw,32px)] text-text-secondary italic leading-[1.4] mb-4">
            "A PhD researcher spends an average of 52% of their time on administrative research tasks — not on the science itself."
          </blockquote>
          <p className="text-[13px] text-text-muted mb-8">— Nature, Research workflow survey, 2023</p>
          <p className="text-[17px] text-text-secondary leading-[1.7] max-w-[600px] mx-auto">
            Literature reviews that take weeks. Methodology decisions made in isolation. Paper sections rewritten a dozen times for different journals. Reviewer responses that require diplomatic expertise. ResearchOS was built to eliminate all of it.
          </p>
        </SectionReveal>
      </section>

      {/* ─── THE SIX AGENTS ─── */}
      <section id="agents" className="py-30 px-6">
        <div className="max-w-6xl mx-auto">
          <SectionReveal className="mb-16 max-w-[640px]">
            <p className="text-[11px] uppercase tracking-[0.12em] text-text-muted mb-3">THE AGENTS</p>
            <h2 className="font-display text-[clamp(32px,4vw,40px)] text-text-primary leading-[1.15] tracking-[-0.02em] mb-3">{t("landing.features.title")}</h2>
            <p className="text-[16px] text-text-secondary">Six specialized agents. Each is an expert. Together, they cover the entire research lifecycle—from first query to final submission.</p>
          </SectionReveal>

          <div className="space-y-24">
            {agentDetails.map((agent, i) => (
              <SectionReveal key={agent.num} className={`grid md:grid-cols-2 gap-12 items-center ${i % 2 === 1 ? "md:direction-rtl" : ""}`}>
                {/* Info */}
                <div className={`${i % 2 === 1 ? "md:order-2" : ""}`} style={{ direction: "ltr" }}>
                  <span className="block font-display text-[64px] leading-none text-text-muted/30">{agent.num}</span>
                  <h3 className="text-[28px] font-medium text-text-primary mt-2 mb-1">{agent.name}</h3>
                  <p className="text-[13px] text-text-muted mb-3">{agent.role}</p>
                  <p className="text-[15px] text-text-secondary leading-[1.7] max-w-[380px] mb-5">{agent.desc}</p>
                  <div className="space-y-2 mb-5">
                    {agent.capabilities.map((cap, j) => (
                      <div key={j} className="flex items-start gap-3">
                        <div className="w-[2px] h-4 bg-accent shrink-0 mt-0.5 rounded-full" />
                        <span className="text-[13px] text-text-secondary">{cap}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {agent.tags.map((tag) => (
                      <span key={tag} className="text-[10px] text-text-muted bg-bg-overlay border border-border-subtle rounded px-2 py-0.5">{tag}</span>
                    ))}
                  </div>
                </div>

                {/* Mock card */}
                <div className={`${i % 2 === 1 ? "md:order-1" : ""}`} style={{ direction: "ltr" }}>
                  <div className="bg-bg-elevated border border-border-default rounded-lg p-6 overflow-hidden">
                    <pre className="text-[12px] font-mono text-text-secondary leading-relaxed whitespace-pre overflow-x-auto no-scrollbar">{agent.mock}</pre>
                  </div>
                </div>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PIPELINE ─── */}
      <section id="pipeline" className="py-30 px-6 bg-bg-surface">
        <div className="max-w-5xl mx-auto">
          <SectionReveal className="text-center mb-16">
            <p className="text-[11px] uppercase tracking-[0.12em] text-text-muted mb-3">THE PIPELINE</p>
            <h2 className="font-display text-[clamp(32px,4vw,40px)] text-text-primary leading-[1.15] tracking-[-0.02em] mb-3">One click. Six agents. Complete output.</h2>
            <p className="text-[16px] text-text-secondary max-w-[480px] mx-auto">Run the full pipeline automatically, or take control at any step. Nova assembles everything into a final submission-ready package.</p>
          </SectionReveal>

          {/* Pipeline flow */}
          <SectionReveal className="mb-16">
            <div className="flex items-center justify-center gap-2 md:gap-4 overflow-x-auto pb-4 no-scrollbar">
              {pipelineSteps.map((step, i) => {
                const Icon = step.icon;
                return (
                  <div key={step.name} className="flex items-center gap-2 md:gap-4 shrink-0" style={{ animation: `fade-up 0.4s ease-out ${i * 100}ms forwards`, opacity: 0 }}>
                    <div className="w-[100px] md:w-[120px] h-[140px] md:h-[160px] bg-bg-elevated border border-border-default rounded-lg flex flex-col items-center justify-center gap-2 p-3">
                      <span className="text-[11px] text-text-muted">{String(i + 1).padStart(2, "0")}</span>
                      <Icon size={24} className="text-text-muted" />
                      <span className="text-[13px] font-medium text-text-primary text-center">{step.name}</span>
                      <span className="text-[10px] text-text-muted text-center leading-tight">{step.role}</span>
                      <span className="text-[11px] text-text-muted text-center">{step.stat}</span>
                    </div>
                    {i < pipelineSteps.length - 1 && <ChevronRight size={20} className="text-text-muted shrink-0" />}
                  </div>
                );
              })}
            </div>
          </SectionReveal>

          {/* Two columns */}
          <div className="grid md:grid-cols-2 gap-12">
            <SectionReveal>
              <h3 className="text-[20px] font-medium text-text-primary mb-3">Fully automated</h3>
              <p className="text-[15px] text-text-secondary leading-[1.7]">Click "Run Full Pipeline" and walk away. Each agent automatically passes its output to the next. Alberic's papers feed Irie. Irie's gaps inform Foster. Bi's sections flow to Nova. The entire workflow completes without intervention.</p>
            </SectionReveal>
            <SectionReveal delay={80}>
              <h3 className="text-[20px] font-medium text-text-primary mb-3">Human in the loop</h3>
              <p className="text-[15px] text-text-secondary leading-[1.7]">A 2-second intercept window appears between each agent transition. Review results before the next agent starts. Override auto-populated inputs at any step. Full control when you want it, full automation when you don't.</p>
            </SectionReveal>
          </div>
        </div>
      </section>

      {/* ─── DEMO ─── */}
      <section id="demo" className="py-30 px-6">
        <div className="max-w-5xl mx-auto">
          <SectionReveal className="text-center mb-12">
            <p className="text-[11px] uppercase tracking-[0.12em] text-text-muted mb-3">LIVE DEMO</p>
            <h2 className="font-display text-[clamp(32px,4vw,40px)] text-text-primary leading-[1.15] tracking-[-0.02em] mb-3">Watch Alberic find papers in real time.</h2>
            <p className="text-[16px] text-text-secondary max-w-[480px] mx-auto">Enter any research topic and see Alberic discover relevant papers.</p>
          </SectionReveal>
          <SectionReveal>
            <LandingDemo />
          </SectionReveal>
        </div>
      </section>

      {/* ─── USAGE & QUOTA EXPLAINER ─── */}
      <section className="py-20 px-6 bg-bg-surface">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <SectionReveal>
              <p className="text-[10px] uppercase tracking-[0.12em] text-text-muted mb-4">INDIVIDUAL</p>
              <div className="space-y-2 mb-6">
                <div className="text-[14px] text-text-primary">Free — 20K tokens/day</div>
                <div className="text-[14px] text-text-secondary">Starter — 100K tokens/day · $9/mo</div>
                <div className="text-[14px] text-text-secondary">Pro — 500K tokens/day · $29/mo</div>
              </div>
              <Link to="/login" className="inline-flex items-center gap-2 text-[13px] text-accent hover:text-accent-hover transition-colors">
                Get started free <ArrowRight size={14} />
              </Link>
            </SectionReveal>
            <SectionReveal delay={80}>
              <p className="text-[10px] uppercase tracking-[0.12em] text-text-muted mb-4">INSTITUTIONAL</p>
              <p className="text-[14px] text-text-secondary leading-[1.7] mb-6">Join your university's ResearchOS organization. Your admin sets your daily quota — no payment required from you.</p>
              <Link to="/login" className="inline-flex items-center gap-2 text-[13px] text-accent hover:text-accent-hover transition-colors">
                Enter organization code <ArrowRight size={14} />
              </Link>
            </SectionReveal>
            <SectionReveal delay={160}>
              <p className="text-[10px] uppercase tracking-[0.12em] text-text-muted mb-4">ORGANIZATION</p>
              <p className="text-[14px] text-text-secondary leading-[1.7] mb-6">Deploy ResearchOS for your entire institution. Set quotas per student, monitor usage across your cohort, and manage billing in one place.</p>
              <a href="mailto:contact@researchos.dev" className="inline-flex items-center gap-2 text-[13px] text-accent hover:text-accent-hover transition-colors">
                Contact us <ArrowRight size={14} />
              </a>
            </SectionReveal>
          </div>
        </div>
      </section>

      {/* ─── PRICING ─── */}
      <section id="pricing" className="py-30 px-6">
        <div className="max-w-5xl mx-auto">
          <SectionReveal className="text-center mb-10">
            <p className="text-[11px] uppercase tracking-[0.12em] text-text-muted mb-3">PRICING</p>
            <h2 className="font-display text-[clamp(32px,4vw,40px)] text-text-primary leading-[1.15] tracking-[-0.02em] mb-3">{t("landing.pricing.title")}</h2>
            <p className="text-[16px] text-text-secondary max-w-[520px] mx-auto mb-8">All plans include all six agents, unlimited projects, and full pipeline automation.</p>

            {/* Toggle */}
            <div className="inline-flex bg-bg-overlay border border-border-subtle rounded-md p-0.5">
              <button
                onClick={() => setPricingTab("individual")}
                className={`px-4 py-1.5 rounded text-[13px] font-medium transition-colors ${pricingTab === "individual" ? "bg-bg-elevated text-text-primary" : "text-text-muted hover:text-text-secondary"}`}
              >{t("landing.pricing.individual")}</button>
              <button
                onClick={() => setPricingTab("organization")}
                className={`px-4 py-1.5 rounded text-[13px] font-medium transition-colors ${pricingTab === "organization" ? "bg-bg-elevated text-text-primary" : "text-text-muted hover:text-text-secondary"}`}
              >{t("landing.pricing.organization")}</button>
            </div>
          </SectionReveal>

          {/* Cards */}
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan, i) => (
              <SectionReveal key={plan.name} delay={i * 80}>
                <div className={`relative bg-bg-elevated border rounded-lg p-7 h-full flex flex-col ${plan.recommended ? "border-accent" : "border-border-default"}`}>
                  {plan.recommended && (
                    <span className="text-[11px] text-accent font-medium mb-3">Most popular</span>
                  )}
                  <h3 className="text-[20px] font-medium text-text-primary">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mt-2 mb-1">
                    <span className="text-[36px] font-display text-text-primary">{plan.price}</span>
                    {plan.period && <span className="text-[14px] text-text-muted">{plan.period}</span>}
                  </div>
                  <p className="text-[13px] text-text-secondary mb-6">{plan.tokens} tokens / day</p>
                  <div className="space-y-3 flex-1 mb-6">
                    {plan.features.map((f) => (
                      <div key={f} className="flex items-center gap-2">
                        <Check size={14} className="text-success shrink-0" />
                        <span className="text-[13px] text-text-secondary">{f}</span>
                      </div>
                    ))}
                  </div>
                  <Link
                    to="/login"
                    className={`text-center py-2.5 rounded-md text-[13px] font-medium transition-colors ${
                      plan.ghost
                        ? "border border-border-default text-text-secondary hover:text-text-primary hover:border-border-strong"
                        : "bg-accent text-text-inverse hover:bg-accent-hover"
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              </SectionReveal>
            ))}
          </div>
          <p className="text-[13px] text-text-muted text-center mt-8">All plans billed monthly. Cancel anytime. Stripe-secured payments.</p>
        </div>
      </section>

      {/* ─── TESTIMONIALS ─── */}
      <section className="py-30 px-6 bg-bg-surface">
        <div className="max-w-5xl mx-auto">
          <SectionReveal className="mb-12">
            <p className="text-[11px] uppercase tracking-[0.12em] text-text-muted mb-3">WHAT RESEARCHERS SAY</p>
            <h2 className="font-display text-[clamp(32px,4vw,40px)] text-text-primary leading-[1.15] tracking-[-0.02em]">Built with researchers, for researchers.</h2>
          </SectionReveal>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <SectionReveal key={i} delay={i * 100}>
                <div className="bg-bg-elevated border border-border-subtle rounded-lg p-6 h-full flex flex-col">
                  <p className="text-[15px] text-text-secondary leading-[1.7] italic flex-1 mb-6">"{t.quote}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-bg-overlay text-text-primary text-[12px] font-medium flex items-center justify-center rounded">{t.initials}</div>
                    <div>
                      <p className="text-[13px] font-medium text-text-primary">{t.name}</p>
                      <p className="text-[12px] text-text-muted">{t.role}, {t.institution}</p>
                    </div>
                  </div>
                </div>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section id="faq" className="py-30 px-6">
        <div className="max-w-[680px] mx-auto">
          <SectionReveal className="text-center mb-12">
            <p className="text-[11px] uppercase tracking-[0.12em] text-text-muted mb-3">FAQ</p>
            <h2 className="font-display text-[clamp(32px,4vw,40px)] text-text-primary leading-[1.15] tracking-[-0.02em]">{t("landing.faq.title")}</h2>
          </SectionReveal>

          <div>
            {faqItems.map((item, i) => (
              <SectionReveal key={i} delay={i * 40}>
                <div className="border-b border-border-subtle">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between py-5 text-left"
                  >
                    <span className="text-[15px] font-medium text-text-primary pr-4">{item.q}</span>
                    {openFaq === i ? <Minus size={16} className="text-text-muted shrink-0" /> : <Plus size={16} className="text-text-muted shrink-0" />}
                  </button>
                  <div
                    className="overflow-hidden transition-all duration-200"
                    style={{ maxHeight: openFaq === i ? "300px" : "0" }}
                  >
                    <p className="text-[14px] text-text-secondary leading-[1.7] pb-5">{item.a}</p>
                  </div>
                </div>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FINAL CTA ─── */}
      <section className="py-30 px-6 relative">
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 600px 400px at 50% 50%, hsla(240,60%,60%,0.03) 0%, transparent 70%)" }} />
        <SectionReveal className="relative z-10 max-w-[600px] mx-auto text-center">
          <h2 className="font-display text-[clamp(36px,5vw,48px)] text-text-primary leading-[1.1] tracking-[-0.02em] mb-4">Start your research pipeline today.</h2>
          <p className="text-[16px] text-text-secondary mb-8">Free plan. No credit card required. All six agents available from day one.</p>
          <div className="flex items-center justify-center gap-3 mb-6">
            <Link to="/login" className="inline-flex items-center gap-2 bg-accent text-text-inverse h-12 px-7 rounded-md text-[13px] font-medium hover:bg-accent-hover transition-colors">
              Create free account <ArrowRight size={14} />
            </Link>
            <Link to="/login" className="inline-flex items-center h-12 px-5 text-[13px] text-text-muted border border-border-subtle rounded-md hover:text-text-primary hover:border-border-default transition-all duration-150">Sign in</Link>
          </div>
          <p className="text-[12px] text-text-muted">
            {t("landing.hero.noCard")}
          </p>
        </SectionReveal>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="border-t border-border-subtle py-12 px-6 bg-bg-base">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            <div className="col-span-2 md:col-span-1">
              <span className="text-[15px] font-medium text-text-primary">Research<span className="text-accent">OS</span></span>
              <p className="text-[13px] text-text-muted mt-2 leading-relaxed">Research at the speed of thought.</p>
              <p className="text-[12px] text-text-muted mt-4">&copy; {new Date().getFullYear()} ResearchOS</p>
            </div>
            <div>
              <p className="text-[12px] text-text-muted uppercase tracking-[0.08em] mb-3">Product</p>
              <div className="space-y-2">
                {["Features", "Agents", "Pricing", "Demo", "Changelog"].map((l) => (
                  <a key={l} href={`#${l.toLowerCase()}`} className="block text-[13px] text-text-muted hover:text-text-secondary transition-colors">{l}</a>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[12px] text-text-muted uppercase tracking-[0.08em] mb-3">Resources</p>
              <div className="space-y-2">
                <Link to="/docs" className="block text-[13px] text-text-muted hover:text-text-secondary transition-colors">Documentation</Link>
                <Link to="/api/docs" className="block text-[13px] text-text-muted hover:text-text-secondary transition-colors">API Reference</Link>
                <Link to="/guide" className="block text-[13px] text-text-muted hover:text-text-secondary transition-colors">Usage Guide</Link>
                <Link to="/status" className="block text-[13px] text-text-muted hover:text-text-secondary transition-colors">Status</Link>
              </div>
            </div>
            <div>
              <p className="text-[12px] text-text-muted uppercase tracking-[0.08em] mb-3">Company</p>
              <div className="space-y-2">
                <Link to="/about" className="block text-[13px] text-text-muted hover:text-text-secondary transition-colors">About</Link>
                <Link to="/privacy" className="block text-[13px] text-text-muted hover:text-text-secondary transition-colors">Privacy Policy</Link>
                <Link to="/terms" className="block text-[13px] text-text-muted hover:text-text-secondary transition-colors">Terms of Service</Link>
                <Link to="/contact" className="block text-[13px] text-text-muted hover:text-text-secondary transition-colors">Contact</Link>
              </div>
            </div>
          </div>
          <div className="border-t border-border-subtle pt-6">
            <p className="text-[12px] text-text-muted">&copy; {new Date().getFullYear()} ResearchOS. {t("landing.footer.allRights")}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
