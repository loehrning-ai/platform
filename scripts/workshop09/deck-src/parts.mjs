/**
 * Pieces the Workshop 09 slides share: text items on the grid column, the planted-object chip, the key line (expect), the
 * replay chip, the drawn Claude window (the engine's .cw replica) and small drawing helpers. No visible word is typed here:
 * every word comes from deck-copy.json, every number from data.mjs, every answer line from a recording.
 */
import { esc } from "./motion.mjs";

/** A text item in the grid column: row r (items of one row replace each other), entering at press k, leaving at press out. */
export function text(it, id, str, { k = 0, out, row = 1, cls = "", fx = "fade", win, tag = "p", outWin, fact } = {}) {
  return it({ id, tag, cls: `w9-t ${cls}`.trim(), zone: id, k, out, fx, win, outWin, attrs: `style="grid-row:${row}"${fact ? ` data-fact="${fact}"` : ""}`, html: esc(str) });
}
export const column = (inner, cls = "") => `<div class="w9-col${cls ? ` ${cls}` : ""}">${inner}</div>`;

/** A drawing label (exempt from the word count): short, never a sentence. */
export const fig = (str, cls = "", attrs = "") => `<span class="fig w9-fig${cls ? ` ${cls}` : ""}"${attrs ? ` ${attrs}` : ""}>${esc(str)}</span>`;

/** The planted object as a chip: "messeplaner · messe.birkenhof.example" (counted; this is the object, not a label). */
export function chip(it, id, str, { k = 0, out, row = 2, fx = "pop" } = {}) {
  return it({ id, tag: "p", cls: "w9-t w9-chip", zone: id, k, out, fx, attrs: `style="grid-row:${row}" data-planted`, html: esc(str) });
}

/** The key line under a live prompt: "Nachprüfen: answers/expected.json, Zeile N" and the value of the line (exempt class expect). */
export function expectLine(it, d, c, key, { k, id = "expect" }) {
  const value = d.values[key];
  if (value === undefined) throw new Error(`expect: no key ${key}`);
  return it({
    id, tag: "p", cls: "expect w9-expect", zone: id, k, fx: "pop", attrs: `data-key-line="${d.lines[key]}" data-key="${key}"`,
    html: `<span class="w9-expect__l">${esc(c.ui.expect)}: answers/expected.json, ${d.lang === "de" ? "Zeile" : "line"} ${d.lines[key]}</span><b class="w9-expect__v">${esc(value)}</b>`,
  });
}

/** The replay chip: the label of the accepted take or the "not recorded yet" label (the build checks it against recording.mjs). */
export const recChip = (label, none) => `<p class="fig fig-data w9-rec${none ? " w9-rec--none" : ""}" data-rec-label>${esc(label)}</p>`;

const ICON = {
  folder: "M3.5 7.5V18h17V9h-8.5L10 6.5H3.5z",
  send: "M12 18.5v-13M6.5 11l5.5-5.5 5.5 5.5",
  plus: "M12 5.5v13M5.5 12h13",
  file: "M6.5 3.5h7l4 4v13h-11zM13.5 3.5v4h4",
};
const ico = (p) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[p]}"/></svg>`;

/**
 * The Claude window replica of the engine (.cw): the project sidebar, the user bubble with the files and the full prompt,
 * the answer area (the recorded take or only its label) and the composer. The prompt is read from the built zip and tested
 * byte for byte: data-prompt names its file, data-prompt-part is "full", the file name stands in data-prompt-file.
 */
export function claudeWindow(it, d, c, { id = "win", k, file, prompt, files = [], take, label, none, kStep = {}, cls = "", project }) {
  const sidebar = `<aside class="cw-side"><p class="cw-brand fig">Claude</p><p class="cw-nav cw-nav--new fig">${ico("plus")}${esc(c.ui.newChat)}</p><p class="cw-sec fig">${esc(c.ui.projects)}</p><div class="cw-proj fig"><b>${esc(project)}</b><span>${d.values["kit.chat_files"]} ${esc(c.ui.files)}</span></div></aside>`;
  const chips = files.map((f) => `<span class="cw-file fig"><i>${esc((/\.(\w+)$/.exec(f)?.[1] ?? "").slice(0, 4))}</i><b>${esc(f)}</b></span>`).join("");
  const reply = take?.text
    ? `<div class="cw-answer w9-take out" data-take>${take.text.split("\n").filter((l) => l.trim()).slice(0, 9).map((l) => esc(l)).join("<br>")}</div>`
    : `<div class="cw-answer w9-take w9-take--none"></div>`;
  const user = `<div class="cw-user w9-prompt"><span class="fig w9-promptfile" data-prompt-file>${esc(file)}</span><span class="prompt-body" data-prompt="${esc(file)}" data-prompt-part="full">${esc(prompt)}</span></div>`;
  const body = `<div class="cw-body">${sidebar}<main class="cw-main"><div class="cw-thread"><div class="cw-files">${chips}</div>${it({ id: `${id}-user`, tag: "div", cls: "w9-win-user", zone: `${id}-user`, k: kStep.prompt ?? k, out: take?.text ? kStep.take ?? k + 1 : undefined, fx: "fade", html: user })}${it({ id: `${id}-rec`, tag: "div", cls: "w9-win-rec", zone: `${id}-rec`, k: kStep.take ?? k + 1, fx: "fade", html: `${recChip(label, none)}${reply}` })}</div><div class="cw-composer fig"><span>${esc(c.ui.composer)}</span><i class="cw-send">${ico("send")}</i></div></main></div>`;
  return it({ id, tag: "div", cls: `cw w9-cw${cls ? ` ${cls}` : ""}`, zone: id, k, fx: "fade", html: `<div class="cw-bar fig"><span class="cw-dots"><b></b><b></b><b></b></span><span class="cw-crumb">Claude</span><span class="cw-crumb cw-crumb--now">${esc(project)}</span></div>${body}` });
}

