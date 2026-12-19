interface RateEntry {
  count: number;
  resetAt: number;
}

const ipHits = new Map<string, RateEntry>();

// Track daily AI spend in USD (hard cap at $5.00/day per assignment spec)
let currentSpendDate = new Date().toISOString().slice(0, 10);
let dailySpendUsd = 0;

export const MAX_DAILY_AI_SPEND_USD = 5.0;
export const MAX_INPUT_CHARS = 1500;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_REQUESTS_PER_WINDOW = 10;

function resetIfNewDay() {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== currentSpendDate) {
    currentSpendDate = today;
    dailySpendUsd = 0;
  }
}

export function checkIpRateLimit(ip: string): {
  allowed: boolean;
  retryAfterSeconds?: number;
} {
  const now = Date.now();
  const key = ip || "unknown";
  const existing = ipHits.get(key);

  if (!existing || now > existing.resetAt) {
    ipHits.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true };
  }

  if (existing.count >= MAX_REQUESTS_PER_WINDOW) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((existing.resetAt - now) / 1000),
    };
  }

  existing.count += 1;
  return { allowed: true };
}

export function canSpendAiBudget(): boolean {
  resetIfNewDay();
  return dailySpendUsd < MAX_DAILY_AI_SPEND_USD;
}

export function recordAiSpend(inputTokens: number, outputTokens: number): number {
  resetIfNewDay();
  // Conservative accounting using Gemini 2.5 Flash paid rates ($0.30/1M in, $2.50/1M out)
  const cost =
    (Math.max(0, inputTokens) / 1_000_000) * 0.3 +
    (Math.max(0, outputTokens) / 1_000_000) * 2.5;
  dailySpendUsd += cost;
  return dailySpendUsd;
}

export function getDailySpendStatus() {
  resetIfNewDay();
  return {
    date: currentSpendDate,
    spentUsd: Math.round(dailySpendUsd * 10000) / 10000,
    capUsd: MAX_DAILY_AI_SPEND_USD,
  };
}
