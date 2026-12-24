# Research Canvas

ResearchOS — Lovable Build Prompt (v2 — Premium)

Paste everything below this line directly into Lovable.

PROMPT

Build a world-class, production-grade AI research platform called ResearchOS — the agentic intelligence platform for university researchers and engineering school students. This is a fully functional multi-agent research assistant that automates the entire academic research lifecycle.

CRITICAL DESIGN RULES — READ FIRST

This platform must look and feel like a $200/month enterprise SaaS product. Think: Linear, Vercel Dashboard, Perplexity Pro, Notion AI.

Zero emojis anywhere in the UI. Not in buttons, not in headings, not in cards, not in labels. None. Use Lucide React icons exclusively for all visual indicators.

No AI-detectable patterns: no gradient purple backgrounds, no "sparkle" icons next to AI features, no rounded pill buttons everywhere, no pastel cards, no generic "Hello [Name]!" banners.

Typography does the heavy lifting. Size contrast, weight contrast, and letter-spacing create hierarchy — not colors and decorations.

Whitespace is a design element. Generous padding, breathing room between sections, tight internal component spacing.

Every interaction has a micro-animation — but subtle. 150-200ms, ease-out. Nothing bouncy or playful.

Icons are monochrome by default, accent-colored only on active/hover states.

The interface must feel like it was designed by a senior product designer at a top-tier tech company, not generated.

DESIGN SYSTEM

Color Palette (CSS variables)

--bg-base: #080810;
--bg-surface: #0F0F1A;
--bg-elevated: #14141F;
--bg-overlay: #1A1A28;
--border-subtle: #1E1E2E;
--border-default: #252535;
--border-strong: #3A3A50;
--accent: #5B5BD6;
--accent-hover: #6E6EE0;
--accent-muted: #5B5BD620;
--teal: #00B4A0;
--teal-muted: #00B4A015;
--text-primary: #EDEDF0;
--text-secondary: #9898B0;
--text-muted: #55556A;
--text-inverse: #080810;
--success: #22C55E;
--warning: #F59E0B;
--danger: #EF4444;
--danger-muted: #EF444415;


Typography

Display / Hero: "Instrument Serif" (Google Fonts) — editorial, authoritative, unexpected for a tech product. Use for hero headline only.

UI / Everything else: "Geist" (Google Fonts) — clean, technical, premium. Used for all labels, body, buttons, nav.

Monospace / Code: "Geist Mono" (Google Fonts)

Scale: 11px (label/micro) → 13px (body sm) → 15px (body) → 18px (body lg) → 24px (h3) → 32px (h2) → 48px (h1) → 72px (display)

Letter-spacing: -0.03em on headings above 24px. 0.06em on all-caps labels.

Never: Inter, Roboto, Arial, Poppins, Nunito, or any "friendly" sans-serif.

Component Language

Cards: bg-elevated, 1px border-subtle, border-radius 8px. No shadows on dark theme — use border instead.

Buttons Primary: bg-accent, text-inverse, 6px radius, 14px Geist Medium, px-16 py-8. Hover: bg-accent-hover, no scale transform.

Buttons Secondary: transparent bg, border-default, text-secondary. Hover: bg-overlay, text-primary.

Buttons Ghost: no border, text-muted. Hover: text-primary, bg-overlay.

Inputs: bg-surface, border-default, 6px radius, 14px. Focus: border-accent, no outer glow/ring.

Badges: small, 4px radius, uppercase 10px tracked. Use sparingly — only for status and scores.

Dividers: 1px border-subtle. Use horizontal rules between major sections.

Tables: no external border, alternating bg-surface/transparent rows, sticky header with bg-base.

Spacing System (4px base)

4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128px

Motion

--transition-fast: 120ms ease-out;
--transition-base: 180ms ease-out;
--transition-slow: 280ms ease-out;


