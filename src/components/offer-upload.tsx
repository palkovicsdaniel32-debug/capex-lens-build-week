"use client";

import type { ChangeEvent } from "react";

import type { SupplierOffer } from "@/domain/types";

import { Icon } from "./icons";
import { Alert, EmptyState, SectionHeading } from "./ui";

export type UploadStatus = "queued" | "processing" | "success" | "error";

export function OfferUploadPanel({
  allOffers,
  activeOffers,
  statuses,
  message,
  onAddDemo,
  onRemove,
  onRealFile,
  onContinue,
}: {
  allOffers: SupplierOffer[];
  activeOffers: SupplierOffer[];
  statuses: Record<SupplierOffer["id"], UploadStatus>;
  message: string | null;
  onAddDemo: () => void;
  onRemove: (id: SupplierOffer["id"]) => void;
  onRealFile: (file: File | null) => void;
  onContinue: () => void;
}) {
  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    onRealFile(event.target.files?.[0] ?? null);
    event.target.value = "";
  };

  return (
    <div>
      <SectionHeading
        action={
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
            Simulated extraction
          </span>
        }
        description="Add supplier offers to the Phase 1 decision set. This fallback workspace uses original synthetic fixtures; live PDF extraction is available only through the separate protected path."
        eyebrow="Step 2 · Assemble the evidence"
        title="Supplier offers"
      />

      <Alert tone="info" title="Demo data boundary">
        These supplier documents are fictional. Selecting a PDF here shows a validation message and
        never uploads it; return home for the protected Phase 2 path.
      </Alert>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_330px]">
        <div>
          {activeOffers.length === 0 ? (
            <EmptyState
              action={
                <button className="button button-primary" onClick={onAddDemo} type="button">
                  <Icon name="spark" />
                  Add sample offers
                </button>
              }
              description="Load the two synthetic proposals to see the complete normalization and decision workflow."
              icon="upload"
              title="No supplier offers yet"
            />
          ) : (
            <div className="space-y-4">
              {activeOffers.map((offer) => (
                <OfferFileCard
                  key={offer.id}
                  offer={offer}
                  onRemove={() => onRemove(offer.id)}
                  status={statuses[offer.id]}
                />
              ))}
              {activeOffers.length < allOffers.length ? (
                <button className="add-offer-row" onClick={onAddDemo} type="button">
                  <span className="grid size-9 place-items-center rounded-xl bg-teal-50 text-teal-700">
                    <Icon name="plus" />
                  </span>
                  <span>
                    <strong>Add remaining sample offer</strong>
                    <small>Restore the complete synthetic comparison set</small>
                  </span>
                </button>
              ) : null}
            </div>
          )}

          {message ? (
            <div className="mt-4">
              <Alert tone="error" title="Document not added">
                {message}
              </Alert>
            </div>
          ) : null}

          <div className="mt-6 flex flex-col justify-between gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center">
            <p className="text-sm text-slate-500">
              {activeOffers.length} of {allOffers.length} demo offers in this analysis
            </p>
            <button
              className="button button-primary"
              disabled={
                activeOffers.length < 2 ||
                activeOffers.some((offer) => statuses[offer.id] !== "success")
              }
              onClick={onContinue}
              type="button"
            >
              Review normalized offers
              <Icon name="arrow-right" />
            </button>
          </div>
        </div>

        <aside className="space-y-4">
          <label className="upload-zone" htmlFor="phase-one-file">
            <span className="grid size-11 place-items-center rounded-2xl bg-white text-teal-700 shadow-sm">
              <Icon name="upload" size={20} />
            </span>
            <strong>Choose a supplier PDF</strong>
            <span>PDF only · up to 10 MB</span>
            <span className="mt-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold tracking-wide text-amber-800 uppercase">
              Separate protected path
            </span>
          </label>
          <input
            accept="application/pdf,.pdf"
            className="sr-only"
            id="phase-one-file"
            onChange={handleFile}
            type="file"
          />

          <div className="surface-card p-5">
            <p className="text-sm font-semibold text-slate-800">Processing stages</p>
            <ol className="mt-4 space-y-3">
              {[
                ["1", "Validate document", true],
                ["2", "Extract commercial terms", true],
                ["3", "Normalize financial inputs", true],
                ["4", "Link source evidence", true],
              ].map(([number, label]) => (
                <li className="flex items-center gap-3 text-sm text-slate-600" key={String(number)}>
                  <span className="grid size-6 place-items-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">
                    {number}
                  </span>
                  {label}
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}

function OfferFileCard({
  offer,
  status,
  onRemove,
}: {
  offer: SupplierOffer;
  status: UploadStatus;
  onRemove: () => void;
}) {
  const isProcessing = status === "processing" || status === "queued";

  return (
    <article className="surface-card overflow-hidden">
      <div className="flex items-start gap-4 p-5 sm:items-center sm:p-6">
        <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-slate-900 text-sm font-bold text-white">
          {offer.mark}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center sm:gap-4">
            <div className="min-w-0">
              <h2 className="truncate font-semibold tracking-[-0.015em] text-slate-900">
                {offer.vendor}
              </h2>
              <p className="mt-1 truncate text-xs text-slate-500">
                {offer.documentName} · {offer.documentSize}
              </p>
            </div>
            <StatusPill status={status} />
          </div>
          {isProcessing ? (
            <div className="mt-4">
              <div className="mb-2 flex justify-between text-[11px] font-medium text-slate-500">
                <span>
                  {status === "queued" ? "Waiting to process" : "Normalizing offer terms"}
                </span>
                <span>{status === "queued" ? "12%" : "68%"}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className="processing-bar h-full rounded-full bg-teal-600" />
              </div>
            </div>
          ) : null}
        </div>
        <button
          aria-label={`Remove ${offer.vendor}`}
          className="icon-button shrink-0"
          onClick={onRemove}
          type="button"
        >
          <Icon name="trash" size={17} />
        </button>
      </div>
      {status === "success" ? (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-xs text-slate-500 sm:px-6">
          <span className="flex items-center gap-1.5 font-medium text-teal-700">
            <Icon name="check" size={14} />
            Normalization complete
          </span>
          <span>{offer.financialProfile.initialCosts.length + 9} terms captured</span>
          <span>{offer.missingInformation.length} missing items flagged</span>
        </div>
      ) : null}
    </article>
  );
}

function StatusPill({ status }: { status: UploadStatus }) {
  const styles: Record<UploadStatus, string> = {
    queued: "bg-slate-100 text-slate-600",
    processing: "bg-blue-50 text-blue-700",
    success: "bg-teal-50 text-teal-700",
    error: "bg-red-50 text-red-700",
  };
  const labels: Record<UploadStatus, string> = {
    queued: "Queued",
    processing: "Processing",
    success: "Ready",
    error: "Needs attention",
  };

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${styles[status]}`}
    >
      {status === "processing" ? (
        <span className="status-pulse size-1.5 rounded-full bg-current" />
      ) : null}
      {status === "success" ? <Icon name="check" size={12} /> : null}
      {labels[status]}
    </span>
  );
}
