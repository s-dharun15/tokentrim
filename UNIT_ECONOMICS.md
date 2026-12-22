# Unit Economics & Monetization Model

TokenTrim operates as a **free, self-serve top-of-funnel diagnostic tool** for **Meterline** (an AI routing and committed-capacity gateway that saves teams an additional **20%** on LLM spend via aggregated volume commitments and automatic multi-provider failover).

---

## 1. Variable Infrastructure COGS per 1,000 Calculations

Every calculation runs deterministically on the client/server, invoking external APIs only when optional AI stack parsing, shareable link creation, or transactional email delivery is triggered:

| Cost Component | Provider & Tier | Usage Assumption per 1,000 Runs | Cost per 1,000 Runs |
| :--- | :--- | :--- | ---: |
| **Frontend & Edge Compute** | Vercel (Hobby / Pro Serverless) | 1,000 page loads + 400 API invocations (~120 ms avg) | $0.08 |
| **AI Stack Intake Parser** | Google Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`) | 35% of users paste plain-English stacks (~450 input + 250 output tokens/run) | $0.05 |
| **PostgreSQL Storage & Reads** | Supabase Postgres (with RLS) | 300 saved reports (`~2.5 KB` JSONB each) + 900 public report views | $0.02 |
| **Transactional Email Delivery** | Resend (`@resend.dev` / custom domain) | 180 email reports / price-drop alert signups (`$0.0008/email` at scale) | $0.14 |
| **Dynamic PNG OG Image Gen** | Next.js `next/og` (`ImageResponse`) | 200 unique social preview renders (cached at CDN edge) | $0.03 |
| **Total Variable COGS** | **All Infrastructure Combined** | **Per 1,000 Complete Calculator Runs** | **$0.32** |

* **Unit Cost per Calculation:** **$0.00032** (~0.03 cents per visitor run).
* **Gross Margin on Free Diagnostic Layer:** Even at **100,000 monthly calculations**, total variable infrastructure cost is **~$32/month**.

---

## 2. Conversion Funnel & Revenue Math (Per 1,000 Monthly Visitors)

TokenTrim segments users deterministically into three actionable CTA tiers (`already_efficient`, `moderate_savings`, `high_savings_meterline`):

| Funnel Stage | Conversion Rate | Volume (per 1,000 Visitors) | Notes & Rationale |
| :--- | ---: | ---: | :--- |
| **1. Landing Page Visitors** | 100.0% | 1,000 | Organic developer search, X/LinkedIn shares, viral `/r/[slug]` cards |
| **2. Completed Savings Calculation** | 58.0% | 580 | Frictionless 1-click sample stack + instant client-side math |
| **3. High-Savings Segment (`>=$1,000/mo` saved)** | 22.0% of calcs | 128 | Teams spending `~$2,500–$25,000/mo` on frontier models |
| **4. Qualified Lead Capture (`Email / Call`)** | 18.0% of high-savings | 23 | High-intent engineering leads unlocking Meterline 20% rates |
| **5. Paid Meterline Gateway Customers** | 17.4% of leads | **4** | **0.4% visitor-to-paid conversion** |

---

## 3. Customer Acquisition Cost (CAC), LTV & Payback Period

### Revenue Per Converted Customer (Meterline Gateway)
* **Average Pre-Optimization Monthly LLM Spend:** **$6,000/month**
* **Post-Lever Optimized Monthly LLM Spend (before Meterline):** **$3,200/month**
* **Meterline 20% Committed-Capacity Discount Savings to Customer:** **$640/month** saved
* **Meterline Net Take-Rate (8% margin spread on routed spend):** **$256/month gross revenue** (`$218/month` gross profit at **85% gross margin**)
* **Average Customer Lifetime (3.5% monthly logo churn):** **28.5 months**

### Key Unit Economic Metrics
* **Blended CAC (Organic + Developer Community + Viral `/r/[slug]` Loop):**
  * Monthly content, community sponsorship, and developer relations budget: **$1,600/month** across **10,000 monthly visitors** (`40` new paying customers/month) → **Blended CAC = $40.00**.
* **Customer Lifetime Value (LTV):**
  $$\text{LTV} = \$218/\text{mo gross profit} \times 28.5\text{ months} = \mathbf{\$6,213}$$
* **LTV : CAC Ratio:**
  $$\frac{\$6,213}{\$40} = \mathbf{155 : 1}$$
* **CAC Payback Period:**
  $$\frac{\$40}{\$218/\text{mo}} = \mathbf{0.18\text{ months}\ (\approx 5.5\text{ days})}$$

---

## 4. Sensitivity & Downside Stress Test

Even under a conservative stress scenario (**50% lower conversion = 0.2% visitor-to-paid**, **3x higher CAC = $120**, and **14-month average retention**):
* **Conservative LTV:** `$218 × 14 = $3,052`
* **Conservative LTV : CAC:** **25.4 : 1**
* **Conservative Payback Period:** **0.55 months (~17 days)**
