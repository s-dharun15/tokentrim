import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { getSupabaseAdmin } from "@/lib/supabase";
import { ReportSummary } from "@/lib/cost-engine";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const ctaTier =
      (body?.ctaTier as ReportSummary["ctaTier"]) || "moderate_savings";

    const monthlySavings =
      typeof body?.monthlySavings === "number" ? body.monthlySavings : 0;
    const annualSavings =
      typeof body?.annualSavings === "number" ? body.annualSavings : 0;
    const reportSlug =
      typeof body?.reportSlug === "string" ? body.reportSlug : null;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid work or personal email address." },
        { status: 400 }
      );
    }

    // 1. Store lead privately in Supabase (protected by RLS)
    const supabase = getSupabaseAdmin();
    const { error: dbError } = await supabase.from("leads").insert({
      email,
      cta_tier: ctaTier,
      monthly_savings: monthlySavings,
      report_slug: reportSlug,
    });

    if (dbError) {
      console.error("Supabase lead insert error:", dbError);
      return NextResponse.json(
        { error: "Failed to save your request." },
        { status: 500 }
      );
    }

    // 2. Send transactional savings report email via Resend
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      const resend = new Resend(resendKey);
      const baseUrl =
        process.env.NEXT_PUBLIC_BASE_URL ||
        "https://vercel.app";
      const reportUrl = reportSlug ? `${baseUrl}/r/${reportSlug}` : baseUrl;

      const subject =
        ctaTier === "already_efficient"
          ? "TokenTrim: Price-Drop Alerts Enabled for Your LLM Stack"
          : `Your TokenTrim LLM Savings Report: Save $${monthlySavings.toLocaleString()}/mo`;

      const html = `
        <div style="font-family: Inter, Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a;">
          <h2 style="color: #059669;">TokenTrim — LLM API Cost Optimization Report</h2>
          <p>Here is your verified deterministic savings summary:</p>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin: 16px 0;">
            <p style="margin: 0; font-size: 14px; color: #475569;">Projected Monthly Savings</p>
            <p style="margin: 4px 0 0; font-size: 28px; font-weight: 800; color: #059669;">$${monthlySavings.toLocaleString()}/mo</p>
            <p style="margin: 4px 0 0; font-size: 14px; color: #334155;">$${annualSavings.toLocaleString()}/yr annualized</p>
          </div>
          <p style="margin: 16px 0;">
            <a href="${reportUrl}" style="display: inline-block; background: #059669; color: #ffffff; text-decoration: none; font-weight: 700; padding: 10px 18px; border-radius: 8px;">View Full Shareable Report →</a>
          </p>
          <p style="font-size: 14px; color: #475569;">
            All numbers use verified 2026 provider list prices with sequential non-double-counting across Model Downgrades, Prompt Caching, 24h Batch API, and Smart Routing.
          </p>
        </div>
      `;

      const { error: emailError } = await resend.emails.send({
        from: "TokenTrim <onboarding@resend.dev>",
        to: email,
        subject,
        html,
      });

      if (emailError) {
        console.warn("Resend sandbox notice:", emailError.message);
      }
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("POST /api/leads error:", err);
    return NextResponse.json(
      { error: "Unexpected error processing your request." },
      { status: 500 }
    );
  }
}
