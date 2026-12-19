import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "TokenTrim — LLM API Cost Optimizer by Meterline",
  description:
    "Cut your monthly OpenAI, Anthropic, Gemini, Mistral, DeepSeek, and Llama API spend without sacrificing model quality.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} min-h-screen bg-slate-50 text-slate-900 antialiased`}
      >
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <div
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 font-bold text-white shadow-xs"
              >
                T
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-slate-900">
                  TokenTrim
                </span>
                <span className="ml-2 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                  by Meterline
                </span>
              </div>
            </div>
            <p className="hidden text-xs font-medium text-slate-600 sm:block">
              Deterministic LLM Cost &amp; Routing Calculator
            </p>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</main>

        <footer className="mt-16 border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-600">
          TokenTrim — Built for Meterline. Published token prices verified
          against official provider docs.
        </footer>
      </body>
    </html>
  );
}
