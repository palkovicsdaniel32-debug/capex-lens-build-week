import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { POST as createSession } from "@/app/api/real-offers/session/route";
import {
  SESSION_COOKIE_NAME,
  accessCodeMatches,
  createSessionToken,
  requestHasValidSession,
  verifySessionToken,
} from "@/server/auth";
import { clearRateLimitsForTests } from "@/server/rate-limit";

describe("real-document access enforcement", () => {
  beforeEach(() => {
    vi.stubEnv("CAPEX_DEMO_ACCESS_CODE", "synthetic-test-access");
    clearRateLimitsForTests();
  });

  afterEach(() => vi.unstubAllEnvs());

  it("compares access codes without accepting missing or invalid values", () => {
    expect(accessCodeMatches("", "synthetic-test-access")).toBe(false);
    expect(accessCodeMatches("wrong", "synthetic-test-access")).toBe(false);
    expect(accessCodeMatches("synthetic-test-access", "synthetic-test-access")).toBe(true);
  });

  it("rejects missing and invalid access codes at the server route", async () => {
    const missing = await createSession(
      new Request("http://localhost/api/real-offers/session", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.1" },
        body: JSON.stringify({}),
      }),
    );
    const invalid = await createSession(
      new Request("http://localhost/api/real-offers/session", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.2" },
        body: JSON.stringify({ accessCode: "wrong" }),
      }),
    );

    expect(missing.status).toBe(400);
    expect(invalid.status).toBe(401);
  });

  it("returns only an HttpOnly session cookie after valid access", async () => {
    const response = await createSession(
      new Request("http://localhost/api/real-offers/session", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.3" },
        body: JSON.stringify({ accessCode: "synthetic-test-access" }),
      }),
    );
    const cookie = response.headers.get("set-cookie") || "";

    expect(response.status).toBe(200);
    expect(cookie).toContain(`${SESSION_COOKIE_NAME}=`);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Strict");
    expect(cookie).not.toContain("synthetic-test-access");
  });

  it("rejects expired and tampered session tokens", () => {
    const now = Date.UTC(2026, 6, 18);
    const token = createSessionToken("synthetic-test-access", now);
    expect(verifySessionToken(token, "synthetic-test-access", now + 1_000)).toBe(true);
    expect(verifySessionToken(`${token}x`, "synthetic-test-access", now + 1_000)).toBe(false);
    expect(verifySessionToken(token, "synthetic-test-access", now + 31 * 60 * 1_000)).toBe(false);

    const request = new Request("http://localhost", {
      headers: { cookie: `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}` },
    });
    expect(requestHasValidSession(request, "synthetic-test-access", now + 1_000)).toBe(true);
  });
});
