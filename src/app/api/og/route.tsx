import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const monthly = searchParams.get("monthly") || "13,831";
  const annual = searchParams.get("annual") || "165,968";
  const pct = searchParams.get("pct") || "99";
  const linesCount = searchParams.get("lines") || "3";
  const workloadLabel =
    linesCount === "1"
      ? "PROJECTED SAVINGS ACROSS 1 AI WORKLOAD"
      : `PROJECTED SAVINGS ACROSS ${linesCount} AI WORKLOADS`;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#064e3b",
          color: "#ffffff",
          padding: "56px 64px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              backgroundColor: "#10b981",
              color: "#022c22",
              fontWeight: 800,
              fontSize: "24px",
              padding: "8px 18px",
              borderRadius: "10px",
              marginRight: "16px",
            }}
          >
            TokenTrim
          </div>
          <div style={{ display: "flex", fontSize: "22px", color: "#a7f3d0" }}>
            Deterministic LLM API Cost &amp; Routing Report
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: "22px",
              letterSpacing: "2px",
              color: "#6ee7b7",
              fontWeight: 700,
              marginBottom: "12px",
            }}
          >
            {workloadLabel}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "84px",
              fontWeight: 900,
              lineHeight: 1.05,
              color: "#ffffff",
              marginBottom: "12px",
            }}
          >
            {`Save $${monthly}/mo`}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "34px",
              color: "#d1fae5",
              fontWeight: 600,
            }}
          >
            {`$${annual}/yr saved (${pct}% cost reduction)`}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #34d399",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#a7f3d0",
          }}
        >
          <div style={{ display: "flex" }}>
            Model Downgrades • Prompt Caching • 24h Batch • Smart Routing
          </div>
          <div style={{ display: "flex", fontWeight: 700, color: "#ffffff" }}>
            Verified 2026 Rates
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
