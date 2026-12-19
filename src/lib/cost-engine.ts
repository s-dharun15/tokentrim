import {
  MODELS,
  MODEL_MAP,
  ModelSpec,
  QualityRequirement,
  ROUTING_EASY_SHARE_BY_TASK,
  TASK_MIN_TIER,
  TIER_RANK,
  TaskType,
} from "./models";

export interface WorkloadLineInput {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  /** 0 to 1 (e.g., 0.6 means 60% of input tokens are a repeated system/context prefix) */
  repeatedPrefixShare: number;
  /** 0 to 1 (e.g., 0.5 means 50% of requests can wait up to 24h for batch API) */
  batchableShare: number;
}

export interface ModelOptionSummary {
  modelId: string;
  modelName: string;
  providerName: string;
  qualityTier: string;
  monthlyCost: number;
  monthlySavingsVsCurrent: number;
  tradeOff: string;
}

export interface LineOptimizationResult {
  lineId: string;
  label: string;
  currentModel: ModelSpec;
  recommendedModel: ModelSpec;
  currentMonthlyCost: number;
  /** Cost after downgrade, caching, batch, and routing (before Meterline 20% discount) */
  optimizedMonthlyCost: number;
  /** Cost after Meterline's flat 20% committed-capacity discount */
  withMeterlineMonthlyCost: number;
  /** Individual non-overlapping lever savings breakdown */
  levers: {
    downgradeSavings: number;
    cachingSavings: number;
    batchSavings: number;
    routingSavings: number;
    meterlineCommittedSavings: number;
  };
  routingAssumedEasyShare: number;
  routingTargetModel: ModelSpec;
  oneSentenceReason: string;
  topThreeOptions: ModelOptionSummary[];
}

export interface ReportSummary {
  lines: LineOptimizationResult[];
  totalCurrentMonthly: number;
  totalOptimizedMonthly: number;
  totalWithMeterlineMonthly: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  totalMonthlySavingsWithMeterline: number;
  totalAnnualSavingsWithMeterline: number;
  leverTotals: {
    downgrade: number;
    caching: number;
    batch: number;
    routing: number;
    meterlineCommitted: number;
  };
  ctaTier: "high_savings_meterline" | "moderate_savings" | "already_efficient";
}

const METERLINE_COMMITTED_DISCOUNT = 0.2;

function clamp01(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(1, val));
}

export function calculateBaseMonthlyCost(
  model: ModelSpec,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number
): number {
  const reqs = Math.max(0, requestsPerMonth);
  const inTokens = Math.max(0, avgInputTokens);
  const outTokens = Math.max(0, avgOutputTokens);

  const inputCost = ((reqs * inTokens) / 1_000_000) * model.inputPer1M;
  const outputCost = ((reqs * outTokens) / 1_000_000) * model.outputPer1M;
  return inputCost + outputCost;
}

function calculateWithCachingCost(
  model: ModelSpec,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  repeatedPrefixShare: number
): number {
  const share = clamp01(repeatedPrefixShare);
  if (share === 0 || requestsPerMonth <= 0 || avgInputTokens <= 0) {
    return calculateBaseMonthlyCost(
      model,
      requestsPerMonth,
      avgInputTokens,
      avgOutputTokens
    );
  }

  const prefixTokensPerReq = avgInputTokens * share;
  const dynamicInputTokensPerReq = avgInputTokens * (1 - share);

  // Assume prefix cache refreshes ~120 times/month (every ~6 hours)
  const cacheWritesPerMonth = Math.min(requestsPerMonth, 120);
  const cacheReadsPerMonth = Math.max(0, requestsPerMonth - cacheWritesPerMonth);

  const cacheWriteCost =
    ((cacheWritesPerMonth * prefixTokensPerReq) / 1_000_000) *
    model.cacheWritePer1M;
  const cacheReadCost =
    ((cacheReadsPerMonth * prefixTokensPerReq) / 1_000_000) *
    model.cacheReadPer1M;
  const dynamicInputCost =
    ((requestsPerMonth * dynamicInputTokensPerReq) / 1_000_000) *
    model.inputPer1M;
  const outputCost =
    ((requestsPerMonth * avgOutputTokens) / 1_000_000) * model.outputPer1M;

  const totalWithCache =
    cacheWriteCost + cacheReadCost + dynamicInputCost + outputCost;
  const base = calculateBaseMonthlyCost(
    model,
    requestsPerMonth,
    avgInputTokens,
    avgOutputTokens
  );

  // Never apply caching if low request volume makes cache writes more expensive than standard input
  return Math.min(base, totalWithCache);
}

function getEligibleModels(
  taskType: TaskType,
  qualityRequirement: QualityRequirement
): ModelSpec[] {
  const minTier = TASK_MIN_TIER[taskType][qualityRequirement];
  const minRank = TIER_RANK[minTier];

  return MODELS.filter((m) => TIER_RANK[m.qualityTier] >= minRank);
}

