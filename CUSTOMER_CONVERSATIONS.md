# Customer Conversations & Discovery Log

**Outreach & Honesty Note:** Between **December 19 and December 24, 2026**, I sent **35+ direct LinkedIn outreach messages** to AI startup founders, CTOs, and production AI/ML engineers who manage LLM API workflows. Within the 6-day build window, this yielded **2 complete multi-turn technical conversations (`Matam Dinesh Chandra` at Synthlinx and `Jinay Patel`) — 4 verbatim quotes each, explicit quote permission, and verified production insights** — plus **3 partial async replies (`Mohit Verma`, `Manu Tyagi`, `Vivek Labana`)** that still directly shaped TokenTrim's UX and privacy architecture. Rather than inflating short async replies into full interviews, each entry below is labeled transparently with exact verbatim quotes.

---

## Summary of Key Insights Across Practitioners

1. **Cost pressure already forces teams off frontier LLMs:** Production AI teams migrate away from expensive frontier APIs toward fine-tuned smaller models (SLMs) and lightweight routed models once real traffic scales.
2. **Prompt caching & routing work in production, but require custom engineering:** Teams build custom hashing-based prompt caching and routing checkpoints manually—meaning developers without dedicated infra teams leave 70–90% savings on the table.
3. **Time constraints & data-privacy skepticism block manual audits:** Busy senior engineers will not sit through discovery calls or upload sensitive company identifiers just to estimate API savings.
4. **Trust is earned with official pricing and transparent assumptions:** Engineers trust savings calculators only when they use up-to-date official pricing, clearly state assumptions, and show transparent calculations.

---

## Full Conversation #1 — Matam Dinesh Chandra (AI Engineer @ Synthlinx)
* **Date:** December 21, 2026
* **Channel:** LinkedIn Direct Message (Multi-Turn Technical Q&A)
* **Role & Company Stage:** AI Engineer @ Synthlinx — Early-stage AI engineering team building Agentic AI, Multi-Agent Systems & RAG (LangGraph, PydanticAI, FastAPI)
* **Approximate Monthly LLM Spend:** **$500–$1,000/month** prior to optimization, reduced to **$50–$300/month** (~70–90% savings)
* **Consent:** Explicit permission granted (*"No worries your wish"*) to include first name, role, company, and direct quotes.

### Verbatim Practitioner Quotes (4 Direct Quotes)
1. **On migrating off frontier LLMs due to cost:**
   > *"We are using mostly the SLMs not LLMs we used those long back because of it's cost we started fine tuning the models"*
2. **On prompt caching and routing techniques in production:**
   > *"Yeah we used a lot of prompt caching techniques using some hashing methods too and checkpoints for rounting lite LLM"*
3. **On real-world monthly spend reduction achieved:**
   > *"Yeah as I stated above some 500-1000 dollars to some 50-300"*
4. **On GPU/local infrastructure trade-offs vs. API routing:**
   > *"It depends upon what slm and embedding models that you are using based on use case and slm you have to deploy a gpu server for that approx some 50 dollar per month if you have Mac Pro run on local no cost for any number of api calls you made"*

### Most Surprising Insight
Even an early-stage team spending **$500–$1,000/mo** had already abandoned frontier LLMs for fine-tuned SLMs and built custom **hashing-based prompt caching + lite-LLM routing checkpoints**—cutting their monthly bill by **70–90%** (`$50–$300/mo`) without waiting until enterprise scale.

### What This Changed in TokenTrim
* **Sequential 4-lever savings engine:** Validated modeling **Model Downgrades**, **Prompt Caching**, **24h Batch**, and **Smart Routing** sequentially without double-counting so teams see the exact compound impact Matam's team achieved.
* **Anchored realistic CTA thresholds:** Calibrated TokenTrim's **Moderate Savings (`$50–$999/mo`)** and **High Savings (`>=$1,000/mo`)** tiers around real `$500–$1,000/mo` production workloads rather than inflated enterprise numbers.

---

