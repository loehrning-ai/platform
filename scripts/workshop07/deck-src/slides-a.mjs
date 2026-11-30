/**
 * Slides 1 to 11, acts 1 and 2 "Der Fall" and "Die Daten": the cover, the real case, the invented shop and its question, the
 * room's setup, the eight systems that fall into one block, then and now on one prediction, the sources, the plan as the
 * daily loop, the eight tools and the paper. Every slide body is a function of (it, ctx, d, c, takes) and returns { head, stage }.
 */
import { esc, fill } from "./motion.mjs";
import { GLYPHS as GLYPH_PATHS, RAIL, at, claudeWindow, glyph, head, slip, kitLine, world } from "./parts.mjs";
import { HI, SILOS, SOURCES_TOTAL, TOOLS_GRID, TOOLS_SLIP, ladder, screen, toolAt } from "./views.mjs";
import { roomSheet } from "./slides-b.mjs";
import { globe } from "./globe.mjs";
import { macbook } from "./macbook.mjs";
import { num } from "./data.mjs";

const T = (d) => (s) => fill(s, d.vars);
const hd = (it, text, o = {}) => head(it, text, o);
const SD = 46, X1 = 83 * 15;
/** The cover's one motion, in seconds (the globe rolls in, the routes draw, the parcels travel, the root drops). */
export const COVER_SECONDS = 8;
/** The plate's name at the left end of its terrain, knocked out of what lies behind. */
export const plate = (it, cty, k = 0, o = {}) => at(it, { c: cty, x: 0, hy: o.hy ?? 0.5, dx: -14, ...(o.at ?? {}) }, { id: `p${cty}`, k, out: o.out, cls: "w07-plate fig", zone: `p${cty}`, ax: 1, ay: 0.5, text: o.text ?? cty });
/** The seal on Austria's plate: its label sits on the seal's top, knocked out. */
export const sealLabel = (it, c, k = 0, out, o = {}) => at(it, o.scr ? { scr: o.scr } : o.side !== undefined ? { c: "AT", x: 0, hy: 0.5, sx: o.side, dx: o.dx ?? -76 } : o.front ? { c: "AT", x: X1 / 2, hy: 1.12, y: 12, ...(o.sy ? { sy: o.sy } : {}) } : { c: "AT", x: 640, hy: 1.12, y: 12, zf: "mid" }, { id: "seal", k, out, cls: "w07-lb w07-lb--seal", zone: "seal", ax: o.scr ? 0 : o.side !== undefined ? 1 : 0.5, ay: 0.5, ...(o.text ? { cls: "w07-lb w07-lb--sealt fig", html: `<i class="w07-sealt__g">${glyph("lock", "w07-seal__g")}</i><span>${esc(o.text)}</span>` } : { attrs: `role="img" aria-label="${esc(c.s.sivec.seal)}"`, html: glyph("lock", "w07-seal__g") }) });

/* 1 · cover: the whole globe in its panel, three routes, the German parcels slow down, one root into the strata band */
export function cover(it, ctx, d, c) {
  const S = c.s.cover, t = T(d), g = globe(d.strata);
  const stage = `<div class="w07-cover" data-seconds="${COVER_SECONDS}" data-centre="${g.centre}">
<p class="cv-caps fig">${esc(t(S.caps))}</p>
<p class="cv-num" aria-hidden="true">${esc(d.vars.num)}</p>
<h1 class="cv-title">${esc(S.title)}</h1>
<div class="cv-panel">${g.svg}<p class="cv-sk fig" style="left:${g.skopje[0] + 16}px;top:${g.skopje[1] - 14}px">${esc(d.vars.city)}</p></div>
<i class="w07-drive" data-step="0" data-fx="none" data-ease="linear" aria-hidden="true"></i>
</div>`;
  return { head: "", stage };
}

/* 2 · today: the four parts as the rail's four glyphs drawn large, joined by one hairline; each part's minutes, name and one
   plain line under its tile; the take-home row on the same columns. The last press hands the four glyphs over to the rail
   at the top right (lib/w07-world.js plays it; a jump, reduced motion, the preview and the export show the rail in place). */
const IN = { x0: 112, tile: 136, pitch: 432, y: 352, gap: 14, rule: 800, take: 842, lane: 311 };
const FOLDER = "M3.5 7.5V18h17V9h-8.5L10 6.5H3.5z M3.5 10.5h17";
const big = (paths, cls = "w07-it__g") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${paths}" vector-effect="non-scaling-stroke"/></svg>`;
const SHEET_ICON = `M5 2.5h14v19H5z M7.5 6.5h6${[11, 16].map((y) => ` M7.5 ${y}h3.4M13.1 ${y}h3.4`).join("")}`;
export function intro(it, ctx, d, c) {
  const S = c.s.intro, t = T(d), xs = [0, 1, 2, 3].map((i) => IN.x0 + i * IN.pitch), cy = IN.y + IN.tile / 2;
  if (S.partCaps.length !== 4 || S.partLines.length !== 4 || S.take.length !== 3) throw new Error("intro: four parts and three things to take home");
  const lines = [0, 1, 2].map((i) => `<path pathLength="1" d="M${xs[i] + IN.tile + IN.gap} ${cy}H${xs[i + 1] - IN.gap}" data-step="0" data-fx="draw" data-win="${(0.25 + i * 0.12).toFixed(2)},${(0.75 + i * 0.08).toFixed(2)}"/>`).join("");
  const tiles = RAIL.map((g, i) => `<div class="w07-it" data-big="${i}" style="left:${xs[i]}px;top:${IN.y}px" data-step="0" data-fx="fade" data-win="0,.5">${i === 0 ? '<i class="w07-it__on" data-step="6" data-fx="fade" data-win=".8,1"></i>' : ""}<span class="w07-it__in" data-step="${i + 1}" data-fx="pop">${big(GLYPH_PATHS[g])}</span></div>`).join("");
  const parts = c.acts.map((name, i) => it({ id: `pt${i}`, tag: "p", cls: "w07-pt fig", zone: `pt${i}`, k: i + 1, fx: "move", win: ".12,.8", attrs: `style="left:${xs[i]}px;top:${IN.y + IN.tile + 34}px;--dy:14px"`, html: `<span class="w07-pt__n">${esc(t(S.partCaps[i]))}</span><span class="w07-pt__t">${esc(name)}</span><span class="w07-pt__l">${esc(S.partLines[i])}</span>` })).join("");
  const icons = [FOLDER, SHEET_ICON, GLYPH_PATHS.envelope];
  const take = S.take.map((x, k) => it({ id: `tk${k}`, tag: "p", cls: "w07-tk fig", zone: `tk${k}`, k: 5, fx: "move", win: `${(0.2 + k * 0.1).toFixed(2)},${(0.7 + k * 0.1).toFixed(2)}`, attrs: `style="left:${xs[k + 1]}px;top:${IN.take}px;--dy:14px"`, html: `${big(icons[k], "w07-tk__g")}<span><b>${esc(x.name)}</b>${esc(x.line)}<small>${esc(x.file)}</small></span>` })).join("");
  const stage = `<svg class="w07-it__l" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false" data-lane="${IN.lane}">${lines}</svg>${tiles}${parts}
${it({ id: "rule", tag: "i", cls: "w07-it__rule", zone: "rule", k: 5, fx: "fade", win: "0,.4", attrs: `style="left:${IN.x0}px;width:${xs[3] + 400 - IN.x0}px;top:${IN.rule}px"` })}
${it({ id: "lead", tag: "p", cls: "w07-it__lead", zone: "lead", k: 5, fx: "fade", win: ".1,.6", attrs: `style="left:${xs[0]}px;top:${IN.take - 4}px"`, text: S.takeLead })}
${take}`;
  return { head: hd(it, S.h, { kick: t(S.caps), kickFig: true, cls: "headline--intro" }), stage };
}

