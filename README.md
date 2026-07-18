# CapEx Lens

CapEx Lens is an evidence-led decision workspace for high-value capital investments and procurement. It normalizes supplier offers, keeps documented facts distinct from calculations, assumptions, corrections, missing information, and recommendations, calculates financial scenarios deterministically, and produces a decision-ready executive memo.

The application now has two deliberately separate journeys:

- **Phase 1 synthetic demo:** instant, deterministic sample data with no upload or API call.
- **Phase 2 real-document demo:** protected analysis of exactly two synthetic or non-confidential PDFs using server-only OpenAI Responses API calls, followed by human review and confirmation.

Do not upload confidential company information, personal data, trade secrets, or documents you are not authorized to process.

## Product flow

### Phase 1 sample

- Load two original synthetic offers.
- Review an evidence-linked normalized comparison.
- Test conservative, base, upside, and custom scenarios.
- Calculate initial investment, recurring cost, TCO, ROI, payback, NPV, and residual value in decimal-safe TypeScript.
- Review a deterministic weighted decision board and print-ready executive memo.

### Phase 2 PDF analysis

1. Enter the server-validated demo access code.
2. Select exactly two distinct PDFs, each no larger than 1.5 MB and under 3 MB combined.
3. The server validates signatures and processes both documents in memory.
4. `gpt-5.6-terra` extracts commercial terms into a strict Zod Structured Output with evidence.
5. Facts without same-document evidence are removed from the normalized result.
6. The user reviews and edits the complete normalized record; edits are labeled **User correction**.
7. Only the confirmed record enters the existing TypeScript calculation and ranking flow.
8. `gpt-5.6` provides one concise qualitative explanation of the already-computed decision. It cannot change the ranking or calculate metrics.

The normal happy path uses three OpenAI Responses API requests: two parallel extraction requests and one decision-explanation request. Each extraction may retry once for a transient provider failure, so the bounded worst case is five requests. The application does not make OpenAI calls during automated tests.

## Architecture

- Next.js App Router and React
- strict TypeScript
- Tailwind CSS
- Zod schemas and OpenAI Structured Outputs
- official `openai` JavaScript SDK
- `decimal.js` for financial arithmetic
- Vitest for offline tests
- stateless, Vercel-compatible server routes

The app has no database, object storage, queue, vector store, or analytics dependency. Access uses a short-lived signed HttpOnly cookie. PDF bytes are converted to direct Base64 Responses API inputs and are never written to disk or uploaded through the OpenAI Files API. Requests use `store: false`.

Key boundaries:

- `src/app/api/real-offers` - access, extraction, and explanation routes
- `src/server` - server-only auth, validation, rate limiting, prompts, and OpenAI orchestration
- `src/domain` - strict application and extraction contracts
- `src/lib/financials.ts` - deterministic financial calculations
- `src/lib/decision.ts` - deterministic weighted ranking
- `src/components/real-offer-intake.tsx` - separate protected intake and human review

## Local setup

Requirements:

- Node.js 20.9 or newer
- pnpm 11

Install and run:

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

The Phase 1 sample needs no environment variables. Phase 2 needs the following server-only values:

```text
OPENAI_API_KEY
OPENAI_EXTRACTION_MODEL=gpt-5.6-terra
OPENAI_DECISION_MODEL=gpt-5.6
CAPEX_DEMO_ACCESS_CODE
```

Never prefix these variables with `NEXT_PUBLIC_`. `.env*` is ignored except for the committed `.env.example`. This repository contains no production secret values.

## Validation

Run sequentially:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Automated tests use mocked OpenAI responses and never require an API key. The production build uses Webpack for consistent local and Vercel behavior.

The original synthetic PDF evaluation set is in `output/pdf/`, its expected extraction record is in `fixtures/phase2/expected-normalized-offers.json`, and the reproducible generator is `scripts/generate_phase2_pdfs.py`.

## Calculation contract

- **Total initial investment:** sum of confirmed one-time amounts. Null costs are excluded and listed as missing.
- **Annual recurring cost:** confirmed annual service plus the visible scenario operating-cost assumption.
- **Annual financial benefit:** visible user assumptions for savings and additional revenue, adjusted only by deterministic offer factors.
- **TCO:** initial investment plus recurring costs across the horizon, less documented or explicitly assumed residual value.
- **ROI:** `(total benefits - TCO) / TCO × 100`.
- **Payback:** initial investment divided by positive annual net cash flow.
- **NPV:** discounted annual net cash flows plus discounted residual value, less period-zero investment.

OpenAI never performs these calculations. Missing supplier information is never presented as a documented zero. A documented included item may legitimately carry a zero incremental cost; otherwise a null cost stays visibly excluded.

## Privacy and limitations

- The demo is for synthetic or non-confidential documents only.
- OpenAI receives the selected PDFs for transient Responses API processing.
- CapEx Lens does not persist PDFs, extracted records, access codes, or decision results.
- The in-memory rate limiter is pragmatic abuse protection, not a distributed enterprise control.
- The shared demo code is not user identity, SSO, or production authorization.
- The product is decision support, not autonomous procurement or approval.
- No successful live OpenAI or Vercel production test is claimed by local automated validation.

See [SECURITY_AND_PRIVACY.md](SECURITY_AND_PRIVACY.md), [PHASE_2_TEST_PLAN.md](PHASE_2_TEST_PLAN.md), [PROJECT_PLAN.md](PROJECT_PLAN.md), and [TASKS.md](TASKS.md).
