import { describe, expect, it } from "vitest";
import { STAND_DATE, LAST_UPDATED } from "./content-meta";

describe("content-meta", () => {
  it("exposes stable date constants", () => {
    expect(STAND_DATE).toBe("Q3 2026");
    expect(LAST_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