All hover states use transition-base. Page content uses staggered fade+translate(0, 8px) on load. No spring, no bounce, no elastic.

APPLICATION ARCHITECTURE

Tech Stack

Frontend: React + Tailwind CSS (extended with the custom design tokens above)

Icons: Lucide React exclusively — no emojis, no other icon libraries

AI: Anthropic Claude API (claude-sonnet-4-20250514) via client-side fetch

Database + Auth: Supabase (PostgreSQL + Row Level Security)

Deployment: Lovable native

Routes

/ — Marketing landing page

/login — Auth page

/dashboard — Main workspace

/project/:id — Project workspace (tabbed)

/library — Knowledge base

/agents — Agents overview

/settings — Account & API config

PAGE: LANDING (/)

Layout

Full-viewport sections, dark background, editorial feel. No hero image — typography and geometry carry the design.

Navigation Bar

Fixed top. Left: ResearchOS wordmark (Geist, 16px, text-primary, letter-spacing -0.02em). Right: [Documentation] [Sign in] [Get Started →] — the last button is the only filled button in the nav.

Hero Section

Centered layout, max-width 720px, generous vertical padding (160px top).

Eyebrow label: "AGENTIC RESEARCH PLATFORM" — 11px Geist, letter-spacing 0.1em, text-muted, all caps. No icon next to it.

Main headline (two lines): "Research at the" (text-secondary) / "speed of thought." (text-primary) — 72px Instrument Serif, line-height 1.1.

Subheadline: "Five autonomous agents that handle your entire academic workflow — from literature discovery to journal submission." — 18px Geist, text-secondary, max-width 540px, centered.

CTA row: [Start for free] (primary button) + [View documentation] (ghost button). 24px gap.

Social proof below CTA: a single line of text — "Trusted by researchers at École Centrale, INSA, and 40+ institutions." text-muted, 13px.

Subtle horizontal rule below social proof.

Agents Feature Section

Section heading: "Your research team." left-aligned, 32px Geist Medium. Section subheading: "Five specialized agents, each an expert in their domain. They work autonomously and in sequence." text-secondary, 15px.

Five agents listed as a vertical stack of rows (not a grid of cards) — each row is:

Left: Agent name (15px Geist Medium, text-primary) + domain tag (badge, bg-overlay, text-muted, border-subtle)

Center: One-sentence description (text-secondary, 14px)

Right: Lucide icon (20px, text-muted)

Bottom: 1px border-subtle separator

Agent names and descriptions (no emojis, no decorative icons in names):

Scout — "Discovers and ranks relevant papers across ArXiv, Semantic Scholar, PubMed, and CrossRef."

Synthesizer — "Reads your paper set and generates a structured literature review with identified research gaps."

MethodCoach — "Recommends experimental design, validates statistical approaches, and generates analysis code."

Writer — "Drafts publication-quality sections formatted to your target journal's style and guidelines."

Tracker — "Manages submission pipelines, deadlines, and generates responses to peer reviewers."

How It Works Section

Three numbered steps, horizontal layout on desktop, stacked on mobile:

Step number: large (64px), Instrument Serif, text-muted — creates an editorial, non-generic feel

Step title: 20px Geist Medium, text-primary

Step description: 14px, text-secondary

Steps: (1) Create a project and define your research question. (2) Agents run autonomously, each handing results to the next. (3) Export your review, paper draft, and submission materials.

Footer

Minimal. Two columns: left — ResearchOS wordmark + tagline ("Research at the speed of thought.") + copyright. Right — links (Documentation, GitHub, Privacy). Single horizontal rule above. No background color change.

PAGE: AUTH (/login)

Split layout: left panel (40%) with dark bg-elevated, ResearchOS branding, and a short testimonial quote from a fictional researcher. Right panel (60%) with the auth form.

Form: email + password inputs, [Sign in] primary button, [Continue with Google] secondary button, divider with "or", link to signup. Clean, no decoration.

