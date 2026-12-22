import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { WORKLOAD_PARSER_SYSTEM_PROMPT } from "@/lib/intake-prompt";
import { validateParsedWorkload } from "@/lib/intake-schema";
import {
  canSpendAiBudget,
  checkIpRateLimit,
  MAX_INPUT_CHARS,
  recordAiSpend,
} from "@/lib/rate-limit";

const responseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    lines: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          id: { type: SchemaType.STRING },
          label: { type: SchemaType.STRING },
          modelId: { type: SchemaType.STRING },
          requestsPerMonth: { type: SchemaType.NUMBER },
          avgInputTokens: { type: SchemaType.NUMBER },
          avgOutputTokens: { type: SchemaType.NUMBER },
          taskType: { type: SchemaType.STRING },
          qualityRequirement: { type: SchemaType.STRING },
          repeatedPrefixShare: { type: SchemaType.NUMBER },
          batchableShare: { type: SchemaType.NUMBER },
          inferredFields: {
            type: SchemaType.ARRAY,
            items: { type: SchemaType.STRING },
          },
        },
        required: [
          "id",
          "label",
          "modelId",
          "requestsPerMonth",
          "avgInputTokens",
          "avgOutputTokens",
          "taskType",
          "qualityRequirement",
          "repeatedPrefixShare",
          "batchableShare",
          "inferredFields",
        ],
      },
    },
    assumptionsSummary: { type: SchemaType.STRING },
  },
  required: ["lines"],
};

export async function POST(req: NextRequest) {
  try {
    // 1. IP Rate-Limit Guard
    const forwardedFor = req.headers.get("x-forwarded-for");
    const clientIp = forwardedFor ? forwardedFor.split(",")[0].trim() : "local";
    const rateCheck = checkIpRateLimit(clientIp);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: `Rate limit reached. Please wait ${rateCheck.retryAfterSeconds}s or use the manual workload form below.`,
          fallbackToManual: true,
        },
        { status: 429 }
      );
    }

    // 2. Hard $5/day Spend Cap Guard
    if (!canSpendAiBudget()) {
      return NextResponse.json(
        {
          error:
            "Daily AI intake spend cap ($5.00/day) reached. Please enter your workload directly in the manual form below.",
          fallbackToManual: true,
        },
        { status: 503 }
      );
    }

    // 3. Parse & Length-Check Request Body
    const body = await req.json();
    const description =
      typeof body?.description === "string" ? body.description.trim() : "";

    if (!description) {
      return NextResponse.json(
        { error: "Please enter a brief description of your LLM workload." },
        { status: 400 }
      );
    }

    if (description.length > MAX_INPUT_CHARS) {
      return NextResponse.json(
        {
          error: `Description is too long (${description.length}/${MAX_INPUT_CHARS} characters max). Please shorten it or use the manual form.`,
        },
        { status: 400 }
      );
    }

    // 4. Verify API Key Exists (graceful fallback if missing)
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "AI intake is currently unavailable (API key not configured). Please use the manual form below.",
          fallbackToManual: true,
        },
        { status: 503 }
      );
    }

    // 5. Call Gemini 3.5 Flash-Lite with Strict JSON Schema + Automatic Model Fallback
    const genAI = new GoogleGenerativeAI(apiKey);
    const candidateModels = [
      "gemini-3.5-flash-lite",
      "gemini-3.5-flash",
      "gemini-3-flash",
    ];

    let result = null;
    let lastModelError: unknown = null;

    for (const modelName of candidateModels) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          systemInstruction: WORKLOAD_PARSER_SYSTEM_PROMPT,
          generationConfig: {
            responseMimeType: "application/json",
            // @ts-expect-error Gemini SDK SchemaType structural match
            responseSchema,
            temperature: 0.1,
            maxOutputTokens: 1200,
          },
        });

        result = await model.generateContent(
          `Parse this AI workload description into structured JSON:\n\n${description}`
        );
        break;
      } catch (err) {
        lastModelError = err;
        console.warn(`Gemini model ${modelName} failed, trying fallback:`, err);
      }
    }

    if (!result) {
      throw lastModelError ?? new Error("All Gemini fallback models failed.");
    }

    const responseText = result.response.text();
    const usage = result.response.usageMetadata;
    recordAiSpend(
      usage?.promptTokenCount ?? 500,
      usage?.candidatesTokenCount ?? 300
    );

    // 6. Parse & Validate with Strict Zod Schema
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(responseText);
    } catch {
      return NextResponse.json(
        {
          error:
            "AI returned malformed JSON. Switched to manual form so you can enter your numbers directly.",
          fallbackToManual: true,
        },
        { status: 422 }
      );
    }

    const validated = validateParsedWorkload(parsedJson);
    if (!validated.success) {
      return NextResponse.json(
        {
          error: `AI output failed validation (${validated.error}). Please enter your workload manually below.`,
          fallbackToManual: true,
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      lines: validated.data.lines,
      assumptionsSummary:
        validated.data.assumptionsSummary ??
        "Highlighted fields were estimated from your description—please review and adjust before calculating.",
    });
  } catch (err) {
    console.error("AI intake error:", err);
    return NextResponse.json(
      {
        error:
          "AI intake hit a temporary error. Please fill in your workload directly in the manual form below.",
        fallbackToManual: true,
      },
      { status: 500 }
    );
  }
}
