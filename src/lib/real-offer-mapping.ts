import type {
  DecisionAnalysis,
  FinancialMetrics,
  ScenarioInputs,
  SourcedValue,
  SupplierOffer,
  ValueClass,
} from "@/domain/types";
import type {
  DecisionExplanationInput,
  EvidenceField,
  NormalizedOffer,
  UserCorrection,
} from "@/domain/real-offers";

const costFields = [
  ["Base equipment", "basePrice"],
  ["Implementation", "implementationCosts"],
  ["Delivery", "shippingCosts"],
  ["Installation", "installationCosts"],
  ["Training", "trainingCosts"],
] as const;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function evidenceFor(offer: NormalizedOffer, field: EvidenceField) {
  const evidence = offer.evidence.find((item) => item.field === field);
  return evidence
    ? {
        document: evidence.documentName,
        page: evidence.pageNumber,
        excerpt: evidence.excerpt,
      }
    : undefined;
}

function classificationFor(
  offerIndex: number,
  field: EvidenceField,
  value: unknown,
  corrections: UserCorrection[],
): ValueClass {
  if (value === null || (Array.isArray(value) && value.length === 0)) return "missing";
  return corrections.some((item) => item.offerIndex === offerIndex && item.field === field)
    ? "correction"
    : "documented";
}

function sourced<T>(
  offer: NormalizedOffer,
  offerIndex: number,
  field: EvidenceField,
  value: T | null,
  corrections: UserCorrection[],
  missingNote: string,
): SourcedValue<T> {
  const classification = classificationFor(offerIndex, field, value, corrections);
  return {
    value,
    classification: classification as SourcedValue<T>["classification"],
    evidence: classification === "documented" ? evidenceFor(offer, field) : undefined,
    note:
      classification === "correction"
        ? "Confirmed user correction; original extraction evidence remains in the review record."
        : value === null
          ? missingNote
          : undefined,
  };
}

function listValues(
  offer: NormalizedOffer,
  offerIndex: number,
  field: "includedItems" | "excludedItems" | "contractualRisks",
  corrections: UserCorrection[],
) {
  return offer[field].map((value) => sourced(offer, offerIndex, field, value, corrections, ""));
}

function requiredMissingItems(offer: NormalizedOffer): string[] {
  const missing = [...offer.missingInformation];
  for (const [label, field] of costFields) {
    if (offer[field] === null) missing.push(`${label} price is not stated; excluded from metrics.`);
  }
  if (offer.annualRecurringCosts === null) {
    missing.push("Annual recurring cost is not stated; excluded from metrics.");
  }
  return [...new Set(missing)];
}

export function mapNormalizedOffers(
  offers: NormalizedOffer[],
  corrections: UserCorrection[],
  documentSizes: string[],
): SupplierOffer[] {
  return offers.map((offer, offerIndex) => {
    const materialFields: EvidenceField[] = [
      "vendorName",
      "offerTitle",
      "currency",
      "basePrice",
      "implementationCosts",
      "shippingCosts",
      "installationCosts",
      "trainingCosts",
      "annualRecurringCosts",
      "financingTerms",
      "deliveryTime",
      "warranty",
      "serviceTerms",
      "includedItems",
      "excludedItems",
      "technicalCapabilities",
      "expectedBenefits",
      "energyImpact",
      "laborImpact",
      "residualValue",
      "contractualRisks",
      "assumptions",
    ];
    const completed = materialFields.filter((field) => {
      const value = offer[field];
      return value !== null && (!Array.isArray(value) || value.length > 0);
    }).length;
    const missingItems = requiredMissingItems(offer);
    const vendor = offer.vendorName || `Supplier ${offerIndex + 1}`;
    const correction = (field: EvidenceField) =>
      corrections.some((item) => item.offerIndex === offerIndex && item.field === field);

    return {
      id: `real-offer-${offerIndex + 1}`,
      vendor,
      shortName: vendor.split(/\s+/)[0] || `Supplier ${offerIndex + 1}`,
      mark: vendor.trim().charAt(0).toUpperCase() || String(offerIndex + 1),
      documentName: offer.evidence[0]?.documentName || `supplier-offer-${offerIndex + 1}.pdf`,
      documentSize: documentSizes[offerIndex] || "Temporary upload",
      confidence: offer.confidence,
      completenessScore: Math.round((completed / materialFields.length) * 100),
      riskScore: clamp(94 - missingItems.length * 4 - offer.contractualRisks.length * 3, 35, 94),
      deliveryScore:
        offer.deliveryTime === null ? 50 : clamp(Math.round(100 - offer.deliveryTime * 2), 45, 95),
      deliveryWeeks: sourced(
        offer,
        offerIndex,
        "deliveryTime",
        offer.deliveryTime,
        corrections,
        "Delivery time was not stated.",
      ),
      warrantyMonths: sourced(
        offer,
        offerIndex,
        "warranty",
        offer.warranty,
        corrections,
        "Warranty duration was not stated.",
      ),
      serviceResponseHours: {
        value: null,
        classification: "missing",
        note: "No separately normalized response-time field is available.",
      },
      serviceTerms: sourced(
        offer,
        offerIndex,
        "serviceTerms",
        offer.serviceTerms,
        corrections,
        "Service terms were not stated.",
      ),
      energyImpact: sourced(
        offer,
        offerIndex,
        "energyImpact",
        offer.energyImpact,
        corrections,
        "Energy impact was not stated.",
      ),
      laborImpact: sourced(
        offer,
        offerIndex,
        "laborImpact",
        offer.laborImpact,
        corrections,
        "Labor impact was not stated.",
      ),
      financialProfile: {
        initialCosts: costFields.map(([label, field]) => ({
          label,
          cadence: "one-time" as const,
          value: offer[field],
          classification: classificationFor(offerIndex, field, offer[field], corrections) as
            "documented" | "assumption" | "correction" | "missing",
          evidence: correction(field) ? undefined : evidenceFor(offer, field),
          note:
            offer[field] === null
              ? "Not stated; excluded from calculated metrics."
              : correction(field)
                ? "User correction."
                : undefined,
        })),
        annualServiceCost: {
          label: "Annual service and support",
          cadence: "annual",
          value: offer.annualRecurringCosts,
          classification: classificationFor(
            offerIndex,
            "annualRecurringCosts",
            offer.annualRecurringCosts,
            corrections,
          ) as "documented" | "assumption" | "correction" | "missing",
          evidence: correction("annualRecurringCosts")
            ? undefined
            : evidenceFor(offer, "annualRecurringCosts"),
          note:
            offer.annualRecurringCosts === null
              ? "Not stated; excluded from calculated metrics."
              : correction("annualRecurringCosts")
                ? "User correction."
                : undefined,
        },
        residualValue: sourced(
          offer,
          offerIndex,
          "residualValue",
          offer.residualValue,
          corrections,
          "No supplier residual value was stated; the visible scenario assumption applies.",
        ),
        benefitRealization: 1,
        operatingCostMultiplier: 1,
        residualValueMultiplier: 1,
      },
      includedItems: [
        ...listValues(offer, offerIndex, "includedItems", corrections),
        ...offer.technicalCapabilities.map((value) => ({
          ...sourced(offer, offerIndex, "technicalCapabilities", value, corrections, ""),
          note: `Technical capability: ${value}`,
        })),
      ],
      excludedItems: listValues(offer, offerIndex, "excludedItems", corrections),
      contractualRisks: listValues(offer, offerIndex, "contractualRisks", corrections),
      missingInformation: missingItems.map((value) => ({
        value,
        classification: "missing" as const,
        note: "Not included in quantified metrics unless explicitly corrected before confirmation.",
      })),
    };
  });
}

