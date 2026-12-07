import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { listZipEntries, readZipText } from "./zip/read";
import { workshopAgendaMinutes } from "./workshops";
import { DECOMMISSION_WORKSHOP } from "./workshops-decommission";

/**
 * Workshop 09 (Shutting down apps: cost, safety and the way back): the registry entry in both languages, held
 * equal to the built kit zips. The zips are the source of truth: rules, prompts, file counts and every line the page
 * shows are read from them, and the generated numbers live only in answers/expected.json, never in the registry. A
 * line the page shows is either a room line of expected.json without a generated figure or a name the kit fixes (the
 * app to close, the action that only reads and still needs a person), read from expected.json and the workspace.
 */

const slug = "betrieb-kosten-stilllegung";
const folder = resolve(process.cwd(), "public", "workshops", slug);
const de = DECOMMISSION_WORKSHOP.de;
const en = DECOMMISSION_WORKSHOP.en;
const both = [de, en] as const;

const EDITION = {
  de: { zip: resolve(folder, "birkenhof-close-kit-de.zip") },
  en: { zip: resolve(folder, "birkenhof-close-kit.zip") },
} as const;

/** The top-level entries of a kit, in the order the page lists them. */
const KIT_TOP = ["START-HERE.md", "YOUR-APPS.md", "CHANGELOG.md", "project-instructions.md", "prompts/", "answers/", "workspace/"];

/**
 * Calls for the audience to take part: the presenter narrates, so no registry line asks for them. "Ruft" and "Tippt"
 * count as the plural imperative that opens a line or a sentence; the slide label "Wer tippt, wer schreibt" (who
 * types, who writes) describes the presenter and is not a call.
 */
const CROWD_WORDS = /\bRaum\b|sagt laut|(?:^|[.!?:]\s+)(?:Ruft|Tippt)\b|Handzeichen|Hand hoch|im Chat antwort|\bthe room\b|out loud|show of hands|shout|call out|in the chat, /im;

/** Vendor and platform names belong on slide 2, the appendix, FACTS and the notes; every other page names a role. */
const THIRD_PARTY_NAMES = /GitHub|Google|Vercel|Supabase|Cloudflare|Amazon|\bAWS\b|Azure|Microsoft|Netlify|Heroku|Render\b|Fly\.io|Railway|Terraform|Kubernetes|Docker|Postgres|Neon\b|GoDaddy|Guardio|Cloud Run|Cloud Scheduler/;

/** The weekday names a dated line never needs. */
const WEEKDAYS = /\b(Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/;

/** Every string of the workshop data, for the copy checks. */
function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) for (const inner of value) strings(inner, out);
  else if (value && typeof value === "object") for (const inner of Object.values(value)) strings(inner, out);
  return out;
}

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** The whole-KB label of a zip as the take-home block prints it. */
function sizeLabelOf(path: string): string {
  const size = statSync(path).size;
  return `${Math.max(1, Math.round(size / 1024))} KB`;
}

/** The numbered lines of a markdown file ("1. ..."), without their number, in order. */
function numbered(text: string): readonly string[] {
  return text.split("\n").flatMap((line) => {
    const match = /^\d+\. (.+)$/.exec(line.trim());
    return match ? [match[1]!.trim()] : [];
  });
}

/** The fields of one CSV line: commas inside double quotes stay in the field, a doubled quote is one quote. */
function csvFields(line: string): string[] {
  const fields: string[] = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (quoted && char === '"' && line[index + 1] === '"') {
      field += '"';
      index += 1;
    } else if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) {
      fields.push(field);
      field = "";
    } else field += char;
  }
  fields.push(field);
  return fields.map((value) => value.trim());
}

/** The rows of a small comma-separated file with a header line and no line breaks inside a field. */
function csvRows(text: string): readonly Record<string, string>[] {
  const [head, ...lines] = text.trim().split(/\r?\n/);
  const keys = csvFields(head ?? "");
  return lines.map((line) => Object.fromEntries(csvFields(line).map((value, index) => [keys[index] ?? String(index), value])));
}

