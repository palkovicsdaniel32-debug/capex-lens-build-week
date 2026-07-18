import "server-only";

import OpenAI from "openai";

import type { ServerEnv } from "./env";

export function createOpenAIClient(env: ServerEnv): OpenAI {
  return new OpenAI({ apiKey: env.OPENAI_API_KEY, maxRetries: 0, timeout: 75_000 });
}
