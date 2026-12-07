#!/usr/bin/env node
/**
 * Builds the Workshop 09 deck in two editions from one copy source, on the shared deck engine:
 *   packages/website/public/workshops/betrieb-kosten-stilllegung/slides.html         (German)
 *   packages/website/public/workshops/betrieb-kosten-stilllegung/en/slides.html      (English)
 *   packages/website/public/workshops/betrieb-kosten-stilllegung/presenter.html      (German presenter view)
 *   packages/website/public/workshops/betrieb-kosten-stilllegung/en/presenter.html   (English presenter view)
 * plus this deck's own runtime file lib/w09-fx.css and lib/fonts.css (sources next to this file). The engine files in lib/
 * come from scripts/workshops/deck-engine/ (sync-deck-engine.mjs), lib/deck-keys.js from sync-deck-keys.mjs.
 * Each edition has its own deck id ("<slug>", "<slug>:en"). P in the deck opens ./presenter.html next to the page.
 *
 * Words: deck-copy.json (de, en; the notes are the presenter notes: Time, Say, Students, Cue, Remember).
 * Facts: data.mjs, read from the two built kit zips and kit-facts.json. Takes: recording.mjs.
 *
 * Usage (from the repository root):
 *   node scripts/workshop09/deck-src/build.mjs             writes the pages
 *   node scripts/workshop09/deck-src/build.mjs --check     writes nothing, exits 1 when a page differs
 *   node scripts/workshop09/deck-src/build.mjs --release   also fails while a take is missing
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { OUT_DIR, SLUG, deckData, kitFile, longDate } from "./data.mjs";
import { APPENDIX_IDS, MAIN_TOTAL, PARTS, SLIDES, esc, partMinutes, renderSlides } from "./slides.mjs";
import { fill } from "./motion.mjs";
import { labelsOf, loadMeasured, loadTakes, missingTakes } from "./recording.mjs";
import { countDeck, parseHtml, tokensOf } from "./count-words.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "../../..");
export const EDITIONS = { de: "slides.html", en: "en/slides.html" };
const PRESENTERS = { de: "presenter.html", en: "en/presenter.html" };
const ROOT = { de: "./", en: "../" };
export const DECK_IDS = { de: SLUG, en: `${SLUG}:en` };
export const MAIN_SECONDS = 3600;
export const MAIN_SLIDES = 18;
export const NOTES_TOTAL = MAIN_SLIDES + APPENDIX_IDS.length;
export const MAX_WORDS = { main: 25, window: 60, appendix: 60 };
/** A drawing label (.fig) holds at most this many words, unless it is .fig-data (a file's lines, a table, a recorded label). */
export const MAX_FIG_WORDS = 4;
/** One edition's page may not grow past this (the heaviest slides are the five live windows and the thirteen appendix pages). */
export const BYTE_BUDGET = 260_000;
/** The engine's fx list; glow is hard-coded Mennige and never used here. */
export const ENGINE_FX = ["fade", "none", "line", "move", "draw", "pop", "fly", "flip", "strike", "type", "blur", "arc", "travel", "dim", "zoom", "grow"];
/** The planted object (messeplaner and its CNAME) appears on these slides only. */
export const PLANTED_SLIDES = ["company", "method", "step1", "step2", "step3", "step4", "step5", "a-schluessel", "a-step1", "a-step2", "a-step3", "a-step4", "a-step5"];