PAGE: DASHBOARD (/dashboard)

Shell Layout

Left sidebar (220px, fixed): ResearchOS mark at top (16px). Navigation links using Lucide icons + labels — LayoutDashboard (Dashboard), FolderOpen (Projects), BookOpen (Library), Bot (Agents), Settings. Active state: text-primary + accent left border (2px). Inactive: text-muted. Bottom of sidebar: user avatar (initials in a small square) + name + [Log out].

Top bar (48px): Current page title (left) + [New Project] button (right, primary).

Main content: scrollable, 40px padding.

Dashboard Content

Section: Projects (shown first, no welcome banner) Section header row: "Active projects" (18px Geist Medium) + count badge + [View all] ghost link right-aligned.

Projects in a clean table (not cards): Columns: Name | Domain | Status | Last updated | Agents | Actions

Name: 14px Medium, text-primary, clickable

Domain: text badge (bg-overlay, border-subtle)

Status: colored badge (Active=teal, Paused=warning, Complete=success)

Last updated: relative time, text-muted

Agents: small row of Lucide icons representing which agents have run

Actions: [Open] ghost button

Section: Recent Agent Activity Section header: "Agent activity" (18px Medium). Activity shown as a clean log — each row:

Left: Lucide icon (agent-specific, 16px) + agent name (13px Medium) in text-muted

Center: Action description (14px, text-secondary) — e.g., "Completed literature review for Neural Architecture Search"

Right: relative timestamp (12px, text-muted) No cards, no background colors — just rows with border-subtle separators.

Section: Quick Stats Four stat boxes in a row (bg-elevated, border-subtle, 16px padding):

Total papers indexed

Literature reviews generated

Paper sections drafted

Active submissions Each: value (28px Geist Medium, text-primary) + label (12px, text-muted, uppercase, tracked). No icons, no trend arrows — just clean numbers.

PAGE: PROJECT WORKSPACE (/project/:id)

Header

Project name (editable inline on click) — 24px Geist Medium. Domain tag badge. Status badge. Right side: [Export] ghost button + [Share] ghost button.

Tab Navigation

Horizontal tab bar with underline indicator: Overview — Scout — Synthesizer — MethodCoach — Writer — Tracker 14px, text-muted inactive, text-primary active with 2px accent underline.

TAB: OVERVIEW

Two-column layout:

Left column (60%):

"Research question" section: label above, editable text area below (styled as plain text, not a form input — click to edit).

"Project notes" — same treatment.

Progress section: list of agent stages with completion indicators. Each row: agent name + status (Not started / Running / Complete) + timestamp if complete. Use Lucide CheckCircle2, Clock, Circle icons — no emojis.

Right column (40%):

Metrics panel (bg-elevated, bordered): 4 metrics stacked — Papers indexed, Gaps found, Sections written, Days active.

Knowledge graph panel: a node-link graph (use vis.js or a simple SVG-based D3 layout) showing papers as nodes, connected by shared topics. Nodes sized by citation count. Monochrome with accent highlights on hover.

TAB: SCOUT

Input panel (top):

Label: "Research topic" (12px, text-muted, uppercase, tracked)

Input: large, clean text input, placeholder "e.g. Transformer architectures for low-resource NLP"

Second row: Source checkboxes inline (ArXiv, Semantic Scholar, PubMed, CrossRef) + date range inputs

Third row: Minimum citations filter (number input) + [Run Scout] primary button (right-aligned)

On click — Anthropic API:

