import type OpenAI from "openai";

import { extractionResultSchema } from "@/domain/real-offers";
import { requestHasValidSession } from "@/server/auth";
import { getServerEnv } from "@/server/env";
import { extractOfferFromPdf } from "@/server/extraction";
import { jsonError, safeServerError } from "@/server/http";
import { createOpenAIClient } from "@/server/openai-client";
import { takeRateLimit } from "@/server/rate-limit";
import {
  UploadValidationError,
  validateContentLength,
  validatePdfFiles,
} from "@/server/upload-validation";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request): Promise<Response> {
  try {
    const env = getServerEnv();
    if (!requestHasValidSession(request, env.CAPEX_DEMO_ACCESS_CODE)) {
      return jsonError("Access is required for real-document analysis.", 401);
    }

    const rateLimit = takeRateLimit(request, "real-offers-extract", 6, 10 * 60 * 1_000);
    if (!rateLimit.allowed) {
      return jsonError("The extraction limit has been reached. Please wait and try again.", 429, {
        "Retry-After": String(rateLimit.retryAfterSeconds),
      });
    }

    validateContentLength(request);
    const formData = await request.formData();
    const pdfs = await validatePdfFiles(formData.getAll("documents"));
    const client = createOpenAIClient(env);
    const invoke = (params: Record<string, unknown>) =>
      client.responses.parse(params as Parameters<OpenAI["responses"]["parse"]>[0]);
    const offers = await Promise.all(
      pdfs.map((pdf) => extractOfferFromPdf(pdf, env.OPENAI_EXTRACTION_MODEL, invoke)),
    );

    return Response.json(extractionResultSchema.parse({ offers }), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof UploadValidationError) return jsonError(error.message, 400);
    return safeServerError(error);
  }
}
