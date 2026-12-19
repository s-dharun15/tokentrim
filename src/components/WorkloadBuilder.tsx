"use client";

import React, { useEffect, useState } from "react";
import {
  MODELS,
  PROVIDERS,
  QualityRequirement,
  TaskType,
} from "@/lib/models";
import { WorkloadLineInput } from "@/lib/cost-engine";
import { InferredFieldKeyEnum } from "@/lib/intake-schema";
import { z } from "zod";

type InferredField = z.infer<typeof InferredFieldKeyEnum>;

export interface EditableWorkloadLine extends WorkloadLineInput {
  inferredFields?: InferredField[];
}

interface WorkloadBuilderProps {
  onCalculate: (lines: WorkloadLineInput[]) => void;
}

const STORAGE_KEY = "tokentrim_saved_workloads_v1";

const TASK_TYPES: { value: TaskType; label: string }[] = [
  { value: "chat", label: "Chat / Conversational Assistant" },
  {
    value: "classification/extraction",
    label: "Classification / Structured Extraction",
  },
  { value: "summarisation", label: "Summarisation" },
  { value: "code generation", label: "Code Generation" },
  { value: "RAG/Q&A", label: "RAG / Document Q&A" },
  { value: "agentic/multi-step", label: "Agentic / Multi-Step Tool Use" },
];

const QUALITY_OPTIONS: {
  value: QualityRequirement;
  label: string;
  hint: string;
}[] = [
  {
    value: "must stay frontier",
    label: "Must stay frontier",
    hint: "Strict flagship accuracy; disables budget smart-routing",
  },
  {
    value: "good enough is fine",
    label: "Good enough is fine",
    hint: "Balanced production quality (mid-tier eligible)",
  },
  {
    value: "cheapest that works",
    label: "Cheapest that works",
    hint: "Maximum savings while respecting task safety floor",
  },
];

function createEmptyLine(
  index: number,
  isInitial = false
): EditableWorkloadLine {
  return {
    id: isInitial ? `line-initial-${index}` : `line-${Date.now()}-${index}`,
    label: index === 1 ? "Primary AI Feature" : `AI Feature #${index}`,
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 100000,
    avgInputTokens: 1200,
    avgOutputTokens: 350,
    taskType: "chat",
    qualityRequirement: "good enough is fine",
    repeatedPrefixShare: 0.5,
    batchableShare: 0,
    inferredFields: [],
  };
}

const SAMPLE_WORKLOADS: EditableWorkloadLine[] = [
  {
    id: "sample-1",
    label: "Customer Support RAG Bot",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 250000,
    avgInputTokens: 2400,
    avgOutputTokens: 400,
    taskType: "RAG/Q&A",
    qualityRequirement: "good enough is fine",
    repeatedPrefixShare: 0.75,
    batchableShare: 0,
    inferredFields: [],
  },
  {
    id: "sample-2",
    label: "Ticket Intent & Tag Classifier",
    modelId: "claude-opus-5-5",
    requestsPerMonth: 600000,
    avgInputTokens: 800,
    avgOutputTokens: 120,
    taskType: "classification/extraction",
    qualityRequirement: "cheapest that works",
    repeatedPrefixShare: 0.4,
    batchableShare: 0.3,
    inferredFields: [],
  },
  {
    id: "sample-3",
    label: "Nightly Call Transcript Summariser",
    modelId: "gemini-4-neon",
    requestsPerMonth: 80000,
    avgInputTokens: 4500,
    avgOutputTokens: 600,
    taskType: "summarisation",
    qualityRequirement: "good enough is fine",
    repeatedPrefixShare: 0.2,
    batchableShare: 0.9,
    inferredFields: [],
  },
];

