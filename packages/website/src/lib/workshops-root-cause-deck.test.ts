// @vitest-environment jsdom
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { readZipText } from "./zip/read";
import { ROOT_CAUSE_WORKSHOP } from "./workshops-root-cause";

/**
 * The Workshop 07 deck (both editions), round 6: 25 main slides for 75 minutes in four parts (the case 10, then and now 19,
 * the search 28, the morning briefing 18) and the registry's 21 agenda blocks, the overview second and the real dated case third,
 * three appendix pages outside the arrow path and one note per slide. The ticket T-0372 is on slides 4, 10 and 13 to 17 only.
 * The live slides each carry the Claude window, the prompt byte for byte as the built zip holds it, the replay label (a
 * recorded take or "not recorded yet", never a hand-written answer) and the answer key line the room checks in
 * answers/expected.json, one at a time. Every press of a main slide shows at most 25 words, a Claude window and an appendix
 * page at most 60. The presenter walks through the case while the room follows. Built by
 * workshops/ursachen-mit-ki-finden/deck-src/build.mjs, whose `--check` holds the same rules on the
 * source side.
 */

const slug = "ursachen-mit-ki-finden";
const root = resolve(process.cwd(), "public", "workshops", slug);
const runs = resolve(process.cwd(), "content", "recordings", slug, "claude-runs");
const recordedTakes = (() => {
  try {
    return readdirSync(runs).filter((file) => file.endsWith(".json")).length;
  } catch {
    return 0;
  }
})();

/** Round 6 removed host, shift, paper and connect and added past, now and schedule; tools moved before plan. */
const MAIN_IDS = ["cover", "intro", "cloudflare", "sivec", "question", "silos", "past", "now", "sources", "tools", "plan", "setup", "step1", "step2", "step3", "step4", "step5", "notes", "limits", "digest", "health", "schedule", "loop", "yours", "closing"];
/** The minutes of each main slide, in deck order (4,500 s), and the part each belongs to (1 the case, 2 then and now, 3 the search, 4 the morning check). */
const MINUTES = [1, 1, 3, 3, 2, 3, 4, 4, 3, 3, 2, 3, 4, 3, 4, 5, 4, 3, 2, 4, 3, 3, 3, 5, 0];
const ACT_OF = [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4];
const ACT_MINUTES = [10, 19, 28, 18];
const ACT_NAMES = { de: ["Der Fall", "Früher und heute", "Die Suche", "Das Morgenbriefing"], en: ["The case", "Then and now", "The search", "The morning briefing"] } as const;
/** The live slides: setup, steps 1 to 5 and the meeting notes (the kit's prompts/meetings.md, the chain's last turn). */
const LIVE_IDS = ["setup", "step1", "step2", "step3", "step4", "step5", "notes"];
/** Copyable chat text, distinct from the project and scheduler setup. */
const PROMPT_OF: Record<string, string | readonly string[]> = {
  now: "prompts/ask.md", plan: "prompts/morning.md", setup: "prompts/look.md", step1: "prompts/step1.md", step2: "prompts/step2.md",
  step3: "prompts/step3.md", step4: "prompts/step4.md", step5: ["prompts/step5.md", "prompts/check-austria.md"], notes: "prompts/meetings.md",
  limits: "prompts/withheld.md", digest: "prompts/morning-11-04.md", schedule: "prompts/dig-in.md", yours: "prompts/my-setup.md",
};
/** The planted ticket: sivec, tools and steps 1 to 5 (slides 13 to 17 of the 25 main slides). */
const TICKET_SLIDES = [4, 10, 15, 16, 17];
/**
 * The answer key lines the room checks on each live slide, one visible at a time: step 3 has none (Claude names the number
 * that would rule out each suspect, and no query has run yet), step 4 checks the suspect that holds and then the Pareto
 * segment, the transcripts the day of the decision.
 */
const KIT_LINES: Record<string, number> = { setup: 1, step1: 1, step2: 1, step3: 0, step4: 2, step5: 1, notes: 1 };
const SCRIPTS = ["deck-keys.js", "deck-stage.js", "scenes.js", "w07-world.js", "w07-replay.js", "w07-cloudflare-controls.js", "w07-data.js", "w07-notes.js", "w07-system.js"];
/** The act overlays: workshop-local files, loaded after the engine and the world in this order. */
const OVERLAY_STYLES = ["w07-fx.css", "w07-data.css", "w07-notes.css", "w07-system.css"];

