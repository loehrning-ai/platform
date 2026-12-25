import { describe, expect, it } from "vitest";
import { COUNTERS, rate } from "@/features/workshops/geschaeftsberichte-mit-ki-lesen/case/definitions";
import { AUG_OVER_SEP } from "./tile-motion";

describe("the hub tile", () => {
  it("starts each rail at August's length relative to September's", () => {
    for (const counter of COUNTERS) {
      expect(AUG_OVER_SEP[counter]).toBeCloseTo(rate(counter, "aug") / rate(counter, "sep"), 3);
    }
  });
});
