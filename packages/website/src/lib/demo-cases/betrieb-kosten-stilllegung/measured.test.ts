import { describe, expect, it } from "vitest";
import { measure, RECORDING_IDS, REJECTED, TAKES, type MeasuredTake } from "./measured";

describe("measure", () => {
  const takes: readonly MeasuredTake[] = [
    { id: "en-step1-1", locale: "en", recording: "step1", matched: true },
    { id: "de-step1-1", locale: "de", recording: "step1", matched: true },
    { id: "de-step4-2", locale: "de", recording: "step4", matched: false },
  ];

  it("counts takes by locale and by step, how many matched the answer key, and the rejected ones", () => {
    const result = measure(takes, { "en-step1": 2, "de-step4": 1 });
    expect(result.accepted).toBe(3);
    expect(result.rejected).toBe(3);
    expect(result.matched).toBe(2);
    expect(result.byLocale.de).toEqual({ accepted: 2, matched: 1, rejected: 1 });
    expect(result.byLocale.en).toEqual({ accepted: 1, matched: 1, rejected: 2 });
    expect(result.byStep.step1).toEqual({ accepted: 2, matched: 2, rejected: 2 });
    expect(result.byStep.step4).toEqual({ accepted: 1, matched: 0, rejected: 1 });
    expect(result.byStep.step5).toEqual({ accepted: 0, matched: 0, rejected: 0 });
  });

  it("is zero without takes, for every step of the plan", () => {
    const empty = measure([], {});
    expect(empty).toMatchObject({ accepted: 0, rejected: 0, matched: 0 });
    expect(Object.keys(empty.byStep)).toEqual([...RECORDING_IDS]);
  });

  it("holds the generated block (empty until a take exists) in the shape the scripts write", () => {
    expect(Array.isArray(TAKES)).toBe(true);
    expect(typeof REJECTED).toBe("object");
  });
});