/* 2 · Cloudflare, 18.11.2025: two timelines on one time scale; the cause came first, 15 minutes earlier, and was one file */
const CF = { t0: 10 * 60 + 50, t1: 12 * 60 + 5, x0: 160, x1: 1320, yUp: 560, yLo: 900, bad: 420, good: 540, lim: 1856 };
const FILE = { x: 1560, w: 100, unit: 1.54 };
const tx = (min) => Math.round(CF.x0 + ((min - CF.t0) / (CF.t1 - CF.t0)) * (CF.x1 - CF.x0));
export function cloudflare(it, ctx, d, c) {
  const S = c.s.cloudflare, t = T(d);
  const [ch, cm] = d.vars.cfChange.split(":").map(Number), change = ch * 60 + cm, [sh, sm] = d.vars.cfStart.split(":").map(Number), start = sh * 60 + sm, dy = CF.yLo - CF.yUp;
  const pinX = tx(change), fileX = FILE.x + FILE.w / 2;
  // the error line: quiet until the bad files begin, then good or bad in five-minute stretches (the post's own words)
  let path = `M${CF.x0} ${CF.good}H${tx(start)}`, level = CF.good;
  for (let m = start; m < CF.t1 - 5; m += 5) { level = level === CF.good ? CF.bad : CF.good; path += `V${level}H${tx(m + 5)}`; }
  const last = tx(CF.t1 - 5);
  const flick = `<path class="cf-line cf-flick cf-flick--bad" d="M${last} ${level}V${CF.bad}H${CF.x1}"/><path class="cf-line cf-flick cf-flick--good" d="M${last} ${level}V${CF.good}H${CF.x1}"/>`;
  const fy = (n) => Math.round(CF.yLo - n * FILE.unit), limitY = fy(d.vars.cfLimit), usedY = fy(d.vars.cfUsed), topY = fy(d.vars.cfLimit * 1.3);
  const rows = (from, to) => Array.from({ length: Math.floor((from - to) / 4) }, (_, i) => `<rect x="${FILE.x}" y="${from - 4 - i * 4}" width="${FILE.w}" height="2"/>`).join("");
  const svg = `<svg class="cf-svg" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false">
<g data-step="0" data-fx="draw" data-win="0,.6"><path class="cf-axis" pathLength="1" d="M${CF.x0} ${CF.yUp}H${CF.x1}"/></g>
<path class="cf-line" pathLength="1" d="${path}" data-step="0" data-fx="draw" data-win=".2,1"/>
<g class="cf-flicker" data-step="0" data-fx="fade" data-win=".8,1">${flick}</g>
<path class="cf-lead" pathLength="1" d="M${pinX} ${CF.yLo - 84}L${FILE.x} ${CF.yLo - 6}" data-step="3" data-out="5" data-fx="draw" data-win=".4,1" data-cause/>
<path class="cf-lead" pathLength="1" d="M${pinX} ${CF.yUp + 8}V${CF.yLo - 6}H${FILE.x}" data-step="5" data-fx="draw" data-win=".6,1" data-cause/>
<g class="cf-lower" data-step="5" data-fx="move" data-keep style="--dy:${dy}px">
<g data-step="0" data-fx="fade"><path class="cf-axis" d="M${CF.x0} ${CF.yLo - dy}H${CF.x1}"/>
<text class="cf-tl cf-tl--end fig" x="${pinX - 10}" y="${CF.yLo - dy + 34}">${esc(d.vars.cfChange)}</text><text class="cf-tl fig" x="${tx(start)}" y="${CF.yLo - dy + 34}">${esc(d.vars.cfStart)}</text></g>
<g class="cf-pin" data-step="3" data-fx="pop" style="--origin:${pinX}px ${CF.yLo - dy}px" data-cause><path d="M${pinX} ${CF.yLo - dy}V${CF.yLo - dy - 78}"/><circle cx="${pinX}" cy="${CF.yLo - dy - 84}" r="9"/></g>
</g>
<g class="cf-gap" data-step="5" data-fx="fade" data-win=".7,1"><path d="M${pinX} ${CF.yUp + 56}v12H${tx(start)}v-12"/><text class="cf-tl fig" x="${pinX + 14}" y="${CF.yUp + 98}" style="text-anchor:start">${esc(fill(S.gap, { n: start - change }))}</text></g>
<g class="cf-file" data-step="3" data-fx="fade"><path class="cf-axis" d="M${FILE.x - 40} ${CF.yLo}H${FILE.x + FILE.w + 40}"/><rect class="cf-ghost" x="${FILE.x - 6}" y="${usedY}" width="${FILE.w + 12}" height="${CF.yLo - usedY}"/><g class="cf-stripes">${rows(CF.yLo, usedY)}</g><path class="cf-limit" d="M${FILE.x - 28} ${limitY}H${FILE.x + FILE.w + 6}"/></g>
<g class="cf-grow" data-step="4" data-fx="grow" style="transform-origin:${fileX}px ${CF.yLo}px"><g class="cf-stripes">${rows(CF.yLo, topY)}</g></g>
</svg>`;
  const lab = (id, k, cls, style, text, o = {}) => it({ id, tag: "p", cls: `cf-lb ${cls}`, zone: id, k, out: o.out, fx: o.fx ?? "fade", win: o.win, attrs: `style="${style}"`, text });
  const right = (x) => `right:${1920 - x}px`;
  // the pin's label stands left of its dot in two lines ("Rechte geändert" / "um 11:05"), so it never runs to the canvas edge
  const pinHtml = esc(t(S.pin)).replace(/\s+(\S+\s+\S+)$/, "<br>$1");
  const plab = (id, k, y, o) => it({ id, tag: "p", cls: "cf-lb fig cf-pinlb", zone: id, k, out: o.out, fx: "fade", win: o.win, attrs: `style="${right(pinX - 16)};top:${y - 27}px"`, html: pinHtml });
  const stage = `${svg}
${lab("day", 0, "fig", `left:${CF.x0}px;top:${CF.yUp + 18}px`, t(S.day))}
${lab("err", 0, "fig", `left:${CF.x0}px;top:${CF.bad - 50}px`, S.errors)}
${lab("log", 0, "fig", `left:${CF.x0}px;top:${CF.yLo - 50}px`, S.lane, { out: 5 })}
${lab("log2", 5, "fig", `left:${CF.x0}px;top:${CF.yUp + 60}px`, S.lane, { win: ".55,1" })}
${it({ id: "status", tag: "div", cls: "cf-status fig", zone: "status", k: 0, html: `<span>${esc(S.status)}</span><i class="cf-down" data-step="1" data-fx="fade" aria-hidden="true"></i>` })}
${lab("stcap", 1, "fig cf-stcap", "left:1480px;top:382px", S.statusCap)}
${plab("pin", 3, CF.yLo - 84, { out: 5 })}
${plab("pin2", 5, CF.yUp - 84, { win: ".55,1" })}
${lab("limit", 3, "fig", `${right(FILE.x - 32)};top:${limitY - 14}px`, t(S.limit))}
${lab("used", 3, "fig", `${right(FILE.x - 18)};top:${usedY + 10}px`, t(S.used))}
${it({ id: "lim", tag: "p", cls: "cf-disp fig", zone: "lim", k: 3, win: ".3,1", attrs: `style="left:${FILE.x + FILE.w + 30}px;top:${limitY - 37}px"`, html: `<b class="w07-disp">${esc(String(d.vars.cfLimit))}</b>` })}
${it({ id: "quote", tag: "p", cls: "cf-quote qd", zone: "quote", k: 4, attrs: `${d.lang === "en" ? 'lang="en" ' : ""}style="right:192px;bottom:${1080 - (topY - 6)}px"`, text: t(S.quote) })}
${it({ id: "src", tag: "p", cls: "cf-src fig", zone: "src", k: 0, text: t(S.source) })}`;
  return { head: hd(it, t(S.h), { kick: S.kicker, intro: S.intro, fig: t(S.fig) }), stage };
}

