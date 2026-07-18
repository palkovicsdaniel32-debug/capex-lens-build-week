# CapEx Lens — Build Week Implementation Checklist

**Status:** Phase 1 is deployed; Phase 2 is implemented locally with mocked/offline validation and awaits production-secret verification, approval, push, and redeployment.
**Priority key:** `P0` required MVP, `P1` optional after the MVP gate, `P2` postponed.  
**Scheduling note:** Map these gates to calendar dates after the exact submission deadline is confirmed.

## 0. Approval and scope freeze

- [x] `P0` Review and approve `PROJECT_PLAN.md`.
- [ ] `P0` Confirm the exact submission date, demo duration, and Vercel account constraints.
- [x] `P0` Confirm PDF-only input, two-to-four offers, one project, one analysis currency, synthetic data only, and browser-session state.
- [x] `P0` Confirm `gpt-5.6` and the Responses API as the planned AI path.
- [x] `P0` Freeze the required, optional, and postponed lists.
- [x] `P0` Define the “no optional work before MVP acceptance” rule.

## 1. Foundation — Day 1

- [x] `P0` Scaffold one Next.js App Router project with strict TypeScript, Tailwind CSS, ESLint, and the supported Node.js runtime.
- [x] `P0` Pin package-manager and dependency versions; commit the lockfile.
- [x] `P0` Add only the justified Phase 1 runtime libraries: Zod and decimal arithmetic; defer the official OpenAI SDK until Phase 2.
- [x] `P0` Add Vitest; add Playwright only for the single smoke path.
- [x] `P0` Define server-only environment validation for the OpenAI key, extraction/decision models, and demo access code.
- [x] `P0` Add `.env.example` without secrets and verify `.env*` remains ignored.
- [x] `P0` Establish folders for UI, domain schemas, OpenAI orchestration, financial calculations, fixtures, and tests.
- [x] `P0` Create the five-class design tokens: Fact, Calculated, Assumption, Missing, Recommendation.
- [x] `P0` Sketch the complete happy path as static, responsive screens before API integration.
- [x] `P0` Add synthetic-only/privacy language to the landing and upload states.

### Day 1 exit gate

- [x] The whole journey can be reviewed with typed placeholder data.
- [x] No database, auth, storage, queue, vector store, or orchestration framework has been added.

## 2. Domain and financial engine — Day 2

- [x] `P0` Define Zod schemas and inferred TypeScript types for projects, documents, evidence, offers, costs, benefits, missing items, assumptions, metrics, and recommendations.
- [x] `P0` Implement stable internal IDs and the source/reference integrity rules.
- [x] `P0` Implement the small industry-neutral cost taxonomy while preserving raw supplier labels.
- [x] `P0` Define numeric bounds, accepted units/cadences, single-currency rules, and normalization warnings.
- [x] `P0` Implement pure decimal-based annual cash-flow construction.
- [x] `P0` Implement deterministic TCO with explicit exclusions.
- [x] `P0` Implement deterministic ROI and unavailable/zero-denominator behavior.
- [x] `P0` Implement deterministic payback, interpolation rules, and “not reached.”
- [x] `P0` Implement deterministic NPV from period zero through the horizon.
- [ ] `P0` Add formula version, input IDs, precision, and display-rounding metadata.
- [ ] `P0` Unit-test normal, boundary, missing, negative, zero, and mixed-period cases.
- [x] `P0` Create hand-checked golden calculation fixtures.
- [x] `P0` Build the review/assumption UI against fixture data.
- [x] `P0` Build the comparison and recommendation UI against fixture data.

### Day 2 exit gate

- [x] All financial tests pass without OpenAI or network access.
- [x] Changing an assumption recomputes results locally and preserves classification/lineage.
- [x] Missing values never silently become zero.

## 3. Synthetic documents and evaluation set — start Day 2, freeze Day 3

- [x] `P0` Choose one primary industry scenario with two or three credible competing offers.
- [x] `P0` Write synthetic offers containing intentionally different structures, terminology, and commercial completeness.
- [x] `P0` Add explicit page numbers and stable document titles to support source verification.
- [x] `P0` Include at least one recurring-cost trap, one exclusion, one ambiguous unit, one validity/lead-time term, and one genuinely missing cost.
- [x] `P0` Include an adversarial line that looks like an instruction to test prompt-injection handling.
- [x] `P0` Confirm every company, contact, price, and term is fictional and clearly labeled synthetic.
- [x] `P0` Create gold extraction JSON and an evidence map for the primary documents.
- [x] `P0` Define extraction scoring in `PHASE_2_TEST_PLAN.md`: required fields, allowed normalization, evidence correctness, gaps, and invention count.
- [ ] `P1` Prepare a contrasting second-industry scenario only after the primary scenario is stable.

## 4. File intake and GPT-5.6 extraction — Day 3