function buildTradeOffNote(
  candidate: ModelSpec,
  current: ModelSpec,
  taskType: TaskType
): string {
  if (candidate.id === current.id) {
    return `Keeps your current ${candidate.name} (${candidate.providerName}) baseline with zero migration effort.`;
  }
  if (TIER_RANK[candidate.qualityTier] < TIER_RANK[current.qualityTier]) {
    return `Steps down to ${candidate.name} (${candidate.providerName}, ${candidate.qualityTier} tier)—validated for ${taskType} at $${candidate.inputPer1M}/$${candidate.outputPer1M} per 1M tokens.`;
  }
  if (candidate.provider !== current.provider) {
    return `Switches to ${candidate.name} (${candidate.providerName}, ${candidate.qualityTier} tier) at $${candidate.inputPer1M}/$${candidate.outputPer1M} per 1M tokens—requires updating API client/SDK.`;
  }
  return `Same provider (${candidate.providerName}) upgrade/lateral move to ${candidate.name} with drop-in API compatibility.`;
}


export function optimizeWorkloadLine(
  input: WorkloadLineInput
): LineOptimizationResult {
  const currentModel = MODEL_MAP[input.modelId] ?? MODELS[0];
  const reqs = Math.max(0, input.requestsPerMonth);
  const inTok = Math.max(0, input.avgInputTokens);
  const outTok = Math.max(0, input.avgOutputTokens);
  const prefixShare = clamp01(input.repeatedPrefixShare);
  const batchShare = clamp01(input.batchableShare);

  const currentMonthlyCost = calculateBaseMonthlyCost(
    currentModel,
    reqs,
    inTok,
    outTok
  );

  // 1. Find eligible models meeting quality requirement for taskType
  const eligible = getEligibleModels(input.taskType, input.qualityRequirement);

  const rankedCandidates = [...eligible].sort((a, b) => {
    const costA = calculateBaseMonthlyCost(a, reqs, inTok, outTok);
    const costB = calculateBaseMonthlyCost(b, reqs, inTok, outTok);
    return costA - costB;
  });

  // Pick cheapest eligible model ONLY if it is cheaper than (or equal to) current model
  const cheapestEligible = rankedCandidates[0] ?? currentModel;
  const cheapestEligibleBaseCost = calculateBaseMonthlyCost(
    cheapestEligible,
    reqs,
    inTok,
    outTok
  );

  const recommendedModel =
    cheapestEligibleBaseCost < currentMonthlyCost - 0.001
      ? cheapestEligible
      : currentModel;

  // STEP 1: Model Downgrade Savings
  const postDowngradeCost = calculateBaseMonthlyCost(
    recommendedModel,
    reqs,
    inTok,
    outTok
  );
  const downgradeSavings = Math.max(0, currentMonthlyCost - postDowngradeCost);

  // STEP 2: Prompt Caching Savings (computed on recommendedModel so we NEVER double-count)
  const postCachingCost = calculateWithCachingCost(
    recommendedModel,
    reqs,
    inTok,
    outTok,
    prefixShare
  );
  const cachingSavings = Math.max(0, postDowngradeCost - postCachingCost);

  // STEP 3: Batch Pricing Savings (applied to post-caching cost on batchable share)
  const batchSavings =
    postCachingCost * batchShare * recommendedModel.batchDiscount;
  const postBatchCost = Math.max(0, postCachingCost - batchSavings);

  // STEP 4: Smart Routing Savings (route easy share to cheapest budget model if recommendedModel is higher tier)
  const cheapestBudgetModel =
    [...MODELS]
      .filter((m) => m.qualityTier === "budget")
      .sort(
        (a, b) =>
          calculateBaseMonthlyCost(a, reqs, inTok, outTok) -
          calculateBaseMonthlyCost(b, reqs, inTok, outTok)
      )[0] ?? recommendedModel;

  const assumedEasyShare =
    input.qualityRequirement === "must stay frontier"
      ? 0
      : ROUTING_EASY_SHARE_BY_TASK[input.taskType];

  let routingSavings = 0;
  if (
    assumedEasyShare > 0 &&
    TIER_RANK[recommendedModel.qualityTier] > TIER_RANK["budget"] &&
    cheapestBudgetModel.id !== recommendedModel.id
  ) {
    // Compare post-batch per-request unit cost of recommendedModel vs budget routing target
    const budgetPostCache = calculateWithCachingCost(
      cheapestBudgetModel,
      reqs,
      inTok,
      outTok,
      prefixShare
    );
    const budgetPostBatch =
      budgetPostCache * (1 - batchShare * cheapestBudgetModel.batchDiscount);

    if (budgetPostBatch < postBatchCost) {
      routingSavings = (postBatchCost - budgetPostBatch) * assumedEasyShare;
    }
  }

  const optimizedMonthlyCost = Math.max(0, postBatchCost - routingSavings);

  // STEP 5: Meterline 20% Committed-Use Capacity Discount on top of optimized spend
  const meterlineCommittedSavings =
    optimizedMonthlyCost * METERLINE_COMMITTED_DISCOUNT;
  const withMeterlineMonthlyCost = Math.max(
    0,
    optimizedMonthlyCost - meterlineCommittedSavings
  );

  // Build top 3 options comparison list
  const topThreeModels = rankedCandidates.slice(0, 3);
  if (!topThreeModels.some((m) => m.id === currentModel.id) && topThreeModels.length < 3) {
    topThreeModels.push(currentModel);
  }

  const topThreeOptions: ModelOptionSummary[] = topThreeModels.map((m) => {
    const mBase = calculateBaseMonthlyCost(m, reqs, inTok, outTok);
    return {
      modelId: m.id,
      modelName: m.name,
      providerName: m.providerName,
      qualityTier: m.qualityTier,
      monthlyCost: round2(mBase),
      monthlySavingsVsCurrent: round2(Math.max(0, currentMonthlyCost - mBase)),
      tradeOff: buildTradeOffNote(m, currentModel, input.taskType),
    };
  });

  // Build clear 1-sentence reason
  let oneSentenceReason = "";
  if (recommendedModel.id !== currentModel.id) {
        oneSentenceReason = `Switching from ${currentModel.name} to ${recommendedModel.name} preserves ${recommendedModel.qualityTier}-tier quality for ${input.taskType} while cutting base token rates.`;
  } else if (cachingSavings + batchSavings + routingSavings > 0.5) {
    oneSentenceReason = `Keep ${currentModel.name} for quality, and unlock savings via prompt caching, batch scheduling, and lightweight request routing.`;
  } else {
    oneSentenceReason = `${currentModel.name} is already cost-optimal for your ${input.taskType} quality requirements and traffic profile.`;
  }

  return {
    lineId: input.id,
    label: input.label,
    currentModel,
    recommendedModel,
    currentMonthlyCost: round2(currentMonthlyCost),
    optimizedMonthlyCost: round2(optimizedMonthlyCost),
    withMeterlineMonthlyCost: round2(withMeterlineMonthlyCost),
    levers: {
      downgradeSavings: round2(downgradeSavings),
      cachingSavings: round2(cachingSavings),
      batchSavings: round2(batchSavings),
      routingSavings: round2(routingSavings),
      meterlineCommittedSavings: round2(meterlineCommittedSavings),
    },
    routingAssumedEasyShare: assumedEasyShare,
    routingTargetModel: cheapestBudgetModel,
    oneSentenceReason,
    topThreeOptions,
  };
}

