import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { listZipEntries, readZipText } from "./zip/read";
import { workshopAgendaMinutes } from "./workshops";
import { ROOT_CAUSE_WORKSHOP } from "./workshops-root-cause";

/**
 * Workshop 07 (Root Cause Analysis with AI): the registry entry in both languages, held equal to the built kit zips
 * (the zips are the source of truth: prompts, rules, files and every date are read from them, never from the kit's
 * source folders). The deck's labels and minutes are held by workshops-root-cause-deck.test.ts once the deck is built.
 */

const slug = "ursachen-mit-ki-finden";
const root = resolve(process.cwd(), "public", "workshops", slug);
const de = ROOT_CAUSE_WORKSHOP.de;
const en = ROOT_CAUSE_WORKSHOP.en;
const both = [de, en] as const;

/** Per locale: the zip, its root folder, and the dates as the page prints them. */
const EDITION = {
  de: { zip: resolve(root, "sivec-rca-kit-de.zip"), root: "sivec-rca-kit-de/", date: (iso: string) => `${Number(iso.slice(8))}.${Number(iso.slice(5, 7))}.${iso.slice(0, 4)}` },
  en: {
    zip: resolve(root, "sivec-rca-kit.zip"),
    root: "sivec-rca-kit/",
    date: (iso: string) =>
      `${Number(iso.slice(8))} ${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`,
  },
} as const;

/** The top-level entries of a kit, in the order the page lists them. */
const KIT_TOP = [
  "START-HERE.md",
  "project-instructions.md",
  "CHANGELOG.md",
  "METHODS.md",
  "SCHEDULING.md",
  "sources-2026-11-29.md",
  "data/",
  "prompts/",
  "paper/",
  "answers/",
  "tools/",
  "samples/",
  "outbox/",
];

function loadKit(locale: "de" | "en") {
  const edition = EDITION[locale];
  const bytes = new Uint8Array(readFileSync(edition.zip));
  const names = listZipEntries(bytes)
    .map((entry) => entry.path)
    .filter((name) => !name.endsWith("/"));
  const text = (path: string): string => {
    const found = readZipText(bytes, `${edition.root}${path}`);
    expect(found, `${locale}: ${path} is in the zip`).not.toBeNull();
    return found as string;
  };
  const relative = names.map((name) => name.slice(edition.root.length));
  const expected = JSON.parse(text("answers/expected.json")) as Record<string, unknown>;
  return { edition, names, relative, text, expected };
}

/** The first ISO date inside an expected.json value ("2026-11-03 deploy" holds one). */
function isoOf(expected: Record<string, unknown>, key: string): string {
  const value = expected[key];
  expect(value, `expected.json has ${key}`).toBeDefined();
  const match = String(value).match(/\d{4}-\d{2}-\d{2}/);
  expect(match, `${key} holds a date`).not.toBeNull();
  return (match as RegExpMatchArray)[0];
}

/** Every string of the workshop data, for the copy checks. */
function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) for (const inner of value) strings(inner, out);
  else if (value && typeof value === "object") for (const inner of Object.values(value)) strings(inner, out);
  return out;
}

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