const runScout = async (topic, sources, dateRange, minCitations) => {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4000,
      system: `You are Scout, a specialized academic literature discovery agent.
Return ONLY a valid JSON object — no markdown, no explanation, no code fences.
Schema:
{
  "search_summary": "2-sentence summary of the landscape found",
  "total_estimated": 1240,
  "key_authors": ["Author Name (Institution)", ...],
  "trending_subtopics": ["subtopic 1", ...],
  "papers": [
    {
      "id": "p1",
      "title": "Full paper title",
      "authors": ["Last, F.", ...],
      "year": 2024,
      "venue": "NeurIPS 2024",
      "citations": 312,
      "abstract": "2-3 sentence summary of the paper's contribution.",
      "relevance_score": 94,
      "relevance_reason": "Direct methodological overlap with the query topic.",
      "key_contributions": ["Contribution 1", "Contribution 2"],
      "url": "https://arxiv.org/abs/2401.00001",
      "tags": ["transformers", "low-resource NLP"]
    }
  ],
  "recommended_next": "Suggested follow-up search direction"
}`,
      messages: [{
        role: "user",
        content: `Topic: ${topic}\nSources: ${sources.join(', ')}\nDate range: ${dateRange}\nMin citations: ${minCitations}\n\nReturn the 10 most important papers. Be academically accurate and realistic.`
      }]
    })
  });
  const data = await response.json();
  return JSON.parse(data.content[0].text);
};


Loading state: Agent status bar slides in below the button showing sequential steps: "Querying databases..." → "Ranking by relevance..." → "Extracting metadata..." — text only, with a thin animated progress line (not a spinner).

Results:

Summary bar (bg-elevated, bordered, full-width): "Scout identified 1,240 papers. Top 10 shown by relevance." with [Export CSV] ghost button right-aligned.

Papers in a clean table: Columns: Title | Authors | Year | Venue | Citations | Relevance | Tags | Actions

Title: 14px Medium, clickable, expands inline to show abstract

Relevance: numeric score (0-100) rendered as a small horizontal bar fill + number

Tags: small text badges

Actions: [Save] [Send to Synthesizer] — text links, no buttons

Below table: two panels side by side:

"Key authors" — ranked list: rank number + name + institution + paper count

"Emerging subtopics" — plain list with relevance bars

TAB: SYNTHESIZER

Input panel:

Multi-select: "Select papers from Scout" (shows saved paper titles as checkboxes)

Segmented control: "Synthesis mode" — Literature Review / Gap Analysis / Methodology Comparison / Chronological

[Run Synthesizer] primary button

On click — Anthropic API:

const runSynthesizer = async (papers, mode) => {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4000,
      system: `You are Synthesizer, an expert academic synthesis agent.
Return ONLY valid JSON, no markdown, no explanation.
Schema:
{
  "literature_review": "Full structured literature review (900-1200 words). Professional academic prose. Organized into thematic subsections with clear transitions. Cite papers as [Author, Year].",
  "research_gaps": [
    {
      "id": "G1",
      "title": "Gap title",
      "description": "Detailed description (3-4 sentences).",
      "research_opportunity": "What a study addressing this gap would look like.",
      "impact": "High",
      "feasibility": "Medium"
    }
  ],
  "key_themes": ["Theme 1", "Theme 2"],
  "consensus": ["Point the field agrees on"],
  "open_debates": ["Area of active disagreement"],
  "methodology_evolution": "How methods in this field have developed over time (2-3 sentences).",
  "recommended_angle": "The single most promising and underexplored research direction based on the gaps identified."
}`,
      messages: [{
        role: "user",
        content: `Papers: ${JSON.stringify(papers)}\nMode: ${mode}`
      }]
    })
  });
  const data = await response.json();
  return JSON.parse(data.content[0].text);
};


Results:

Left panel (60%): Literature review rendered as formatted academic prose. Clean reading experience — Geist 15px, 1.7 line-height, text-primary, max-width 680px. Section headers in 13px uppercase tracked text-muted. [Copy] and [Send to Writer] buttons pinned at top-right of panel.

Right panel (40%):

"Recommended angle" — highlighted block (left border accent, bg-teal-muted, no emoji, just label + text)

"Research gaps" — vertical list of cards (bg-elevated, bordered): gap title (14px Medium) + impact/feasibility badges + description (13px, text-secondary, 2 lines visible, expand on click)

