import { describe, expect, it } from "vitest";
import {
  calculateBaseMonthlyCost,
  generateCostReport,
  optimizeWorkloadLine,
  WorkloadLineInput,
} from "../lib/cost-engine";
import { MODEL_MAP } from "../lib/models";
import { validateParsedWorkload } from "../lib/intake-schema";

describe("TokenTrim Deterministic Cost Engine", () => {
  it("Test 1: calculates exact base monthly cost from published per-token prices", () => {
    const gpt62 = MODEL_MAP["gpt-6.2-sol"]; // $2.00/1M in, $10.00/1M out
    // 100,000 reqs * 1,000 in = 100M input tokens ($200)
    // 100,000 reqs * 500 out = 50M output tokens ($500)
    const cost = calculateBaseMonthlyCost(gpt62, 100_000, 1_000, 500);
    expect(cost).toBeCloseTo(700.0, 4);
  });

  it("Test 2: recommends cheapest eligible model downgrade for task & quality tier", () => {
    const line: WorkloadLineInput = {
      id: "line-1",
      label: "Support ticket classifier",
      modelId: "gpt-6.3-astra", // $8 in / $40 out
      requestsPerMonth: 200_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 200,
      taskType: "classification/extraction",
      qualityRequirement: "cheapest that works",
      repeatedPrefixShare: 0,
      batchableShare: 0,
    };

    const result = optimizeWorkloadLine(line);
    // Cheapest budget model is llama-3.1-8b-instant ($0.05 in / $0.08 out)
    expect(result.recommendedModel.id).toBe("llama-3.1-8b-instant");
    expect(result.currentMonthlyCost).toBeCloseTo(3200.0, 2);
    expect(result.optimizedMonthlyCost).toBeCloseTo(13.2, 2);
    expect(result.levers.downgradeSavings).toBeCloseTo(3186.8, 2);
  });

  it("Test 3: applies prompt caching on the recommended target model (never double-counting old model rates)", () => {
    const line: WorkloadLineInput = {
      id: "line-2",
      label: "RAG Q&A with static system prompt",
      modelId: "gpt-6.3-astra",
      requestsPerMonth: 100_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 500,
      taskType: "RAG/Q&A",
      qualityRequirement: "must stay frontier",
      repeatedPrefixShare: 0.8,
      batchableShare: 0,
    };

    const result = optimizeWorkloadLine(line);
    // Cheapest frontier model is deepseek-v4-pro ($1.32 in / $3.96 out, cache read $0.044)
    expect(result.recommendedModel.id).toBe("deepseek-v4-pro");
    expect(result.levers.downgradeSavings).toBeGreaterThan(0);
    expect(result.levers.cachingSavings).toBeGreaterThan(0);
    // Ensure caching savings are bounded by post-downgrade cost, not current expensive cost
    expect(result.levers.cachingSavings).toBeLessThan(
      result.currentMonthlyCost - result.levers.downgradeSavings
    );
  });

  it("Test 4: applies batch discount sequentially after caching (not on pre-cache base)", () => {
    const line: WorkloadLineInput = {
      id: "line-3",
      label: "Nightly document summariser",
      modelId: "deepseek-v3.2",
      requestsPerMonth: 50_000,
      avgInputTokens: 4_000,
      avgOutputTokens: 500,
      taskType: "summarisation",
      qualityRequirement: "good enough is fine",
      repeatedPrefixShare: 0.5,
      batchableShare: 1.0, // 100% batchable (50% discount)
    };

    const result = optimizeWorkloadLine(line);
    const postCachingCost =
      result.currentMonthlyCost -
      result.levers.downgradeSavings -
      result.levers.cachingSavings;
    // Batch discount (50%) must equal half of postCachingCost
    expect(result.levers.batchSavings).toBeCloseTo(postCachingCost * 0.5, 2);
  });

  it("Test 5: guarantees zero double-counting across all 4 core optimization levers", () => {
    const line: WorkloadLineInput = {
      id: "line-4",
      label: "General customer chat",
      modelId: "claude-opus-5-5",
      requestsPerMonth: 300_000,
      avgInputTokens: 1_500,
      avgOutputTokens: 400,
      taskType: "chat",
      qualityRequirement: "good enough is fine",
      repeatedPrefixShare: 0.6,
      batchableShare: 0.4,
    };

    const result = optimizeWorkloadLine(line);
    const sumOfCoreLevers =
      result.levers.downgradeSavings +
      result.levers.cachingSavings +
      result.levers.batchSavings +
      result.levers.routingSavings;

    const actualNetSavings =
      result.currentMonthlyCost - result.optimizedMonthlyCost;

    expect(sumOfCoreLevers).toBeCloseTo(actualNetSavings, 1);
    expect(result.optimizedMonthlyCost).toBeGreaterThanOrEqual(0);
  });

  it("Test 6: disables smart routing when qualityRequirement is 'must stay frontier'", () => {
    const line: WorkloadLineInput = {
      id: "line-5",
      label: "Critical code architecture agent",
      modelId: "deepseek-v4-pro",
      requestsPerMonth: 40_000,
      avgInputTokens: 3_000,
      avgOutputTokens: 1_000,
      taskType: "code generation",
      qualityRequirement: "must stay frontier",
      repeatedPrefixShare: 0,
      batchableShare: 0,
    };

    const result = optimizeWorkloadLine(line);
    expect(result.routingAssumedEasyShare).toBe(0);
    expect(result.levers.routingSavings).toBe(0);
  });

  it("Test 7: selects high_savings_meterline CTA when savings >= $1,000/mo and already_efficient when < $50/mo", () => {
    const highSpendReport = generateCostReport([
      {
        id: "big",
        label: "High volume GPT-6.3",
        modelId: "gpt-6.3-astra",
        requestsPerMonth: 150_000,
        avgInputTokens: 1_000,
        avgOutputTokens: 500,
        taskType: "chat",
        qualityRequirement: "cheapest that works",
        repeatedPrefixShare: 0.2,
        batchableShare: 0,
      },
    ]);
    expect(highSpendReport.ctaTier).toBe("high_savings_meterline");

    const lowSpendReport = generateCostReport([
      {
        id: "tiny",
        label: "Low volume already optimal",
        modelId: "llama-3.1-8b-instant",
        requestsPerMonth: 10_000,
        avgInputTokens: 500,
        avgOutputTokens: 200,
        taskType: "classification/extraction",
        qualityRequirement: "cheapest that works",
        repeatedPrefixShare: 0,
        batchableShare: 0,
      },
    ]);
    expect(lowSpendReport.ctaTier).toBe("already_efficient");
    expect(lowSpendReport.totalMonthlySavings).toBe(0);
  });

  it("Test 8: safely handles zero requests, low cache volume (<120 reqs), and out-of-range shares", () => {
    const zeroResult = optimizeWorkloadLine({
      id: "zero",
      label: "Zero traffic",
      modelId: "gpt-6.3-astra",
      requestsPerMonth: 0,
      avgInputTokens: 1_000,
      avgOutputTokens: 500,
      taskType: "chat",
      qualityRequirement: "good enough is fine",
      repeatedPrefixShare: 1.5, // clamped to 1
      batchableShare: -0.4, // clamped to 0
    });
    expect(zeroResult.currentMonthlyCost).toBe(0);
    expect(zeroResult.optimizedMonthlyCost).toBe(0);

    // Low volume (<120 requests/mo) should never produce negative caching savings
    const lowCacheResult = optimizeWorkloadLine({
      id: "low-cache",
      label: "50 requests/mo",
      modelId: "gpt-6.2-sol",
      requestsPerMonth: 50,
      avgInputTokens: 2_000,
      avgOutputTokens: 500,
      taskType: "chat",
      qualityRequirement: "good enough is fine",
      repeatedPrefixShare: 0.9,
      batchableShare: 0,
    });
    expect(lowCacheResult.levers.cachingSavings).toBeGreaterThanOrEqual(0);
  });
});

