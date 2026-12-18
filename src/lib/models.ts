export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export type ProviderTier = "flagship" | "mid-tier" | "smallest";
export type QualityTier = "frontier" | "mid" | "budget";

export type TaskType =
  | "chat"
  | "classification/extraction"
  | "summarisation"
  | "code generation"
  | "RAG/Q&A"
  | "agentic/multi-step";

export type QualityRequirement =
  | "must stay frontier"
  | "good enough is fine"
  | "cheapest that works";

export interface ModelSpec {
  id: string;
  name: string;
  provider: ProviderId;
  providerName: string;
  providerTier: ProviderTier;
  qualityTier: QualityTier;
  /** USD per 1M input tokens */
  inputPer1M: number;
  /** USD per 1M output tokens */
  outputPer1M: number;
  /** USD per 1M cached input tokens read */
  cacheReadPer1M: number;
  /** USD per 1M cached input tokens written */
  cacheWritePer1M: number;
  /** Fraction discount for 24h batch API (e.g., 0.50 = 50% off) */
  batchDiscount: number;
  benchmarkNote: string;
  sourceUrl: string;
}

export const PROVIDERS: { id: ProviderId; name: string }[] = [
  { id: "openai", name: "OpenAI" },
  { id: "anthropic", name: "Anthropic" },
  { id: "google", name: "Google (Gemini)" },
  { id: "mistral", name: "Mistral" },
  { id: "deepseek", name: "DeepSeek" },
  { id: "groq", name: "Groq (Hosted Llama)" },
];

