# Research OS V2 Implementation Status

This is the working checklist for the existing Research OS upgrade. Items are checked only after implementation and verification. The previous deep scan reported 17 critical findings and 28 warnings; the exact findings are being remediated, not dismissed.

## Phase 0 — Baseline and preservation
- [x] Read the continuation brief and establish this resumable checklist.
- [ ] Complete an inventory of every route, user workflow, edge function, database table, RLS policy, storage rule, and external integration.
- [ ] Preserve existing accounts, projects, papers, files, conversations, agent identities, visual identity, and working user flows.
- [ ] Record real configuration blockers and distinguish operational, configured, optional, demo, and unavailable features.

## Phase 1 — Security and non-commercial foundation
- [ ] Require server-verified authentication for every protected function; keep only authenticated or signature-verified public endpoints reachable.
- [ ] Enforce organization membership, owner/admin roles, invite acceptance, and server-side role checks without privilege escalation.
- [ ] Enforce project, conversation, paper, uploaded-file, organization, credential, and workspace isolation in RLS and server handlers.
- [ ] Restrict API keys by owner, expiration, and requested permission scopes; never return private research without authorization.
- [ ] Make usage records server-owned; prevent caller-selected users/projects, direct usage writes, falsified totals, and duplicate accounting.
- [ ] Enforce resource reservations and limits server-side before AI calls; reconcile actual provider usage exactly once.
- [ ] Remove paid plans, pricing, upgrade UI, subscription checks, Stripe checkout/portal/webhooks, and subscription-only restrictions without deleting historical data.
- [ ] Keep a configurable platform allowance and separate accounting for platform, personal-provider, organization, and local inference.
- [ ] Run quick and deep security scans after remediation; fix genuine findings and document evidence for any confirmed false positive.

## Phase 2 — Provider configuration and unified model gateway
- [ ] Add owner-isolated provider/model settings for Gemini, OpenAI, Anthropic, Mistral, Groq, OpenRouter, Ollama, custom OpenAI-compatible endpoints, and configured platform AI.
- [ ] Store credentials encrypted server-side; support create, mask, replace, test, revoke, and secure deletion without exposing secrets in browser storage, logs, traces, or exports.
- [ ] Support model discovery where available, manual identifiers, per-agent defaults, enable/disable, temperature, output limits, timeouts, concurrency, and usage limits.
- [ ] Route all six built-in agents through one provider-neutral server gateway with normalized text/JSON/streaming, capability checks, errors, timeouts, retries, and usage attribution.
- [ ] Make fallback use explicit and authorized; never transfer sensitive context to another provider silently.
- [ ] Distinguish browser-local inference from backend-accessible inference; document secure local connector / authenticated remote endpoint setup and block arbitrary internal-network requests.
- [ ] Disclose that external providers may charge users independently for their own credentials.

## Phase 3 — Persistent agents, skills, workflows, and orchestration
- [ ] Persist built-in agents Alberic, Irie, Foster, Bi, Tra, and Nova with identities, versions, capabilities, input/output contracts, permissions, and model requirements.
- [ ] Add reusable skills registry, agent-skill associations, filtering, and discovery.
- [ ] Add Agent Studio for custom agent create/configure/duplicate/version/test/enable/disable/archive, including schemas, tools, memory, limits, retries, and human approval.
- [ ] Add validated workflow definitions with sequential/parallel execution, dependencies, branches, conditions, inputs/outputs, versioning, import/export, and accessible form editing.
- [ ] Persist workflow/task states, events, outputs, checkpoints, retries, cancellation, pause/resume, idempotency, deadlines, and approvals.
- [ ] Run durable work independently of the browser with queue/worker infrastructure suitable for Vercel plus the configured backend; do not rely on indefinitely running edge functions.
- [ ] Define authenticated, permission-scoped internal/external agent invocation and normalized response contracts with delegation depth/time/resource limits.
- [ ] Add real Execution Monitor views for workflow/task status, exchanges, outputs, duration, queue time, model/provider, usage, errors, retries, limits, and approvals.
- [ ] Add persisted, attributed approve/reject/request-changes/edit/resume/cancel decisions with deadlines and notifications.

## Phase 4 — Research knowledge and scientific integrity
- [ ] Replace simulated literature results with real OpenAlex, Crossref, arXiv, Semantic Scholar (when credentials/access allow), and PubMed retrieval.
- [ ] Normalize metadata, resolve and preserve DOI/source identifiers, deduplicate records, and respect source rate/access requirements.
- [ ] Keep retrieved bibliographic facts separate from AI-generated analysis; never present invented papers, citations, DOIs, or metrics as verified.
- [ ] Complete PDF/text/Markdown/CSV extraction, chunking, indexing, retrieval, provenance, and document-status/error handling.
- [ ] Add permission-isolated personal/project/agent/conversation/workflow/organization memory and explicit context grants with inspect/revoke/delete controls.
- [ ] Trace literature reviews and generated artifacts to their source records and ownership.

## Phase 5 — Executable templates and collaboration
- [ ] Provide an executable research workflow: question → retrieval → verification → relevance → synthesis/gaps → methodology → human review → report.
- [ ] Provide an executable educational workflow: student question/context → authorized educator-agent exchange → pedagogical feedback → student revision → optional human validation.
- [ ] Make both templates configurable and persist actual task exchanges, permissions, model choices, and execution history.
- [ ] Preserve individual workspaces, organizations, invitations, shared projects, roles, and explicit cross-user sharing approvals.

## Phase 6 — Product, deployment, documentation, and quality
- [ ] Remove fake testimonials, unsupported adoption/partner/performance claims, misleading demonstrations, and obsolete commercial marketing.
- [ ] Preserve Research OS visual identity and English/French/Arabic support; verify mobile and accessibility behavior.
- [ ] Prepare Vercel SPA routing, environment-variable documentation, auth redirects, CORS, and production backend connectivity.
- [ ] Document local/container deployment, backend/worker requirements, architecture, schema, security, credential handling, providers, agents, workflows, integration contracts, tests, and known limitations.
- [ ] Add placeholder-only environment example, Docker configuration where applicable, and accurate README.
- [ ] Add meaningful unit/integration/security tests for provider errors, graph validation, execution recovery, approvals, idempotency, quotas, ownership, organizations, and source retrieval.
- [ ] Build, typecheck, lint, run automated tests, exercise representative user journeys and actual configured agent execution, and verify database migrations/access rules.
- [ ] Re-review every checklist item, rerun security scans, and record evidence plus genuine external blockers here.

## Current checkpoint
- The deep security scan has been read. Its results require remediation; no findings have been marked fixed or ignored in this continuation.
- Source inspection has confirmed active subscription UI and Stripe function code remain. This is an observed baseline, not a completion claim.
- Next: verify current database policies and edge-function call paths, then apply the first security and non-commercial corrections.
