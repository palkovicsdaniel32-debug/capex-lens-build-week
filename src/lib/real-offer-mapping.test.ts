import { describe, expect, it } from "vitest";

import expectedOffers from "../../fixtures/phase2/expected-normalized-offers.json";
import { normalizedOfferSchema } from "@/domain/real-offers";
import { calculateFinancialMetrics } from "@/lib/financials";
import { mapNormalizedOffers } from "@/lib/real-offer-mapping";

const aurora = normalizedOfferSchema.parse(expectedOffers["synthetic-aurora-gridworks-offer.pdf"]);
const helix = normalizedOfferSchema.parse(expectedOffers["synthetic-helix-energy-offer.pdf"]);

describe("confirmed offer mapping", () => {
  it("marks edits as user corrections and keeps unchanged values documented", () => {
    const corrected = structuredClone(aurora);
    corrected.basePrice = 605000;
    const [offer] = mapNormalizedOffers(
      [corrected, helix],
      [{ offerIndex: 0, field: "basePrice" }],
      ["0.01 MB", "0.01 MB"],
    );
    const base = offer?.financialProfile.initialCosts.find(
      (line) => line.label === "Base equipment",
    );
    const delivery = offer?.financialProfile.initialCosts.find((line) => line.label === "Delivery");
    expect(base?.value).toBe(605000);
    expect(base?.classification).toBe("correction");
    expect(base?.evidence).toBeUndefined();
    expect(delivery?.classification).toBe("documented");
  });

  it("keeps missing prices null and reports their exclusion from deterministic metrics", () => {
    const [, offer] = mapNormalizedOffers([aurora, helix], [], ["0.01 MB", "0.01 MB"]);
    const shipping = offer?.financialProfile.initialCosts.find((line) => line.label === "Delivery");
    const metrics = calculateFinancialMetrics(offer!, {
      discountRate: 8,
      annualSavings: 0,
      annualAdditionalRevenue: 0,
      annualOperatingCost: 0,
      residualValue: 0,
      analysisHorizon: 5,
    });

    expect(shipping?.value).toBeNull();
    expect(shipping?.classification).toBe("missing");
    expect(metrics.totalInitialInvestment).toBe(655000);
    expect(metrics.excludedMissingItems.join(" ")).toContain("Delivery price is not stated");
  });

  it("uses documented supplier residual value without model arithmetic", () => {
    const [offer] = mapNormalizedOffers([aurora, helix], [], ["0.01 MB", "0.01 MB"]);
    const metrics = calculateFinancialMetrics(offer!, {
      discountRate: 8,
      annualSavings: 0,
      annualAdditionalRevenue: 0,
      annualOperatingCost: 0,
      residualValue: 1,
      analysisHorizon: 5,
    });
    expect(metrics.residualValueImpact).toBe(90000);
  });
});
