import { describe, expect, it } from "vitest";
import { simulate } from "../engine";
import { WEEK_MINUTES, asToday, type Workflow } from "../model";
import { PRESET_IDS, presetWorkflow } from "../presets";
import { stageLayout } from "./layout";
import { WEEK_SECONDS, toMinute, toSeconds } from "./pace";
import { factsAt, peakOf, sceneAt, type Scene } from "./scene";

const MOMENTS = [0, 1, 37.5, 239, 240, 479.5, 480, 700, 1180, 1439.9, 1440, 1931, 2399, WEEK_MINUTES];

const lanes = PRESET_IDS.flatMap((id) => {
  const planned = presetWorkflow(id, "de");
  return [asToday(planned), planned].map((workflow, i) => [`${id} ${i ? "planned" : "today"}`, workflow] as const);
});

function stage(workflow: Workflow, compact = false) {
  const run = simulate(workflow, { weeks: 1, seed: 5 });
  const layout = stageLayout({
    width: compact ? 390 : 1440,
    steps: workflow.steps.length,
    peak: peakOf(run, workflow),
    compact,
    maxUnit: 40,
  });
  return { run, layout, at: (t: number) => sceneAt(run, workflow, layout, t) };
}

function idsIn(scene: Scene): number[] {
  return [
    ...scene.piles.flatMap((pile) => pile.sheets.map((sheet) => sheet.id)),
    ...[...scene.flying, ...scene.machines, ...scene.spots, ...scene.done, ...scene.atDoor].map((sheet) => sheet.id),
  ];
}

describe("the clock of the stage", () => {
  it("turns minutes into seconds and back", () => {
    for (const t of MOMENTS) expect(toMinute(toSeconds(t))).toBeCloseTo(t, 6);
    expect(WEEK_SECONDS).toBeGreaterThan(30);
    expect(WEEK_SECONDS).toBeLessThan(40);
  });
});

describe.each(lanes)("sceneAt: %s", (_, workflow) => {
  const { run, at } = stage(workflow);

  it("shows every case that has arrived exactly once", () => {
    for (const t of MOMENTS) {
      const ids = idsIn(at(t));
      expect(new Set(ids).size).toBe(ids.length);
      const shown = new Set(ids);
      for (const one of run.cases) if (one.arrives <= t) expect(shown.has(one.id)).toBe(true);
    }
  });

  it("counts like the engine", () => {
    for (const t of MOMENTS) {
      const { facts, piles } = at(t);
      expect(facts.finished + facts.open).toBe(facts.arrived);
      piles.forEach((pile, step) => {
        const waiting = run.cases.filter((one) =>
          one.segments.some((s) => s.kind === "wait" && s.step === step && s.from <= t && t < s.to),
        );
        expect(pile.waiting).toBe(waiting.length);
      });
    }
  });

  it("has come to rest on Friday at 17:00", () => {
    const { facts, piles, flying, machines, done } = at(WEEK_MINUTES);
    expect(flying).toHaveLength(0);
    expect(machines.length).toBeLessThanOrEqual(facts.open);
    expect(piles.map((pile) => pile.sheets.length)).toEqual(facts.piles);
    expect(done).toHaveLength(facts.finished);
    expect(done.filter((sheet) => sheet.look === "wrong")).toHaveLength(facts.wrong);
  });

  it("never lets a pile differ from the engine for long", () => {
    let gap = 0;
    let count = 0;
    for (let t = 0; t < WEEK_MINUTES; t += 13) {
      at(t).piles.forEach((pile) => {
        gap += Math.abs(pile.waiting - pile.sheets.length);
        count += 1;
      });
    }
    expect(gap / count).toBeLessThan(0.5);
  });
});

it("follows a new layout with the same run", () => {
  const workflow = presetWorkflow("reklamation", "de");
  const wide = stage(workflow);
  const narrow = stage(workflow, true);
  expect(idsIn(narrow.at(1180)).sort()).toEqual(idsIn(wide.at(1180)).sort());
  expect(factsAt(wide.run, workflow, 1180)).toEqual(narrow.at(1180).facts);
  for (const figure of narrow.at(1180).people) expect(figure.x).toBeLessThan(narrow.layout.width + narrow.layout.k * 2);
});