/* 3 · Sivec Outdoor: the block, parcels from Skopje, the German sag, NL level, AT verdeckt (hidden), the note on 9.11. */
export function sivec(it, ctx, d, c) {
  const S = c.s.sivec, t = T(d), P = d.plans.sivec;
  // the plate names stand in one column on paper left of the block (its front left corner), so none crosses an edge; at the
  // seal press "NL" becomes "NL gleich" in place and the lock stands beside "AT"
  const sx = screen(P.steps[0].cam, 0, 0, 480)[0], col = () => ({ at: { sx } });
  const labels = [
    plate(it, "DE", 0, { ...col(), text: S.plates.DE }),
    plate(it, "AT", 0, { ...col(), out: 3, text: S.plates.AT }),
    plate(it, "NL", 0, { ...col(), out: 3, text: S.plates.NL }),
    at(it, { c: "NL", x: 0, hy: 0.5, sx, dx: -14 }, { id: "nlok", k: 3, cls: "w07-plate fig", zone: "nlok", ax: 1, ay: 0.5, text: S.nl }),
    sealLabel(it, c, 3, undefined, { side: sx, dx: -14, text: S.seal }),
    at(it, { c: "DE", x: d.day("problem.first_low_day") * 15, y: -368, dy: 4 }, { id: "on", k: 2, cls: "w07-lb fig", zone: "on", ax: 0.5, ay: 0, fx: "pop", win: ".5,1", text: t(S.onset) }),
    at(it, { c: "NL", x: P.skopje[0], hy: P.skopje[1], z: P.skopje[2], dy: -16 }, { id: "sk", k: 1, cls: "w07-lb fig", zone: "sk", ax: 1, ay: 1, text: t(S.warehouse) }),
  ].join("");
  const stage = `${world("s03", 4, labels)}
${it({ id: "big", tag: "p", cls: "w07-big", zone: "big", k: 2, html: `<b data-count="0,${Math.round(d.get("problem.de_drop_pct"))},0" data-step="2" data-fx="none">${d.vars.drop}</b> %` })}
${it({ id: "bigl", tag: "p", cls: "w07-bigl", zone: "bigl", k: 2, text: t(S.bigLabel) })}
${it({ id: "leg", tag: "p", cls: "w07-leg w07-leg--s03 fig", zone: "leg", k: 0, text: S.legend })}
${slip(it, d, c, { k: 4, mode: "excerpt", cls: "w07-slip--s03", attrs: 'style="--dy:-60px"' })}`;
  return { head: hd(it, t(S.h)), stage };
}

/* 4 · the question: the owner's words, a leader onto the German sag, eight glyph chips onto the strata, box 0 */
export function question(it, ctx, d, c) {
  const S = c.s.question;
  const rungs = ladder(560, 60);
  const chips = d.strata.map((s, k) => at(it, { scr: [870, rungs[k]] }, { id: `g${k}`, tag: "span", cls: "w07-chipg", zone: `g${k}`, k: 2, fx: "fly", ax: 1, ay: 0.5, attrs: 'style="--dy:-90px"', win: `${(k * 0.06).toFixed(2)},${(0.45 + k * 0.06).toFixed(2)}`, html: `${glyph(s.glyphs[0])}<em class="w07-chipg__n fig">${esc(c.strata[s.id])}</em>` })).join("");
  // the lock stands on paper left of Austria's plate (a glyph has no room on the thin seal band)
  const side = screen(d.plans.question.steps[2].cam, 0, 0, 480)[0];
  const stage = `${world("s04", 3, sealLabel(it, c, 2, undefined, { side, dx: -14 }) + chips)}
${it({ id: "q", tag: "figure", cls: "w07-q", zone: "q", k: 0, fx: "pop", win: ".35,1", html: `<blockquote>${esc(fill(c.question, d.vars))}</blockquote><figcaption class="fig">${esc(S.who)}</figcaption>` })}
${it({ id: "leg", tag: "p", cls: "w07-leg w07-leg--s04 fig", zone: "leg", k: 2, win: ".5,1", text: fill(S.legend, d.vars) })}
${it({ id: "box0", tag: "p", cls: "w07-box w07-box--s04", zone: "box0", k: 3, html: `<b class="fig">${esc(d.sheet.box0)}</b>${esc(S.box0)}` })}`;
  return { head: "", stage };
}

/* 6 · live: first the room's root cause sheet (left, step 1: the pen writes the first guess), a dotted arrow, then my laptop
   (right, step 2): a MacBook with Claude on its screen and the twelve kit files landing in the prompt box; numbered captions
   say the order. The sheet and the laptop stand on one line. Slide 7's block flies out of the file grid (views.mjs, lap). */
