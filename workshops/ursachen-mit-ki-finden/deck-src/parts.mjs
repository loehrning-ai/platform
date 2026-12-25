/**
 * Pieces the Workshop 07 slides share: the glyph sprite, the page counter, the world scene of a slide (its empty SVG, its
 * label layer and one driver per press), world-anchored labels, the ticket slip, the kit line box and the Claude window
 * replica (drawn after the Workshop 05 replica: the app's ivory UI, the word "Claude" and a plain spark of our own, never
 * Anthropic's mark; its orange lives in this chrome only). No visible word is typed here: every word comes from
 * deck-copy.json, every number from data.mjs, every answer line from a recording.
 */
import { esc, fill } from "./motion.mjs";

/** The eight source glyphs and the drawing symbols, 24 grid, hairline. */
export const GLYPHS = {
  meta: "M3 10h3l9-5v14l-9-5H3z M6 14l1.6 5.5h2.6L9 14.8 M18.2 9.2c1.1.8 1.7 1.7 1.7 2.8s-.6 2-1.7 2.8",
  search: "M15 15l5.5 5.5 M16.5 10.5a6 6 0 1 1-12 0 6 6 0 0 1 12 0z",
  web: "M4 4v16h16 M7 15.5l4-4.5 3 3 5.5-6.5",
  shop: "M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z M9 8h6 M9 11h6 M9 14h4",
  courier: "M12 3l8 4.5v9L12 21l-8-4.5v-9z M4 7.5l8 4.5 8-4.5 M12 12v9 M8 5.3l8 4.5",
  stock: "M4 3v18 M20 3v18 M4 9h16 M4 15h16 M7 6h4v3H7z M13 12h4.5v3H13z M7.5 18h3.5v3H7.5z",
  pay: "M4.5 6h15a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5v-9A1.5 1.5 0 0 1 4.5 6z M3 10h18 M6.5 14.5h4",
  support: "M4 5h16v11H10.5L6 19.5V16H4z M8 9.5h8 M8 12.5h5",
  log: "M14.5 4l3.5 3.5-9.5 9.5H5v-3.5z M12.5 6l3.5 3.5 M4 20.5h16",
  file: "M6.5 3.5h7l4 4v13h-11zM13.5 3.5v4h4",
  lock: "M7 11V8a5 5 0 0 1 10 0v3 M5.5 11h13v9.5h-13z M12 14.5v2.5",
  check: "M5 12.5l4.5 4.5L19 7.5",
  cross: "M6 6l12 12M18 6L6 18",
  dash: "M5 12h14",
  envelope: "M3 6h18v12H3z M3 6l9 7 9-7",
  down: "M12 4.5v14 M6.5 13l5.5 5.5 5.5-5.5",
  right: "M4.5 12h14 M13 6.5l5.5 5.5-5.5 5.5",
  strip: "M3 7h18v10H3l1.6-1.7L3 13.6l1.6-1.6L3 10.4l1.6-1.7z M8 10.5h9 M8 13.5h6",
  // The chapter stations: ticket, database, a closer look at the drop, and the briefing envelope.
  ticket: "M5 4h14v16H5z M8 8h5 M8 12h8 M8 16h6",
  db: "M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3z M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6 M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3",
  investigate: "M18 10.5a7.25 7.25 0 1 1-14.5 0 7.25 7.25 0 1 1 14.5 0z M16 15.75l4.75 4.75 M6.75 9h3l2.25 3.5h2.75",
  stake: "M12 12v10 M9 22h6 M5 3.5h14v8.5H5z M5 3.5l7 5 7-5",
  // act 2: the four roles of the data team (past), the one person (now), the alarm bell, the skill (a checklist)
  eng: "M3 4.5h7v5H3z M14 14.5h7v5h-7z M10 7h4.5v7.5",
  sci: "M3 20h18 M4 19.5c3.2 0 4.2-12 8-12s4.8 12 8 12 M12 7.5V20",
  ml: "M4 4h16v6.5H4z M4 13.5h16V20H4z M7 7.2h1.6 M7 16.7h1.6 M12 7.2h5 M12 16.7h5",
  ana: "M3 4h18v12H3z M9 20.5h6 M12 16v4.5 M6.5 13v-2.5 M10 13V8 M13.5 13v-3.5 M17 13V7",
  person: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4.5 21c0-4.1 3.4-7 7.5-7s7.5 2.9 7.5 7",
  bell: "M6.5 16.5v-5a5.5 5.5 0 0 1 11 0v5l1.6 2H4.9z M10 20.5a2 2 0 0 0 4 0 M12 4V6",
  skill: "M5 2.5h14v19H5z M7.5 7.6l1.3 1.3 2.2-2.4 M12.6 8h3.9 M7.5 12.6l1.3 1.3 2.2-2.4 M12.6 13h3.9 M7.5 17.6l1.3 1.3 2.2-2.4 M12.6 18h3.9",
};

