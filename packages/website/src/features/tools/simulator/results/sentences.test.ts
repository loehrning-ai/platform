import { describe, expect, it } from "vitest";
import type { Step, Workflow } from "../model";
import { asToday } from "../model";
import { presetWorkflow } from "../presets";
import { suggest } from "../suggest";
import { duration, pair } from "./format";
import { countPair, effectSentences, nothingGained, tellStory } from "./sentences";
import { comparisonOf, summaryOf } from "./summary";

const offers = presetWorkflow("angebot", "de");
const steps = (flow: Workflow, over: Partial<Step>): Workflow => ({ ...flow, steps: flow.steps.map((step) => ({ ...step, ...over })) });
const tell = (flow: Workflow, locale: "de" | "en" = "de") => {
  const { headline, sentences } = tellStory(flow, comparisonOf(flow), locale);
  return `${headline} ${sentences.join(" ")}`;
};

describe("the result in sentences", () => {
  it("saves time and takes longer, and names the reason", () => {
    expect(tell(offers)).toBe(
      "Mit diesem Plan braucht ihr 8 statt 28 Stunden in der Woche. Ein Angebot dauert aber etwa 7 statt 2 Arbeitsstunden, weil fast alles auf Jana wartet. Jana ist dabei zu 98 Prozent ausgelastet, in einer vollen Woche reicht die Zeit nicht. In etwa 8 von 45 Angeboten pro Woche bleibt ein Fehler, den niemand bemerkt. Heute sind es 5.",
    );
    expect(tell(presetWorkflow("angebot", "en"), "en")).toContain("But an offer takes about 7 working hours instead of 2, because almost everything waits for Jana.");
  });
  it("is faster with as many errors", () => {
    const text = tell(presetWorkflow("rechnung", "de"));
    expect(text).toContain("Eine Rechnung ist nach etwa 2 statt 4 Arbeitsstunden fertig.");
    expect(text).toContain("so oft wie heute");
  });
  it("gives no duration when somebody cannot keep up", () => {
    const text = tell({ ...offers, casesPerWeek: 60 });
    expect(text).toContain("Aber Jana kommt nicht hinterher.");
    expect(text).toContain("Der Stapel wächst jede Woche um etwa 14 Angebote.");
    expect(text).not.toContain("Arbeitsstunden");
  });
  it("tells relief from a pile that stays", () => {
    const relief = tell({ ...steps(offers, { checker: "Mehmet" }), casesPerWeek: 70 });
    expect(relief).toContain("Heute kommt Mehmet nicht hinterher");
    expect(relief).toContain("Mit dem Plan schafft ihr alles.");
    const stays = tell({ ...steps(offers, { checker: "Mehmet" }), casesPerWeek: 300 });
    expect(stays).toContain("Mehmet kommt heute nicht hinterher, und mit diesem Plan auch nicht.");
  });
  it("covers a plan without AI, without people and without errors", () => {
    expect(tell(asToday(offers))).toMatch(/^Noch macht ein Mensch jeden Schritt\. .*Gib unten einen Schritt an die KI/);
    const alone = tell(steps(offers, { mode: "alone" }));
    expect(alone).toMatch(/^Mit diesem Plan arbeitet kein Mensch mehr/);
    expect(alone).toContain("Weil niemand mehr hinsieht");
    const rules = tell(steps(offers, { mode: "rule" }));
    expect(rules).toContain("Ein Angebot ist sofort fertig. Fehler bleiben keine");
    expect(rules).not.toContain("Weil niemand mehr hinsieht");
  });
  it("says when a plan costs time and when AI brings nothing", () => {
    const inbox = presetWorkflow("posteingang", "de");
    const slow = steps(inbox, { checkMinutes: 3 });
    expect(tell(slow)).toMatch(/^Dieser Plan kostet mehr Zeit\./);
    expect(nothingGained(slow, comparisonOf(slow), "de")).toContain("länger als die Arbeit selbst");
    expect(nothingGained(inbox, comparisonOf(inbox), "de")).toContain("Hier bringt die KI so nichts.");
    expect(nothingGained(offers, comparisonOf(offers), "de")).toBeNull();
    expect(nothingGained(asToday(offers), comparisonOf(asToday(offers)), "de")).toBeNull();
  });
  it("counts by the year when cases are few and says case for an own workflow", () => {
    const text = tell({ ...offers, name: "Aufmaß", casesPerWeek: 2 });
    expect(text).toMatch(/In etwa \d+ Fällen im Jahr bleibt ein Fehler/);
    expect(text).toContain("Ein Fall ");
  });
  it("gives every suggestion an effect in numbers", () => {
    for (const one of suggest(offers, asToday(offers), {}, summaryOf)) {
      expect(effectSentences(offers, one, "de").join(" ")).toMatch(/\d/);
    }
  });
});

describe("numbers", () => {
  it("rounds times to what an owner would say", () => {
    expect(duration(427)).toEqual({ unit: "hours", value: 7, nearly: "about" });
    expect(duration(119)).toEqual({ unit: "hours", value: 2, nearly: "about" });
    expect(duration(43)).toEqual({ unit: "minutes", value: 45, nearly: "about" });
    expect(duration(890)).toEqual({ unit: "days", value: 2, nearly: "under" });
    expect(duration(1040)).toEqual({ unit: "days", value: 2, nearly: "over" });
    expect(duration(720)).toEqual({ unit: "days", value: 1.5, nearly: "about" });
  });
  it("shows a difference where there is one", () => {
    expect(pair(7.6, 27.8, "de")).toEqual(["8", "28"]);
    expect(pair(10.2, 10.8, "de")).toEqual(["10,2", "10,8"]);
    expect(countPair(12.2, 12.6, "en")).toEqual(["12.2", "12.6"]);
    expect(countPair(4.4, 5.3, "de")).toEqual(["4", "5"]);
  });
});
