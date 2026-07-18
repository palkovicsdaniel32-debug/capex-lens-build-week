import "server-only";

export function jsonError(message: string, status: number, headers?: HeadersInit): Response {
  return Response.json({ error: message }, { status, headers });
}

export function safeServerError(error: unknown): Response {
  const message = error instanceof Error ? error.message : "Unexpected server error.";
  if (message === "The real-document demo is not configured on this deployment.") {
    return jsonError(message, 503);
  }
  return jsonError("The request could not be completed. Please try again.", 500);
}
