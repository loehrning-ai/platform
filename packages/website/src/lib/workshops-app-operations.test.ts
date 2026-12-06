import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { listZipEntries, readZipText } from "./zip/read";
import { workshopAgendaMinutes } from "./workshops";
import { APP_OPERATIONS_WORKSHOP } from "./workshops-app-operations";

/**
 * Workshop 08 (Shipping and running apps with Claude): the registry entry in both languages, held equal to the built
 * kit zips. The zips are the source of truth: rules, prompts, file counts and every room line are read from them, and
 * the generated numbers live only in answers/expected.json, never in the registry. The deck's labels and minutes are
 * held by workshops-app-operations-deck.test.ts once the deck is built.
 */

const slug = "apps-mit-claude-ausliefern";
const folder = resolve(process.cwd(), "public", "workshops", slug);
const de = APP_OPERATIONS_WORKSHOP.de;
const en = APP_OPERATIONS_WORKSHOP.en;
const both = [de, en] as const;

const EDITION = {
  de: { zip: resolve(folder, "birkenhof-ship-kit-de.zip") },
  en: { zip: resolve(folder, "birkenhof-ship-kit.zip") },
} as const;

/** The top-level entries of a kit, in the order the page lists them. */
const KIT_TOP = ["START-HERE.md", "YOUR-SERVICES.md", "CHANGELOG.md", "project-instructions.md", "prompts/", "answers/", "workspace/"];

/** Calls for the audience to take part: the presenter narrates, so no registry line asks for them. */
const CROWD_WORDS = /\bRaum\b|sagt laut|Ruft|Tippt|Handzeichen|Hand hoch|im Chat antwort|\bthe room\b|out loud|show of hands|shout|call out|in the chat, /i;

/** Vendor and platform names belong on slide 2, the appendix, FACTS and the notes; every other page names a role. */
const THIRD_PARTY_NAMES = /GitHub|Google|Vercel|Supabase|Cloudflare|Amazon|\bAWS\b|Azure|Microsoft|Netlify|Heroku|Render\b|Fly\.io|Railway|Terraform|Kubernetes|Docker|Postgres|Cloud Run|Cloud Scheduler/;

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

/** The "## " sections of the project instructions as "title: first line" (a list mark or number is not part of the line). */
function sections(text: string): readonly string[] {
  const lines = text.split("\n");
  return lines.flatMap((line, index) => (line.startsWith("## ") ? [`${line.slice(3)}: ${(lines[index + 1] ?? "").replace(/^- /, "").replace(/^\d+\. /, "")}`] : []));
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
  return { root, names, relative, text, expected };
}

