export const investmentCategories = [
  "Machinery & Equipment",
  "Energy",
  "Fleet & Vehicles",
  "IT & Software",
  "Facilities & Construction",
  "Logistics",
  "Other",
] as const;

export type InvestmentCategory = (typeof investmentCategories)[number];

export type ValueClass =
  "documented" | "calculated" | "assumption" | "correction" | "missing" | "recommendation";

export type Confidence = "High" | "Medium" | "Low";

export interface EvidenceRef {
  document: string;
  page: number | null;
  excerpt: string;
}

export interface SourcedValue<T> {
  value: T | null;
  classification: Exclude<ValueClass, "calculated" | "recommendation">;
  evidence?: EvidenceRef;
  note?: string;
}

export interface CostLine extends SourcedValue<number> {
  label: string;
  cadence: "one-time" | "annual";
}

export interface OfferFinancialProfile {
  initialCosts: CostLine[];
  annualServiceCost: CostLine;
  residualValue?: SourcedValue<number>;
  benefitRealization: number;
  operatingCostMultiplier: number;
  residualValueMultiplier: number;
}

export interface SupplierOffer {
  id: string;
  vendor: string;
  shortName: string;
  mark: string;
  documentName: string;
  documentSize: string;
  confidence: Confidence;
  completenessScore: number;
  riskScore: number;
  deliveryScore: number;
  deliveryWeeks: SourcedValue<number>;
  warrantyMonths: SourcedValue<number>;
  serviceResponseHours: SourcedValue<number>;
  serviceTerms: SourcedValue<string>;
  energyImpact: SourcedValue<string>;
  laborImpact: SourcedValue<string>;
  financialProfile: OfferFinancialProfile;
  includedItems: Array<SourcedValue<string>>;
  excludedItems: Array<SourcedValue<string>>;
  contractualRisks: Array<SourcedValue<string>>;
  missingInformation: Array<SourcedValue<string>>;
}

export interface EvaluationWeights {
  financial: number;
  completeness: number;
  risk: number;
  delivery: number;
}

export interface InvestmentBrief {
  name: string;
  category: InvestmentCategory;
  currency: "USD" | "EUR" | "GBP";
  budget: number;
  horizonYears: number;
  decisionDeadline: string;
  businessObjective: string;
  weights: EvaluationWeights;
}

export type ScenarioKey = "conservative" | "base" | "upside" | "custom";

export interface ScenarioInputs {
  discountRate: number;
  annualSavings: number;
  annualAdditionalRevenue: number;
  annualOperatingCost: number;
  residualValue: number;
  analysisHorizon: number;
}

export interface FinancialMetrics {
  offerId: SupplierOffer["id"];
  totalInitialInvestment: number;
  annualRecurringCost: number;
  annualFinancialBenefit: number;
  fiveYearTco: number;
  roiPercent: number;
  paybackYears: number | null;
  paybackWithinHorizon: boolean;
  npv: number;
  residualValueImpact: number;
  annualNetCashFlow: number;
  excludedMissingItems: string[];
}

export interface SupplierScore {
  offerId: SupplierOffer["id"];
  total: number;
  components: {
    financial: number;
    completeness: number;
    risk: number;
    delivery: number;
  };
}

export interface DecisionAnalysis {
  recommendedOfferId: SupplierOffer["id"];
  confidence: number;
  confidenceLabel: Confidence;
  scores: SupplierScore[];
  reasons: string[];
  conditions: string[];
  negotiationPriorities: string[];
  nextActions: string[];
}