function loadKit(locale: "de" | "en") {
  const bytes = new Uint8Array(readFileSync(EDITION[locale].zip));
  const names = listZipEntries(bytes)
    .map((entry) => entry.path)
    .filter((name) => !name.endsWith("/"));
  const roots = new Set(names.map((name) => name.split("/")[0]));
  expect(roots.size, `${locale}: one root folder in the zip`).toBe(1);
  const root = `${[...roots][0]}/`;
  const text = (path: string): string => {
    const found = readZipText(bytes, `${root}${path}`);
    expect(found, `${locale}: ${path} is in the zip`).not.toBeNull();
    return found as string;
  };
  const relative = names.map((name) => name.slice(root.length));
  const expected = JSON.parse(text("answers/expected.json")) as Record<string, unknown>;
  /** A room line in the page's language: the `_en` twin on the English page where the kit has one. */
  const room = (key: string): unknown => (locale === "en" && `${key}_en` in expected ? expected[`${key}_en`] : expected[key]);
  return { root, names, relative, text, expected, room };
}

describe("Workshop 09 registry copy (cost, safety and decommissioning)", () => {
  it("carries the title, the question that never changes and the facts of both pages", () => {
    // The head names what the learner does (the action word is the marked word of the H1); the subtitle names the three topics.
    expect(de.title).toBe("Apps stilllegen: Kosten, Sicherheit und Rückweg");
    expect(en.title).toBe("Shutting down apps: cost, safety and the way back");
    // the question the deck opens with (slide 2) and returns to at the close
    expect(de.question).toBe("Was geht zuerst vom Netz: der DNS-Eintrag oder der Dienst dahinter?");
    expect(en.question).toBe("What goes offline first: the DNS record or the service behind it?");
    expect(de.lede).toBe("Du rechnest Kosten pro aktiver Person und legst eine App still, ohne dass etwas übrig bleibt.");
    expect(en.lede).toBe("You work out cost per active person and shut an app down with nothing left behind.");
    for (const workshop of both) {
      expect(workshop.slug).toBe(slug);
      expect(workshop.number).toBe("09");
      expect(workshop.eyebrow).toBe(`Workshop 09 · ${workshop.topic}`);
      expect(workshop.summary.length).toBeLessThanOrEqual(160);
      expect(workshop.description.length).toBeLessThanOrEqual(190);
      expect(workshop.summary).toMatch(/Claude/);
      expect(workshop.accessNote.split(/(?<=\.)\s+/).length).toBeLessThanOrEqual(2);
      expect(workshop.provenance.data).toBe("synthetic");
      expect(workshop.provenance.reviewedAt).toBe("2026-12-06");
      // The date is the line "geprüft ..." (reviewedAt above); the note does not repeat it and says the case is invented.
      expect(workshop.provenance.note).not.toMatch(/6\. Dezember 2026|6 December 2026/);
      expect(workshop.provenance.note).toMatch(/erfunden|invented/);
      expect(workshop.provenance.note).toMatch(/Keine Rechtsberatung|Not legal advice/);
      expect(workshop.caseStudy.isFictional).toBe(true);
      expect(workshop.caseStudy.companyName).toMatch(/Birkenhof Software UG \((erfunden|invented)\)/);
      expect(workshop.caseStudy.decisionQuestion).toBe(workshop.question);
      expect(workshop.outcomes).toHaveLength(4);
      expect(workshop.notCovered).toHaveLength(4);
      expect(workshop.steps).toHaveLength(5);
      expect(workshop.needs.join(" ")).toMatch(/Claude-Konto|Claude account/);
      expect(workshop.needs.join(" ")).toMatch(/Terminal mit sh|terminal with sh/);
      expect(workshop.needs.join(" ")).toMatch(/6\.12\.2026|6 Dec 2026/);
      expect(workshop.accessNote).toMatch(/6\.12\.2026|6 Dec 2026/);
      // The pair: shipping and monitoring stay in Workshop 08, named once, as not covered.
      expect(workshop.notCovered.join(" ")).toMatch(/Workshop 08/);
      expect(workshop.notCovered.join(" ")).toMatch(/Rechts|legal/i);
      expect(workshop.stageExplainer.facts).toHaveLength(3);
      expect(workshop.stageExplainer.body.split(/\s+/).length).toBeLessThanOrEqual(45);
      expect(workshop.stageExplainer.body).toMatch(/expected\.json/);
      // aiOutputsRecordedAt and liveRunAt stay unset until a take is recorded and a live run happened.
      expect(workshop.provenance.aiOutputsRecordedAt).toBeUndefined();
      expect(workshop.provenance.liveRunAt).toBeUndefined();
    }
    expect(de.stageExplainer.facts?.[2]).toBe("ca. 90 Min. allein");
    expect(en.stageExplainer.facts?.[2]).toBe("about 90 min alone");
    expect(de.caseStudy.metrics.map((metric) => metric.value)).toEqual(en.caseStudy.metrics.map((metric) => metric.value));
    expect(de.caseStudy.metrics.map((metric) => metric.label)).toEqual(["Apps", "Aktionen", "Stilllegungsschritte", "Unterschiede"]);
  });

  it("has the deck's 18 main blocks: exactly 60 minutes in the room, self-study about 90", () => {
    for (const workshop of both) {
      expect(workshop.agendaSource).toBe("deck");
      expect(workshop.agenda).toHaveLength(18);
      // No live-only block: every block is on the main path, so the 15-minute listening rule is tested for all.
      for (const item of workshop.agenda) expect(item.mode ?? "both", item.label).toBe("both");
      expect(workshop.agenda.reduce((sum, item) => sum + item.minutes, 0)).toBe(60);
      expect(workshopAgendaMinutes(workshop, "live")).toBe(60);
      expect(workshop.minutesLive).toBe(60);
      expect(workshop.minutesSelfStudy).toBe(90);
      // The room writes or acts at least every 15 minutes; never a vote.
      let listening = 0;
      for (const item of workshop.agenda) {
        expect(item.activity, item.label).not.toBe("vote");
        listening = item.activity === "listen" ? listening + item.minutes : 0;
        expect(listening, item.label).toBeLessThanOrEqual(15);
      }
    }
    expect(de.duration).toBe("~60 Minuten");
    expect(en.duration).toBe("~60 minutes");
    expect(de.agenda.map((item) => item.minutes)).toEqual([2, 4, 3, 2, 2, 3, 3, 2, 3, 3, 5, 5, 4, 6, 5, 2, 3, 3]);
    expect(de.agenda.map((item) => [item.minutes, item.mode, item.activity])).toEqual(en.agenda.map((item) => [item.minutes, item.mode, item.activity]));
    // Five Claude steps are five blocks with the room's line on paper.
    expect(de.agenda.filter((item) => /^Schritt \d/.test(item.label))).toHaveLength(5);
    expect(en.agenda.filter((item) => /^Step \d/.test(item.label))).toHaveLength(5);
  });

  it("lists the deck first and the kit second, in the page's language, with the size measured from the zip", () => {
    for (const locale of ["de", "en"] as const) {
      const workshop = DECOMMISSION_WORKSHOP[locale];
      expect(workshop.materials.map((material) => [material.role, material.phase, material.language])).toEqual([
        ["deck", "during", locale],
        ["kit", "after", locale],
      ]);
      expect(workshop.materials.filter((material) => material.primary)).toHaveLength(1);
      expect(workshop.materials[0]?.primary).toBe(true);
      expect(workshop.materials[0]?.minutes).toBe(60);
      expect(workshop.materials[0]?.href).toBe(`/workshops/${slug}/${locale === "de" ? "slides.html" : "en/slides.html"}`);
      expect(workshop.materials[1]?.href).toBe(`/workshops/${slug}/${EDITION[locale].zip.split("/").pop()}`);
      expect(workshop.materials[1]?.href.endsWith(`/${workshop.kit?.fileName}`)).toBe(true);
      // Measured from the built zip, never guessed.
      expect(workshop.materials[1]?.sizeLabel).toBe(sizeLabelOf(EDITION[locale].zip));
    }
  });

  it("says what the learner takes home: cost per active person, a decision with a number, the damage radius, an order with a way back", () => {
    const needles = {
      de: [/Kosten pro aktiver Person/, /fixe/, /behalten, pausieren oder stilllegen/, /Zahl und einer Abhängigkeit/, /Schadensradius/, /nur eine Person/, /Rückweg/, /Repo/],
      en: [/cost per active person/, /fixed/, /keep, pause or decommission/, /one number and one dependency/, /damage radius/, /only a person/, /way back/, /repo/],
    } as const;
    const verbs = {
      de: /^(Rechne|Prüfe|Erkenne|Schreibe|Begründe|Vergleiche|Lege|Nenne|Entscheide)\b/,
      en: /^(Work out|Check|Spot|Write down|Argue|Compare|Set|Name|Decide)\b/,
    } as const;
    for (const locale of ["de", "en"] as const) {
      const outcomes = DECOMMISSION_WORKSHOP[locale].outcomes;
      for (const re of needles[locale]) expect(outcomes.join("\n"), `${locale} outcomes`).toMatch(re);
      for (const outcome of outcomes) {
        // Every outcome opens on an observable verb and stays short.
        expect(outcome, outcome).toMatch(verbs[locale]);
        expect(outcome).not.toMatch(/\b(verstehen|kennen|lernen|wissen|understand|know|learn|master)\b/i);
        expect(outcome.split(/\s+/).length, outcome).toBeLessThanOrEqual(25);
      }
    }
  });

  it("keeps the copy plain: no urgency, no vote, no score, no stamp, no dash, no vendor name, no weekday", () => {
    const text = strings(both).join("\n");
    for (const banned of [
      /\bFreitag\b|\bFriday\b/i,
      /\bscore\b|\bPunkte\b/i,
      /\bStempel\b|\bstamp\b/i,
      /\bcompliant\b|\bkonform\b/i,
      /[–—]/,
      /\bcountdown\b|\bdringend\b|\burgent\b|\bDeadline\b/i,
      /Überraschung|\bsurprise\b/i,
      /Abstimmung|\bvote\b|\bpoll\b|Umfrage|Handzeichen|show of hands/i,
      /praxisnah|spannend|kompakt|hands-on|exciting|practical workshop/i,
    ]) {
      expect(text, String(banned)).not.toMatch(banned);
    }
    expect(text).not.toMatch(CROWD_WORDS);
    expect(text).not.toMatch(THIRD_PARTY_NAMES);
    expect(text).not.toMatch(WEEKDAYS);
    for (const workshop of both) expect(workshop.kit?.fictionalNote).toMatch(/Keine Rechtsberatung|Not legal advice/);
    // Real umlauts on the German page, never an ASCII stand-in.
    expect(strings(de).join("\n")).not.toMatch(/\b(fuer|Pruefe|ueber|Rueckweg|Schluessel|Gruenderinnen|koennen)\b/);
    const denied = (process.env.PUBLIC_NAME_DENYLIST ?? "").split(",").map((word) => word.trim()).filter(Boolean);
    for (const word of denied) expect(text.toLowerCase()).not.toContain(word.toLowerCase());
  });

  it("keeps every kit line short", () => {
    for (const workshop of both) {
      const kit = workshop.kit!;
      for (const step of kit.steps) {
        for (const line of [step.input, step.action, step.output]) expect(words(line), line).toBeLessThanOrEqual(24);
        expect(words(step.note ?? ""), step.note).toBeLessThanOrEqual(20);
      }
      for (const item of kit.contents) expect(words(item.description), item.description).toBeLessThanOrEqual(10);
      for (const line of kit.rulesShort ?? []) expect(words(line), line).toBeLessThanOrEqual(20);
      expect(words(kit.fictionalNote)).toBeLessThanOrEqual(30);
      expect(words(kit.lead)).toBeLessThanOrEqual(40);
    }
  });
});

