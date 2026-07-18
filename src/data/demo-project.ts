import type { EvidenceRef, InvestmentBrief, ScenarioInputs, SupplierOffer } from "@/domain/types";

const evidence = (document: string, page: number, excerpt: string): EvidenceRef => ({
  document,
  page,
  excerpt,
});

const northstarDocument = "Northstar_NX-240_Proposal.pdf";
const atlasDocument = "Atlas_AA-240_Offer.pdf";

export const demoBrief: InvestmentBrief = {
  name: "Automated packaging line modernization",
  category: "Machinery & Equipment",
  currency: "USD",
  budget: 620000,
  horizonYears: 5,
  decisionDeadline: "2026-08-14",
  businessObjective:
    "Increase packaging throughput, reduce manual handling, and improve line availability without disrupting peak-season production.",
  weights: {
    financial: 50,
    completeness: 18,
    risk: 20,
    delivery: 12,
  },
};

export const demoScenarios: Record<"conservative" | "base" | "upside", ScenarioInputs> = {
  conservative: {
    discountRate: 10,
    annualSavings: 160000,
    annualAdditionalRevenue: 10000,
    annualOperatingCost: 75000,
    residualValue: 50000,
    analysisHorizon: 5,
  },
  base: {
    discountRate: 8,
    annualSavings: 190000,
    annualAdditionalRevenue: 30000,
    annualOperatingCost: 65000,
    residualValue: 70000,
    analysisHorizon: 5,
  },
  upside: {
    discountRate: 7,
    annualSavings: 220000,
    annualAdditionalRevenue: 50000,
    annualOperatingCost: 58000,
    residualValue: 90000,
    analysisHorizon: 5,
  },
};

