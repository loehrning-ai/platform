import { describe, expect, it } from "vitest";
import { errorChance, finishTime, nextAvailable, personMinutes, simulate, summarize } from "./engine";
import { DAY_MINUTES, WEEK_MINUTES, asToday, type Step, type StepMode, type Workflow } from "./model";
import { PRESET_IDS, presetWorkflow } from "./presets";

const step = (mode: StepMode, over: Partial<Step> = {}): Step => ({
  id: mode, name: mode, who: "A", checker: over.who ?? "A", minutes: 10, mode, checkMinutes: 3, aiErrorRate: 0.2, goodWhen: "", ...over,
});
const flow = (steps: Step[], over: Partial<Workflow> = {}): Workflow => ({
  name: "Test", casesPerWeek: 100, steps, people: [{ name: "A", hoursPerDay: 8 }, { name: "B", hoursPerDay: 8 }],
  personErrorRate: 0.05, catchRate: 0.4, sampleShare: 0.25, ...over,
});

describe("a person's day", () => {
  const two = { name: "A", hoursPerDay: 2 };
  it("has one block from 9:00 and one from 13:00", () => {
    expect(nextAvailable(two, 30)).toBe(30);
    expect(nextAvailable(two, 60)).toBe(240);
    expect(nextAvailable(two, 300)).toBe(DAY_MINUTES);
  });
  it("pauses work between the blocks", () => {
    expect(finishTime(two, 50, 20)).toBe(250);
    expect(finishTime(two, 0, 60)).toBe(60);
    expect(finishTime(two, 0, 130)).toBe(DAY_MINUTES + 10);
  });
});

describe("one run", () => {
  const workflow = flow([step("person"), step("approve", { who: "B" }), step("rule"), step("sample"), step("alone")]);
  const run = simulate(workflow, { weeks: 3, seed: 7 });

  it("is the same for the same seed and different for another", () => {
    expect(simulate(workflow, { weeks: 3, seed: 7 })).toEqual(run);
    expect(simulate(workflow, { weeks: 3, seed: 8 })).not.toEqual(run);
  });
  it("finishes every case, with gapless segments in the order of the steps", () => {
    expect(run.cases).toHaveLength(300);
    for (const one of run.cases) {
      let at = one.arrives;
      let last = 0;
      for (const part of one.segments) {
        expect(part.from).toBeCloseTo(at, 6);
        expect(part.to).toBeGreaterThan(part.from);
        expect(part.step).toBeGreaterThanOrEqual(last);
        at = part.to;
        last = part.step;
      }
      expect(one.leaves).toBeCloseTo(at, 6);
    }
  });
  it("never lets one person do two things at once", () => {
    for (const name of ["A", "B"]) {
      const busy = run.cases
        .flatMap((one) => one.segments)
        .filter((part) => part.kind !== "wait" && part.kind !== "ai" && workflow.steps[part.step]?.who === name)
        .sort((a, b) => a.from - b.from);
      busy.slice(1).forEach((part, i) => expect(part.from).toBeGreaterThanOrEqual((busy[i]?.to ?? 0) - 1e-6));
    }
  });
  it("gives both lanes the same cases", () => {
    const today = simulate(asToday(workflow), { weeks: 3, seed: 7 });
    expect(today.cases.map((one) => one.arrives)).toEqual(run.cases.map((one) => one.arrives));
  });
});

describe("the expected values", () => {
  const workflow = flow([step("person"), step("approve", { who: "B" }), step("sample"), step("alone")]);
  it("match what the runs really do", () => {
    const weeks = 200;
    const run = simulate(workflow, { weeks, seed: 3 });
    const worked = run.cases
      .flatMap((one) => one.segments)
      .filter((part) => part.kind !== "wait" && part.kind !== "ai")
      .reduce((sum, part) => sum + part.to - part.from, 0);
    const summary = summarize(workflow);
    expect(worked / 60 / weeks / summary.hoursPerWeek).toBeCloseTo(1, 1);
    const wrong = run.cases.filter((one) => one.errors.length > 0).length / weeks;
    expect(wrong / summary.wrongPerWeek).toBeCloseTo(1, 1);
  });
  it("follow the stated rules", () => {
    expect(personMinutes(step("approve"), workflow)).toBeCloseTo(3 + 0.2 * 0.4 * 10);
    expect(errorChance(step("approve"), workflow)).toBeCloseTo(0.12);
    expect(errorChance(step("sample"), workflow)).toBeCloseTo(0.18);
    expect(errorChance(step("rule"), workflow)).toBe(0);
  });
});

describe("the durations of the summary", () => {
  const modes: StepMode[] = ["rule", "approve", "person", "sample", "alone", "rule"];
  const flows: [string, Workflow][] = [
    ...PRESET_IDS.flatMap((id): [string, Workflow][] => {
      const preset = presetWorkflow(id, "de");
      return [[id, preset], [`${id} today`, asToday(preset)]];
    }),
    ["every kind of step", flow(modes.map((mode, i) => step(mode, { who: i % 2 ? "B" : "A", checker: "A" })))],
    ["too much work", flow([step("person", { minutes: 60 }), step("approve", { who: "B" })])],
  ];
  it.each(flows)("are those of the full runs: %s", (_, workflow) => {
    const durations = Array.from({ length: 25 }, (_, run) => simulate(workflow, { weeks: 4, seed: 1 + run * 101 }))
      .flatMap((run) => run.cases)
      .filter((one) => one.arrives >= WEEK_MINUTES)
      .map((one) => one.leaves - one.arrives)
      .sort((a, b) => a - b);
    const summary = summarize(workflow);
    expect(summary.medianMinutes).toBeCloseTo(durations[Math.floor(durations.length * 0.5)] ?? 0, 6);
    expect(summary.slowMinutes).toBeCloseTo(durations[Math.floor(durations.length * 0.9)] ?? 0, 6);
  });
});

describe("waiting", () => {
  it("agrees with Kingman's formula for one full-time desk", () => {
    // 80 percent load, arrivals close to Poisson, service time uniform on 0.4 to 1.6 (squared cv 0.12).
    const one = flow([step("person", { minutes: 9.6 })], { casesPerWeek: 200 });
    const run = simulate(one, { weeks: 300, seed: 11 });
    const waits = run.cases.map((c) => c.leaves - c.arrives - (c.segments.at(-1)!.to - c.segments.at(-1)!.from));
    const mean = waits.reduce((a, b) => a + b, 0) / waits.length;
    const kingman = (0.8 / 0.2) * ((1 + 0.12) / 2) * 9.6;
    expect(mean / kingman).toBeGreaterThan(0.75);
    expect(mean / kingman).toBeLessThan(1.1);
  });
  it("says how fast the pile grows when a person cannot keep up", () => {
    const summary = summarize(flow([step("person", { minutes: 30 })]));
    expect(summary.tightest?.load).toBeCloseTo(1.25);
    expect(summary.growsBy).toBeCloseTo(20);
    const short = simulate(flow([step("person", { minutes: 30 })]), { weeks: 10, seed: 1 });
    const open = short.cases.filter((one) => one.leaves > 10 * 2400).length;
    expect(open / 10).toBeGreaterThan(17);
    expect(open / 10).toBeLessThan(23);
  });
});
