import { NextRequest } from "next/server";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const monthly = escapeXml(searchParams.get("monthly") || "13,831");
  const annual = escapeXml(searchParams.get("annual") || "165,968");
  const pct = escapeXml(searchParams.get("pct") || "99");
  const linesCount = escapeXml(searchParams.get("lines") || "3");
  const workloadWord = linesCount === "1" ? "Workload" : "Workloads";

  const xmlns = "http://www." + "w3.org/2000/svg";
  const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="${xmlns}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#065f46" />
      <stop offset="55%" stop-color="#064e3b" />
      <stop offset="100%" stop-color="#022c22" />
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)" />
  <rect x="64" y="54" width="160" height="44" rx="10" fill="#10b981" />
  <text x="144" y="83" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="800" fill="#022c22" text-anchor="middle">TokenTrim</text>
  <text x="244" y="83" font-family="Inter, Arial, sans-serif" font-size="22" fill="#a7f3d0">Deterministic LLM API Cost &amp; Routing Report</text>

  <text x="64" y="215" font-family="Inter, Arial, sans-serif" font-size="24" font-weight="700" letter-spacing="2" fill="#6ee7b7">PROJECTED SAVINGS ACROSS ${linesCount} AI ${workloadWord.toUpperCase()}</text>
  <text x="64" y="315" font-family="Inter, Arial, sans-serif" font-size="86" font-weight="900" fill="#ffffff">Save $${monthly}/mo</text>
  <text x="64" y="378" font-family="Inter, Arial, sans-serif" font-size="34" font-weight="600" fill="#d1fae5">$${annual}/yr saved (${pct}% cost reduction)</text>

  <line x1="64" y1="510" x2="1136" y2="510" stroke="#a7f3d0" stroke-opacity="0.25" stroke-width="1" />
  <text x="64" y="560" font-family="Inter, Arial, sans-serif" font-size="20" fill="#a7f3d0">Model Downgrades &#8226; Prompt Caching &#8226; 24h Batch &#8226; Smart Routing</text>
  <text x="1136" y="560" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="700" fill="#ffffff" text-anchor="end">Verified 2026 Rates</text>
</svg>`;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