const EDITIONS = [
  {
    lang: "de",
    file: "slides.html",
    deckId: slug,
    zip: "sivec-rca-kit-de.zip",
    zipRoot: "sivec-rca-kit-de/",
    none: "",
    rec: /^Aufzeichnung \d{1,2}\.\d{1,2}\.\d{4} · Claude [A-Z][a-z]+ \d+(\.\d+)? · Claude Code im Terminal, gleiche Dateien$/,
    check: "Nachprüfen: ANSWERS.md,",
    caseDates: [/18\.11\.2025/, /29\.11\.2026/],
    agenda: ROOT_CAUSE_WORKSHOP.de.agenda,
  },
  {
    lang: "en",
    file: "en/slides.html",
    deckId: `${slug}:en`,
    zip: "sivec-rca-kit.zip",
    zipRoot: "sivec-rca-kit/",
    none: "",
    rec: /^Recorded \d{1,2} [A-Z][a-z]{2} \d{4} · Claude [A-Z][a-z]+ \d+(\.\d+)? · Claude Code in the terminal, same files$/,
    check: "Check: ANSWERS.md,",
    caseDates: [/18 Nov 2025/, /29 Nov 2026/],
    agenda: ROOT_CAUSE_WORKSHOP.en.agenda,
  },
] as const;

/**
 * The paper of rounds 1 to 5, gone in round 6: no sheet, no pen, no "write it down" for the room, and no paper/ file. Claude
 * still writes its prediction down; that is Claude's rule, not the room's task.
 */
const PAPER_WORDS = /Papier|\bpaper\b|Ursachenbogen|Quellenplan|Regelkarte|root cause sheet|source plan|\bsheets?\b|\bBogen\b|\bStift|\bpen\b|Dein erster Verdacht|Your first suspect|\bschreib (?:es |ihn |sie |deinen \w+ )?auf\b|\bwrite (?:it |them |your \w+ )?down\b/i;

const parse = (file: string) => new DOMParser().parseFromString(readFileSync(resolve(root, file), "utf8"), "text/html");

/* The word rule as build.mjs counts it: a token holds a letter or a digit; quotes, prompts, figures, recorded output, the answer-key line in a window and the
 * page counter are exempt; an element shows at press k when its data-step is at most k and its data-out above k. */