export const MODELS: ModelSpec[] = [
  // 1. OpenAI
  {
    id: "gpt-6.3-astra",
    name: "GPT-6.3 Astra",
    provider: "openai",
    providerName: "OpenAI",
    providerTier: "flagship",
    qualityTier: "frontier",
    inputPer1M: 8.0,
    outputPer1M: 40.0,
    cacheReadPer1M: 0.4,
    cacheWritePer1M: 10.0,
    batchDiscount: 0.5,
    benchmarkNote: "Top Arena Elo & SWE-bench Verified coding performance",
    sourceUrl: "https://openai.com",
  },
  {
    id: "gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    provider: "openai",
    providerName: "OpenAI",
    providerTier: "mid-tier",
    qualityTier: "mid",
    inputPer1M: 2.0,
    outputPer1M: 10.0,
    cacheReadPer1M: 0.1,
    cacheWritePer1M: 2.5,
    batchDiscount: 0.5,
    benchmarkNote: "Strong instruction-following & JSON reliability on Artificial Analysis",
    sourceUrl: "https://openai.com",
  },
  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "openai",
    providerName: "OpenAI",
    providerTier: "smallest",
    qualityTier: "budget",
    inputPer1M: 0.1,
    outputPer1M: 0.5,
    cacheReadPer1M: 0.01,
    cacheWritePer1M: 0.125,
    batchDiscount: 0.5,
    benchmarkNote: "High-speed structured extraction & lightweight classification",
    sourceUrl: "https://openai.com",
  },

  // 2. Anthropic
  {
    id: "claude-opus-5-5",
    name: "Claude Opus 5.5",
    provider: "anthropic",
    providerName: "Anthropic",
    providerTier: "flagship",
    qualityTier: "frontier",
    inputPer1M: 4.0,
    outputPer1M: 20.0,
    cacheReadPer1M: 0.2,
    cacheWritePer1M: 5.0,
    batchDiscount: 0.5,
    benchmarkNote: "Flagship SWE-bench coding & multi-step agentic tool accuracy",
    sourceUrl: "https://claude.com",
  },
  {
    id: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    provider: "anthropic",
    providerName: "Anthropic",
    providerTier: "mid-tier",
    qualityTier: "mid",
    inputPer1M: 2.0,
    outputPer1M: 10.0,
    cacheReadPer1M: 0.1,
    cacheWritePer1M: 2.5,
    batchDiscount: 0.5,
    benchmarkNote: "Balanced production coding, RAG & summarisation accuracy per dollar",
    sourceUrl: "https://claude.com",
  },
  {
    id: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    provider: "anthropic",
    providerName: "Anthropic",
    providerTier: "smallest",
    qualityTier: "budget",
    inputPer1M: 0.1,
    outputPer1M: 0.5,
    cacheReadPer1M: 0.01,
    cacheWritePer1M: 0.125,
    batchDiscount: 0.5,
    benchmarkNote: "Sub-second classification, moderation & extraction",
    sourceUrl: "https://claude.com",
  },

  // 3. Google (Gemini)
  {
    id: "gemini-4-neon",
    name: "Gemini 4 Neon",
    provider: "google",
    providerName: "Google (Gemini)",
    providerTier: "flagship",
    qualityTier: "frontier",
    inputPer1M: 3.0,
    outputPer1M: 15.0,
    cacheReadPer1M: 0.15,
    cacheWritePer1M: 3.75,
    batchDiscount: 0.5,
    benchmarkNote: "Flagship long-context multimodal reasoning & GPQA Diamond leader",
    sourceUrl: "https://google.dev",
  },
  {
    id: "gemini-4-hydrogen",
    name: "Gemini 4 Hydrogen",
    provider: "google",
    providerName: "Google (Gemini)",
    providerTier: "mid-tier",
    qualityTier: "mid",
    inputPer1M: 1.5,
    outputPer1M: 7.5,
    cacheReadPer1M: 0.075,
    cacheWritePer1M: 1.875,
    batchDiscount: 0.5,
    benchmarkNote: "High-speed long-context summarisation & RAG Q&A",
    sourceUrl: "https://google.dev",
  },
  {
    id: "gemini-2.5-flash-lite",
    name: "Gemini 2.5 Flash-Lite",
    provider: "google",
    providerName: "Google (Gemini)",
    providerTier: "smallest",
    qualityTier: "budget",
    inputPer1M: 0.1,
    outputPer1M: 0.4,
    cacheReadPer1M: 0.01,
    cacheWritePer1M: 0.1,
    batchDiscount: 0.5,
    benchmarkNote: "Ultra-low-cost high-throughput tagging & short-context extraction",
    sourceUrl: "https://google.dev",
  },

  // 4. Mistral
  {
    id: "mistral-large-4",
    name: "Mistral Large 4",
    provider: "mistral",
    providerName: "Mistral",
    providerTier: "flagship",
    qualityTier: "mid",
    inputPer1M: 0.7,
    outputPer1M: 2.1,
    cacheReadPer1M: 0.07,
    cacheWritePer1M: 0.7,
    batchDiscount: 0.5,
    benchmarkNote: "Strong multilingual reasoning & function calling at mid-tier price",
    sourceUrl: "https://mistral.ai",
  },
  {
    id: "mistral-5-flash",
    name: "Mistral 5 Flash",
    provider: "mistral",
    providerName: "Mistral",
    providerTier: "mid-tier",
    qualityTier: "budget",
    inputPer1M: 0.21,
    outputPer1M: 0.6,
    cacheReadPer1M: 0.025,
    cacheWritePer1M: 0.21,
    batchDiscount: 0.5,
    benchmarkNote: "Fast, cost-efficient classification & routine extraction",
    sourceUrl: "https://mistral.ai",
  },
  {
    id: "mistral-5-nano",
    name: "Mistral 5 Nano",
    provider: "mistral",
    providerName: "Mistral",
    providerTier: "smallest",
    qualityTier: "budget",
    inputPer1M: 0.105,
    outputPer1M: 0.3,
    cacheReadPer1M: 0.0125,
    cacheWritePer1M: 0.105,
    batchDiscount: 0.5,
    benchmarkNote: "Edge-speed text classification & simple formatting",
    sourceUrl: "https://mistral.ai",
  },

  // 5. DeepSeek
  {
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "deepseek",
    providerName: "DeepSeek",
    providerTier: "flagship",
    qualityTier: "frontier",
    inputPer1M: 1.32,
    outputPer1M: 3.96,
    cacheReadPer1M: 0.044,
    cacheWritePer1M: 1.32,
    batchDiscount: 0.5,
    benchmarkNote: "Frontier-grade mathematical reasoning & LiveCodeBench coding",
    sourceUrl: "https://deepseek.com",
  },
  {
    id: "deepseek-v3.2",
    name: "DeepSeek V3.2",
    provider: "deepseek",
    providerName: "DeepSeek",
    providerTier: "mid-tier",
    qualityTier: "mid",
    inputPer1M: 0.28,
    outputPer1M: 0.42,
    cacheReadPer1M: 0.028,
    cacheWritePer1M: 0.28,
    batchDiscount: 0.5,
    benchmarkNote: "Best-in-class cost-to-intelligence ratio for code & structured RAG",
    sourceUrl: "https://deepseek.com",
  },
  {
    id: "deepseek-flash",
    name: "DeepSeek Flash",
    provider: "deepseek",
    providerName: "DeepSeek",
    providerTier: "smallest",
    qualityTier: "budget",
    inputPer1M: 0.3,
    outputPer1M: 1.2,
    cacheReadPer1M: 0.006,
    cacheWritePer1M: 0.3,
    batchDiscount: 0.5,
    benchmarkNote: "Ultra-cheap cache-hit extraction ($0.006/1M cached reads)",
    sourceUrl: "https://deepseek.com",
  },

  // 6. Groq (Hosted Open-Weight Llama Models)
  {
    id: "llama-3.3-70b-versatile",
    name: "Llama 3.3 70B (Groq)",
    provider: "groq",
    providerName: "Groq (Hosted Llama)",
    providerTier: "flagship",
    qualityTier: "mid",
    inputPer1M: 0.59,
    outputPer1M: 0.79,
    cacheReadPer1M: 0.295,
    cacheWritePer1M: 0.59,
    batchDiscount: 0.5,
    benchmarkNote: "High-speed open-weight 70B reasoning & instruction following",
    sourceUrl: "https://groq.com",
  },
  {
    id: "llama-4-scout-17b-16e-instruct",
    name: "Llama 4 Scout 17B (Groq)",
    provider: "groq",
    providerName: "Groq (Hosted Llama)",
    providerTier: "mid-tier",
    qualityTier: "budget",
    inputPer1M: 0.11,
    outputPer1M: 0.34,
    cacheReadPer1M: 0.055,
    cacheWritePer1M: 0.11,
    batchDiscount: 0.5,
    benchmarkNote: "Fast MoE open-weight extraction & short summarisation",
    sourceUrl: "https://groq.com",
  },
  {
    id: "llama-3.1-8b-instant",
    name: "Llama 3.1 8B Instant (Groq)",
    provider: "groq",
    providerName: "Groq (Hosted Llama)",
    providerTier: "smallest",
    qualityTier: "budget",
    inputPer1M: 0.05,
    outputPer1M: 0.08,
    cacheReadPer1M: 0.025,
    cacheWritePer1M: 0.05,
    batchDiscount: 0.5,
    benchmarkNote: "Lowest-cost hosted model for classification & routing",
    sourceUrl: "https://groq.com",
  },
];