export const demoOffers: SupplierOffer[] = [
  {
    id: "northstar",
    vendor: "Northstar Industrial",
    shortName: "Northstar",
    mark: "N",
    documentName: northstarDocument,
    documentSize: "2.4 MB",
    confidence: "Medium",
    completenessScore: 63,
    riskScore: 58,
    deliveryScore: 92,
    deliveryWeeks: {
      value: 14,
      classification: "documented",
      evidence: evidence(northstarDocument, 4, "Shipment within 14 weeks of accepted order."),
    },
    warrantyMonths: {
      value: 12,
      classification: "documented",
      evidence: evidence(
        northstarDocument,
        7,
        "Standard limited warranty: 12 months from commissioning.",
      ),
    },
    serviceResponseHours: {
      value: null,
      classification: "missing",
      note: "No committed response or restoration time is stated.",
    },
    serviceTerms: {
      value: "Business-hours remote support; on-site response not committed",
      classification: "documented",
      evidence: evidence(
        northstarDocument,
        8,
        "Remote technical support is available during standard business hours.",
      ),
    },
    energyImpact: {
      value: "Estimated 9% lower energy use than the current line",
      classification: "documented",
      evidence: evidence(northstarDocument, 5, "Expected energy reduction of approximately 9%."),
    },
    laborImpact: {
      value: "1.8 FTE equivalent handling reduction",
      classification: "documented",
      evidence: evidence(northstarDocument, 5, "Automation replaces an estimated 1.8 manual FTE."),
    },
    financialProfile: {
      initialCosts: [
        {
          label: "Base equipment",
          value: 462000,
          cadence: "one-time",
          classification: "documented",
          evidence: evidence(northstarDocument, 3, "NX-240 equipment package: USD 462,000."),
        },
        {
          label: "Implementation allowance",
          value: 26000,
          cadence: "one-time",
          classification: "assumption",
          note: "User allowance because commissioning engineering is excluded.",
        },
        {
          label: "Delivery",
          value: 9000,
          cadence: "one-time",
          classification: "documented",
          evidence: evidence(northstarDocument, 3, "Freight and delivery: USD 9,000."),
        },
        {
          label: "Installation allowance",
          value: 38000,
          cadence: "one-time",
          classification: "assumption",
          note: "User allowance because mechanical and electrical installation are excluded.",
        },
        {
          label: "Training allowance",
          value: 7000,
          cadence: "one-time",
          classification: "assumption",
          note: "User allowance because operator training is optional.",
        },
      ],
      annualServiceCost: {
        label: "Annual service and support",
        value: 28000,
        cadence: "annual",
        classification: "documented",
        evidence: evidence(northstarDocument, 8, "Preventive service plan: USD 28,000 per year."),
      },
      benefitRealization: 0.94,
      operatingCostMultiplier: 1.12,
      residualValueMultiplier: 0.75,
    },
    includedItems: [
      {
        value: "Core equipment and standard controls",
        classification: "documented",
        evidence: evidence(
          northstarDocument,
          2,
          "Standard controls cabinet and line PLC included.",
        ),
      },
      {
        value: "Remote commissioning support",
        classification: "documented",
        evidence: evidence(northstarDocument, 6, "Up to 16 remote commissioning hours included."),
      },
    ],
    excludedItems: [
      {
        value: "Mechanical and electrical installation",
        classification: "documented",
        evidence: evidence(
          northstarDocument,
          6,
          "Field wiring and mechanical installation by customer.",
        ),
      },
      {
        value: "Operator training and site acceptance testing",
        classification: "documented",
        evidence: evidence(northstarDocument, 6, "Training and formal SAT available as options."),
      },
    ],
    contractualRisks: [
      {
        value: "Price may change if site conditions differ from the supplied layout",
        classification: "documented",
        evidence: evidence(
          northstarDocument,
          9,
          "Site variance may require a commercial adjustment.",
        ),
      },
      {
        value: "Warranty starts at commissioning, with no long-stop delivery protection",
        classification: "documented",
        evidence: evidence(northstarDocument, 7, "Warranty commences upon initial commissioning."),
      },
    ],
    missingInformation: [
      {
        value: "Committed on-site service response time",
        classification: "missing",
        note: "Material for production continuity.",
      },
      {
        value: "Final installation and training price",
        classification: "missing",
        note: "Allowances are included as user assumptions in the scenario.",
      },
      {
        value: "Performance acceptance remedy",
        classification: "missing",
        note: "No remedy is stated if throughput is not achieved.",
      },
    ],
  },
  {
    id: "atlas",
    vendor: "Atlas Automation",
    shortName: "Atlas",
    mark: "A",
    documentName: atlasDocument,
    documentSize: "3.1 MB",
    confidence: "High",
    completenessScore: 92,
    riskScore: 89,
    deliveryScore: 76,
    deliveryWeeks: {
      value: 18,
      classification: "documented",
      evidence: evidence(atlasDocument, 5, "Planned delivery: 18 weeks from design approval."),
    },
    warrantyMonths: {
      value: 24,
      classification: "documented",
      evidence: evidence(atlasDocument, 9, "Comprehensive 24-month parts and labor warranty."),
    },
    serviceResponseHours: {
      value: 4,
      classification: "documented",
      evidence: evidence(atlasDocument, 10, "Priority incidents acknowledged within four hours."),
    },
    serviceTerms: {
      value: "24/7 priority desk; 4-hour response and next-business-day on-site target",
      classification: "documented",
      evidence: evidence(
        atlasDocument,
        10,
        "24/7 desk, four-hour acknowledgement, next-business-day on-site target.",
      ),
    },
    energyImpact: {
      value: "Guaranteed 14% energy reduction at reference throughput",
      classification: "documented",
      evidence: evidence(atlasDocument, 6, "Guaranteed energy reduction: 14% at reference output."),
    },
    laborImpact: {
      value: "2.0 FTE equivalent handling reduction",
      classification: "documented",
      evidence: evidence(atlasDocument, 6, "Designed to release 2.0 FTE from repetitive handling."),
    },
    financialProfile: {
      initialCosts: [
        {
          label: "Base equipment",
          value: 525000,
          cadence: "one-time",
          classification: "documented",
          evidence: evidence(atlasDocument, 4, "AA-240 integrated line: USD 525,000."),
        },
        {
          label: "Implementation",
          value: 21000,
          cadence: "one-time",
          classification: "documented",
          evidence: evidence(atlasDocument, 4, "Process engineering and integration: USD 21,000."),
        },
        {
          label: "Delivery",
          value: 12000,
          cadence: "one-time",
          classification: "documented",
          evidence: evidence(atlasDocument, 4, "Insured delivery to customer site: USD 12,000."),
        },
        {
          label: "Installation",
          value: 0,
          cadence: "one-time",
          classification: "documented",
          evidence: evidence(atlasDocument, 4, "Mechanical and electrical installation included."),
        },
        {
          label: "Training",
          value: 0,
          cadence: "one-time",
          classification: "documented",
          evidence: evidence(
            atlasDocument,
            7,
            "Two operator and one maintenance training sessions included.",
          ),
        },
      ],
      annualServiceCost: {
        label: "Annual service and support",
        value: 16500,
        cadence: "annual",
        classification: "documented",
        evidence: evidence(atlasDocument, 10, "AtlasCare priority support: USD 16,500 annually."),
      },
      benefitRealization: 1,
      operatingCostMultiplier: 0.78,
      residualValueMultiplier: 1.15,
    },
    includedItems: [
      {
        value: "Installation, commissioning, and site acceptance testing",
        classification: "documented",
        evidence: evidence(atlasDocument, 4, "Installation, commissioning and SAT included."),
      },
      {
        value: "Operator and maintenance training",
        classification: "documented",
        evidence: evidence(atlasDocument, 7, "Operator and maintenance training included."),
      },
      {
        value: "Remote monitoring gateway",
        classification: "documented",
        evidence: evidence(atlasDocument, 8, "Secure remote monitoring gateway included."),
      },
    ],
    excludedItems: [
      {
        value: "Customer-side compressed-air upgrade if site audit fails",
        classification: "documented",
        evidence: evidence(atlasDocument, 8, "Compressed-air infrastructure changes are excluded."),
      },
    ],
    contractualRisks: [
      {
        value: "Delivery clock starts after design approval, not purchase order",
        classification: "documented",
        evidence: evidence(
          atlasDocument,
          5,
          "Schedule begins on written approval of final design.",
        ),
      },
      {
        value: "Energy guarantee depends on the stated reference throughput",
        classification: "documented",
        evidence: evidence(
          atlasDocument,
          6,
          "Guarantee applies at the defined reference throughput.",
        ),
      },
    ],
    missingInformation: [
      {
        value: "Cap on travel expenses for non-warranty site visits",
        classification: "missing",
        note: "Clarify before signing the service schedule.",
      },
    ],
  },
];

export const demoProjectMeta = {
  label: "Synthetic demonstration",
  reference: "CL-DEMO-026",
  lastUpdated: "18 Jul 2026",
};
