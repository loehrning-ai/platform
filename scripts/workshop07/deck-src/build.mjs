#!/usr/bin/env node
/**
 * Builds the Workshop 07 deck in two editions from one copy source, on the shared deck engine:
 *   packages/website/public/workshops/ursachen-mit-ki-finden/slides.html         (German)
 *   packages/website/public/workshops/ursachen-mit-ki-finden/en/slides.html      (English)
 *   packages/website/public/workshops/ursachen-mit-ki-finden/presenter.html      (German presenter view)
 *   packages/website/public/workshops/ursachen-mit-ki-finden/en/presenter.html   (English presenter view)
 * plus this deck's own runtime files lib/w07-world.js, lib/w07-fx.css, lib/fonts.css (sources next to this file).
 * Each edition has its own deck id ("<slug>", "<slug>:en"). P in the deck opens ./presenter.html next to the page.
 *
 * Words: deck-copy.json (de, en; the notes are the presenter notes: Time, Say, Students, Cue, Remember).
 * Facts: data.mjs, read from the two built kit zips. Takes: recording.mjs. World: views.mjs, w07-world.js.
 *
 * Usage (from the repository root):
 *   node scripts/workshop07/deck-src/build.mjs             writes the pages
 *   node scripts/workshop07/deck-src/build.mjs --check     writes nothing, exits 1 when a page differs
 *   node scripts/workshop07/deck-src/build.mjs --release   also fails while a take is missing
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { OUT_DIR, SLUG, deckData, kitFile } from "./data.mjs";
import { ACTS, APPENDIX_IDS, MAIN_TOTAL, SLIDES, actMinutes, esc, renderSlides } from "./slides.mjs";
import { fill } from "./motion.mjs";
import { loadMeasured, loadTakes, missingTakes } from "./recording.mjs";
import { plans } from "./views.mjs";
import { sprite } from "./parts.mjs";
import { wallData } from "./slides-past.mjs";
import { countDeck, parseHtml, tokensOf } from "./count-words.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "../../..");
export const EDITIONS = { de: "slides.html", en: "en/slides.html" };
const PRESENTERS = { de: "presenter.html", en: "en/presenter.html" };
const ROOT = { de: "./", en: "../" };
export const DECK_IDS = { de: SLUG, en: `${SLUG}:en` };
export const MAIN_SECONDS = 4500;
export const MAIN_SLIDES = 24;
export const NOTES_TOTAL = MAIN_SLIDES + APPENDIX_IDS.length;
export const MAX_WORDS = { main: 25, window: 60, appendix: 60 };
/** One edition's page may not grow past this (Workshop 05 is about 200 KB; the digest sample rides in slide 20). */
export const BYTE_BUDGET = 450_000;
/** The engine's fx list; glow is hard-coded Mennige and never used here. */
export const ENGINE_FX = ["fade", "none", "line", "move", "draw", "pop", "fly", "flip", "strike", "type", "blur", "arc", "travel", "dim", "zoom", "grow"];
/** The planted ticket appears on these slides only. */
export const PLANTED_SLIDES = ["sivec", "tools", "step3", "step4", "step5"];

export const BANNED = [
  /[\u2012-\u2015\u2192]/,
  /\b(by friday|bis freitag|freitag|friday|your boss|dein chef|chef|boss|urgent|dringend|countdown|deadline|game[- ]changer|seamless|nahtlos|magisch|revolution\w*|revolutionär\w*|leverage|unlock|empower|robust|delve|logo|score|punkte|vote|abstimm\w*|umfrage|poll|hände|hands up)\b/i,
  /\b(stamp|stempel)/i,
  /(\bnon-compliant|\bcompliant\b|konform\w*|Richtig!|Super\.|überrasch|surprise|\bfuer\b|\bPunkte\b)/i,
];
export const INTERNAL = ["/Users/", "/private/", "/tmp/", "mavengence", "facilitator/", "CLAUDE.md", "plans/", "scratchpad"];
const WORKSHOP = { de: "/workshops/ursachen-mit-ki-finden", en: "/en/workshops/ursachen-mit-ki-finden" };
/** This deck's own runtime files: source next to this file, target in lib/. */
const LIB = { "w07-world.js": "w07-world.js", "w07-fx.css": "w07-fx.css", "fonts.css": "fonts.css" };
/**
 * The act overlays: workshop-local files written straight into lib/ by the act owners (act 2 data, act 3 notes, act 4 system),
 * loaded after w07-world.js and w07-fx.css in this order. The build wires them and fails while one is missing.
 */
