"use client";

import { useMemo, useState } from "react";

import { investmentCategories, type EvaluationWeights, type InvestmentBrief } from "@/domain/types";
import { investmentBriefSchema } from "@/domain/schemas";
import { formatCurrency } from "@/lib/format";

import { Icon } from "./icons";
import { Alert, SectionHeading } from "./ui";

type BriefField = Exclude<keyof InvestmentBrief, "weights">;

export function InvestmentBriefPanel({
  brief,
  onChange,
  onContinue,
}: {
  brief: InvestmentBrief;
  onChange: (brief: InvestmentBrief) => void;
  onContinue: () => void;
}) {
  const [showErrors, setShowErrors] = useState(false);
  const result = useMemo(() => investmentBriefSchema.safeParse(brief), [brief]);
  const totalWeight = Object.values(brief.weights).reduce((sum, value) => sum + value, 0);
  const fieldErrors = !result.success
    ? Object.fromEntries(result.error.issues.map((issue) => [issue.path.join("."), issue.message]))
    : {};

  const update = <K extends BriefField>(field: K, value: InvestmentBrief[K]) => {
    onChange({ ...brief, [field]: value });
  };

  const updateWeight = (field: keyof EvaluationWeights, value: number) => {
    onChange({ ...brief, weights: { ...brief.weights, [field]: value } });
  };

  const continueFlow = () => {
    setShowErrors(true);
    if (result.success) onContinue();
  };

  return (
    <div>
      <SectionHeading
        description="Define what success means before comparing suppliers. These inputs anchor every scenario and recommendation."
        eyebrow="Step 1 · Frame the decision"
        title="Investment brief"
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="surface-card p-5 sm:p-7">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              className="sm:col-span-2"
              error={showErrors ? fieldErrors.name : undefined}
              label="Investment name"
            >
              <input
                id="investment-name"
                onChange={(event) => update("name", event.target.value)}
                placeholder="e.g. Automated packaging line modernization"
                type="text"
                value={brief.name}
              />
            </Field>

            <Field label="Category">
              <select
                id="category"
                onChange={(event) =>
                  update("category", event.target.value as InvestmentBrief["category"])
                }
                value={brief.category}
              >
                {investmentCategories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </Field>

            <Field label="Decision currency">
              <select
                id="currency"
                onChange={(event) =>
                  update("currency", event.target.value as InvestmentBrief["currency"])
                }
                value={brief.currency}
              >
                <option value="USD">USD — US dollar</option>
                <option disabled value="EUR">
                  EUR — Phase 2
                </option>
                <option disabled value="GBP">
                  GBP — Phase 2
                </option>
              </select>
            </Field>

            <Field error={showErrors ? fieldErrors.budget : undefined} label="Approved budget">
              <div className="input-prefix">
                <span>{brief.currency}</span>
                <input
                  id="budget"
                  min="0"
                  onChange={(event) => update("budget", Number(event.target.value))}
                  step="10000"
                  type="number"
                  value={brief.budget || ""}
                />
              </div>
            </Field>

            <Field label="Analysis horizon">
              <select
                id="horizon"
                onChange={(event) => update("horizonYears", Number(event.target.value))}
                value={brief.horizonYears}
              >
                {[1, 3, 5, 7, 10, 15].map((year) => (
                  <option key={year} value={year}>
                    {year} {year === 1 ? "year" : "years"}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              error={showErrors ? fieldErrors.decisionDeadline : undefined}
              label="Decision deadline"
            >
              <input
                id="decision-deadline"
                onChange={(event) => update("decisionDeadline", event.target.value)}
                type="date"
                value={brief.decisionDeadline}
              />
            </Field>

            <Field
              className="sm:col-span-2"
              error={showErrors ? fieldErrors.businessObjective : undefined}
              label="Business objective"
            >
              <textarea
                id="business-objective"
                onChange={(event) => update("businessObjective", event.target.value)}
                placeholder="Describe the operational outcome and why the decision matters."
                rows={4}
                value={brief.businessObjective}
              />
            </Field>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-7">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-lg font-semibold tracking-[-0.02em] text-slate-900">
                  Evaluation weights
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Set the priorities used by the decision score.
                </p>
              </div>
              <span
                className={`weight-total ${totalWeight === 100 ? "weight-total-valid" : "weight-total-error"}`}
              >
                {totalWeight}% total
              </span>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {(
                [
                  ["financial", "Financial value"],
                  ["completeness", "Offer completeness"],
                  ["risk", "Commercial risk"],
                  ["delivery", "Delivery speed"],
                ] as const
              ).map(([key, label]) => (
                <label className="weight-control" key={key}>
                  <span className="flex items-center justify-between gap-4">
                    <span className="text-sm font-semibold text-slate-700">{label}</span>
                    <span className="text-sm font-bold tabular-nums text-slate-900">
                      {brief.weights[key]}%
                    </span>
                  </span>
                  <input
                    aria-label={`${label} weight`}
                    max="80"
                    min="0"
                    onChange={(event) => updateWeight(key, Number(event.target.value))}
                    step="1"
                    type="range"
                    value={brief.weights[key]}
                  />
                </label>
              ))}
            </div>
            {showErrors && totalWeight !== 100 ? (
              <p className="mt-4 text-sm font-medium text-red-700">
                Evaluation weights must total 100%.
              </p>
            ) : null}
          </div>

          {showErrors && !result.success ? (
            <div className="mt-6">
              <Alert tone="error" title="Review the investment brief">
                Complete the highlighted fields and make sure evaluation weights total 100%.
              </Alert>
            </div>
          ) : null}

          <div className="mt-8 flex justify-end border-t border-slate-200 pt-6">
            <button className="button button-primary" onClick={continueFlow} type="button">
              Continue to supplier offers
              <Icon name="arrow-right" />
            </button>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl bg-[#0d2c2a] p-5 text-white sm:p-6">
            <p className="text-xs font-semibold text-teal-200">Decision envelope</p>
            <p className="mt-4 text-3xl font-semibold tracking-[-0.04em]">
              {brief.budget ? formatCurrency(brief.budget, brief.currency, true) : "—"}
            </p>
            <p className="mt-1 text-sm text-teal-50/65">Approved budget</p>
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-5">
              <div>
                <p className="text-xl font-semibold">{brief.horizonYears}y</p>
                <p className="mt-1 text-xs text-teal-50/60">Analysis horizon</p>
              </div>
              <div>
                <p className="text-xl font-semibold">{brief.weights.financial}%</p>
                <p className="mt-1 text-xs text-teal-50/60">Financial weight</p>
              </div>
            </div>
          </div>
          <div className="surface-card p-5">
            <div className="flex items-center gap-3">
              <div className="grid size-9 place-items-center rounded-xl bg-amber-50 text-amber-700">
                <Icon name="info" size={18} />
              </div>
              <p className="text-sm font-semibold text-slate-800">Good decision hygiene</p>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              Weights express business priorities—not certainty. CapEx Lens keeps the score,
              evidence, and missing information visible together.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  className = "",
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`form-field ${className}`}>
      <span>{label}</span>
      {children}
      {error ? <small className="field-error">{error}</small> : null}
    </label>
  );
}
