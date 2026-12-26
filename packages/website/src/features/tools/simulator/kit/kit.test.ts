import { describe, expect, it } from "vitest";
import { listZipEntries, readZipText } from "@/lib/zip/read";
import { zipStore } from "@/lib/zip/store";
import { compare } from "../engine";
import type { Step, Workflow } from "../model";
import { PRESET_IDS, presetWorkflow } from "../presets";
import { buildKit, kitFileName } from "./kit";
import { cleanRunFor, extraHoursAtStart, rateAfter, RUN_LENGTH } from "./sampling";
import { stepKind } from "./step-kind";
import { csvCell, skillName } from "./text";

const LOCALES = ["de", "en"] as const;
const OFFER = presetWorkflow("angebot", "de");

function kit(workflow: Workflow, locale: (typeof LOCALES)[number] = "de") {
  return buildKit(workflow, compare(workflow), locale);
}
function text(workflow: Workflow, path: string | RegExp, locale: (typeof LOCALES)[number] = "de"): string {
  const entry = kit(workflow, locale).find((one) => (typeof path === "string" ? one.path === path : path.test(one.path)));
  if (typeof entry?.data !== "string") throw new Error(`no text file ${String(path)}`);
  return entry.data;
}
const withSteps = (change: (step: Step, i: number) => Partial<Step>): Workflow => ({
  ...OFFER,
  steps: OFFER.steps.map((step, i) => ({ ...step, ...change(step, i) })),
});

const HOSTILE = [
  'Angebot: "Test" <b>',
  "🚲🔧",
  "Überprüfung größerer Aufträge für Kunden aus Österreich äöüß",
  "Claude Helfer",
  "clanthropicaude anthropic",
  "2026-12-01",
  "null",
  "con",
  "",
  "---\nname: x\n",
  "Angebot für $500 an `rm` ${HOME}",
];

describe("skill name and frontmatter", () => {
  it.each(HOSTILE)("stays valid for %j", (name) => {
    const workflow = { ...OFFER, name };
    for (const locale of LOCALES) {
      const skill = text(workflow, /SKILL\.md$/, locale);
      const lines = skill.split("\n");
      const id = /^name: (.*)$/.exec(lines[1] ?? "")?.[1] ?? "";
      expect(id).toMatch(/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/);
      expect(id.length).toBeLessThanOrEqual(64);
      expect(id).not.toMatch(/claude|anthropic|^(null|con)$/);
      const description = /^description: "([^"\\<>]*)"$/.exec(lines[2] ?? "")?.[1] ?? "";
      expect(description.length).toBeGreaterThan(40);
      expect(description.length).toBeLessThanOrEqual(200);
      expect([lines[0], lines[3]]).toEqual(["---", "---"]);
      expect(lines.length).toBeLessThan(500);
      expect(skill).not.toContain("$");

      const zip = kit(workflow, locale).find((one) => one.path.endsWith(".zip"));
      expect(zip?.path.endsWith(`/${id}.zip`)).toBe(true);
      expect(listZipEntries(zip?.data as Uint8Array).map((one) => one.path)).toEqual([`${id}/SKILL.md`]);
      expect(readZipText(zip?.data as Uint8Array, `${id}/SKILL.md`)).toBe(skill);
    }
  });

  it("reads like the workflow", () => {
    expect(skillName("Rechnung prüfen", "de")).toBe("rechnung-pruefen");
    expect(skillName("Claude Helfer", "de")).toBe("helfer");
    expect(skillName("🚲", "en")).toBe("workflow-preparation");
    expect(kitFileName(OFFER, "de")).toBe("ablauf-kit-angebot-schreiben.zip");
  });
});

