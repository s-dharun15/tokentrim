# TokenTrim by Meterline — Deterministic LLM API Cost & Routing Optimizer

> **Cut LLM API spend by 50–90% without double-counting savings.** Paste a plain-English AI stack or configure workloads manually across **18 verified 2026 models (6 providers)**, audit sequential savings across **Model Downgrades, Prompt Caching, 24h Batch APIs, and Smart Routing**, export a **1-click Markdown Engineering Checklist**, and share **zero-PII `/r/[slug]` reports** with dynamic PNG social cards.

* **Live Production App:** https://tokentrim-flame-xi.vercel.app/
* **Live Zero-PII Sample Report:** https://tokentrim-flame-xi.vercel.app/r/8037ea95bc
* **Walkthrough Video (Loom):** https://www.loom.com/share/497fc2dabd544a9db51d9b3f3044c89b
* **Production Quality Benchmarks:** **97 Performance** | **96 Accessibility** | **100 Best Practices** | **100 SEO** (Mobile Lighthouse) • **0 Errors (12/12 Checks)** on OpenGraph.xyz

---

## Live Product Screenshots

### 1. Plain-English AI Intake & Multi-Workload Builder
![TokenTrim Landing and AI Intake](docs/screenshots/01-landing-ai-intake.png)

### 2. Sequential 5-Lever Breakdown, Top-3 Models & Engineering Checklist
![TokenTrim Savings Results and Levers](docs/screenshots/02-results-levers.png)

### 3. Zero-PII Public Shareable Report (`/r/[slug]`)
![TokenTrim Zero-PII Shareable Report](docs/screenshots/03-public-share-report.png)

### 4. Dynamic PNG Open Graph Social Card (`0 Errors`, `12/12 Checks` on OpenGraph.xyz)
![TokenTrim Open Graph Card Verification](docs/screenshots/04-lighthouse-and-og.png)

---

## 5 Key Engineering & Product Decisions

1. **Sequential Non-Double-Counting Math (`src/lib/cost-engine.ts`):** Instead of naively adding percentage discounts together, TokenTrim applies **Model Downgrade -> Prompt Caching -> 24h Batch API -> Smart Routing -> Meterline 20% Committed Discount** strictly on the remaining post-lever spend base so projected dollar savings are mathematically auditable.
2. **Zero-PII Public Reports Separated from RLS-Locked Leads (`Supabase Postgres`):** Public `/r/[slug]` URLs store only anonymized workload JSONB and summary totals (`public.reports` with public `SELECT`), while user emails live exclusively in `public.leads` with **zero `anon` `SELECT` policies** at the database layer.
3. **Optional Gemini 3.5 Flash-Lite Intake with Amber `inferredFields` Review (`src/app/api/parse-workload/route.ts`):** Plain-English descriptions are parsed via `gemini-3.5-flash-lite` (with automatic fallback to `gemini-3.5-flash` / `gemini-3-flash`), validated by strict Zod schemas, guarded by per-IP rate limiting + a hard **$5.00/day** spend cap, and rendered with amber `AI-inferred` badges for human verification before calculation.
4. **Satori Raster PNG Open Graph Cards over SVG (`src/app/api/og/route.tsx`):** Reversed an initial SVG prototype after testing in OpenGraph.xyz revealed that Twitter/X (`summary_large_image`) and LinkedIn require raster PNG/JPEG assets; built a strict flexbox `next/og` 1200x630 PNG generator with **0 validation errors**.
5. **Segment-Specific Dynamic CTAs + 1-Click Markdown Checklist (`src/components/ResultsDashboard.tsx`):** Users saving `>=$1,000/mo` see Meterline's 20% committed-capacity gateway CTA, `$50–$999/mo` savers get self-serve email reports, and `<$50/mo` stacks receive an honest *"Your LLM stack is already well-optimized!"* assessment—paired with a 1-click Markdown Engineering Checklist inspired directly by practitioner discovery.

> **Transactional Email Sandbox Note:** Live email delivery (`/api/leads` via Resend) currently runs on Resend's free `onboarding@resend.dev` sandbox tier, which delivers branded HTML savings reports to the verified project owner inbox (`dharun1338@gmail.com`) without requiring a paid custom domain.

---

## Quick Start (Local Setup)

```bash
# 1. Clone the repository and install dependencies
git clone https://github.com/s-dharun15/tokentrim.git
cd tokentrim
npm install --legacy-peer-deps

# 2. Configure environment variables
cp .env.example .env.local
# Populate GEMINI_API_KEY, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, and NEXT_PUBLIC_APP_URL

# 3. Run automated test suite (10/10 passing)
npm test

# 4. Start development server
npm run dev
```

---

## Complete Engineering & Strategy Documentation

* **Core Specifications:** [`ARCHITECTURE.md`](ARCHITECTURE.md) | [`PRICING_SOURCES.md`](PRICING_SOURCES.md) | [`MODEL_TIERS.md`](MODEL_TIERS.md) | [`PROMPTS.md`](PROMPTS.md) | [`TESTS.md`](TESTS.md)
* **Customer Discovery & Strategy:** [`CUSTOMER_CONVERSATIONS.md`](CUSTOMER_CONVERSATIONS.md) | [`UNIT_ECONOMICS.md`](UNIT_ECONOMICS.md) | [`GTM.md`](GTM.md) | [`LANDING_COPY.md`](LANDING_COPY.md) | [`METRICS.md`](METRICS.md)
* **Execution Logs & Retrospective:** [`BUILD_LOG.md`](BUILD_LOG.md) | [`DEVLOG.md`](DEVLOG.md) | [`RETRO.md`](RETRO.md) | [`AGENTS.md`](AGENTS.md)