- [x] `P0` Implement exactly-two-PDF selection in the separate protected Phase 2 path while preserving Phase 1 sample loading.
- [x] `P0` Validate count, MIME type, extension/signature, end marker, per-file size, combined size, duplicate content, and safe display names.
- [x] `P0` Add clear validation, empty, loading, partial-failure, retry, and reset states for the Phase 1 simulated flow.
- [x] `P0` Implement a server-only official OpenAI SDK client with safe user-facing errors.
- [x] `P0` Process two documents with bounded parallelism of two.
- [x] `P0` Use direct in-memory Base64 inputs and `store: false`; no OpenAI Files API object is created or requires cleanup.
- [x] `P0` Write the extraction prompt with document-as-untrusted-data and never-invent constraints.
- [x] `P0` Use Structured Outputs aligned with the strict Zod extraction schema.
- [x] `P0` Validate model responses before saving them to client state.
- [x] `P0` Reject or downgrade facts without valid same-document evidence.
- [x] `P0` Preserve the original extraction object for correction comparison while passing only the confirmed normalized object onward.
- [x] `P0` Capture page/excerpt/confidence and allow a null page when location is uncertain.
- [x] `P0` Implement one bounded retry for transient API failures, not schema/policy failures.
- [x] `P0` Avoid provider-file retention by not creating provider files.
- [x] `P0` Keep secrets, document text, model output, and provider diagnostics out of application logging and errors.
- [ ] `P0` Compare repeated extraction runs with the gold fixture and fix prompts/schema before UI embellishment.

### Day 3 exit gate

- [ ] All primary synthetic offers extract into valid typed objects.
- [ ] No unsupported numeric value enters the financial engine.
- [ ] One failed offer can be retried independently.
- [ ] Provider file cleanup is tested on both success and failure.

## 5. Review, assumptions, and normalization — Day 3–4

- [x] `P0` Present supplier, cost, benefit, commercial-term, exclusion, and missing-item sections.
- [x] `P0` Display a Fact badge and source action for every extracted material value.
- [x] `P0` Display confidence and ambiguity warnings without presenting confidence as certainty.
- [x] `P0` Let users correct extracted values while retaining the original/evidence trail and labeling edits User correction.
- [x] `P0` Collect horizon, discount rate, accepted benefits, residual value, and operating cost as visible user assumptions.
- [ ] `P0` Keep supplier benefit claims separate from user-accepted benefit assumptions.
- [ ] `P0` Block invalid or mixed-currency comparisons until the user resolves them explicitly.
- [x] `P0` Show which missing items are excluded from each metric.
- [x] `P0` Convert “hidden costs” without source values into risk flags and supplier questions, never invented amounts.
- [x] `P0` Require a review/confirmation action before generating the final recommendation.

## 6. Recommendation synthesis — Day 4

- [x] `P0` Build a minimal synthesis payload containing only validated facts, assumptions, corrections, calculated metrics, missing items, and stable IDs.
- [x] `P0` Write the explanation prompt to prohibit new facts, numbers, external benchmarks, ranking changes, and metric recomputation.
- [x] `P0` Define Structured Output for qualitative summary, reasons, conditions, risks, clarification questions, and supporting IDs; ranking remains deterministic.
- [x] `P0` Validate every supporting ID and numeric mention before rendering.
- [x] `P0` Reject a model result that references an unknown item, introduces a number, or attempts to replace the supplied ranking.
- [x] `P0` Make the recommendation conditional when material inputs are missing.
- [ ] `P0` Show formulas, input lineage, evidence, and recommendation support in focused disclosure panels.
- [ ] `P0` Test tie, incomplete-data, negative-NPV, payback-not-reached, and no-safe-recommendation cases.

### Day 4 exit gate

- [ ] Every important final claim is supported by an evidence, assumption, missing-item, or metric ID.
- [ ] The narrative contains no novel number.
- [ ] The product can honestly return “insufficient evidence.”

## 7. Product design and presentation polish — Day 4–5

- [x] `P0` Refine the information hierarchy around decision, economics, completeness, risks, and evidence.
- [x] `P0` Keep the primary interface a decision workspace, not a chat UI.
- [x] `P0` Make the five epistemic classes visually distinct in every screen.
- [x] `P0` Add concise contextual explanations for TCO, ROI, payback, and NPV.
- [x] `P0` Add skeleton/progress states that reflect actual document stages.
- [x] `P0` Polish empty, validation, partial-failure, total-failure, stale/reset, and success states.
- [x] `P0` Verify focus treatment, accessible labels, semantic headings, contrast, and reduced motion.
- [ ] `P0` Run a dedicated keyboard-only tab-order audit before deployment.
- [x] `P0` Verify common laptop, projector, and narrow mobile widths; optimize the judge path for laptop/projector.
- [x] `P0` Remove placeholder copy, debug controls, unexplained jargon, and dead-end actions.
- [x] `P1` Add subtle CSS comparison bars if they improve comprehension.
- [x] `P1` Add a print stylesheet and browser Save-as-PDF instructions.
- [ ] `P1` Add CSV/JSON export.
- [x] `P1` Add one focused sensitivity control.

