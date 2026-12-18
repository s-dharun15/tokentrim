## Day 1 - 2026-12-18
**Hours worked:** 2
**Shipped today:** Initialized the TokenTrim Next.js + TypeScript repository, installed core dependencies (Zod, Gemini SDK, Supabase, Resend, Vitest), and pushed initial commits to GitHub.
**Learned:** Separating AI intake (structured JSON extraction) from deterministic cost math keeps the calculator predictable and protects the $5/day LLM spend cap.
**Stuck on:** Resolving a Vitest v5 peer dependency conflict with `@types/node@20` in Next.js 16, solved cleanly using `--legacy-peer-deps`.
**Tomorrow:** Gather verified per-token, caching, and batch pricing across all 6 required providers (`PRICING_SOURCES.md`), define benchmark-backed quality tiers (`MODEL_TIERS.md`), and build the deterministic cost engine with unit tests.
