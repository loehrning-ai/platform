import { describe, expect, it } from "vitest";
import { measure, REJECTED, TAKES, type MeasuredTake } from "./measured";

describe("measure", () => {
  const takes: readonly MeasuredTake[] = [
    { id: "en-chain-1", locale: "en", recording: "chain", matched: true },
    { id: "de-chain-1", locale: "de", recording: "chain", matched: true },
    { id: "de-chain-2", locale: "de", recording: "chain", matched: false },
  ];

  it("counts takes by locale, how many matched the answer key, and the rejected ones", () => {
    const result = measure(takes, { "en-chain": 2, "de-chain": 1 });
    expect(result.accepted).toBe(3);
    expect(result.rejected).toBe(3);
    expect(result.matched).toBe(2);
    expect(result.byLocale.de).toEqual({ accepted: 2, matched: 1 });
    expect(result.byLocale.en).toEqual({ accepted: 1, matched: 1 });
  });

  it("is zero without takes", () => {
    expect(measure([], {})).toEqual({ accepted: 0, rejected: 0, matched: 0, byLocale: { de: { accepted: 0, matched: 0 }, en: { accepted: 0, matched: 0 } } });
  });

  it("holds the generated block (empty until a take exists) in the shape the scripts write", () => {
    expect(Array.isArray(TAKES)).toBe(true);
    expect(typeof REJECTED).toBe("object");
  });
});
