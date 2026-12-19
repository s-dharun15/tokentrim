# Automated Test Suite (`TESTS.md`)

TokenTrim uses **Vitest** (`vitest run`) to verify both the deterministic cost optimization engine and the strict Zod schema validation for Plain-English AI intake. All **10 automated tests** run locally via `npm test` and in CI via `.github/workflows/ci.yml`.

## How to Run Locally
```bash
npm test
```

## Test Coverage Breakdown (10 Tests)

### Part A: Deterministic Cost Engine Tests (8 Tests)
1. **Base Monthly Cost Calculation (`Test 1`)**: Verifies exact token arithmetic (`(requests * tokens / 1,000,000) * rate`) for `gpt-6.2-sol` (`100,000` requests × `1,000` input + `500` output tokens = `$700.00`).
2. **Model Downgrade Recommendation (`Test 2`)**: Confirms `classification/extraction` with `"cheapest that works"` safely downgrades from `gpt-6.3-astra` (`$3,200.00/mo`) to `llama-3.1-8b-instant` (`$13.20/mo`).
3. **Target-Model Prompt Caching (`Test 3`)**: Verifies prompt caching savings are calculated on the *recommended* model (`deepseek-v4-pro`) rather than the expensive baseline model (`gpt-6.3-astra`), preventing inflated savings.
4. **Sequential Batch Discount (`Test 4`)**: Confirms the 50% 24-hour Batch API discount applies strictly to the *post-caching* subtotal rather than pre-cache base spend.
5. **Zero Double-Counting Proof (`Test 5`)**: Verifies across all 4 core levers (`downgrade + caching + batch + routing`) that the sum of individual lever savings equals `currentMonthlyCost - optimizedMonthlyCost` with zero overlap.
6. **Frontier Routing Guard (`Test 6`)**: Confirms `routingAssumedEasyShare = 0` and `routingSavings = 0` when `qualityRequirement` is set to `"must stay frontier"`.
7. **Dynamic CTA Thresholds (`Test 7`)**: Verifies `ctaTier` switches to `high_savings_meterline` when savings exceed `$1,000/mo` and `already_efficient` when savings are under `$50/mo`.
8. **Boundary & Guard Cases (`Test 8`)**: Verifies zero-request workloads return `$0.00`, out-of-range percentages clamp cleanly to `[0, 1]`, and low-volume workloads (`< 120` requests/month) never produce negative caching savings.

### Part B: LLM JSON Output Validation Tests (2 Tests)
9. **Valid Structured Intake Payload (`Test 9`)**: Confirms well-formed JSON matching `ParsedWorkloadResponseSchema` (including `inferredFields` tags) passes validation cleanly.
10. **Malformed / Out-of-Bounds Payload Rejection (`Test 10`)**: Confirms unknown `modelId` strings, negative request counts, invalid `taskType` enums, and `repeatedPrefixShare > 1` are rejected with descriptive validation errors before reaching the cost engine.