describe("TokenTrim LLM Intake Schema Validation", () => {
  it("Test 9: accepts valid structured JSON output from the AI intake parser", () => {
    const validPayload = {
      lines: [
        {
          id: "w-1",
          label: "Customer support bot",
          modelId: "gpt-6.3-astra",
          requestsPerMonth: 50_000,
          avgInputTokens: 1_200,
          avgOutputTokens: 300,
          taskType: "chat",
          qualityRequirement: "good enough is fine",
          repeatedPrefixShare: 0.5,
          batchableShare: 0,
          inferredFields: ["avgInputTokens", "avgOutputTokens"],
        },
      ],
      assumptionsSummary: "Estimated average chat token lengths from description.",
    };

    const validation = validateParsedWorkload(validPayload);
    expect(validation.success).toBe(true);
  });

  it("Test 10: rejects malformed JSON, unknown model IDs, or out-of-bounds shares with clear errors", () => {
    const invalidPayload = {
      lines: [
        {
          id: "w-bad",
          label: "Broken line",
          modelId: "non-existent-model-9000",
          requestsPerMonth: -500,
          avgInputTokens: 1_000,
          avgOutputTokens: 200,
          taskType: "invalid_task",
          qualityRequirement: "cheapest that works",
          repeatedPrefixShare: 1.8,
          batchableShare: 0,
        },
      ],
    };

    const validation = validateParsedWorkload(invalidPayload);
    expect(validation.success).toBe(false);
    if (!validation.success) {
      expect(validation.error).toContain("Invalid workload JSON");
    }
  });
});
