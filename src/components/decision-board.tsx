"use client";

import type {
  DecisionAnalysis,
  EvaluationWeights,
  FinancialMetrics,
  SupplierOffer,
} from "@/domain/types";
import type { DecisionNarrative } from "@/domain/real-offers";
import { formatCurrency, formatPercent } from "@/lib/format";

import { Icon } from "./icons";
import { Alert, ClassificationBadge, EmptyState, ProgressBar, SectionHeading } from "./ui";

const weightLabels: Record<keyof EvaluationWeights, string> = {
  financial: "Financial value",
  completeness: "Completeness",
  risk: "Risk quality",
  delivery: "Delivery",
};

export function DecisionBoardPanel({
  offers,
  metrics,
  decision,
  weights,
  currency,
  horizon,
  onWeightsChange,
  onContinue,
  onBack,
  narrative = null,
  explanationError = null,
  source = "demo",
}: {
  offers: SupplierOffer[];
  metrics: FinancialMetrics[];
  decision: DecisionAnalysis | null;
  weights: EvaluationWeights;
  currency: string;
  horizon: number;
  onWeightsChange: (weights: EvaluationWeights) => void;
  onContinue: () => void;
  onBack: () => void;
  narrative?: DecisionNarrative | null;
  explanationError?: string | null;
  source?: "demo" | "real";
}) {
  if (!decision || offers.length < 2) {
    return (
      <EmptyState
        action={
          <button className="button button-primary" onClick={onBack} type="button">
            Return to scenarios
          </button>
        }
        description="Complete the offer set and financial scenario before generating the decision view."
        title="Decision inputs are incomplete"
      />
    );
  }

  const recommended = offers.find((offer) => offer.id === decision.recommendedOfferId)!;
  const risks = recommended.contractualRisks.map((risk) => risk.value).filter(Boolean) as string[];
  const missing = recommended.missingInformation
    .map((item) => item.value)
    .filter(Boolean) as string[];
  const displayedReasons = narrative?.reasons.length ? narrative.reasons : decision.reasons;
  const displayedRisks = narrative?.risks.length ? narrative.risks : risks;
  const displayedConditions = narrative?.conditions.length
    ? narrative.conditions
    : decision.conditions;

  const changeWeight = (key: keyof EvaluationWeights, nextValue: number) => {
    const keys = (Object.keys(weights) as Array<keyof EvaluationWeights>).filter(
      (item) => item !== key,
    );
    const remaining = 100 - nextValue;
    const currentOtherTotal = keys.reduce((sum, item) => sum + weights[item], 0);
    const next = { ...weights, [key]: nextValue };
    let assigned = 0;

    keys.forEach((item, index) => {
      const value =
        index === keys.length - 1
          ? remaining - assigned
          : Math.round((remaining * weights[item]) / (currentOtherTotal || keys.length));
      next[item] = Math.max(0, value);
      assigned += next[item];
    });
    onWeightsChange(next);
  };

  return (
    <div>
      <SectionHeading
        description="A transparent weighted decision view combines financial outcomes, offer completeness, commercial risk, and delivery priorities."
        eyebrow="Step 5 · Make the decision"
        title="Decision board"
      />

      {explanationError ? (
        <div className="mb-6">
          <Alert tone="info" title="AI explanation not shown">
            {explanationError}
          </Alert>
        </div>
      ) : null}

      <section className="decision-hero">
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            <ClassificationBadge
              kind="recommendation"
              label={
                source === "real" && narrative
                  ? "AI qualitative explanation"
                  : source === "real"
                    ? "Deterministic recommendation"
                    : "AI recommendation · simulated"
              }
            />
            <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold tracking-wide text-white/70 uppercase">
              {source === "real"
                ? "Deterministic TypeScript ranking"
                : "Deterministic Phase 1 logic"}
            </span>
          </div>
          <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="text-sm font-semibold text-teal-200">Recommended supplier</p>
              <h2 className="mt-2 text-4xl font-semibold tracking-[-0.045em] text-white sm:text-5xl">
                {recommended.vendor}
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-teal-50/70">
                {narrative?.summary || decision.reasons[0]} Approval is recommended only after the
                listed commercial conditions are resolved.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div
                className="confidence-ring"
                style={{ "--confidence": `${decision.confidence * 3.6}deg` } as React.CSSProperties}
              >
                <div>
                  <strong>{decision.confidence}%</strong>
                  <span>{decision.confidenceLabel}</span>
                </div>
              </div>
              <div className="hidden text-sm text-teal-50/60 sm:block">
                Decision
                <br />
                confidence
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_350px]">
        <div className="space-y-6">
          <section className="surface-card p-5 sm:p-7">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">Weighted score</p>
                <h2 className="mt-1 text-xl font-semibold tracking-[-0.025em] text-slate-900">
                  Supplier ranking
                </h2>
              </div>
              <p className="text-xs text-slate-500">Scores update with weights and assumptions</p>
            </div>
            <div className="mt-6 space-y-6">
              {decision.scores.map((score, rank) => {
                const offer = offers.find((item) => item.id === score.offerId)!;
                const metric = metrics.find((item) => item.offerId === score.offerId)!;
                return (
                  <div key={score.offerId}>
                    <div className="mb-3 flex items-center gap-3">
                      <span className="grid size-7 place-items-center rounded-lg bg-slate-100 text-xs font-bold text-slate-700">
                        {rank + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-3">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {offer.vendor}
                          </p>
                          <p className="text-xl font-bold tracking-[-0.03em] tabular-nums text-slate-900">
                            {score.total}
                          </p>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {horizon}Y TCO {formatCurrency(metric.fiveYearTco, currency, true)} · ROI{" "}
                          {formatPercent(metric.roiPercent)}
                        </p>
                      </div>
                    </div>
                    <ProgressBar value={score.total} tone={rank === 0 ? "teal" : "navy"} />
                    <div className="mt-3 grid grid-cols-4 gap-2">
                      {Object.entries(score.components).map(([key, value]) => (
                        <div className="rounded-lg bg-slate-50 px-2 py-2 text-center" key={key}>
                          <p className="text-[9px] font-bold tracking-wide text-slate-400 uppercase">
                            {key}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-slate-700">{value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <DecisionList
              icon="check"
              items={displayedReasons}
              subtitle="Why this option leads"
              title="Main reasons"
              tone="teal"
            />
            <DecisionList
              icon="risk"
              items={displayedRisks}
              subtitle="Commercial and delivery exposure"
              title="Key risks"
              tone="amber"
            />
            <DecisionList
              icon="info"
              items={missing}
              subtitle="Evidence still required"
              title="Missing information"
              tone="amber"
            />
            <DecisionList
              icon="target"
              items={displayedConditions}
              subtitle="Resolve before approval"
              title="Approval conditions"
              tone="teal"
            />
          </div>

          {narrative?.clarificationQuestions.length ? (
            <DecisionList
              icon="info"
              items={narrative.clarificationQuestions}
              subtitle="Questions grounded in confirmed gaps"
              title="Clarification questions"
              tone="amber"
            />
          ) : null}
        </div>

        <aside className="space-y-6">
          <section className="surface-card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Decision priorities</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Drag one weight; others rebalance to 100%
                </p>
              </div>
              <span className="weight-total weight-total-valid">100%</span>
            </div>
            <div className="mt-5 space-y-4">
              {(Object.keys(weights) as Array<keyof EvaluationWeights>).map((key) => (
                <label className="weight-control" key={key}>
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-slate-600">
                      {weightLabels[key]}
                    </span>
                    <span className="text-xs font-bold tabular-nums text-slate-800">
                      {weights[key]}%
                    </span>
                  </span>
                  <input
                    aria-label={`${weightLabels[key]} weight`}
                    max="80"
                    min="0"
                    onChange={(event) => changeWeight(key, Number(event.target.value))}
                    type="range"
                    value={weights[key]}
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="surface-card p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-slate-900">Negotiation priorities</h2>
            <ol className="mt-4 space-y-3">
              {decision.negotiationPriorities.map((item, index) => (
                <li className="flex items-start gap-3 text-sm leading-5 text-slate-600" key={item}>
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-slate-900 text-[10px] font-bold text-white">
                    {index + 1}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-2xl border border-teal-100 bg-teal-50/70 p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-teal-950">Recommended next actions</h2>
            <ul className="mt-4 space-y-3">
              {decision.nextActions.map((item) => (
                <li
                  className="flex items-start gap-2.5 text-xs leading-5 text-teal-900/75"
                  key={item}
                >
                  <Icon className="mt-0.5 shrink-0 text-teal-700" name="arrow-right" size={14} />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <div className="mt-7 flex justify-end border-t border-slate-200 pt-6">
        <button className="button button-primary" onClick={onContinue} type="button">
          Prepare executive memo
          <Icon name="arrow-right" />
        </button>
      </div>
    </div>
  );
}

function DecisionList({
  title,
  subtitle,
  items,
  icon,
  tone,
}: {
  title: string;
  subtitle: string;
  items: string[];
  icon: Parameters<typeof Icon>[0]["name"];
  tone: "teal" | "amber";
}) {
  return (
    <section className="surface-card p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span
          className={`grid size-9 place-items-center rounded-xl ${tone === "teal" ? "bg-teal-50 text-teal-700" : "bg-amber-50 text-amber-700"}`}
        >
          <Icon name={icon} size={17} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
          <p className="mt-0.5 text-[11px] text-slate-500">{subtitle}</p>
        </div>
      </div>
      <ul className="mt-5 space-y-3">
        {items.map((item) => (
          <li className="flex items-start gap-2.5 text-xs leading-5 text-slate-600" key={item}>
            <span
              className={`mt-2 size-1 shrink-0 rounded-full ${tone === "teal" ? "bg-teal-600" : "bg-amber-500"}`}
            />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
