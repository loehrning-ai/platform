import { describe, expect, it } from "vitest";
import { mergeSteps, parseWorkflowText, withSteps, workflowText, type ParsedLine } from "./parse";
import { PRESET_IDS, presetWorkflow } from "./presets";

const read = (text: string) => parseWorkflowText(text, { somebody: "Person A" });
const one = (text: string) => {
  const [step] = read(text).steps;
  return step && [step.name, step.who, step.minutes, step.notes.join(" ")];
};

describe("one line", () => {
  it.each([
    ["Anfrage lesen, Mehmet, 6 Min", ["Anfrage lesen", "Mehmet", 6, ""]],
    ["1. Anfrage lesen; Mehmet; 6 Minuten", ["Anfrage lesen", "Mehmet", 6, ""]],
    ["- Anfrage lesen\tMehmet\t6", ["Anfrage lesen", "Mehmet", 6, ""]],
    ["| Anfrage lesen | Mehmet | 6 Min |", ["Anfrage lesen", "Mehmet", 6, ""]],
    ["Schritt 2: Preis berechnen, Mehmet, 1,5 min", ["Preis berechnen", "Mehmet", 1.5, ""]],
    ["Preis berechnen,Mehmet,1.5", ["Preis berechnen", "Mehmet", 1.5, ""]],
    ["Preis berechnen, Mehmet, 1,5", ["Preis berechnen", "Mehmet", 1.5, ""]],
    ["Aufmaß prüfen, Tom, 1 Std", ["Aufmaß prüfen", "Tom", 60, ""]],
    ["Aufmaß prüfen, Tom, 1 Std 30 Min", ["Aufmaß prüfen", "Tom", 90, ""]],
    ["Aufmaß prüfen, Tom, eine halbe Stunde", ["Aufmaß prüfen", "Tom", 30, ""]],
    ["Aufmaß prüfen, Tom, ca. 5-10 Min.", ["Aufmaß prüfen", "Tom", 7.5, ""]],
    ["Aufmaß prüfen, 5 Min, Tom", ["Aufmaß prüfen", "Tom", 5, ""]],
    ["Anfrage lesen (Mehmet, 6 Min)", ["Anfrage lesen", "Mehmet", 6, ""]],
    ["Anfrage lesen - Mehmet - 6 Min", ["Anfrage lesen", "Mehmet", 6, ""]],
    ["Lesen, sortieren, ablegen, Ines, 5 Min", ["Lesen, sortieren, ablegen", "Ines", 5, ""]],
    ["3 Angebote vergleichen, Petra, 20 Min", ["3 Angebote vergleichen", "Petra", 20, ""]],
    ["Formular 27b ausfüllen, Petra", ["Formular 27b ausfüllen", "Petra", 10, "noMinutes"]],
    ["Frist von 14 Tagen prüfen, Petra, 5 Min", ["Frist von 14 Tagen prüfen", "Petra", 5, ""]],
    ["Anfrage lesen 6 Min", ["Anfrage lesen", "Person A", 6, "noPerson"]],
    ["Anfrage lesen", ["Anfrage lesen", "Person A", 10, "noMinutes noPerson"]],
    ["Anfrage lesen, ich, 5", ["Anfrage lesen", "ich", 5, "pronoun"]],
    ["Bauplan zeichnen, Tom, 3 Tage", ["Bauplan zeichnen", "Tom", 480, "minutesLowered"]],
    ["Stempeln, Tom, 5 Sek", ["Stempeln", "Tom", 0.5, "minutesRaised"]],
    ["Read the request, Mehmet, 1 hour", ["Read the request", "Mehmet", 60, ""]],
  ])("reads %j", (text, expected) => {
    expect(one(text)).toEqual(expected);
  });

  it("cuts a very long name and drops invisible characters", () => {
    const long = one(`${"x".repeat(90)}, Tom, 5`);
    expect(long?.[0]).toHaveLength(60);
    expect(long?.[3]).toBe("nameCut");
    expect(one("An\u202Efrage\u0000, T\u200Bom, 5")?.slice(0, 2)).toEqual(["An frage", "T om"]);
  });
});

describe("several lines", () => {
  it("skips empty lines, a heading and table rules, and stops after eight steps", () => {
    const text = ["```", "Schritt, Person, Minuten", "---", ...Array.from({ length: 10 }, (_, i) => `S${i}, Tom, 5`), ""].join("\n");
    const parsed = read(text);
    expect(parsed.steps).toHaveLength(8);
    expect(parsed.steps[0]).toMatchObject({ name: "S0", line: 3 });
    expect(parsed.ignored).toEqual([11, 12]);
  });
  it("takes the person of the line above and one spelling for each name", () => {
    expect(read("A, Tom, 5\nB, 5 Min\nC, tom, 5").steps.map((step) => step.who)).toEqual(["Tom", "Tom", "Tom"]);
  });
  it("reads back what it writes", () => {
    for (const id of PRESET_IDS) {
      const { steps } = presetWorkflow(id, "de");
      const back = read(workflowText(steps, "de")).steps;
      expect(back.map((s) => [s.name, s.who, s.minutes, s.notes])).toEqual(steps.map((s) => [s.name, s.who, s.minutes, []]));
    }
  });
});

describe("text and rows together", () => {
  const flow = presetWorkflow("angebot", "de");
  const lines = read(workflowText(flow.steps, "de")).steps;
  const at = (i: number) => lines[i] as ParsedLine;

  it("changes nothing when the text says the same", () => {
    expect(mergeSteps(lines, flow.steps)).toEqual(flow.steps);
  });
  it("keeps the mode of a line that is renamed, moved or gets a neighbour", () => {
    const renamed = mergeSteps([at(0), { ...at(1), name: "Teile suchen" }, at(2), at(3)], flow.steps);
    expect(renamed[1]).toMatchObject({ id: "angebot-2", mode: "approve", checkMinutes: 3 });
    expect(mergeSteps([at(3), at(0), at(1), at(2)], flow.steps).map((s) => s.mode)).toEqual(["approve", "alone", "approve", "rule"]);
    const added = mergeSteps([at(0), { ...at(0), name: "Neu" }, at(1), at(2), at(3)], flow.steps);
    expect(added.map((s) => s.mode)).toEqual(["alone", "person", "approve", "rule", "approve"]);
    expect(new Set(added.map((s) => s.id)).size).toBe(5);
  });
  it("takes nothing over from a workflow that is replaced by another", () => {
    const other = read("Rechnung lesen, Ines, 3\nKonto suchen, Ines, 4\nBuchen, Ines, 2").steps;
    const steps = mergeSteps(other, flow.steps);
    expect(steps.map((step) => [step.mode, step.goodWhen, step.checker])).toEqual(Array(3).fill(["person", "", "Ines"]));
  });
  it("brings a cut line back with its choices", () => {
    const cut = mergeSteps([at(0), at(1), at(2)], flow.steps);
    const pasted = mergeSteps([at(3), at(0), at(1), at(2)], cut, flow.steps);
    expect(pasted[0]).toMatchObject({ mode: "approve", checker: "Jana", checkMinutes: 6 });
  });
  it("lets the checker follow the person and keeps everybody's hours", () => {
    const steps = mergeSteps(lines.map((line) => ({ ...line, who: "Petra" })), flow.steps);
    expect(steps.map((step) => step.checker)).toEqual(["Petra", "Petra", "Petra", "Jana"]);
    const next = withSteps(flow, steps, [{ name: "Petra", hoursPerDay: 3 }]);
    expect(next.people).toEqual([{ name: "Jana", hoursPerDay: 1 }, { name: "Petra", hoursPerDay: 3 }]);
  });
});