export const HOST = { sheet: { x: 112, y: 296, w: 440 }, mac: { sw: 800, cx: 1300 }, gap: 40, cap: 24, fact: 760 };
/** A monospace glyph's advance (JetBrains Mono: 0.6 em), so the pen can stand at the end of the handwritten word. */
const MONO = 0.6;
const PEN = `<svg class="w07-pen2" viewBox="-10 -40 330 80" aria-hidden="true" focusable="false"><path class="pen-tip" d="M0 0L13 -3.6V3.6Z"/><path class="pen-cone" d="M13 -3.6L40 -9V9L13 3.6Z"/><path class="pen-grip" d="M40 -9H82V9H40Z"/><path class="pen-grip-l" d="M49 -9V9M58 -9V9M67 -9V9M76 -9V9"/><path class="pen-body" d="M82 -9H226Q236 -9 236 0Q236 9 226 9H82Z"/><path class="pen-clip" d="M172 -9V-13.5H228Q232.5 -13.5 232.5 -10.5"/><path class="pen-ring" d="M204 -9V9"/></svg>`;
export function host(it, ctx, d, c) {
  const S = c.s.host, t = T(d), H = HOST;
  const csv = d.dataFiles.filter((f) => f.endsWith(".csv")).map((f) => f.replace(/\.csv$/, ""));
  if (csv.length !== d.vars.tables) throw new Error(`host: ${csv.length} files in the kit, ${d.vars.tables} tables`);
  if (S.sheetFields.length !== Object.keys(d.sheet.cells).length) throw new Error("host: the drawn sheet has one field per block of the kit's sheet");
  const caption = (text) => { const m = /^(\d) (.+)$/.exec(text); if (!m) throw new Error(`host: caption "${text}" has no number`); return m; };
  // the sheet: its fields in the kit's order; the first carries the ink tab and the pen's word, step 3 its five suspect boxes
  const sh = { ...H.sheet, h: Math.round(H.sheet.w * Math.SQRT2) }, bottom = sh.y + sh.h;
  const roots = d.plans.step3?.roots ?? [];
  const boxRoots = ["deploy", "meta", "delivery", "goods_demand", "payment"].map((rid) => d.strata[roots.find((x) => x.id === rid)?.k ?? 0]);
  const boxes = boxRoots.map((s) => `<b>${glyph(s.glyphs[0], "w07-hs__g")}</b>`).join("");
  const boxKey = `<span class="w07-hs__key">${boxRoots.map((s) => esc(c.strata[s.id])).join(" · ")}</span>`;
  const word = `<span class="w07-hs__hand" data-step="1" data-fx="type" data-win=".25,.85">${esc(S.pen)}</span>`;
  const fields = S.sheetFields.map((label, i) => `<div class="w07-hs__f${i === 0 ? " w07-hs__f--now" : ""}${i === 3 ? " w07-hs__f--key" : ""}"><em>${esc(label)}</em>${i === 3 ? `<span class="w07-hs__boxes">${boxes}</span>${boxKey}` : `<span class="w07-hs__line">${i === 0 ? word : ""}</span>`}</div>`).join("");
  // the pen lies at the end of the word, body up to the right; it rides along as the word is written
  const HS = { pad: 26, head: 102, top: 12, left: 16, hand: 22 }, ww = S.pen.length * HS.hand * MONO;
  // the tip at the end of the word, on its baseline (label 18 px, gap 2, the word's baseline about 20 px into its line)
  const tip = [HS.pad + HS.left + ww + 4, HS.pad + HS.head + HS.top + 18 + 2 + 20];
  const pen = `<i class="w07-hs__pen" data-step="1" data-fx="move" data-win=".25,.85" data-ease="linear" style="left:${(tip[0] - 10).toFixed(1)}px;top:${tip[1] - 40}px;--dx:${(-ww).toFixed(1)}px">${PEN}</i>`;
  const sheet = it({ id: "sheet", tag: "div", cls: "w07-hs fig", zone: "sheet", k: 0, fx: "fade", win: ".1,.7", attrs: `style="left:${sh.x}px;top:${sh.y}px;width:${sh.w}px;height:${sh.h}px"`, html: `<header><b>${esc(d.sheet.title)}</b><span>${esc(S.sheetSub)}</span></header><div class="w07-hs__fs">${fields}</div><p class="w07-hs__foot">${esc(S.sheetFoot)}</p>${pen}` });
  // the MacBook stands on the sheet's bottom line, its deck's front edge ends at mac.right
  const probe = macbook({ cx: 0, top: 0, sw: H.mac.sw });
  const M = macbook({ cx: H.mac.cx, top: bottom - probe.base.y1, sw: H.mac.sw });
  const win = { x: M.S.x0 + 20, y: M.S.y0 + M.mb + 14, w: M.S.x1 - M.S.x0 - 40 };
  win.h = M.S.y1 - 16 - win.y;
  const ay = Math.round((M.S.y0 + M.S.y1) / 2), ax0 = sh.x + sh.w + H.gap, ax1 = Math.round(M.L.x0) - H.gap;
  const draw = `<svg class="w07-mac" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><path class="w07-mac__ar w07-mac__ar--dot" d="M${ax0} ${ay}H${ax1 - 4}" data-step="2" data-fx="fade" data-win="0,.4"/><path class="w07-mac__ar" d="M${ax1 - 10} ${ay - 9}L${ax1} ${ay}L${ax1 - 10} ${ay + 9}" data-step="2" data-fx="fade" data-win=".35,.5"/><g data-step="2" data-fx="fade" data-win=".3,.8">${M.svg}</g></svg>`;
  const files = csv.map((f, i) => `<i class="w07-hatt" data-step="3" data-fx="fly" style="--dy:-26px" data-win="${(0.05 + i * 0.04).toFixed(2)},${(0.45 + i * 0.04).toFixed(2)}">${glyph("file", "w07-hatt__g")}<span>${esc(f)}</span></i>`).join("");
  const cw = claudeWindow(it, c, { id: "win", thread: "", label: null, k: 2, zone: "win", cls: "w07-cw--mac", attach: `<div class="w07-hatts">${files}</div>`, fx: "fade", win: ".45,1", attrs: `style="left:${win.x}px;top:${win.y}px;width:${win.w}px;height:${win.h}px"` });
  const capY = bottom + H.cap, [, n1, c1] = caption(S.sheet), [, n2, c2] = caption(S.laptop);
  const cap = (id, k, x, n, text) => it({ id, tag: "p", cls: `w07-cap w07-cap--${n} fig`, zone: id, k, win: k ? ".5,1" : ".3,.8", attrs: `style="left:${Math.round(x)}px;top:${capY}px"`, html: `<b>${n}</b><span>${esc(text)}</span>` });
  const stage = `${sheet}${draw}${cw}
${cap("cap1", 0, sh.x, n1, c1)}${cap("cap2", 2, M.base.x0, n2, c2)}
${it({ id: "pd", tag: "p", cls: "w07-pd fig", zone: "pd", k: 3, fx: "pop", win: ".55,1", attrs: `style="left:${Math.round(M.base.x0 + 34 + 12 + c2.length * 22 * MONO + 40)}px;top:${capY + 7}px"`, html: `${glyph("lock", "w07-fgl")}<span>${esc(S.personal)}</span>` })}
${it({ id: "fact", tag: "p", cls: "w07-tag w07-tag--s05 w07-tag--line fig", zone: "fact", k: 2, win: ".6,1", attrs: `style="left:${sh.x}px;top:${capY + 54}px"`, text: `${S.fact} · ${t(S.factSrc)}` })}`;
  return { head: hd(it, t(S.h), { intro: S.intro, cls: "headline--host" }), stage };
}