export const OVERLAYS = ["w07-data", "w07-notes", "w07-system"];

const copyAll = () => JSON.parse(readFileSync(path.join(HERE, "deck-copy.json"), "utf8"));

/** The world data the page carries: the series, the strata hatches, every slide's plan and the names of the four acts. */
function worldData(d, lang) {
  return { days: d.series.days, cut: d.series.cut, index: d.series.index, strata: d.strata.map((s) => ({ id: s.id, hatch: s.hatch, top: s.top, bot: s.bot })), plans: d.plans, acts: ACTS[lang], wall: wallData(d) };
}

/** One edition's page; written with "./" paths, moved one folder up for the English edition. */
export function buildEdition(lang, d = deckData(lang), takes = loadTakes(lang)) {
  const all = copyAll();
  const c = all[lang];
  d.vars = { ...d.vars, ...actMinutes() };
  if (d.vars.minutes * 60 !== MAIN_SECONDS) throw new Error(`${lang}: the main slides add up to ${d.vars.minutes} minutes`);
  d.plans = plans(d);
  if (c.notes.length !== NOTES_TOTAL || SLIDES.length !== NOTES_TOTAL) throw new Error(`${lang}: ${c.notes.length} notes for ${SLIDES.length} slides (want ${NOTES_TOTAL})`);
  const measured = loadMeasured();
  const sections = renderSlides(c, d, takes, measured);
  const other = lang === "de" ? "en" : "de";
  const notes = c.notes.map((note) => fill(note, d.vars));
  const html = `<!doctype html>
<html lang="${lang}" data-theme="light" data-deck-id="${DECK_IDS[lang]}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="theme-color" content="#EEF3F4" />
<title>${esc(c.htmlTitle)}</title>
<meta name="description" content="${esc(c.description)}" />
<link rel="alternate" hreflang="${other}" href="${lang === "de" ? "./en/slides.html" : "../slides.html"}" />
<link rel="icon" href="./assets/favicon.svg" />
<link rel="stylesheet" href="./lib/fonts.css" />
<link rel="stylesheet" href="./lib/engine.css" />
<link rel="stylesheet" href="./lib/w07-fx.css" />
${OVERLAYS.map((name) => `<link rel="stylesheet" href="./lib/${name}.css" />`).join("\n")}
<script src="./lib/deck-keys.js"></script>
<script src="./lib/deck-stage.js"></script>
</head>
<body>
<a class="skip-link" href="#deck">${esc(c.skip)}</a>
<a class="deck-back" href="${WORKSHOP[lang]}" aria-label="${esc(c.backLabel)}">${esc(c.back)}</a>
${sprite()}
<main aria-label="${esc(c.mainLabel)}">
<deck-stage id="deck" data-rotate-href="${WORKSHOP[lang]}" data-rotate-label="${esc(c.rotateLabel)}">
${sections.join("\n")}
</deck-stage>
</main>
<script type="application/json" id="speaker-notes">${JSON.stringify(notes).replace(/</g, "\\u003c")}</script>
<script type="application/json" id="w07-world-data">${JSON.stringify(worldData(d, lang)).replace(/</g, "\\u003c")}</script>
<script src="./lib/scenes.js"></script>
<script src="./lib/w07-world.js"></script>
${OVERLAYS.map((name) => `<script src="./lib/${name}.js"></script>`).join("\n")}
</body>
</html>
`;
  check(lang, html, sections, takes);
  return lang === "de" ? html : html.replace(/(src|href)="\.\/(assets|lib)\//g, `$1="${ROOT[lang]}$2/`);
}

const PRESENTER_COPY = {
  de: {
    title: "Referentenansicht · Ursachen mit KI finden · loehrning.ai", back: "Zurück zur Workshop-Seite", pos: "Folie 00 / 00",
    conn: "Nicht verbunden: Deck öffnen und P drücken", wait: "Warte auf das Deck", side: "Zeit und nächste Folie", slide: "Diese Folie",
    session: "Sitzung", next: "Nächste Folie", prev: "Zurück", forward: "Weiter", reset: "Von vorn (r)", timers: "Zeit neu starten",
    jump: "Springen zu", keys: "Pfeiltasten: Schritt. r oder Shift+R: Anfang. Esc: Anhang verlassen. Im Deck öffnet P diese Ansicht.",
  },
  en: {
    title: "Presenter view · Root cause analysis with AI · loehrning.ai", back: "Back to the workshop page", pos: "Slide 00 / 00",
    conn: "Not connected: open the deck and press P", wait: "Waiting for the deck", side: "Time and next slide", slide: "This slide",
    session: "Session", next: "Next slide", prev: "Back", forward: "Next", reset: "From the start (r)", timers: "Restart timers",
    jump: "Jump to", keys: "Arrow keys: step. r or Shift+R: start. Esc: leave the appendix. In the deck, P opens this view.",
  },
};

/** The presenter view next to each edition; lib/presenter.js reads ./slides.html for the notes. */
function presenterPage(lang) {
  const p = PRESENTER_COPY[lang];
  const up = ROOT[lang];
  return `<!doctype html>
<html lang="${lang}" data-deck-id="${DECK_IDS[lang]}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="theme-color" content="#f3f0e9" />
<meta name="robots" content="noindex" />
<title>${esc(p.title)}</title>
<link rel="icon" href="${up}assets/favicon.svg" />
<link rel="stylesheet" href="${up}lib/fonts.css" />
<link rel="stylesheet" href="${up}lib/presenter.css" />
<script src="${up}lib/presenter.js" defer></script>
</head>
<body data-slug="${DECK_IDS[lang]}">
<a class="deck-back" href="${WORKSHOP[lang]}" aria-label="${esc(p.back)}">Workshop</a>
<header class="pv-head">
  <span id="pv-pos" class="pv-pos">${esc(p.pos)}</span>
  <span id="pv-label" class="pv-label"></span>
  <span class="pv-sp"></span>
  <span id="pv-step" class="pv-step"></span>
  <span id="pv-conn" class="pv-conn" data-state="waiting" role="status" aria-live="polite">${esc(p.conn)}</span>
</header>
<main class="pv-grid" id="main">
  <section class="pv-notes" aria-labelledby="pv-title">
    <h1 id="pv-title">${esc(p.wait)}</h1>
    <p id="pv-plan" class="pv-time"></p>
    <div id="pv-note" class="pv-note"></div>
  </section>
  <aside class="pv-side" aria-label="${esc(p.side)}">
    <div class="pv-box"><h2>${esc(p.slide)}</h2><div id="pv-tslide" class="pv-big">0:00</div><div id="pv-tplan" class="pv-small"></div></div>
    <div class="pv-box"><h2>${esc(p.session)}</h2><div id="pv-tsess" class="pv-big">0:00</div><div id="pv-tpace" class="pv-small"></div></div>
    <div class="pv-box pv-next" id="pv-next">
      <h2>${esc(p.next)}</h2>
      <b id="pv-nlab"></b>
      <p id="pv-ntime"></p>
      <div class="pv-frame"><iframe id="pv-next-frame" src="./slides.html?preview=1" title="${esc(p.next)}" tabindex="-1" aria-hidden="true"></iframe></div>
    </div>
  </aside>
</main>
<footer class="pv-foot">
  <button type="button" id="pv-prev" class="pv-btn">${esc(p.prev)}</button>
  <button type="button" id="pv-forward" class="pv-btn">${esc(p.forward)}</button>
  <button type="button" id="pv-reset" class="pv-btn">${esc(p.reset)}</button>
  <button type="button" id="pv-return" class="pv-btn" hidden></button>
  <button type="button" id="pv-timer-reset" class="pv-btn">${esc(p.timers)}</button>
  <label class="pv-jump" for="pv-select"><span>${esc(p.jump)}</span><select id="pv-select"></select></label>
  <span class="pv-keys">${esc(p.keys)}</span>
</footer>
</body>
</html>
`;
}

const attrOf = (s, name) => new RegExp(`${name}="([^"]*)"`).exec(s.slice(0, s.indexOf(">")))?.[1];
const hasClass = (node, name) => (node.attrs?.class ?? "").split(/\s+/).includes(name);
const EXEMPT = ["qd", "qd-gloss", "prompt-body", "prompt-file", "fig", "out", "expect", "focus", "foot"];
/** Counted tokens under a node (exempt classes, svg and scripts skipped), every press at once. */
function tokensUnder(node) {
  if (node.text !== undefined) return tokensOf(node.text);
  if (["svg", "script", "style"].includes(node.tag)) return [];
  if (EXEMPT.some((x) => hasClass(node, x))) return [];
  return (node.children ?? []).flatMap(tokensUnder);
}
function find(node, test, out = []) {
  if (node.tag && test(node)) out.push(node);
  for (const child of node.children ?? []) find(child, test, out);
  return out;
}

