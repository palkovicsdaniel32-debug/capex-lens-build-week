# CapEx Lens

CapEx Lens is an evidence-led decision workspace for high-value capital investments and procurement. It normalizes supplier offers, separates documented facts from assumptions and missing information, calculates financial scenarios deterministically, and produces a decision-ready executive memo.

> Phase 1 uses original synthetic supplier data only. It does not upload files, call the OpenAI API, or require an API key.

## Phase 1 product flow

The locally runnable demo includes:

- a polished responsive landing page;
- a validated investment brief with editable decision weights;
- an honest simulated upload and processing experience for Northstar Industrial and Atlas Automation;
- an evidence-linked normalized comparison;
- conservative, base, upside, and custom financial scenarios;
- deterministic initial investment, recurring cost, benefit, TCO, ROI, payback, NPV, and residual-value calculations;
- a weighted decision board that responds to assumptions and evaluation weights;
- a print-optimized executive decision memo;
- empty, loading, validation, success, and error states.

## Technology

- Next.js App Router and React
- strict TypeScript
- Tailwind CSS
- Zod runtime schemas
- `decimal.js` for financial arithmetic
- Vitest for unit tests
- ESLint and Prettier

The app is stateless and Vercel-compatible. Demo data lives in `src/data`, domain contracts in `src/domain`, and calculation/decision code in `src/lib`. The future OpenAI extraction boundary is intentionally kept outside UI components.

## Local setup

Requirements:

- Node.js 20.9 or newer
- pnpm 11

Install and run:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

No environment variables are needed for Phase 1. `.env.example` documents the future Phase 2 model configuration only.

## Validation commands

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

The production build uses Next.js with Webpack for deterministic compatibility across local and Vercel build environments.

## Calculation contract

All financial metrics are calculated in TypeScript with decimal arithmetic:

- **Total initial investment:** sum of documented one-time costs and explicit user allowances.
- **Annual recurring cost:** documented annual service plus scenario operating cost adjusted by the offer profile.
- **Annual financial benefit:** annual savings plus additional revenue, adjusted by documented realization differences.
- **TCO:** initial investment plus recurring costs across the selected horizon, less residual value.
- **ROI:** `(total benefits - TCO) / TCO × 100`.
- **Payback:** initial investment divided by positive annual net cash flow.
- **NPV:** discounted annual net cash flows plus discounted residual value, less period-zero investment.

Missing supplier information is never silently treated as zero. Northstar installation, implementation, and training gaps are represented as clearly labeled user allowances.

## Demo boundaries

- All companies, pricing, terms, excerpts, and document names are fictional.
- Selecting a real PDF produces a validation message; the file is not uploaded or read.
- The recommendation is deterministic Phase 1 logic and is visibly labeled as simulated.
- Browser print is used for the executive memo; generated PDF export is postponed.
- Authentication, persistent storage, real extraction, OpenAI integration, integrations, and confidential documents are postponed.

See [PROJECT_PLAN.md](PROJECT_PLAN.md) for the product architecture and [TASKS.md](TASKS.md) for the implementation checklist.
