import { describe, expect, it } from "vitest";
import { simulate } from "./engine";
import { LIMITS, type Step, type Workflow } from "./model";
import { PRESET_IDS, presetWorkflow } from "./presets";
import { decodeWorkflow, encodeWorkflow, isWorkflowHash, readCatchRate } from "./share";

const withoutIds = (flow: Workflow | null) => flow && { ...flow, steps: flow.steps.map((step) => ({ ...step, id: "" })) };
const pack = (data: unknown) =>
  `#w=1.${Buffer.from(JSON.stringify(data)).toString("base64url")}`;
const step = ["Lesen", 0, 0, 6, 1, 0, 100, ""];
const good = ["Test", 40, [30, 400, 200], [["Tom", 2]], [step]];
const patch = (path: readonly number[], value: unknown): unknown => {
  const copy = structuredClone(good) as unknown[];
  let at = copy;
  for (const key of path.slice(0, -1)) at = at[key] as unknown[];
  at[path.at(-1) as number] = value;
  return copy;
};

describe("a link", () => {
  it("brings every example back", () => {
    for (const id of PRESET_IDS) {
      for (const locale of ["de", "en"] as const) {
        const flow = presetWorkflow(id, locale);
        expect(withoutIds(decodeWorkflow(`#${encodeWorkflow(flow)}`))).toEqual(withoutIds(flow));
      }
    }
  });
  it("brings the largest workflow back, umlauts and emoji included", () => {
    const flow = presetWorkflow("angebot", "de");
    const largest: Workflow = {
      ...flow,
      name: "Ü".repeat(LIMITS.nameLength),
      steps: Array.from({ length: 8 }, (_, i): Step => ({
        ...(flow.steps[1] as Step), id: `s${i + 1}`, name: `${i}${"ß".repeat(59)}`, goodWhen: "😀".repeat(120), minutes: 0.5 + i,
      })),
    };
    expect(decodeWorkflow(encodeWorkflow(largest))).toEqual(largest);
  });
  it("gives a workflow the engine can run", () => {
    const flow = decodeWorkflow(pack(good));
    expect(flow).not.toBeNull();
    expect(simulate(flow as Workflow, { weeks: 1, seed: 1 }).cases).toHaveLength(40);
  });
});

describe("a broken link", () => {
  it.each([
    "", "#", "#kontakt", "#w=1.", "#w=1.%%%", "#w=2.abcd", "#w=1.AAAA", `#w=1.${"A".repeat(20_000)}`,
    pack(null), pack({}), pack([]), pack([...good, 1]), pack("x"), pack([[[[[]]]]]),
  ])("gives null for %j", (hash) => {
    expect(decodeWorkflow(hash)).toBeNull();
  });
  it.each([
    ["no name", patch([0], "")],
    ["a name that is too long", patch([0], "x".repeat(61))],
    ["a name with a line break", patch([0], "a\nb")],
    ["a name with a direction override", patch([4, 0, 0], "a\u202Eb")],
    ["a name of another type", patch([0], 12)],
    ["no cases", patch([1], 0)],
    ["too many cases", patch([1], 401)],
    ["half a case", patch([1], 1.5)],
    ["a rate above one", patch([2, 1], 1001)],
    ["a negative rate", patch([2, 0], -1)],
    ["a missing rate", patch([2], [30, 400])],
    ["nobody", patch([3], [])],
    ["the same person twice", patch([3], [["Tom", 2], ["Tom", 3]])],
    ["a 25 hour day", patch([3, 0, 1], 25)],
    ["hours as text", patch([3, 0, 1], "2")],
    ["no steps", patch([4], [])],
    ["nine steps", patch([4], Array.from({ length: 9 }, () => step))],
    ["an unknown person", patch([4, 0, 1], 1)],
    ["a negative person", patch([4, 0, 2], -1)],
    ["no minutes", patch([4, 0, 3], 0)],
    ["too many minutes", patch([4, 0, 3], 481)],
    ["an unknown mode", patch([4, 0, 4], 5)],
    ["an array key as mode", patch([4, 0, 4], "length")],
    ["long free text", patch([4, 0, 7], "x".repeat(241))],
  ])("refuses %s", (_, data) => {
    expect(decodeWorkflow(pack(data))).toBeNull();
  });
  it("is told apart from any other fragment", () => {
    expect(isWorkflowHash("#w=1.kaputt")).toBe(true);
    expect(isWorkflowHash("#main")).toBe(false);
  });
});

describe("the share from the review test", () => {
  it.each([["55", 0.55], ["0", 0], ["100", 1], ["101", null], ["-5", null], ["5.5", null], ["abc", null], [null, null]])(
    "reads %j as %j",
    (value, expected) => expect(readCatchRate(value)).toBe(expected),
  );
});
