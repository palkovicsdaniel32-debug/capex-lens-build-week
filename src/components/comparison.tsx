"use client";

import { useState } from "react";

import type {
  CostLine,
  EvidenceRef,
  FinancialMetrics,
  SourcedValue,
  SupplierOffer,
  ValueClass,
} from "@/domain/types";
import { formatCurrency } from "@/lib/format";

import { Icon } from "./icons";
import { ClassificationBadge, EmptyState, ProgressBar, SectionHeading } from "./ui";

interface ComparisonCell {
  display: string;
  kind: ValueClass;
  evidence?: EvidenceRef;
  note?: string;
}

export function ComparisonPanel({
  offers,
  metrics,
  currency,
  onContinue,
  onBack,
  source = "demo",
}: {
  offers: SupplierOffer[];
  metrics: FinancialMetrics[];
  currency: string;
  onContinue: () => void;
  onBack: () => void;
  source?: "demo" | "real";
}) {
  const [activeEvidence, setActiveEvidence] = useState<{
    label: string;
    offer: SupplierOffer;
    evidence: EvidenceRef;
  } | null>(null);

  if (offers.length < 2) {
    return (
      <EmptyState
        action={
          <button className="button button-primary" onClick={onBack} type="button">
            Return to supplier offers
          </button>
        }
        description="Add both synthetic supplier offers to unlock a normalized side-by-side view."
        title="Two offers are required for comparison"
      />
    );
  }

  const cost = (offer: SupplierOffer, label: string): CostLine | undefined =>
    offer.financialProfile.initialCosts.find((line) => line.label === label);

  const rows: Array<{
    group: string;
    label: string;
    cells: ComparisonCell[];
  }> = [
    {
      group: "Commercial",
      label: "Base price",
      cells: offers.map((offer) => currencyCell(cost(offer, "Base equipment"), currency)),
    },
    {
      group: "Commercial",
      label: "Implementation",
      cells: offers.map((offer) =>
        currencyCell(
          cost(offer, "Implementation") ?? cost(offer, "Implementation allowance"),
          currency,
        ),
      ),
    },
    {
      group: "Commercial",
      label: "Delivery",
      cells: offers.map((offer) => currencyCell(cost(offer, "Delivery"), currency)),
    },
    {
      group: "Commercial",
      label: "Installation",
      cells: offers.map((offer) =>
        currencyCell(
          cost(offer, "Installation") ?? cost(offer, "Installation allowance"),
          currency,
          true,
        ),
      ),
    },
    {
      group: "Commercial",
      label: "Training",
      cells: offers.map((offer) =>
        currencyCell(cost(offer, "Training") ?? cost(offer, "Training allowance"), currency, true),
      ),
    },
    {
      group: "Commercial",
      label: "Total initial investment",
      cells: offers.map((offer) => ({
        display: formatCurrency(
          metrics.find((metric) => metric.offerId === offer.id)?.totalInitialInvestment ?? 0,
          currency,
        ),
        kind: "calculated" as const,
        note: "Sum of documented costs and explicit allowances.",
      })),
    },
    {
      group: "Delivery & support",
      label: "Delivery lead time",
      cells: offers.map((offer) => sourcedCell(offer.deliveryWeeks, (value) => `${value} weeks`)),
    },
    {
      group: "Delivery & support",
      label: "Warranty",
      cells: offers.map((offer) => sourcedCell(offer.warrantyMonths, (value) => `${value} months`)),
    },
    {
      group: "Delivery & support",
      label: "Service response",
      cells: offers.map((offer) =>
        sourcedCell(offer.serviceResponseHours, (value) => `${value} hours`),
      ),
    },
    {
      group: "Delivery & support",
      label: "Service terms",
      cells: offers.map((offer) => sourcedCell(offer.serviceTerms)),
    },
    {
      group: "Operating impact",
      label: "Annual service cost",
      cells: offers.map((offer) =>
        currencyCell(offer.financialProfile.annualServiceCost, currency),
      ),
    },
    {
      group: "Operating impact",
      label: "Energy impact",
      cells: offers.map((offer) => sourcedCell(offer.energyImpact)),
    },
    {
      group: "Operating impact",
      label: "Labor impact",
      cells: offers.map((offer) => sourcedCell(offer.laborImpact)),
    },
  ];

  return (
    <div>
      <SectionHeading
        description="Supplier language is mapped into a common decision schema while preserving assumptions, gaps, and source evidence."
        eyebrow="Step 3 · Normalize the offers"
        title="Side-by-side comparison"
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <ClassificationBadge compact kind="documented" />
        <ClassificationBadge compact kind="calculated" />
        <ClassificationBadge compact kind="assumption" />
        {source === "real" ? <ClassificationBadge compact kind="correction" /> : null}
        <ClassificationBadge compact kind="missing" />
        <ClassificationBadge
          compact
          kind="recommendation"
          label={source === "real" ? "AI qualitative explanation" : "Recommendation · simulated"}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {offers.map((offer) => (
          <article className={`vendor-summary vendor-${offer.id}`} key={offer.id}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-slate-900 text-sm font-bold text-white">
                  {offer.mark}
                </span>
                <div>
                  <h2 className="font-semibold tracking-[-0.02em] text-slate-900">
                    {offer.vendor}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">{offer.documentName}</p>
                </div>
              </div>
              <span className={`confidence confidence-${offer.confidence.toLowerCase()}`}>
                {offer.confidence} confidence
              </span>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-4">
              <SummaryMeasure label="Completeness" value={offer.completenessScore} />
              <SummaryMeasure label="Risk quality" value={offer.riskScore} />
              <SummaryMeasure label="Delivery" value={offer.deliveryScore} />
            </div>
          </article>
        ))}
      </div>

      <div className="surface-card mt-6 overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[820px]">
            <div className="comparison-grid comparison-header">
              <div>Normalized term</div>
              {offers.map((offer) => (
                <div key={offer.id}>{offer.vendor}</div>
              ))}
            </div>
            {rows.map((row, rowIndex) => {
              const showGroup = rowIndex === 0 || rows[rowIndex - 1]?.group !== row.group;
              return (
                <div key={`${row.group}-${row.label}`}>
                  {showGroup ? <div className="comparison-group">{row.group}</div> : null}
                  <div className="comparison-grid comparison-row">
                    <div className="comparison-label">{row.label}</div>
                    {row.cells.map((cell, index) => (
                      <div className="comparison-cell" key={`${row.label}-${offers[index]?.id}`}>
                        <p
                          className={cell.kind === "missing" ? "text-amber-800" : "text-slate-800"}
                        >
                          {cell.display}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <ClassificationBadge compact kind={cell.kind} />
                          {cell.evidence ? (
                            <button
                              className="evidence-link"
                              onClick={() =>
                                setActiveEvidence({
                                  label: row.label,
                                  offer: offers[index]!,
                                  evidence: cell.evidence!,
                                })
                              }
                              type="button"
                            >
                              <Icon name="evidence" size={13} />
                              Source
                            </button>
                          ) : null}
                        </div>
                        {cell.note && !cell.evidence ? (
                          <p className="mt-2 text-[11px] leading-4 text-slate-400">{cell.note}</p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <OfferListCard offers={offers} title="Included scope" type="includedItems" />
        <OfferListCard offers={offers} title="Excluded scope" type="excludedItems" />
        <OfferListCard
          offers={offers}
          title="Missing information"
          type="missingInformation"
          warning
        />
      </div>

      <div className="mt-7 flex justify-end border-t border-slate-200 pt-6">
        <button className="button button-primary" onClick={onContinue} type="button">
          Model financial scenarios
          <Icon name="arrow-right" />
        </button>
      </div>

      {activeEvidence ? (
        <EvidenceDrawer data={activeEvidence} onClose={() => setActiveEvidence(null)} />
      ) : null}
    </div>
  );
}

function sourcedCell<T>(field: SourcedValue<T>, format?: (value: T) => string): ComparisonCell {
  if (field.value === null) {
    return {
      display: field.note ?? "Not provided",
      kind: "missing",
      note: field.note,
    };
  }
  return {
    display: format ? format(field.value) : String(field.value),
    kind: field.classification,
    evidence: field.evidence,
    note: field.note,
  };
}

function currencyCell(
  line: CostLine | undefined,
  currency: string,
  includedWhenZero = false,
): ComparisonCell {
  if (!line || line.value === null) {
    return { display: "Not provided", kind: "missing" };
  }
  return {
    display:
      includedWhenZero && line.value === 0
        ? "Included in base price"
        : formatCurrency(line.value, currency),
    kind: line.classification,
    evidence: line.evidence,
    note: line.note,
  };
}

function SummaryMeasure({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-2 flex items-end justify-between gap-2">
        <span className="text-[11px] font-medium text-slate-500">{label}</span>
        <span className="text-sm font-bold tabular-nums text-slate-900">{value}</span>
      </div>
      <ProgressBar value={value} />
    </div>
  );
}

function OfferListCard({
  offers,
  title,
  type,
  warning = false,
}: {
  offers: SupplierOffer[];
  title: string;
  type: "includedItems" | "excludedItems" | "missingInformation";
  warning?: boolean;
}) {
  return (
    <section className="surface-card p-5">
      <div className="mb-5 flex items-center gap-2">
        <Icon
          className={warning ? "text-amber-700" : "text-teal-700"}
          name={warning ? "risk" : "check"}
          size={17}
        />
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      </div>
      <div className="space-y-5">
        {offers.map((offer) => (
          <div key={offer.id}>
            <p className="text-[10px] font-bold tracking-[0.12em] text-slate-400 uppercase">
              {offer.shortName}
            </p>
            <ul className="mt-2 space-y-2">
              {offer[type].map((item, index) => (
                <li
                  className="flex gap-2 text-xs leading-5 text-slate-600"
                  key={`${offer.id}-${index}`}
                >
                  <span
                    className={`mt-2 size-1 shrink-0 rounded-full ${warning ? "bg-amber-500" : "bg-teal-600"}`}
                  />
                  {item.value}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function EvidenceDrawer({
  data,
  onClose,
}: {
  data: { label: string; offer: SupplierOffer; evidence: EvidenceRef };
  onClose: () => void;
}) {
  return (
    <div aria-label="Source evidence" aria-modal="true" className="evidence-overlay" role="dialog">
      <button
        aria-label="Close source evidence"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        type="button"
      />
      <aside className="evidence-drawer">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:px-6">
          <div>
            <p className="eyebrow">Source evidence</p>
            <h2 className="mt-1 text-lg font-semibold tracking-[-0.02em]">{data.label}</h2>
          </div>
          <button aria-label="Close" className="icon-button" onClick={onClose} type="button">
            <Icon name="close" />
          </button>
        </div>
        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="grid size-9 place-items-center rounded-lg bg-white text-slate-600 shadow-sm">
              <Icon name="document" size={17} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-800">
                {data.evidence.document}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {data.offer.vendor} ·{" "}
                {data.evidence.page ? `Page ${data.evidence.page}` : "Page unavailable"}
              </p>
            </div>
          </div>
          <blockquote className="mt-6 border-l-2 border-teal-600 pl-4 text-base leading-7 text-slate-700">
            “{data.evidence.excerpt}”
          </blockquote>
          <div className="mt-6">
            <ClassificationBadge kind="documented" />
          </div>
          <p className="mt-5 text-xs leading-5 text-slate-500">
            {data.offer.id.startsWith("real-offer-")
              ? "This reference was returned by structured extraction and retained only after human review. Verify the excerpt against the original synthetic or non-confidential PDF before approval."
              : "Phase 1 uses a synthetic evidence map. The protected Phase 2 path creates references from structured extraction."}
          </p>
        </div>
      </aside>
    </div>
  );
}