export function generateCostReport(
  lines: WorkloadLineInput[]
): ReportSummary {
  const results = lines.map(optimizeWorkloadLine);

  const totalCurrentMonthly = round2(
    results.reduce((sum, r) => sum + r.currentMonthlyCost, 0)
  );
  const totalOptimizedMonthly = round2(
    results.reduce((sum, r) => sum + r.optimizedMonthlyCost, 0)
  );
  const totalWithMeterlineMonthly = round2(
    results.reduce((sum, r) => sum + r.withMeterlineMonthlyCost, 0)
  );

  const totalMonthlySavings = round2(
    Math.max(0, totalCurrentMonthly - totalOptimizedMonthly)
  );
  const totalAnnualSavings = round2(totalMonthlySavings * 12);

  const totalMonthlySavingsWithMeterline = round2(
    Math.max(0, totalCurrentMonthly - totalWithMeterlineMonthly)
  );
  const totalAnnualSavingsWithMeterline = round2(
    totalMonthlySavingsWithMeterline * 12
  );

  const leverTotals = {
    downgrade: round2(
      results.reduce((sum, r) => sum + r.levers.downgradeSavings, 0)
    ),
    caching: round2(
      results.reduce((sum, r) => sum + r.levers.cachingSavings, 0)
    ),
    batch: round2(results.reduce((sum, r) => sum + r.levers.batchSavings, 0)),
    routing: round2(
      results.reduce((sum, r) => sum + r.levers.routingSavings, 0)
    ),
    meterlineCommitted: round2(
      results.reduce((sum, r) => sum + r.levers.meterlineCommittedSavings, 0)
    ),
  };

  let ctaTier: ReportSummary["ctaTier"] = "moderate_savings";
  if (totalMonthlySavings >= 1000) {
    ctaTier = "high_savings_meterline";
  } else if (totalMonthlySavings < 50) {
    ctaTier = "already_efficient";
  }

  return {
    lines: results,
    totalCurrentMonthly,
    totalOptimizedMonthly,
    totalWithMeterlineMonthly,
    totalMonthlySavings,
    totalAnnualSavings,
    totalMonthlySavingsWithMeterline,
    totalAnnualSavingsWithMeterline,
    leverTotals,
    ctaTier,
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