describe("the files", () => {
  it("have safe, short, plain names in the order of use for every example", () => {
    for (const locale of LOCALES) {
      for (const id of PRESET_IDS) {
        const files = kit(presetWorkflow(id, locale), locale);
        expect(files).toHaveLength(9);
        for (const { path } of files) expect(path).toMatch(/^[0-7]-[A-Za-z-]+(\.(html|csv)|\/[A-Za-z-]+\.(md|zip))$/);
        expect(() => zipStore(files)).not.toThrow();
        const all = files.map(({ data }) => (typeof data === "string" ? data : "")).join("\n");
        expect(all).not.toMatch(/\[\[|undefined|NaN|\*\*(?=[^\n]*<)/);
        expect(all).not.toMatch(/[–—]/);
      }
    }
  });

  it("carry no markup, formula or code from the visitor", () => {
    const bad = '=HYPERLINK("http://x")<img src=x onerror=alert(1)>';
    const workflow: Workflow = {
      ...withSteps(() => ({ name: bad, who: bad, checker: bad, goodWhen: `</main><script>alert(1)</script>\n@SUM(A1)` })),
      name: bad,
      people: [{ name: bad, hoursPerDay: 4 }],
    };
    for (const { path, data } of kit(workflow)) {
      if (typeof data !== "string") continue;
      if (path.endsWith(".html")) expect(data).not.toMatch(/<img|<script|<\/main>(?!<\/body>)/);
      if (path.endsWith(".md")) expect(data).not.toMatch(/<(img|script|\/main)/);
      if (path.endsWith(".csv")) expect(data).not.toMatch(/(^\uFEFF?|;|\n)"?[=+\-@]/);
    }
  });

  it("leave out the skill and everything about AI when no step uses AI", () => {
    const files = kit(withSteps(() => ({ mode: "person" })));
    expect(files.map((one) => one.path)).toEqual(["0-Lies-mich.html", "1-Plan.html", "2-Freigaberegeln.html"]);
    expect(files[0]?.data).toContain("Warum kein Skill dabei ist");
  });

  it("say so when the plan cannot work or lets more errors through", () => {
    const pile = withSteps(() => ({ mode: "approve", checker: "Jana", checkMinutes: 20 }));
    expect(text(pile, "0-Lies-mich.html")).toContain("So geht der Plan nicht auf");
    expect(text(OFFER, "1-Plan.html")).toContain("mehr Fälle mit einem unbemerkten Fehler");
  });

  it("put stricter rules first when the workflow is about people", () => {
    expect(text({ ...OFFER, name: "Bewerbungen vorsortieren" }, "3-Recht.html")).toContain("Hochrisiko");
    expect(text(presetWorkflow("reklamation", "en"), "3-Law.html", "en")).not.toContain("high-risk system");
  });
});

describe("the tables", () => {
  it("open in German Excel: BOM, semicolons, CRLF and one width", () => {
    for (const path of ["5-Testfaelle.csv", "6-Pruefprotokoll.csv"]) {
      const csv = text(OFFER, path);
      expect(csv.startsWith("\uFEFF")).toBe(true);
      expect(csv.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
      const widths = csv.trim().split("\r\n").map((line) => line.split('";"').length);
      expect(new Set(widths).size).toBe(1);
    }
    expect(text(OFFER, "5-Testfaelle.csv").trim().split("\r\n")).toHaveLength(1 + 3 + 20);
  });

  it("defuse formulas and quotes", () => {
    expect(csvCell("=1+1")).toBe(`"'=1+1"`);
    expect(csvCell("\t@SUM(A1)")).toBe(`"'@SUM(A1)"`);
    expect(csvCell('5" Rohr; neu')).toBe('"5"" Rohr; neu"');
  });
});

describe("sampling", () => {
  it("knows how many clean cases an error rate needs", () => {
    expect([0.1, 0.05, 0.02].map(cleanRunFor)).toEqual([29, 59, 149]);
    expect(RUN_LENGTH).toBe(59);
    expect(rateAfter(59, 1)).toBeCloseTo(0.0495, 3);
    expect(rateAfter(59, 0.4)).toBeCloseTo(0.1238, 3);
    expect(rateAfter(59, 0)).toBe(1);
  });

  it("advises to keep checking every case when a run takes longer than three months", () => {
    expect(text({ ...OFFER, casesPerWeek: 3 }, "7-Stichproben.html")).toContain("<b>Prüfe weiter jeden Fall.</b>");
    expect(text(OFFER, "7-Stichproben.html")).toContain("etwa 2 Wochen");
  });

  it("counts the extra time for steps the plan checks less", () => {
    // Reading the request: 1.5 minutes to check plus 5% of errors, 40% noticed, 6 minutes each.
    expect(extraHoursAtStart(OFFER)).toBeCloseTo((45 * (1.5 + 0.05 * 0.4 * 6)) / 60, 6);
  });
});

it("recognises the sort of work of the example steps", () => {
  const kinds = (id: (typeof PRESET_IDS)[number], locale: (typeof LOCALES)[number]) =>
    presetWorkflow(id, locale).steps.map((step) => stepKind(step.name));
  for (const locale of LOCALES) {
    expect(kinds("angebot", locale)).toEqual(["read", "search", "calculate", "write"]);
    expect(kinds("posteingang", locale)).toEqual(["sort", "sort"]);
    expect(kinds("rechnung", locale)[0]).toBe("read");
    expect(kinds("rechnung", locale)[3]).toBe("book");
  }
});