/** A section map with native fragment links. The ink tile still travels between acts on a normal
 * advance in w07-world.js. On a direct link, the caption explains where in the story the slide sits. */
export const RAIL = ["ticket", "db", "investigate", "stake"];
export const RAIL_PITCH = 72;
const RAIL_TILE = 40;
export function rail(act, labels, ids, name) {
  const captions = labels.map((caption, i) => `${String(i + 1).padStart(2, "0")} · ${caption}`);
  const st = RAIL.map((g, i) => `<a class="w07-rail__st${i + 1 < act ? " is-past" : i + 1 === act ? " is-now" : ""}" href="#${ids[i]}/0" aria-label="${esc(captions[i])}"${i + 1 === act ? ' aria-current="location"' : ""}>${glyph(g, "w07-rail__g")}<span class="w07-rail__hint" aria-hidden="true">${esc(captions[i])}</span></a>`).join("");
  return `<nav class="w07-rail fig" data-act="${act}" aria-label="${esc(name)}" style="--a:${act - 1};--pitch:${RAIL_PITCH}px">${[0, 1, 2].map((i) => `<i class="w07-rail__line" style="left:${i * RAIL_PITCH + RAIL_TILE + 4}px;width:${RAIL_PITCH - RAIL_TILE - 8}px" aria-hidden="true"></i>`).join("")}<b class="w07-rail__on" aria-hidden="true"></b>${st}<span class="w07-rail__caption" aria-hidden="true">${esc(captions[act - 1])}</span></nav>`;
}

export function sprite() {
  const sym = Object.entries(GLYPHS).map(([id, d]) => `<symbol id="w07-g-${id}" viewBox="0 0 24 24"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></symbol>`);
  sym.push('<symbol id="w07-g-parcel-dot" viewBox="0 0 12 12"><rect x="3" y="3" width="6" height="6" fill="#14323c"/></symbol>');
  return `<svg class="w07-sprite" aria-hidden="true" focusable="false" width="0" height="0">${sym.join("")}</svg>`;
}
export const glyph = (id, cls = "w07-gl") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#w07-g-${id}"/></svg>`;

/** Shared, non-localized co-brand wordmark in the top gutter. */
export function signature() {
  return '<div class="w07-signature fig"><b>loehrning.ai</b> <span>×</span> <b>Brainster</b></div>';
}

/** The page counter only (the standard): "NN / 18", or "Anhang A1". */
export function foot(c, n, total) {
  const label = typeof n === "number" ? `${String(n).padStart(2, "0")} / ${total}` : `${esc(c.appendix)} ${n}`;
  return `<footer class="foot"><span class="foot__inv"></span><span class="foot__n">${label}</span></footer>`;
}

/** One driver per press: the engine writes --p on it (linear), lib/w07-world.js reads it. */
export const drivers = (steps) => Array.from({ length: steps + 1 }, (_, k) => `<i class="w07-drive" data-step="${k}" data-fx="none" data-ease="linear" aria-hidden="true"></i>`).join("");

/** The world of one slide: an empty SVG (drawn at load from the plan), the label layer, the drivers. */
export function world(sid, steps, labels = "", { live = false, cls = "" } = {}) {
  return `<div class="w07-scene${live ? " w07-scene--live" : ""}${cls ? ` ${cls}` : ""}"><svg class="w07-world" data-w07="${sid}" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"></svg><div class="w07-labels">${labels}</div>${drivers(steps)}</div>`;
}

/**
 * A label anchored to a world point: the wrapper is moved by the renderer (transform), the element inside steps with the
 * engine. anchor: {c, ridge, band, x, y, z, zf, tip, scr, dx, dy}; ax, ay: which point of the label box sits on the anchor.
 */
export function at(it, anchor, o) {
  const { ax = 0, ay = 0, focus } = o;
  return `<div class="w07-at" data-w07-at='${JSON.stringify(anchor)}' data-ax="${ax}" data-ay="${ay}"${focus ? ` data-w07-focus="${focus}"` : ""}>${it(o)}</div>`;
}