describe.each(["de", "en"] as const)("Workshop 09 kit block against the built %s zip", (locale) => {
  const workshop = DECOMMISSION_WORKSHOP[locale];
  const kit = workshop.kit!;
  let built: ReturnType<typeof loadKit>;
  // Loaded when the suite runs, so a missing zip fails these tests and leaves the registry tests above readable.
  beforeAll(() => {
    built = loadKit(locale);
  });

  it("holds the kit's top-level entries and the counted text files, and no binary", () => {
    const top = new Set(built.relative.map((name) => (name.includes("/") ? `${name.split("/")[0]}/` : name)));
    expect([...top].sort()).toEqual([...KIT_TOP].sort());
    expect(kit.contents.map((item) => item.name)).toEqual(KIT_TOP);
    expect(built.names.every((name) => name.startsWith(built.root))).toBe(true);
    // The first stat is the file count of this zip, equal to the line expected.json holds.
    expect(built.relative).toHaveLength(Number(kit.stats[0]?.value));
    expect(built.expected["kit.file_count"]).toBe(built.relative.length);
    for (const name of built.relative) expect(name, "text files only").not.toMatch(/\.(db|sqlite3?|zip|png|jpe?g|gif|webp|pdf|xlsx|docx|pptx|pyc|py)$/i);
    // The project holds workspace/ only: the answers stay beside it, and a chat takes the files of workspace/.
    const workspace = built.relative.filter((name) => name.startsWith("workspace/"));
    expect(workspace).toHaveLength(Number(built.expected["kit.chat_files"]));
    expect(workspace.length).toBeLessThanOrEqual(20);
    expect(built.relative.filter((name) => name.startsWith("answers/")).length).toBeGreaterThan(0);
    expect(built.relative.some((name) => /CLAUDE\.md$|\.claude\//.test(name))).toBe(false);
  });

  it("counts what the page counts: five steps, the rules for Claude and the figures the copy spells out", () => {
    expect(kit.steps).toHaveLength(5);
    const rules = numbered(built.text("project-instructions.md"));
    expect(kit.stats.map((stat) => stat.value)).toEqual([String(built.relative.length), "5", String(rules.length)]);
    expect(workshop.stageExplainer.facts?.[0]).toBe(`${built.relative.length} ${locale === "de" ? "Textdateien" : "text files"}`);
    expect(workshop.stageExplainer.facts?.[1]).toBe(`5 ${locale === "de" ? "Schritte" : "steps"}`);
    // The figures the copy spells out are counts in expected.json: apps, actions, steps, prompts, differences.
    const counts = ["kit.app_count", "kit.action_count", "kit.step_count", "kit.prompt_count", "drift.total"].map((key) => Number(built.expected[key]));
    expect(counts).toEqual([8, 12, 14, 6, 7]);
    const spelled = locale === "de" ? ["acht", "zwölf", "14", "sechs"] : ["eight", "twelve", "14", "six"];
    for (const word of spelled) expect(kit.lead, word).toContain(word);
    for (const word of spelled.slice(0, 3)) expect(workshop.stageExplainer.body, word).toMatch(new RegExp(`\\b${word}\\b`, "i"));
    expect(workshop.caseStudy.metrics.map((metric) => metric.value)).toEqual(["8", "12", "14", "7"]);
    expect(built.relative.filter((name) => name.startsWith("prompts/"))).toHaveLength(counts[3]!);
    expect(Number(built.expected["rows.inventory"])).toBe(counts[0]);
    expect(Number(built.expected["rows.actions"])).toBe(counts[1]);
    expect(Number(built.expected["rows.steps"])).toBe(counts[2]);
    // Step 3's output names the four ring counts and the person count from expected.json.
    const rings = ["actions.read_count", "actions.reversible_count", "actions.delete_count", "actions.access_count"].map((key) => Number(built.expected[key]));
    const person = (built.expected["actions.person"] as readonly unknown[]).length;
    const spell = locale === "de" ? ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs"] : ["zero", "one", "two", "three", "four", "five", "six"];
    const ringWords = locale === "de" ? ["lesen", "umkehrbar ändern", "löschen", "zugriff ändern"] : ["read", "reversible change", "delete", "access change"];
    const ringLine = ringWords.map((word, index) => `${spell[rings[index]!]} ${word}`).join(", ");
    expect(kit.steps[2]?.output.toLowerCase()).toContain(ringLine);
    expect(kit.steps[2]?.output.toLowerCase()).toContain(`${spell[person]} ${locale === "de" ? "aktionen für eine person" : "actions for a person"}`);
    // Step 2's output names the decision counts from expected.json.
    expect(Number(built.expected["decision.keep_count"])).toBe(6);
    expect(kit.steps[1]?.output).toContain(locale === "de" ? "Sechs Apps behalten, eine pausieren, eine stilllegen" : "Keep six apps, pause one, decommission one");
    expect(Number(built.expected["drift.matter"])).toBe(2);
    expect(kit.steps[4]?.output).toContain(locale === "de" ? "Sieben Unterschiede, zwei zählen" : "Seven differences, two matter");
  });

  it("states each numbered rule of the project instructions word for word, and never names the planted app", () => {
    const instructions = built.text("project-instructions.md");
    expect(kit.rules).toEqual(numbered(instructions));
    expect(kit.rules).toHaveLength(3);
    expect(kit.rulesShort).toHaveLength(3);
    // The setup slide shows the instructions: the planted app stays out of them.
    expect(instructions).not.toMatch(/messeplaner|messe\.birkenhof/);
    expect(strings(kit.rules).join(" ")).not.toMatch(/messeplaner/);
  });

  it("holds each line of the page equal to a line of expected.json or the kit's own files", () => {
    const lines = kit.steps.map((step) => step.line);
    for (const [index, line] of lines.entries()) expect(line, `step ${index + 1} has a line`).toBeDefined();
    // Step 1: the app with the highest cost per active person (the figure stays in expected.json).
    expect(lines[0]?.result).toBe(built.expected["cost.top_app"]);
    expect(lines[0]?.result).toBe(built.expected["planted.app"]);
    // Step 2: the app to pause and the app to close.
    expect(lines[1]?.result).toBe(`${String(built.expected["decision.pause"])} · ${String(built.expected["decision.close"])}`);
    // Step 3: the action that only reads and still needs a person, as actions.csv words it.
    const trap = csvRows(built.text("workspace/actions.csv")).find((row) => row.id === built.expected["actions.trap"]);
    expect(trap, "the trap id is a row of actions.csv").toBeDefined();
    expect(lines[2]?.result).toBe(locale === "de" ? trap?.aktion : trap?.action);
    // Steps 4 and 5: the room lines, which hold no generated figure.
    expect(lines[3]?.result).toBe(built.room("room.step4"));
    expect(lines[4]?.result).toBe(built.room("room.step5"));
    // No generated figure is typed on the page: the cost per person, the amount after the pause and the ids stay in expected.json.
    const page = strings(kit).join("\n");
    for (const key of ["cost.messeplaner_per_map", "cost.messeplaner_per_account", "messeplaner.after_pause_eur", "cost.messeplaner_total"]) {
      const value = Number(built.expected[key]);
      expect(Number.isFinite(value), key).toBe(true);
      expect(page, key).not.toContain(value.toFixed(2));
      expect(page, key).not.toContain(value.toFixed(2).replace(".", ","));
    }
    expect(page).not.toMatch(/\bA\d{2}\b|\bS\d{2}\b/);
  });

  it("gives every step its prompt in the zip and names only files that exist", () => {
    for (const [index, step] of kit.steps.entries()) {
      expect(step.tag).toBe(locale === "de" ? `Schritt ${index + 1}` : `Step ${index + 1}`);
      expect(step.input).toContain(`prompts/step${index + 1}.md`);
      expect(built.relative).toContain(`prompts/step${index + 1}.md`);
      for (const match of `${step.input} ${step.output}`.matchAll(/\b(?:[\w-]+\/)*[\w-]+\.(?:md|csv|json|txt|sh)\b/g)) {
        const name = match[0];
        const found = built.relative.some((path) => path === name || path.endsWith(`/${name}`));
        expect(found, `${step.tag}: ${name}`).toBe(true);
      }
    }
    expect(built.relative).toContain("prompts/own-apps.md");
    // A prompt is what a person would type: short.
    for (const name of built.relative.filter((file) => file.startsWith("prompts/"))) expect(words(built.text(name).trim()), name).toBeLessThanOrEqual(90);
  });

  it("gives the page the start file's setup: three steps in the order of START-HERE, every file named is in the zip", () => {
    const start = built.text("START-HERE.md");
    const steps = numbered(start.split(/^## /m)[0] ?? start);
    expect(steps.length).toBeGreaterThanOrEqual(3);
    expect(kit.setup).toHaveLength(3);
    const joined = (kit.setup ?? []).join("\n");
    const order = ["project-instructions.md", "workspace/", "prompts/", "answers/expected.json", "answers/ANSWERS.md"];
    let at = -1;
    for (const name of order) {
      const next = joined.indexOf(name, at + 1);
      expect(next, name).toBeGreaterThan(at);
      at = next;
    }
    for (const match of joined.matchAll(/\b(?:[\w-]+\/)+[\w.-]+\.(?:md|csv|json|sh)\b/g)) {
      expect(built.relative.some((path) => path === match[0] || path.endsWith(`/${match[0]}`)), match[0]).toBe(true);
    }
    // Each page step names the files its START-HERE step names.
    (kit.setup ?? []).forEach((line, index) => {
      const part = steps[index] ?? "";
      for (const match of part.matchAll(/\bproject-instructions\.md\b|\bworkspace\/|\bprompts\/|\banswers\/[\w.-]+\.(?:md|json)\b/g)) expect(line, match[0]).toContain(match[0]);
    });
    for (const item of kit.contents) {
      for (const match of item.description.matchAll(/[\w-]+\.(?:md|txt|sh)\b/g)) {
        expect(built.relative.some((path) => path.endsWith(`/${match[0]}`) || path === match[0]), `${item.name}: ${match[0]}`).toBe(true);
      }
    }
    expect(built.text("YOUR-APPS.md")).toContain("prompts/own-apps.md");
  });
});

describe("Workshop 09 kit block, German against English", () => {
  it("has the same structure, files and figures in both pages", () => {
    const [a, b] = [de.kit!, en.kit!];
    expect(a.fileName).toBe("birkenhof-close-kit-de.zip");
    expect(b.fileName).toBe("birkenhof-close-kit.zip");
    expect(a.steps).toHaveLength(b.steps.length);
    expect(a.rules).toHaveLength(b.rules.length);
    expect(a.setup).toHaveLength(b.setup?.length ?? -1);
    expect(a.stats.map((stat) => stat.value)).toEqual(b.stats.map((stat) => stat.value));
    expect(a.contents.map((item) => item.name)).toEqual(b.contents.map((item) => item.name));
    a.steps.forEach((step, index) => {
      expect(Boolean(step.line), step.tag).toBe(Boolean(b.steps[index]?.line));
      expect(step.file, step.tag).toBe(b.steps[index]?.file);
      const files = (text: string) => text.match(/[\w-]+\/[\w.-]+|[\w-]+\.(?:md|csv|json|txt)/g);
      expect(files(step.input)).toEqual(files(b.steps[index]?.input ?? ""));
    });
    expect(de.agenda.map((item) => item.minutes)).toEqual(en.agenda.map((item) => item.minutes));
    expect(de.materials.map((material) => material.role)).toEqual(en.materials.map((material) => material.role));
    expect(de.steps.map((step) => step.n)).toEqual(en.steps.map((step) => step.n));
  });
});
