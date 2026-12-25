import { describe, expect, it } from "vitest";
import { areaPath, bandMid, bandTop, BAND_H, BAND_TOP, dayX, levels, linePath, partShare, PLOT_LEFT, PLOT_RIGHT, scaleY, stepPath, STRATUM_ORDER, VIEW_H, xDay } from "./geometry";

describe("the drawing's geometry", () => {
  it("puts the first day at the left edge and the last at the right edge", () => {
    expect(dayX(0, 83)).toBe(PLOT_LEFT);
    expect(dayX(82, 83)).toBe(PLOT_RIGHT);
    expect(xDay(dayX(61, 83), 83)).toBe(61);
    expect(xDay(-50, 83)).toBe(0);
    expect(xDay(9000, 83)).toBe(82);
  });

  it("stacks eight bands that end above the axis", () => {
    expect(STRATUM_ORDER).toHaveLength(8);
    expect(bandTop("ads")).toBe(BAND_TOP);
    expect(bandMid("ads")).toBe(BAND_TOP + BAND_H / 2);
    expect(bandTop("log") + BAND_H).toBeLessThan(VIEW_H);
    for (let index = 1; index < STRATUM_ORDER.length; index += 1) expect(bandTop(STRATUM_ORDER[index]!)).toBeGreaterThan(bandTop(STRATUM_ORDER[index - 1]!) + BAND_H);
  });

  it("scales high values up and keeps a flat series on the bottom edge", () => {
    expect(scaleY(10, 0, 10, 20, 100)).toBe(20);
    expect(scaleY(0, 0, 10, 20, 100)).toBe(100);
    expect(scaleY(5, 5, 5, 20, 100)).toBe(100);
  });

  it("writes a path through every day and closes an area to its base", () => {
    const y = (value: number) => 100 - value;
    expect(linePath([1, 2, 3], y).match(/[ML]/g)).toHaveLength(3);
    expect(areaPath([1, 2, 3], y, 120)).toMatch(/Z$/);
    expect(stepPath(10, 5, 1, 3, y, 0)).toMatch(/^M52 90H340V95H628$/);
  });

  it("runs the parts of an animation one after the other", () => {
    expect(partShare(0, 0, 8)).toBe(0);
    expect(partShare(1, 7, 8)).toBe(1);
    expect(partShare(0.5, 3, 8)).toBe(1);
    expect(partShare(0.5, 4, 8)).toBe(0);
  });

  it("compares the four weeks before a day with the days from it", () => {
    const values = [...Array.from({ length: 28 }, () => 10), ...Array.from({ length: 10 }, () => 5)];
    expect(levels(values, 28)).toEqual({ before: 10, after: 5, changePct: -50 });
    expect(levels([4], 0).changePct).toBe(0);
  });
});
