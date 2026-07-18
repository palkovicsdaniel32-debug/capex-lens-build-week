"use client";

import { useRef, useState } from "react";

import {
  approvedOfferSetSchema,
  evidenceFieldNames,
  extractionResultSchema,
  type EvidenceField,
  type NormalizedOffer,
  type UserCorrection,
} from "@/domain/real-offers";
import type { SupplierOffer } from "@/domain/types";
import { SubmissionGuard } from "@/lib/submission-guard";

import { Icon } from "./icons";
import { Alert, ClassificationBadge, SectionHeading } from "./ui";

const MAX_FILE_BYTES = 1.5 * 1024 * 1024;
const MAX_COMBINED_BYTES = 3 * 1024 * 1024;
const numericFields = [
  "basePrice",
  "implementationCosts",
  "shippingCosts",
  "installationCosts",
  "trainingCosts",
  "annualRecurringCosts",
  "deliveryTime",
  "warranty",
  "residualValue",
] as const;
const listFields = [
  "includedItems",
  "excludedItems",
  "technicalCapabilities",
  "expectedBenefits",
  "contractualRisks",
  "missingInformation",
  "assumptions",
] as const;

const fieldLabels: Record<keyof NormalizedOffer, string> = {
  vendorName: "Vendor name",
  offerTitle: "Offer title",
  currency: "Currency",
  basePrice: "Base price",
  implementationCosts: "Implementation costs",
  shippingCosts: "Shipping costs",
  installationCosts: "Installation costs",
  trainingCosts: "Training costs",
  annualRecurringCosts: "Annual recurring costs",
  financingTerms: "Financing terms",
  deliveryTime: "Delivery time (weeks)",
  warranty: "Warranty (months)",
  serviceTerms: "Service terms",
  includedItems: "Included items",
  excludedItems: "Excluded items",
  technicalCapabilities: "Technical capabilities",
  expectedBenefits: "Expected benefits",
  energyImpact: "Energy impact",
  laborImpact: "Labor impact",
  residualValue: "Residual value",
  contractualRisks: "Contractual risks",
  missingInformation: "Missing information",
  assumptions: "Supplier-stated assumptions",
  confidence: "Extraction confidence",
  evidence: "Evidence",
};

export interface ConfirmedRealOffers {
  offers: NormalizedOffer[];
  corrections: UserCorrection[];
  documentSizes: string[];
}

