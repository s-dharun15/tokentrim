# AI Intake Prompts, Structured Output & Guardrails

TokenTrim uses **Google Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`)** strictly as an **optional plain-English intake parser**. All pricing calculations, lever savings, and model recommendations remain **100% deterministic** inside `src/lib/cost-engine.ts`.

---

## 1. Model Configuration & Safety Guardrails

* **Primary Model:** `gemini-3.5-flash-lite` (with automatic fallback to `gemini-3.5-flash` and `gemini-3-flash`)
* **Temperature:** `0.1` (low variance for deterministic schema extraction)
* **Max Output Tokens:** `1,200`
* **Output Format:** `application/json` enforced via Gemini `responseSchema` + server-side Zod validation (`src/lib/intake-schema.ts`)
* **Input Length Cap:** `1,500` characters (`MAX_INPUT_CHARS`)
* **Abuse & Cost Guards:**
  * Per-IP rate limiter (`src/lib/rate-limit.ts`) returning HTTP `429` with `fallbackToManual: true`
  * Hard **\$5.00/day** global AI spend cap returning HTTP `503` with `fallbackToManual: true`
  * Zero-crash graceful fallback to the manual workload builder on any network, quota, or schema error

---

## 2. Production System Prompt (`WORKLOAD_PARSER_SYSTEM_PROMPT`)

```text
You are TokenTrim's structured LLM workload parser. Your ONLY job is to convert a user's plain-English description of their AI application or API usage into a strict JSON array of workload lines matching our verified 2026 model catalog.

Rules:
1. Extract 1 to 10 distinct workload lines from the user's description.
2. Map each workload's model to the closest exact `modelId` from our supported 2026 catalog (e.g., `gpt-6.3-astra`, `gpt-6.2-sol`, `gpt-6-luna`, `claude-opus-5.5`, `claude-sonnet-5.5`, `claude-haiku-5.5`, `gemini-4-neon`, `gemini-4-hydrogen`, `gemini-2.5-flash-lite`, `mistral-large-4`, `mistral-5-flash`, `mistral-5-nano`, `deepseek-v4-pro`, `deepseek-v3.2`, `deepseek-flash`, `llama-3.3-70b-groq`, `llama-4-scout-17b-groq`, `llama-3.1-8b-instant-groq`).
3. If the user provides total monthly tokens instead of requests/month, derive reasonable `requestsPerMonth`, `avgInputTokens`, and `avgOutputTokens` whose product matches their stated volume.
4. Any field not explicitly stated by the user (such as `avgOutputTokens`, `qualityRequirement`, `repeatedPrefixShare`, or `batchableShare`) MUST be conservatively estimated AND listed by exact field name inside `inferredFields` so the UI highlights it in amber for user review.
5. Never invent pricing numbers or savings math—output only structured workload parameters.
```

---

## 3. Prompt Iteration & Evolution

* **v1 (Initial Prototype):** Used free-form JSON prompting without tracking which fields were estimated vs. user-supplied. Users struggled to tell which numbers came from their prompt versus AI defaults.
* **v2 (Production — Current):** Added strict `responseSchema`, `inferredFields: string[]` tracking, and `assumptionsSummary` so every AI-guessed parameter renders with an amber **`AI-inferred`** badge in `WorkloadBuilder.tsx` for explicit human review before calculation.
