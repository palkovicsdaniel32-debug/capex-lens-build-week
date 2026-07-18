import type {
  DecisionAnalysis,
  EvaluationWeights,
  FinancialMetrics,
  SupplierOffer,
  SupplierScore,
} from "@/domain/types";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function normalizeMetric(value: number, values: number[], direction: "higher" | "lower"): number {
  const min = Math.min(...values);
  const max = Math.max(...values);

  if (max === min) return 85;

  const ratio = (value - min) / (max - min);
  const normalized = direction === "higher" ? ratio : 1 - ratio;
  return 65 + normalized * 35;
}

export function calculateSupplierScores(
  offers: SupplierOffer[],
  metrics: FinancialMetrics[],
  weights: EvaluationWeights,
): SupplierScore[] {
  const tcos = metrics.map((metric) => metric.fiveYearTco);
  const npvs = metrics.map((metric) => metric.npv);
  const weightTotal = Object.values(weights).reduce((sum, value) => sum + value, 0) || 100;

  return offers
    .map((offer) => {
      const metric = metrics.find((item) => item.offerId === offer.id);
      if (!metric) throw new Error(`Missing financial metrics for ${offer.id}.`);

      const tcoScore = normalizeMetric(metric.fiveYearTco, tcos, "lower");
      const npvScore = normalizeMetric(metric.npv, npvs, "higher");
      const financial = tcoScore * 0.6 + npvScore * 0.4;
      const total =
        (financial * weights.financial +
          offer.completenessScore * weights.completeness +
          offer.riskScore * weights.risk +
          offer.deliveryScore * weights.delivery) /
        weightTotal;

      return {
        offerId: offer.id,
        total: Math.round(total * 10) / 10,
        components: {
          financial: Math.round(financial),
          completeness: offer.completenessScore,
          risk: offer.riskScore,
          delivery: offer.deliveryScore,
        },
      };
    })
    .sort((a, b) => b.total - a.total);
}

export function buildDecisionAnalysis(
  offers: SupplierOffer[],
  metrics: FinancialMetrics[],
  weights: EvaluationWeights,
): DecisionAnalysis {
  const scores = calculateSupplierScores(offers, metrics, weights);
  const winnerScore = scores[0];
  const runnerUp = scores[1];
  if (!winnerScore) throw new Error("At least one supplier is required for a decision.");

  const winner = offers.find((offer) => offer.id === winnerScore.offerId);
  const winnerMetrics = metrics.find((metric) => metric.offerId === winnerScore.offerId);
  if (!winner || !winnerMetrics) throw new Error("The recommended supplier is incomplete.");

  const scoreGap = runnerUp ? winnerScore.total - runnerUp.total : 20;
  const missingPenalty = winner.missingInformation.length * 2.5;
  const confidence = Math.round(clamp(66 + scoreGap * 1.4 - missingPenalty, 55, 94));
  const confidenceLabel = confidence >= 82 ? "High" : confidence >= 68 ? "Medium" : "Low";

  const isPhaseOneDemo = offers.every((offer) => ["northstar", "atlas"].includes(offer.id));
  const isAtlas = winner.id === "atlas";

  if (!isPhaseOneDemo) {
    const leadingMissingItems = winner.missingInformation
      .map((item) => item.value)
      .filter((item): item is string => Boolean(item))
      .slice(0, 3);
    const conditions =
      leadingMissingItems.length > 0
        ? leadingMissingItems.map((item) => `Resolve before approval: ${item}.`)
        : ["Validate the normalized commercial scope before contract signature."];

    return {
      recommendedOfferId: winner.id,
      confidence,
      confidenceLabel,
      scores,
      reasons: [
        `${winner.vendor} leads the deterministic weighted score under the current assumptions.`,
        "The ranking combines calculated financial value with offer completeness, risk quality, and delivery.",
        "Unpriced missing items remain excluded and visible rather than being treated as supplier commitments.",
      ],
      conditions,
      negotiationPriorities: leadingMissingItems.length
        ? leadingMissingItems
        : ["Final commercial scope", "Performance acceptance", "Service commitments"],
      nextActions: [
        `Issue a clarification schedule to ${winner.vendor}.`,
        "Validate user assumptions with Finance and Operations.",
        "Return the evidence-backed, conditioned recommendation to the investment committee.",
      ],
    };
  }

  return {
    recommendedOfferId: winner.id,
    confidence,
    confidenceLabel,
    scores,
    reasons: isAtlas
      ? [
          "Lower risk-adjusted total cost across the selected analysis horizon.",
          "Installation and training are included, reducing execution uncertainty.",
          "Longer warranty and defined service response strengthen operating continuity.",
        ]
      : [
          "Lower near-term capital requirement under the selected assumptions.",
          "Faster delivery is more valuable in the current weighted decision model.",
          "Short-horizon economics now outweigh Atlas Automation’s completeness advantage.",
        ],
    conditions: isAtlas
      ? [
          "Confirm the design-approval date that starts the delivery clock.",
          "Cap travel expenses for non-warranty site support.",
          "Validate the energy guarantee against the planned throughput profile.",
        ]
      : [
          "Convert installation and training allowances into fixed supplier pricing.",
          "Add a committed service response time and escalation path.",
          "Agree a performance acceptance remedy before order placement.",
        ],
    negotiationPriorities: isAtlas
      ? ["Delivery milestone protection", "Travel-expense cap", "Energy guarantee baseline"]
      : ["Fixed installed price", "24/7 service SLA", "24-month warranty extension"],
    nextActions: [
      `Issue a clarification schedule to ${winner.vendor}.`,
      "Validate operating assumptions with Finance and Operations.",
      "Return the conditioned recommendation to the investment committee.",
    ],
  };
}
