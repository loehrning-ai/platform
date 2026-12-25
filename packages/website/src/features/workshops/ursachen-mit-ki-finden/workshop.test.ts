import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { listZipEntries, readZipText } from "@/lib/zip/read";
import { workshopAgendaMinutes } from "../catalog/workshops";
import { ROOT_CAUSE_WORKSHOP } from "./workshop";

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
  "YOUR-DATA.md",
  "project-instructions.md",
  "known-causes.md",
  "SCHEDULING.md",
  "CONNECT.md",
  "METHODS.md",
  "CHANGELOG.md",
  "sources-2026-12-02.md",
  "data/",
  "notes/",
  "prompts/",
  "examples/",
  "answers/",
  "tools/",
];

/** The prompts of the kit: one short sentence or two each. */
const PROMPTS = ["look", "ask", "step1", "step2", "step3", "step4", "step5", "check-austria", "meetings", "withheld", "morning", "morning-11-04", "morning-11-11", "dig-in", "confirm-cause", "my-setup"];

/** Calls for the audience to take part: the presenter narrates, so no registry line asks for them. */
const CROWD_WORDS = /\bRaum\b|sagt laut|Sag sie|Ruft|Tippt|Handzeichen|Hand hoch|im Chat antwort|\bthe room\b|out loud|show of hands|shout|call out|in the chat, /i;

/** The removed script route: the morning briefing is Claude on a schedule. */
const SCRIPT_WORDS = /Morgen-Check|Morgencheck|morning check|\bcron\b|launchd|daily_digest|digest\.json|alarm\.sh|outbox|Python-Skript|python script/i;

/** The "## " sections of the project instructions as "title: first line". */
function sections(text: string): readonly string[] {
  const lines = text.split("\n");
  return lines.flatMap((line, index) => (line.startsWith("## ") ? [`${line.slice(3)}: ${(lines[index + 1] ?? "").replace(/^- /, "")}`] : []));
}

/**
 * The words of the removed paper sheets: Claude writes each prediction before it queries. `paper/` is the folder only
 * (a cited paper's URL may hold "/paper/").
 */
