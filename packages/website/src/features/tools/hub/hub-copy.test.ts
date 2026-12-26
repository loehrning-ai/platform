import { describe, expect, it } from "vitest";
import { compare } from "../simulator/engine";
import { DEFAULTS } from "../simulator/model";
import { presetWorkflow } from "../simulator/presets";
import { HUB_COPY } from "./hub-copy";

// The hub's sentences around the example only hold while the example behaves
// like this: less work, longer until done, everybody waits for Jana.
describe("the example on the hub", () => {
  const { today, planned } = compare(presetWorkflow("angebot", "de"));

  it("still shows the pile that moves to Jana", () => {
    expect(planned.hoursPerWeek).toBeLessThan(today.hoursPerWeek / 2);
    expect(planned.medianMinutes).toBeGreaterThan(today.medianMinutes * 2);
    expect(planned.tightest?.name).toBe("Jana");
    expect(planned.tightest?.availablePerWeek).toBe(5 * 60);
  });

  it("names the share of noticed errors that the simulator assumes", () => {
    expect(HUB_COPY.de.review.lead(DEFAULTS.catchRate)).toContain("vier von zehn");
    expect(HUB_COPY.en.review.lead(DEFAULTS.catchRate)).toContain("four out of ten");
    expect((DEFAULTS.catchRate * 10) % 1).toBe(0);
  });
});
