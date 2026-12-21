import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const monthly = searchParams.get("monthly") || "13,831";
  const annual = searchParams.get("annual") || "165,968";
  const pct = searchParams.get("pct") || "99";
  const linesCount = searchParams.get("lines") || "3";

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
          backgroundImage:
            "linear-gradient(135deg, #065f46 0%, #064e3b 55%, #022c22 100%)",
          color: "#ffffff",
          padding: "56px 64px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              backgroundColor: "#10b981",
              color: "#022c22",
              fontWeight: 800,
              fontSize: "24px",
              padding: "8px 18px",
              borderRadius: "10px",
            }}
          >
            TokenTrim
          </div>
          <span style={{ fontSize: "22px", color: "#a7f3d0" }}>
            Deterministic LLM API Cost &amp; Routing Report
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <span
            style={{
              fontSize: "22px",
              textTransform: "uppercase",
              letterSpacing: "2px",
              color: "#6ee7b7",
              fontWeight: 700,
            }}
          >
            Projected Savings Across {linesCount} AI{" "}
            {linesCount === "1" ? "Workload" : "Workloads"}
          </span>
          <div
            style={{
              fontSize: "84px",
              fontWeight: 900,
              lineHeight: 1.05,
              color: "#ffffff",
            }}
          >
            Save ${monthly}/mo
          </div>
          <div style={{ fontSize: "34px", color: "#d1fae5", fontWeight: 600 }}>
            ${annual}/yr saved ({pct}% cost reduction)
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(167, 243, 208, 0.25)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#a7f3d0",
          }}
        >
          <span>Model Downgrades • Prompt Caching • 24h Batch • Smart Routing</span>
          <span style={{ fontWeight: 700, color: "#ffffff" }}>
            Verified 2026 Rates
          </span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
