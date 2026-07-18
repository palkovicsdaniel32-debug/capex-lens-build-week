import { z } from "zod";

export const evidenceFieldNames = [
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
] as const;

export const evidenceFieldSchema = z.enum(evidenceFieldNames);
export type EvidenceField = z.infer<typeof evidenceFieldSchema>;

export const extractionEvidenceSchema = z
  .object({
    field: evidenceFieldSchema,
    documentName: z.string().min(1).max(180),
    pageNumber: z.number().int().positive().nullable(),
    excerpt: z.string().min(1).max(500),
    confidence: z.enum(["High", "Medium", "Low"]),
  })
  .strict();

export const normalizedOfferSchema = z
  .object({
    vendorName: z.string().min(1).max(180).nullable(),
    offerTitle: z.string().min(1).max(240).nullable(),
    currency: z
      .string()
      .regex(/^[A-Z]{3}$/)
      .nullable(),
    basePrice: z.number().nonnegative().nullable(),
    implementationCosts: z.number().nonnegative().nullable(),
    shippingCosts: z.number().nonnegative().nullable(),
    installationCosts: z.number().nonnegative().nullable(),
    trainingCosts: z.number().nonnegative().nullable(),
    annualRecurringCosts: z.number().nonnegative().nullable(),
    financingTerms: z.string().max(1_500).nullable(),
    deliveryTime: z.number().nonnegative().nullable(),
    warranty: z.number().nonnegative().nullable(),
    serviceTerms: z.string().max(1_500).nullable(),
    includedItems: z.array(z.string().min(1).max(500)).max(40),
    excludedItems: z.array(z.string().min(1).max(500)).max(40),
    technicalCapabilities: z.array(z.string().min(1).max(500)).max(40),
    expectedBenefits: z.array(z.string().min(1).max(500)).max(40),
    energyImpact: z.string().max(1_500).nullable(),
    laborImpact: z.string().max(1_500).nullable(),
    residualValue: z.number().nonnegative().nullable(),
    contractualRisks: z.array(z.string().min(1).max(500)).max(40),
    missingInformation: z.array(z.string().min(1).max(500)).max(60),
    assumptions: z.array(z.string().min(1).max(500)).max(40),
    confidence: z.enum(["High", "Medium", "Low"]),
    evidence: z.array(extractionEvidenceSchema).max(120),
  })
  .strict();

export type NormalizedOffer = z.infer<typeof normalizedOfferSchema>;
export type ExtractionEvidence = z.infer<typeof extractionEvidenceSchema>;

export const extractionResultSchema = z
  .object({
    offers: z.array(normalizedOfferSchema).length(2),
  })
  .strict();

export const correctionSchema = z
  .object({
    offerIndex: z.number().int().min(0).max(1),
    field: evidenceFieldSchema,
  })
  .strict();

export type UserCorrection = z.infer<typeof correctionSchema>;

export const approvedOfferSetSchema = z
  .object({
    offers: z.array(normalizedOfferSchema).length(2),
    corrections: z.array(correctionSchema).max(100),
  })
  .strict();

export const decisionNarrativeSchema = z
  .object({
    summary: z.string().min(1).max(900),
    reasons: z.array(z.string().min(1).max(500)).min(1).max(4),
    conditions: z.array(z.string().min(1).max(500)).max(5),
    risks: z.array(z.string().min(1).max(500)).max(5),
    clarificationQuestions: z.array(z.string().min(1).max(500)).max(5),
    supportingIds: z.array(z.string().min(1).max(120)).min(1).max(20),
  })
  .strict();

export type DecisionNarrative = z.infer<typeof decisionNarrativeSchema>;

export const decisionRecordSchema = z
  .object({
    id: z.string().min(1).max(120),
    kind: z.enum(["fact", "calculated", "assumption", "correction", "missing"]),
    offerId: z.string().min(1).max(120).nullable(),
    label: z.string().min(1).max(180),
    value: z.string().min(1).max(1_000),
  })
  .strict();

export const decisionExplanationInputSchema = z
  .object({
    records: z.array(decisionRecordSchema).min(1).max(160),
    deterministicDecision: z
      .object({
        recommendedOfferId: z.string().min(1).max(120),
        rankedOfferIds: z.array(z.string().min(1).max(120)).length(2),
        confidence: z.number().min(0).max(100),
        reasonRecordIds: z.array(z.string().min(1).max(120)).max(20),
        conditionRecordIds: z.array(z.string().min(1).max(120)).max(20),
      })
      .strict(),
  })
  .strict();

export type DecisionExplanationInput = z.infer<typeof decisionExplanationInputSchema>;
