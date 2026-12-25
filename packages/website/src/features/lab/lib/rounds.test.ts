import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { parseRound, resultsByApp } from "./round-format";
import { getRounds } from "./rounds";
import { germanDate, taskStatus } from "./status";
import { LAB_TASKS } from "./tasks";

const run = (over: Record<string, unknown> = {}) => ({
  app: "App A",
  model: "nicht angezeigt",
  run: 1,
  at: "2027-01-12T18:40",
  verdict: "richtig",
  reason: "",
  answer: "Der RE 7 um 17:26 Uhr.",
  ...over,
});

const round = (over: Record<string, unknown> = {}) => ({
  testedFrom: "2027-01-12",
  testedTo: "2027-01-14",
  rules: "1.0",
  summary: "Eine Zusammenfassung.",
  runs: [run()],
  ...over,
});

describe("parseRound", () => {
  it("accepts a complete round", () => {
    expect(parseRound(round(), "fahrplan/2027-01.json").runs).toHaveLength(1);
  });

  it.each([
    ["an empty round", round({ runs: [] }), /"runs" is empty/],
    ["a missing summary", round({ summary: " " }), /"summary" is missing/],
    [
      "an unknown verdict",
      round({ runs: [run({ verdict: "fast richtig" })] }),
      /run 1: "verdict" must be one of/,
    ],
    [
      "a wrong answer without a reason",
      round({ runs: [run(), run({ run: 2, verdict: "falsch" })] }),
      /run 2: "reason" is missing/,
    ],
    [
      "a run without its answer",
      round({ runs: [run({ answer: undefined })] }),
      /"answer" is missing/,
    ],
    ["no number for the run", round({ runs: [run({ run: "1" })] }), /"run"/],
  ])("refuses %s and names the file", (_name, value, message) => {
    expect(() => parseRound(value, "fahrplan/2027-01.json")).toThrow(message);
    expect(() => parseRound(value, "fahrplan/2027-01.json")).toThrow(
      /content\/lab\/fahrplan\/2027-01\.json/,
    );
  });
});

describe("resultsByApp", () => {
  it("counts per app and leaves out runs that could not happen", () => {
    const parsed = parseRound(
      round({
        runs: [
          run({ app: "App B", run: 2, verdict: "falsch", reason: "Falsch." }),
          run({ app: "App B", run: 1 }),
          run({ app: "App A", run: 1 }),
          run({
            app: "App A",
            run: 2,
            verdict: "nicht möglich",
            reason: "Limit erreicht.",
          }),
        ],
      }),
      "test",
    );
    expect(
      resultsByApp(parsed).map(({ app, right, counted, blocked, runs }) => [
        app,
        right,
        counted,
        blocked,
        runs.map((entry) => entry.run),
      ]),
    ).toEqual([
      ["App B", 1, 2, 0, [1, 2]],
      ["App A", 1, 1, 1, [1, 2]],
    ]);
  });
});

describe("getRounds", () => {
  let root: string;
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "lab-"));
  });
  afterEach(() => {
    rmSync(root, { recursive: true });
  });

  it("reads the newest round first and ignores other files", () => {
    mkdirSync(join(root, "fahrplan"));
    for (const [name, summary] of [
      ["2027-01", "alt"],
      ["2027-02", "neu"],
    ]) {
      writeFileSync(
        join(root, "fahrplan", `${name}.json`),
        JSON.stringify(round({ summary })),
      );
    }
    writeFileSync(join(root, "fahrplan", "notizen.json"), "{}");
    expect(getRounds("fahrplan", root).map((entry) => entry.summary)).toEqual([
      "neu",
      "alt",
    ]);
  });

  it("has no rounds for a task without a folder", () => {
    expect(getRounds("mail", root)).toEqual([]);
  });

  it("can read every round in the repository", () => {
    for (const task of LAB_TASKS) {
      expect(() => getRounds(task.slug)).not.toThrow();
    }
  });
});

describe("taskStatus", () => {
  it("only says a task was tested when a round exists", () => {
    const first = LAB_TASKS.find((task) => task.firstRound);
    const later = LAB_TASKS.find((task) => !task.firstRound);
    if (!first || !later) throw new Error("Both kinds of task are expected");
    expect(taskStatus(first, [])).toBe("Für meine erste Runde geplant");
    expect(taskStatus(later, [])).toBe("Noch nicht von mir getestet");
    expect(taskStatus(first, [parseRound(round(), "test")])).toBe(
      "Von mir getestet am 14. Januar 2027",
    );
  });

  it("writes the date of a run without shifting it by the time zone", () => {
    expect(germanDate("2027-01-12T23:59")).toBe("12. Januar 2027");
  });
});
