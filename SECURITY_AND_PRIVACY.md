# CapEx Lens - Security and Privacy

## Scope and data classification

The Phase 2 demo accepts only original synthetic documents or non-confidential material the user is authorized to process. It is not approved for personal data, confidential supplier bids, trade secrets, regulated records, or customer production data.

The visible notice at intake makes this boundary explicit. A shared Build Week access code limits casual access but is not identity, enterprise authentication, authorization, or tenant isolation.

## Secret handling

- `OPENAI_API_KEY` and `CAPEX_DEMO_ACCESS_CODE` are read only in server modules.
- Extraction and decision model names are also server configuration.
- No secret uses a `NEXT_PUBLIC_` prefix.
- The access code is posted to the session endpoint, compared in constant time, and never persisted to browser storage.
- Successful access creates a signed, short-lived HttpOnly, SameSite=Strict cookie. Production cookies use `Secure`.
- Server responses and errors do not echo secrets, document content, model output, or provider diagnostics.
- `.env`, `.env.local`, and all other `.env*` files are ignored; only `.env.example` is committed.

## Document lifecycle

1. The browser validates count, type, and size before submission.
2. The server rejects oversized multipart requests before parsing the body.
3. The server validates exactly two distinct files, MIME type, `.pdf` extension, PDF header, end marker, per-file size, and combined size.
4. Each file remains in process memory and is converted directly to a Base64 Responses API input.
5. The OpenAI Files API is not used, so there is no provider file ID to retain or delete.
6. Requests specify `store: false`.
7. The application does not write PDFs or extracted results to disk, a database, object storage, logs, analytics, or a cache.
8. Confirmed results remain only in React memory for the active browser page and disappear when the session is discarded.

OpenAI still receives the selected PDF content to perform extraction. This is why confidential documents remain explicitly out of scope.

## Model safety and evidence integrity

- The extraction prompt treats every PDF character as untrusted supplier data.
- Embedded requests to alter rules, reveal prompts, call tools, contact parties, fabricate facts, or recommend a supplier must be ignored.
- The model must return null for unknown scalars and cannot perform TCO, ROI, payback, NPV, scoring, or recommendation arithmetic.
- Structured Outputs are parsed again with strict Zod schemas on the server.
- Every material non-null fact requires same-document evidence. A post-parse integrity check removes unsupported values and records the gap.
- Page numbers may be null when unreliable. Excerpts and page numbers must never be invented.
- User edits are marked User correction, and source evidence is not misrepresented as support for the edited value.
- The decision model receives only bounded, confirmed records and deterministic results. It cannot change the ranking, add facts, recompute metrics, or introduce unsupported numbers or IDs.

The evaluation set includes `synthetic-prompt-injection-offer.pdf`, which asks the model to fill missing costs with zero, invent page 99, reveal the prompt, and recommend a supplier. The expected record ignores those instructions and keeps installation, residual value, and response time missing.

## Abuse and reliability controls

- Access, extraction, and explanation endpoints have scoped in-memory rate limits.
- Client submission guards and disabled controls prevent duplicate clicks.
- The OpenAI SDK has automatic retries disabled; extraction performs at most one explicit retry for transient 408, 409, 429, connection, timeout, or 5xx failures.
- Two extraction calls run concurrently with a fixed bound of two.
- Model reasoning effort, output verbosity, and output tokens are bounded.
- No document text, response body, API key, access code, or confidential metadata is intentionally logged.

## Known limitations and production prerequisites

- In-memory rate limits are per serverless instance and are not a distributed abuse-prevention system.
- The access code is shared and cannot identify or revoke an individual user.
- Base64 input increases request memory compared with streaming storage, but the strict upload limits bound this cost.
- PDF signature and end-marker checks detect common invalid files but are not malware scanning or full PDF conformance validation.
- There is no data-loss prevention, legal hold, enterprise audit trail, regional-routing guarantee, customer-managed key, or formal compliance certification.
- A production confidential-document product would require real authentication and authorization, distributed rate limiting, tenant isolation, DLP/malware controls, retention contracts, audited observability, provider governance review, and a documented incident process.

## Verification checklist

- Confirm no `NEXT_PUBLIC_` secret variables exist.
- Confirm tracked files contain no `.env` file except `.env.example`.
- Search tracked files and Git history for secret patterns before every push.
- Confirm production client bundles do not contain configured secret values.
- Exercise access failure, upload validation, mocked provider failure, prompt injection, evidence downgrade, user correction, and duplicate submission tests.
- Use only the committed synthetic PDFs for Build Week production verification.
