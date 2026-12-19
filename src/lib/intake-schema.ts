import { z } from "zod";
import { MODEL_MAP } from "./models";

export const TaskTypeEnum = z.enum([
  "chat",
  "classification/extraction",
  "summarisation",
  "code generation",
  "RAG/Q&A",
  "agentic/multi-step",
]);

export const QualityRequirementEnum = z.enum([
  "must stay frontier",
  "good enough is fine",
  "cheapest that works",
]);

export const InferredFieldKeyEnum = z.enum([
  "modelId",
  "requestsPerMonth",
  "avgInputTokens",
  "avgOutputTokens",
  "taskType",
  "qualityRequirement",
  "repeatedPrefixShare",
  "batchableShare",
]);

export const ParsedWorkloadLineSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(120),
  modelId: z
    .string()
    .refine((id) => Boolean(MODEL_MAP[id]), {
      message: "Unsupported modelId returned by AI intake",
    }),
  requestsPerMonth: z.number().min(0).max(10_000_000_000),
  avgInputTokens: z.number().min(1).max(10_000_000),
  avgOutputTokens: z.number().min(1).max(10_000_000),
  taskType: TaskTypeEnum,
  qualityRequirement: QualityRequirementEnum,
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  /** Lists any field names whose values were estimated/inferred rather than explicitly stated by the user */
  inferredFields: z.array(InferredFieldKeyEnum).default([]),
});

export const ParsedWorkloadResponseSchema = z.object({
  lines: z.array(ParsedWorkloadLineSchema).min(1).max(10),
  assumptionsSummary: z.string().max(500).optional(),
});

export type ParsedWorkloadLine = z.infer<typeof ParsedWorkloadLineSchema>;
export type ParsedWorkloadResponse = z.infer<typeof ParsedWorkloadResponseSchema>;

export function validateParsedWorkload(raw: unknown): {
  success: true;
  data: ParsedWorkloadResponse;
} | {
  success: false;
  error: string;
} {
  const result = ParsedWorkloadResponseSchema.safeParse(raw);
  if (!result.success) {
    const issueSummary = result.error.issues
      .map((i) => `${i.path.join(".") || "root"}: ${i.message}`)
      .join("; ");
    return {
      success: false,
      error: `Invalid workload JSON: ${issueSummary}`,
    };
  }
  return { success: true, data: result.data };
}
