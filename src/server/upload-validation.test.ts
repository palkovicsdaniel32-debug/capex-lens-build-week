import { describe, expect, it } from "vitest";

import {
  MAX_FILE_BYTES,
  UploadValidationError,
  safeDisplayName,
  validateContentLength,
  validatePdfFiles,
} from "@/server/upload-validation";

function pdfFile(name: string, marker: string, type = "application/pdf"): File {
  const content = `%PDF-1.4\n${marker.padEnd(80, "x")}\n%%EOF`;
  return new File([content], name, { type });
}

describe("PDF upload validation", () => {
  it("accepts exactly two distinct, small PDF files", async () => {
    const result = await validatePdfFiles([
      pdfFile("offer-a.pdf", "a"),
      pdfFile("offer-b.pdf", "b"),
    ]);
    expect(result).toHaveLength(2);
    expect(result[0]?.displayName).toBe("offer-a.pdf");
  });

  it("rejects too few or too many files", async () => {
    await expect(validatePdfFiles([pdfFile("a.pdf", "a")])).rejects.toBeInstanceOf(
      UploadValidationError,
    );
    await expect(
      validatePdfFiles([pdfFile("a.pdf", "a"), pdfFile("b.pdf", "b"), pdfFile("c.pdf", "c")]),
    ).rejects.toBeInstanceOf(UploadValidationError);
  });

  it("rejects wrong types, corrupt PDFs, blank PDFs, and duplicates", async () => {
    await expect(
      validatePdfFiles([pdfFile("a.txt", "a", "text/plain"), pdfFile("b.pdf", "b")]),
    ).rejects.toThrow("Only PDF files");
    await expect(
      validatePdfFiles([
        new File(["not a pdf"], "a.pdf", { type: "application/pdf" }),
        pdfFile("b.pdf", "b"),
      ]),
    ).rejects.toThrow("not a readable PDF");
    await expect(
      validatePdfFiles([new File([], "a.pdf", { type: "application/pdf" }), pdfFile("b.pdf", "b")]),
    ).rejects.toThrow("Empty files");
    const duplicate = pdfFile("same.pdf", "same");
    await expect(validatePdfFiles([duplicate, duplicate])).rejects.toThrow("different supplier");
  });

  it("rejects oversized files and oversized multipart bodies", async () => {
    const oversized = new File([new Uint8Array(MAX_FILE_BYTES + 1)], "large.pdf", {
      type: "application/pdf",
    });
    await expect(validatePdfFiles([oversized, pdfFile("b.pdf", "b")])).rejects.toThrow("1.5 MB");
    expect(() =>
      validateContentLength(
        new Request("http://localhost", { headers: { "content-length": String(4 * 1024 * 1024) } }),
      ),
    ).toThrow("under 3.5 MB");
  });

  it("sanitizes display names without changing the source file", () => {
    expect(safeDisplayName("../../supplier\u0000-offer.pdf")).toBe("supplier-offer.pdf");
  });
});