/* 6 · silos: eight systems, eight screens of their own; they fall into one block, the seam between two strata stays a question */
const spark = (id, A) => {
  const W = 166, H = 52, svg = (body) => `<svg class="w07-pan__c" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">${body}</svg>`;
  if (id === "log") return svg(`<path d="M0 ${H - 0.5}H${W}${A.logDays.map((x) => `M${((x * W) / 82).toFixed(1)} ${H - 1}V${H - 24}`).join("")}"/>`);
  // every chart from zero, so a sag is drawn at its true share
  const v = A.charts[id], hi = Math.max(...v);
  return svg(`<path d="M0 ${H - 0.5}H${W}"/><polyline points="${v.map((y, i) => `${((i * W) / (v.length - 1)).toFixed(1)},${(H - 2 - (y / hi) * (H - 8)).toFixed(1)}`).join(" ")}"/>`);
};
export function silos(it, ctx, d, c) {
  const S = c.s.silos, t = T(d), A = d.act2, cam = d.plans.silos.steps[0].cam;
  const [, step, len] = SILOS.fall;
  // a panel's tick claims its own view raised nothing since the first low day (the digest's rule); the shop shows the sag,
  // the courier has no chart at all, only its table row
  const status = (id) => {
    if (id === "shop") return "down";
    if (id === "courier") return "";
    if (id !== "log" && A.alarms[id].length) throw new Error(`silos: ${id} flags in its own view, its tick would not hold`);
    return "check";
  };
  const xOf = (k) => SILOS.x + k * (SILOS.w + SILOS.gap);
  const panels = d.strata.map((s, k) => {
    const st = status(s.id), body = s.id === "courier" ? `<p class="w07-pan__row fig">${esc(t(S.courierRow))}</p>` : spark(s.id, A);
    const mark = st ? `<i class="w07-pan__st" data-step="1" data-fx="pop" data-win="${(0.1 + k * 0.05).toFixed(2)},${(0.5 + k * 0.05).toFixed(2)}">${glyph(st)}</i>` : "";
    return it({ id: `pan${k}`, tag: "div", cls: `w07-pan${s.id === "courier" ? " w07-pan--quiet" : ""}`, zone: `pan${k}`, k: 0, fx: "pop", win: `${(0.3 + k * 0.05).toFixed(2)},${(0.7 + k * 0.04).toFixed(2)}`, out: 2, outWin: `${(k * step).toFixed(2)},${(k * step + 0.08).toFixed(2)}`, attrs: `style="left:${xOf(k)}px;top:${SILOS.y}px;width:${SILOS.w}px;height:${SILOS.h}px"`, html: `<header class="fig">${s.glyphs.map((g) => glyph(g)).join("")}<span>${esc(c.strata[s.id])}</span></header>${body}${mark}` });
  }).join("");
  // the fall: each panel's frame flies onto the front face of its stratum (w07-data.js moves the corners with press 2)
  const pts = (list) => list.map((p) => p.join(",")).join(" ");
  const frames = d.strata.map((s, k) => {
    const x = xOf(k), y = SILOS.y, face = [[0, s.top], [X1, s.top], [X1, s.bot], [0, s.bot]].map(([wx, wy]) => screen(cam, wx, wy, 480));
    return `<path data-k="${k}" data-from="${pts([[x, y], [x + SILOS.w, y], [x + SILOS.w, y + SILOS.h], [x, y + SILOS.h]])}" data-to="${pts(face)}" d="M0 0"/>`;
  }).join("");
  // the seam: the boundary of the shop and the courier strata along the front face and back along the right one
  const yb = d.strata[2].bot, s0 = screen(cam, 0, yb, 480), s1 = screen(cam, X1, yb, 480), s2 = screen(cam, X1, yb, 0);
  const seamD = `M${s0}L${s1}L${s2}`;
  const fall = `<svg class="w07-fall" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false" data-fall="${SILOS.fall.join(",")}">${frames}<g data-step="3" data-fx="fade" data-win="0,.6"><path class="w07-seam__h" d="${seamD}"/><path class="w07-seam" d="${seamD}"/></g></svg>`;
  const seamQ = it({ id: "seamq", tag: "p", cls: "w07-seamq", zone: "seamq", k: 3, fx: "pop", win: ".4,1", attrs: `style="left:${s2[0] + 24}px;top:${s2[1] - 26}px"`, html: "<b>?</b>" });
  // the seam's question stands under its mark, right of the block
  const seamT = it({ id: "seamt", tag: "p", cls: "w07-leg w07-leg--seam fig", zone: "seamt", k: 3, win: ".5,1", attrs: `style="left:${s2[0] + 18}px;top:${s2[1] + 42}px"`, text: S.seam });
  // the legend says what a panel is, what the arrow and the grey courier panel mean
  const legend = it({ id: "leg", tag: "p", cls: "w07-leg w07-leg--s6 fig", zone: "leg", k: 1, out: 2, attrs: `style="left:${SILOS.x}px;top:${SILOS.y + SILOS.h + 22}px"`, html: `${esc(S.legend)}<br>${esc(S.fig)}` });
  const land = (k) => k * step + len;
  const labels = d.strata.map((s, k) => at(it, { scr: [SILOS.labelX, SILOS.rungs[k]] }, { id: `l${k}`, tag: "p", k: 2, cls: "w07-stratum w07-stratum--silos", zone: `l${k}`, ax: 0, ay: 0.5, win: `${(land(k) - 0.06).toFixed(2)},${Math.min(1, land(k) + 0.1).toFixed(2)}`, html: `${s.glyphs.map((g) => glyph(g)).join("")}<span>${esc(c.strata[s.id])}</span>` })).join("");
  const disp = it({ id: "disp", tag: "div", cls: "w07-eight", zone: "disp", k: 2, fx: "fade", win: ".8,1", attrs: `style="right:${1920 - SILOS.disp[0]}px;top:${SILOS.disp[1]}px"`, html: `<span><b>${d.vars.sources}</b><em class="fig">${esc(S.disp[0])}</em></span>${glyph("right", "w07-eight__a")}<span><b>1</b><em class="fig">${esc(S.disp[1])}</em></span>` });
  return { head: hd(it, t(S.h), { cls: "headline--a2", kick: S.kicker }), stage: `${world("s6", 3, labels)}${panels}${legend}${seamT}${fall}${seamQ}${disp}` };
}

/* 7 · shift: then and now on one prediction of the Sivec case. The prediction runs across the top; under it two equal columns
   split by one hairline. Then (left): a tall stack of pipeline boxes grows and answers only what and when; the why is a hunt
   across eight separate screens, the ticket and the minutes. Now (right): the stack folds into a compact grey ladder (it stays,
   so the export still shows then), Claude's window reads the one database, the tickets and the notes and answers all four;
   the database is the small block under the window, one pipe up into it, the measured script beside it. */