describe("Workshop 08 registry copy (shipping and running apps with Claude)", () => {
  it("carries the title, the question that never changes and the facts of both pages", () => {
    expect(de.title).toBe("Apps mit Claude ausliefern und betreiben");
    expect(en.title).toBe("Shipping and Running Apps with Claude");
    expect(de.lede).toBe("Du legst fest, was Claude allein ausliefert, und prüfst, ob die Überwachung grün oder nur still ist.");
    expect(en.lede).toBe("You set what Claude ships alone and check whether monitoring is green or only silent.");
    for (const workshop of both) {
      expect(workshop.slug).toBe(slug);
      expect(workshop.number).toBe("08");
      expect(workshop.eyebrow).toBe(`Workshop 08 · ${workshop.topic}`);
      expect(workshop.summary.length).toBeLessThanOrEqual(160);
      expect(workshop.description.length).toBeLessThanOrEqual(190);
      expect(workshop.summary).toMatch(/Claude/);
      expect(workshop.accessNote.split(/(?<=\.)\s+/).length).toBeLessThanOrEqual(2);
      expect(workshop.provenance.data).toBe("synthetic");
      expect(workshop.provenance.reviewedAt).toBe("2026-12-06");
      // The date is the line "geprüft ..." (reviewedAt above); the note does not repeat it and says the case is invented.
      expect(workshop.provenance.note).not.toMatch(/6\. Dezember 2026|6 December 2026/);
      expect(workshop.provenance.note).toMatch(/erfunden|invented/);
      expect(workshop.caseStudy.isFictional).toBe(true);
      expect(workshop.caseStudy.companyName).toMatch(/Birkenhof Software UG/);
      expect(workshop.caseStudy.decisionQuestion).toBe(workshop.question);
      expect(workshop.outcomes).toHaveLength(4);
      expect(workshop.notCovered).toHaveLength(4);
      expect(workshop.steps).toHaveLength(5);
      expect(workshop.needs.join(" ")).toMatch(/Claude-Konto|Claude account/);
      expect(workshop.needs.join(" ")).toMatch(/Terminal mit sh|terminal with sh/);
      expect(workshop.needs.join(" ")).toMatch(/6\.12\.2026|6 Dec 2026/);
      // The workshop's own scope ends where Workshop 09 starts: it is named once, as not covered.
      expect(workshop.notCovered.join(" ")).toMatch(/Workshop 09/);
      expect(workshop.notCovered.join(" ")).toMatch(/Rechts|legal/i);
      expect(workshop.stageExplainer.facts).toHaveLength(3);
      expect(workshop.stageExplainer.body.split(/\s+/).length).toBeLessThanOrEqual(45);
      expect(workshop.stageExplainer.body).toMatch(/Claude/);
      // aiOutputsRecordedAt and liveRunAt stay unset until a take is recorded and a live run happened.
      expect(workshop.provenance.aiOutputsRecordedAt).toBeUndefined();
      expect(workshop.provenance.liveRunAt).toBeUndefined();
    }
    expect(de.stageExplainer.facts?.[2]).toBe("ca. 90 Min. allein");
    expect(en.stageExplainer.facts?.[2]).toBe("about 90 min alone");
    expect(de.caseStudy.metrics.map((metric) => metric.value)).toEqual(en.caseStudy.metrics.map((metric) => metric.value));
    expect(de.caseStudy.metrics.map((metric) => metric.value)).toEqual(["4", "12", "10", "5"]);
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
    }
    expect(de.duration).toBe("~60 Minuten");
    expect(en.duration).toBe("~60 minutes");
    expect(de.agenda.map((item) => item.minutes)).toEqual([2, 4, 3, 2, 2, 3, 3, 2, 3, 3, 4, 6, 4, 6, 5, 2, 3, 3]);
    expect(de.agenda.map((item) => [item.minutes, item.mode, item.activity])).toEqual(en.agenda.map((item) => [item.minutes, item.mode, item.activity]));
    // Five Claude steps are five blocks with the room's line on paper; the run of listening stays under 15 minutes.
    expect(de.agenda.filter((item) => /^Schritt \d/.test(item.label))).toHaveLength(5);
    expect(en.agenda.filter((item) => /^Step \d/.test(item.label))).toHaveLength(5);
  });

  it("lists the deck first and the kit second, in the page's language, with the size measured from the zip", () => {
    for (const locale of ["de", "en"] as const) {
      const workshop = APP_OPERATIONS_WORKSHOP[locale];
      expect(workshop.materials.map((material) => [material.role, material.phase, material.language])).toEqual([
        ["deck", "during", locale],
        ["kit", "after", locale],
      ]);
      expect(workshop.materials[0]?.primary).toBe(true);
      expect(workshop.materials[0]?.minutes).toBe(60);
      expect(workshop.materials[0]?.href).toBe(`/workshops/${slug}/${locale === "de" ? "slides.html" : "en/slides.html"}`);
      expect(workshop.materials[1]?.href).toBe(`/workshops/${slug}/${EDITION[locale].zip.split("/").pop()}`);
      expect(workshop.materials[1]?.href.endsWith(`/${workshop.kit?.fileName}`)).toBe(true);
      // Measured from the built zip, never guessed.
      expect(workshop.materials[1]?.sizeLabel).toBe(sizeLabelOf(EDITION[locale].zip));
    }
  });

  it("says what the learner takes home: a route per service, who may do what, a login for one workflow, an alert for a silent green", () => {
    const needles = {
      de: [/Auslieferweg/, /allein/, /schlüssellos/, /falsches Grün/, /Alarmregel/],
      en: [/route/, /alone/, /keyless/, /false green/, /alert rule/],
    } as const;
    for (const locale of ["de", "en"] as const) {
      const outcomes = APP_OPERATIONS_WORKSHOP[locale].outcomes.join("\n");
      for (const re of needles[locale]) expect(outcomes, `${locale} outcomes`).toMatch(re);
      // Every outcome opens on an observable verb and stays short.
      for (const outcome of APP_OPERATIONS_WORKSHOP[locale].outcomes) expect(outcome.split(/\s+/).length, outcome).toBeLessThanOrEqual(25);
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
      /Abstimmung|\bvote\b|\bpoll\b|Handzeichen|show of hands/i,
    ]) {
      expect(text, String(banned)).not.toMatch(banned);
    }
    expect(text).not.toMatch(CROWD_WORDS);
    expect(text).not.toMatch(THIRD_PARTY_NAMES);
    expect(text).not.toMatch(WEEKDAYS);
    for (const workshop of both) expect(workshop.kit?.fictionalNote).toMatch(/Keine Rechtsberatung|Not legal advice/);
    // Nothing of Workshop 09 is taught: cost per person, broad agent rights and decommissioning stay in one not-covered line.
    for (const workshop of both) {
      const taught = strings({ ...workshop, notCovered: [] }).join("\n");
      expect(taught).not.toMatch(/Stilllegung|decommission|Kosten pro aktiver|cost per active/i);
    }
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

describe.each(["de", "en"] as const)("Workshop 08 kit block against the built %s zip", (locale) => {
  const workshop = APP_OPERATIONS_WORKSHOP[locale];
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
    for (const name of built.relative) expect(name, "text files only").not.toMatch(/\.(db|sqlite3?|zip|png|jpe?g|gif|webp|pdf|xlsx|docx|pptx|pyc)$/i);
    // The project holds workspace/ only: the answers stay beside it, and a chat takes the files of workspace/.
    const workspace = built.relative.filter((name) => name.startsWith("workspace/"));
    expect(workspace).toHaveLength(Number(built.expected["kit.chat_files"]));
    expect(workspace.length).toBeLessThanOrEqual(20);
    expect(built.relative.filter((name) => name.startsWith("answers/")).length).toBeGreaterThan(0);
    expect(built.relative.some((name) => /CLAUDE\.md$|\.claude\//.test(name))).toBe(false);
  });

  it("counts what the page counts: five steps, six rules for Claude and the figures of the stage explainer", () => {
    expect(kit.steps).toHaveLength(5);
    const parts = sections(built.text("project-instructions.md"));
    expect(kit.stats.map((stat) => stat.value)).toEqual([String(built.relative.length), "5", String(parts.length)]);
    expect(workshop.stageExplainer.facts?.[0]).toBe(`${built.relative.length} ${locale === "de" ? "Textdateien" : "text files"}`);
    expect(workshop.stageExplainer.facts?.[1]).toBe(`5 ${locale === "de" ? "Schritte" : "steps"}`);
    // The figures the copy spells out are the counts in expected.json: services, actions, checks, prompts.
    const spelled = locale === "de" ? ["vier", "zwölf", "zehn", "sechs"] : ["four", "twelve", "ten", "six"];
    const counts = ["kit.service_count", "kit.action_count", "kit.check_count", "kit.prompt_count"].map((key) => Number(built.expected[key]));
    expect(counts).toEqual([4, 12, 10, 6]);
    for (const word of spelled) expect(kit.lead, word).toContain(word);
    expect(workshop.caseStudy.metrics.map((metric) => metric.value)).toEqual(["4", "12", "10", "5"].map(String));
    expect(built.relative.filter((name) => name.startsWith("prompts/"))).toHaveLength(counts[3]!);
    expect(Number(built.expected["actions.allein_count"])).toBe(7);
    expect(Number(built.expected["actions.fragen_count"])).toBe(5);
    expect(Number(built.expected["checks.advisory_count"])).toBe(9);
    expect(kit.steps[1]?.output).toContain(locale === "de" ? "Sieben Aktionen allein, fünf erst fragen" : "Seven actions alone, five ask first");
    expect(kit.steps[3]?.output).toContain(locale === "de" ? "neun beratende" : "nine advisory");
  });

  it("states each section of the project instructions with its first line, word for word", () => {
    expect(kit.rules).toEqual(sections(built.text("project-instructions.md")));
    expect(kit.rules).toHaveLength(6);
    expect(kit.rulesShort).toHaveLength(6);
    kit.rulesShort?.forEach((line, index) => expect(line.split(":")[0]).toBe(kit.rules[index]?.split(":")[0]));
  });

  it("holds each room line of the page equal to the line in expected.json", () => {
    for (const index of [0, 1, 2, 3]) {
      const step = kit.steps[index]!;
      expect(step.line, `${step.tag} has a line`).toBeDefined();
      const key = `room.step${index + 1}`;
      const expected = locale === "en" && `${key}_en` in built.expected ? built.expected[`${key}_en`] : built.expected[key];
      expect(step.line?.result, step.tag).toBe(expected);
    }
    // Step 5's line holds a generated hour: the page does not print it, the room reads it from expected.json.
    expect(kit.steps[4]?.line).toBeUndefined();
    expect(built.expected["room.step5"]).toBeDefined();
  });

  it("gives every step its prompt in the zip and names only files that exist", () => {
    for (const [index, step] of kit.steps.entries()) {
      expect(step.tag).toBe(locale === "de" ? `Schritt ${index + 1}` : `Step ${index + 1}`);
      expect(step.input).toContain(`prompts/step${index + 1}.md`);
      expect(built.relative).toContain(`prompts/step${index + 1}.md`);
      for (const match of step.input.matchAll(/\b(?:[\w-]+\/)*[\w-]+\.(?:jsonl\.txt|md|csv|jsonl|json|txt|sh)\b/g)) {
        const name = match[0];
        const found = built.relative.some((path) => path === name || path.endsWith(`/${name}`));
        expect(found, `${step.tag}: ${name}`).toBe(true);
      }
    }
    expect(built.relative).toContain("prompts/own-app.md");
    // A prompt is what a person would type: short.
    for (const name of built.relative.filter((file) => file.startsWith("prompts/"))) expect(words(built.text(name).trim()), name).toBeLessThanOrEqual(90);
  });

  it("gives the page the start file's setup: three steps in the order of START-HERE, every file named is in the zip", () => {
    const start = built.text("START-HERE.md");
    const parts = start.split(/^## /m).filter((part) => /^\d\. /.test(part));
    expect(parts).toHaveLength(3);
    expect(kit.setup).toHaveLength(3);
    const joined = (kit.setup ?? []).join("\n");
    const order = ["project-instructions.md", "workspace/", "prompts/step1.md", "prompts/step5.md", "answers/expected.json", "answers/ANSWERS.md"];
    let at = -1;
    for (const name of order) {
      const next = joined.indexOf(name, at + 1);
      expect(next, name).toBeGreaterThan(at);
      at = next;
    }
    for (const match of joined.matchAll(/\b(?:[\w-]+\/)+[\w.-]+\.(?:md|csv|json|sh)\b/g)) {
      expect(built.relative.some((path) => path === match[0] || path.endsWith(`/${match[0]}`)), match[0]).toBe(true);
    }
    // Each page step opens with the title of its START-HERE step and names files that step names.
    (kit.setup ?? []).forEach((line, index) => {
      const part = parts[index] ?? "";
      expect(part.slice(3).split("\n")[0]?.startsWith(line.split(":")[0] ?? "?"), line).toBe(true);
      for (const match of line.matchAll(/\bprompts\/[\w.-]+\.md\b|\bproject-instructions\.md\b|\banswers\/[\w.-]+\.(?:md|json)\b/g)) expect(part, match[0]).toContain(match[0]);
    });
    for (const item of kit.contents) {
      for (const match of item.description.matchAll(/[\w-]+\.(?:md|txt|sh)\b/g)) {
        expect(built.relative.some((path) => path.endsWith(`/${match[0]}`) || path === match[0]), `${item.name}: ${match[0]}`).toBe(true);
      }
    }
    // The start file names the follow-up workshop only as the next one and points to Workshop 05 for data access.
    expect(start).toContain("workshops/audit-vorbereitung-mit-ki");
    expect(built.text("YOUR-SERVICES.md")).toContain("prompts/own-app.md");
  });

  it("names the five data files whose row counts the room compares against room.setup", () => {
    const line = String(built.expected["room.setup"]);
    const files = ["services.csv", "actions.csv", "checks.csv", "deployments.jsonl.txt", "checks-24h.jsonl.txt"];
    for (const file of files) {
      expect(line, file).toContain(`${file} `);
      expect(built.relative, file).toContain(`workspace/${file}`);
    }
  });
});

describe("Workshop 08 kit block, German against English", () => {
  it("has the same structure, files and figures in both pages", () => {
    const [a, b] = [de.kit!, en.kit!];
    expect(a.fileName).toBe("birkenhof-ship-kit-de.zip");
    expect(b.fileName).toBe("birkenhof-ship-kit.zip");
    expect(a.steps).toHaveLength(b.steps.length);
    expect(a.rules).toHaveLength(b.rules.length);
    expect(a.setup).toHaveLength(b.setup?.length ?? -1);
    expect(a.stats.map((stat) => stat.value)).toEqual(b.stats.map((stat) => stat.value));
    expect(a.contents.map((item) => item.name)).toEqual(b.contents.map((item) => item.name));
    a.steps.forEach((step, index) => {
      expect(Boolean(step.line), step.tag).toBe(Boolean(b.steps[index]?.line));
      expect(step.file, step.tag).toBe(b.steps[index]?.file);
      expect(step.input.match(/[\w-]+\/[\w.-]+|[\w-]+\.(?:md|csv|jsonl)/g)).toEqual(b.steps[index]?.input.match(/[\w-]+\/[\w.-]+|[\w-]+\.(?:md|csv|jsonl)/g));
    });
    expect(de.agenda.map((item) => item.minutes)).toEqual(en.agenda.map((item) => item.minutes));
    expect(de.materials.map((material) => material.role)).toEqual(en.materials.map((material) => material.role));
  });
});