"Open debates" and "Consensus" — two short lists

TAB: METHODCOACH

Input panel:

Text area: "Research question and hypothesis" (large, 4-row minimum)

Two dropdowns side by side: Research type (Quantitative / Qualitative / Mixed / Experimental / Computational / Theoretical) + Discipline (Computer Science / Biomedical / Social Sciences / Engineering / Physics / Other)

Checkbox row: Available tools (Python, R, MATLAB, SPSS, Qualtrics, Lab equipment)

[Run MethodCoach] primary button

On click — Anthropic API:

const runMethodCoach = async (question, researchType, discipline, tools) => {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4000,
      system: `You are MethodCoach, an expert research methodology advisor and statistician.
Return ONLY valid JSON, no markdown.
Schema:
{
  "recommended_methodology": {
    "name": "Methodology name",
    "rationale": "Why this is the optimal fit for the stated question and constraints (3-4 sentences).",
    "strengths": ["Strength 1", "Strength 2"],
    "limitations": ["Limitation 1"],
    "estimated_duration_weeks": 14
  },
  "alternatives": [
    {"name": "Alternative name", "when_preferred": "Context in which this would be better", "key_tradeoff": "vs. recommended"}
  ],
  "experimental_design": {
    "phases": [
      {"number": 1, "name": "Phase name", "duration": "2 weeks", "deliverables": ["Deliverable 1"]}
    ],
    "sample_size": "Recommended sample size with statistical justification.",
    "control_variables": ["Variable 1"],
    "validity_threats": ["Threat 1 and mitigation strategy"]
  },
  "statistical_approach": "Recommended statistical tests and rationale.",
  "python_code": "A complete, runnable Python script (60-80 lines) for data analysis relevant to this research. Include imports, comments, and a clear structure. Use pandas, scipy, matplotlib.",
  "validation_checklist": ["Checklist item 1"],
  "common_errors": ["Error to avoid with explanation"]
}`,
      messages: [{
        role: "user",
        content: `Research question: ${question}\nType: ${researchType}\nDiscipline: ${discipline}\nTools: ${tools.join(', ')}`
      }]
    })
  });
  const data = await response.json();
  return JSON.parse(data.content[0].text);
};


Results:

Top: Recommended methodology card (bg-elevated, left border accent, full-width). Title (18px Medium) + rationale (15px text-secondary) + estimated duration + strengths/limitations in two inline lists.

Middle row: two panels:

Experimental design: phase timeline displayed as a horizontal sequence of numbered cards with phase name and duration

Alternative methodologies: comparison table (Name | When preferred | Key tradeoff)

Bottom: two panels:

Python code block: full-width, bg-base, 1px border-default, JetBrains Mono 13px, syntax-highlighted (custom dark theme — keywords in accent, strings in teal, comments in text-muted). [Copy code] button top-right.

Validation checklist: interactive checkboxes (checked = line-through text-muted)

TAB: WRITER

Input panel:

Section tabs (inline pill selector): Abstract / Introduction / Related Work / Methodology / Results & Discussion / Conclusion

Two inputs side by side: Target journal or conference (text input) + Writing style (dropdown: Conference paper / Journal article / Technical report / Thesis chapter)

Text area: "Your research notes, findings, and context for this section"

Slider: Target length — 400 / 600 / 800 / 1000 / 1500 / 2000 words

[Generate Section] primary button

On click — Anthropic API:

