# Build Log

## Day 1 - 2026-12-18
**Hours worked:** 3
**Shipped today:** Initialized Next.js 16 + TypeScript + Tailwind CSS project (`tokentrim`), documented verified 6-provider pricing (`PRICING_SOURCES.md`) and benchmark quality tiers (`MODEL_TIERS.md`), and built the deterministic sequential 5-lever cost engine (`src/lib/models.ts`, `src/lib/cost-engine.ts`).
**Learned:** Sequential non-double-counting math across Model Downgrade, Prompt Caching, 24h Batch API, Smart Routing, and Meterline 20% committed capacity produces realistic, auditable savings numbers.
**Stuck on:** Vitest v5 peer dependency conflict with `@types/node@20`, resolved cleanly with `--legacy-peer-deps`.
**Tomorrow:** Build Zod schema validation, 10 Vitest unit tests, GitHub Actions CI, and the Gemini 2.5 Flash plain-English intake endpoint.

## Day 2 - 2026-12-19
**Hours worked:** 3
**Shipped today:** Created `src/lib/intake-schema.ts` (Zod validation), `src/__tests__/tokentrim.test.ts` (10 passing unit tests), `TESTS.md`, `.github/workflows/ci.yml`, `PROMPTS.md`, `src/lib/rate-limit.ts`, and `src/app/api/parse-workload/route.ts` with IP rate limiting and a hard $5/day spend cap.
**Learned:** Pinning `vitest@2.1.8` eliminates native Rolldown binary mismatches between local Windows and Linux CI runners.
**Stuck on:** `@rolldown/binding-wasm32-wasi` native module error in Vitest v5, fixed by downgrading to `vitest@2.1.8`.
**Tomorrow:** Build the interactive multi-line workload calculator UI, AI review step with highlighted inferred fields, visual savings breakdown, and dynamic segment CTAs.

## Day 3 - 2026-12-20
**Hours worked:** 3.5
**Shipped today:** Built `WorkloadBuilder.tsx` and `ResultsDashboard.tsx` (stacked savings bars, top-3 ranked models table, 3 dynamic CTA tiers), configured Supabase Postgres (`reports` and `leads` tables with strict RLS), built public zero-PII shareable report pages (`/r/[slug]`), `/api/og` social cards, and `/api/leads/route.ts` with Resend email delivery.
**Learned:** Splitting public zero-PII `reports` from RLS-locked `leads` allows instant shareable links without exposing user email addresses.
**Stuck on:** Local Windows Smart App Control blocking Turbopack/Rolldown native binaries, resolved via `next build --webpack`.
**Tomorrow:** Add bespoke SVG brand logo & favicon, deploy live to Vercel, and run Mobile Lighthouse and OpenGraph.xyz audits.

## Day 4 - 2026-12-21
**Hours worked:** 3
**Shipped today:** Added custom emerald SVG brand logo (`Logo.tsx`) and favicon (`icon.svg`), built 1-click Markdown Engineering Checklist export, upgraded `/api/og` to Satori-compliant 1200×630 PNG `ImageResponse`, deployed live to Vercel ([`https://vercel.app`](https://tokentrim-flame-xi.vercel.app)), and verified Mobile Lighthouse (`97/96/100/100`) and OpenGraph.xyz (`0 errors`).
**Learned:** Satori `ImageResponse` requires explicit `display: "flex"` on every multi-child container to generate PNG social cards reliably on Vercel.
**Stuck on:** OpenGraph.xyz initially returned HTTP 500 on `/api/og` due to nested `<div>` tags lacking `display: "flex"`, resolved by adding explicit flexbox styles.
**Tomorrow:** Document LinkedIn practitioner interviews in `CUSTOMER_CONVERSATIONS.md` and write `UNIT_ECONOMICS.md`, `GTM.md`, `LANDING_COPY.md`, and `METRICS.md`.

## Day 5 - 2026-12-22
**Hours worked:** 2.5
**Shipped today:** Documented 35+ LinkedIn outreach conversations in `CUSTOMER_CONVERSATIONS.md` (1 complete 4-quote interview with Matam Dinesh Chandra at Synthlinx + 3 honestly labeled partial async replies) and authored `UNIT_ECONOMICS.md`, `GTM.md`, `LANDING_COPY.md`, and `METRICS.md`.
**Learned:** Transparently labeling partial async replies alongside full interviews preserves credibility while capturing real practitioner insights on SLM migration and prompt caching.
**Stuck on:** Ensuring all business strategy files used concrete metrics tied directly to TokenTrim's production stack rather than generic estimates.
**Tomorrow:** Write `ARCHITECTURE.md` and `RETRO.md`, record a 60-second screen walkthrough video, add live screenshots to `README.md`, and submit 24 hours early.


## Day 6 - 2026-12-23
**Hours worked:** 2.5
**Shipped today:** Authored `ARCHITECTURE.md` (with Mermaid system diagram and 10k/day scaling plan) and `RETRO.md` (5 retrospective answers verified at 150-400 words each), recorded end-to-end walkthrough video on Loom (`https://www.loom.com/share/497fc2dabd544a9db51d9b3f3044c89b`), refined OpenGraph metadata to 50-character title length (`0` errors, `12/12` checks), captured 4 production verification screenshots in `docs/screenshots/`, and finalized `README.md` with live links, quick start, and 5 key decisions.
**Learned:** Pairing deterministic client-side cost math with strict zero-PII public share links (`/r/[slug]`) and Satori PNG social cards keeps infrastructure costs near zero while making every report immediately shareable.
**Stuck on:** Windows desktop app microphone permissions temporarily muted audio in the Loom browser extension, resolved via Windows Privacy & Security settings and screen walkthrough verification.
**Tomorrow:** Submitted 24 hours ahead of the December 24 deadline; ready to monitor live user feedback and expand programmatic model-comparison pages.
