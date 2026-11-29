// @vitest-environment jsdom
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { readZipText } from "./zip/read";
import { ROOT_CAUSE_WORKSHOP } from "./workshops-root-cause";

/**
 * The Workshop 07 deck (both editions): 18 main slides for 60 minutes in the registry's 15 agenda blocks, the real dated
 * case second, three appendix pages outside the arrow path and one note per slide. The ticket T-0372 is on slides 3, 8 and
 * 11 to 15 only. The six live slides each carry the Claude window, the prompt byte for byte as the built zip holds it, the
 * replay label (a recorded take or "not recorded yet", never a hand-written answer) and the kit line the room checks in
 * answers/expected.json, one at a time. Every press of a main slide shows at most 25 words, a Claude window and an appendix page at most 60;
 * nothing asks the room to vote, raise hands or watch a clock. Built by scripts/workshop07/deck-src/build.mjs, whose
 * `--check` holds the same rules on the source side.
 */

const slug = "ursachen-mit-ki-finden";
const root = resolve(process.cwd(), "public", "workshops", slug);
const runs = resolve(process.cwd(), "src", "lib", "demo-cases", slug, "claude-runs");
const recordedTakes = (() => {
  try {
    return readdirSync(runs).filter((file) => file.endsWith(".json")).length;
  } catch {
    return 0;
  }
})();

const MAIN_IDS = ["cover", "cloudflare", "sivec", "question", "host", "plan", "sources", "tools", "paper", "setup", "step1", "step2", "step3", "step4", "step5", "limits", "measured", "digest"];
const LIVE_IDS = ["setup", "step1", "step2", "step3", "step4", "step5"];
/** The prompt each slide shows, by the kit's prompts/<id>.md. */
const PROMPT_OF: Record<string, string> = { setup: "setup", step1: "step1", step2: "step2", step3: "step3", step4: "step4", step5: "step5", limits: "withheld" };
const TICKET_SLIDES = [3, 8, 11, 12, 13, 14, 15];
/**
 * The kit lines the room checks on each live slide, one visible at a time: step 3 has none (the room writes box 1 on paper,
 * no query has run yet), step 4 checks strip S3 (the suspect that holds) and then strip S4 (the Pareto segment).
 */
const KIT_LINES: Record<string, number> = { setup: 1, step1: 1, step2: 1, step3: 0, step4: 2, step5: 1 };
const SCRIPTS = ["deck-keys.js", "deck-stage.js", "scenes.js", "w07-world.js"];

const EDITIONS = [
  {
    lang: "de",
    file: "slides.html",
    deckId: slug,
    zip: "sivec-rca-kit-de.zip",
    zipRoot: "sivec-rca-kit-de/",
    none: "Noch nicht aufgezeichnet",
    rec: /^Aufzeichnung \d{1,2}\.\d{1,2}\.\d{4} · Claude [A-Z][a-z]+ \d+(\.\d+)? · Claude Code im Terminal, gleiche Dateien$/,
    check: "prüfe expected.json, Zeile",
    caseDates: [/18\.11\.2025/, /29\.11\.2026/],
    agenda: ROOT_CAUSE_WORKSHOP.de.agenda,
  },
  {
    lang: "en",
    file: "en/slides.html",
    deckId: `${slug}:en`,
    zip: "sivec-rca-kit.zip",
    zipRoot: "sivec-rca-kit/",
    none: "Not recorded yet",
    rec: /^Recorded \d{1,2} [A-Z][a-z]{2} \d{4} · Claude [A-Z][a-z]+ \d+(\.\d+)? · Claude Code in the terminal, same files$/,
    check: "check expected.json, line",
    caseDates: [/18 Nov 2025/, /29 Nov 2026/],
    agenda: ROOT_CAUSE_WORKSHOP.en.agenda,
  },
] as const;

const parse = (file: string) => new DOMParser().parseFromString(readFileSync(resolve(root, file), "utf8"), "text/html");

/* The word rule as build.mjs counts it: a token holds a letter or a digit; quotes, prompts, figures, recorded output and the
 * page counter are exempt; an element shows at press k when its data-step is at most k and its data-out above k. */
