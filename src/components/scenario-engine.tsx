"use client";

import type { FinancialMetrics, ScenarioInputs, ScenarioKey, SupplierOffer } from "@/domain/types";
import { demoScenarios } from "@/data/demo-project";
import { formatCurrency, formatPercent } from "@/lib/format";

import { Icon } from "./icons";
import { ClassificationBadge, EmptyState, SectionHeading } from "./ui";

const scenarioLabels: Record<
  Exclude<ScenarioKey, "custom">,
  { label: string; description: string }
> = {
  conservative: { label: "Conservative", description: "Lower benefits, higher operating cost" },
  base: { label: "Base", description: "Most reasonable planning case" },
  upside: { label: "Upside", description: "Higher realization and residual value" },
};

const realScenarios: Record<Exclude<ScenarioKey, "custom">, ScenarioInputs> = {
  conservative: {
    discountRate: 10,
    annualSavings: 0,
    annualAdditionalRevenue: 0,
    annualOperatingCost: 0,
    residualValue: 0,
    analysisHorizon: 5,
  },
  base: {
    discountRate: 8,
    annualSavings: 0,
    annualAdditionalRevenue: 0,
    annualOperatingCost: 0,
    residualValue: 0,
    analysisHorizon: 5,
  },
  upside: {
    discountRate: 6,
    annualSavings: 0,
    annualAdditionalRevenue: 0,
    annualOperatingCost: 0,
    residualValue: 0,
    analysisHorizon: 5,
  },
};

