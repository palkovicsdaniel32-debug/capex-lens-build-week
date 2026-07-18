import "server-only";

import { z } from "zod";

const serverEnvSchema = z.object({
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_EXTRACTION_MODEL: z.string().min(1),
  OPENAI_DECISION_MODEL: z.string().min(1),
  CAPEX_DEMO_ACCESS_CODE: z.string().min(8),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function getAccessSecret(): string {
  const result = z.string().min(8).safeParse(process.env.CAPEX_DEMO_ACCESS_CODE);
  if (!result.success) {
    throw new Error("The real-document demo is not configured on this deployment.");
  }
  return result.data;
}

export function getServerEnv(): ServerEnv {
  const result = serverEnvSchema.safeParse({
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    OPENAI_EXTRACTION_MODEL: process.env.OPENAI_EXTRACTION_MODEL,
    OPENAI_DECISION_MODEL: process.env.OPENAI_DECISION_MODEL,
    CAPEX_DEMO_ACCESS_CODE: process.env.CAPEX_DEMO_ACCESS_CODE,
  });

  if (!result.success) {
    throw new Error("The real-document demo is not configured on this deployment.");
  }

  return result.data;
}
