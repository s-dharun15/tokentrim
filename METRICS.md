# Product Metrics, Instrumentation & Success Framework

TokenTrim measures product health across **activation speed**, **engineering utility**, **viral sharing**, and **qualified Meterline lead conversion**.

---

## 1. North Star Metric

* **North Star Metric:** **Weekly Verified Savings Reports Generated (`WVRG`)** — total unique stack calculations completed per week where total monthly savings `>= $50/mo`.
* **Why This Metric:** It directly captures whether real AI teams are inputting non-trivial production workloads and discovering actionable dollar savings—correlating tightly with both viral `/r/[slug]` sharing and downstream Meterline gateway signups.

---

## 2. AARRR Pirate Metrics & Target Benchmarks

| Stage | Primary Metric | Definition | 30-Day Target | 90-Day Target |
| :--- | :--- | :--- | ---: | ---: |
| **Acquisition** | Unique Landing Visitors | Unique sessions hitting `/` or `/r/[slug]` | 2,500 / mo | 10,000 / mo |
| **Activation** | Calculator Completion Rate | `%` of visitors who run a calculation (manual, AI intake, or sample stack) | >= 55% | >= 62% |
| **Activation (Speed)** | Time-to-First-Report (`TTFR`) | Median seconds from landing to viewing savings breakdown | <= 25 sec | <= 18 sec |
| **Engagement** | Engineering Export Rate | `%` of reports where user clicks **Copy Engineering Checklist (Markdown)** | >= 20% | >= 28% |
| **Referral (Viral)** | Public Share Link Rate (`K-factor`) | `%` of reports saved to `/r/[slug]` + referral clicks per shared link | >= 18% saved (`0.35 K`) | >= 25% saved (`0.55 K`) |
| **Revenue** | High-Savings Lead Conversion | `%` of `>=$1,000/mo` savers submitting work email in `/api/leads` | >= 15% | >= 20% |
| **Retention** | 60-Day Price-Drop Alert Retention | `%` of alert subscribers opening quarterly model price-drop digests | >= 45% | >= 50% |

---

## 3. Data & SQL Observability Queries (Supabase Postgres)

Because TokenTrim persists anonymized calculation summaries in `public.reports` and conversion events in `public.leads`, core funnel metrics can be audited directly via SQL without invasive third-party trackers:

### Query A: Daily Report Volume & Average Projected Savings by Tier
```sql
SELECT
  DATE(created_at) AS report_date,
  COUNT(*) AS total_reports,
  ROUND(AVG((summary->>'totalMonthlySavings')::numeric), 2) AS avg_monthly_savings_usd,
  COUNT(*) FILTER (WHERE (summary->>'ctaTier') = 'high_savings_meterline') AS high_savings_reports
FROM public.reports
GROUP BY DATE(created_at)
ORDER BY report_date DESC;
```

### Query B: Lead Conversion Funnel by CTA Segment
```sql
SELECT
  cta_tier,
  COUNT(*) AS leads_captured,
  ROUND(AVG(monthly_savings), 2) AS avg_lead_monthly_savings,
  COUNT(report_slug) AS leads_with_shared_report
FROM public.leads
GROUP BY cta_tier
ORDER BY leads_captured DESC;
```

---

## 4. Technical Performance & Reliability Guardrails

* **Mobile Lighthouse Performance:** `>= 90` *(Current production score: **97**)*
* **Mobile Lighthouse Accessibility:** `>= 90` *(Current production score: **96**)*
* **Deterministic Calculation Latency:** `< 5 ms` client-side execution; `< 2.5 s` p95 for optional Gemini 2.5 Flash stack parsing (`/api/parse-stack`).
* **Zero-Error Degradation:** Graceful fallback if `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, or `RESEND_API_KEY` hits rate limits or sandbox boundaries.