const SH = {
  chart: [112, 372, 1408, 156], lane: 548, top: 600, bottom: 998, rule: 960, cols: [112, 1008], colW: 800,
  // the stack: full on press 2 (h0, gap g0), folded on press 3 (h1, g1), top anchored so the output tags never move
  box: { x: 112, w: 288, h0: 50, g0: 8, h1: 38, g1: 4 },
  tags: [436, 606], hunt: [436, 660, 500, 338], win: [1008, 600, 800, 240], disp: [1400, 870], pipeDay: 16,
};
export function shift(it, ctx, d, c) {
  const S = c.s.shift, A = d.act2, weeks = d.get("rules.baseline_weeks"), pct = d.get("rules.flag_day_pct") / 100;
  const v = { ...d.vars, weeks }, t = (s) => fill(s, v);
  const fl = d.day("problem.first_low_day"), last = d.get("data.days") - 1, d0 = fl - 7 * weeks;
  if (A.heavyFlags[0] !== fl) throw new Error("shift: the band no longer breaks on the first low day");
  // the chart: German orders over the weight split per day, four weeks before the first low day to the last day
  const [cx, cy, cw, ch] = SH.chart, top = cy + 30, bot = cy + ch - 34, ymax = Math.ceil(Math.max(...A.heavy.slice(d0)) / 10) * 10;
  const X = (day) => (cx + 8 + ((day - d0) * (cw - 16)) / (last - d0)).toFixed(1), Y = (n) => (bot - (n / ymax) * (bot - top)).toFixed(1);
  const line = (from, to) => A.heavy.slice(from, to + 1).map((n, i) => `${X(from + i)},${Y(n)}`).join(" ");
  const days = Array.from({ length: last - d0 + 1 }, (_, i) => d0 + i);
  const band = `M${days.map((day) => `${X(day)} ${Y(A.base[day])}`).join("L")}L${[...days].reverse().map((day) => `${X(day)} ${Y(pct * A.base[day])}`).join("L")}Z`;
  const baseL = `M${days.map((day) => `${X(day)} ${Y(A.base[day])}`).join("L")}`;
  const tick = (day, k, win) => `<path d="M${X(day)} ${bot}v8" data-step="${k}" data-fx="fade"${win ? ` data-win="${win}"` : ""}/>`;
  const chart = `<svg class="w07-pred" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false">
<path class="w07-pred__ax" d="M${cx} ${bot}H${cx + cw}" data-step="0" data-fx="fade"/>${tick(d0, 0)}${tick(fl, 1, ".5,1")}${tick(last, 1, ".5,1")}
<path class="w07-pred__band" d="${band}" data-step="1" data-fx="fade" data-win="0,.5"/><path class="w07-pred__base" d="${baseL}" data-step="1" data-fx="fade" data-win="0,.5"/>
<polyline class="w07-pred__l" points="${line(d0, fl - 1)}" data-step="0" data-fx="fade" data-win=".3,1"/>
<polyline class="w07-pred__l" pathLength="1" points="${line(fl - 1, last)}" data-step="1" data-fx="draw" data-win=".4,1"/>
</svg>`;
  // day labels under the axis (the first left on its tick, the break centred, the last ending on its tick), value labels at the line
  const dayLab = (day, k, align, win) => {
    const x = Number(X(day)), pos = align === "r" ? `right:${(1920 - x).toFixed(1)}px` : align === "c" ? `left:${(x - 40).toFixed(1)}px;width:80px;text-align:center` : `left:${x}px`;
    return it({ id: `dl${day}`, tag: "p", cls: "w07-pred__d fig", zone: `dl${day}`, k, win, attrs: `style="${pos};top:${bot + 14}px"`, text: d.dayLabel(A.isoOf(day)) });
  };
  const valLab = (id, day, n, k, text, win, below = 0) => it({ id, tag: "p", cls: "w07-pred__v fig", zone: id, k, win, attrs: `style="left:${Number(X(day)) + (below ? 14 : 0)}px;top:${Number(Y(n)) + (below || -52)}px"`, text });
  const ask = it({ id: "ask", tag: "p", cls: "w07-ask qd", zone: "ask", k: 0, text: t(S.ask) });
  const series = it({ id: "ser", tag: "p", cls: "w07-pred__s fig", zone: "ser", k: 0, attrs: `style="right:${1920 - SH.cols[1] - SH.colW}px;top:${cy - 2}px"`, html: `${esc(t(S.series))}<span data-step="1" data-fx="fade" data-win=".5,1"> · ${esc(S.band)}</span>` });
  const labs = `${dayLab(d0, 0, "l", ".3,1")}${dayLab(fl, 1, "c", ".5,1")}${dayLab(last, 1, "r", ".5,1")}${valLab("vb", d0 + 3, Math.max(...A.heavy.slice(d0, d0 + 7)), 0, t(S.before), ".5,1")}${(() => {
    // the after label stands right of the line's end, clear of the axis, centred on the last value (two lines at most)
    const vx = Number(X(last)) + 16, vw = 1808 - vx;
    return it({ id: "va", tag: "p", cls: "w07-pred__v fig", zone: "va", k: 1, win: ".7,1", attrs: `style="left:${vx.toFixed(1)}px;width:${vw.toFixed(1)}px;white-space:normal;top:${Number(Y(A.heavy[last])) - 24}px"`, text: t(S.after) });
  })()}`;
  // the two columns and the hairline between them; each column names itself
  const rule = it({ id: "rule", tag: "i", cls: "w07-colrule", zone: "rule", k: 2, fx: "fade", win: "0,.4", attrs: `style="left:${SH.rule}px;top:${SH.lane}px;height:${SH.bottom - SH.lane}px"` });
  const lane = (id, k, x, text, win) => it({ id, tag: "p", cls: "w07-lane fig", zone: id, k, win, attrs: `style="left:${x}px;top:${SH.lane}px"`, text });
  // then: the stack grows bottom up on press 2; on press 3 it folds into the grey ladder (lib/w07-data.js plays the fold from
  // data-y0 / data-y1 and the two heights); the output tags sit beside its top box, which never moves
  const B = SH.box, n = S.stack.length;
  const stack = S.stack.map((name, i) => {
    const up = n - 1 - i, y0 = SH.top + up * (B.h0 + B.g0), y1 = SH.top + up * (B.h1 + B.g1);
    return it({ id: `stk${i}`, tag: "p", cls: "w07-stk", zone: `stk${i}`, k: 2, fx: "pop", win: `${(i * 0.06).toFixed(2)},${(0.3 + i * 0.06).toFixed(2)}`, attrs: `style="left:${B.x}px;top:${y0}px;width:${B.w}px;height:${B.h0}px"`, html: `<span class="w07-stk__in" data-fold="${i}" data-dy="${y1 - y0}" data-h0="${B.h0}" data-h1="${B.h1}"><i class="w07-stk__f"></i><b class="fig">${esc(name)}</b></span>` });
  }).join("");
  const tags = (list, on, k) => list.map((w, i) => `<span${i < on ? "" : ' class="is-off"'}${k ? ` data-step="${k}" data-fx="pop" data-win="${(0.62 + i * 0.07).toFixed(2)},${(0.86 + i * 0.04).toFixed(2)}"` : ""}>${glyph(i < on ? "check" : "dash")}${esc(w)}</span>`).join("");
  const thenTag = it({ id: "tthen", tag: "p", cls: "w07-tags fig", zone: "tthen", k: 2, win: ".55,1", attrs: `style="left:${SH.tags[0]}px;top:${SH.tags[1]}px"`, html: tags(S.tags, 2) });
  // the why was a hunt: eight separate screens, the ticket and the minutes, in one dashed box
  const [hx, hy, hw, hh] = SH.hunt;
  const screens = d.strata.map((s) => `<i>${glyph(s.glyphs[0])}</i>`).join("");
  const hunt = it({ id: "hunt", tag: "div", cls: "w07-hunt", zone: "hunt", k: 2, win: ".4,.9", attrs: `style="left:${hx}px;top:${hy}px;width:${hw}px;height:${hh}px"`, html: `<p class="w07-hunt__q fig">${esc(S.why)}</p><p class="w07-hunt__s">${screens}</p><p class="w07-hunt__t fig"><span>${glyph("ticket")}${esc(S.ticket)}</span><span>${glyph("file")}${esc(S.minutes)}</span></p>` });
  // now: Claude reads the one database, the tickets and the notes together; its answer carries all four
  const nowTag = `<p class="w07-tags w07-tags--now fig">${tags(S.tags, 4, 3)}</p>`;
  const reads = S.reads.split(" · ");
  if (reads.length !== 3) throw new Error("shift: the window reads three things");
  const attach = `<div class="w07-reads fig">${reads.map((r, i) => { const [word, file] = r.split("|"); return `<span>${glyph(["db", "ticket", "file"][i])}${esc(word)}<small>${esc(file)}</small></span>`; }).join("")}</div>`;
  const win = claudeWindow(it, c, { id: "cw", thread: nowTag, label: null, k: 3, zone: "cw", cls: "w07-cw--shift", attach, fx: "fly", attrs: 'style="--dy:28px"', win: ".25,.7" });
  // the database is the block under the window (views.mjs, shiftv): one pipe from its top face up into the window
  const cam = d.plans.shift.steps[0].cam, pd = d0 + SH.pipeDay, [px, py] = screen(cam, pd * 15 + 7.5, HI * d.series.index.DE.t[pd], 400);
  const [qx, qy, qw, qh] = SH.win, wb = qy + qh;
  if (px < qx + 120 || px > qx + 360 || py < wb + 24) throw new Error(`shift: the pipe would not rise from the block into the window (${px}, ${py})`);
  const lines = it({ id: "lines", tag: "div", cls: "w07-lines", zone: "lines", k: 3, win: ".6,1", attrs: `style="left:${SH.disp[0]}px;top:${SH.disp[1]}px"`, html: `<b class="w07-disp" data-count="0,${A.digestLines},0" data-step="3" data-fx="none" data-win=".6,1">${A.digestLines}</b><span><em class="fig">${esc(S.lines[0])}</em><em class="fig">${esc(S.lines[1])}</em></span>` });
  const ly = SH.tags[1] + 17;
  const read = `<svg class="w07-reads__l" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><path pathLength="1" d="M${B.x + B.w + 4} ${ly}H${SH.tags[0] - 4}" data-step="2" data-fx="draw" data-win=".5,.7"/><path class="w07-pipe7" pathLength="1" d="M${px} ${py - 4}V${wb + 6}" data-step="3" data-fx="draw" data-win=".55,.85"/></svg>`;
  const stage = `${world("s7", 3, "")}${chart}${ask}${series}${labs}${rule}${lane("lthen", 2, SH.cols[0], S.then)}${stack}${thenTag}${hunt}${lane("lnow", 3, SH.cols[1], S.now, ".2,.6")}${read}${win}${lines}`;
  return { head: hd(it, t(S.h), { cls: "headline--a2", intro: S.intro }), stage };
}

