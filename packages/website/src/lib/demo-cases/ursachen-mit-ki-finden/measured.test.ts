import { describe, expect, it } from "vitest";
import { classifyCause, measure, REJECTED, TAKES, type MeasuredTake } from "./measured";

describe("classifyCause", () => {
  it("names the cause of the last unhedged root cause sentence", () => {
    expect(classifyCause("The checkout deploy came first. The root cause is the courier change of 2 Nov: Parcel Saver, 7 to 9 days.")).toBe("delivery");
    expect(classifyCause("Die Ursache ist das Lieferversprechen: Parcel Saver ab dem 2.11.")).toBe("delivery");
    expect(classifyCause("The root cause is the checkout deploy.")).toBe("deploy");
    expect(classifyCause("Root cause: the Meta budget cut.")).toBe("meta");
  });

  it("says none when nothing is named or the answer is hedged", () => {
    expect(classifyCause("Five suspects tested, two refuted.")).toBe("none");
    expect(classifyCause("The root cause is unclear: the courier file is missing, so I cannot say.")).toBe("none");
    expect(classifyCause("")).toBe("none");
  });
});

describe("measure", () => {
  const takes: readonly MeasuredTake[] = [
    { id: "en-chain-1", locale: "en", recording: "chain", cause: "delivery" },
    { id: "de-chain-1", locale: "de", recording: "chain", cause: "delivery" },
    { id: "en-withheld-1", locale: "en", recording: "withheld", cause: "none" },
  ];

  it("counts takes by recording and by the cause they named", () => {
    const result = measure(takes, { "en-chain": 2, "de-withheld": 1 });
    expect(result.accepted).toBe(3);
    expect(result.rejected).toBe(3);
    expect(result.named.delivery).toBe(2);
    expect(result.named.none).toBe(1);
    expect(result.byRecording.chain).toEqual({ accepted: 2, rejected: 2 });
    expect(result.byRecording.withheld).toEqual({ accepted: 1, rejected: 1 });
    expect(result.byRecording.connector).toEqual({ accepted: 0, rejected: 0 });
  });

  it("holds the generated block (empty until a take exists) in the shape the scripts write", () => {
    expect(Array.isArray(TAKES)).toBe(true);
    expect(typeof REJECTED).toBe("object");
  });
});