describe("Workshop 07 registry copy (root cause analysis with AI)", () => {
  it("carries the title, teaser and the one question that never changes", () => {
    expect(en.title).toBe("Root cause analysis with AI");
    expect(de.title).toBe("Ursachen mit KI finden");
    expect(en.question).toBe("What made German orders fall, and how would you have seen it after two days?");
    expect(de.question).toBe("Was hat die deutschen Bestellungen sinken lassen, und woran hättest du es nach zwei Tagen gemerkt?");
    expect(de.lede).toMatch(/^Drei Wochen lang fehlen Bestellungen aus Deutschland/);
    expect(en.lede).toMatch(/^For three weeks orders from Germany have been missing/);
    for (const workshop of both) {
      expect(workshop.slug).toBe(slug);
      expect(workshop.number).toBe("07");
      expect(workshop.eyebrow).toBe(`Workshop 07 · ${workshop.topic}`);
      expect(workshop.summary.length).toBeLessThanOrEqual(160);
      expect(workshop.description.length).toBeLessThanOrEqual(190);
      expect(workshop.summary).toMatch(/Claude/);
      expect(workshop.accessNote.split(/(?<=\.)\s+/).length).toBeLessThanOrEqual(2);
      expect(workshop.provenance.data).toBe("synthetic");
      expect(workshop.provenance.reviewedAt).toBe("2026-11-29");
      expect(workshop.provenance.note).toMatch(/Cloudflare/);
      expect(workshop.provenance.note).toMatch(/29\. November 2026|29 November 2026/);
      expect(workshop.caseStudy.companyName).toBe("Sivec Outdoor d.o.o.");
      expect(workshop.caseStudy.isFictional).toBe(true);
      expect(workshop.caseStudy.decisionQuestion).toBe(workshop.question);
      expect(workshop.outcomes).toHaveLength(4);
      expect(workshop.notCovered).toHaveLength(4);
      expect(workshop.steps).toHaveLength(5);
      expect(workshop.needs.join(" ")).toContain("Claude");
      expect(workshop.needs.join(" ")).toMatch(/Python 3\.9/);
      expect(workshop.needs.join(" ")).toMatch(/29\.11\.2026|29 Nov 2026/);
      expect(workshop.notCovered.join(" ")).toMatch(/Rechts|legal/i);
    }
    expect(de.stageExplainer.facts).toEqual(["12 Tabellen", "5 Schritte", "ca. 90 Min. allein"]);
    expect(en.stageExplainer.facts).toEqual(["12 tables", "5 steps", "about 90 min alone"]);
    for (const workshop of both) {
      expect(workshop.stageExplainer.body.split(/\s+/).length).toBeLessThanOrEqual(45);
      expect(workshop.stageExplainer.body).toMatch(/Claude/);
    }
    expect(de.caseStudy.metrics.map((metric) => metric.value)).toEqual(en.caseStudy.metrics.map((metric) => metric.value));
    expect(de.caseStudy.metrics.map((metric) => metric.value)).toEqual(["8", "12", "5", "5"]);
  });

  it("has the deck's 15 main blocks and two live blocks: 60 minutes on the main path, 90 in the room", () => {
    for (const workshop of both) {
      expect(workshop.agendaSource).toBe("deck");
      expect(workshop.agenda).toHaveLength(17);
      const main = workshop.agenda.filter((item) => (item.mode ?? "both") === "both");
      const live = workshop.agenda.filter((item) => item.mode === "live");
      expect(main).toHaveLength(15);
      expect(live).toHaveLength(2);
      expect(main.reduce((sum, item) => sum + item.minutes, 0)).toBe(60);
      expect(live.map((item) => item.minutes)).toEqual([10, 20]);
      expect(workshopAgendaMinutes(workshop, "live")).toBe(90);
      expect(workshop.minutesLive).toBe(90);
      expect(workshop.minutesSelfStudy).toBe(90);
      // No block is a vote, a poll or a clock: the room writes, does or listens.
      for (const item of workshop.agenda) expect(["listen", "write", "do"]).toContain(item.activity);
      // On the main path the room never listens for more than 12 minutes in a row (the 20-minute live
      // block is the room's own questions, not a talk).
      let run = 0;
      let longest = 0;
      for (const item of main) {
        run = item.activity === "listen" ? run + item.minutes : 0;
        longest = Math.max(longest, run);
      }
      expect(longest).toBeLessThanOrEqual(12);
    }
    expect(de.agenda.map((item) => [item.minutes, item.mode, item.activity])).toEqual(en.agenda.map((item) => [item.minutes, item.mode, item.activity]));
    expect(en.agenda.map((item) => item.label).slice(7, 12)).toEqual(["Step 1: Frame", "Step 2: Timeline", "Step 3: Suspects", "Step 4: Test", "Step 5: Prediction"]);
  });

  it("lists the deck first and the kit second, in the page's language", () => {
    for (const locale of ["de", "en"] as const) {
      const workshop = ROOT_CAUSE_WORKSHOP[locale];
      expect(workshop.materials.map((material) => [material.role, material.phase, material.language])).toEqual([
        ["deck", "during", locale],
        ["kit", "after", locale],
      ]);
      expect(workshop.materials[0]?.primary).toBe(true);
      expect(workshop.materials[0]?.minutes).toBe(60);
      expect(workshop.materials[0]?.href).toBe(`/workshops/${slug}/${locale === "de" ? "slides.html" : "en/slides.html"}`);
      expect(workshop.materials[1]?.href).toBe(`/workshops/${slug}/${EDITION[locale].zip.split("/").pop()}`);
      expect(workshop.materials[1]?.href.endsWith(`/${workshop.kit?.fileName}`)).toBe(true);
      // The size is measured from the built zip, in MB of 1024 x 1024 bytes with one decimal (as the other kits over 1000 KB), never guessed.
      const size = statSync(EDITION[locale].zip).size;
      const mb = (size / (1024 * 1024)).toFixed(1);
      expect(workshop.materials[1]?.sizeLabel).toBe(locale === "de" ? `${mb.replace(".", ",")} MB` : `${mb} MB`);
    }
  });

  it("keeps the copy plain: no urgency, no vote, no score, no stamp, no dash, no advice", () => {
    const text = strings(both).join("\n");
    for (const banned of [
      /\bFreitag\b|\bFriday\b/i,
      /\bscore\b|\bPunkte\b/i,
      /\bStempel\b|\bstamp\b/i,
      /\bcompliant\b|\bkonform\b/i,
      /[–—]/,
      /\bcountdown\b|\bdringend\b|\burgent\b|\bDeadline\b/i,
      /Überraschung|\bsurprise\b/i,
      /Abstimmung|\bvote\b|\bpoll\b|Handzeichen|show of hands/i,
    ]) {
      expect(text, String(banned)).not.toMatch(banned);
    }
    for (const workshop of both) expect(workshop.kit?.fictionalNote).toMatch(/Rechts- und keine Logistikberatung|No legal and no logistics advice/);
    const denied = (process.env.PUBLIC_NAME_DENYLIST ?? "").split(",").map((word) => word.trim()).filter(Boolean);
    for (const word of denied) expect(text.toLowerCase()).not.toContain(word.toLowerCase());
  });

  it("keeps every kit line short", () => {
    for (const workshop of both) {
      const kit = workshop.kit!;
      for (const step of kit.steps) {
        for (const line of [step.input, step.action, step.output]) expect(words(line), line).toBeLessThanOrEqual(16);
        expect(words(step.note ?? ""), step.note).toBeLessThanOrEqual(16);
      }
      for (const item of kit.contents) expect(words(item.description), item.description).toBeLessThanOrEqual(8);
      for (const line of kit.rulesShort ?? []) expect(words(line), line).toBeLessThanOrEqual(14);
      expect(words(kit.fictionalNote)).toBeLessThanOrEqual(25);
      expect(words(kit.lead)).toBeLessThanOrEqual(30);
    }
  });
});