/**
 * The ticket slip T-0372: id and date (fig), then the customer's words with the quoted days underlined in the accent (the
 * cause). mode "full" quotes the whole body, "excerpt" the three words before the days and the days, "id" the days only,
 * "tag" the id and the day only (the slip pinned where the words are spent, slide 15).
 * The words count towards the slide's 25 (a customer's words are no AI output).
 */
export function slip(it, d, c, { id = "slip", k = 0, out, zone = "slip", cls = "", fx = "fly", attrs = "", mode = "id" } = {}) {
  const days = `<u class="w07-cause">${esc(d.ticket.days)}</u>`, [before] = d.ticket.body.split(d.ticket.days);
  if (before === d.ticket.body) throw new Error("slip: the ticket body does not carry the courier days");
  const body = mode === "full" ? esc(d.ticket.body).replace(esc(d.ticket.days), days) : mode === "excerpt" ? `… ${esc(before.trim().split(/\s+/).slice(-3).join(" "))} ${days}` : days;
  cls = `${cls} w07-slip--${mode}`;
  const short = mode === "id" || mode === "tag";
  return it({
    id, tag: "figure", cls: `w07-slip${cls ? ` ${cls}` : ""}`, zone, k, out, fx, attrs: `data-ticket="${esc(d.ticket.id)}"${attrs ? ` ${attrs}` : ""}`,
    // the head names what it is in plain words ("Kundenticket vom 4.11.2026"); the ticket id stays in data-ticket
    html: `<figcaption class="fig">${esc(short ? `${c.ui.ticket} ${d.vars.ticketDayShort}` : fill(c.ui.ticketLong, { date: d.vars.ticketDay }))}</figcaption>${mode === "tag" ? "" : `<blockquote>${body}</blockquote>`}`,
  });
}

/** The kit line: what a step found and its line in the answer key answers/expected.json ("Schritt 1 · Lösung: Zeile 36"). */
export function kitLine(it, c, { id = "kit", k = 0, out, label, line, zone = "kit" }) {
  return it({ id, tag: "p", cls: "w07-kit fig", zone, k, out, attrs: `data-kit-line="${line}"`, html: `${glyph("strip", "w07-kit__g")}<span>${esc(label).replace(/ (\d)\b/g, "\u00a0$1")}</span><b>${esc(c.ui.check)} ${esc(line).replace(/ (\d)\b/g, "\u00a0$1")}</b>` });
}

/**
 * The headline zone of every slide: an optional kicker over the headline (small mono caps, the part a slide opens, counted),
 * the headline, an optional intro line under it (one plain sentence, counted). All three enter with the headline. A drawing
 * that would meet them moves; the zone never pushes into it (w07-fx.css gives the zone its room per slide).
 * o: cls (headline classes), k, out, fx, win (the headline's window), zone, kick (kickFig: a caps line that does not count), intro, introK, introWin.
 */
export function head(it, text, o = {}) {
  const k = o.k ?? 0;
  return [
    o.kick ? it({ id: "kick", tag: "p", cls: `w07-kick${o.kickFig ? " fig" : ""}`, zone: "kick", k, fx: "fade", text: o.kick }) : "",
    it({ id: "h", tag: "h2", cls: `headline${o.cls ? ` ${o.cls}` : ""}`, zone: o.zone ?? "h", k, out: o.out, fx: o.fx ?? "fade", win: o.win, html: esc(text).replace(/[\p{L}\d]+(?:-[\p{L}\d]+)+/gu, (w) => `<span class="w07-nw">${w}</span>`) }),
    o.intro ? it({ id: "intro", tag: "p", cls: "w07-intro", zone: "intro", k: o.introK ?? k, fx: "fade", win: o.introWin, text: o.intro }) : "",
    // a drawing key under the intro (small mono, not counted): how to read the picture below
    o.fig ? it({ id: "hfig", tag: "p", cls: "w07-hfig fig", zone: "hfig", k: o.introK ?? k, fx: "fade", win: o.introWin, text: o.fig }) : "",
  ].join("");
}

/* ── the Claude window (drawn) ── */
const ICON = {
  plus: "M12 5.5v13M5.5 12h13",
  side: "M4 5h16v14H4zM9.5 5v14",
  chevD: "M7.5 10l4.5 4.5 4.5-4.5",
  tools: "M4 8h9M17 8h3M4 16h3M11 16h9M15 6v4M9 14v4",
  send: "M12 18.5v-13M6.5 11l5.5-5.5 5.5 5.5",
  folder: "M3.5 7.5V18h17V9h-8.5L10 6.5H3.5z",
  chat: "M5 6.5h14v9H10l-4 3v-3H5z",
};
const line = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
const spark = '<svg class="cl-spark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5 13.9 10.1 21.5 12 13.9 13.9 12 21.5 10.1 13.9 2.5 12 10.1 10.1Z"/></svg>';

