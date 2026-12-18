# Model Quality Tiers & Benchmark Grounding

To ensure every downgrade or routing recommendation is engineering-defensible, TokenTrim maps all 18 supported models into **three quality tiers** (`frontier`, `mid`, `budget`) and sets task-specific minimum eligibility thresholds across the six workload task types. Quality tier placements are based on public benchmark leaderboards and official provider evaluations—judgment was applied where no direct benchmark matched, and each placement cites a verifiable source.

## 1. Tier Definitions & Public Benchmark Sources

### Tier 1: `frontier` (Flagship Reasoning, Complex Multi-Step & Hard Coding)
*Models capable of handling complex multi-turn agents, subtle architectural code generation, and high-ambiguity reasoning.*
- **OpenAI `gpt-6.3-astra`**: Top-tier Arena Elo and SWE-bench Verified coding performance — https://lmarena.ai & https://openai.com
- **Anthropic `claude-opus-5-5`**: Flagship coding and agentic tool-use accuracy on SWE-bench and TAU-bench — https://swebench.com & https://claude.com
- **Google `gemini-4-neon`**: Flagship long-context multimodal reasoning and GPQA Diamond benchmark leader — https://google.dev & https://artificialanalysis.ai
- **DeepSeek `deepseek-v4-pro`**: Frontier-class mathematical reasoning and code generation performance — https://deepseek.com & https://github.io

### Tier 2: `mid` (Production Balanced — High Accuracy at 4x–10x Lower Cost)
*Models that match frontier quality on structured extraction, standard RAG, summarisation, and routine chat.*
- **OpenAI `gpt-6.2-sol`**: Strong instruction-following and structured JSON reliability on Artificial Analysis Intelligence Index — https://artificialanalysis.ai
- **Anthropic `claude-sonnet-5-5`**: High-throughput coding, RAG, and summarisation accuracy per dollar — https://claude.com
- **Google `gemini-4-hydrogen`**: High-speed, long-context summarisation and QA performance — https://google.dev
- **Mistral `mistral-large-4`**: Flagship European multilingual reasoning and function-calling accuracy — https://mistral.ai
- **DeepSeek `deepseek-v3.2`**: High code and structured extraction accuracy at mid-tier pricing — https://deepseek.com
- **Groq `llama-3.3-70b-versatile`**: Strong open-weight 70B general reasoning and instruction following on MMLU-Pro — https://artificialanalysis.ai & https://groq.com

### Tier 3: `budget` (High-Volume Speed & Deterministic Classification/Extraction)
*Ultra-low-cost, low-latency models ideal for schema-constrained tagging, sentiment/intent classification, and short summarisation.*
- **OpenAI `gpt-6-luna`**: Fast, inexpensive structured outputs and classification — https://openai.com
- **Anthropic `claude-haiku-5-5`**: Sub-second classification, moderation, and lightweight extraction — https://claude.com
- **Google `gemini-2.5-flash-lite`**: Ultra-low-cost high-throughput extraction and short-context tasks — https://google.dev
- **Mistral `mistral-5-flash` & `mistral-5-nano`**: Cost-efficient classification and edge-speed text processing — https://mistral.ai
- **DeepSeek `deepseek-flash`**: Low-latency, low-cost extraction with aggressive automatic prefix caching — https://deepseek.com
- **Groq `llama-4-scout-17b-16e-instruct` & `llama-3.1-8b-instant`**: Ultra-fast hosted open-weight models for simple classification and routing targets — https://groq.com

---

## 2. Task Type × Quality Requirement Matrix

How TokenTrim determines the **minimum allowed model tier** for a workload line:

| Task Type | `"must stay frontier"` | `"good enough is fine"` | `"cheapest that works"` |
| :--- | :--- | :--- | :--- |
| **`classification/extraction`** | `frontier` | `budget` | `budget` |
| **`summarisation`** | `frontier` | `mid` | `budget` |
| **`chat`** | `frontier` | `mid` | `budget` |
| **`RAG/Q&A`** | `frontier` | `mid` | `budget` |
| **`code generation`** | `frontier` | `mid` | `mid` |
| **`agentic/multi-step`** | `frontier` | `mid` | `mid` |

---

## 3. Where I Had to Use Judgment & Engineering Assumptions

1. **Protecting Code Generation & Agentic Workflows from Budget-Tier Regressions:** For `code generation` and `agentic/multi-step`, selecting `"good enough is fine"` or `"cheapest that works"` allows downgrading to `mid`-tier models (such as `DeepSeek V3.2`, `Claude Sonnet 5.5`, or `GPT-6.2 Sol`), which retain high SWE-bench and LiveCodeBench accuracy, while blocking `budget` (`8B`/nano) models where tool-calling and multi-file syntax reliability drop sharply.
2. **Placing `mistral-large-4` and `llama-3.3-70b-versatile` in `mid` Instead of `frontier`:** Although both are the largest flagship models in their respective provider lineups (Mistral and Groq-hosted Llama), their pricing ($0.59–$0.70/1M input) and benchmark scores on multi-step agentic tasks sit closer to `gpt-6.2-sol` and `claude-sonnet-5-5` than to $4–$8/1M frontier models. Putting them in `mid` prevents false "frontier" upgrades while letting them serve as high-value downgrades.
3. **Conservative Smart-Routing Split & Linear Approximation:** TokenTrim caps default easy-request routing splits by task type (e.g., 70% for `classification/extraction`, 50% for `chat`, 45% for `RAG/Q&A`, 30% for `summarisation`, and 15% for `code generation` / `agentic/multi-step`). Routing savings approximate applying the cheapest `budget` model cost to that easy share rather than modeling per-request token variance.
4. **Prompt Cache Refresh Cadence:** TokenTrim assumes a repeated system/context prefix refreshes 120 times per month (~every 6 hours), applying `cacheWritePer1M` to `min(requests, 120)` and `cacheReadPer1M` to remaining requests, with a floor guard (`Math.min(base, totalWithCache)`) so low-volume workloads never show negative caching savings.
