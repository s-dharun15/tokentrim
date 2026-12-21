import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupabaseAdmin } from "@/lib/supabase";
import { ReportSummary } from "@/lib/cost-engine";

export const dynamic = "force-dynamic";

interface SharedReportPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: SharedReportPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("reports")
      .select("summary")
      .eq("slug", slug)
      .single();

    const report = data?.summary as ReportSummary | undefined;
    if (!report) {
      return { title: "Shared Report — TokenTrim" };
    }

    const monthly = Math.round(report.totalMonthlySavings).toLocaleString();
    const annual = Math.round(report.totalAnnualSavings).toLocaleString();
    const pct =
      report.totalCurrentMonthly > 0
        ? Math.round(
            (report.totalMonthlySavings / report.totalCurrentMonthly) * 100
          )
        : 0;

    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL ||
      (process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000");

    const ogUrl = `${baseUrl}/api/og?monthly=${encodeURIComponent(
      monthly
    )}&annual=${encodeURIComponent(annual)}&pct=${pct}&lines=${
      report.lines.length
    }`;

    const title = `Save $${monthly}/mo ($${annual}/yr) on LLM APIs — TokenTrim`;
    const description = `Verified ${pct}% LLM spend reduction across ${report.lines.length} workload(s) with zero double-counting.`;

    return {
      title,
      description,
      openGraph: {
        siteName: "TokenTrim",
        title,
        description,
        type: "website",
        images: [{ url: ogUrl, width: 1200, height: 630, alt: title }],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [ogUrl],
      },
    };
  } catch {
    return { title: "Shared Report — TokenTrim" };
  }
}

export default async function SharedReportPage({
  params,
}: SharedReportPageProps) {
  const { slug } = await params;

  if (!slug || !/^[a-zA-Z0-9_-]{4,32}$/.test(slug)) {
    notFound();
  }

  let report: ReportSummary | null = null;

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("reports")
      .select("summary")
      .eq("slug", slug)
      .single();

    if (error || !data?.summary) {
      notFound();
    }

    report = data.summary as ReportSummary;
  } catch {
    notFound();
  }

  const savingsPercent =
    report.totalCurrentMonthly > 0
      ? Math.round(
          (report.totalMonthlySavings / report.totalCurrentMonthly) * 1000
        ) / 10
      : 0;

  return (
    <div className="space-y-8">
      {/* Shared Report Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
            Shared TokenTrim Report • Privacy-Safe (Zero PII)
          </span>
          <p className="mt-1 text-sm text-slate-600">
            Calculated deterministically using verified 2026 provider list prices.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-700 focus:outline-none"
        >
          Run Your Own Stack →
        </Link>
      </div>

      {/* Main Savings Card */}
      <section className="rounded-2xl border-2 border-emerald-600 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Projected LLM API Savings
            </p>
            <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              ${report.totalMonthlySavings.toLocaleString()}/mo
            </h1>
            <p className="mt-1 text-lg font-semibold text-emerald-800">
              ${report.totalAnnualSavings.toLocaleString()}/yr saved (
              {savingsPercent}% reduction)
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:min-w-[260px]">
            <div>
              <p className="text-xs font-medium text-slate-600">Current Spend</p>
              <p className="mt-0.5 text-xl font-bold text-slate-900">
                ${report.totalCurrentMonthly.toLocaleString()}/mo
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-emerald-800">
                Optimized Spend
              </p>
              <p className="mt-0.5 text-xl font-bold text-emerald-800">
                ${report.totalOptimizedMonthly.toLocaleString()}/mo
              </p>
            </div>
          </div>
        </div>

        {/* 5 Levers Summary */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs font-semibold text-slate-700">
              1. Model Downgrades
            </p>
            <p className="mt-1 text-lg font-extrabold text-slate-900">
              ${report.leverTotals.downgrade.toLocaleString()}/mo
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs font-semibold text-slate-700">
              2. Prompt Caching
            </p>
            <p className="mt-1 text-lg font-extrabold text-slate-900">
              ${report.leverTotals.caching.toLocaleString()}/mo
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs font-semibold text-slate-700">
              3. 24h Batch API
            </p>
            <p className="mt-1 text-lg font-extrabold text-slate-900">
              ${report.leverTotals.batch.toLocaleString()}/mo
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs font-semibold text-slate-700">
              4. Smart Routing
            </p>
            <p className="mt-1 text-lg font-extrabold text-slate-900">
              ${report.leverTotals.routing.toLocaleString()}/mo
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs font-semibold text-slate-700">
              5. Meterline 20%
            </p>
            <p className="mt-1 text-lg font-extrabold text-slate-900">
              ${report.leverTotals.meterlineCommitted.toLocaleString()}/mo
            </p>
          </div>
        </div>
      </section>

      {/* Per-Workload Summary */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          Workload Breakdown ({report.lines.length}{" "}
          {report.lines.length === 1 ? "line" : "lines"})
        </h2>
        {report.lines.map((line) => (
          <div
            key={line.lineId}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <div>
              <p className="font-bold text-slate-900">{line.label}</p>
              <p className="text-sm text-slate-600">
                {line.currentModel.name} →{" "}
                <strong className="text-emerald-800">
                  {line.recommendedModel.name}
                </strong>
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold text-emerald-800">
                ${line.currentMonthlyCost.toLocaleString()} → $
                {line.optimizedMonthlyCost.toLocaleString()}/mo
              </p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