export function RealOfferIntake({
  onCancel,
  onConfirmed,
}: {
  onCancel: () => void;
  onConfirmed: (result: ConfirmedRealOffers) => void;
}) {
  const [stage, setStage] = useState<"access" | "upload" | "review">("access");
  const [files, setFiles] = useState<File[]>([]);
  const [offers, setOffers] = useState<NormalizedOffer[]>([]);
  const [originalOffers, setOriginalOffers] = useState<NormalizedOffer[]>([]);
  const [corrections, setCorrections] = useState<UserCorrection[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const accessGuard = useRef(new SubmissionGuard());
  const extractionGuard = useRef(new SubmissionGuard());

  const authorize = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!accessGuard.current.tryStart()) return;
    const form = event.currentTarget as HTMLFormElement;
    const accessCode = String(new FormData(form).get("accessCode") || "");
    setIsSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/real-offers/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessCode }),
      });
      const body = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(body.error || "Access could not be verified.");
      form.reset();
      setStage("upload");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Access could not be verified.");
    } finally {
      setIsSubmitting(false);
      accessGuard.current.finish();
    }
  };

  const chooseFiles = (selected: File[]) => {
    setError(null);
    if (selected.length !== 2) {
      setFiles([]);
      setError("Select exactly two supplier offer PDFs.");
      return;
    }
    if (
      selected.some(
        (file) => file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf"),
      )
    ) {
      setFiles([]);
      setError("Only PDF files are accepted.");
      return;
    }
    if (selected.some((file) => file.size === 0 || file.size > MAX_FILE_BYTES)) {
      setFiles([]);
      setError("Each PDF must be non-empty and no larger than 1.5 MB.");
      return;
    }
    if (selected.reduce((total, file) => total + file.size, 0) > MAX_COMBINED_BYTES) {
      setFiles([]);
      setError("The two PDFs must stay under 3 MB combined.");
      return;
    }
    if (
      selected[0]?.name === selected[1]?.name &&
      selected[0]?.size === selected[1]?.size &&
      selected[0]?.lastModified === selected[1]?.lastModified
    ) {
      setFiles([]);
      setError("Choose two different supplier offer PDFs.");
      return;
    }
    setFiles(selected);
  };

  const extract = async () => {
    if (files.length !== 2 || !extractionGuard.current.tryStart()) return;
    setIsExtracting(true);
    setError(null);
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("documents", file));
      const response = await fetch("/api/real-offers/extract", { method: "POST", body: formData });
      const body = (await response.json()) as unknown;
      if (!response.ok) {
        const message = body as { error?: string };
        if (response.status === 401) setStage("access");
        throw new Error(message.error || "The documents could not be analyzed.");
      }
      const result = extractionResultSchema.parse(body);
      setOffers(result.offers);
      setOriginalOffers(structuredClone(result.offers));
      setCorrections([]);
      setStage("review");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The documents could not be analyzed.");
    } finally {
      setIsExtracting(false);
      extractionGuard.current.finish();
    }
  };

  const updateField = (
    offerIndex: number,
    field: EvidenceField,
    value: string | number | null | string[],
  ) => {
    const nextOffers = structuredClone(offers);
    nextOffers[offerIndex] = { ...nextOffers[offerIndex]!, [field]: value } as NormalizedOffer;
    setOffers(nextOffers);

    const changed = JSON.stringify(value) !== JSON.stringify(originalOffers[offerIndex]?.[field]);
    setCorrections((current) => {
      const withoutField = current.filter(
        (item) => !(item.offerIndex === offerIndex && item.field === field),
      );
      return changed ? [...withoutField, { offerIndex, field }] : withoutField;
    });
  };

  const confirm = () => {
    setError(null);
    const currencies = offers.map((offer) => offer.currency);
    if (currencies.some((currency) => !currency || !["USD", "EUR", "GBP"].includes(currency))) {
      setError("Set each offer currency to USD, EUR, or GBP before continuing.");
      return;
    }
    if (currencies[0] !== currencies[1]) {
      setError("Both offers must use the same comparison currency before continuing.");
      return;
    }
    if (offers.some((offer) => !offer.vendorName?.trim())) {
      setError("Confirm a vendor name for both offers.");
      return;
    }
    const result = approvedOfferSetSchema.safeParse({ offers, corrections });
    if (!result.success) {
      setError("Review the edited values. Costs and durations must be zero or positive.");
      return;
    }
    onConfirmed({
      offers: result.data.offers,
      corrections: result.data.corrections,
      documentSizes: files.map((file) => formatBytes(file.size)),
    });
  };

  return (
    <main className="min-h-screen bg-[#f4f5f1] px-5 py-8 text-slate-950 sm:px-8 lg:py-12">
      <div className="mx-auto max-w-[1180px]">
        <button className="button button-secondary button-small" onClick={onCancel} type="button">
          <Icon name="arrow-left" />
          Back to home
        </button>

        <div className="mt-8">
          <SectionHeading
            description="A protected, temporary path for comparing exactly two synthetic or non-confidential supplier offers. Documents are processed in memory and are not saved by CapEx Lens."
            eyebrow="Phase 2 · Real-document analysis"
            title={
              stage === "access"
                ? "Enter the demo workspace"
                : stage === "upload"
                  ? "Analyze two supplier offers"
                  : "Verify the normalized evidence"
            }
          />
        </div>

        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-6 text-amber-950">
          <strong>Non-confidential documents only.</strong> Use synthetic demo files or material you
          are authorized to process. Do not upload personal data, trade secrets, or confidential
          company documents.
        </div>

        {error ? (
          <div className="mb-6">
            <Alert tone="error" title="Action required">
              {error}
            </Alert>
          </div>
        ) : null}

        {stage === "access" ? (
          <form className="surface-card mx-auto max-w-xl p-6 sm:p-8" onSubmit={authorize}>
            <div className="grid size-11 place-items-center rounded-2xl bg-teal-50 text-teal-700">
              <Icon name="lock" size={20} />
            </div>
            <h2 className="mt-5 text-xl font-semibold tracking-[-0.025em]">
              Protected demo access
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              The code is sent only to the server for verification and is cleared after successful
              access. It is never persisted to browser storage.
            </p>
            <label className="mt-6 block text-sm font-semibold text-slate-700">
              Demo access code
              <input
                autoComplete="off"
                className="input mt-2 w-full"
                disabled={isSubmitting}
                name="accessCode"
                required
                type="password"
              />
            </label>
            <button
              className="button button-primary mt-6 w-full"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Verifying access…" : "Continue to secure upload"}
            </button>
          </form>
        ) : null}

        {stage === "upload" ? (
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <section className="surface-card p-6 sm:p-8">
              <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 p-8 text-center">
                <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-white text-teal-700 shadow-sm">
                  <Icon name="upload" size={21} />
                </div>
                <h2 className="mt-5 text-lg font-semibold">Select exactly two PDFs</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Maximum 1.5 MB per file and under 3 MB combined. The multipart request remains
                  under the 3.5 MB server limit.
                </p>
                <label className="button button-secondary mt-6 cursor-pointer">
                  Choose PDF offers
                  <input
                    accept="application/pdf,.pdf"
                    className="sr-only"
                    disabled={isExtracting}
                    multiple
                    onChange={(event) => chooseFiles(Array.from(event.target.files || []))}
                    type="file"
                  />
                </label>
              </div>
              {files.length === 2 ? (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {files.map((file) => (
                    <div
                      className="rounded-xl border border-slate-200 bg-white p-4"
                      key={`${file.name}-${file.size}`}
                    >
                      <p className="truncate text-sm font-semibold text-slate-800">{file.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{formatBytes(file.size)} · PDF</p>
                    </div>
                  ))}
                </div>
              ) : null}
              <button
                className="button button-primary mt-6 w-full sm:w-auto"
                disabled={files.length !== 2 || isExtracting}
                onClick={extract}
                type="button"
              >
                {isExtracting ? "Analyzing offers…" : "Extract and normalize offers"}
                <Icon name="spark" />
              </button>
            </section>
            <ProcessingStages active={isExtracting} />
          </div>
        ) : null}

        {stage === "review" ? (
          <div>
            <Alert tone="info" title="Human confirmation is required">
              Edit any incorrect value before continuing. Every edit is marked as a User correction;
              only this confirmed record enters the deterministic financial engine.
            </Alert>
            <div className="mt-6 grid gap-6 xl:grid-cols-2">
              {offers.map((offer, offerIndex) => (
                <OfferReviewCard
                  corrections={corrections}
                  key={`review-${offerIndex}`}
                  offer={offer}
                  offerIndex={offerIndex}
                  onUpdate={updateField}
                />
              ))}
            </div>
            <div className="mt-7 flex flex-col-reverse justify-end gap-3 border-t border-slate-200 pt-6 sm:flex-row">
              <button
                className="button button-secondary"
                onClick={() => {
                  setStage("upload");
                  setOffers([]);
                  setOriginalOffers([]);
                  setCorrections([]);
                }}
                type="button"
              >
                Choose different files
              </button>
              <button className="button button-primary" onClick={confirm} type="button">
                Confirm normalized offers
                <Icon name="arrow-right" />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}

function ProcessingStages({ active }: { active: boolean }) {
  const stages = [
    "Validating documents",
    "Extracting commercial terms",
    "Normalizing offers",
    "Linking evidence",
    "Preparing comparison",
  ];
  return (
    <aside className="surface-card h-fit p-6">
      <h2 className="text-sm font-semibold text-slate-900">Secure processing</h2>
      <p className="mt-2 text-xs leading-5 text-slate-500">
        Server-only, in-memory processing. No upload or result persistence.
      </p>
      <ol className="mt-5 space-y-4">
        {stages.map((label, index) => (
          <li className="flex items-center gap-3 text-sm" key={label}>
            <span
              className={`grid size-7 place-items-center rounded-full text-[11px] font-bold ${active && index === 1 ? "bg-teal-700 text-white" : index === 0 && active ? "bg-teal-50 text-teal-700" : "bg-slate-100 text-slate-400"}`}
            >
              {index + 1}
            </span>
            <span
              className={active && index <= 1 ? "font-semibold text-slate-800" : "text-slate-500"}
            >
              {label}
            </span>
          </li>
        ))}
      </ol>
      {active ? (
        <p className="mt-5 text-xs leading-5 text-teal-700" role="status">
          Validation passed. The server is extracting both documents in parallel; later stages are
          completed before the review record is returned.
        </p>
      ) : null}
    </aside>
  );
}

function OfferReviewCard({
  offer,
  offerIndex,
  corrections,
  onUpdate,
}: {
  offer: NormalizedOffer;
  offerIndex: number;
  corrections: UserCorrection[];
  onUpdate: (index: number, field: EvidenceField, value: string | number | null | string[]) => void;
}) {
  const isCorrection = (field: EvidenceField) =>
    corrections.some((item) => item.offerIndex === offerIndex && item.field === field);
  const stringFields = [
    "vendorName",
    "offerTitle",
    "currency",
    "financingTerms",
    "serviceTerms",
    "energyImpact",
    "laborImpact",
  ] as const;

  return (
    <article className="surface-card overflow-hidden">
      <header className="border-b border-slate-100 bg-slate-50/70 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Offer {offerIndex + 1}</p>
            <h2 className="mt-1 text-lg font-semibold">{offer.vendorName || "Unknown vendor"}</h2>
          </div>
          <span className={`confidence confidence-${offer.confidence.toLowerCase()}`}>
            {offer.confidence} confidence
          </span>
        </div>
      </header>
      <div className="space-y-6 p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {stringFields.map((field) => {
            const isLong = [
              "financingTerms",
              "serviceTerms",
              "energyImpact",
              "laborImpact",
            ].includes(field);
            return (
              <ReviewField
                corrected={isCorrection(field)}
                evidence={offer.evidence.filter((item) => item.field === field)}
                key={field}
                label={fieldLabels[field]}
                wide={isLong}
              >
                {isLong ? (
                  <textarea
                    className="input min-h-24 w-full"
                    onChange={(event) =>
                      onUpdate(offerIndex, field, event.target.value.trim() || null)
                    }
                    value={(offer[field] as string | null) || ""}
                  />
                ) : (
                  <input
                    className="input w-full"
                    maxLength={field === "currency" ? 3 : 240}
                    onChange={(event) =>
                      onUpdate(
                        offerIndex,
                        field,
                        (field === "currency"
                          ? event.target.value.toUpperCase()
                          : event.target.value
                        ).trim() || null,
                      )
                    }
                    value={(offer[field] as string | null) || ""}
                  />
                )}
              </ReviewField>
            );
          })}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {numericFields.map((field) => (
            <ReviewField
              corrected={isCorrection(field)}
              evidence={offer.evidence.filter((item) => item.field === field)}
              key={field}
              label={fieldLabels[field]}
            >
              <input
                className="input w-full"
                min="0"
                onChange={(event) =>
                  onUpdate(
                    offerIndex,
                    field,
                    event.target.value === "" ? null : Number(event.target.value),
                  )
                }
                step="any"
                type="number"
                value={offer[field] ?? ""}
              />
            </ReviewField>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {listFields.map((field) => (
            <ReviewField
              corrected={isCorrection(field as EvidenceField)}
              evidence={offer.evidence.filter((item) => item.field === field)}
              key={field}
              label={`${fieldLabels[field]} · one item per line`}
              wide
            >
              <textarea
                className="input min-h-28 w-full"
                onChange={(event) =>
                  onUpdate(
                    offerIndex,
                    field as EvidenceField,
                    event.target.value
                      .split("\n")
                      .map((item) => item.trim())
                      .filter(Boolean),
                  )
                }
                value={offer[field].join("\n")}
              />
            </ReviewField>
          ))}
        </div>

        <details className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <summary className="cursor-pointer text-sm font-semibold text-slate-800">
            Review all source evidence ({offer.evidence.length})
          </summary>
          <div className="mt-4 space-y-3">
            {offer.evidence.map((evidence, index) => (
              <blockquote
                className="rounded-lg border border-slate-200 bg-white p-3"
                key={`${evidence.field}-${index}`}
              >
                <div className="flex flex-wrap justify-between gap-2 text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                  <span>{fieldLabels[evidence.field]}</span>
                  <span>
                    {evidence.documentName} ·{" "}
                    {evidence.pageNumber ? `Page ${evidence.pageNumber}` : "Page unavailable"}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-600">“{evidence.excerpt}”</p>
              </blockquote>
            ))}
          </div>
        </details>
      </div>
    </article>
  );
}

function ReviewField({
  label,
  corrected,
  evidence,
  children,
  wide = false,
}: {
  label: string;
  corrected: boolean;
  evidence: NormalizedOffer["evidence"];
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={wide ? "sm:col-span-2" : ""}>
      <span className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
        {label}
        {corrected ? <ClassificationBadge compact kind="correction" /> : null}
        {!corrected && evidence.length > 0 ? (
          <ClassificationBadge compact kind="documented" />
        ) : null}
        {!corrected && evidence.length === 0 ? (
          <ClassificationBadge compact kind="missing" />
        ) : null}
      </span>
      {children}
      {evidence[0] ? (
        <span className="mt-2 block text-[10px] leading-4 text-slate-400">
          {evidence[0].documentName} ·{" "}
          {evidence[0].pageNumber ? `Page ${evidence[0].pageNumber}` : "Page unavailable"}
        </span>
      ) : null}
    </label>
  );
}

export function ApprovedRealOfferPanel({
  offers,
  correctionCount,
  onContinue,
}: {
  offers: SupplierOffer[];
  correctionCount: number;
  onContinue: () => void;
}) {
  return (
    <div>
      <SectionHeading
        description="These two reviewed records are held only in this browser session. The original PDFs are no longer retained by the application."
        eyebrow="Step 2 · Confirmed offer set"
        title="Supplier offers ready"
      />
      <Alert tone="success" title="Human review complete">
        Only confirmed facts and {correctionCount} user{" "}
        {correctionCount === 1 ? "correction" : "corrections"} enter the comparison. Unknown values
        remain missing.
      </Alert>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {offers.map((offer) => (
          <article className="surface-card p-5 sm:p-6" key={offer.id}>
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-slate-900 text-sm font-bold text-white">
                {offer.mark}
              </span>
              <div className="min-w-0">
                <h2 className="truncate font-semibold text-slate-900">{offer.vendor}</h2>
                <p className="mt-1 truncate text-xs text-slate-500">
                  {offer.documentName} · {offer.documentSize}
                </p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <ClassificationBadge compact kind="documented" />
              {correctionCount ? <ClassificationBadge compact kind="correction" /> : null}
              {offer.missingInformation.length ? (
                <ClassificationBadge compact kind="missing" />
              ) : null}
            </div>
          </article>
        ))}
      </div>
      <div className="mt-7 flex justify-end border-t border-slate-200 pt-6">
        <button className="button button-primary" onClick={onContinue} type="button">
          Compare normalized offers <Icon name="arrow-right" />
        </button>
      </div>
    </div>
  );
}

function formatBytes(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const REVIEWED_FIELDS_FOR_TESTS = evidenceFieldNames;
