import { describe, expect, it } from "vitest";

import { SubmissionGuard } from "@/lib/submission-guard";

describe("duplicate submission prevention", () => {
  it("allows only one active submission until completion", () => {
    const guard = new SubmissionGuard();
    expect(guard.tryStart()).toBe(true);
    expect(guard.tryStart()).toBe(false);
    guard.finish();
    expect(guard.tryStart()).toBe(true);
  });
});
