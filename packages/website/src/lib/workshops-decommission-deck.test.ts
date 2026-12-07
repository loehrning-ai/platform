// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { countDeck } from "../../../../scripts/workshop09/deck-src/count-words.mjs";
import { answerKey, kitFacts, kitFile } from "../../../../scripts/workshop09/deck-src/data.mjs";
import { NONE_LABEL, labelsOf, loadTakes } from "../../../../scripts/workshop09/deck-src/recording.mjs";

/**
 * The Workshop 09 deck (both editions): 18 main slides for exactly 60 minutes and 13 appendix pages outside the arrow path.
 * Slide 2 is the real, sourced, dated case (abandoned CNAME targets, Guardio Labs, February 2024); the invented company comes
 * after it, and the planted object (messeplaner and its CNAME) shows on its own slides only. The five live slides share one
 * anatomy (the drawing, the Claude window with the prompt of the kit, the replay chip, the key line of the answer key). Tim
 * drives Claude; the room predicts on paper: no vote, no poll, no clock. Built by scripts/workshop09/deck-src/build.mjs
 * (`--check` there catches drift and holds the same rules plus the vendor and digit whitelists); this test reads the BUILT pages.
 */

const root = resolve(process.cwd(), "public", "workshops", "betrieb-kosten-stilllegung");
const flat = (text: string) => text.replace(/\s+/g, " ").trim();
const read = (file: string) => readFileSync(resolve(root, file), "utf8");

const MAIN_IDS = ["cover", "case", "company", "request", "host", "plan", "method", "paper", "facts", "setup", "step1", "step2", "step3", "step4", "step5", "limits", "measured", "takehome"];
const MINUTES = [2, 4, 3, 2, 2, 3, 3, 2, 3, 3, 5, 5, 4, 6, 5, 2, 3, 3];
const APPENDIX_IDS = ["a-quellen", "a-zahlen", "a-claude", "a-schluessel", "a-fall2024", "a-dns", "a-recht", "a-step1", "a-step2", "a-step3", "a-step4", "a-step5", "a-takes"];
const LIVE = ["step1", "step2", "step3", "step4", "step5"];
/** Main slides that may show the planted object; the case slide, the host and the closing slides never do. */
const PLANTED_MAIN = ["company", "method", ...LIVE];
const PLANTED_ANY = [...PLANTED_MAIN, "a-schluessel", "a-step1", "a-step2", "a-step3", "a-step4", "a-step5"];
const PARTS = [[1, 5], [6, 9], [10, 15], [16, 18]];