/**
 * The kit file each slide shows, word for word from the zip: the one-sentence question on now, the project's instructions on
 * setup, the six live prompts, the withheld run on limits, the alert prompt's rule names on schedule, the first lines of the own check on yours.
 */
export const LIVE_PROMPTS = {
  now: "prompts/ask.md",
  setup: "project-instructions.md",
  step1: "prompts/step1.md",
  step2: "prompts/step2.md",
  step3: "prompts/step3.md",
  step4: "prompts/step4.md",
  step5: "prompts/step5.md",
  notes: "prompts/meetings.md",
  limits: "prompts/withheld.md",
  schedule: "prompts/on-alert.md",
  yours: "prompts/own-morning-check.md",
};
/** A prefix part shows at least this many characters of its file. */
export const PROMPT_PREFIX_MIN = 120;
const unescapeHtml = (t) => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const textOf = (node) => (node.text !== undefined ? node.text : (node.children ?? []).map(textOf).join(""));
/** Every [data-prompt] of a page with its slide id, its window (the nearest .cw, else the figure) and its text. */
function promptsOf(tree) {
  const out = [];
  const walk = (node, section, win) => {
    if (!node.tag) return;
    const cls = (node.attrs?.class ?? "").split(/\s+/);
    const sec = node.tag === "section" && cls.includes("slide") ? node.attrs.id : section;
    const w = cls.includes("cw") || cls.includes("w07-nx") ? node : win;
    if (node.attrs?.["data-prompt"] !== undefined) out.push({ node, section: sec, win: w });
    for (const child of node.children ?? []) walk(child, sec, w);
  };
  walk(tree, null, null);
  return out;
}
/** The names of the numbered rules of prompts/on-alert.md ("1. Name: ..."). */
const ruleNames = (text) => text.split("\n").filter((l) => /^\d\. /.test(l)).map((l) => /^\d\. ([^:]+):/.exec(l)?.[1]);
/**
 * Fails when a slide's prompt differs from its kit file, shows no file name in its window, or a slide lost or gained a
 * prompt: the deck can never show a text the participant does not find in the zip.
 */