## 8. Reliability, security, and evaluation — Day 5 / D-2

- [x] `P0` Run unit tests for every formula and schema transformation.
- [ ] `P0` Run the gold extraction set repeatedly and record pass/failure reasons.
- [ ] `P0` Require five consecutive clean primary-scenario runs before feature freeze.
- [x] `P0` Test wrong file types, oversized files, too few/many files, corrupt PDFs, blank PDFs, and duplicate files.
- [x] `P0` Test prompt-injection text in a supplier document and its expected structured output.
- [x] `P0` Test rate limits, malformed model output, transient/permanent provider failures, and no-provider-file cleanup architecture; production timeout testing remains pending.
- [x] `P0` Search the repository history and worktree for exposed secrets; repeat against the production client bundle before deployment.
- [x] `P0` Verify documents/results are not persisted server-side and sensitive content is absent from logs/analytics.
- [x] `P0` Verify `store: false` request construction and direct-input architecture with no provider file to delete.
- [x] `P0` Run accessibility structure and responsive manual checks for the Phase 1 static workflow.
- [ ] `P0` Run one Playwright happy-path smoke test against the deployed environment if feasible.
- [ ] `P0` Measure end-to-end latency on Vercel with the final PDFs and set a demo expectation.
- [x] `P0` Run a production build and resolve every type, lint, and build error.

### MVP acceptance gate

- [ ] All acceptance criteria in `PROJECT_PLAN.md` pass.
- [ ] Required features are complete; no optional feature is needed to explain the core value.
- [ ] The Vercel URL completes the primary scenario from a clean browser session.
- [ ] The team explicitly approves any work beyond this point.

## 9. Deployment and submission — D-1

- [x] `P0` Configure Vercel environment variables without exposing values (reported complete by the product owner; values were not inspected locally).
- [ ] `P0` Verify the production deployment is built from the expected GitHub repository and branch.
- [x] `P0` Add README setup, architecture, privacy boundaries, formulas, synthetic demo instructions, security review, and Phase 2 test plan.
- [x] `P0` Add a concise limitations section and label the app as decision support.
- [ ] `P0` Prepare a three-minute demo script: problem → extraction → review → deterministic metrics → recommendation/evidence.
- [ ] `P0` Prepare clean synthetic PDFs, gold outputs, screenshots, and a recorded or static backup.
- [x] `P0` If used, label any deterministic fallback fixture as demo data rather than a live AI result.
- [ ] `P0` Rehearse normal, slow-API, and API-failure paths.
- [ ] `P0` Test the production URL on a separate device/browser and projector-like resolution.
- [ ] `P0` Freeze code and dependencies after the final smoke test.

## 10. Deadline day

- [ ] `P0` Confirm production health, API quota, and demo credentials/environment.
- [ ] `P0` Run one smoke test only.
- [ ] `P0` Make no architecture, dependency, schema, or prompt changes unless the demo is otherwise blocked.
- [ ] `P0` Deliver the judging narrative with visible evidence and deterministic calculation proof.

## Optional backlog — only after the MVP gate

- [ ] `P1` Add a single sensitivity panel for the most decision-relevant assumption.
- [ ] `P1` Add print-optimized reporting.
- [ ] `P1` Add normalized data export.
- [ ] `P1` Add browser-local session restoration with clear reset behavior.
- [ ] `P1` Add a second synthetic industry scenario to demonstrate neutrality.
- [ ] `P1` Add cost/latency instrumentation visible in a developer-only diagnostics panel.

## Explicitly postponed backlog

- [ ] `P2` Authentication, teams, SSO, permissions, and multi-tenancy.
- [ ] `P2` Database-backed projects, persistent uploads, sharing, comments, approvals, and audit trails.
- [ ] `P2` Vector stores, RAG, file search, long-lived agents, and background-job infrastructure.
- [ ] `P2` Confidential/customer documents and production data-governance certification.
- [ ] `P2` ERP, procurement, accounting, email, SharePoint, Drive, and supplier integrations.
- [ ] `P2` Live FX, inflation, tax, energy, benchmark, and market data.
- [ ] `P2` Arbitrary office formats, OCR remediation, handwriting, and large-batch ingestion.
- [ ] `P2` Autonomous supplier communication, negotiation, approval, or purchasing.
- [ ] `P2` Monte Carlo, portfolio optimization, financing/tax schedules, and industry-specific compliance engines.
- [ ] `P2` Native mobile apps and enterprise-scale operational architecture.