const EXEMPT = ["qd", "qd-gloss", "prompt-body", "prompt-file", "fig", "out", "expect", "focus", "foot"];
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

  it("has 25 main slides for 75 minutes, three appendix pages and one note per slide that names its minutes", () => {
    expect(doc.documentElement.lang).toBe(edition.lang);
    expect(doc.documentElement.dataset.deckId).toBe(edition.deckId);
    expect(main.map((section) => section.id)).toEqual(MAIN_IDS);
    expect(main.reduce((sum, section) => sum + Number(section.getAttribute("data-seconds")), 0)).toBe(4500);
    expect(main.map((section) => Number(section.getAttribute("data-seconds")) / 60)).toEqual(MINUTES);
    expect(sections.filter((section) => section.getAttribute("data-kind") === "appendix").map((section) => section.id)).toEqual(["a1", "a2", "a3"]);
    const notes = JSON.parse(doc.getElementById("speaker-notes")?.textContent ?? "[]") as string[];
    expect(notes).toHaveLength(sections.length);
    expect(notes).toHaveLength(28);
    // The registry's deck material names the same count of main slides.
    expect(ROOT_CAUSE_WORKSHOP[edition.lang].materials[0]?.label).toBe(`Deck · ${MAIN_IDS.length} ${edition.lang === "de" ? "Folien" : "slides"}`);
    notes.forEach((note, i) => {
      for (const line of ["\nTime: ", "\nSay: ", "\nStudents: ", "\nCue: ", "\nRemember: "]) expect(note).toContain(line);
      expect(Number(/\nTime: (\d+) min/.exec(note)?.[1]) * 60).toBe(Number(sections[i].getAttribute("data-seconds")));
    });
  });

  it("adds the co-brand to every page and the take-home close after the timed workshop", () => {
    for (const section of sections) {
      expect(section.querySelector(".w07-signature")?.textContent).toBe("loehrning.ai × Brainster");
    }
    expect(main.at(-1)?.id).toBe("closing");
    expect(byId("closing").getAttribute("data-seconds")).toBe("0");
    const links = Array.from(byId("closing").querySelectorAll(".stage a[href]"), (link) => link.getAttribute("href"));
    const path = "/workshops/ursachen-mit-ki-finden";
    expect(links).toEqual([
      `https://loehrning.ai${edition.lang === "en" ? "/en" : ""}${path}`,
      `https://loehrning.ai${path}/sivec-rca-kit${edition.lang === "de" ? "-de" : ""}.zip`,
    ]);
  });

  it("loads the shared key contract, the engine runtime and scenes, before the workshop-local programs", () => {
    const scripts = Array.from(doc.querySelectorAll("script[src]")).map((script) => script.getAttribute("src") ?? "");
    expect(scripts.map((src) => src.split("/").pop())).toEqual(SCRIPTS);
  });

  it("carries four parts: data-act 1 to 4 in order on every main slide, 10, 19, 28 and 18 minutes, the names in the world data", () => {
    expect(main.map((section) => Number(section.getAttribute("data-act")))).toEqual(ACT_OF);
    ACT_MINUTES.forEach((minutes, i) => {
      const seconds = main.filter((section) => Number(section.getAttribute("data-act")) === i + 1).reduce((sum, section) => sum + Number(section.getAttribute("data-seconds")), 0);
      expect(seconds / 60, `act ${i + 1}`).toBe(minutes);
    });
    expect(sections.filter((section) => section.getAttribute("data-kind") === "appendix").every((section) => !section.hasAttribute("data-act"))).toBe(true);
    const world = JSON.parse(doc.getElementById("w07-world-data")?.textContent ?? "{}") as { acts?: string[] };
    expect(world.acts).toEqual([...ACT_NAMES[edition.lang]]);
    // the page counter names the new total on every main slide
    main.forEach((section, i) => expect(section.querySelector(".foot__n")?.textContent).toBe(`${String(i + 1).padStart(2, "0")} / ${MAIN_IDS.length}`));
    // The overview slide names all four parts, so the chapter rail explains itself.
    const intro = byId("intro").textContent ?? "";
    for (const name of ACT_NAMES[edition.lang]) expect(intro, name).toContain(name);
  });

  it("marks the meeting notes as a live slide and wires the three act overlays after the engine and the world", () => {
    expect(byId("notes").classList.contains("slide--live")).toBe(true);
    const styles = Array.from(doc.querySelectorAll('link[rel="stylesheet"]')).map((link) => (link.getAttribute("href") ?? "").split("/").pop());
    expect(styles.filter((href) => OVERLAY_STYLES.includes(href ?? ""))).toEqual(OVERLAY_STYLES);
    for (const file of [...OVERLAY_STYLES.slice(1), "w07-data.js", "w07-notes.js", "w07-system.js"]) expect(readFileSync(resolve(root, "lib", file), "utf8"), file).toMatch(/^\/\* Owner: /);
  });

  it("carries the same investigation glyph from the overview into the search chapter rail", () => {
    const symbol = doc.querySelector("#w07-g-investigate path")?.getAttribute("d");
    expect(symbol).toBeTruthy();
    expect(byId("intro").querySelector('[data-big="2"] svg path')?.getAttribute("d")).toBe(symbol);
    expect(byId("setup").querySelector(".w07-rail .is-now use")?.getAttribute("href")).toBe("#w07-g-investigate");
  });

  it("follows the registry agenda block by block, label and minutes: 21 blocks, act 2 opening on then and now", () => {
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
    expect(blocks).toHaveLength(21);
    expect(byId("past").getAttribute("data-agenda")).toBe(registry[3]?.label);
    expect(byId("now").getAttribute("data-agenda")).toBe(registry[4]?.label);
  });

  it("opens with the overview, then the real case: Cloudflare, dated, with the date it was read", () => {
    const text = byId("cloudflare").textContent ?? "";
    expect(text).toContain("Cloudflare");
    for (const date of edition.caseDates) expect(text).toMatch(date);
    expect(main[1].id).toBe("intro");
    expect(main[2].id).toBe("cloudflare");
  });

  it("keeps the real case to three beats and gates the finding and recovery", () => {
    const slide = byId("cloudflare");
    expect(slide.getAttribute("data-step-total")).toBe("2");
    expect(Array.from(slide.querySelectorAll(".cf-rail button")).map((button) => button.getAttribute("data-cf-chapter"))).toEqual(["0", "1", "2"]);
    expect(slide.querySelector(".cf-hypotheses")?.getAttribute("data-step")).toBe("1");
    expect(slide.querySelector(".cf-hypotheses")?.getAttribute("data-out")).toBe("2");
    expect(slide.querySelector('[data-id="finding"]')?.getAttribute("data-step")).toBe("2");
    expect(slide.querySelector("#cf-tail-reveal rect")?.getAttribute("data-step")).toBe("2");
    expect(slide.querySelector("input, .cf-probe")).toBeNull();
  });

  it("shows the customer ticket (T-0372 in the kit) on slides 4, 10 and 15 to 17 only: steps 1 and 2 name no suspect yet", () => {
    const withTicket = sections.flatMap((section, i) => (section.querySelector("figure.w07-slip") ? [i + 1] : []));
    expect(withTicket).toEqual(TICKET_SLIDES);
  });

  it("gives every live slide the Claude window, the world and its answer key section in answers/ANSWERS.md, one at a time", () => {
    // a section name, not a line number: the answer key's lines move when a key is added, its sections do not
    const headings = zipText("answers/ANSWERS.md").split("\n").filter((line) => line.startsWith("## "));
    for (const id of LIVE_IDS) {
      const section = byId(id);
      expect(section.querySelectorAll(".w07-cw"), id).toHaveLength(1);
      expect(section.querySelectorAll("svg.w07-world"), id).toHaveLength(1);
      expect(section.querySelectorAll(".w07-kit").length, id).toBeGreaterThanOrEqual(1);
      const kit = Array.from(section.querySelectorAll("[data-kit-line]"));
      expect(kit, id).toHaveLength(KIT_LINES[id]);
      for (const element of kit) {
        const name = element.getAttribute("data-kit-line") ?? "";
        expect((element.textContent ?? "").replace(/\u00a0/g, " "), id).toContain(`${edition.check} ${name}`);
        expect(headings.some((heading) => heading.toLowerCase().includes(name.toLowerCase())), `${id}: ANSWERS.md has no section ${name}`).toBe(true);
      }
      const steps = Number(section.getAttribute("data-step-total"));
      for (let press = 0; press <= steps; press += 1) {
        const shown = kit.filter((element) => Number(element.getAttribute("data-step")) <= press && Number(element.getAttribute("data-out") ?? Infinity) > press);
        expect(shown.length, `${id} press ${press}`).toBeLessThanOrEqual(1);
      }
    }
  });

  it("prints every prompt exactly as the built kit holds it, under its file name", () => {
    const shown = Array.from(doc.querySelectorAll("[data-prompt]"));
    const expected = Object.entries(PROMPT_OF).flatMap(([id, files]) => [files].flat().map((file) => [id, file]));
    expect(shown.map((prompt) => [prompt.closest("section")?.id, prompt.getAttribute("data-prompt")])).toEqual(expected);
    for (const prompt of shown) {
      const file = prompt.getAttribute("data-prompt") ?? "";
      const id = prompt.closest("section")?.id ?? "";
      const kit = zipText(file).replace(/\n$/, "");
      expect(kit.trim().split(/\s+/).length, `${id} chat prompt`).toBeLessThanOrEqual(20);
      expect(prompt.getAttribute("data-prompt-part"), id).toBe("full");
      expect(prompt.textContent, id).toBe(kit);
      const scope = prompt.closest(".cw, .w07-nx, [data-prompt-context]") ?? prompt.closest(".w07-prompt");
      const names = Array.from(scope?.querySelectorAll("[data-prompt-file]") ?? []).map((el) => (el.textContent ?? "").trim());
      expect(names, id).toContain(file);
    }
  });

  it("labels every replay as a dated recording or leaves the label empty while nothing is recorded, and writes no answer by hand", () => {
    const labels = Array.from(doc.querySelectorAll("[data-rec-label]")).map((label) => label.textContent ?? "");
    // steps 1 to 5, the notes and the withheld run carry one; the setup slide shows the project's instructions, no turn
    expect(labels.length).toBeGreaterThanOrEqual(LIVE_IDS.length);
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

  it("leaves the room out of the performance and keeps the retired Python briefing out of the deck", () => {
    const notes = doc.getElementById("speaker-notes")?.textContent ?? "";
    const text = `${sections.map((section) => section.textContent ?? "").join(" ")} ${notes}`;
    expect(text).not.toMatch(/\b(abstimm\w*|umfrage\w*|vote\w*|voting|poll\w*|countdown|stoppuhr|stopwatch|timer)\b/i);
    expect(text).not.toMatch(/\b(sag (?:sie |es )?laut|say (?:it |them )?out loud|handzeichen|show of hands|hands up|daily_digest\.py|prompts\/on-alert\.md)\b/i);
    for (const activity of notes.matchAll(/Students: ([^\\\n]+)/g)) expect(activity[1]).toMatch(/^(?:Zuhören|Listen)\./);
    expect(text).not.toMatch(PAPER_WORDS);
    expect(doc.querySelectorAll(".w07-psheet, [data-sheet], a[href*='paper/']")).toHaveLength(0);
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
