import { describe, expect as assert, it } from "vitest";
import { compare, summarize } from "./engine";
import { asToday, STEP_MODES, type StepMode, type Workflow } from "./model";
import { PRESET_IDS, presetWorkflow } from "./presets";
import { summaryOf } from "./results/summary";
import { advise, allowedModes, applyChange, expect, rank, stepToAskAbout, suggest, type Answers, type AnswersByStep } from "./suggest";

const offers = presetWorkflow("angebot", "de");
const withModes = (workflow: Workflow, mode: StepMode): Workflow => ({
  ...workflow,
  steps: workflow.steps.map((step) => ({ ...step, mode })),
});
const FLOWS: readonly Workflow[] = [
  ...PRESET_IDS.map((id) => presetWorkflow(id, "de")),
  { ...offers, casesPerWeek: 60 },
  { ...offers, casesPerWeek: 3 },
  withModes(offers, "alone"),
  withModes(offers, "sample"),
  withModes(presetWorkflow("rechnung", "en"), "approve"),
  asToday(offers),
];
const SEND: Answers = { rule: false, judge: true, severe: false, acts: true };
const CARE: Readonly<Record<StepMode, number>> = { person: 3, approve: 2, sample: 1, alone: 0, rule: 0 };

describe("the quick values", () => {
  it("are the engine's own", () => {
    for (const flow of FLOWS) {
      const exact = summarize(flow);
      const quick = expect(flow);
      assert(quick.hours).toBeCloseTo(exact.hoursPerWeek, 9);
      assert(quick.wrong).toBeCloseTo(exact.wrongPerWeek, 9);
      assert(quick.load).toBeCloseTo(exact.tightest?.load ?? 0, 9);
      assert(quick.tightest).toBe(exact.tightest?.name ?? null);
    }
  });
});

describe("suggestions", () => {
  it("state the effect that a new comparison gives", () => {
    for (const flow of FLOWS) {
      const before = compare(flow).planned;
      const found = suggest(flow, asToday(flow), {}, summaryOf);
      assert(found.length).toBeLessThanOrEqual(3);
      for (const one of found) {
        assert(one.before).toEqual(before);
        assert(one.after).toEqual(compare(applyChange(flow, one.change)).planned);
        assert(one.after).not.toEqual(one.before);
      }
    }
  });
  it("never take care away from a step without answers", () => {
    for (const flow of FLOWS) {
      for (const { change } of rank(flow, asToday(flow))) {
        if (change.kind !== "mode") continue;
        const step = flow.steps.find((one) => one.id === change.step);
        assert(change.mode).not.toBe("rule");
        assert(CARE[change.mode]).toBeGreaterThan(CARE[step?.mode ?? "person"]);
      }
    }
  });
  it("offer only the recommended mode once the questions are answered", () => {
    for (const flow of FLOWS) {
      for (const answers of [SEND, { rule: false, judge: false }, { rule: true }] satisfies Answers[]) {
        const all: AnswersByStep = Object.fromEntries(flow.steps.map((step) => [step.id, answers]));
        for (const step of flow.steps) {
          const advice = advise(answers, step, flow.casesPerWeek);
          const mode = typeof advice === "string" ? null : advice.mode;
          assert(allowedModes(flow, all, step.id)).toEqual(step.mode === mode ? [] : [mode]);
        }
      }
    }
  });
  it("put a step first that needs more care than planned", () => {
    const [first] = rank(offers, asToday(offers), { "angebot-1": SEND });
    assert(first).toEqual({ change: { kind: "mode", step: "angebot-1", mode: "approve" }, advised: true });
  });
  it("see that Mehmet can check instead of Jana", () => {
    assert(rank(offers, asToday(offers))[0]?.change).toEqual({ kind: "checker", step: "angebot-4", checker: "Mehmet" });
  });
  it("ask about the step with the most work until it is answered", () => {
    assert(stepToAskAbout(offers, {})).toBe("angebot-4");
    assert(stepToAskAbout(offers, { "angebot-4": SEND })).toBe("angebot-2");
  });
});

describe("the questions", () => {
  const step = { ...(offers.steps[0] as Workflow["steps"][number]), minutes: 10, checkMinutes: 2 };
  it("follow the safety rule, the strict answer first", () => {
    const loose = { rule: false, judge: true, severe: false, acts: false };
    assert(advise({}, step, 40)).toBe("rule");
    assert(advise({ rule: true }, step, 40)).toMatchObject({ mode: "rule" });
    assert(advise({ rule: false, judge: false, tested: true }, step, 40)).toMatchObject({ mode: "person" });
    assert(advise({ rule: false, judge: true, severe: true, tested: true }, step, 40)).toMatchObject({ mode: "person" });
    assert(advise({ ...loose, acts: true, tested: true }, step, 40)).toMatchObject({ mode: "approve" });
    assert(advise({ ...loose, tested: true }, step, 40)).toMatchObject({ mode: "alone" });
    assert(advise({ ...loose, tested: false }, step, 40)).toMatchObject({ mode: "sample" });
    assert(advise({ ...loose, tested: false }, step, 5)).toMatchObject({ mode: "approve", reason: "fewCases" });
    assert(advise({ ...loose, tested: false }, { ...step, checkMinutes: 8 }, 40)).toMatchObject({ mode: "approve", reason: "slowCheck" });
  });
  it("reach every mode", () => {
    const yesNo = [true, false];
    const modes = new Set(
      yesNo.flatMap((rule) => yesNo.flatMap((judge) => yesNo.flatMap((severe) => yesNo.flatMap((acts) => yesNo.map((tested) => {
        const advice = advise({ rule, judge, severe, acts, tested }, step, 40);
        return typeof advice === "string" ? null : advice.mode;
      }))))),
    );
    assert([...modes].sort()).toEqual([...STEP_MODES].sort());
  });
});