const runWriter = async (section, journal, style, context, wordCount) => {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4000,
      system: `You are Writer, an expert academic writing agent with deep knowledge of publication standards across all major venues.
Return ONLY valid JSON, no markdown.
Schema:
{
  "section": "Section name",
  "content": "Complete, publication-ready section text. Meet the requested word count. Use precise academic vocabulary, properly structured argumentation, inline citation markers [1], [2], and appropriate register for the target venue. No padding.",
  "word_count": 850,
  "suggested_citations": ["Specific paper to look up and cite here — Author, Title, Year"],
  "structural_notes": "Key structural decisions made and why.",
  "venue_fit": 87,
  "venue_fit_notes": "How well this matches the target venue's typical style.",
  "improvement_suggestions": ["One concrete suggestion to strengthen this section"]
}`,
      messages: [{
        role: "user",
        content: `Section: ${section}\nTarget venue: ${journal}\nStyle: ${style}\nContext/notes: ${context}\nWord count: ${wordCount}`
      }]
    })
  });
  const data = await response.json();
  return JSON.parse(data.content[0].text);
};


Results:

Left panel (65%): Generated text in a clean reading/editing panel. Typewriter reveal animation on generation. Word count + venue fit score displayed as small inline stats above the text. [Copy] [Regenerate] [Add to draft] buttons. The panel should feel like a minimal document editor.

Right panel (35%):

Suggested citations list (numbered, each with title and author — can be clicked to copy)

Structural notes (collapsible, 13px text-secondary)

Improvement suggestions (1-2 items in bordered cards)

Paper Assembly Panel (below, full-width, collapsible): Shows all generated sections stitched together as a single document preview. Section headers in uppercase tracked text-muted. [Export as .docx] + [Export as PDF] buttons.

TAB: TRACKER

Top bar: [Add submission] primary button right-aligned.

Add submission form (shown in a slide-over panel, not modal): Journal/conference name, Submission date, Response deadline, Status dropdown, Notes. [Save] + [Cancel].

Kanban board (5 columns, horizontal scroll on mobile): Column headers (13px, uppercase, tracked, text-muted): In Preparation / Submitted / Under Review / Revision Required / Accepted / Rejected

Cards (bg-elevated, border-subtle, 8px radius):

Journal name (14px Medium, text-primary)

Submission date (12px, text-muted)

Days elapsed (12px, text-muted)

Impact Factor badge (if available)

Status-appropriate action button at bottom — e.g., "Revision Required" cards show [Generate reviewer response] as a ghost button

On "Generate reviewer response" click — Anthropic API:

const runTracker = async (reviewerComments, paperContext) => {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 3000,
      system: `You are Tracker, an expert in academic peer review response strategy.
Return ONLY valid JSON.
Schema:
{
  "editor_letter": "Professional, diplomatic cover letter to the editor (120-150 words). Acknowledge the review positively, summarize the revisions.",
  "responses": [
    {
      "reviewer": "Reviewer 1",
      "comment": "Paraphrased version of their concern",
      "response": "Detailed, respectful response (150-250 words). Acknowledge the point, explain the revision made, cite evidence where applicable.",
      "revision": "Specific change made to the manuscript."
    }
  ],
  "revision_summary": "Concise summary of all changes for the editor.",
  "strategy_notes": "The diplomatic and rhetorical approach used."
}`,
      messages: [{
        role: "user",
        content: `Reviewer comments: ${reviewerComments}\nPaper context: ${paperContext}`
      }]
    })
  });
  const data = await response.json();
  return JSON.parse(data.content[0].text);
};


Below kanban:

Two panels side by side:

Deadline calendar: minimal calendar view, days with deadlines shown with a small accent dot

Analytics: simple horizontal bar chart showing submission outcomes (Accepted/Rejected/Pending/Revision). No pie charts — bar charts only.

PAGE: LIBRARY (/library)

Full-width search bar at top: "Search papers, authors, topics..." — large, centered, clean.

Filter row below: Project (dropdown) / Year range / Tags / Relevance (all dropdowns, inline).

Papers in a clean table (same style as Scout results). Bulk select checkboxes. [Upload PDF] button top-right.

Upload zone (shown below table, collapsible): dashed border-default, text-muted label "Drop PDFs to add to your library." No cloud icon, no illustration — just text and the border.

