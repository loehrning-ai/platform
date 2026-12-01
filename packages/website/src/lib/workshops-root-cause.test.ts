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

/** The top-level entries of a kit, in the order the page lists them. Round 6 has no paper/ folder. */
const KIT_TOP = [
  "START-HERE.md",
  "YOUR-DATA.md",
  "project-instructions.md",
  "known-causes.md",
  "CHANGELOG.md",
  "METHODS.md",
  "SCHEDULING.md",
  "CONNECT.md",
  "sources-2026-11-30.md",
  "data/",
  "notes/",
  "prompts/",
  "answers/",
  "tools/",
  "samples/",
  "outbox/",
];

/**
 * The words of the paper sheets round 6 removed: the room takes part by voice, by a show of hands or in the chat, and
 * Claude writes each prediction before it queries. `paper/` is the folder only (a cited paper's URL may hold "/paper/").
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
    expect(de.lede).toMatch(/^Seit Wochen fehlen Bestellungen aus Deutschland/);
    expect(en.lede).toMatch(/^For weeks, orders from Germany have been missing/);
    // The through-line of round 6: then a data team, today Claude with all sources, without data science skills.
    expect(de.lede).toMatch(/Früher brauchte .* Datenteam .*Heute verbindest du Claude mit allen Quellen.*ohne Data-Science-Wissen/);
    expect(en.lede).toMatch(/used to need a data team .*Today you connect Claude to all your sources.*without data science skills/);
    for (const workshop of both) {
      expect(workshop.slug).toBe(slug);
      expect(workshop.number).toBe("07");
      expect(workshop.eyebrow).toBe(`Workshop 07 · ${workshop.topic}`);
      expect(workshop.summary.length).toBeLessThanOrEqual(160);
      expect(workshop.description.length).toBeLessThanOrEqual(190);
      expect(workshop.summary).toMatch(/Claude/);
      expect(workshop.accessNote.split(/(?<=\.)\s+/).length).toBeLessThanOrEqual(2);
      expect(workshop.provenance.data).toBe("synthetic");
      expect(workshop.provenance.reviewedAt).toBe("2026-11-30");
      expect(workshop.provenance.note).toMatch(/Cloudflare/);
      expect(workshop.provenance.note).toMatch(/30\. November 2026|30 November 2026/);
      expect(workshop.caseStudy.companyName).toBe("Sivec Outdoor d.o.o.");
      expect(workshop.caseStudy.isFictional).toBe(true);
      expect(workshop.caseStudy.decisionQuestion).toBe(workshop.question);
      expect(workshop.outcomes).toHaveLength(4);
      expect(workshop.notCovered).toHaveLength(4);
      expect(workshop.steps).toHaveLength(5);
      expect(workshop.needs.join(" ")).toContain("Claude");
      expect(workshop.needs.join(" ")).toMatch(/Python 3\.9/);
      expect(workshop.needs.join(" ")).toMatch(/30\.11\.2026|30 Nov 2026/);
      // A schedule needs a paid plan, from Pro; the free route is cron or launchd (facts read 30.11.2026).
      expect(workshop.needs.join(" ")).toMatch(/Pro oder höher, sonst cron oder launchd|Pro or higher, otherwise cron or launchd/);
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
      // No block is a vote, a poll or a clock, and since round 6 nobody writes: the room listens or does (answers out
      // loud, by a show of hands or in the chat, and follows Claude live).
      for (const item of workshop.agenda) expect(["listen", "do"]).toContain(item.activity);
      // On the main path the room never listens for more than 12 minutes in a row (the 15-minute live
      // block is the room's own questions, not a talk).
      let run = 0;
      let longest = 0;
      for (const item of main) {
        run = item.activity === "listen" ? run + item.minutes : 0;
        longest = Math.max(longest, run);
      }
      expect(longest).toBeLessThanOrEqual(12);
      // Four parts of 10, 19, 28 and 18 minutes (the case, then and now, the search, the morning check): every part boundary is an agenda boundary.
      const ends = main.map((_, i) => main.slice(0, i + 1).reduce((sum, item) => sum + item.minutes, 0));
      for (const boundary of [10, 29, 57, 75]) expect(ends, `act boundary at minute ${boundary}`).toContain(boundary);
      for (const item of workshop.agenda) expect(item.label, item.label).not.toMatch(PAPER_WORDS);
    }
    expect(de.agenda.map((item) => [item.minutes, item.mode, item.activity])).toEqual(en.agenda.map((item) => [item.minutes, item.mode, item.activity]));
    expect(en.agenda.map((item) => item.label).slice(9, 14)).toEqual(["Step 1: Describe the problem", "Step 2: Check the changes", "Step 3: List the suspects", "Step 4: Test the suspects", "Step 5: A prediction for Austria"]);
    expect(de.agenda.map((item) => item.label).slice(9, 14)).toEqual(["Schritt 1: Problem beschreiben", "Schritt 2: Änderungen prüfen", "Schritt 3: Verdächtige sammeln", "Schritt 4: Verdächtige testen", "Schritt 5: Vorhersage für Österreich"]);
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

  it("says what the learner takes home: then and now, the sources, the prediction, the transcripts and the morning check that keeps known causes", () => {
    const needles = {
      de: {
        summary: [/Datenbank/, /ranskript/, /Morgen-Check/],
        explainer: [/ranskript/, /Datenbank/, /Morgen-Check/, /Datenstand/],
        outcomes: [/früher ein Datenteam/, /ohne Data-Science-Kenntnisse/, /Verbinde Claude mit allen Quellen/, /nur lesen/, /Vorhersage/, /ranskript/, /Morgen-Check auf, der zuerst den Datenstand prüft/, /Alarm/, /known-causes\.md/],
      },
      en: {
        summary: [/database/, /transcript/, /morning check/],
        explainer: [/transcript/, /database/, /morning check/, /data status/],
        outcomes: [/used to need a data team/, /without data science skills/, /Connect Claude to all your sources/, /may only read/, /prediction/, /transcript/, /morning check that looks at the data status first/, /alert/, /known-causes\.md/],
      },
    } as const;
    for (const locale of ["de", "en"] as const) {
      const workshop = ROOT_CAUSE_WORKSHOP[locale];
      for (const re of needles[locale].summary) expect(workshop.summary, `${locale} summary`).toMatch(re);
      for (const re of needles[locale].explainer) expect(workshop.stageExplainer.body, `${locale} explainer`).toMatch(re);
      const outcomes = workshop.outcomes.join("\n");
      for (const re of needles[locale].outcomes) expect(outcomes, `${locale} outcomes`).toMatch(re);
      expect(workshop.outcome, `${locale} outcome`).toMatch(locale === "de" ? /Morgen-Check/ : /morning check/);
      // Every outcome opens on an observable verb, never on a state of mind, and stays short.
      for (const outcome of workshop.outcomes) expect(outcome.split(/\s+/).length, outcome).toBeLessThanOrEqual(25);
      expect(workshop.outcomes[3], `${locale} fourth outcome sets up the check`).toMatch(locale === "de" ? /^Setz einen Morgen-Check/ : /^Set up a morning check/);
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
    // The round-5 glossary: one plain word per concept. File names (tools/daily_digest.py, prompts/on-alert.md) stay as labels,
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
      // Round 6: the sheets are gone. ("Kennzahl" came back in round 6: "ein Modell je Kennzahl" is the then of then and now.)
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

  it("holds the kit's top-level entries, the 13 data files, the five step prompts, the round-6 files and no binary", () => {
    const top = new Set(
      built.relative.map((name) => (name.includes("/") ? `${name.split("/")[0]}/` : name)),
    );
    expect([...top].sort()).toEqual([...KIT_TOP].sort());
    expect(kit.contents.map((item) => item.name)).toEqual(KIT_TOP);
    expect(built.names.every((name) => name.startsWith(built.edition.root))).toBe(true);
    const data = built.relative.filter((name) => name.startsWith("data/"));
    expect(data).toHaveLength(13);
    expect(data.filter((name) => name.endsWith(".csv"))).toHaveLength(12);
    for (const name of ["step1", "step2", "step3", "step4", "step5", "withheld", "connector", "meetings", "on-alert"]) {
      expect(built.relative, name).toContain(`prompts/${name}.md`);
    }
    // The short kit: loading the data is the first sentence of step 1, so there is no setup prompt.
    expect(built.relative).not.toContain("prompts/setup.md");
    // Round 6: the file of known causes, the prompt for your own morning check and the read-only DBHub config; no paper/.
    for (const name of ["known-causes.md", "prompts/own-morning-check.md", "tools/dbhub.toml"]) expect(built.relative, name).toContain(name);
    expect(built.relative.filter((name) => name.startsWith("paper/"))).toEqual([]);
    for (const name of built.relative) expect(name, "text files only").not.toMatch(/\.(db|sqlite3?|zip|png|jpe?g|gif|webp|pdf|xlsx|pyc)$/i);
  });

  it("lists what rounds 4 and 6 added: notes/, the meeting and alarm prompts, CONNECT.md, known causes, your own morning check, the data-gap samples", () => {
    const notes = built.relative.filter((name) => name.startsWith("notes/"));
    expect(notes).toEqual(built.expected["notes.files"]);
    expect(notes).toHaveLength(built.expected["notes.meetings"] as number);
    // The explainer's second fact is the transcript count of this zip.
    expect(workshop.stageExplainer.facts?.[1]).toBe(`${notes.length} ${locale === "de" ? "Transkripte" : "transcripts"}`);
    expect(kit.setup?.join("\n")).toContain(`${notes.length} ${locale === "de" ? "Transkripte" : "transcripts"}`);
    const contentOf = (name: string) => kit.contents.find((item) => item.name === name)?.description ?? "";
    for (const name of ["CONNECT.md", "notes/"]) expect(kit.contents.map((item) => item.name), name).toContain(name);
    expect(contentOf("prompts/")).toContain("meetings.md");
    expect(contentOf("prompts/")).toContain("on-alert.md");
    expect(contentOf("prompts/")).toContain("own-morning-check.md");
    expect(contentOf("tools/")).toContain("dbhub.toml");
    expect(kit.contents.map((item) => item.name)).toContain("known-causes.md");
    expect(kit.contents.map((item) => item.name)).not.toContain("paper/");
    // Every file a description names is in the zip, and the counts it states are the zip's.
    for (const item of kit.contents) {
      for (const match of item.description.matchAll(/[\w-]+\.(?:md|txt)\b/g)) {
        expect(built.relative.some((name) => name.endsWith(`/${match[0]}`) || name === match[0]), `${item.name}: ${match[0]}`).toBe(true);
      }
    }
    // known-causes.md ships empty of Sivec causes and says that an entry goes in only after a person confirmed the cause:
    // Claude proposes it, and saves it only after that person's yes (round 6, finding 40); on-alert.md reads it first and
    // ends by proposing an entry for a person to confirm.
    const known = built.text("known-causes.md");
    expect(known).toMatch(locale === "de" ? /^# Bekannte Ursachen\n/ : /^# Known causes\n/);
    expect(known).toMatch(locale === "de" ? /Ein Eintrag kommt erst hinein, wenn ein Mensch die Ursache bestätigt hat/ : /An entry goes in only after a person has confirmed the cause/);
    expect(known).toMatch(locale === "de" ? /Claude schlägt den Eintrag vor; der Mensch speichert ihn, oder er sagt mit Claude Code Ja, und erst dann speichert Claude ihn/ : /Claude proposes the entry; the person saves it, or with Claude Code says yes, and only then Claude saves it/);
    expect(known.trimEnd().split(locale === "de" ? "\n## Einträge\n" : "\n## Entries\n")[1]?.trim()).toMatch(locale === "de" ? /^Noch keine\./ : /^None yet\./);
    const onAlert = built.text("prompts/on-alert.md");
    expect(onAlert).toContain("known-causes.md");
    expect(onAlert.indexOf("known-causes.md")).toBeLessThan(onAlert.indexOf("\n1. "));
    expect(onAlert.trimEnd().split("\n").at(-1)).toMatch(/^7\. /);
    // prompts/own-morning-check.md asks for descriptions only, never data.
    const own = built.text("prompts/own-morning-check.md");
    expect(own).toMatch(locale === "de" ? /nur in Worten|in Worten/ : /in words only/);
    expect(own).toContain("known-causes.md");
    const digests = built.relative.filter((name) => name.startsWith("samples/") && name.endsWith(".html"));
    expect(contentOf("samples/")).toMatch(locale === "de" ? /^Fünf / : /^Five /);
    expect(digests).toHaveLength(5);
    expect(digests.filter((name) => /-(?:missing|stale)\.html$/.test(name))).toHaveLength(2);
    // The two health samples read as the gap cases the description says.
    expect(contentOf("samples/")).toMatch(locale === "de" ? /zwei mit Datenlücke/ : /two with a data gap/);
    expect(built.expected["health.missing.exit"]).toBe(3);
    expect(built.expected["health.stale.exit"]).toBe(3);
  });

  it("counts what the page counts: 12 tables, 5 steps, 5 rules", () => {
    expect(built.expected["kit.table_count"]).toBe(12);
    const rules = built
      .text("project-instructions.md")
      .split("\n")
      .filter((line) => /^\d+\. /.test(line));
    expect(kit.stats.map((stat) => stat.value)).toEqual(["12", "5", String(rules.length)]);
    expect(kit.steps).toHaveLength(5);
    expect(kit.stepsHeading).toBe(locale === "de" ? "Fünf Schritte und die Besprechungen" : "Five steps and the meetings");
  });

  it("states the five rules word for word from the project instructions of the edition", () => {
    const lines = built
      .text("project-instructions.md")
      .split("\n")
      .filter((line) => /^\d+\. /.test(line))
      .map((line) => line.replace(/^\d+\. /, ""));
    expect(kit.rules).toEqual(lines);
    expect(kit.rules).toHaveLength(5);
    expect(kit.rulesShort).toHaveLength(5);
  });

  it("prints the dates of the kit's plan exactly as expected.json holds them", () => {
    const date = built.edition.date;
    expect(kit.steps[0]?.line?.result).toBe(date(isoOf(built.expected, "problem.first_low_day")));
    expect(kit.steps[1]?.line?.result).toBe(date(isoOf(built.expected, "log.first_after")));
    expect(kit.steps[4]?.line?.result).toBe(date(isoOf(built.expected, "prediction.at_first_low_day")));
    expect(isoOf(built.expected, "prediction.at_valid_from")).toBe(isoOf(built.expected, "prediction.at_first_low_day"));
    // The morning check's day lives in SCHEDULING.md and in START-HERE's line for the alert.
    expect(built.text("SCHEDULING.md")).toContain(`--as-of ${isoOf(built.expected, "digest.de_first_flag_asof")}`);
    expect(built.text("START-HERE.md")).toContain(`samples/digest-${isoOf(built.expected, "digest.de_first_flag_asof")}.eml.txt`);
    // The line printed for step 5 is the day the prediction names, and no earlier day is the first low day.
    expect(isoOf(built.expected, "problem.first_low_day") < isoOf(built.expected, "prediction.at_first_low_day")).toBe(true);
  });

  it("gives the page the start file's setup: three steps, same order, every file it names is in the zip", () => {
    const start = built.text("START-HERE.md");
    const numbered = start.split("\n").filter((line) => /^\d+\. /.test(line));
    expect(numbered).toHaveLength(3);
    expect(kit.setup).toHaveLength(3);
    expect(kit.contents.find((item) => item.name === "START-HERE.md")?.description).toMatch(locale === "de" ? /^Drei Schritte/ : /^Three steps/);
    const joined = (kit.setup ?? []).join("\n");
    // Order: the project with its instructions and known causes, the skill, the data, the five steps, the transcripts.
    const order = ["project-instructions.md", "known-causes.md", "ursachen-pruefen", "METHODS.md", "data/", "prompts/step1.md", "prompts/step2.md", "prompts/step5.md", "notes/", "prompts/meetings.md"];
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
    // Each page step says what its START-HERE step says, word for word without the code marks.
    (kit.setup ?? []).forEach((line, index) => {
      expect(line, `step ${index + 1}`).toBe((numbered[index] ?? "").replace(/^\d+\. /, "").replaceAll("`", ""));
    });
    // The Claude Code route with the read-only DBHub config moved to CONNECT.md; START-HERE points there.
    expect(start).toContain("`CONNECT.md`");
    expect(built.text("CONNECT.md")).toContain("readonly = true");
    // The take-home page is named on the page and in START-HERE.
    expect(start).toContain("`YOUR-DATA.md`");
    expect(kit.contents.find((item) => item.name === "YOUR-DATA.md")?.description).toMatch(locale === "de" ? /sechs Schritte/ : /six steps/);
  });


  it("matches the kit's own five steps: every step prompt exists and the first line of the kit names the step", () => {
    for (const [index, step] of kit.steps.entries()) {
      expect(step.tag).toBe(locale === "de" ? `Schritt ${index + 1}` : `Step ${index + 1}`);
      expect(built.text(`prompts/step${index + 1}.md`).trim().length).toBeGreaterThan(40);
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