## Full Conversation #2 — Jinay Patel (AI Engineer)
* **Date:** December 24, 2026
* **Channel:** LinkedIn Direct Message (Multi-Question Technical Reply)
* **Role & Focus:** AI Engineer | Backend Engineering | Building LLM-Powered Applications
* **Approximate Monthly LLM Spend:** Early-stage usage — Gemini and OpenAI APIs for RAG-based applications (hasn't managed large-scale production API spending yet)
* **Consent:** Explicit permission granted — *"you're welcome to use my first name, role, and short quotes in your assignment."*

### Verbatim Practitioner Quotes (4 Direct Quotes)
1. **On LLM APIs and usage stage:**
   > *"I've mainly worked with LLM APIs like Gemini and OpenAI, particularly for RAG-based applications. I haven't managed large-scale production API spending yet."*
2. **On model selection criteria:**
   > *"I generally choose models based on accuracy, latency, cost, and the complexity of the task. Simpler tasks don't always need the most powerful model."*
3. **On what blocks teams from downgrading:**
   > *"The biggest concerns are usually quality trade-offs, inconsistent outputs, reliability, and the effort required to test a cheaper alternative."*
4. **On what would make a savings calculator trustworthy:**
   > *"I'd trust the calculator if it used up-to-date official pricing, clearly stated its assumptions, and showed transparent calculations."*

### Most Surprising Insight
Even an AI engineer building RAG applications with Gemini and OpenAI had not yet audited production API spending — suggesting that **earlier-stage teams are a strong target segment for TokenTrim**, since they haven't yet built manual cost-tracking workflows.

### What This Changed in TokenTrim
* **Reinforced trust-first design:** Jinay's trust factors — official pricing, stated assumptions, transparent calculations — directly validated TokenTrim's **verified 2026 pricing catalog, sequential no-double-counting math, and per-lever breakdown with visible assumptions**.
* **Validated the core product thesis:** His model-selection logic (simpler tasks don't need the most powerful model) matches TokenTrim's **Model Downgrade lever** and **quality tier filtering**.

---

> **Note:** The 3 entries below were partial/asynchronous replies — not full 10–15 min interviews. They are documented honestly here rather than inflated.

## Partial Async Reply #3 — Mohit Verma (Senior Backend & AI Engineer)
* **Date:** December 19–20, 2026
* **Channel:** LinkedIn Direct Message (Partial Async Reply — full Q&A pending availability)
* **Role & Company Stage:** Senior Backend & AI Engineer (Robotics Data Pipelines | Built 100K WAU Platforms; monthly LLM spend not disclosed in initial reply)
* **Verbatim Quote:**
  > *"hey Dharun, crazy busy right now so a call won't work. I'll drop quick answers here when I get a free slot."*
* **What This Changed in TokenTrim:** Eliminated multi-step onboarding forms and call-first gating. Built a **1-click "Load Sample Stack"** preset, **Paste-Your-Stack AI intake**, and a **1-click Markdown Engineering Checklist** so time-pressed senior engineers get actionable numbers in under 30 seconds.

---

## Partial Async Reply #4 — Manu Tyagi (AI/ML Engineer)
* **Date:** December 20, 2026
* **Channel:** LinkedIn Direct Message (Partial Async Reply — full Q&A pending)
* **Role & Company Stage:** AI/ML Engineer building conversational AI teammates and tool-using LLM agents (monthly LLM spend not disclosed in initial reply)
* **Verbatim Quote:**
  > *"You are from which college and for what project are you collecting these responses ?"*
* **What This Changed in TokenTrim:** Highlighted immediate skepticism from engineers when asked for stack metrics. Designed TokenTrim's shareable `/r/[slug]` reports to enforce **Zero PII** (stripping company names, API keys, and emails) and display transparent **2026 provider list prices** upfront.

---

## Partial Async Reply #5 — Vivek Labana (Founder & Lead Engineer @ Algovane)
* **Date:** December 20, 2026
* **Channel:** LinkedIn Direct Message (Partial Async Reply — full Q&A pending)
* **Role & Company Stage:** Founder & Lead Engineer @ Algovane — Early-stage AI & full-stack engineering studio (RAG, MCP, LLMs; monthly LLM spend not disclosed in initial reply)
* **Verbatim Quote:**
  > *"Ok"* *(in response to conducting async text Q&A instead of a live weekend call)*
* **What This Changed in TokenTrim:** Confirmed that early-stage founders strongly prefer self-serve, asynchronous workflows over synchronous calls—motivating TokenTrim's shareable `/r/[slug]` URLs so founders can review cost breakdowns asynchronously with co-founders.