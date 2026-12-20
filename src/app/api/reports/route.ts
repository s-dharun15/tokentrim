import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { ReportSummary } from "@/lib/cost-engine";
import crypto from "crypto";

function generateShortSlug(): string {
  return crypto.randomBytes(5).toString("hex"); // 10-char URL-safe slug
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const summary = body?.summary as ReportSummary | undefined;

    if (
      !summary ||
      !Array.isArray(summary.lines) ||
      summary.lines.length === 0 ||
      typeof summary.totalMonthlySavings !== "number"
    ) {
      return NextResponse.json(
        { error: "Invalid report summary payload." },
        { status: 400 }
      );
    }

    // Explicitly sanitize & strip any accidental PII before saving to public reports table
    const sanitizedSummary: ReportSummary = {
      lines: summary.lines,
      totalCurrentMonthly: summary.totalCurrentMonthly,
      totalOptimizedMonthly: summary.totalOptimizedMonthly,
      totalWithMeterlineMonthly: summary.totalWithMeterlineMonthly,
      totalMonthlySavings: summary.totalMonthlySavings,
            totalMonthlySavingsWithMeterline: summary.totalMonthlySavingsWithMeterline,

      totalAnnualSavings: summary.totalAnnualSavings,
      totalAnnualSavingsWithMeterline: summary.totalAnnualSavingsWithMeterline,
      leverTotals: summary.leverTotals,
      ctaTier: summary.ctaTier,
    };

    const slug = generateShortSlug();
    const supabase = getSupabaseAdmin();

    const { error } = await supabase.from("reports").insert({
      slug,
      summary: sanitizedSummary,
    });

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json(
        { error: "Failed to save shareable report." },
        { status: 500 }
      );
    }

    return NextResponse.json({ slug }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reports error:", err);
    return NextResponse.json(
      { error: "Unexpected error creating shareable report." },
      { status: 500 }
    );
  }
}