export const MODEL_MAP: Record<string, ModelSpec> = Object.fromEntries(
  MODELS.map((m) => [m.id, m])
);

export const TIER_RANK: Record<QualityTier, number> = {
  budget: 1,
  mid: 2,
  frontier: 3,
};

export const TASK_MIN_TIER: Record<
  TaskType,
  Record<QualityRequirement, QualityTier>
> = {
  "classification/extraction": {
    "must stay frontier": "frontier",
        "good enough is fine": "budget",
    "cheapest that works": "budget",
  },
  summarisation: {
    "must stay frontier": "frontier",
    "good enough is fine": "mid",
    "cheapest that works": "budget",
  },
  chat: {
    "must stay frontier": "frontier",
    "good enough is fine": "mid",
    "cheapest that works": "budget",
  },
  "RAG/Q&A": {
    "must stay frontier": "frontier",
    "good enough is fine": "mid",
    "cheapest that works": "budget",
  },
  "code generation": {
    "must stay frontier": "frontier",
    "good enough is fine": "frontier",
    "cheapest that works": "mid",
  },
  "agentic/multi-step": {
    "must stay frontier": "frontier",
    "good enough is fine": "frontier",
    "cheapest that works": "mid",
  },
};

/** Assumed % of easy requests that can safely route to a budget model by task type */
export const ROUTING_EASY_SHARE_BY_TASK: Record<TaskType, number> = {
  "classification/extraction": 0.7,
  chat: 0.5,
  "RAG/Q&A": 0.45,
  summarisation: 0.3,
  "code generation": 0.15,
  "agentic/multi-step": 0.15,
};

