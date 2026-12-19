"use client";

import React, { useState } from "react";
import WorkloadBuilder from "@/components/WorkloadBuilder";
import {
  generateCostReport,
  ReportSummary,
  WorkloadLineInput,
} from "@/lib/cost-engine";

export default function HomePage() {
  const [report, setReport] = useState<ReportSummary | null>(null);

  function handleCalculate(lines: WorkloadLineInput[]) {
    const computed = generateCostReport(lines);
    setReport(computed);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="space-y-8">
      <WorkloadBuilder onCalculate={handleCalculate} />

      {report && (
        <section
          aria-live="polite"
          className="rounded-2xl border-2 border-emerald-600 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                Instant Deterministic Preview
              </p>
              <h2 className="mt-1 text-3xl font-extrabold text-slate-900 sm:text-4xl">
                Save ${report.totalMonthlySavings.toLocaleString()}/mo{" "}
                <span className="text-lg font-semibold text-slate-600">
                  (${report.totalAnnualSavings.toLocaleString()}/yr)
                </span>
              </h2>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-600">
                Current Spend:{" "}
                <span className="font-semibold text-slate-900">
                  ${report.totalCurrentMonthly.toLocaleString()}/mo
                </span>
              </p>
              <p className="text-sm text-emerald-800">
                Optimized Spend:{" "}
                <span className="font-bold">
                  ${report.totalOptimizedMonthly.toLocaleString()}/mo
                </span>
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-600">
                1. Model Downgrades
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                ${report.leverTotals.downgrade.toLocaleString()}/mo
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-600">
                2. Prompt Caching
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                ${report.leverTotals.caching.toLocaleString()}/mo
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-600">
                3. Batch API (24h)
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                ${report.leverTotals.batch.toLocaleString()}/mo
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-600">
                4. Smart Routing
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                ${report.leverTotals.routing.toLocaleString()}/mo
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
