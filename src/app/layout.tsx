import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import "./globals.css";

const siteBaseUrl =
  process.env.NEXT_PUBLIC_BASE_URL || "https://tokentrim-flame-xi.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteBaseUrl),
  title: {
    default: "TokenTrim — Cut LLM API Spend by 50–90% in Seconds",
    template: "%s | TokenTrim",
  },
  description:
    "Calculate exact monthly & annual LLM API savings across model downgrades, prompt caching, 24h batch APIs, and smart routing using verified 2026 rates.",
  openGraph: {
    siteName: "TokenTrim by Meterline",
    title: "TokenTrim — Cut LLM API Spend by 50–90% in Seconds",
    description:
      "Calculate exact monthly & annual LLM API savings across model downgrades, prompt caching, 24h batch APIs, and smart routing.",
    type: "website",
    images: [
      {
        url: "/api/og",
        width: 1200,
        height: 630,
        alt: "TokenTrim LLM API Savings Calculator Preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TokenTrim — Cut LLM API Spend by 50–90% in Seconds",
    description:
      "Calculate exact monthly & annual LLM API savings across model downgrades, prompt caching, 24h batch APIs, and smart routing.",
    images: ["/api/og"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
            <Link
              href="/"
              className="rounded-lg focus:ring-2 focus:ring-emerald-700 focus:outline-none"
              aria-label="TokenTrim Home"
            >
              <Logo />
            </Link>

            <span className="hidden text-xs font-semibold text-slate-600 sm:inline">
              Verified 2026 Rates • Zero Double-Counting
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          {children}
        </main>

        <footer className="mt-16 border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-600">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <p className="font-semibold text-slate-800">
              TokenTrim by Meterline — Deterministic LLM Spend &amp; Routing Calculator
            </p>
            <p className="mt-1 text-slate-500">
              All savings modeled sequentially using verified 2026 provider list prices.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