const PAPER_WORDS = /Papier|(?<![\w/])paper\/|Ursachenbogen|Quellenplan|Regelkarte|root cause sheet|source plan|rca-sheet|strata-plan|transfer-sheet|field-card|Stift|\bpen and paper\b/i;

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
    expect(de.lede).toMatch(/^Die Bestellungen aus Deutschland brechen ein, .* Shop-Update\./);
    expect(en.lede).toMatch(/^Orders from Germany are down, .* shop update\./);
    expect(de.lede).toMatch(/einmal die Geschäftsregeln .* Datenbank mit Lesezugriff.* Morgenbriefing gemeldet hätte\./);
    expect(en.lede).toMatch(/business rules once .* read-only database.* morning briefing would have caught\./);
    for (const workshop of both) {
      expect(workshop.slug).toBe(slug);
      expect(workshop.number).toBe("07");
      expect(workshop.eyebrow).toBe(`Workshop 07 · ${workshop.topic}`);
      expect(workshop.summary.length).toBeLessThanOrEqual(160);
      expect(workshop.description.length).toBeLessThanOrEqual(190);
      expect(workshop.summary).toMatch(/Claude/);
      expect(workshop.accessNote.split(/(?<=\.)\s+/).length).toBeLessThanOrEqual(2);
      expect(workshop.provenance.data).toBe("synthetic");
      expect(workshop.provenance.reviewedAt).toBe("2026-12-02");
      expect(workshop.provenance.note).toMatch(/Cloudflare/);
      expect(workshop.provenance.note).toMatch(/2\. Dezember 2026|2 December 2026/);
      expect(workshop.caseStudy.companyName).toBe("Sivec Outdoor d.o.o.");
      expect(workshop.caseStudy.isFictional).toBe(true);
      expect(workshop.caseStudy.decisionQuestion).toBe(workshop.question);
      expect(workshop.outcomes).toHaveLength(4);
      expect(workshop.notCovered).toHaveLength(4);
      expect(workshop.steps).toHaveLength(5);
      expect(workshop.needs.join(" ")).toContain("Claude");
      expect(workshop.needs.join(" ")).toMatch(/Python 3\.9/);
      expect(workshop.needs.join(" ")).toMatch(/2\.12\.2026|2 Dec 2026/);
      // The database route is Claude Desktop with Node.js; a scheduled briefing needs a paid plan, from Pro (facts read 2.12.2026).
      expect(workshop.needs.join(" ")).toMatch(/Claude Desktop.*Node\.js 22\.5/);
      expect(workshop.needs.join(" ")).toMatch(/ab Pro|from Pro/);
      // Nothing to write on: no pen, no paper.
      for (const need of workshop.needs) expect(need).not.toMatch(PAPER_WORDS);
      expect(workshop.notCovered.join(" ")).toMatch(/Rechts|legal/i);
    }
    expect(de.stageExplainer.facts).toEqual(["12 Tabellen", "4 Transkripte", "ca. 90 Min. allein"]);
    expect(en.stageExplainer.facts).toEqual(["12 tables", "4 transcripts", "about 90 min alone"]);
    for (const workshop of both) {
      expect(workshop.stageExplainer.body.split(/\s+/).length).toBeLessThanOrEqual(45);
      expect(workshop.stageExplainer.body).toMatch(/Claude/);
    }
    expect(de.caseStudy.metrics.map((metric) => metric.value)).toEqual(en.caseStudy.metrics.map((metric) => metric.value));
    expect(de.caseStudy.metrics.map((metric) => metric.value)).toEqual(["8", "12", "5", "5"]);
  });

  it("has the deck's 21 main blocks and one live block: 75 minutes on the main path in four acts, 90 in the room", () => {
    for (const workshop of both) {
      expect(workshop.agendaSource).toBe("deck");
      expect(workshop.agenda).toHaveLength(22);
      const main = workshop.agenda.filter((item) => (item.mode ?? "both") === "both");
      const live = workshop.agenda.filter((item) => item.mode === "live");
      expect(main).toHaveLength(21);
      expect(live).toHaveLength(1);
      expect(main.reduce((sum, item) => sum + item.minutes, 0)).toBe(75);
      expect(live.map((item) => item.minutes)).toEqual([15]);
      expect(workshopAgendaMinutes(workshop, "live")).toBe(90);
      expect(workshop.minutesLive).toBe(90);
      expect(workshop.minutesSelfStudy).toBe(90);
      // The presenter narrates: no block asks the audience to take part.
      for (const item of workshop.agenda) expect(item.activity, item.label).toBe("listen");
      // Four parts of 10, 19, 28 and 18 minutes (the case, then and now, the search, the morning briefing): every part boundary is an agenda boundary.
      const ends = main.map((_, i) => main.slice(0, i + 1).reduce((sum, item) => sum + item.minutes, 0));
      for (const boundary of [10, 29, 57, 75]) expect(ends, `act boundary at minute ${boundary}`).toContain(boundary);
      for (const item of workshop.agenda) expect(item.label, item.label).not.toMatch(PAPER_WORDS);
    }
    expect(de.agenda.map((item) => [item.minutes, item.mode, item.activity])).toEqual(en.agenda.map((item) => [item.minutes, item.mode, item.activity]));
    expect(en.agenda.map((item) => item.label).slice(9, 14)).toEqual(["Step 1: Describe the problem", "Step 2: Check the changes", "Step 3: List the suspects", "Step 4: Test the suspects", "Step 5: A prediction for Austria"]);
    expect(de.agenda.map((item) => item.label).slice(9, 14)).toEqual(["Schritt 1: Problem beschreiben", "Schritt 2: Änderungen prüfen", "Schritt 3: Verdächtige sammeln", "Schritt 4: Verdächtige testen", "Schritt 5: Vorhersage für Österreich"]);
    expect([7, 8, 16, 20].map((i) => de.agenda[i]?.label)).toEqual(["Briefing und Suche", "Projekt und Datenbank", "Was das Briefing gemeldet hätte", "Dein Briefing ab Montag"]);
    expect([7, 8, 16, 20].map((i) => en.agenda[i]?.label)).toEqual(["Briefing and search", "Project and database", "What the briefing would have reported", "Your briefing from Monday"]);
    // Act 2 opens with then and now: the data team first, then Claude with all sources.
    expect(en.agenda.map((item) => item.label).slice(2, 5)).toEqual(["Each system on its own", "Then: a data team", "Now: Claude with all sources"]);
    expect(de.agenda.map((item) => item.label).slice(2, 5)).toEqual(["Jedes System für sich", "Früher: ein Datenteam", "Heute: Claude mit allen Quellen"]);
  });

  it("lists the deck first and the kit second, in the page's language", () => {
    for (const locale of ["de", "en"] as const) {
      const workshop = ROOT_CAUSE_WORKSHOP[locale];
      expect(workshop.materials.map((material) => [material.role, material.phase, material.language])).toEqual([
        ["deck", "during", locale],
        ["kit", "after", locale],
      ]);
      expect(workshop.materials[0]?.primary).toBe(true);
      expect(workshop.materials[0]?.minutes).toBe(75);
      expect(workshop.materials[0]?.href).toBe(`/workshops/${slug}/${locale === "de" ? "slides.html" : "en/slides.html"}`);
      expect(workshop.materials[1]?.href).toBe(`/workshops/${slug}/${EDITION[locale].zip.split("/").pop()}`);
      expect(workshop.materials[1]?.href.endsWith(`/${workshop.kit?.fileName}`)).toBe(true);
      // The size is measured from the built zip, in MB of 1024 x 1024 bytes with one decimal (as the other kits over 1000 KB), never guessed.
      const size = statSync(EDITION[locale].zip).size;
      const mb = (size / (1024 * 1024)).toFixed(1);
      expect(workshop.materials[1]?.sizeLabel).toBe(locale === "de" ? `${mb.replace(".", ",")} MB` : `${mb} MB`);
    }
  });

  it("says what the learner takes home: then and now, the sources, the prediction, the transcripts and the morning briefing that names known causes", () => {
    const needles = {
      de: {
        summary: [/Datenbank/, /kurz\w* Fragen/, /Briefing/i],
        explainer: [/ranskript/, /Datenbank/, /Projektanweisungen/, /Morgenbriefing/, /Datenstand/],
        outcomes: [/Anomalie-Erkennung/, /als Ursache belegen/, /Verbinde Claude mit einer Datenbank/, /nur lesen/, /vor der Abfrage eine Vorhersage/, /ranskript/, /Projekt nach dem Morgenbriefing/, /Datenstand/, /Alarm/, /known-causes\.md/],
      },
      en: {
        summary: [/database/, /short questions/, /briefing/],
        explainer: [/transcript/, /database/, /project instructions/, /morning briefing/, /data status/],
        outcomes: [/anomaly detection/, /call a cause/, /Connect Claude to a database/, /may only read/, /prediction before it queries/, /transcript/, /morning briefing in the project/, /data status/, /alert/, /known-causes\.md/],
      },
    } as const;
    for (const locale of ["de", "en"] as const) {
      const workshop = ROOT_CAUSE_WORKSHOP[locale];
      for (const re of needles[locale].summary) expect(workshop.summary, `${locale} summary`).toMatch(re);
      for (const re of needles[locale].explainer) expect(workshop.stageExplainer.body, `${locale} explainer`).toMatch(re);
      const outcomes = workshop.outcomes.join("\n");
      for (const re of needles[locale].outcomes) expect(outcomes, `${locale} outcomes`).toMatch(re);
      expect(workshop.outcome, `${locale} outcome`).toMatch(locale === "de" ? /Morgenbriefing/ : /morning briefing/);
      // Every outcome opens on an observable verb, never on a state of mind, and stays short.
      for (const outcome of workshop.outcomes) expect(outcome.split(/\s+/).length, outcome).toBeLessThanOrEqual(25);
      expect(workshop.outcomes[3], `${locale} fourth outcome asks inside the project`).toMatch(locale === "de" ? /^Frag im Projekt/ : /^Ask for the morning briefing in the project/);
      for (const outcome of workshop.outcomes) expect(outcome, outcome).not.toMatch(PAPER_WORDS);
    }
    // The detail page stays lean: the explainer holds three facts (the rendered page is pinned in workshop-root-cause-pages.test.tsx).
    for (const workshop of both) expect(workshop.stageExplainer.facts).toHaveLength(3);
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
    expect(text).not.toMatch(CROWD_WORDS);
    expect(text).not.toMatch(SCRIPT_WORDS);
    expect(text).not.toMatch(/Modell je Kennzahl|model per metric/i);
    // The German skill keeps its name; the English edition names its own download.
    for (const match of text.matchAll(/(\S*)\s*ursachen-pruefen/g)) expect(match[1]).toBe("Skill");
    expect(strings(en).join("\n")).not.toContain("ursachen-pruefen");
    expect(strings(en).join("\n")).toContain("Root Cause Check");
    // The glossary: one plain word per concept. File names (tools/build_db.py, prompts/morning.md) stay as labels,
    // so path-like tokens are blanked before the retired words are looked for. Claude's offerings are a plan, never a Tarif.
    const prose = text.replace(/\S*[/_]\S*/g, " ");
    for (const retired of [
      /\bDigest\b|\bdigest\b/,
      /Datenlage|data health/i,
      /strata plan|Schichtenplan/i,
      /versiegel|Siegel|\bsealed\b/i,
      /Lösungsschlüssel|Antwortschlüssel/,
      /vier Angaben|four facts/i,
      /Ist-\/Ist-nicht|Ist, ist nicht|is\/is-not/i,
      /Acht Systeme|acht Dashboards|Eight systems, eight dashboards/i,
      /Kurier-Tabelle|courier table/i,
      /Tarif/,
      /erster tiefer Tag|tiefen Tag|first low day|\blow day\b/i,
      /Änderungsprotokoll|Werkzeuge|Standardbibliothek|standard library/,
      // The sheets are gone.
      /Ursachenbogen|Quellenplan|Regelkarte|\bBogen\b|Papier|root cause sheet|source plan|\bsheets?\b|Festhalten/i,
    ]) {
      expect(prose, String(retired)).not.toMatch(retired);
    }
    // The whole registry, file names included, names no paper word and no paper/ file.
    expect(text).not.toMatch(PAPER_WORDS);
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

  it("holds the kit's top-level entries, the 13 data files, the prompts, the example briefings and no binary", () => {
    const top = new Set(
      built.relative.map((name) => (name.includes("/") ? `${name.split("/")[0]}/` : name)),
    );
    expect([...top].sort()).toEqual([...KIT_TOP].sort());
    expect(kit.contents.map((item) => item.name)).toEqual(KIT_TOP);
    expect(built.names.every((name) => name.startsWith(built.edition.root))).toBe(true);
    const data = built.relative.filter((name) => name.startsWith("data/"));
    expect(data).toHaveLength(13);
    expect(data.filter((name) => name.endsWith(".csv"))).toHaveLength(12);
    const prompts = built.relative.filter((name) => name.startsWith("prompts/") && !name.endsWith("-dictionary.md"));
    expect(prompts.sort()).toEqual(PROMPTS.map((name) => `prompts/${name}.md`).sort());
    // A prompt is what a person would type: short, and without a table or column name.
    for (const name of prompts) {
      const text = built.text(name).trim();
      expect(words(text), name).toBeLessThanOrEqual(20);
      expect(text.replace(/[\w-]+\.md/g, ""), name).not.toMatch(/[a-z]+_[a-z_]+/);
    }
    expect(built.relative.filter((name) => name.startsWith("examples/"))).toHaveLength(3);
    expect(built.relative.filter((name) => name.startsWith("tools/")).sort()).toEqual(["tools/build_db.py", "tools/dbhub.toml"]);
    for (const name of built.relative) expect(name, "text files only").not.toMatch(/\.(db|sqlite3?|zip|png|jpe?g|gif|webp|pdf|xlsx|pyc)$/i);
  });

  it("lists the transcripts, the known causes, the database route and the example briefings", () => {
    const notes = built.relative.filter((name) => name.startsWith("notes/"));
    expect(notes).toEqual(built.expected["notes.files"]);
    expect(notes).toHaveLength(built.expected["notes.meetings"] as number);
    // The explainer's second fact is the transcript count of this zip.
    expect(workshop.stageExplainer.facts?.[1]).toBe(`${notes.length} ${locale === "de" ? "Transkripte" : "transcripts"}`);
    expect(kit.setup?.join("\n")).toContain(`${notes.length} ${locale === "de" ? "Transkripte" : "transcripts"}`);
    // Every file a description names is in the zip.
    for (const item of kit.contents) {
      for (const match of item.description.matchAll(/[\w-]+\.(?:md|txt|py|toml)\b/g)) {
        expect(built.relative.some((name) => name.endsWith(`/${match[0]}`) || name === match[0]), `${item.name}: ${match[0]}`).toBe(true);
      }
    }
    // known-causes.md ships empty and says that an entry goes in only after a person confirmed the cause.
    const known = built.text("known-causes.md");
    expect(known).toMatch(locale === "de" ? /^# Bekannte Ursachen\n/ : /^# Known causes\n/);
    expect(known).toMatch(locale === "de" ? /Ein Eintrag kommt erst hinein, wenn ein Mensch die Ursache bestätigt hat/ : /An entry goes in only after a person has confirmed the cause/);
    expect(known.trimEnd().split(locale === "de" ? "\n## Einträge\n" : "\n## Entries\n")[1]?.trim()).toMatch(locale === "de" ? /^Noch keine\./ : /^None yet\./);
    // The setup prompt for your own data asks one thing at a time.
    expect(built.text("prompts/my-setup.md")).toMatch(locale === "de" ? /eins nach dem anderen/ : /one thing at a time/);
    for (const name of built.relative.filter((file) => file.startsWith("examples/"))) {
      expect(built.text(name), name).toMatch(locale === "de" ? /^Beispiel: / : /^Example: /);
    }
  });

  it("counts what the page counts: 12 tables, 5 steps, 5 sections for the project", () => {
    expect(built.expected["kit.table_count"]).toBe(12);
    const parts = sections(built.text("project-instructions.md"));
    expect(kit.stats.map((stat) => stat.value)).toEqual(["12", "5", String(parts.length)]);
    expect(kit.steps).toHaveLength(5);
    expect(kit.stepsHeading).toBe(locale === "de" ? "Fünf Schritte und die Besprechungen" : "Five steps and the meetings");
  });

  it("states each section of the project instructions with its first line, word for word", () => {
    expect(kit.rules).toEqual(sections(built.text("project-instructions.md")));
    expect(kit.rules).toHaveLength(5);
    expect(kit.rulesShort).toHaveLength(5);
    kit.rulesShort?.forEach((line, index) => expect(line.split(":")[0]).toBe(kit.rules[index]?.split(":")[0]));
  });

  it("prints the dates of the kit's plan exactly as expected.json holds them", () => {
    const date = built.edition.date;
    expect(kit.steps[0]?.line?.result).toBe(date(isoOf(built.expected, "problem.first_low_day")));
    expect(kit.steps[1]?.line?.result).toBe(date(isoOf(built.expected, "log.first_after")));
    expect(kit.steps[4]?.line?.result).toBe(date(isoOf(built.expected, "prediction.at_first_low_day")));
    expect(isoOf(built.expected, "prediction.at_valid_from")).toBe(isoOf(built.expected, "prediction.at_first_low_day"));
    // The example briefing of the first alert is in the zip, under the day the answer key names.
    expect(built.relative).toContain(`examples/briefing-${isoOf(built.expected, "digest.de_first_flag_asof")}.md`);
    expect(isoOf(built.expected, "problem.first_low_day") < isoOf(built.expected, "prediction.at_first_low_day")).toBe(true);
  });

  it("gives the page the start file's setup: three steps, same order, every file it names is in the zip", () => {
    const start = built.text("START-HERE.md");
    const parts = start.split(/^## /m).filter((part) => /^\d\. /.test(part));
    expect(parts).toHaveLength(3);
    expect(kit.setup).toHaveLength(3);
    expect(kit.contents.find((item) => item.name === "START-HERE.md")?.description).toMatch(locale === "de" ? /^Drei Schritte/ : /^Three steps/);
    const joined = (kit.setup ?? []).join("\n");
    // Order: the database, the project with its instructions and known causes, the skill, the check, the five steps, the transcripts.
    const skill = locale === "de" ? "Skill ursachen-pruefen" : "Root Cause Check";
    const order = ["tools/build_db.py", "project-instructions.md", "known-causes.md", skill, "METHODS.md", "prompts/look.md", "prompts/step1.md", "prompts/step5.md", "prompts/check-austria.md", "prompts/meetings.md", "notes/"];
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
    // Each page step opens with the title of its START-HERE step and names files that step names.
    (kit.setup ?? []).forEach((line, index) => {
      const part = parts[index] ?? "";
      expect(part.slice(3).split("\n")[0]?.startsWith(line.split(":")[0] ?? "?"), line).toBe(true);
      for (const match of line.matchAll(/\bprompts\/[\w.-]+\.md\b|\bproject-instructions\.md\b|\btools\/build_db\.py\b/g)) expect(part, match[0]).toContain(match[0]);
    });
    // The configuration block starts the pinned DBHub with the kit's read-only file; the other routes are in CONNECT.md.
    const server = JSON.parse(/```json\n([\s\S]*?)```/.exec(start)?.[1] ?? "{}").mcpServers.sivec;
    expect(server.args).toContain("--config");
    expect(server.args.at(-1)).toMatch(new RegExp(`/${built.edition.root}tools/dbhub\\.toml$`));
    expect(start).toContain("`CONNECT.md`");
    expect(built.text("CONNECT.md")).toContain("readonly = true");
    expect(built.text("tools/dbhub.toml")).toContain("readonly = true");
    // The take-home page is named on the page and in START-HERE.
    expect(start).toContain("`YOUR-DATA.md`");
    expect(kit.contents.find((item) => item.name === "YOUR-DATA.md")?.description).toMatch(locale === "de" ? /fünf Schritte/ : /five steps/);
  });

  it("matches the kit's own five steps: every step prompt exists and the first line of the kit names the step", () => {
    for (const [index, step] of kit.steps.entries()) {
      expect(step.tag).toBe(locale === "de" ? `Schritt ${index + 1}` : `Step ${index + 1}`);
      expect(built.text(`prompts/step${index + 1}.md`).trim()).toMatch(/\?$/);
      expect(step.input).toContain(`prompts/step${index + 1}.md`);
    }
  });
});

describe.each(["de", "en"] as const)("Workshop 07 built %s zip, no paper", (locale) => {
  it("has no paper/ member and no paper word in any text file, and the kit block names none", () => {
    const built = loadKit(locale);
    expect(built.relative.some((name) => name.startsWith("paper/"))).toBe(false);
    for (const name of built.relative) {
      expect(name).not.toMatch(PAPER_WORDS);
      expect(built.text(name), name).not.toMatch(PAPER_WORDS);
    }
    expect(strings(ROOT_CAUSE_WORKSHOP[locale].kit).join("\n")).not.toMatch(PAPER_WORDS);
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