describe.each(["de", "en"] as const)("Workshop 07 kit block against the built %s zip", (locale) => {
  const workshop = ROOT_CAUSE_WORKSHOP[locale];
  const kit = workshop.kit!;
  let built: ReturnType<typeof loadKit>;
  // Loaded when the suite runs, so a missing zip fails these tests and leaves the registry tests above readable.
  beforeAll(() => {
    built = loadKit(locale);
  });

  it("holds the kit's top-level entries, the 13 data files, the five step prompts and no binary", () => {
    const top = new Set(
      built.relative.map((name) => (name.includes("/") ? `${name.split("/")[0]}/` : name)),
    );
    expect([...top].sort()).toEqual([...KIT_TOP].sort());
    expect(kit.contents.map((item) => item.name)).toEqual(KIT_TOP);
    expect(built.names.every((name) => name.startsWith(built.edition.root))).toBe(true);
    const data = built.relative.filter((name) => name.startsWith("data/"));
    expect(data).toHaveLength(13);
    expect(data.filter((name) => name.endsWith(".csv"))).toHaveLength(12);
    for (const name of ["setup", "step1", "step2", "step3", "step4", "step5", "withheld", "connector"]) {
      expect(built.relative, name).toContain(`prompts/${name}.md`);
    }
    for (const name of ["rca-sheet.md", "transfer-sheet.md", "field-card.md"]) expect(built.relative).toContain(`paper/${name}`);
    for (const name of built.relative) expect(name, "text files only").not.toMatch(/\.(db|sqlite3?|zip|png|jpe?g|gif|webp|pdf|xlsx|pyc)$/i);
  });

  it("counts what the page counts: 12 tables, 5 steps, 3 rules", () => {
    expect(built.expected["kit.table_count"]).toBe(12);
    const rules = built
      .text("project-instructions.md")
      .split("\n")
      .filter((line) => /^\d+\. /.test(line));
    expect(kit.stats.map((stat) => stat.value)).toEqual(["12", "5", String(rules.length)]);
    expect(kit.steps).toHaveLength(5);
    expect(kit.stepsHeading).toBe(locale === "de" ? "Fünf Schritte, ein Beweis" : "Five steps, one proof");
  });

  it("states the three rules word for word from the project instructions of the edition", () => {
    const lines = built
      .text("project-instructions.md")
      .split("\n")
      .filter((line) => /^\d+\. /.test(line))
      .map((line) => line.replace(/^\d+\. /, ""));
    expect(kit.rules).toEqual(lines);
    expect(kit.rules).toHaveLength(3);
    expect(kit.rulesShort).toHaveLength(3);
  });

  it("prints the dates of the kit's plan exactly as expected.json holds them", () => {
    const date = built.edition.date;
    expect(kit.steps[0]?.line?.result).toBe(date(isoOf(built.expected, "problem.first_low_day")));
    expect(kit.steps[1]?.line?.result).toBe(date(isoOf(built.expected, "log.first_after")));
    expect(kit.steps[4]?.line?.result).toBe(date(isoOf(built.expected, "prediction.at_first_low_day")));
    expect(isoOf(built.expected, "prediction.at_valid_from")).toBe(isoOf(built.expected, "prediction.at_first_low_day"));
    expect(kit.setup?.join("\n")).toContain(`--as-of ${isoOf(built.expected, "digest.de_first_flag_asof")}`);
    // The line printed for step 5 is the day the prediction names, and no earlier day is the first low day.
    expect(isoOf(built.expected, "problem.first_low_day") < isoOf(built.expected, "prediction.at_first_low_day")).toBe(true);
  });

  it("gives the page the start file's setup: five lines, same order, every file it names is in the zip", () => {
    const start = built.text("START-HERE.md");
    const numbered = start.split("\n").filter((line) => /^\d+\. /.test(line));
    expect(numbered).toHaveLength(5);
    expect(kit.setup).toHaveLength(5);
    const joined = (kit.setup ?? []).join("\n");
    // Order: instructions, data and setup, the five steps and the sheet, the key, the tools and the schedule.
    const order = ["project-instructions.md", "data/", "prompts/setup.md", "prompts/step1.md", "prompts/step5.md", "paper/rca-sheet.md", "answers/expected.json", "tools/build_db.py", "tools/daily_digest.py", "SCHEDULING.md"];
    let at = -1;
    for (const name of order) {
      const next = joined.indexOf(name, at + 1);
      expect(next, name).toBeGreaterThan(at);
      at = next;
    }
    for (const match of joined.matchAll(/\b(?:[\w-]+\/)+[\w.-]+\.(?:md|csv|py|json)\b|\b[\w-]+\.md\b/g)) {
      expect(built.relative, match[0]).toContain(match[0]);
    }
    for (const step of kit.steps) {
      for (const match of step.input.matchAll(/\b(?:[\w-]+\/)+[\w.-]+\.(?:md|csv|py|json)\b/g)) expect(built.relative, match[0]).toContain(match[0]);
    }
  });

  it("matches the kit's own five steps: every step prompt exists and the first line of the kit names the step", () => {
    for (const [index, step] of kit.steps.entries()) {
      expect(step.tag).toBe(locale === "de" ? `Schritt ${index + 1}` : `Step ${index + 1}`);
      expect(built.text(`prompts/step${index + 1}.md`).trim().length).toBeGreaterThan(40);
      expect(step.input).toContain(`prompts/step${index + 1}.md`);
    }
  });
});

describe("Workshop 07 kit block, German against English", () => {
  it("has the same structure, files and figures in both pages", () => {
    const [a, b] = [de.kit!, en.kit!];
    expect(a.fileName).toBe("sivec-rca-kit-de.zip");
    expect(b.fileName).toBe("sivec-rca-kit.zip");
    expect(a.steps).toHaveLength(b.steps.length);
    expect(a.rules).toHaveLength(b.rules.length);
    expect(a.setup).toHaveLength(b.setup?.length ?? -1);
    expect(a.stats.map((stat) => stat.value)).toEqual(b.stats.map((stat) => stat.value));
    expect(a.contents.map((item) => item.name)).toEqual(b.contents.map((item) => item.name));
    a.steps.forEach((step, index) => {
      expect(Boolean(step.line), step.tag).toBe(Boolean(b.steps[index]?.line));
      expect(step.input.match(/[\w-]+\/[\w.-]+|[\w-]+\.md/g)).toEqual(b.steps[index]?.input.match(/[\w-]+\/[\w.-]+|[\w-]+\.md/g));
    });
  });
});
