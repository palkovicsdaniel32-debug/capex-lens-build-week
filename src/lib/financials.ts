import Decimal from "decimal.js";

import type { FinancialMetrics, ScenarioInputs, SupplierOffer } from "@/domain/types";

Decimal.set({ precision: 24, rounding: Decimal.ROUND_HALF_UP });

const toNumber = (value: Decimal): number => value.toDecimalPlaces(6).toNumber();

export function calculateFinancialMetrics(
  offer: SupplierOffer,
  inputs: ScenarioInputs,
): FinancialMetrics {
  const totalInitialInvestment = offer.financialProfile.initialCosts.reduce(
    (sum, line) => sum.plus(line.value ?? 0),
    new Decimal(0),
  );
  const annualServiceCost = new Decimal(offer.financialProfile.annualServiceCost.value ?? 0);
  const annualOperatingCost = new Decimal(inputs.annualOperatingCost).times(
    offer.financialProfile.operatingCostMultiplier,
  );
  const annualRecurringCost = annualServiceCost.plus(annualOperatingCost);
  const annualFinancialBenefit = new Decimal(inputs.annualSavings)
    .plus(inputs.annualAdditionalRevenue)
    .times(offer.financialProfile.benefitRealization);
  const documentedResidual = offer.financialProfile.residualValue?.value;
  const residualValueImpact =
    documentedResidual === null || documentedResidual === undefined
      ? new Decimal(inputs.residualValue).times(offer.financialProfile.residualValueMultiplier)
      : new Decimal(documentedResidual);
  const horizon = new Decimal(inputs.analysisHorizon);
  const totalBenefits = annualFinancialBenefit.times(horizon);
  const totalRecurringCosts = annualRecurringCost.times(horizon);
  const tco = totalInitialInvestment.plus(totalRecurringCosts).minus(residualValueImpact);
  const roi = tco.eq(0) ? new Decimal(0) : totalBenefits.minus(tco).div(tco).times(100);
  const annualNetCashFlow = annualFinancialBenefit.minus(annualRecurringCost);
  const rawPayback = annualNetCashFlow.lte(0)
    ? null
    : totalInitialInvestment.div(annualNetCashFlow);
  const discountRate = new Decimal(inputs.discountRate).div(100);
  let npv = totalInitialInvestment.negated();

  for (let year = 1; year <= inputs.analysisHorizon; year += 1) {
    npv = npv.plus(annualNetCashFlow.div(new Decimal(1).plus(discountRate).pow(year)));
  }

  npv = npv.plus(
    residualValueImpact.div(new Decimal(1).plus(discountRate).pow(inputs.analysisHorizon)),
  );

  const excludedMissingItems = offer.missingInformation
    .map((item) => item.value)
    .filter((item): item is string => item !== null);

  return {
    offerId: offer.id,
    totalInitialInvestment: toNumber(totalInitialInvestment),
    annualRecurringCost: toNumber(annualRecurringCost),
    annualFinancialBenefit: toNumber(annualFinancialBenefit),
    fiveYearTco: toNumber(tco),
    roiPercent: toNumber(roi),
    paybackYears: rawPayback ? toNumber(rawPayback) : null,
    paybackWithinHorizon: rawPayback !== null && rawPayback.lte(inputs.analysisHorizon),
    npv: toNumber(npv),
    residualValueImpact: toNumber(residualValueImpact),
    annualNetCashFlow: toNumber(annualNetCashFlow),
    excludedMissingItems,
  };
}

export function calculateAllOffers(
  offers: SupplierOffer[],
  inputs: ScenarioInputs,
): FinancialMetrics[] {
  return offers.map((offer) => calculateFinancialMetrics(offer, inputs));
}
