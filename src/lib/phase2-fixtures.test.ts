import { readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import expectedOffers from "../../fixtures/phase2/expected-normalized-offers.json";
import { normalizedOfferSchema } from "@/domain/real-offers";

const root = fileURLToPath(new URL("../../", import.meta.url));

describe("synthetic Phase 2 evaluation fixtures", () => {
  it("keeps all expected outputs schema-valid", () => {
    for (const offer of Object.values(expectedOffers)) {
      expect(normalizedOfferSchema.safeParse(offer).success).toBe(true);
    }
  });

  it("provides three original PDFs within the upload limit", () => {
    for (const filename of Object.keys(expectedOffers)) {
      const path = `${root}output/pdf/${filename}`;
      const bytes = readFileSync(path);
      expect(statSync(path).size).toBeLessThanOrEqual(1.5 * 1024 * 1024);
      expect(bytes.subarray(0, 5).toString("ascii")).toBe("%PDF-");
      expect(bytes.subarray(-2048).toString("ascii")).toContain("%%EOF");
    }
  });
});