/* 9 · the plan: one loop round the block with five stations; three of them run every morning, two on an alarm */
const LOOP = { c: [1180, 630], r: [600, 312], disc: 30, deg: [180, 252, 324, 36, 108], glyphs: ["down", "check", "envelope", "search", "log"], side: ["l", "t", "r", "r", "b"] };
const LOOP_WIN = { arcs: [[1, "0,.3"], [1, ".45,.75"], [2, "0,.25"], [2, ".4,.6"], [2, ".75,1"]], stations: [[0, ".7,1"], [1, ".25,.45"], [1, ".7,.9"], [2, ".2,.4"], [2, ".55,.75"]] };
export function plan(it, ctx, d, c) {
  const S = c.s.plan, rad = (a) => (a * Math.PI) / 180, on = (a) => [LOOP.c[0] + LOOP.r[0] * Math.cos(rad(a)), LOOP.c[1] + LOOP.r[1] * Math.sin(rad(a))];
  const pos = LOOP.deg.map(on);
  // the arc from station i to the next, sampled every degree, stopping 6 px outside both discs
  const arc = (i) => {
    const j = (i + 1) % 5, a0 = LOOP.deg[i], a1 = LOOP.deg[j] + (LOOP.deg[j] < a0 ? 360 : 0), out = [];
    for (let a = a0; a <= a1; a += 1) {
      const q = on(a);
      if (Math.hypot(q[0] - pos[i][0], q[1] - pos[i][1]) > LOOP.disc + 6 && Math.hypot(q[0] - pos[j][0], q[1] - pos[j][1]) > LOOP.disc + 6) out.push(q);
    }
    return `M${out.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("L")}`;
  };
  const arcs = LOOP_WIN.arcs.map(([k, w], i) => `<path pathLength="1" d="${arc(i)}" data-step="${k}" data-fx="draw" data-win="${w}"/>`).join("");
  const stations = pos.map((p, i) => {
    const [k, w] = LOOP_WIN.stations[i], side = LOOP.side[i], gap = LOOP.disc + 14;
    const lx = side === "l" ? p[0] - gap : side === "r" ? p[0] + gap : p[0], ly = side === "t" ? p[1] - gap : side === "b" ? p[1] + gap - 8 : p[1];
    return it({ id: `sd${i}`, tag: "i", cls: "w07-lstn", zone: `sd${i}`, k, fx: "pop", win: w, attrs: `style="left:${p[0].toFixed(0)}px;top:${p[1].toFixed(0)}px"`, html: glyph(LOOP.glyphs[i]) })
      + it({ id: `sn${i}`, tag: "p", cls: "w07-lstn__n", zone: `sn${i}`, k, fx: "fade", win: w, attrs: `style="left:${lx.toFixed(0)}px;top:${ly.toFixed(0)}px"`, html: `<span class="w07-lstn__t w07-lstn__t--${side}">${esc(S.stations[i])}${i === 3 ? `<em class="fig">${esc(S.searchFig)}</em>` : ""}</span>` });
  }).join("");
  const tag = it({ id: "tag", tag: "p", cls: "w07-tag w07-tag--plan fig", zone: "tag", k: 2, win: ".8,1", text: S.tag });
  return { head: hd(it, S.h, { cls: "headline--a2" }), stage: `${world("s06", 2)}<svg class="w07-loop" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false">${arcs}</svg>${stations}${tag}` };
}

