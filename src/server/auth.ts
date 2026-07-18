import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE_NAME = "capex_demo_session";
export const SESSION_TTL_SECONDS = 30 * 60;

function digest(value: string): Buffer {
  return createHmac("sha256", "capex-lens-access-check-v1").update(value).digest();
}

export function accessCodeMatches(candidate: string, expected: string): boolean {
  return timingSafeEqual(digest(candidate), digest(expected));
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(`capex-lens-session-v1:${payload}`).digest("hex");
}

export function createSessionToken(secret: string, now = Date.now()): string {
  const expiresAt = Math.floor(now / 1_000) + SESSION_TTL_SECONDS;
  const payload = String(expiresAt);
  return `${payload}.${sign(payload, secret)}`;
}

export function verifySessionToken(
  token: string | undefined,
  secret: string,
  now = Date.now(),
): boolean {
  if (!token) return false;
  const [expiresAtValue, signature, extra] = token.split(".");
  if (!expiresAtValue || !signature || extra) return false;

  const expiresAt = Number(expiresAtValue);
  if (!Number.isInteger(expiresAt) || expiresAt <= Math.floor(now / 1_000)) return false;

  const expected = sign(expiresAtValue, secret);
  const receivedBuffer = Buffer.from(signature, "utf8");
  const expectedBuffer = Buffer.from(expected, "utf8");
  return (
    receivedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(receivedBuffer, expectedBuffer)
  );
}

export function readCookie(request: Request, name: string): string | undefined {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return undefined;

  for (const item of cookieHeader.split(";")) {
    const [rawName, ...rawValue] = item.trim().split("=");
    if (rawName === name) return decodeURIComponent(rawValue.join("="));
  }

  return undefined;
}

export function requestHasValidSession(
  request: Request,
  secret: string,
  now = Date.now(),
): boolean {
  return verifySessionToken(readCookie(request, SESSION_COOKIE_NAME), secret, now);
}

export function sessionCookie(token: string, isProduction: boolean): string {
  return [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    `Max-Age=${SESSION_TTL_SECONDS}`,
    "HttpOnly",
    "SameSite=Strict",
    isProduction ? "Secure" : "",
  ]
    .filter(Boolean)
    .join("; ");
}
