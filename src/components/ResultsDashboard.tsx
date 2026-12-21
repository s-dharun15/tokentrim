"use client";

import React, { useState } from "react";
import { ReportSummary } from "@/lib/cost-engine";

interface ResultsDashboardProps {
  report: ReportSummary;
  onEditInputs: () => void;
}

export default function ResultsDashboard({
  report,
  onEditInputs,
}: ResultsDashboardProps) {
  const [alertEmail, setAlertEmail] = useState("");
  const [ctaSubmitting, setCtaSubmitting] = useState(false);
  const [ctaSubmitted, setCtaSubmitted] = useState(false);
  const [ctaError, setCtaError] = useState<string | null>(null);

  const [shareSlug, setShareSlug] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [copiedShareUrl, setCopiedShareUrl] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const [copiedChecklist, setCopiedChecklist] = useState(false);

  const savingsPercent =
    report.totalCurrentMonthly > 0
      ? Math.round(
          (report.totalMonthlySavings / report.totalCurrentMonthly) * 1000
        ) / 10
      : 0;

  const totalWithMeterlineSavings =
    Math.round(
      (report.totalCurrentMonthly - report.totalWithMeterlineMonthly) * 100
    ) / 100;

  const leverBars = [
    {
      label: "1. Model Downgrades",
      amount: report.leverTotals.downgrade,
      color: "bg-emerald-600",
      hint: "Right-sizing to quality-verified models",
    },
    {
      label: "2. Prompt Caching",
      amount: report.leverTotals.caching,
      color: "bg-teal-600",
      hint: "90% discount on repeated system prefixes",
    },
    {
      label: "3. 24h Batch API",
      amount: report.leverTotals.batch,
      color: "bg-cyan-600",
      hint: "50% discount on async workloads",
    },
    {
      label: "4. Smart Routing",
      amount: report.leverTotals.routing,
      color: "bg-sky-600",
      hint: "Routing routine queries to fast budget models",
    },
    {
      label: "5. Meterline Committed (20%)",
      amount: report.leverTotals.meterlineCommitted,
      color: "bg-indigo-600",
      hint: "Assumed flat 20% committed-capacity discount on top",
    },
  ];

  const maxBarValue = Math.max(1, ...leverBars.map((b) => b.amount));

  async function ensureShareSlug(): Promise<string | null> {
    if (shareSlug) return shareSlug;
    setIsSharing(true);
    setShareError(null);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary: report }),
      });
      const data = await res.json();
      if (!res.ok || !data.slug) {
        setShareError(data.error || "Could not create shareable link.");
        return null;
      }
      setShareSlug(data.slug);
      return data.slug as string;
    } catch {
      setShareError("Network error while creating shareable link.");
      return null;
    } finally {
      setIsSharing(false);
    }
  }

  async function handleCopyShareLink() {
    const slug = await ensureShareSlug();
    if (!slug) return;
    const url = `${window.location.origin}/r/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShareUrl(true);
      setTimeout(() => setCopiedShareUrl(false), 3000);
    } catch {
      setCopiedShareUrl(true);
    }
  }

  async function handleCopyMarkdownChecklist() {
    const linesMd = report.lines
      .map(
        (l) =>
          `- [ ] **${l.label}**: Migrate \`${l.currentModel.name}\` → \`${l.recommendedModel.name}\` ($${l.currentMonthlyCost.toLocaleString()}/mo → $${l.optimizedMonthlyCost.toLocaleString()}/mo)`
      )
      .join("\n");

    const md = `## TokenTrim LLM Cost Optimization Plan\n- **Projected Savings:** $${report.totalMonthlySavings.toLocaleString()}/mo ($${report.totalAnnualSavings.toLocaleString()}/yr, ${savingsPercent}% reduction)\n- **Lever Breakdown:** Downgrades $${report.leverTotals.downgrade.toLocaleString()}/mo | Caching $${report.leverTotals.caching.toLocaleString()}/mo | 24h Batch $${report.leverTotals.batch.toLocaleString()}/mo | Smart Routing $${report.leverTotals.routing.toLocaleString()}/mo\n\n### Action Checklist\n${linesMd}`;

    try {
      await navigator.clipboard.writeText(md);
      setCopiedChecklist(true);
      setTimeout(() => setCopiedChecklist(false), 3000);
    } catch {
      setCopiedChecklist(true);
    }
  }

  async function handleCtaSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!alertEmail.trim() || ctaSubmitting) return;

    setCtaSubmitting(true);
    setCtaError(null);

    try {
      const slug = await ensureShareSlug();
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: alertEmail.trim(),
          ctaTier: report.ctaTier,
          monthlySavings: report.totalMonthlySavings,
          annualSavings: report.totalAnnualSavings,
          reportSlug: slug,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCtaError(data.error || "Failed to send report email.");
        return;
      }
      setCtaSubmitted(true);
    } catch {
      setCtaError("Network error sending report email. Please try again.");
    } finally {
      setCtaSubmitting(false);
    }
  }

  return (
    <section aria-label="Optimization Results Dashboard" className="space-y-8">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onEditInputs}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 focus:ring-2 focus:ring-emerald-700 focus:outline-none"
        >
          ← Edit Workloads &amp; Assumptions
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyMarkdownChecklist}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus:ring-2 focus:ring-emerald-700 focus:outline-none"
          >
            {copiedChecklist ? "Copied Markdown ✓" : "Copy Engineering Checklist"}
          </button>

          {shareSlug && (
            <a
              href={`/r/${shareSlug}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Open /r/{shareSlug} ↗
            </a>
          )}

          <button
            type="button"
            onClick={handleCopyShareLink}
            disabled={isSharing}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50 focus:ring-2 focus:ring-emerald-700 focus:outline-none"
          >
            {isSharing
              ? "Creating Link..."
              : copiedShareUrl
                ? "Copied Privacy-Safe Link ✓"
                : "Share Public Report Link"}
          </button>
        </div>
      </div>

      {shareError && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
          {shareError}
        </p>
      )}

      {/* Hero Headline Savings Card */}
      <div className="rounded-2xl border-2 border-emerald-600 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Projected Monthly &amp; Annual Savings
            </p>
            <h2 className="mt-1 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              ${report.totalMonthlySavings.toLocaleString()}/mo
            </h2>
            <p className="mt-1 text-lg font-semibold text-emerald-800">
              ${report.totalAnnualSavings.toLocaleString()}/yr saved (
              {savingsPercent}% reduction)
            </p>
            <p className="mt-2 text-sm text-slate-600">
              With Meterline&apos;s assumed 20% committed capacity discount on
              top:{" "}
              <strong className="text-slate-900">
                ${totalWithMeterlineSavings.toLocaleString()}/mo
              </strong>{" "}
              (${report.totalWithMeterlineMonthly.toLocaleString()}/mo final spend)
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:min-w-[280px]">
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

        {/* All 5 Lever Cards */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {leverBars.map((lever) => (
            <div
              key={lever.label}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3.5"
            >
              <p className="text-xs font-semibold text-slate-700">
                {lever.label}
              </p>
              <p className="mt-1 text-lg font-extrabold text-slate-900">
                ${lever.amount.toLocaleString()}/mo
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">{lever.hint}</p>
            </div>
                      ))}
        </div>
      </div>

      {/* Visual Savings Breakdown Bar Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h3 className="text-lg font-bold text-slate-900">
          Savings Breakdown by Optimization Lever
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Applied sequentially (Downgrade → Caching → Batch → Routing →
          Meterline 20%) so discounts never double-count.
        </p>

        <div className="mt-5 space-y-4">
          {leverBars.map((lever) => {
            const widthPercent = Math.min(
              100,
              Math.round((lever.amount / maxBarValue) * 100)
            );
            return (
              <div key={lever.label}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-800">
                    {lever.label}
                  </span>
                  <span className="font-mono font-bold text-slate-900">
                    ${lever.amount.toLocaleString()}/mo
                  </span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${lever.color}`}
                    style={{
                      width: `${lever.amount > 0 ? Math.max(3, widthPercent) : 0}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Per-Workload Breakdown & Top-3 Model Options */}
      <div className="space-y-5">
        <h3 className="text-lg font-bold text-slate-900">
          Per-Workload Recommendations &amp; Top-3 Model Alternatives
        </h3>

        {report.lines.map((line) => {
          const lineSavings =
            Math.round(
              (line.currentMonthlyCost - line.optimizedMonthlyCost) * 100
            ) / 100;

          return (
            <div
              key={line.lineId}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    {line.label}
                  </h4>
                  <p className="text-sm text-slate-600">
                    {line.currentModel.name} →{" "}
                    <strong className="text-emerald-800">
                      {line.recommendedModel.name}
                    </strong>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-base font-extrabold text-emerald-800">
                    Save ${lineSavings.toLocaleString()}/mo
                  </p>
                  <p className="text-xs text-slate-500">
                    ${line.currentMonthlyCost.toLocaleString()} → $
                    {line.optimizedMonthlyCost.toLocaleString()}/mo
                  </p>
                </div>
              </div>

              {line.topThreeOptions[0]?.tradeOff && (
                <p className="mt-3 text-sm text-slate-700">
                  {line.topThreeOptions[0].tradeOff}
                </p>
              )}

              {/* Top-3 Model Options Table */}
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-2 pr-4">Rank &amp; Model</th>
                      <th className="py-2 pr-4">Quality Tier</th>
                      <th className="py-2 pr-4">Est. Monthly Spend</th>
                      <th className="py-2">Why It Fits</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {line.topThreeOptions.map((opt, idx) => (
                      <tr key={opt.modelId}>
                        <td className="py-2.5 pr-4 font-semibold text-slate-900">
                          #{idx + 1} {opt.modelName}
                        </td>
                        <td className="py-2.5 pr-4 capitalize text-slate-700">
                          {opt.qualityTier}
                        </td>
                        <td className="py-2.5 pr-4 font-mono font-semibold text-emerald-800">
                          ${opt.monthlyCost.toLocaleString()}/mo
                        </td>
                        <td className="py-2.5 text-slate-600">
                          {opt.tradeOff}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      {ctaError && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-800">
          {ctaError}
        </p>
      )}

      {/* Dynamic CTA Card Based on ctaTier */}
      {report.ctaTier === "high_savings_meterline" && (
        <div className="rounded-2xl border-2 border-emerald-700 bg-emerald-950 p-6 text-white shadow-md sm:p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            High-Impact Optimization Opportunity (&gt;$1,000/mo)
          </p>
          <h3 className="mt-1 text-2xl font-extrabold sm:text-3xl">
            Unlock ${totalWithMeterlineSavings.toLocaleString()}/mo in Verified
            Savings with Meterline
          </h3>
          <p className="mt-2 max-w-2xl text-sm text-emerald-100">
            At your volume, Meterline&apos;s smart router + 20% committed
            capacity rates can cut your bill immediately with zero code rewrites
            and automatic failover across providers.
          </p>

          {!ctaSubmitted ? (
            <form
              onSubmit={handleCtaSubmit}
              className="mt-5 flex flex-col gap-3 sm:flex-row sm:max-w-lg"
            >
              <label htmlFor="cta-email-high" className="sr-only">
                Work email for Meterline onboarding call
              </label>
              <input
                id="cta-email-high"
                type="email"
                required
                value={alertEmail}
                onChange={(e) => setAlertEmail(e.target.value)}
                placeholder="you@company.com"
                className="flex-1 rounded-xl border border-emerald-700 bg-emerald-900/70 px-4 py-3 text-base text-white placeholder:text-emerald-300 focus:ring-2 focus:ring-emerald-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={ctaSubmitting}
                className="rounded-xl bg-emerald-500 px-5 py-3 text-base font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50 focus:ring-2 focus:ring-white focus:outline-none"
              >
                {ctaSubmitting ? "Sending..." : "Email Report & Book Call →"}
              </button>
            </form>
          ) : (
            <p className="mt-4 rounded-xl border border-emerald-700 bg-emerald-900/60 p-3.5 text-sm font-medium text-emerald-100">
              Sent! Check <strong>{alertEmail}</strong> for your full savings
              report and Meterline routing setup link.
            </p>
          )}
        </div>
      )}

      {report.ctaTier === "moderate_savings" && (
        <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            Actionable Savings Plan ($50–$999/mo)
          </p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            Start capturing ${report.totalMonthlySavings.toLocaleString()}/mo in
            savings today
          </h3>
          <p className="mt-2 max-w-2xl text-sm text-slate-700">
            Enable prompt caching on repeated prefixes first, then route your
            top workload to {report.lines[0]?.recommendedModel.name}. Want us
            to email you this breakdown or alert you when provider prices drop?
          </p>

          {!ctaSubmitted ? (
            <form
              onSubmit={handleCtaSubmit}
              className="mt-4 flex flex-col gap-3 sm:flex-row sm:max-w-lg"
            >
              <label htmlFor="cta-email-std" className="sr-only">
                Email address for savings report
              </label>
              <input
                id="cta-email-std"
                type="email"
                required
                value={alertEmail}
                onChange={(e) => setAlertEmail(e.target.value)}
                placeholder="you@company.com"
                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-700 focus:outline-none"
              />
              <button
                type="submit"
                disabled={ctaSubmitting}
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-base font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50 focus:ring-2 focus:ring-emerald-700 focus:outline-none"
              >
                {ctaSubmitting ? "Sending..." : "Email Me This Plan"}
              </button>
            </form>
          ) : (
            <p className="mt-4 rounded-xl border border-emerald-300 bg-white p-3.5 text-sm font-medium text-emerald-900">
              Sent! Check <strong>{alertEmail}</strong> for your savings report
              and price alerts.
            </p>
          )}
        </div>
      )}
            {report.ctaTier === "already_efficient" && (
        <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-xs sm:p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Honest Assessment (&lt;$50/mo Potential Savings)
          </p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            Your LLM stack is already well-optimized!
          </h3>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Switching providers today would save less than $50/mo—probably not
            worth the engineering migration effort right now. Drop your email
            below and we&apos;ll notify you if OpenAI, Anthropic, Google, or
            DeepSeek cut prices on your models.
          </p>

          {!ctaSubmitted ? (
            <form
              onSubmit={handleCtaSubmit}
              className="mt-4 flex flex-col gap-3 sm:flex-row sm:max-w-lg"
            >
              <label htmlFor="cta-email-low" className="sr-only">
                Email address for price drop alerts
              </label>
              <input
                id="cta-email-low"
                type="email"
                required
                value={alertEmail}
                onChange={(e) => setAlertEmail(e.target.value)}
                placeholder="you@company.com"
                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-700 focus:outline-none"
              />
              <button
                type="submit"
                disabled={ctaSubmitting}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-base font-bold text-white transition hover:bg-slate-800 disabled:opacity-50 focus:ring-2 focus:ring-emerald-700 focus:outline-none"
              >
                {ctaSubmitting ? "Subscribing..." : "Notify Me on Price Drops"}
              </button>
            </form>
          ) : (
            <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm font-medium text-slate-800">
              Subscribed! Confirmation sent to <strong>{alertEmail}</strong>.
            </p>
          )}
        </div>
      )}
    </section>
  );
}



