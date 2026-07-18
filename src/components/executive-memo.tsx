"use client";

import type {
  DecisionAnalysis,
  FinancialMetrics,
  InvestmentBrief,
  ScenarioInputs,
  SupplierOffer,
} from "@/domain/types";
import type { DecisionNarrative } from "@/domain/real-offers";
import { demoProjectMeta } from "@/data/demo-project";
import { formatCurrency, formatDate, formatPercent } from "@/lib/format";

import { Icon } from "./icons";
import { ClassificationBadge, EmptyState, SectionHeading } from "./ui";

export function ExecutiveMemoPanel({
  brief,
  offers,
  metrics,
  inputs,
  decision,
  onBack,
  narrative = null,
  source = "demo",
}: {
  brief: InvestmentBrief;
  offers: SupplierOffer[];
  metrics: FinancialMetrics[];
  inputs: ScenarioInputs;
  decision: DecisionAnalysis | null;
  onBack: () => void;
  narrative?: DecisionNarrative | null;
  source?: "demo" | "real";
}) {
  if (!decision) {
    return (
      <EmptyState
        action={
          <button className="button button-primary" onClick={onBack} type="button">
            Return to decision board
          </button>
        }
        description="The executive memo is created after the decision model has a complete supplier ranking."
        title="No recommendation is ready"
      />
    );
  }

  const recommended = offers.find((offer) => offer.id === decision.recommendedOfferId)!;
  const recommendedMetrics = metrics.find((metric) => metric.offerId === recommended.id)!;
  const allMissing = offers.flatMap((offer) =>
    offer.missingInformation.map((item) => `${offer.shortName}: ${item.value}`),
  );

  return (
    <div>
      <div data-print-hide>
        <SectionHeading
          action={
            <button className="button button-dark" onClick={() => window.print()} type="button">
              <Icon name="printer" />
              Print memo
            </button>
          }
          description="A concise, printable decision record for Finance, Operations, Procurement, and the investment committee."
          eyebrow="Step 6 · Communicate the decision"
          title="Executive decision memo"
        />
      </div>

      <article
        aria-labelledby="memo-title"
        className="executive-memo mx-auto max-w-[920px] overflow-hidden bg-white shadow-[0_18px_60px_rgba(15,35,33,0.09)] print:shadow-none"
      >
        <header className="memo-header">
          <div className="flex items-center gap-2.5">
            <span className="brand-mark brand-mark-light size-8">
              <span />
              <span />
              <span />
            </span>
            <span className="text-sm font-bold tracking-[-0.02em] text-white">CapEx Lens</span>
          </div>
          <div className="mt-14 grid gap-8 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-teal-200 uppercase">
                Investment decision memo
              </p>
              <h2
                id="memo-title"
                className="mt-3 max-w-2xl text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl"
              >
                {brief.name}
              </h2>
            </div>
            <div className="text-xs leading-5 text-teal-50/65 sm:text-right">
              <p>{source === "real" ? "CAPEX-LENS-SESSION" : demoProjectMeta.reference}</p>
              <p>
                Prepared{" "}
                {source === "real" ? new Date().toLocaleDateString() : demoProjectMeta.lastUpdated}
              </p>
              <p>Decision due {formatDate(brief.decisionDeadline)}</p>
            </div>
          </div>
        </header>

        <div className="memo-body">
          <section className="memo-recommendation">
            <div>
              <ClassificationBadge
                kind="recommendation"
                label={
                  source === "real"
                    ? narrative
                      ? "Deterministic decision · AI-explained"
                      : "Deterministic decision"
                    : "Decision recommendation · Phase 1"
                }
              />
              <h3 className="mt-5 text-sm font-semibold text-teal-800">Executive summary</h3>
              <p className="mt-2 text-xs font-medium tracking-wide text-slate-500 uppercase">
                Recommended supplier
              </p>
              <h4 className="mt-1 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
                {recommended.vendor}
              </h4>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600">
                Proceed to conditional approval. {narrative?.summary || decision.reasons.join(" ")}{" "}
                The commercial conditions below should be closed before contract signature.
              </p>
            </div>
            <div className="memo-confidence">
              <strong>{decision.confidence}%</strong>
              <span>{decision.confidenceLabel} confidence</span>
            </div>
          </section>

          <MemoSection number="01" title="Investment objective">
            <p>{brief.businessObjective}</p>
            <div className="memo-facts">
              <MemoFact label="Category" value={brief.category} />
              <MemoFact
                label="Approved budget"
                value={formatCurrency(brief.budget, brief.currency)}
              />
              <MemoFact label="Analysis horizon" value={`${inputs.analysisHorizon} years`} />
              <MemoFact label="Decision deadline" value={formatDate(brief.decisionDeadline)} />
            </div>
          </MemoSection>

          <MemoSection number="02" title="Offer comparison">
            <div className="overflow-x-auto">
              <table className="memo-table min-w-[620px]">
                <thead>
                  <tr>
                    <th>Supplier</th>
                    <th>Initial investment</th>
                    <th>Warranty</th>
                    <th>Delivery</th>
                    <th>Completeness</th>
                  </tr>
                </thead>
                <tbody>
                  {offers.map((offer) => {
                    const metric = metrics.find((item) => item.offerId === offer.id)!;
                    return (
                      <tr key={offer.id}>
                        <td className="font-semibold text-slate-900">
                          {offer.vendor}
                          <small className="mt-1 block font-normal text-slate-400">
                            {offer.documentName}
                          </small>
                        </td>
                        <td>{formatCurrency(metric.totalInitialInvestment, brief.currency)}</td>
                        <td>{offer.warrantyMonths.value} months</td>
                        <td>{offer.deliveryWeeks.value} weeks</td>
                        <td>{offer.completenessScore}/100</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </MemoSection>

          <MemoSection number="03" title="Financial analysis">
            <div className="memo-metric-grid">
              <MemoMetric
                label={`${inputs.analysisHorizon}Y TCO`}
                value={formatCurrency(recommendedMetrics.fiveYearTco, brief.currency)}
              />
              <MemoMetric label="ROI" value={formatPercent(recommendedMetrics.roiPercent)} />
              <MemoMetric
                label="Payback"
                value={
                  recommendedMetrics.paybackYears
                    ? `${recommendedMetrics.paybackYears.toFixed(1)} years`
                    : "Not reached"
                }
              />
              <MemoMetric
                label="NPV"
                value={formatCurrency(recommendedMetrics.npv, brief.currency)}
              />
            </div>
            <p className="mt-5 text-xs leading-5 text-slate-500">
              Base scenario: {formatPercent(inputs.discountRate)} discount rate,{" "}
              {formatCurrency(inputs.annualSavings, brief.currency)} annual savings,{" "}
              {formatCurrency(inputs.annualAdditionalRevenue, brief.currency)} annual additional
              revenue, and {formatCurrency(inputs.residualValue, brief.currency)} reference residual
              value. All metrics are calculated deterministically.
            </p>
          </MemoSection>

          <div className="grid gap-8 lg:grid-cols-2">
            <MemoSection compact number="04" title="Main risks">
              <MemoList
                items={
                  recommended.contractualRisks.map((risk) => risk.value).filter(Boolean) as string[]
                }
              />
            </MemoSection>
            <MemoSection compact number="05" title="Missing information">
              <MemoList items={allMissing.filter(Boolean) as string[]} warning />
            </MemoSection>
          </div>

          <MemoSection number="06" title="Conditions before approval">
            <MemoList
              items={narrative?.conditions.length ? narrative.conditions : decision.conditions}
              numbered
            />
          </MemoSection>

          <MemoSection number="07" title="Next steps">
            <MemoList items={decision.nextActions} numbered />
          </MemoSection>

          <footer className="memo-footer">
            <p>
              {source === "real"
                ? "Decision support only. Supplier facts came from user-confirmed temporary PDF extraction; financial metrics and ranking are deterministic TypeScript calculations. No documents or results are persisted by CapEx Lens."
                : "Decision support only. This Phase 1 memo uses original synthetic supplier data and deterministic scenario logic; no live document extraction or LLM recommendation is active."}
            </p>
            <span>{source === "real" ? "CAPEX-LENS-SESSION" : demoProjectMeta.reference}</span>
          </footer>
        </div>
      </article>
    </div>
  );
}

function MemoSection({
  number,
  title,
  children,
  compact = false,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <section className={`memo-section ${compact ? "memo-section-compact" : ""}`}>
      <div className="memo-section-title">
        <span>{number}</span>
        <h3>{title}</h3>
      </div>
      <div className="memo-section-content">{children}</div>
    </section>
  );
}

function MemoFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function MemoMetric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>Calculated value</small>
    </div>
  );
}

function MemoList({
  items,
  numbered = false,
  warning = false,
}: {
  items: string[];
  numbered?: boolean;
  warning?: boolean;
}) {
  return (
    <ul className="memo-list">
      {items.map((item, index) => (
        <li key={item}>
          <span className={warning ? "memo-list-warning" : ""}>{numbered ? index + 1 : ""}</span>
          {item}
        </li>
      ))}
    </ul>
  );
}