export function checkPrompts(lang, html, file = (name) => kitFile(lang, name)) {
  const fail = (msg) => { throw new Error(`${lang}: ${msg}`); };
  const found = promptsOf(parseHtml(html));
  for (const { node, section, win } of found) {
    const name = node.attrs["data-prompt"], part = node.attrs["data-prompt-part"];
    const kit = file(name).replace(/\n$/, "");
    if (part === "full" || part === "prefix") {
      const shown = unescapeHtml(textOf(node));
      const same = part === "full" ? shown === kit : shown.length >= PROMPT_PREFIX_MIN && kit.startsWith(shown);
      if (!same) fail(`slide ${section} shows a prompt that differs from ${name}`);
    } else if (part === "rules") {
      const shown = find(node, (n) => n.tag === "li").map((li) => unescapeHtml(textOf((li.children ?? []).find((n) => n.tag === "span") ?? { text: "" })));
      if (JSON.stringify(shown) !== JSON.stringify(ruleNames(kit))) fail(`slide ${section} shows a prompt that differs from ${name}`);
    } else fail(`slide ${section}: data-prompt-part "${part}" is not full, prefix or rules`);
    const scope = win ?? node;
    const named = find(scope, (n) => n.attrs?.["data-prompt-file"] !== undefined).some((n) => unescapeHtml(textOf(n)).trim() === name);
    if (!named) fail(`slide ${section} shows ${name} without its file name`);
  }
  for (const [id, name] of Object.entries(LIVE_PROMPTS)) {
    const here = found.filter((p) => p.section === id).map((p) => p.node.attrs["data-prompt"]);
    if (here.length !== 1 || here[0] !== name) fail(`slide ${id} lost its prompt ${name}`);
  }
  const stray = found.find((p) => !(p.section in LIVE_PROMPTS));
  if (stray) fail(`slide ${stray.section} shows ${stray.node.attrs["data-prompt"]}, which no slide is bound to`);
}