export const BANNED = [
  /[\u2012-\u2015\u2192]/,
  /\b(by friday|bis freitag|freitag|friday|your boss|dein chef|chef|boss|urgent|dringend|countdown|timer|stoppuhr|deadline|game[- ]changer|seamless|nahtlos|magisch|revolution\w*|revolutionär\w*|leverage|unlock|empower|robust|delve|logo|score|punkte|vote|voting|abstimm\w*|umfrage|poll|hände|hands up|handzeichen|show of hands)\b/i,
  /\b(stamp|stempel)/i,
  /(\bnon-compliant|\bcompliant\b|konform\w*|Richtig!|\bSuper\.|überrasch|surprise|\bfuer\b|\bPunkte\b)/i,
];
export const INTERNAL = ["/Users/", "/private/", "/tmp/", "mavengence", "facilitator/", "CLAUDE.md", "plans/", "scratchpad"];
/** Identifier shapes of private services never appear on a page. Private names go through PUBLIC_NAME_DENYLIST in the shell, never into this file. */
export const LEAK = [/team_[A-Za-z0-9]{20,}|trig_[0-9A-Za-z]+|env_[0-9A-Za-z]{10,}|\bC0[A-Z0-9]{9}\b|\b3[0-9]{11}\b/];
/** Vendor and product names stay off the main slides; the case slide names its own sources, the appendix names its sources. */
export const VENDOR_NAMES = /\b(Vercel|Supabase|Cloudflare|GitHub|GitLab|Google|AWS|Amazon|Terraform|Azure|Anthropic|OpenAI|Docker|Kubernetes)\b/;
const VENDOR_OK = new Set(["case"]);
/** Words slide 2 never carries: weekdays, clock times, money, blame (the case is told without a person to blame). */
export const CASE_BANNED = /\b(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b|\d{1,2}:\d{2}|\d\s?%|[$€]|\b(usd|eur|dollar|euro)\b|\b(schuld\w*|versag\w*|nachlässig\w*|dumm\w*|blame\w*|fault|careless\w*|stupid|negligen\w*|idiot\w*)\b/i;
/** The numbers a main slide may print besides the answer key's values and the dates of the facts (each one has its source). */
export const LITERAL_NUMBERS = new Set([
  "09", // this workshop
  "08", // the neighbour workshop on shipping and monitoring (host slide)
  "1", "2", "3", "4", "5", // the five steps, the plan's numbers, the fact cards "1 / 3"
]);

/** This deck's own runtime files: source next to this file, target in lib/. */
const LIB = { "w09-fx.css": "w09-fx.css", "fonts.css": "fonts.css" };

const copyAll = () => JSON.parse(readFileSync(path.join(HERE, "deck-copy.json"), "utf8"));

/** The values of the recording run for {{measured.x}}; none while nothing is recorded. */
function measuredValues(m) {
  return m ? { "measured.accepted": m.accepted, "measured.rejected": m.rejected, "measured.matched": m.matched } : {};
}

/** One edition's page; written with "./" paths, moved one folder up for the English edition. */
export function buildEdition(lang, measured = loadMeasured(), takes = loadTakes(lang)) {
  const all = copyAll();
  const c = all[lang];
  const d = deckData(lang, measuredValues(measured));
  const vars = partMinutes();
  if (vars.minutes * 60 !== MAIN_SECONDS) throw new Error(`${lang}: the main slides add up to ${vars.minutes} minutes`);
  if (c.notes.length !== NOTES_TOTAL || SLIDES.length !== NOTES_TOTAL) throw new Error(`${lang}: ${c.notes.length} notes for ${SLIDES.length} slides (want ${NOTES_TOTAL})`);
  if (c.agenda.length !== MAIN_SLIDES) throw new Error(`${lang}: ${c.agenda.length} agenda entries (want ${MAIN_SLIDES})`);
  const sections = renderSlides(c, d, takes, measured);
  const other = lang === "de" ? "en" : "de";
  const notes = c.notes.map((note) => fill(d.fill(note), vars));
  const html = `<!doctype html>
<html lang="${lang}" data-theme="light" data-deck-id="${DECK_IDS[lang]}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="theme-color" content="#F3F0E9" />
<title>${esc(c.htmlTitle)}</title>
<meta name="description" content="${esc(c.description)}" />
<link rel="alternate" hreflang="${other}" href="${lang === "de" ? "./en/slides.html" : "../slides.html"}" />
<link rel="icon" href="./assets/favicon.svg" />
<link rel="stylesheet" href="./lib/fonts.css" />
<link rel="stylesheet" href="./lib/engine.css" />
<link rel="stylesheet" href="./lib/w09-fx.css" />
<script src="./lib/deck-keys.js"></script>
<script src="./lib/deck-stage.js"></script>
</head>
<body>
<a class="skip-link" href="#deck">${esc(c.skip)}</a>
<a class="deck-back w09-back" href="${WORKSHOP[lang]}" aria-label="${esc(c.backLabel)}" title="${esc(c.backLabel)}">${esc(c.back)}</a>
<main aria-label="${esc(c.mainLabel)}">
<deck-stage id="deck" data-rotate-href="${WORKSHOP[lang]}" data-rotate-label="${esc(c.rotateLabel)}">
${sections.join("\n")}
</deck-stage>
</main>
<script type="application/json" id="speaker-notes">${JSON.stringify(notes).replace(/</g, "\\u003c")}</script>
<script src="./lib/geo.js"></script>
<script src="./lib/globe.js"></script>
<script src="./lib/scenes.js"></script>
</body>
</html>
`;
  check(lang, html, sections, takes, d);
  return lang === "de" ? html : html.replace(/(src|href)="\.\/(assets|lib)\//g, `$1="${ROOT[lang]}$2/`);
}

const WORKSHOP = { de: `/workshops/${SLUG}`, en: `/en/workshops/${SLUG}` };

const PRESENTER_COPY = {
  de: {
    title: "Referentenansicht · Apps stilllegen: Kosten, Sicherheit und Rückweg · loehrning.ai", back: "Zurück zur Workshop-Seite", pos: "Folie 00 / 00",
    conn: "Nicht verbunden: Deck öffnen und P drücken", wait: "Warte auf das Deck", side: "Zeit und nächste Folie", slide: "Diese Folie",
    session: "Sitzung", next: "Nächste Folie", prev: "Zurück", forward: "Weiter", reset: "Von vorn (r)", timers: "Zeit neu starten",
    jump: "Springen zu", keys: "Pfeiltasten: Schritt. r oder Shift+R: Anfang. Esc: Anhang verlassen. Im Deck öffnet P diese Ansicht.",
  },
  en: {
    title: "Presenter view · Shutting down apps: cost, safety and the way back · loehrning.ai", back: "Back to the workshop page", pos: "Slide 00 / 00",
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
// text a reader sees on a slide: no script, style or svg, and no .out blocks (parseHtml leaves script and style bodies out)
const shownText = (node) => {
  if (node.text !== undefined) return node.text;
  if (["script", "style", "svg"].includes(node.tag)) return " ";
  if ((node.tag === "p" || node.tag === "div") && (node.attrs?.class ?? "").split(/\s+/).includes("out")) return " ";
  return (node.children ?? []).map(shownText).join(" ");
};
const textOf = (node) => (node.text !== undefined ? node.text : (node.children ?? []).map(textOf).join(" "));
const unescapeHtml = (t) => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const verbatim = (node) => (node.text !== undefined ? node.text : (node.children ?? []).map(verbatim).join(""));

/** The exact chat text each slide shows (build.mjs holds it to the zip byte for byte). */
export const LIVE_PROMPTS = {
  step1: ["prompts/step1.md"], step2: ["prompts/step2.md"], step3: ["prompts/step3.md"], step4: ["prompts/step4.md"], step5: ["prompts/step5.md"],
  "a-step1": ["prompts/step1.md"], "a-step2": ["prompts/step2.md"], "a-step3": ["prompts/step3.md"], "a-step4": ["prompts/step4.md"], "a-step5": ["prompts/step5.md"],
};
/** Every [data-prompt] with its slide id and the Claude window around it. */
function promptsOf(tree) {
  const out = [];
  const walk = (node, section, win) => {
    if (!node.tag) return;
    const cls = (node.attrs?.class ?? "").split(/\s+/);
    const sec = node.tag === "section" && cls.includes("slide") ? node.attrs.id : section;
    const w = cls.includes("cw") ? node : win;
    if (node.attrs?.["data-prompt"] !== undefined) out.push({ node, section: sec, win: w });
    for (const child of node.children ?? []) walk(child, sec, w);
  };
  walk(tree, null, null);
  return out;
}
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
    if (part !== "full" || unescapeHtml(verbatim(node)) !== kit) fail(`slide ${section} does not show the full prompt from ${name}`);
    const scope = win ?? node;
    const named = find(scope, (n) => n.attrs?.["data-prompt-file"] !== undefined).some((n) => unescapeHtml(verbatim(n)).trim() === name);
    if (!named) fail(`slide ${section} shows ${name} without its file name`);
  }
  for (const [id, names] of Object.entries(LIVE_PROMPTS)) {
    const here = found.filter((p) => p.section === id).map((p) => p.node.attrs["data-prompt"]);
    if (JSON.stringify(here) !== JSON.stringify(names)) fail(`slide ${id} lost or reordered its prompt(s): ${names}`);
  }
  const stray = found.find((p) => !(p.section in LIVE_PROMPTS));
  if (stray) fail(`slide ${stray.section} shows ${stray.node.attrs["data-prompt"]}, which no slide is bound to`);
}

const digitRuns = (s) => String(s).match(/\d+/g) ?? [];
/** The numbers a main slide may print: the answer key's values, the dates of the facts, the read date and the literals above. */
function allowedNumbers(d) {
  const set = new Set(LITERAL_NUMBERS);
  for (const v of Object.values(d.values)) for (const n of digitRuns(Array.isArray(v) ? v.join(" ") : v)) set.add(n);
  for (const n of digitRuns(d.read)) set.add(String(Number(n)));
  for (const v of Object.values(d.values)) for (const n of digitRuns(v)) set.add(String(Number(n)));
  for (const s of d.facts.facts.case.sources) for (const n of digitRuns(s.published ?? "")) set.add(String(Number(n)));
  for (const n of digitRuns(d.facts.facts.case.reportDate)) set.add(String(Number(n)));
  // the case's own count, as its first source quotes it ("over 8,000 domains", fact F1)
  for (const n of digitRuns(d.fact("F1").quote)) set.add(String(Number(n)));
  // the page dates of the vendor facts a slide tags
  for (const f of d.facts.facts.vendor) for (const n of digitRuns(/^\d{4}-\d{2}-\d{2}/.test(f.pageDate ?? "") ? f.pageDate : "")) set.add(String(Number(n)));
  return set;
}

export function check(lang, html, sections, takes, d = deckData(lang)) {
  const fail = (msg) => { throw new Error(`${lang}: ${msg}`); };
  const mains = sections.filter((s) => attrOf(s, "data-kind") === "main");
  const appendix = sections.filter((s) => attrOf(s, "data-kind") === "appendix");
  if (mains.length + appendix.length !== sections.length) fail("a slide has a data-kind other than main or appendix");
  const seconds = mains.reduce((sum, s) => sum + Number(attrOf(s, "data-seconds")), 0);
  if (mains.length !== MAIN_SLIDES || seconds !== MAIN_SECONDS || MAIN_TOTAL !== MAIN_SLIDES) fail(`${mains.length} main slides, ${seconds} s (want ${MAIN_SLIDES} and ${MAIN_SECONDS})`);
  if (attrOf(sections[1], "id") !== "case") fail("slide 2 is not the real case");
  const parts = mains.map((s) => Number(attrOf(s, "data-act")));
  if (parts.join(",") !== PARTS.join(",")) fail(`the parts of the main slides are not ${PARTS.join(",")}: ${parts.join(",")}`);
  if (new Set(mains.map((s) => attrOf(s, "data-agenda"))).size !== copyAll()[lang].agenda.length) fail("the agenda blocks of the slides are not the agenda of deck-copy.json");
  const notes = JSON.parse(/<script type="application\/json" id="speaker-notes">([\s\S]*?)<\/script>/.exec(html)[1].replace(/\\u003c/g, "<"));
  notes.forEach((note, i) => {
    if (!/^(\d\d|a\d+) · .+\nTime: .+\nSay: .+\nStudents: .+\nCue: .+\nRemember: .+/s.test(note)) fail(`note ${i + 1} lacks the Time, Say, Students, Cue, Remember lines`);
    const min = Number(/\nTime: (\d+) min/.exec(note)?.[1]);
    if (min * 60 !== Number(attrOf(sections[i], "data-seconds"))) fail(`note ${i + 1} says ${min} min, the slide has ${attrOf(sections[i], "data-seconds")} s`);
  });
  if (/\{\{|\}\}/.test(html)) fail(`an unfilled placeholder: ${/.{0,30}\{\{.{0,40}/.exec(html)?.[0]}`);
  // words: every press state of a main slide at most 25, the Claude window and an appendix page at most 60
  for (const slide of countDeck(html)) {
    const max = Math.max(...slide.states.map((tokens) => tokens.length));
    if (max > (slide.kind === "appendix" ? MAX_WORDS.appendix : MAX_WORDS.main)) fail(`${slide.id} shows ${max} words`);
  }
  const tree = parseHtml(html);
  for (const win of find(tree, (n) => hasClass(n, "cw"))) {
    const n = tokensUnder(win).length;
    if (n > MAX_WORDS.window) fail(`a Claude window shows ${n} words`);
  }
  // drawing labels: at most four words, unless they are the lines of a file, a table or a recorded label
  const insideCw = (node, stack) => stack.some((a) => hasClass(a, "cw"));
  const figs = [];
  const walkFigs = (node, stack) => {
    if (!node.tag) return;
    if (hasClass(node, "fig") && !hasClass(node, "fig-data") && !insideCw(node, stack) && !stack.some((a) => hasClass(a, "fig-data") || hasClass(a, "fig"))) figs.push(node);
    for (const child of node.children ?? []) walkFigs(child, [...stack, node]);
  };
  walkFigs(tree, []);
  for (const f of figs) {
    const words = tokensOf(textOf(f));
    if (words.length > MAX_FIG_WORDS) fail(`a drawing label holds ${words.length} words (at most ${MAX_FIG_WORDS}): "${words.join(" ")}"`);
  }
  // motion: engine fx only, counts in the engine's format and never down, no m:ss counts
  for (const [, fx] of html.matchAll(/data-fx="([^"]*)"/g)) if (!ENGINE_FX.includes(fx)) fail(`fx ${fx} is not in the engine's list`);
  for (const [, count] of html.matchAll(/data-count="([^"]*)"/g)) {
    const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?:,(\d))?$/.exec(count);
    if (!m || Number(m[1]) > Number(m[2])) fail(`data-count "${count}" is not "from,to,digits" counting up`);
  }
  if (/data-count-as=/.test(html)) fail("a count shown as m:ss");
  // takes: every replay label is the label recording.mjs gives
  const labels = labelsOf(takes, lang);
  const chips = [...html.matchAll(/data-rec-label[^>]*>([^<]*)</g)];
  for (const [, label] of chips) if (!labels.has(label.replace(/&amp;/g, "&"))) fail(`replay label "${label}" is not recording.mjs's`);
  const liveMains = ["step1", "step2", "step3", "step4", "step5"];
  for (const id of [...liveMains, ...liveMains.map((x) => `a-${x}`)]) {
    const s = sections.find((x) => attrOf(x, "id") === id);
    if (!s || !s.includes("data-rec-label")) fail(`slide ${id} has no replay chip`);
    if (!s.includes("data-key-line")) fail(`slide ${id} has no key line of the answer key`);
  }
  // the planted object (messeplaner and its CNAME) on its slides only
  sections.forEach((s) => {
    const id = attrOf(s, "id");
    const body = s.replace(/<(p|div)\b[^>]*class="[^"]*\bout\b[^"]*"[^>]*>[\s\S]*?<\/\1>/g, "");
    const has = body.includes(d.planted) || body.includes(d.plantedName) || /messe\.birkenhof/i.test(body);
    const allowedHere = PLANTED_SLIDES.includes(id), required = allowedHere && attrOf(s, "data-kind") === "main";
    if (has && !allowedHere) fail(`the planted object on slide ${id}`);
    if (!has && required) fail(`the planted object missing from slide ${id}`);
  });
  // the five live slides show the planted chip; no slide before the setup shows a prompt, a vote or a poll
  for (const id of liveMains) if (!sections.find((x) => attrOf(x, "id") === id)?.includes(`data-planted`)) fail(`slide ${id} lacks the planted chip`);
  // words the deck never shows (slides only; recorded lines are outside the scan), dashes nowhere, no internal strings
  const withoutTakes = html.replace(/<(p|div)\b[^>]*class="[^"]*\bout\b[^"]*"[^>]*>[\s\S]*?<\/\1>/g, "").replace(/srcdoc="[^"]*"/g, "");
  const text = withoutTakes.replace(/<script type="application\/json" id="speaker-notes">[\s\S]*?<\/script>/, "");
  const visible = text.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ");
  for (const pattern of BANNED) {
    const hit = pattern.exec(visible);
    if (hit) fail(`banned ${JSON.stringify(hit[0])}`);
  }
  if (/[\u2012-\u2015]/.test(withoutTakes)) fail("a dash on a slide or in the notes");
  const doubled = lang === "de" ? /\d\.\.(\s|$|["<])/.exec(withoutTakes.replace(/<[^>]+>/g, " ")) : null;
  if (doubled) fail(`a doubled period after a date: "${withoutTakes.replace(/<[^>]+>/g, " ").slice(Math.max(0, doubled.index - 30), doubled.index + 4)}"`);
  for (const needle of INTERNAL) if (html.toLowerCase().includes(needle.toLowerCase())) fail(`internal string ${needle}`);
  for (const pattern of LEAK) { const hit = pattern.exec(html); if (hit) fail(`leak pattern ${JSON.stringify(hit[0])}`); }
  const denylist = (process.env.PUBLIC_NAME_DENYLIST ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  for (const name of denylist) if (html.toLowerCase().includes(name)) fail("a denylisted name is in the deck");
  // per slide: vendor names, slide 2's own bans, the numbers a main slide may print
  const allowed = allowedNumbers(d);
  sections.forEach((s) => {
    const id = attrOf(s, "id"), kind = attrOf(s, "data-kind");
    const shown = shownText(parseHtml(s));
    if (kind === "main" && !VENDOR_OK.has(id)) { const hit = VENDOR_NAMES.exec(shown); if (hit) fail(`slide ${id} names a vendor: ${hit[0]}`); }
    if (id === "case") { const hit = CASE_BANNED.exec(shown); if (hit) fail(`slide 2 carries ${JSON.stringify(hit[0])}`); }
    if (kind === "main") {
      // visible text without the exempt classes: the counted words and the page counter's neighbours
      const tree2 = parseHtml(s);
      const tokens = tokensUnder(tree2).join(" ");
      for (const run of digitRuns(tokens)) if (!allowed.has(String(Number(run))) && !allowed.has(run)) fail(`slide ${id} prints the number ${run}, which no source in data.mjs gives`);
    }
  });
  // dated facts: every data-fact id exists; a slide that carries one also shows its date
  const known = new Set(Object.keys(d.index));
  const dates = [d.short(d.read), d.date(d.read)];
  sections.forEach((s) => {
    const ids = [...s.matchAll(/data-fact="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/));
    if (!ids.length) return;
    const id = attrOf(s, "id");
    for (const f of ids) if (!known.has(f)) fail(`slide ${id}: data-fact ${f} is in no fact file`);
    const shown = s.replace(/<[^>]+>/g, " ");
    const caseOnly = ids.every((f) => d.facts.facts.case.facts.some((x) => x.id === f));
    const reserveOnly = ids.every((f) => d.facts.facts.caseReserve.facts.some((x) => x.id === f));
    const paged = ids.map((f) => d.fact(f).pageDate).filter((x) => /^\d{4}-\d{2}-\d{2}/.test(x ?? "")).map((x) => d.short(x));
    const want = caseOnly ? [longDate(d.facts.facts.case.reportDate, lang), d.short(d.facts.facts.case.reportDate)] : reserveOnly ? [d.short(d.facts.facts.caseReserve.reportDate), longDate(d.facts.facts.caseReserve.reportDate, lang)] : [...dates, ...paged];
    if (!want.some((x) => shown.includes(x))) fail(`slide ${id} carries a dated fact without its date (${want.join(" or ")})`);
  });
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
    console.error(`deck drift, run node scripts/workshop09/deck-src/build.mjs: ${drift.join(", ")}`);
    process.exit(1);
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