export function buildDecisionExplanationInput(
  offers: SupplierOffer[],
  metrics: FinancialMetrics[],
  decision: DecisionAnalysis,
  inputs: ScenarioInputs,
): DecisionExplanationInput {
  const records: DecisionExplanationInput["records"] = [];
  const add = (
    id: string,
    kind: DecisionExplanationInput["records"][number]["kind"],
    offerId: string | null,
    label: string,
    value: string,
  ) => records.push({ id, kind, offerId, label, value });

  for (const offer of offers) {
    for (const line of offer.financialProfile.initialCosts) {
      add(
        `${offer.id}.cost.${line.label}`,
        line.classification === "documented" ? "fact" : line.classification,
        offer.id,
        line.label,
        line.value === null ? "Missing and excluded" : String(line.value),
      );
    }
    for (const [index, item] of offer.missingInformation.entries()) {
      if (item.value)
        add(`${offer.id}.missing.${index}`, "missing", offer.id, "Missing", item.value);
    }
    for (const [index, item] of offer.contractualRisks.entries()) {
      if (item.value) add(`${offer.id}.risk.${index}`, "fact", offer.id, "Risk", item.value);
    }
    const metric = metrics.find((item) => item.offerId === offer.id);
    if (metric) {
      add(`${offer.id}.metric.tco`, "calculated", offer.id, "TCO", String(metric.fiveYearTco));
      add(`${offer.id}.metric.roi`, "calculated", offer.id, "ROI", String(metric.roiPercent));
      add(`${offer.id}.metric.npv`, "calculated", offer.id, "NPV", String(metric.npv));
      add(
        `${offer.id}.metric.payback`,
        "calculated",
        offer.id,
        "Payback",
        metric.paybackYears === null ? "Not reached" : String(metric.paybackYears),
      );
    }
  }

  for (const [key, value] of Object.entries(inputs)) {
    add(`scenario.${key}`, "assumption", null, key, String(value));
  }

  const rankedOfferIds = decision.scores.map((score) => score.offerId);
  const winnerMetricIds = [
    `${decision.recommendedOfferId}.metric.tco`,
    `${decision.recommendedOfferId}.metric.roi`,
    `${decision.recommendedOfferId}.metric.npv`,
  ];
  const conditionRecordIds = records
    .filter((record) => record.offerId === decision.recommendedOfferId && record.kind === "missing")
    .slice(0, 10)
    .map((record) => record.id);

  return {
    records,
    deterministicDecision: {
      recommendedOfferId: decision.recommendedOfferId,
      rankedOfferIds: [rankedOfferIds[0]!, rankedOfferIds[1]!],
      confidence: decision.confidence,
      reasonRecordIds: winnerMetricIds,
      conditionRecordIds,
    },
  };
}
