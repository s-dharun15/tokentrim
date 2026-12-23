# System Architecture & Scaling Blueprint

TokenTrim is engineered around a **hybrid deterministic-plus-AI architecture**: all financial math, lever sequencing, and model rankings execute deterministically in TypeScript (`< 5 ms`), while external AI, database, and email services are strictly isolated behind rate-limited, fail-safe server routes.

---

## 1. End-to-End System Diagram

```mermaid
flowchart TD
    User["User Browser\n(Next.js 16 App Router UI)"]

    subgraph Intake["Optional Plain-English Intake"]
        ParseAPI["POST /api/parse-workload\n(IP Rate Limit + \$5/day Cap)"]
        Gemini["Google Gemini 3.5 Flash-Lite\n(Structured JSON + Fallback Chain)"]
        Zod["Strict Zod Validator\n(inferredFields Flagging)"]
    end

    subgraph CoreEngine["Deterministic Core (Client & Server Shared)"]
        Catalog["Verified 2026 Catalog\n(18 Models - 6 Providers)"]
        CostEngine["Sequential 5-Lever Engine\n(Downgrade -> Cache -> Batch -> Route -> Meterline)"]
        Checklist["Markdown Engineering Checklist\n(1-Click Linear/Jira Export)"]
    end

    subgraph Persistence["Persistence, Social Cards & Email"]
        ReportsAPI["POST /api/reports\n(Zero-PII Sanitizer)"]
        LeadsAPI["POST /api/leads\n(Email + Segment CTA Capture)"]
        Supabase[("Supabase Postgres + RLS\npublic.reports (public read)\npublic.leads (service-role only)")]
        OGCard["GET /api/og\n(Satori 1200x630 PNG ImageResponse)"]
        Resend["Resend Transactional Email\n(Branded HTML Savings Summary)"]
    end

    User -->|"1. Plain-English Stack (Optional)"| ParseAPI
    ParseAPI --> Gemini --> Zod -->|"Amber AI-inferred Review"| User
    User -->|"2. Manual or Reviewed Workloads"| CostEngine
    Catalog --> CostEngine
    CostEngine --> User
    CostEngine --> Checklist
    User -->|"3. Create Shareable Link"| ReportsAPI --> Supabase
    Supabase -->|"GET /r/[slug]"| OGCard
    User -->|"4. Email Report / Meterline CTA"| LeadsAPI
    LeadsAPI --> Supabase
    LeadsAPI --> Resend
```

---

## 2. Step-by-Step Request & Data Flow

1. **Plain-English Intake (`POST /api/parse-workload` - Optional):**
   * Enforces per-IP rate limiting (`src/lib/rate-limit.ts`), a `1,500`-character payload limit, and a hard **$5.00/day** spend cap before calling `gemini-3.5-flash-lite` (with automatic fallback to `gemini-3.5-flash` and `gemini-3-flash`).
   * Parses returned JSON through strict Zod validation (`src/lib/intake-schema.ts`) and flags any AI-guessed parameters in `inferredFields[]` so `WorkloadBuilder.tsx` highlights them in amber for human verification.
2. **Deterministic 5-Lever Cost Calculation (`src/lib/cost-engine.ts`):**
   * Evaluates every workload line across 18 verified 2026 models (`src/lib/models.ts`) in strict sequential order: **Model Downgrade -> Prompt Caching -> 24h Batch API -> Smart Query Routing -> Meterline 20% Committed Discount**.
   * Prevents double-counting by applying each percentage discount strictly to the remaining post-lever spend base, then ranks the Top-3 alternative models and builds a 1-click **Markdown Engineering Checklist**.
3. **Zero-PII Report Persistence (`POST /api/reports` & `/r/[slug]`):**
   * Strips all company names, email addresses, and API keys before inserting into `public.reports` (`short_slug`, `workloads` JSONB, `summary` JSONB).
   * Public visitors load `/r/[slug]` read-only while `generateMetadata` points `og:image` and `twitter:image` to `/api/og?slug=...` (a Satori flexbox `ImageResponse` rendering a crisp 1200x630 PNG social preview card).
4. **Segmented Lead Capture & Transactional Email (`POST /api/leads`):**
   * Stores email addresses exclusively in `public.leads` (protected by Row Level Security with **zero `anon` `SELECT` policies**) and triggers a branded HTML summary email via Resend.

---

## 3. Stack Decisions & Trade-Offs

| Layer | Technology Choice | Rationale & Trade-Off |
| :--- | :--- | :--- |
| **Framework & Edge** | Next.js 16 (App Router) + TypeScript | Unified SSR metadata (`/r/[slug]`), edge PNG OG generation (`/api/og`), and zero-cold-start client calculation. |
| **AI Intake** | Google Gemini 3.5 Flash-Lite + Zod | Sub-second structured extraction (`~$0.05` per 1,000 runs) with deterministic manual fallback on rate limits. |
| **Database & Security** | Supabase Postgres + Strict RLS | Separates public zero-PII `reports` from private `leads` at the database policy layer rather than relying solely on API checks. |
| **Social Cards** | `next/og` (`ImageResponse` PNG) | Switched from SVG to raster PNG so Twitter/X (`summary_large_image`) and LinkedIn render full-bleed cards with 0 validator errors. |
| **Email Delivery** | Resend REST API | Lightweight HTTP email delivery without heavy SMTP dependencies (`onboarding@resend.dev` sandbox in free tier). |

---

## 4. Scaling from 100 to 10,000+ Calculations per Day

* **Client-Side Compute Offload (`0` Server CPU for Math):** Because `calculateTokenTrimReport()` runs purely in TypeScript on the client, scaling from 100 to 10,000 daily calculations adds **$0.00** in compute load for core calculations.
* **CDN Edge Caching for `/r/[slug]` & `/api/og`:** Immutable report slugs allow `Cache-Control: public, s-maxage=86400, stale-while-revalidate` at Vercel's edge CDN, serving repeat social preview crawls without hitting Postgres or Satori.
* **Distributed Rate Limiting & Read Replicas:** At `10,000+` daily runs (`~300,000/month`, **~$96/month** total infrastructure COGS at `$0.32` per 1,000 runs), moving in-memory IP rate-limit counters to **Upstash Redis** ensures consistent multi-region throttling across serverless instances.