export function ScenarioEnginePanel({
  offers,
  metrics,
  inputs,
  scenarioKey,
  currency,
  onInputsChange,
  onScenarioChange,
  onContinue,
  onBack,
  source = "demo",
  isContinuing = false,
}: {
  offers: SupplierOffer[];
  metrics: FinancialMetrics[];
  inputs: ScenarioInputs;
  scenarioKey: ScenarioKey;
  currency: string;
  onInputsChange: (inputs: ScenarioInputs) => void;
  onScenarioChange: (key: Exclude<ScenarioKey, "custom">, inputs: ScenarioInputs) => void;
  onContinue: () => void;
  onBack: () => void;
  source?: "demo" | "real";
  isContinuing?: boolean;
}) {
  if (offers.length < 2) {
    return (
      <EmptyState
        action={
          <button className="button button-primary" onClick={onBack} type="button">
            Return to supplier offers
          </button>
        }
        description="Financial scenarios require the complete synthetic comparison set."
        title="No comparison is ready"
      />
    );
  }

  const updateInput = (key: keyof ScenarioInputs, value: number) => {
    onInputsChange({ ...inputs, [key]: Number.isFinite(value) ? value : 0 });
  };
  const maxTco = Math.max(...metrics.map((metric) => metric.fiveYearTco));

  return (
    <div>
      <SectionHeading
        description="Stress-test the economics with transparent assumptions. All supplier metrics are recalculated immediately in decimal-safe TypeScript."
        eyebrow="Step 4 · Test the economics"
        title="Financial scenario engine"
      />

      <div className="scenario-tabs" role="tablist" aria-label="Financial scenario">
        {(
          Object.entries(scenarioLabels) as Array<
            [Exclude<ScenarioKey, "custom">, (typeof scenarioLabels)["base"]]
          >
        ).map(([key, scenario]) => (
          <button
            aria-selected={scenarioKey === key}
            className={scenarioKey === key ? "scenario-tab-active" : ""}
            key={key}
            onClick={() =>
              onScenarioChange(key, source === "real" ? realScenarios[key] : demoScenarios[key])
            }
            role="tab"
            type="button"
          >
            <strong>{scenario.label}</strong>
            <span>{scenario.description}</span>
          </button>
        ))}
        {scenarioKey === "custom" ? (
          <span className="scenario-custom-label">Custom inputs</span>
        ) : null}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[340px_1fr]">
        <aside className="surface-card h-fit p-5 sm:p-6 xl:sticky xl:top-24">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold tracking-[-0.02em] text-slate-900">
                Scenario assumptions
              </h2>
              <p className="mt-1 text-xs text-slate-500">Applied consistently to both offers</p>
            </div>
            <ClassificationBadge compact kind="assumption" />
          </div>
          <div className="mt-6 space-y-4">
            <ScenarioInput
              label="Discount rate"
              max={50}
              onChange={(value) => updateInput("discountRate", value)}
              step={0.5}
              suffix="%"
              value={inputs.discountRate}
            />
            <ScenarioInput
              currency={currency}
              label="Annual savings"
              onChange={(value) => updateInput("annualSavings", value)}
              step={5000}
              value={inputs.annualSavings}
            />
            <ScenarioInput
              currency={currency}
              label="Annual additional revenue"
              onChange={(value) => updateInput("annualAdditionalRevenue", value)}
              step={5000}
              value={inputs.annualAdditionalRevenue}
            />
            <ScenarioInput
              currency={currency}
              label="Annual operating cost"
              onChange={(value) => updateInput("annualOperatingCost", value)}
              step={5000}
              value={inputs.annualOperatingCost}
            />
            <ScenarioInput
              currency={currency}
              label="Reference residual value"
              onChange={(value) => updateInput("residualValue", value)}
              step={5000}
              value={inputs.residualValue}
            />
            <ScenarioInput
              label="Analysis horizon"
              max={15}
              min={1}
              onChange={(value) => updateInput("analysisHorizon", Math.round(value))}
              step={1}
              suffix="years"
              value={inputs.analysisHorizon}
            />
          </div>
          <p className="mt-5 border-t border-slate-100 pt-4 text-[11px] leading-5 text-slate-400">
            {source === "real"
              ? "Start from zero and enter only assumptions approved by the project owner. Documented supplier residual values override the common residual assumption."
              : "Supplier-specific performance factors are documented in the demo model and applied to these common assumptions."}
          </p>
        </aside>

        <div className="space-y-5">
          {offers.map((offer, offerIndex) => {
            const offerMetrics = metrics.find((metric) => metric.offerId === offer.id)!;
            const tcoWidth = (offerMetrics.fiveYearTco / maxTco) * 100;
            return (
              <article className={`financial-card financial-${offer.id}`} key={offer.id}>
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-xl bg-slate-900 text-sm font-bold text-white">
                      {offer.mark}
                    </span>
                    <div>
                      <h2 className="font-semibold tracking-[-0.02em] text-slate-900">
                        {offer.vendor}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Scenario-adjusted financial case
                      </p>
                    </div>
                  </div>
                  <ClassificationBadge compact kind="calculated" />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4">
                  <Metric
                    label="Initial investment"
                    value={formatCurrency(offerMetrics.totalInitialInvestment, currency, true)}
                  />
                  <Metric
                    label={`${inputs.analysisHorizon}Y TCO`}
                    value={formatCurrency(offerMetrics.fiveYearTco, currency, true)}
                    emphasize
                  />
                  <Metric label="ROI" value={formatPercent(offerMetrics.roiPercent)} />
                  <Metric
                    label="Payback"
                    value={
                      offerMetrics.paybackYears === null
                        ? "Not reached"
                        : offerMetrics.paybackWithinHorizon
                          ? `${offerMetrics.paybackYears.toFixed(1)} years`
                          : `>${inputs.analysisHorizon} years`
                    }
                  />
                  <Metric
                    label="Annual benefit"
                    value={formatCurrency(offerMetrics.annualFinancialBenefit, currency, true)}
                  />
                  <Metric
                    label="Annual recurring"
                    value={formatCurrency(offerMetrics.annualRecurringCost, currency, true)}
                  />
                  <Metric
                    label="NPV"
                    value={formatCurrency(offerMetrics.npv, currency, true)}
                    positive={offerMetrics.npv > 0}
                  />
                  <Metric
                    label="Residual impact"
                    value={formatCurrency(offerMetrics.residualValueImpact, currency, true)}
                  />
                </div>

                <div className="mt-6 rounded-xl bg-slate-50 p-4">
                  <div className="mb-2 flex items-center justify-between gap-4 text-xs">
                    <span className="font-medium text-slate-500">Risk-adjusted total cost</span>
                    <span className="font-bold tabular-nums text-slate-800">
                      {formatCurrency(offerMetrics.fiveYearTco, currency)}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-200/70">
                    <div
                      className={`h-full rounded-full ${offerIndex === 1 ? "bg-teal-600" : "bg-amber-500"}`}
                      style={{ width: `${tcoWidth}%` }}
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                    <span>
                      Initial {formatCurrency(offerMetrics.totalInitialInvestment, currency, true)}
                    </span>
                    <span>
                      Recurring{" "}
                      {formatCurrency(
                        offerMetrics.annualRecurringCost * inputs.analysisHorizon,
                        currency,
                        true,
                      )}
                    </span>
                    <span>
                      Less residual{" "}
                      {formatCurrency(offerMetrics.residualValueImpact, currency, true)}
                    </span>
                  </div>
                  <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-4 text-amber-700">
                    <Icon className="mt-0.5 shrink-0" name="info" size={12} />
                    Quantified metrics exclude {offerMetrics.excludedMissingItems.length} unpriced
                    missing
                    {offerMetrics.excludedMissingItems.length === 1 ? " item" : " items"}; review
                    them before approval.
                  </p>
                </div>
              </article>
            );
          })}

          <div className="surface-card p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-xl bg-slate-100 text-slate-700">
                <Icon name="info" size={17} />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Calculation contract</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  No model arithmetic. No missing value silently becomes zero.
                </p>
              </div>
            </div>
            <div className="mt-5 grid gap-4 text-xs leading-5 text-slate-500 sm:grid-cols-2 lg:grid-cols-4">
              <Formula label="TCO" formula="Initial + recurring costs − residual" />
              <Formula label="ROI" formula="(Benefits − TCO) ÷ TCO" />
              <Formula label="Payback" formula="Initial ÷ annual net cash flow" />
              <Formula label="NPV" formula="Discounted net cash flows + residual" />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-7 flex justify-end border-t border-slate-200 pt-6">
        <button
          className="button button-primary"
          disabled={isContinuing}
          onClick={onContinue}
          type="button"
        >
          {isContinuing ? "Preparing evidence-backed explanation…" : "Open decision board"}
          <Icon name="arrow-right" />
        </button>
      </div>
    </div>
  );
}

function ScenarioInput({
  label,
  value,
  onChange,
  currency,
  suffix,
  min = 0,
  max,
  step,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  currency?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step: number;
}) {
  return (
    <label className="scenario-input">
      <span>{label}</span>
      <div>
        {currency ? <small>{currency}</small> : null}
        <input
          max={max}
          min={min}
          onChange={(event) => onChange(Number(event.target.value))}
          step={step}
          type="number"
          value={value}
        />
        {suffix ? <small>{suffix}</small> : null}
      </div>
    </label>
  );
}

function Metric({
  label,
  value,
  emphasize = false,
  positive = false,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
  positive?: boolean;
}) {
  return (
    <div>
      <p className="text-[10px] font-bold tracking-[0.1em] text-slate-400 uppercase">{label}</p>
      <p
        className={`mt-1.5 text-xl font-semibold tracking-[-0.03em] tabular-nums ${
          emphasize ? "text-teal-700" : positive ? "text-emerald-700" : "text-slate-900"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function Formula({ label, formula }: { label: string; formula: string }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
      <p className="font-bold text-slate-700">{label}</p>
      <p className="mt-1">{formula}</p>
    </div>
  );
}
