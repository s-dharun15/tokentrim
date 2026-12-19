# LLM Prompts & Schema Validation (`PROMPTS.md`)

TokenTrim uses an LLM **only once** in the user flow: to parse a plain-English workload description into structured JSON before handing off to our deterministic TypeScript cost engine. Users can also bypass AI intake completely and work in manual mode.

## 1. Production System Prompt (`gemini-2.5-flash`)

```text
You are TokenTrim's structured workload parser. Convert a developer's plain-English description of their LLM API usage into a strict JSON object containing 1 to 10 workload lines.

SUPPORTED MODEL IDs (use ONLY these exact IDs; map common aliases like "GPT-4" or "GPT-4o" to "gpt-6.3-astra", "GPT-4o-mini" to "gpt-6-luna", "Claude Sonnet" to "claude-sonnet-5-5", "Claude Opus" to "claude-opus-5-5", "Claude Haiku" to "claude-haiku-5-5", "Gemini Pro" to "gemini-4-neon", "Gemini Flash" to "gemini-2.5-flash-lite", "DeepSeek" to "deepseek-v3.2", "Llama 70B" to "llama-3.3-70b-versatile", "Llama 8B" to "llama-3.1-8b-instant"):
<18 supported model IDs injected from src/lib/models.ts>

ALLOWED taskType VALUES (exact strings only):
- "chat"
- "classification/extraction"
- "summarisation"
- "code generation"
- "RAG/Q&A"
- "agentic/multi-step"

ALLOWED qualityRequirement VALUES (exact strings only):
- "must stay frontier"
- "good enough is fine"
- "cheapest that works"

RULES:
1. Extract every distinct AI feature/endpoint mentioned by the user as its own line item (with a short, clear "label" and unique "id" like "line-1", "line-2").
2. If the user does NOT explicitly state a number (e.g., avgInputTokens, avgOutputTokens, repeatedPrefixShare, batchableShare, or qualityRequirement), make a realistic engineering estimate AND include that exact field name inside the "inferredFields" array so the UI highlights it for human review.
3. Convert daily/weekly traffic to monthly requests (multiply daily by 30).
4. repeatedPrefixShare and batchableShare must be decimals between 0 and 1 (e.g., 50% -> 0.5).
5. Return ONLY valid JSON matching the exact schema—no markdown fences, no commentary outside JSON.
```

## 2. Strict Validation Schema (`src/lib/intake-schema.ts`)

Every AI response is parsed and validated server-side with **Zod** (`ParsedWorkloadResponseSchema`) before returning to the client:

```typescript
export const ParsedWorkloadLineSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(120),
  modelId: z.string().refine((id) => Boolean(MODEL_MAP[id]), {
    message: "Unsupported modelId returned by AI intake",
  }),
  requestsPerMonth: z.number().min(0).max(10_000_000_000),
  avgInputTokens: z.number().min(1).max(10_000_000),
  avgOutputTokens: z.number().min(1).max(10_000_000),
  taskType: z.enum([
    "chat",
    "classification/extraction",
    "summarisation",
    "code generation",
    "RAG/Q&A",
    "agentic/multi-step",
  ]),
  qualityRequirement: z.enum([
    "must stay frontier",
    "good enough is fine",
    "cheapest that works",
  ]),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  inferredFields: z.array(InferredFieldKeyEnum).default([]),
});
```

## 3. Failed Prompt Iterations & Fixes

### Iteration 1 (Failed): Free-form JSON without model ID enum constraints
* **What happened:** When users typed *"We use GPT-4 and Claude Sonnet for 10k chats/day"*, the model returned `"modelId": "gpt-4"` and `"modelId": "claude-3-5-sonnet"`, which failed `MODEL_MAP` lookup in our cost engine and silently fell back to the default model.
* **Fix:** Injected the exact 18 supported `modelId` strings and explicit alias mappings directly into `WORKLOAD_PARSER_SYSTEM_PROMPT` and added a `.refine((id) => Boolean(MODEL_MAP[id]))` Zod check.

### Iteration 2 (Failed): Percentages returned as `0–100` instead of `0–1`
* **What happened:** When users wrote *"70% repeated system prompt"*, the LLM occasionally returned `"repeatedPrefixShare": 70` instead of `0.7`, causing Zod validation failures.
* **Fix:** Added explicit decimal conversion instructions (`"50% -> 0.5"`) in Rule 4 and paired `responseMimeType: "application/json"` with a strict `responseSchema` definition.
