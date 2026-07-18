import "server-only";

import { createHash } from "node:crypto";

export const MAX_FILE_BYTES = 1.5 * 1024 * 1024;
export const MAX_COMBINED_FILE_BYTES = 3 * 1024 * 1024;
export const MAX_MULTIPART_BYTES = 3.5 * 1024 * 1024;
const MIN_PDF_BYTES = 64;

export class UploadValidationError extends Error {}

export interface ValidatedPdf {
  bytes: Uint8Array;
  displayName: string;
  file: File;
}

export function validateContentLength(request: Request): void {
  const contentLength = request.headers.get("content-length");
  if (!contentLength) return;
  const bytes = Number(contentLength);
  if (!Number.isFinite(bytes) || bytes > MAX_MULTIPART_BYTES) {
    throw new UploadValidationError("The combined upload must stay under 3.5 MB.");
  }
}

export function safeDisplayName(name: string): string {
  const normalized = name.normalize("NFKC").replace(/[\u0000-\u001F\u007F]/g, "");
  const basename = normalized.split(/[\\/]/).pop()?.trim() || "supplier-offer.pdf";
  return basename.slice(0, 180);
}

function hasPdfSignature(bytes: Uint8Array): boolean {
  return new TextDecoder("ascii").decode(bytes.slice(0, 5)) === "%PDF-";
}

function hasPdfEof(bytes: Uint8Array): boolean {
  const tail = bytes.slice(Math.max(0, bytes.length - 2_048));
  return new TextDecoder("ascii").decode(tail).includes("%%EOF");
}

export async function validatePdfFiles(values: FormDataEntryValue[]): Promise<ValidatedPdf[]> {
  if (values.length !== 2 || values.some((value) => typeof value === "string")) {
    throw new UploadValidationError("Select exactly two PDF supplier offers.");
  }

  const files = values as File[];
  if (files.some((file) => file.size === 0)) {
    throw new UploadValidationError("Empty files cannot be analyzed.");
  }
  if (files.some((file) => file.size > MAX_FILE_BYTES)) {
    throw new UploadValidationError("Each PDF must be 1.5 MB or smaller.");
  }
  if (files.reduce((total, file) => total + file.size, 0) > MAX_COMBINED_FILE_BYTES) {
    throw new UploadValidationError("The two PDF files are too large together.");
  }

  const validated = await Promise.all(
    files.map(async (file) => {
      const displayName = safeDisplayName(file.name);
      if (!displayName.toLowerCase().endsWith(".pdf") || file.type !== "application/pdf") {
        throw new UploadValidationError("Only PDF files are accepted.");
      }

      const bytes = new Uint8Array(await file.arrayBuffer());
      if (bytes.length < MIN_PDF_BYTES || !hasPdfSignature(bytes) || !hasPdfEof(bytes)) {
        throw new UploadValidationError("One of the selected files is not a readable PDF.");
      }
      return { bytes, displayName, file };
    }),
  );

  const fingerprints = validated.map(({ bytes }) =>
    createHash("sha256").update(bytes).digest("hex"),
  );
  if (fingerprints[0] === fingerprints[1]) {
    throw new UploadValidationError("Choose two different supplier offer PDFs.");
  }

  return validated;
}
