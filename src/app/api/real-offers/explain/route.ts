import type OpenAI from "openai";

import { decisionExplanationInputSchema } from "@/domain/real-offers";
import { requestHasValidSession } from "@/server/auth";
import { explainDecision } from "@/server/decision-explanation";
import { getServerEnv } from "@/server/env";
import { jsonError, safeServerError } from "@/server/http";
import { createOpenAIClient } from "@/server/openai-client";
import { takeRateLimit } from "@/server/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request): Promise<Response> {
  try {
    const env = getServerEnv();
    if (!requestHasValidSession(request, env.CAPEX_DEMO_ACCESS_CODE)) {
      return jsonError("Access is required for the decision explanation.", 401);
    }

    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > 256 * 1024) return jsonError("The decision payload is too large.", 413);

    const rateLimit = takeRateLimit(request, "real-offers-explain", 6, 10 * 60 * 1_000);
    if (!rateLimit.allowed) {
      return jsonError("The explanation limit has been reached. Please wait and try again.", 429, {
        "Retry-After": String(rateLimit.retryAfterSeconds),
      });
    }

    const parsed = decisionExplanationInputSchema.safeParse(await request.json());
    if (!parsed.success) return jsonError("The decision payload is invalid.", 400);

    const client = createOpenAIClient(env);
    const invoke = (params: Record<string, unknown>) =>
      client.responses.parse(params as Parameters<OpenAI["responses"]["parse"]>[0]);
    const narrative = await explainDecision(parsed.data, env.OPENAI_DECISION_MODEL, invoke);
    return Response.json({ narrative }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return safeServerError(error);
  }
}