PAGE: AGENTS (/agents)

Header: "Research agents" (24px Medium) + "Five specialized agents, autonomously orchestrated." (text-secondary, 15px)

Pipeline diagram: A clean horizontal flow diagram showing: Scout → Synthesizer → MethodCoach → Writer → Tracker. Each node is a small rectangle (bg-elevated, border-default) with agent name. Arrows are 1px border-subtle lines with chevron endpoints. Accent highlights on active agents. This should be built in SVG or a minimal D3 layout — not a 3rd party library if avoidable.

Agent detail table (below pipeline): Columns: Agent / Status / Tasks completed / Avg. response time / Last run / Actions

Status: colored badge (Active=success, Idle=text-muted)

Actions: [Configure] [Run now] ghost buttons

Recent runs log (bottom): table with Timestamp / Agent / Project / Duration / Status (colored badge) / [View output] link.

SUPABASE SCHEMA

create table projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null,
  description text,
  research_question text,
  domain text,
  status text default 'active',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table papers (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects on delete cascade,
  user_id uuid references auth.users not null,
  title text not null,
  authors text[],
  year int,
  venue text,
  abstract text,
  relevance_score int,
  tags text[],
  url text,
  citations int,
  created_at timestamptz default now()
);

create table agent_results (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects on delete cascade,
  user_id uuid references auth.users not null,
  agent_type text not null,
  input_params jsonb,
  output_data jsonb,
  created_at timestamptz default now()
);

create table submissions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects on delete cascade,
  user_id uuid references auth.users not null,
  journal_name text,
  submitted_at date,
  deadline date,
  status text default 'in_preparation',
  notes text,
  created_at timestamptz default now()
);

-- Enable RLS on all tables
alter table projects enable row level security;
alter table papers enable row level security;
alter table agent_results enable row level security;
alter table submissions enable row level security;

-- RLS policies (users can only access their own data)
create policy "Users access own projects" on projects for all using (auth.uid() = user_id);
create policy "Users access own papers" on papers for all using (auth.uid() = user_id);
create policy "Users access own results" on agent_results for all using (auth.uid() = user_id);
create policy "Users access own submissions" on submissions for all using (auth.uid() = user_id);


ENVIRONMENT VARIABLES

VITE_ANTHROPIC_API_KEY=...
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...


FINAL REQUIREMENTS

Loading states: Never use a spinner. Use a thin full-width progress bar (1px, accent color) at the top of the page during navigation. During agent calls, show a sequential text status inside the relevant panel: "Querying databases..." → "Ranking results..." → "Finalizing..." with elapsed time counter.

Error states: Clean inline error messages (text-danger, 13px). Never expose raw API errors. "Something went wrong. Try again." with a retry action.

Empty states: Text-only. "No projects yet. Create your first project to get started." with a link — not an illustration, not a centered empty box with a big icon.

Toasts: Bottom-right, dark bg-overlay, 1px border-subtle, Geist 13px. Auto-dismiss after 4 seconds. Success uses text-success, error uses text-danger. No icons in toasts.

Responsive: Sidebar collapses to a top navigation bar on mobile. Tables become card lists. All inputs full-width on mobile.

Onboarding: First-time users see a minimal inline prompt on the dashboard — one line of text with a [Create your first project] link. No modal, no overlay, no multi-step wizard.

No decorative elements: No wave SVGs, no blob backgrounds, no stock illustrations, no hero images. Geometry is created purely through color blocks, borders, and typography.

Authenticity signals: The platform must look like it was designed by a human for a specific purpose — not generated. That means: intentional asymmetry in layouts, prose-style empty states, tables over cards wherever data is structured, and typography-led hierarchy throughout.

Build every page. Build every agent. Build every interaction. The result must be extraordinary.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://research-os.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/6b9b226f-3c2d-405d-b6a7-52f4a8f538a9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