const EXEMPT = ["qd", "qd-gloss", "prompt-body", "fig", "out", "focus", "foot"];
const SKIP = new Set(["script", "style", "svg", "template", "noscript", "title", "footer"]);
const tokensOf = (text: string) => text.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token));
function visibleTokens(element: Element, step: number, out: string[] = []): string[] {
  if (SKIP.has(element.localName)) return out;
  if (EXEMPT.some((name) => element.classList.contains(name))) return out;
  const from = element.getAttribute("data-step");
  const until = element.getAttribute("data-out");
  if (from !== null && Number(from) > step) return out;
  if (until !== null && Number(until) <= step) return out;
  for (const node of Array.from(element.childNodes)) {
    if (node.nodeType === 3) out.push(...tokensOf(node.textContent ?? ""));
    else if (node.nodeType === 1) visibleTokens(node as Element, step, out);
  }
  return out;
}

describe.each(EDITIONS)("W07 deck, $lang edition", (edition) => {
  const doc = parse(edition.file);
  const sections = Array.from(doc.querySelectorAll("deck-stage > section"));
  const main = sections.filter((section) => section.getAttribute("data-kind") === "main");
  const byId = (id: string) => {
    const section = doc.getElementById(id);
    if (!section) throw new Error(`no slide ${id}`);
    return section;
  };
  const zipBytes = new Uint8Array(readFileSync(resolve(root, edition.zip)));
  const zipText = (path: string) => {
    const text = readZipText(zipBytes, `${edition.zipRoot}${path}`);
    if (text === null) throw new Error(`${edition.zip}: no ${path}`);
    return text;
  };

  it("has 18 main slides for 60 minutes, three appendix pages and one note per slide that names its minutes", () => {
    expect(doc.documentElement.lang).toBe(edition.lang);
    expect(doc.documentElement.dataset.deckId).toBe(edition.deckId);
    expect(main.map((section) => section.id)).toEqual(MAIN_IDS);
    expect(main.reduce((sum, section) => sum + Number(section.getAttribute("data-seconds")), 0)).toBe(3600);
    expect(sections.filter((section) => section.getAttribute("data-kind") === "appendix").map((section) => section.id)).toEqual(["a1", "a2", "a3"]);
    const notes = JSON.parse(doc.getElementById("speaker-notes")?.textContent ?? "[]") as string[];
    expect(notes).toHaveLength(sections.length);
    expect(notes).toHaveLength(21);
    notes.forEach((note, i) => {
      for (const line of ["\nTime: ", "\nSay: ", "\nStudents: ", "\nCue: ", "\nRemember: "]) expect(note).toContain(line);
      expect(Number(/\nTime: (\d+) min/.exec(note)?.[1]) * 60).toBe(Number(sections[i].getAttribute("data-seconds")));
    });
  });

  it("loads the shared key contract, the engine runtime and scenes, then the one W07 script", () => {
    const scripts = Array.from(doc.querySelectorAll("script[src]")).map((script) => script.getAttribute("src") ?? "");
    expect(scripts.map((src) => src.split("/").pop())).toEqual(SCRIPTS);
  });

  it("follows the registry agenda block by block, label and minutes", () => {
    const blocks: { label: string; minutes: number }[] = [];
    for (const section of main) {
      const label = section.getAttribute("data-agenda") ?? "";
      const minutes = Number(section.getAttribute("data-seconds")) / 60;
      const last = blocks.at(-1);
      if (last && last.label === label) last.minutes += minutes;
      else blocks.push({ label, minutes });
    }
    const registry = edition.agenda.filter((block) => block.mode !== "live").map((block) => ({ label: block.label, minutes: block.minutes }));
    expect(blocks).toEqual(registry);
  });

  it("opens with the real case second: Cloudflare, dated, with the date it was read", () => {
    const text = byId("cloudflare").textContent ?? "";
    expect(text).toContain("Cloudflare");
    for (const date of edition.caseDates) expect(text).toMatch(date);
    expect(main[1].id).toBe("cloudflare");
  });

  it("shows the ticket T-0372 on slides 3, 8 and 11 to 15 only", () => {
    const withTicket = sections.flatMap((section, i) => ((section.textContent ?? "").includes("T-0372") ? [i + 1] : []));
    expect(withTicket).toEqual(TICKET_SLIDES);
  });

  it("gives every live slide the Claude window, the world and its kit lines in answers/expected.json, one at a time", () => {
    const expectedLines = zipText("answers/expected.json").split("\n");
    for (const id of LIVE_IDS) {
      const section = byId(id);
      expect(section.querySelectorAll(".w07-cw"), id).toHaveLength(1);
      expect(section.querySelectorAll("svg.w07-world"), id).toHaveLength(1);
      expect(section.querySelectorAll(".w07-kit").length, id).toBeGreaterThanOrEqual(1);
      const kit = Array.from(section.querySelectorAll("[data-kit-line]"));
      expect(kit, id).toHaveLength(KIT_LINES[id]);
      for (const element of kit) {
        const line = Number(element.getAttribute("data-kit-line"));
        expect(element.textContent, id).toContain(`${edition.check} ${line}`);
        expect(expectedLines[line - 1], `${id}: expected.json line ${line}`).toMatch(/^\s*"[\w.]+": .+,?$/);
      }
      const steps = Number(section.getAttribute("data-step-total"));
      for (let press = 0; press <= steps; press += 1) {
        const shown = kit.filter((element) => Number(element.getAttribute("data-step")) <= press && Number(element.getAttribute("data-out") ?? Infinity) > press);
        expect(shown.length, `${id} press ${press}`).toBeLessThanOrEqual(1);
      }
    }
  });

  it("prints every prompt exactly as the built kit's prompts/<id>.md holds it", () => {
    const shown = Array.from(doc.querySelectorAll("pre[data-prompt]"));
    expect(shown.map((pre) => pre.closest("section")?.id)).toEqual(Object.keys(PROMPT_OF));
    for (const pre of shown) {
      const id = pre.getAttribute("data-prompt") ?? "";
      expect(PROMPT_OF[pre.closest("section")?.id ?? ""]).toBe(id);
      expect(pre.textContent).toBe(zipText(`prompts/${id}.md`).replace(/\n$/, ""));
    }
  });

  it("labels every replay as a dated recording or as not recorded yet, and writes no answer by hand", () => {
    const labels = Array.from(doc.querySelectorAll("[data-rec-label]")).map((label) => label.textContent ?? "");
    expect(labels.length).toBeGreaterThanOrEqual(LIVE_IDS.length + 1);
    for (const label of labels) expect(label === edition.none || edition.rec.test(label), label).toBe(true);
    if (recordedTakes === 0) {
      expect(new Set(labels)).toEqual(new Set([edition.none]));
      expect(doc.querySelectorAll(".w07-ans")).toHaveLength(0);
    }
  });

  it("shows at most 25 words per press on a main slide, 60 in a Claude window and on an appendix page", () => {
    for (const section of sections) {
      const steps = Number(section.getAttribute("data-step-total") ?? 0);
      const limit = section.getAttribute("data-kind") === "appendix" ? 60 : 25;
      for (let press = 0; press <= steps; press += 1) expect(visibleTokens(section, press).length, `${section.id} press ${press}`).toBeLessThanOrEqual(limit);
    }
    for (const win of Array.from(doc.querySelectorAll(".w07-cw"))) expect(visibleTokens(win, Number.POSITIVE_INFINITY).length).toBeLessThanOrEqual(60);
  });

  it("never asks the room to vote, raise hands or watch a clock, and keeps the banned words out", () => {
    const notes = doc.getElementById("speaker-notes")?.textContent ?? "";
    const text = `${sections.map((section) => section.textContent ?? "").join(" ")} ${notes}`;
    expect(text).not.toMatch(/\b(abstimm\w*|umfrage\w*|handzeichen|hand hoch|hände hoch|vote\w*|voting|poll\w*|hands up|raise (a|your) hand|show of hands|countdown|stoppuhr|stopwatch|timer)\b/i);
    expect(text).not.toMatch(/\b(konform\w*|compliant|freitag|friday|dringend|urgent|deadline|stempel|stamp\w*|score\w*|punkte)\b/i);
    expect(text).not.toMatch(/[–—]/);
    expect(doc.querySelectorAll("form, input, button[data-vote], [data-poll], [data-vote]")).toHaveLength(0);
    for (const counter of Array.from(doc.querySelectorAll("[data-count]"))) {
      const [from, to] = (counter.getAttribute("data-count") ?? "").split(",").map(Number);
      expect(to, "a count never runs down").toBeGreaterThanOrEqual(from);
      expect(counter.textContent ?? "").not.toMatch(/\b\d{1,2}:\d{2}\b/);
    }
  });
});
