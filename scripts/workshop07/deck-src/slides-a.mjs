/**
 * Slides 1 to 11, acts 1 and 2 "Der Fall" and "Die Daten": the cover, the real case, the invented shop and its question, the
 * room's setup, the eight systems that fall into one block, then and now on one prediction, the sources, the plan as the
 * daily loop, the eight tools. Every slide body is a function of (it, ctx, d, c, takes) and returns { head, stage }.
 */
import { esc, fill } from "./motion.mjs";
import { GLYPHS as GLYPH_PATHS, RAIL, at, glyph, head, slip, world } from "./parts.mjs";
import { SILOS, SOURCES_TOTAL, TOOLS_GRID, TOOLS_SLIP, ladder, screen, toolAt } from "./views.mjs";
import { globe } from "./globe.mjs";
import { num } from "./data.mjs";
import { nowGhost } from "./slides-past.mjs";

const T = (d) => (s) => fill(s, d.vars);
const hd = (it, text, o = {}) => head(it, text, o);
const X1 = 83 * 15;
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
export function intro(it, ctx, d, c) {
  const S = c.s.intro, t = T(d), xs = [0, 1, 2, 3].map((i) => IN.x0 + i * IN.pitch), cy = IN.y + IN.tile / 2;
  if (S.partCaps.length !== 4 || S.partLines.length !== 4 || S.take.length !== 3) throw new Error("intro: four parts and three things to take home");
  const lines = [0, 1, 2].map((i) => `<path pathLength="1" d="M${xs[i] + IN.tile + IN.gap} ${cy}H${xs[i + 1] - IN.gap}" data-step="0" data-fx="draw" data-win="${(0.25 + i * 0.12).toFixed(2)},${(0.75 + i * 0.08).toFixed(2)}"/>`).join("");
  const tiles = RAIL.map((g, i) => `<div class="w07-it" data-big="${i}" style="left:${xs[i]}px;top:${IN.y}px" data-step="0" data-fx="fade" data-win="0,.5">${i === 0 ? '<i class="w07-it__on" data-step="6" data-fx="fade" data-win=".8,1"></i>' : ""}<span class="w07-it__in" data-step="${i + 1}" data-fx="pop">${big(GLYPH_PATHS[g])}</span></div>`).join("");
  const parts = c.acts.map((name, i) => it({ id: `pt${i}`, tag: "p", cls: "w07-pt fig", zone: `pt${i}`, k: i + 1, fx: "move", win: ".12,.8", attrs: `style="left:${xs[i]}px;top:${IN.y + IN.tile + 34}px;--dy:14px"`, html: `<span class="w07-pt__n">${esc(t(S.partCaps[i]))}</span><span class="w07-pt__t">${esc(name)}</span><span class="w07-pt__l">${esc(t(S.partLines[i]))}</span>` })).join("");
  const icons = [FOLDER, GLYPH_PATHS.skill, GLYPH_PATHS.envelope];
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
${it({ id: "box0", tag: "p", cls: "w07-box w07-box--s04", zone: "box0", k: 3, text: S.box0 })}`;
  return { head: "", stage };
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

/* 11 · the plan: one loop round the block with five stations, each with what runs there; three run every morning, two on an alarm */
const LOOP = { c: [1180, 630], r: [600, 312], disc: 30, deg: [180, 256, 316, 44, 104], glyphs: ["down", "check", "envelope", "search", "file"], side: ["l", "t", "ru", "r", "b"] };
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
  // the loop's direction: one arrowhead where the last arc (Merken) reaches Laden, so what is kept feeds the next run
  const end = arc(4).slice(1).split("L").slice(-2).map((q) => q.split(" ").map(Number)), ang = Math.atan2(end[1][1] - end[0][1], end[1][0] - end[0][0]);
  const tip = end[1], wing = (s) => [tip[0] - 14 * Math.cos(ang + s * 0.45), tip[1] - 14 * Math.sin(ang + s * 0.45)].map((v) => v.toFixed(1)).join(" ");
  const head = `<path class="w07-loop__end" d="M${wing(1)}L${tip.map((v) => v.toFixed(1)).join(" ")}L${wing(-1)}" data-step="${LOOP_WIN.arcs[4][0]}" data-fx="fade" data-win=".9,1"/>`;
  const stations = pos.map((p, i) => {
    const [k, w] = LOOP_WIN.stations[i], side = LOOP.side[i], gap = LOOP.disc + 14;
    // ru: right of the disc with its subline above the name (Melden, where the next arc leaves down to the right)
    const lx = side === "l" ? p[0] - gap : side === "r" || side === "ru" ? p[0] + gap : p[0], ly = side === "t" ? p[1] - gap : side === "b" ? p[1] + gap - 8 : p[1];
    return it({ id: `sd${i}`, tag: "i", cls: "w07-lstn", zone: `sd${i}`, k, fx: "pop", win: w, attrs: `style="left:${p[0].toFixed(0)}px;top:${p[1].toFixed(0)}px"`, html: glyph(LOOP.glyphs[i]) })
      + it({ id: `sn${i}`, tag: "p", cls: "w07-lstn__n", zone: `sn${i}`, k, fx: "fade", win: w, attrs: `style="left:${lx.toFixed(0)}px;top:${ly.toFixed(0)}px"`, html: `<span class="w07-lstn__t w07-lstn__t--${side}"><span>${esc(S.stations[i])}</span><em class="fig">${esc(fill(S.stationSubs[i], d.vars))}</em></span>` });
  }).join("");
  // the note in two lines, broken where part 4 begins: after the semicolon if there is one (EN), else after the comma (DE)
  const sep = S.tag.includes("; ") ? "; " : ", ";
  const cut = S.tag.indexOf(sep) + 1;
  if (cut < 1) throw new Error("plan: the note lost the clause it breaks after");
  const tag1 = S.tag.slice(0, cut), tag2 = S.tag.slice(cut + 1);
  const tag = it({ id: "tag", tag: "p", cls: "w07-tag w07-tag--plan fig", zone: "tag", k: 2, win: ".8,1", html: `${esc(tag1)}<br>${esc(tag2)}` });
  return { head: hd(it, fill(S.h, d.vars), { cls: "headline--a2" }), stage: `${world("s06", 2)}<svg class="w07-loop" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false">${arcs}${head}</svg>${stations}${tag}` };
}

/* 9 · every source has a road: the names on a ladder, each road by its way in, streams into the strata, the counts */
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
  // now's laptop and window under the world, its twelve chips over it: the block appears where the chips were (slides-past.mjs)
  const ghost = nowGhost(d, c);
  const stage = `${ghost.under}${world("s07", 4, col + tags + api + depth + sum + rowsCap)}${ghost.over}${pulse}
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
  // where the methods live: the skill's file, small under the headline (the slide says the skill holds them)
  const chip = it({ id: "skill", tag: "p", cls: "w07-hfig w07-skillchip fig", zone: "skill", k: 0, win: ".3,.8", html: `${glyph("skill", "w07-fgl")}<span>${esc(S.skillChip)}</span>` });
  const stage = `${world("s08", 4, homes + slipAt)}${zones}`;
  return { head: hd(it, S.h) + chip, stage };
}