const EDITIONS = [
  { lang: "de" as const, file: "slides.html", deckId: "betrieb-kosten-stilllegung", none: NONE_LABEL.de, long: "26. Februar 2024", up: "./" },
  { lang: "en" as const, file: "en/slides.html", deckId: "betrieb-kosten-stilllegung:en", none: NONE_LABEL.en, long: "26 Feb 2024", up: "../" },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const key: any = answerKey();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const facts: any = kitFacts();
const plantedApp = String(key.x["planted.app"]);
const plantedName = String(key.x["planted.cname"]);

describe.each(EDITIONS)("W09 deck, $lang edition", (edition) => {
  const html = read(edition.file);
  const doc = new DOMParser().parseFromString(html, "text/html");
  const sections = Array.from(doc.querySelectorAll("deck-stage > section"));
  const main = sections.filter((s) => s.getAttribute("data-kind") === "main");
  const appendix = sections.filter((s) => s.getAttribute("data-kind") === "appendix");
  const byId = (id: string) => doc.getElementById(id) as HTMLElement;
  const textOf = (id: string) => flat(byId(id).textContent ?? "");
  const planted = (text: string) => text.includes(plantedApp) || text.includes(plantedName) || /messe\.birkenhof/i.test(text);

  it("has 18 main slides for exactly 3,600 seconds, four parts and 13 appendix pages with notes", () => {
    expect(doc.documentElement.lang).toBe(edition.lang);
    expect(doc.documentElement.dataset.deckId).toBe(edition.deckId);
    expect(main.map((s) => s.id)).toEqual(MAIN_IDS);
    expect(main.map((s) => Number(s.getAttribute("data-seconds")))).toEqual(MINUTES.map((m) => m * 60));
    expect(main.reduce((sum, s) => sum + Number(s.getAttribute("data-seconds")), 0)).toBe(3600);
    expect(main.map((s) => Number(s.getAttribute("data-act")))).toEqual(PARTS.flatMap(([from, to], i) => Array.from({ length: to - from + 1 }, () => i + 1)));
    expect(PARTS.map(([from, to]) => MINUTES.slice(from - 1, to).reduce((a, b) => a + b, 0))).toEqual([13, 11, 28, 8]);
    expect(appendix.map((s) => s.id)).toEqual(APPENDIX_IDS);
    const notes = JSON.parse(doc.getElementById("speaker-notes")?.textContent ?? "[]") as string[];
    expect(notes).toHaveLength(31);
    notes.forEach((note, i) => {
      for (const line of ["Time:", "Say:", "Students:", "Cue:", "Remember:"]) expect(note).toContain(line);
      expect(Number(/\nTime: (\d+) min/.exec(note)?.[1]) * 60, `note ${i + 1}`).toBe(Number(sections[i]?.getAttribute("data-seconds")));
    });
  });

  it("loads the shared key contract and the engine, one stylesheet of its own, and no script of its own", () => {
    const scripts = Array.from(doc.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    expect(scripts).toEqual(["deck-keys.js", "deck-stage.js", "geo.js", "globe.js", "scenes.js"].map((n) => `${edition.up}lib/${n}`));
    expect(Array.from(doc.querySelectorAll("script:not([src])")).every((s) => s.getAttribute("type") === "application/json")).toBe(true);
    const sheets = Array.from(doc.querySelectorAll('link[rel="stylesheet"]')).map((l) => (l.getAttribute("href") ?? "").split("/").pop());
    expect(sheets).toEqual(["fonts.css", "engine.css", "w09-fx.css"]);
  });

  it("opens with the globe family: the engine's spinning globe, the strip of lights as its own motion, the numeral outside the moving panel", () => {
    const cover = byId("cover");
    const globe = cover.querySelector("canvas[data-globe]");
    expect(globe).not.toBeNull();
    expect(globe?.hasAttribute("data-arc")).toBe(false);
    const num = cover.querySelector(".w9-num");
    expect(flat(num?.textContent ?? "")).toBe("09");
    expect(num?.closest(".w9-panel")).toBeNull();
    expect(cover.querySelectorAll(".w9-panel .w9-light").length).toBe(8);
  });

  it("puts the real, sourced, dated case on slide 2, then the invented company, the request and the host", () => {
    expect(main[1]?.id).toBe("case");
    const c = byId("case");
    const sources = facts.facts.case.sources as { outlet: string }[];
    expect(textOf("case")).toContain(facts.facts.case.organisation);
    expect(textOf("case")).toContain(sources.find((s) => s.outlet === "SecurityWeek")?.outlet);
    expect(Array.from(c.querySelectorAll("[data-fact]")).flatMap((n) => (n.getAttribute("data-fact") ?? "").split(/\s+/))).toEqual(expect.arrayContaining(["F1", "F2"]));
    const short = edition.lang === "de" ? "26.2.2024" : "26 Feb 2024";
    expect(textOf("case")).toContain(short);
    expect(textOf("case")).toContain(edition.lang === "de" ? "8.000" : "8,000");
    expect(textOf("company")).toMatch(edition.lang === "de" ? /erfunden/ : /invented/);
    expect(main.slice(1, 5).map((s) => s.id)).toEqual(["case", "company", "request", "host"]);
    // the case is told without blame, money, percentages or clock times (the build holds the full pattern)
    expect(textOf("case")).not.toMatch(/\d{1,2}:\d{2}|\d\s?%|[$€]|\b(eur|usd|schuld\w*|blame\w*)\b/i);
    expect(planted(textOf("case"))).toBe(false);
  });

  it("shows the planted object on exactly its slides", () => {
    for (const s of main) {
      const here = planted(flat(s.textContent ?? "")) || s.querySelector("[data-planted]") !== null;
      expect(here, s.id).toBe(PLANTED_MAIN.includes(s.id));
    }
    for (const s of appendix) {
      const here = planted(flat(s.textContent ?? "")) || s.querySelector("[data-planted]") !== null;
      if (here) expect(PLANTED_ANY, s.id).toContain(s.id);
    }
    for (const id of LIVE) expect(byId(id).querySelectorAll("[data-planted]").length, id).toBeGreaterThan(0);
    expect(textOf("company")).toContain(`${plantedApp} · ${plantedName}`);
    expect(plantedApp).toBe("messeplaner");
  });

  it("gives each live slide one anatomy: the drawing, the Claude window, the prompt, the replay chip and the key line", () => {
    for (const id of LIVE) {
      const s = byId(id);
      expect(s.querySelectorAll(".w9-live__art").length, id).toBe(1);
      expect(s.querySelectorAll(".cw").length, id).toBe(1);
      expect(s.querySelectorAll("[data-prompt]").length, id).toBe(1);
      expect(s.querySelectorAll("[data-prompt-file]").length, id).toBe(1);
      expect(s.querySelectorAll("[data-rec-label]").length, id).toBe(1);
      const line = s.querySelector(".expect[data-key-line]");
      expect(line?.getAttribute("data-key"), id).toBe(`room.${id}`);
      const name = line?.getAttribute("data-key") ?? "";
      expect(key.line[name], `${id} ${name}`).toBe(Number(line?.getAttribute("data-key-line")));
      const value = edition.lang === "en" ? key.x[`${name}_en`] ?? key.x[name] : key.x[name];
      expect(flat(line?.textContent ?? ""), `${id} ${name}`).toContain(flat(String(value)));
      expect(flat(line?.textContent ?? "")).toContain("answers/expected.json");
    }
  });

  it("reads every key line from the answer key, also on the case's return and the setup", () => {
    for (const line of Array.from(doc.querySelectorAll(".expect[data-key-line]"))) {
      const name = line.getAttribute("data-key") ?? "";
      expect(key.line[name], name).toBe(Number(line.getAttribute("data-key-line")));
    }
    expect(byId("takehome").querySelector(".expect")?.getAttribute("data-key")).toBe("room.case");
    expect(byId("setup").querySelector(".expect")?.getAttribute("data-key")).toBe("room.setup");
  });

  it("shows the project's three rules word for word from project-instructions.md, each cut to its first two sentences", () => {
    const rules = Array.from(byId("setup").querySelectorAll('[data-kit-file="project-instructions.md"] p')).map((p) => p.textContent ?? "");
    const kit = (kitFile(edition.lang, "project-instructions.md") as string).split("\n").filter((l) => /^\d+\.\s/.test(l));
    expect(kit).toHaveLength(3);
    expect(rules).toEqual(kit.map((rule) => rule.split(/(?<=\D\.)\s+/).slice(0, 2).join(" ")));
    rules.forEach((rule, index) => {
      expect(kit[index].startsWith(rule), rule).toBe(true);
      expect(rule.split(/(?<=\D\.)\s+/)).toHaveLength(2);
    });
  });

  it("binds every replay chip to a recording: its take's label, or the labelled empty state", () => {
    const labels = labelsOf(loadTakes(edition.lang), edition.lang) as Set<string>;
    const chips = Array.from(doc.querySelectorAll("[data-rec-label]"));
    expect(chips.length).toBe(LIVE.length * 2);
    for (const chip of chips) expect(labels.has(flat(chip.textContent ?? "")), chip.textContent ?? "").toBe(true);
    for (const id of LIVE) {
      const s = byId(id);
      const takes = s.querySelectorAll("[data-take]:not(.w9-take--none)").length;
      const chip = flat(s.querySelector("[data-rec-label]")?.textContent ?? "");
      if (takes === 0) expect(chip, id).toBe(edition.none);
      else expect(chip, id).toMatch(edition.lang === "de" ? /^Aufzeichnung .+ · .+ · Claude Code im Terminal, gleiche Dateien$/ : /^Recorded .+ · .+ · /);
    }
  });

  it("holds at most 25 visible words per press state of a main slide and 60 on an appendix page (the Claude window's prompt and answer are exempt)", () => {
    const slides = countDeck(html) as { id: string; kind: string; states: string[][] }[];
    expect(slides).toHaveLength(31);
    for (const slide of slides) {
      const limit = slide.kind === "appendix" ? 60 : 25;
      slide.states.forEach((tokens, press) => expect(tokens.length, `${slide.id} press ${press}`).toBeLessThanOrEqual(limit));
    }
  });

  it("asks nobody to vote: no poll, no vote, no clock, no counter, no form control, no countdown", () => {
    const withoutCode = new DOMParser().parseFromString(html, "text/html");
    withoutCode.querySelectorAll("script, style").forEach((node) => node.remove());
    const visible = withoutCode.documentElement.outerHTML;
    expect(doc.querySelectorAll("deck-stage input, deck-stage button, deck-stage select, deck-stage textarea, deck-stage form").length).toBe(0);
    expect(visible).not.toMatch(/\b(abstimm\w*|umfrage\w*|handzeichen|hand hoch|poll\w*|vote\w*|voting|raise your hand|show of hands|countdown|stoppuhr|timer|ticker)\b/i);
    expect(visible).not.toMatch(/\bdata-count="[^"]*\d+:\d\d/);
    expect(visible).not.toMatch(/[‒–—―→]/);
    expect(visible).not.toMatch(/\/Users\/|\/private\/|mavengence|CLAUDE\.md|plans\//i);
  });

  it("carries the page counter only, no footer sentence", () => {
    for (const s of sections) {
      expect(flat(s.querySelector(".foot__inv")?.textContent ?? ""), s.id).toBe("");
      expect(flat(s.querySelector(".foot__n")?.textContent ?? ""), s.id).not.toBe("");
    }
  });

  it("closes with the take-home and keeps every dated fact id known to the fact file", () => {
    expect(main.at(-1)?.id).toBe("takehome");
    const known = new Set([...facts.facts.vendor, ...facts.facts.case.facts, ...facts.facts.caseReserve.facts, ...facts.facts.eurostat.rows, ...facts.facts.surveys.rows].map((f: { id: string }) => f.id));
    for (const n of Array.from(doc.querySelectorAll("[data-fact]"))) for (const id of (n.getAttribute("data-fact") ?? "").split(/\s+/)) expect(known.has(id), id).toBe(true);
    expect(flat(doc.body.textContent ?? "")).not.toContain("{{");
  });
});
