import { describe, expect, it } from "vitest";

import { demoBrief, demoOffers, demoScenarios } from "@/data/demo-project";
import { investmentBriefSchema, scenarioInputsSchema } from "@/domain/schemas";
import { buildDecisionAnalysis } from "@/lib/decision";
import { calculateAllOffers, calculateFinancialMetrics } from "@/lib/financials";

const northstar = demoOffers[0];
const atlas = demoOffers[1];

describe("deterministic financial engine", () => {
  it("calculates total initial investment from documented and explicit assumed lines", () => {
    expect(calculateFinancialMetrics(northstar, demoScenarios.base).totalInitialInvestment).toBe(
      542000,
    );
    expect(calculateFinancialMetrics(atlas, demoScenarios.base).totalInitialInvestment).toBe(
      558000,
    );
  });

  it("calculates annual recurring cost and benefit consistently", () => {
    const northstarMetrics = calculateFinancialMetrics(northstar, demoScenarios.base);
    const atlasMetrics = calculateFinancialMetrics(atlas, demoScenarios.base);

    expect(northstarMetrics.annualRecurringCost).toBe(100800);
    expect(northstarMetrics.annualFinancialBenefit).toBe(206800);
    expect(atlasMetrics.annualRecurringCost).toBe(67200);
    expect(atlasMetrics.annualFinancialBenefit).toBe(220000);
  });

  it("calculates TCO, ROI, payback, NPV, and residual impact", () => {
    const northstarMetrics = calculateFinancialMetrics(northstar, demoScenarios.base);
    const atlasMetrics = calculateFinancialMetrics(atlas, demoScenarios.base);

    expect(northstarMetrics.fiveYearTco).toBe(993500);
    expect(atlasMetrics.fiveYearTco).toBe(813500);
    expect(northstarMetrics.roiPercent).toBeCloseTo(4.076497, 5);
    expect(atlasMetrics.roiPercent).toBeCloseTo(35.218193, 5);
    expect(northstarMetrics.paybackYears).toBeCloseTo(5.113208, 5);
    expect(northstarMetrics.paybackWithinHorizon).toBe(false);
    expect(atlasMetrics.paybackYears).toBeCloseTo(3.651832, 5);
    expect(atlasMetrics.paybackWithinHorizon).toBe(true);
    expect(atlasMetrics.npv).toBeGreaterThan(northstarMetrics.npv);
    expect(northstarMetrics.residualValueImpact).toBe(52500);
    expect(atlasMetrics.residualValueImpact).toBe(80500);
  });

  it("returns no payback when annual net cash flow is not positive", () => {
    const metrics = calculateFinancialMetrics(northstar, {
      ...demoScenarios.base,
      annualSavings: 0,
      annualAdditionalRevenue: 0,
    });

    expect(metrics.paybackYears).toBeNull();
    expect(metrics.paybackWithinHorizon).toBe(false);
  });

  it("uses the selected horizon in TCO and NPV", () => {
    const oneYear = calculateFinancialMetrics(atlas, {
      ...demoScenarios.base,
      analysisHorizon: 1,
    });
    const sevenYears = calculateFinancialMetrics(atlas, {
      ...demoScenarios.base,
      analysisHorizon: 7,
    });

    expect(sevenYears.fiveYearTco).toBeGreaterThan(oneYear.fiveYearTco);
    expect(sevenYears.npv).not.toBe(oneYear.npv);
  });
});

describe("decision model", () => {
  const weights = { financial: 50, completeness: 18, risk: 20, delivery: 12 };

  it("recommends Atlas under the reasonable base assumptions", () => {
    const metrics = calculateAllOffers(demoOffers, demoScenarios.base);
    const decision = buildDecisionAnalysis(demoOffers, metrics, weights);

    expect(decision.recommendedOfferId).toBe("atlas");
    expect(decision.scores[0].total).toBeGreaterThan(decision.scores[1].total);
  });

  it("can change the recommendation when assumptions change", () => {
    const baseDecision = buildDecisionAnalysis(
      demoOffers,
      calculateAllOffers(demoOffers, demoScenarios.base),
      weights,
    );
    const shortHorizonDecision = buildDecisionAnalysis(
      demoOffers,
      calculateAllOffers(demoOffers, {
        discountRate: 8,
        annualSavings: 0,
        annualAdditionalRevenue: 0,
        annualOperatingCost: 0,
        residualValue: 0,
        analysisHorizon: 1,
      }),
      weights,
    );

    expect(baseDecision.recommendedOfferId).toBe("atlas");
    expect(shortHorizonDecision.recommendedOfferId).toBe("northstar");
  });
});

describe("input schemas", () => {
  it("accepts the complete synthetic investment brief and base scenario", () => {
    expect(investmentBriefSchema.safeParse(demoBrief).success).toBe(true);
    expect(scenarioInputsSchema.safeParse(demoScenarios.base).success).toBe(true);
  });

  it("rejects evaluation weights that do not total 100%", () => {
    const result = investmentBriefSchema.safeParse({
      ...demoBrief,
      weights: { ...demoBrief.weights, delivery: 10 },
    });

    expect(result.success).toBe(false);
  });

  it("rejects invalid scenario horizons and negative financial inputs", () => {
    const result = scenarioInputsSchema.safeParse({
      ...demoScenarios.base,
      annualSavings: -1,
      analysisHorizon: 0,
    });

    expect(result.success).toBe(false);
  });
});
