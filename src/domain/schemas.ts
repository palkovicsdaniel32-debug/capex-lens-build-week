import { z } from "zod";

import { investmentCategories } from "./types";

export const evaluationWeightsSchema = z
  .object({
    financial: z.number().min(0).max(100),
    completeness: z.number().min(0).max(100),
    risk: z.number().min(0).max(100),
    delivery: z.number().min(0).max(100),
  })
  .refine(
    (weights) => weights.financial + weights.completeness + weights.risk + weights.delivery === 100,
    { message: "Evaluation weights must total 100%." },
  );

export const investmentBriefSchema = z.object({
  name: z.string().trim().min(3, "Enter an investment name."),
  category: z.enum(investmentCategories),
  currency: z.enum(["USD", "EUR", "GBP"]),
  budget: z.number().positive("Budget must be greater than zero."),
  horizonYears: z.number().int().min(1).max(15),
  decisionDeadline: z.string().min(1, "Choose a decision deadline."),
  businessObjective: z.string().trim().min(20, "Add a little more context to the objective."),
  weights: evaluationWeightsSchema,
});

export const scenarioInputsSchema = z.object({
  discountRate: z.number().min(0).max(50),
  annualSavings: z.number().min(0),
  annualAdditionalRevenue: z.number().min(0),
  annualOperatingCost: z.number().min(0),
  residualValue: z.number().min(0),
  analysisHorizon: z.number().int().min(1).max(15),
});