/** Dated fact tag on a card: id and date (a citation, so fig-data), never a sentence. */
export const tag = (id, mark) => `<span class="fig fig-data w9-tag" data-fact="${esc(id)}">${esc(id)} ${esc(mark)}</span>`;

/** The foot of every page: the page counter only (the workshop standard allows no footer sentence). */
export function foot(c, n, total) {
  const label = typeof n === "number" ? `${String(n).padStart(2, "0")} / ${total}` : `${esc(c.appendixLabel)} ${n}`;
  return `<footer class="foot"><span class="foot__inv"></span><span class="foot__n">${label}</span></footer>`;
}

export { esc };

/**
 * A positioned box of a drawing (the stage's art area): x, y, w, h in px; k and out are presses; dx, dy the offset the box
 * flies in from (fx fly or move); label is a fig (drawing label, exempt). Drawings are shapes with short labels only.
 */
export function box(it, id, { x = 0, y = 0, w, h, k = 0, out, fx = "fade", cls = "", label = "", html = "", dx, dy, win, attrs = "", tag = "div", z } = {}) {
  const style = `left:${x}px;top:${y}px;${w !== undefined ? `width:${w}px;` : ""}${h !== undefined ? `height:${h}px;` : ""}${dx !== undefined ? `--dx:${dx}px;` : ""}${dy !== undefined ? `--dy:${dy}px;` : ""}${z !== undefined ? `z-index:${z};` : ""}`;
  return it({ id, tag, cls: `w9-b${cls ? ` ${cls}` : ""}`, zone: id, k, out, fx, win, attrs: `style="${style}"${attrs ? ` ${attrs}` : ""}`, html: `${label ? fig(label) : ""}${html}` });
}
export const art = (inner, cls = "") => `<div class="w9-art${cls ? ` ${cls}` : ""}">${inner}</div>`;

/** A counted text tile inside a drawing (a target, a gate question): positioned like box(), its words count. */
export function tileText(it, id, str, { x = 0, y = 0, w, h, k = 0, out, fx = "fade", cls = "", dx, dy, win } = {}) {
  const style = `left:${x}px;top:${y}px;${w !== undefined ? `width:${w}px;` : ""}${h !== undefined ? `height:${h}px;` : ""}${dx !== undefined ? `--dx:${dx}px;` : ""}${dy !== undefined ? `--dy:${dy}px;` : ""}`;
  return it({ id, tag: "p", cls: `w9-t w9-b w9-tile${cls ? ` ${cls}` : ""}`, zone: id, k, out, fx, win, attrs: `style="${style}"`, html: esc(str) });
}

/** The planted object's chip text: "{{planted.app}} · {{planted.cname}}", read from the answer key. */
export const plantedText = (d) => `${d.planted} · ${d.plantedName}`;

/** An inline drawing layer over a whole art area (w x h user units = px); its shapes move with it() (fx draw, line, pop). */
export const svgLayer = (inner, w, h, cls = "") => `<svg class="w9-svg${cls ? ` ${cls}` : ""}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" focusable="false">${inner}</svg>`;
/** One stroke of a drawing that draws itself (pathLength 1, so the engine's dash offset runs from 0 to 1). */
export function stroke(it, id, d, { k = 0, out, fx = "draw", cls = "", win, outWin, tag = "path" } = {}) {
  const shape = tag === "path" ? `d="${d}"` : d;
  return it({ id, tag, cls: `w9-stroke${cls ? ` ${cls}` : ""}`, k, out, fx, win, outWin, attrs: `${shape} pathLength="1"` });
}