export function check(lang, html, sections, takes) {
  const fail = (msg) => { throw new Error(`${lang}: ${msg}`); };
  const mains = sections.filter((s) => attrOf(s, "data-kind") === "main");
  const appendix = sections.filter((s) => attrOf(s, "data-kind") === "appendix");
  if (mains.length + appendix.length !== sections.length) fail("a slide has a data-kind other than main or appendix");
  const seconds = mains.reduce((sum, s) => sum + Number(attrOf(s, "data-seconds")), 0);
  if (mains.length !== MAIN_SLIDES || seconds !== MAIN_SECONDS || MAIN_TOTAL !== MAIN_SLIDES) fail(`${mains.length} main slides, ${seconds} s (want ${MAIN_SLIDES} and ${MAIN_SECONDS})`);
  // acts: every main slide carries data-act, the acts run 1 to 4 in order, each has slides, each has a name
  const acts = mains.map((s) => Number(attrOf(s, "data-act")));
  if (acts.some((a, i) => !Number.isInteger(a) || a < 1 || a > ACTS[lang].length || (i && a < acts[i - 1]))) fail(`data-act of the main slides is not 1 to ${ACTS[lang].length} in order: ${acts.join(",")}`);
  if (new Set(acts).size !== ACTS[lang].length || ACTS[lang].some((name) => !name)) fail("an act has no slide or no name");
  if (sections.some((s) => attrOf(s, "data-kind") === "appendix" && attrOf(s, "data-act") !== undefined)) fail("an appendix page carries data-act");
  if (new Set(mains.map((s) => attrOf(s, "data-agenda"))).size !== copyAll()[lang].agenda.length) fail("the agenda blocks of the slides are not the agenda of deck-copy.json");
  const notes = JSON.parse(/<script type="application\/json" id="speaker-notes">([\s\S]*?)<\/script>/.exec(html)[1].replace(/\\u003c/g, "<"));
  notes.forEach((note, i) => {
    if (!/^(\d\d|a\d) · .+\nTime: .+\nSay: .+\nStudents: .+\nCue: .+\nRemember: .+/s.test(note)) fail(`note ${i + 1} lacks the Time, Say, Students, Cue, Remember lines`);
    const min = Number(/\nTime: (\d+) min/.exec(note)?.[1]);
    if (min * 60 !== Number(attrOf(sections[i], "data-seconds"))) fail(`note ${i + 1} says ${min} min, the slide has ${attrOf(sections[i], "data-seconds")} s`);
  });
  // words: every press state of a main slide at most 25, the Claude window and an appendix page at most 60
  for (const slide of countDeck(html)) {
    const max = Math.max(...slide.states.map((tokens) => tokens.length));
    if (max > (slide.kind === "appendix" ? MAX_WORDS.appendix : MAX_WORDS.main)) fail(`${slide.id} shows ${max} words`);
  }
  for (const win of find(parseHtml(html), (n) => hasClass(n, "w07-cw"))) {
    const n = tokensUnder(win).length;
    if (n > MAX_WORDS.window) fail(`a Claude window shows ${n} words`);
  }
  // motion: engine fx only, counts in the engine's format and never down, no m:ss counts
  for (const [, fx] of html.matchAll(/data-fx="([^"]*)"/g)) if (!ENGINE_FX.includes(fx)) fail(`fx ${fx} is not in the engine's list`);
  for (const [, count] of html.matchAll(/data-count="([^"]*)"/g)) {
    const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?:,(\d))?$/.exec(count);
    if (!m || Number(m[1]) > Number(m[2])) fail(`data-count "${count}" is not "from,to,digits" counting up`);
  }
  if (/data-count-as=/.test(html)) fail("a count shown as m:ss");
  // takes: every replay label is the label recording.mjs gives
  const labels = new Set(Object.values(takes).map((t) => t.label));
  for (const [, label] of html.matchAll(/data-rec-label[^>]*>([^<]*)</g)) if (!labels.has(label.replace(/&amp;/g, "&"))) fail(`replay label "${label}" is not recording.mjs's`);
  // the planted ticket on its slides only
  sections.forEach((s) => {
    const id = attrOf(s, "id");
    const has = s.includes("T-0372");
    if (has !== PLANTED_SLIDES.includes(id) && attrOf(s, "data-kind") === "main") fail(`T-0372 ${has ? "on" : "missing from"} slide ${id}`);
    if (has && attrOf(s, "data-kind") !== "main") fail(`T-0372 on appendix ${id}`);
  });
  // words the deck never shows (slides only; recorded lines are outside the scan), dashes nowhere, no internal strings
  const withoutTakes = html.replace(/<(p|div)\b[^>]*class="[^"]*\bout\b[^"]*"[^>]*>[\s\S]*?<\/\1>/g, "").replace(/srcdoc="[^"]*"/g, "");
  const text = withoutTakes.replace(/<script type="application\/json" id="speaker-notes">[\s\S]*?<\/script>/, "").replace(/<script type="application\/json" id="w07-world-data">[\s\S]*?<\/script>/, "");
  for (const pattern of BANNED) {
    const hit = pattern.exec(text.replace(/<[^>]+>/g, " "));
    if (hit) fail(`banned ${JSON.stringify(hit[0])}`);
  }
  if (/[\u2012-\u2015]/.test(withoutTakes)) fail("a dash on a slide or in the notes");
  // a German short date ends in a period ("4.11."): a sentence period after it doubles it ("4.11.."), on a slide or in the notes
  const doubled = lang === "de" ? /\d\.\.(\s|$|["<])/.exec(withoutTakes.replace(/<[^>]+>/g, " ")) : null;
  if (doubled) fail(`a doubled period after a date: "${withoutTakes.replace(/<[^>]+>/g, " ").slice(Math.max(0, doubled.index - 30), doubled.index + 4)}"`);
  for (const needle of INTERNAL) if (html.toLowerCase().includes(needle.toLowerCase())) fail(`internal string ${needle}`);
  const denylist = (process.env.PUBLIC_NAME_DENYLIST ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  for (const name of denylist) if (html.toLowerCase().includes(name)) fail("a denylisted name is in the deck");
  checkPrompts(lang, html);
  const bytes = Buffer.byteLength(html);
  if (bytes > BYTE_BUDGET) fail(`${bytes} bytes, over the budget of ${BYTE_BUDGET}`);
}

function readIfPresent(file) {
  try {
    return readFileSync(file, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

function main() {
  const checkOnly = process.argv.includes("--check");
  if (process.argv.includes("--release")) {
    const missing = ["de", "en"].flatMap((lang) => missingTakes(lang).map((id) => `${lang}:${id}`));
    if (missing.length) {
      console.error(`release: no accepted take for ${missing.join(", ")}`);
      process.exit(1);
    }
  }
  const lost = OVERLAYS.flatMap((name) => [`${name}.js`, `${name}.css`]).filter((file) => readIfPresent(path.join(OUT_DIR, "lib", file)) === null);
  if (lost.length) {
    console.error(`missing overlay files in lib/: ${lost.join(", ")}`);
    process.exit(1);
  }
  const outputs = [
    ...Object.entries(EDITIONS).map(([lang, file]) => [file, buildEdition(lang)]),
    ...Object.entries(PRESENTERS).map(([lang, file]) => [file, presenterPage(lang)]),
    ...Object.entries(LIB).map(([src, file]) => [`lib/${file}`, readFileSync(path.join(HERE, src), "utf8")]),
  ];
  const drift = [];
  for (const [file, body] of outputs) {
    const target = path.join(OUT_DIR, file);
    if (readIfPresent(target) === body) continue;
    if (checkOnly) drift.push(file);
    else {
      mkdirSync(path.dirname(target), { recursive: true });
      writeFileSync(target, body);
      console.log(`wrote ${path.relative(REPO, target)} (${Buffer.byteLength(body)} bytes)`);
    }
  }
  if (drift.length) {
    console.error(`deck drift, run node scripts/workshop07/deck-src/build.mjs: ${drift.join(", ")}`);
    process.exit(1);
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
