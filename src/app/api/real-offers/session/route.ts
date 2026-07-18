import { z } from "zod";

import { accessCodeMatches, createSessionToken, sessionCookie } from "@/server/auth";
import { getAccessSecret } from "@/server/env";
import { jsonError, safeServerError } from "@/server/http";
import { takeRateLimit } from "@/server/rate-limit";

export const runtime = "nodejs";

const requestSchema = z.object({ accessCode: z.string().min(1).max(256) }).strict();

export async function POST(request: Request): Promise<Response> {
  const rateLimit = takeRateLimit(request, "real-offers-auth", 8, 10 * 60 * 1_000);
  if (!rateLimit.allowed) {
    return jsonError("Too many access attempts. Please wait before trying again.", 429, {
      "Retry-After": String(rateLimit.retryAfterSeconds),
    });
  }

  try {
    const body = requestSchema.safeParse(await request.json());
    if (!body.success) return jsonError("Enter a valid access code.", 400);

    const secret = getAccessSecret();
    if (!accessCodeMatches(body.data.accessCode, secret)) {
      return jsonError("The access code is not valid.", 401);
    }

    const token = createSessionToken(secret);
    return Response.json(
      { authorized: true },
      {
        headers: {
          "Cache-Control": "no-store",
          "Set-Cookie": sessionCookie(token, process.env.NODE_ENV === "production"),
        },
      },
    );
  } catch (error) {
    return safeServerError(error);
  }
}