/**
 * A kit text in the thread, byte for byte as the zip holds it (build.mjs checks it against the zip), under the chip with its
 * file name. part "full" is the whole file, "prefix" its first lines (at least 120 characters). chip: false when the window's
 * own title is the file name already (it then carries data-prompt-file). cls: an extra class for the figure.
 */
/** A ticket id or an ISO date never breaks at its hyphen (the text stays the same, so the prompt check still binds it). */
const noBreak = (html) => html.replace(/\b(T-\d{4}|\d{4}-\d{2}-\d{2})\b/g, '<span class="w07-nw">$1</span>');
/** The key of the answer under the prompt while no take is recorded: what the answer must hold, from ANSWERS.md, labelled so. */
export function expectBubble(it, c, text, { k, zone = "exp", id = "exp", win }) {
  return it({ id, tag: "div", cls: "w07-expect expect", zone, k, win, attrs: 'data-expect=""', html: `<p class="w07-expect__h fig">${esc(c.ui.expect)}</p><p class="w07-expect__t">${esc(text)}</p>` });
}

export function promptBubble(c, id, { file, text }, { part = "full", chip = true, cls = "" } = {}) {
  const head = chip ? `<figcaption class="w07-prompt__file prompt-file fig" data-prompt-file>${glyph("file", "w07-prompt__g")}<span>${esc(file)}</span></figcaption>` : "";
  return `<figure class="cw-user prompt w07-prompt${cls ? ` ${cls}` : ""}">${head}<pre class="prompt__text prompt-body" id="prompt-${id}" data-prompt="${esc(file)}" data-prompt-part="${part}">${noBreak(esc(text))}</pre></figure>`;
}

/** The answer of a recorded take as rows, or the labelled empty state (never a hand-written answer). */
export function answerRows(it, take, { k, zone = "ans", id = "ans", rows = 9 }) {
  if (!take.text) return "";
  const lines = take.text.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, rows);
  return it({ id, tag: "div", cls: "w07-ans out", zone, k, attrs: 'data-rec="take"', html: lines.map((l) => `<p>${esc(l)}</p>`).join("") });
}

/**
 * The window: chrome (lights, sidebar toggle, spark, "Claude", the crumbs of the invented project), a thread, the prompt box
 * with its send button in the disabled state of a replay (the only orange left is the spark), and the replay label under it.
 */
export function claudeWindow(it, c, { id = "cw", thread, label, k = 0, zone = "cw", cls = "", attach = "", fx = "none", attrs, win }) {
  const crumbs = c.ui.crumbs.split(" · ").map((x, i, all) => `<span class="cw-crumb${i === all.length - 1 ? " cw-crumb--now" : ""}">${i === 0 ? line(ICON.folder) : ""}${esc(x)}</span>`).join("");
  const bar = `<div class="cw-bar fig"><span class="cw-dots" aria-hidden="true"><b></b><b></b><b></b></span><i class="cw-tg">${line(ICON.side)}</i><span class="cw-brand-l">${spark}<b>${esc(c.ui.brand)}</b></span>${crumbs}</div>`;
  const rail = `<div class="cw-rail fig" aria-hidden="true"><i class="cw-rail__new">${line(ICON.plus)}</i><i>${line(ICON.chat)}</i><i class="is-on">${line(ICON.folder)}</i></div>`;
  const comp = `<div class="cw-comp fig">${attach}<p class="cw-comp__f">${esc(c.ui.reply)}</p><div class="cw-comp__t"><i>${line(ICON.plus)}</i><i>${line(ICON.tools)}</i><b class="cw-send" aria-hidden="true">${line(ICON.send)}</b></div></div>`;
  const html = `${bar}<div class="cw-body cw-body--rail">${rail}<div class="cw-main"><div class="cw-thread">${thread}</div>${comp}</div></div>${label === null ? "" : `<p class="w07-rec fig" data-rec-label>${esc(label)}</p>`}`;
  return it({ id, tag: "div", cls: `cw cl-ui w07-cw${cls ? ` ${cls}` : ""}`, zone, k, fx, html, ...(attrs ? { attrs } : {}), ...(win ? { win } : {}) });
}