/* 8 · every source has a road: the names on a ladder, each road by its way in, streams into the strata, the counts */
export function sources(it, ctx, d, c, takes) {
  const S = c.s.sources, t = T(d), P = d.plans.sources, road = P.roadX, rungs = P.ladder;
  const col = d.strata.map((s, k) => at(it, { scr: [112, rungs[k]] }, { id: `s${k}`, tag: "p", k: 1, cls: "w07-stratum", zone: `s${k}`, ax: 0, ay: 0.5, win: `${(k * 0.06).toFixed(2)},${(0.5 + k * 0.06).toFixed(2)}`, html: `${s.glyphs.map((g) => glyph(g)).join("")}<span>${esc(c.strata[s.id])}</span><b class="fig" data-step="2" data-fx="none" data-count="0,${s.rows},0" data-win="${(0.35 + (7 - k) * 0.06).toFixed(2)},${(0.75 + (7 - k) * 0.03).toFixed(2)}">${num(s.rows, d.lang)}</b>` })).join("");
  // every road carries its way in (ein Weg je Quelle), the dated ones from the vendors' pages (the source line)
  const tags = d.strata.map((s, i) => at(it, { scr: [(road[0] + road[1]) / 2, rungs[i] - 12] }, { id: `c${i}`, k: 3, cls: "w07-tag fig", zone: `c${i}`, fx: "pop", ax: 0.5, ay: 1, win: `${(0.1 + i * 0.07).toFixed(2)},${(0.5 + i * 0.06).toFixed(2)}`, text: S.costs[s.id] })).join("");
  // the nightly load: one dot runs down every road at once on the last press (w07-data.js), along the roads' own points
  const fc = P.steps[0].cam;
  const pulse = `<svg class="w07-pulse" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false" data-press="4">${d.strata.map((s, k) => `<circle r="6" cx="-20" cy="-20" opacity="0" data-road="${[[road[0] + 60, rungs[k]], [road[1], rungs[k]], screen(fc, 0, (s.top + s.bot) / 2, 480)].map((q) => q.join(",")).join(" ")}"/>`).join("")}</svg>`;
  // the script's name sits over the ads road, clear of the block, its leader down to the road's way in
  const api = at(it, { scr: [road[0], rungs[0] - 50] }, { id: "api", k: 4, cls: "w07-lb fig", zone: "api", ax: 0, ay: 1, html: S.api.split(": ").map(esc).join(":<br>") });
  const depth = at(it, { c: "DE", x: 0, y: -368, dy: 5 }, { id: "dn", k: 2, cls: "w07-dlab fig", zone: "dn", ax: 0, ay: 0, win: ".6,1", text: S.depthNote });
  // the display number: every row of the twelve tables, summed under the column, its leader into the foot of the block
  const total = d.strata.reduce((sum, s) => sum + s.rows, 0);
  const sum = at(it, { scr: [SOURCES_TOTAL[0] - 48, SOURCES_TOTAL[1]] }, { id: "tot", tag: "p", k: 2, cls: "w07-total", zone: "tot", ax: 1, ay: 0.5, win: ".7,1", html: `<b class="w07-disp" data-count="0,${total},0" data-step="2" data-fx="none" data-win=".7,1">${num(total, d.lang)}</b><em class="fig">${esc(S.totalCap)}</em>` });
  const rowsCap = at(it, { scr: [SOURCES_TOTAL[0] - 48, rungs[0] - 34] }, { id: "rcap", tag: "p", k: 2, cls: "w07-rcap fig", zone: "rcap", ax: 1, ay: 1, win: ".2,.6", text: S.rowsCap });
  const term = takes.connector.text ? it({ id: "term", tag: "div", cls: "w07-term out", zone: "term", k: 4, html: `<p class="fig">$ python3 tools/fetch_ads.py</p><p class="fig" data-rec="take">${esc(takes.connector.text.split("\n")[0])}</p>` }) : "";
  const stage = `${world("s07", 4, col + tags + api + depth + sum + rowsCap)}${pulse}
${it({ id: "tsum", tag: "p", cls: "w07-sum", zone: "tsum", k: 0, html: `<b>${d.vars.sources}</b> ${esc(S.sourcesWord)} · <b>${d.vars.tables}</b> ${esc(S.tablesWord)}` })}
${term}
${it({ id: "csrc", tag: "p", cls: "w07-src fig", zone: "csrc", k: 3, text: t(S.costSrc) })}
${it({ id: "dfig", tag: "p", cls: "w07-src w07-src--dark fig", zone: "dfig", k: 2, win: ".85,1", text: S.fig })}`;
  return { head: hd(it, t(S.h)), stage };
}

/* 10 · eight tools on one picture: one press per zone, its bracket drawn in ink and its names on leaders; the zones before step back */
export function tools(it, ctx, d, c) {
  const S = c.s.tools;
  const homes = TOOLS_GRID.flatMap(({ k, tools, ax }, g) => tools.map((i, n) => at(it, toolAt(g, n), { id: `m${i}`, tag: "p", k, cls: "w07-tool", zone: `m${i}`, fx: "pop", ax, ay: 1, win: `${(0.3 + n * 0.14).toFixed(2)},${Math.min(1, 0.75 + n * 0.08).toFixed(2)}`, focus: i, html: `${esc(S.rows[i - 1])}<small class="fig">${esc(S.hints[i - 1])}</small>` }))).join("");
  const zones = TOOLS_GRID.map(({ k }, g) => it({ id: `z${g}`, tag: "p", cls: `w07-zone w07-zone--${g} fig`, zone: `z${g}`, k, win: "0,.4", text: S.zones[g] })).join("");
  // the planted slip lies on paper under the block, its leader up to the root it belongs to (the depth zone's)
  const slipAt = `<div class="w07-at" data-w07-at='${JSON.stringify({ scr: TOOLS_SLIP })}' data-ax="0.5" data-ay="0" data-w07-focus="4">${slip(it, d, c, { k: 3, mode: "id", cls: "w07-slip--s08 w07-slip--grey", attrs: 'style="--dy:40px"' })}</div>`;
  const stage = `${world("s08", 4, homes + slipAt)}${zones}`;
  return { head: hd(it, S.h), stage };
}

/* 11 · on paper: slide 8's picture moves aside, dimmed; the room's sheet (the same one slides 10 to 15 carry) slides up,
 * box 0 takes the first suspicion, then the kit line of strip S1 lands on its head */
export function paper(it, ctx, d, c) {
  const S = c.s.paper, t = T(d);
  const kit = kitLine(it, c, { k: 3, label: S.kit, line: d.vars.lineS1 });
  const stage = `${world("s09", 3, "", { cls: "w07-scene--dim" })}
${roomSheet(d, c, "paper", kit, false, { k: 1, fx: "move", attrs: ' style="--dy:340px"' })}
${it({ id: "key", tag: "p", cls: "w07-keyfile fig", zone: "key", k: 3, win: ".4,1", html: `${glyph("file", "w07-fgl")}<span>${esc(S.keyFig)}</span>` })}`;
  return { head: hd(it, t(S.h), { intro: S.intro }), stage };
}