export default function WorkloadBuilder({ onCalculate }: WorkloadBuilderProps) {
  const [aiEnabled, setAiEnabled] = useState<boolean>(true);
  const [plainText, setPlainText] = useState<string>("");
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [aiMessage, setAiMessage] = useState<{
    type: "info" | "error";
    text: string;
  } | null>(null);
  const [needsReview, setNeedsReview] = useState<boolean>(false);

  const [lines, setLines] = useState<EditableWorkloadLine[]>([
    createEmptyLine(1, true),
  ]);
  const [hydrated, setHydrated] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLines(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore storage quota errors
    }
  }, [lines, hydrated]);

  async function handleParsePlainEnglish(e: React.FormEvent) {
    e.preventDefault();
    if (!plainText.trim()) {
      setAiMessage({
        type: "error",
        text: "Please describe your AI usage first (or turn AI off to fill the form manually).",
      });
      return;
    }

    setIsParsing(true);
    setAiMessage(null);

    try {
      const res = await fetch("/api/parse-workload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: plainText }),
      });

      const data = await res.json();

      if (!res.ok || data.fallbackToManual) {
        setAiMessage({
          type: "error",
          text:
            data.error ||
            "AI intake could not parse your text. Please fill in or adjust your workload manually below.",
        });
        if (data.fallbackToManual) {
          setAiEnabled(false);
        }
        return;
      }

      if (Array.isArray(data.lines) && data.lines.length > 0) {
        setLines(data.lines);
        setNeedsReview(true);
        setAiMessage({
          type: "info",
          text:
            data.assumptionsSummary ||
            "AI extracted your workloads below. Fields highlighted in amber were estimated—please review before calculating.",
        });
      }
    } catch {
      setAiMessage({
        type: "error",
        text: "Network error reaching AI intake. Switched to manual entry below.",
      });
      setAiEnabled(false);
    } finally {
      setIsParsing(false);
    }
  }

  function updateLine<K extends keyof EditableWorkloadLine>(
    index: number,
    field: K,
    value: EditableWorkloadLine[K]
  ) {
    setLines((prev) =>
      prev.map((line, idx) => {
        if (idx !== index) return line;
        const remainingInferred = (line.inferredFields || []).filter(
          (f) => f !== field
        );
        return {
          ...line,
          [field]: value,
          inferredFields: remainingInferred,
        };
      })
    );
  }

  function addLine() {
    if (lines.length >= 10) return;
    setLines((prev) => [...prev, createEmptyLine(prev.length + 1)]);
  }

  function removeLine(index: number) {
    if (lines.length <= 1) return;
    setLines((prev) => prev.filter((_, idx) => idx !== index));
  }

  function loadSample() {
    setLines(SAMPLE_WORKLOADS);
    setNeedsReview(false);
    setAiMessage({
      type: "info",
      text: "Loaded a realistic 3-workload SaaS stack. Click 'Calculate My Savings' to see the breakdown!",
    });
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNeedsReview(false);
    onCalculate(lines);
  }

  function isFieldInferred(line: EditableWorkloadLine, field: InferredField) {
    return Boolean(line.inferredFields?.includes(field));
  }

  return (
    <div className="space-y-8">
      {/* Hero Intro */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Find out how much you are overpaying for LLM APIs
            </h1>
            <p className="mt-2 text-base text-slate-600">
              Compare 18 verified models across OpenAI, Anthropic, Google,
              Mistral, DeepSeek, and Groq—with zero double-counting across
              downgrades, prompt caching, batching, and smart routing.
            </p>
          </div>
          <button
            type="button"
            onClick={loadSample}
            className="shrink-0 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-100 focus:ring-2 focus:ring-emerald-700 focus:outline-none"
          >
            Load Sample Stack
          </button>
        </div>

        {/* Optional Plain-English AI Intake Box */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Option A: Describe your stack in plain English (Optional)
              </h2>
              <p className="text-xs text-slate-600">
                AI parses your description into structured rows for you to
                review—all cost math remains 100% deterministic.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setAiEnabled((prev) => !prev)}
              aria-pressed={!aiEnabled}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 focus:ring-2 focus:ring-emerald-700 focus:outline-none"
            >
              {aiEnabled ? "Turn AI off" : "Turn AI on"}
            </button>
          </div>

          {aiEnabled ? (
            <form onSubmit={handleParsePlainEnglish} className="mt-3 space-y-3">
              <div>
                <label htmlFor="plain-english-input" className="sr-only">
                  Describe your LLM workloads in plain English
                </label>
                <textarea
                  id="plain-english-input"
                  rows={3}
                  maxLength={1500}
                  value={plainText}
                  onChange={(e) => setPlainText(e.target.value)}
                                    placeholder='Example: "We run a customer support RAG chatbot on GPT-6.3 Astra handling 200,000 requests/month with a 2,000-token static system prompt and 400 output tokens, plus a nightly summarisation job on Claude Opus 5.5 for 50,000 docs/month."'
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-600">
                  Guessed values will be highlighted in amber for your review.{" "}
                  <span className="font-mono">({plainText.length}/1500)</span>
                </span>
                <button
                  type="submit"
                  disabled={isParsing}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50 focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                >
                  {isParsing
                    ? "Parsing workload..."
                    : "Auto-Fill Form from Description"}
                </button>
              </div>
            </form>
          ) : (
            <p className="mt-2 text-xs text-slate-600">
              AI intake is turned off. Enter your workload rows directly below.
            </p>
          )}

          {aiMessage && (
            <div
              role="status"
              className={`mt-3 rounded-lg border p-3 text-sm ${
                aiMessage.type === "error"
                  ? "border-rose-200 bg-rose-50 text-rose-800"
                  : "border-amber-300 bg-amber-50 text-amber-900"
              }`}
            >
              {aiMessage.text}
            </div>
          )}
        </div>
      </section>

      {needsReview && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <p className="font-semibold">
            Review AI-Estimated Numbers Before Calculating
          </p>
          <p className="mt-0.5 text-amber-900">
            Fields outlined in amber were inferred from your description.
            Confirm or adjust them below, then click{" "}
            <strong>Calculate My Savings</strong>.
          </p>
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            Your LLM Workloads ({lines.length}/10)
          </h2>
          <button
            type="button"
            onClick={addLine}
            disabled={lines.length >= 10}
            className="rounded-lg border border-emerald-700 bg-emerald-50 px-3.5 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-50 focus:ring-2 focus:ring-emerald-700 focus:outline-none"
          >
            + Add Workload Line
          </button>
        </div>

        <div className="space-y-5">
          {lines.map((line, idx) => (
            <div
              key={line.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="min-w-[200px] flex-1">
                  <label
                    htmlFor={`label-${line.id}`}
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                  >
                    Workload #{idx + 1} Name
                  </label>
                  <input
                    id={`label-${line.id}`}
                    type="text"
                    required
                    value={line.label}
                    onChange={(e) => updateLine(idx, "label", e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-base font-semibold text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                  />
                </div>

                {lines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLine(idx)}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 focus:ring-2 focus:ring-rose-600 focus:outline-none"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`model-${line.id}`}
                      className="text-sm font-medium text-slate-800"
                    >
                      Current Model
                    </label>
                    {isFieldInferred(line, "modelId") && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">
                        AI guessed
                      </span>
                    )}
                  </div>
                  <select
                    id={`model-${line.id}`}
                    value={line.modelId}
                    onChange={(e) => updateLine(idx, "modelId", e.target.value)}
                    className={`mt-1 w-full rounded-lg border bg-white px-3 py-2.5 text-base text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-700 focus:outline-none ${
                      isFieldInferred(line, "modelId")
                        ? "border-amber-400 bg-amber-50/40"
                        : "border-slate-300"
                    }`}
                  >
                    {PROVIDERS.map((provider) => (
                      <optgroup key={provider.id} label={provider.name}>
                        {MODELS.filter((m) => m.provider === provider.id).map(
                          (m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} (${m.inputPer1M}/${m.outputPer1M} per 1M)
                            </option>
                          )
                        )}
                      </optgroup>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`reqs-${line.id}`}
                      className="text-sm font-medium text-slate-800"
                    >
                      Requests / Month
                    </label>
                    {isFieldInferred(line, "requestsPerMonth") && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">
                        AI guessed
                      </span>
                    )}
                  </div>
                  <input
                    id={`reqs-${line.id}`}
                    type="number"
                    min={0}
                    step={1}
                    required
                    value={line.requestsPerMonth}
                    onChange={(e) =>
                      updateLine(
                        idx,
                        "requestsPerMonth",
                        Math.max(0, Number(e.target.value))
                      )
                    }
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-base text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-700 focus:outline-none ${
                      isFieldInferred(line, "requestsPerMonth")
                        ? "border-amber-400 bg-amber-50/40"
                        : "border-slate-300"
                    }`}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`task-${line.id}`}
                      className="text-sm font-medium text-slate-800"
                    >
                      Task Type
                    </label>
                    {isFieldInferred(line, "taskType") && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">
                        AI guessed
                      </span>
                    )}
                  </div>
                  <select
                    id={`task-${line.id}`}
                    value={line.taskType}
                    onChange={(e) =>
                      updateLine(idx, "taskType", e.target.value as TaskType)
                    }
                    className={`mt-1 w-full rounded-lg border bg-white px-3 py-2.5 text-base text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-700 focus:outline-none ${
                      isFieldInferred(line, "taskType")
                        ? "border-amber-400 bg-amber-50/40"
                        : "border-slate-300"
                    }`}
                  >
                    {TASK_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`in-tok-${line.id}`}
                                            className="text-sm font-medium text-slate-800"
                    >
                      Avg Input Tokens / Req
                    </label>
                    {isFieldInferred(line, "avgInputTokens") && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">
                        AI guessed
                      </span>
                    )}
                  </div>
                  <input
                    id={`in-tok-${line.id}`}
                    type="number"
                    min={1}
                    step={1}
                    required
                    value={line.avgInputTokens}
                    onChange={(e) =>
                      updateLine(
                        idx,
                        "avgInputTokens",
                        Math.max(1, Number(e.target.value))
                      )
                    }
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-base text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-700 focus:outline-none ${
                      isFieldInferred(line, "avgInputTokens")
                        ? "border-amber-400 bg-amber-50/40"
                        : "border-slate-300"
                    }`}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`out-tok-${line.id}`}
                      className="text-sm font-medium text-slate-800"
                    >
                      Avg Output Tokens / Req
                    </label>
                    {isFieldInferred(line, "avgOutputTokens") && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">
                        AI guessed
                      </span>
                    )}
                  </div>
                  <input
                    id={`out-tok-${line.id}`}
                    type="number"
                    min={1}
                    step={1}
                    required
                    value={line.avgOutputTokens}
                    onChange={(e) =>
                      updateLine(
                        idx,
                        "avgOutputTokens",
                        Math.max(1, Number(e.target.value))
                      )
                    }
                    className={`mt-1 w-full rounded-lg border px-3 py-2 text-base text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-700 focus:outline-none ${
                      isFieldInferred(line, "avgOutputTokens")
                        ? "border-amber-400 bg-amber-50/40"
                        : "border-slate-300"
                    }`}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`quality-${line.id}`}
                      className="text-sm font-medium text-slate-800"
                    >
                      Quality Requirement
                    </label>
                    {isFieldInferred(line, "qualityRequirement") && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">
                        AI guessed
                      </span>
                    )}
                  </div>
                  <select
                    id={`quality-${line.id}`}
                    value={line.qualityRequirement}
                    onChange={(e) =>
                      updateLine(
                        idx,
                        "qualityRequirement",
                        e.target.value as QualityRequirement
                      )
                    }
                    className={`mt-1 w-full rounded-lg border bg-white px-3 py-2.5 text-base text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-700 focus:outline-none ${
                      isFieldInferred(line, "qualityRequirement")
                        ? "border-amber-400 bg-amber-50/40"
                        : "border-slate-300"
                    }`}
                  >
                    {QUALITY_OPTIONS.map((q) => (
                      <option key={q.value} value={q.value}>
                        {q.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 border-t border-slate-100 pt-4 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`prefix-${line.id}`}
                      className="text-sm font-medium text-slate-800"
                    >
                      Repeated System Prefix:{" "}
                      <span className="font-bold text-emerald-800">
                        {Math.round(line.repeatedPrefixShare * 100)}%
                      </span>
                    </label>
                    {isFieldInferred(line, "repeatedPrefixShare") && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">
                        AI guessed
                      </span>
                    )}
                  </div>
                  <input
                    id={`prefix-${line.id}`}
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(line.repeatedPrefixShare * 100)}
                    onChange={(e) =>
                      updateLine(
                        idx,
                        "repeatedPrefixShare",
                        Number(e.target.value) / 100
                      )
                    }
                    className="mt-2 h-2 w-full cursor-pointer accent-emerald-600"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Share of input tokens eligible for prompt caching
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`batch-${line.id}`}
                      className="text-sm font-medium text-slate-800"
                    >
                      Can Wait up to 24h (Batch API):{" "}
                      <span className="font-bold text-emerald-800">
                        {Math.round(line.batchableShare * 100)}%
                      </span>
                    </label>
                    {isFieldInferred(line, "batchableShare") && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">
                        AI guessed
                      </span>
                    )}
                  </div>
                  <input
                    id={`batch-${line.id}`}
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(line.batchableShare * 100)}
                    onChange={(e) =>
                      updateLine(
                        idx,
                        "batchableShare",
                        Number(e.target.value) / 100
                      )
                    }
                    className="mt-2 h-2 w-full cursor-pointer accent-emerald-600"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Async jobs eligible for 50% off 24-hour batch pricing
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row">
          <p className="text-sm text-slate-600">
            {needsReview
              ? "Reviewed the amber fields? Run the deterministic cost engine now."
              : "All calculations use verified 2026 provider rates with zero double-counting."}
          </p>
          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-600 px-6 py-3 text-base font-bold text-white shadow-xs transition hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 focus:outline-none sm:w-auto"
          >
            Calculate My Savings →
          </button>
        </div>
      </form>
    </div>
  );
}


