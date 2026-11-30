/**
 * Slides 1 to 11, acts 1 and 2 "Der Fall" and "Die Daten": the cover, the real case, the invented shop and its question, the
 * room's setup, the eight systems that fall into one block, then and now on one prediction, the sources, the plan as the
 * daily loop, the eight tools and the paper. Every slide body is a function of (it, ctx, d, c, takes) and returns { head, stage }.
 */
import { esc, fill } from "./motion.mjs";
import { at, claudeWindow, glyph, slip, kitLine, world } from "./parts.mjs";
import { HI, SILOS, SOURCES_TOTAL, TOOLS_GRID, TOOLS_SLIP, ladder, screen, toolAt } from "./views.mjs";
import { roomSheet } from "./slides-b.mjs";
import { globe } from "./globe.mjs";
import { num } from "./data.mjs";

const T = (d) => (s) => fill(s, d.vars);
const hd = (it, text, o = {}) => it({ id: "h", tag: "h2", cls: `headline${o.cls ? ` ${o.cls}` : ""}`, zone: o.zone ?? "h", k: o.k ?? 0, out: o.out, fx: o.fx ?? "fade", text });
const SD = 46, X1 = 83 * 15;
/** The cover's one motion, in seconds (the globe rolls in, the routes draw, the parcels travel, the root drops). */
export const COVER_SECONDS = 8;
/** The plate's name at the left end of its terrain, knocked out of what lies behind. */
export const plate = (it, cty, k = 0, o = {}) => at(it, { c: cty, x: 0, hy: o.hy ?? 0.5, dx: -14, ...(o.at ?? {}) }, { id: `p${cty}`, k, out: o.out, cls: "w07-plate fig", zone: `p${cty}`, ax: 1, ay: 0.5, text: cty });
/** The seal on Austria's plate: its label sits on the seal's top, knocked out. */
export const sealLabel = (it, c, k = 0, out, o = {}) => at(it, o.side !== undefined ? { c: "AT", x: 0, hy: 0.5, sx: o.side, dx: o.dx ?? -76 } : o.front ? { c: "AT", x: X1 / 2, hy: 1.12, y: 12, ...(o.sy ? { sy: o.sy } : {}) } : { c: "AT", x: 640, hy: 1.12, y: 12, zf: "mid" }, { id: "seal", k, out, cls: "w07-lb w07-lb--seal", zone: "seal", ax: o.side !== undefined ? 1 : 0.5, ay: 0.5, attrs: `role="img" aria-label="${esc(c.s.sivec.seal)}"`, html: glyph("lock", "w07-seal__g") });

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

/* 2 · Cloudflare, 18.11.2025: two timelines on one time scale; the cause came first, 15 minutes earlier, and was one file */
const CF = { t0: 10 * 60 + 50, t1: 12 * 60 + 5, x0: 160, x1: 1440, yUp: 520, yLo: 860, bad: 380, good: 500, lim: 1856 };
const FILE = { x: 1600, w: 100, unit: 1.54 };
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
  const ticks = (y) => Array.from({ length: 6 }, (_, i) => CF.t0 + 10 + i * 15).filter((m) => m <= CF.t1).map((m) => `M${tx(m)} ${y - 6}V${y + 6}`).join("");
  const fy = (n) => Math.round(CF.yLo - n * FILE.unit), limitY = fy(d.vars.cfLimit), usedY = fy(d.vars.cfUsed), topY = fy(d.vars.cfLimit * 1.3);
  const rows = (from, to) => Array.from({ length: Math.floor((from - to) / 4) }, (_, i) => `<rect x="${FILE.x}" y="${from - 4 - i * 4}" width="${FILE.w}" height="2"/>`).join("");
  const svg = `<svg class="cf-svg" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false">
<g data-step="0" data-fx="draw" data-win="0,.6"><path class="cf-axis" pathLength="1" d="M${CF.x0} ${CF.yUp}H${CF.x1}"/></g>
<path class="cf-ticks" d="${ticks(CF.yUp)}" data-step="0" data-fx="fade" data-win=".3,.8"/>
<path class="cf-line" pathLength="1" d="${path}" data-step="0" data-fx="draw" data-win=".2,1"/>
<g class="cf-flicker" data-step="0" data-fx="fade" data-win=".8,1">${flick}</g>
<path class="cf-lead" pathLength="1" d="M${pinX} ${CF.yLo - 84}L${FILE.x} ${CF.yLo - 6}" data-step="3" data-out="5" data-fx="draw" data-win=".4,1" data-cause/>
<path class="cf-lead" pathLength="1" d="M${pinX} ${CF.yUp + 8}V${CF.yLo - 6}H${FILE.x}" data-step="5" data-fx="draw" data-win=".6,1" data-cause/>
<g class="cf-lower" data-step="5" data-fx="move" data-keep style="--dy:${dy}px">
<g data-step="0" data-fx="fade"><path class="cf-axis" d="M${CF.x0} ${CF.yLo - dy}H${CF.x1}"/><path class="cf-ticks" d="${ticks(CF.yLo - dy)}"/>
<text class="cf-tl cf-tl--end fig" x="${pinX - 10}" y="${CF.yLo - dy + 34}">${esc(d.vars.cfChange)}</text><text class="cf-tl fig" x="${tx(start)}" y="${CF.yLo - dy + 34}">${esc(d.vars.cfStart)}</text></g>
<g class="cf-pin" data-step="3" data-fx="pop" style="--origin:${pinX}px ${CF.yLo - dy}px" data-cause><path d="M${pinX} ${CF.yLo - dy}V${CF.yLo - dy - 78}"/><circle cx="${pinX}" cy="${CF.yLo - dy - 84}" r="9"/></g>
</g>
<g class="cf-gap" data-step="5" data-fx="fade" data-win=".7,1"><path d="M${pinX} ${CF.yUp + 56}v12H${tx(start)}v-12"/><text class="cf-tl fig" x="${(pinX + tx(start)) / 2}" y="${CF.yUp + 98}">${esc(fill(S.gap, { n: start - change }))}</text></g>
<g class="cf-file" data-step="3" data-fx="fade"><path class="cf-axis" d="M${FILE.x - 40} ${CF.yLo}H${FILE.x + FILE.w + 40}"/><rect class="cf-ghost" x="${FILE.x - 6}" y="${usedY}" width="${FILE.w + 12}" height="${CF.yLo - usedY}"/><g class="cf-stripes">${rows(CF.yLo, usedY)}</g><path class="cf-limit" d="M${FILE.x - 28} ${limitY}H${FILE.x + FILE.w + 6}"/></g>
<g class="cf-grow" data-step="4" data-fx="grow" style="transform-origin:${fileX}px ${CF.yLo}px"><g class="cf-stripes">${rows(CF.yLo, topY)}</g></g>
</svg>`;
  const lab = (id, k, cls, style, text, o = {}) => it({ id, tag: "p", cls: `cf-lb ${cls}`, zone: id, k, out: o.out, fx: o.fx ?? "fade", win: o.win, attrs: `style="${style}"`, text });
  const right = (x) => `right:${1920 - x}px`;
  const stage = `${svg}
${lab("day", 0, "fig", `left:${CF.x0}px;top:${CF.yUp + 18}px`, t(S.day))}
${lab("err", 0, "fig", `left:${CF.x0}px;top:${CF.bad - 50}px`, S.errors)}
${lab("log", 0, "fig", `left:${CF.x0}px;top:${CF.yLo - 50}px`, S.lane, { out: 5 })}
${it({ id: "status", tag: "div", cls: "cf-status fig", zone: "status", k: 0, html: `<span>${esc(S.status)}</span><i class="cf-down" data-step="1" data-fx="fade" aria-hidden="true"></i>` })}
${lab("pin", 3, "fig cf-pinlb", `${right(pinX - 13)};top:${CF.yLo - 98}px`, t(S.pin), { out: 5 })}
${lab("pin2", 5, "fig cf-pinlb", `${right(pinX - 13)};top:${CF.yUp - 98}px`, t(S.pin), { win: ".55,1" })}
${lab("limit", 3, "fig", `${right(FILE.x - 32)};top:${limitY - 14}px`, t(S.limit))}
${lab("used", 3, "fig", `${right(FILE.x - 18)};top:${usedY + 10}px`, t(S.used))}
${it({ id: "lim", tag: "p", cls: "cf-disp fig", zone: "lim", k: 3, win: ".3,1", attrs: `style="left:${FILE.x + FILE.w + 30}px;top:${limitY - 37}px"`, html: `<b class="w07-disp">${esc(String(d.vars.cfLimit))}</b>` })}
${it({ id: "quote", tag: "p", cls: "cf-quote qd", zone: "quote", k: 4, attrs: `lang="en" style="${right(FILE.x + FILE.w + 28)};top:${topY - 52}px"`, text: `“${d.vars.cfQuote}”` })}
${it({ id: "src", tag: "p", cls: "cf-src fig", zone: "src", k: 0, text: t(S.source) })}`;
  return { head: `${hd(it, S.h1, { k: 2, zone: "h1" })}${hd(it, S.h2, { k: 5, zone: "h2", cls: "headline--2" })}`, stage };
}

/* 3 · Sivec Outdoor: the block, parcels from Skopje, the German sag, NL level, AT sealed, the slip on 9.11. */
export function sivec(it, ctx, d, c) {
  const S = c.s.sivec, t = T(d), P = d.plans.sivec;
  // the plate names stand in one column on paper left of the block (its front left corner), so none crosses an edge; at the
  // seal press "NL" becomes "NL gleich" in place and the lock stands beside "AT"
  const sx = screen(P.steps[0].cam, 0, 0, 480)[0], col = () => ({ at: { sx } });
  const labels = [
    plate(it, "DE", 0, col()),
    plate(it, "AT", 0, col()),
    plate(it, "NL", 0, { ...col(), out: 3 }),
    at(it, { c: "NL", x: 0, hy: 0.5, sx, dx: -14 }, { id: "nlok", k: 3, cls: "w07-plate fig", zone: "nlok", ax: 1, ay: 0.5, text: S.nl }),
    sealLabel(it, c, 3, undefined, { side: sx }),
    at(it, { c: "DE", x: d.day("problem.first_low_day") * 15, y: -368, dy: 4 }, { id: "on", k: 2, cls: "w07-lb fig", zone: "on", ax: 0.5, ay: 0, fx: "pop", win: ".5,1", text: d.vars.firstLow }),
    at(it, { c: "NL", x: P.skopje[0], hy: P.skopje[1], z: P.skopje[2], dy: -16 }, { id: "sk", k: 1, cls: "w07-lb fig", zone: "sk", ax: 0.5, ay: 1, text: d.vars.city }),
  ].join("");
  const stage = `${world("s03", 4, labels)}
${it({ id: "big", tag: "p", cls: "w07-big", zone: "big", k: 2, html: `<b data-count="0,${Math.round(d.get("problem.de_drop_pct"))},0" data-step="2" data-fx="none">${d.vars.drop}</b> %` })}
${it({ id: "bigl", tag: "p", cls: "w07-bigl", zone: "bigl", k: 2, text: t(S.bigLabel) })}
${slip(it, d, c, { k: 4, mode: "excerpt", cls: "w07-slip--s03", attrs: 'style="--dy:-60px"' })}`;
  return { head: hd(it, t(S.h)), stage };
}

/* 4 · the question: the owner's words, a leader onto the German sag, eight glyph chips onto the strata, box 0 */
export function question(it, ctx, d, c) {
  const S = c.s.question;
  const rungs = ladder(560, 60);
  const chips = d.strata.map((s, k) => at(it, { scr: [870, rungs[k]] }, { id: `g${k}`, tag: "span", cls: "w07-chipg", zone: `g${k}`, k: 2, fx: "fly", ax: 1, ay: 0.5, attrs: 'style="--dy:-90px"', win: `${(k * 0.06).toFixed(2)},${(0.45 + k * 0.06).toFixed(2)}`, html: glyph(s.glyphs[0]) })).join("");
  // the lock stands on paper left of Austria's plate (a glyph has no room on the thin seal band)
  const side = screen(d.plans.question.steps[2].cam, 0, 0, 480)[0];
  const stage = `${world("s04", 3, sealLabel(it, c, 2, undefined, { side, dx: -14 }) + chips)}
${it({ id: "q", tag: "figure", cls: "w07-q", zone: "q", k: 0, fx: "pop", win: ".35,1", html: `<blockquote>${esc(c.question)}</blockquote><figcaption class="fig">${esc(S.who)}</figcaption>` })}
${it({ id: "box0", tag: "p", cls: "w07-box w07-box--s04", zone: "box0", k: 3, html: `<b class="fig">${esc(d.sheet.box0)}</b>${esc(S.box0)}` })}`;
  return { head: "", stage };
}

/* 5 · live: the laptop with the kit folder and a small block on its screen, twelve files into Claude's prompt box */
export function host(it, ctx, d, c) {
  const S = c.s.host, t = T(d);
  const csv = d.dataFiles.filter((f) => f.endsWith(".csv")).map((f) => f.replace(/\.csv$/, ""));
  const chipW = Math.max(...csv.map((f) => f.length)) * 11 + 24 + 36;
  const files = csv.map((f, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    return `<i class="w07-attach" data-step="2" data-fx="travel" data-win="${(i * 0.04).toFixed(2)},${(0.5 + i * 0.04).toFixed(2)}" style="--dx:${-760 + col * -chipW + (i % 3) * 30}px;--dy:${-60 - row * 34}px;--lift:140px;width:${chipW}px;left:${col * (chipW + 12)}px;top:${row * 44}px">${glyph("file", "w07-fgl")}<span class="fig">${esc(f)}</span></i>`;
  }).join("");
  const mini = d.strata.map((s, k) => `<rect x="0" y="${k * 15}" width="200" height="15" fill="url(#w07cv-${s.id})"/>`).join("");
  const screen = `<svg class="w07-lap__block" viewBox="-1 -1 202 122" aria-hidden="true">${mini}<path d="M0 0H200V120H0Z${d.strata.map((_, k) => `M0 ${k * 15}H200`).join("")}"/></svg>`;
  const attach = `<div class="w07-attachs">${files}</div>`;
  const stage = `<div class="w07-host">
${it({ id: "lap", tag: "div", cls: "w07-lap fig", zone: "lap", k: 0, html: `<svg viewBox="0 0 600 420" aria-hidden="true"><rect x="70" y="20" width="460" height="300" rx="14"/><rect x="92" y="42" width="416" height="256" rx="4"/><path d="M14 336h572l-30 44H44z"/><path d="M250 352h100"/></svg><span class="w07-lap__f">${screen}<span>${esc(S.folder)}</span></span>` })}
${it({ id: "pd", tag: "p", cls: "w07-pd fig", zone: "pd", k: 3, fx: "pop", html: `${glyph("lock", "w07-fgl")}<span>${esc(S.personal)}</span>` })}
<svg class="w07-hostpath" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><path d="M700 470C860 470 900 700 1120 760" data-step="2" data-fx="fade" data-win="0,.3"/></svg>
${claudeWindow(it, c, { id: "win", thread: "", label: null, k: 1, zone: "win", cls: "w07-desk", attach, fx: "fade" })}
${it({ id: "fact", tag: "p", cls: "w07-tag w07-tag--s05 fig", zone: "fact", k: 3, text: `${S.fact} · ${t(S.factSrc)}` })}
</div>`;
  return { head: hd(it, t(S.h)), stage };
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
  const seamQ = it({ id: "seamq", tag: "p", cls: "w07-seamq", zone: "seamq", k: 3, fx: "pop", win: ".4,1", attrs: `style="left:${s2[0] + 24}px;top:${s2[1] - 26}px"`, text: "?" });
  const land = (k) => k * step + len;
  const labels = d.strata.map((s, k) => at(it, { scr: [SILOS.labelX, SILOS.rungs[k]] }, { id: `l${k}`, tag: "p", k: 2, cls: "w07-stratum w07-stratum--silos", zone: `l${k}`, ax: 0, ay: 0.5, win: `${(land(k) - 0.06).toFixed(2)},${Math.min(1, land(k) + 0.1).toFixed(2)}`, html: `${s.glyphs.map((g) => glyph(g)).join("")}<span>${esc(c.strata[s.id])}</span>` })).join("");
  const disp = it({ id: "disp", tag: "div", cls: "w07-eight", zone: "disp", k: 2, fx: "fade", win: ".8,1", attrs: `style="right:${1920 - SILOS.disp[0]}px;top:${SILOS.disp[1]}px"`, html: `<span><b>${d.vars.sources}</b><em class="fig">${esc(S.disp[0])}</em></span>${glyph("right", "w07-eight__a")}<span><b>1</b><em class="fig">${esc(S.disp[1])}</em></span>` });
  return { head: hd(it, t(S.h), { cls: "headline--a2" }), stage: `${world("s6", 3, labels)}${panels}${fall}${seamQ}${disp}` };
}

/* 7 · shift: then and now on one prediction of the Sivec case. The prediction runs across the top; under it two equal columns
   split by one hairline. Then (left): a tall stack of pipeline boxes grows and answers only what and when; the why is a hunt
   across eight separate screens, the ticket and the minutes. Now (right): the stack folds into a compact grey ladder (it stays,
   so the export still shows then), Claude's window reads the one database, the tickets and the notes and answers all four;
   the database is the small block under the window, one pipe up into it, the measured script beside it. */
const SH = {
  chart: [112, 292, 1408, 228], lane: 548, top: 600, bottom: 998, rule: 960, cols: [112, 1008], colW: 800,
  // the stack: full on press 2 (h0, gap g0), folded on press 3 (h1, g1), top anchored so the output tags never move
  box: { x: 112, w: 288, h0: 50, g0: 8, h1: 38, g1: 4 },
  tags: [436, 606], hunt: [436, 660, 476, 338], win: [1008, 600, 800, 240], disp: [1424, 870], pipeDay: 16,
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
  const series = it({ id: "ser", tag: "p", cls: "w07-pred__s fig", zone: "ser", k: 0, attrs: `style="right:${1920 - SH.cols[1] - SH.colW}px;top:${cy - 2}px"`, text: t(S.series) });
  const labs = `${dayLab(d0, 0, "l", ".3,1")}${dayLab(fl, 1, "c", ".5,1")}${dayLab(last, 1, "r", ".5,1")}${valLab("vb", d0 + 3, Math.max(...A.heavy.slice(d0, d0 + 7)), 0, t(S.before), ".5,1")}${valLab("va", last, A.heavy[last], 1, t(S.after), ".7,1", -12)}`;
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
  const attach = `<div class="w07-reads fig"><span>${glyph("db")}sivec.db</span><span>${glyph("ticket")}tickets</span><span>${glyph("file")}notes/</span></div>`;
  const win = claudeWindow(it, c, { id: "cw", thread: nowTag, label: null, k: 3, zone: "cw", cls: "w07-cw--shift", attach, fx: "fly", attrs: 'style="--dy:28px"', win: ".25,.7" });
  // the database is the block under the window (views.mjs, shiftv): one pipe from its top face up into the window
  const cam = d.plans.shift.steps[0].cam, pd = d0 + SH.pipeDay, [px, py] = screen(cam, pd * 15 + 7.5, HI * d.series.index.DE.t[pd], 400);
  const [qx, qy, qw, qh] = SH.win, wb = qy + qh;
  if (px < qx + 120 || px > qx + 360 || py < wb + 24) throw new Error(`shift: the pipe would not rise from the block into the window (${px}, ${py})`);
  const lines = it({ id: "lines", tag: "div", cls: "w07-lines", zone: "lines", k: 3, win: ".6,1", attrs: `style="left:${SH.disp[0]}px;top:${SH.disp[1]}px"`, html: `<b class="w07-disp" data-count="0,${A.digestLines},0" data-step="3" data-fx="none" data-win=".6,1">${A.digestLines}</b><span><em class="fig">${esc(S.lines[0])}</em><em class="fig">${esc(S.lines[1])}</em></span>` });
  const ly = SH.tags[1] + 17;
  const read = `<svg class="w07-reads__l" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><path pathLength="1" d="M${B.x + B.w + 4} ${ly}H${SH.tags[0] - 4}" data-step="2" data-fx="draw" data-win=".5,.7"/><path class="w07-pipe7" pathLength="1" d="M${px} ${py - 4}V${wb + 6}" data-step="3" data-fx="draw" data-win=".55,.85"/></svg>`;
  const stage = `${world("s7", 3, "")}${chart}${ask}${series}${labs}${rule}${lane("lthen", 2, SH.cols[0], S.then)}${stack}${thenTag}${hunt}${lane("lnow", 3, SH.cols[1], S.now, ".2,.6")}${read}${win}${lines}`;
  return { head: hd(it, t(S.h), { cls: "headline--a2" }), stage };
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
      + it({ id: `sn${i}`, tag: "p", cls: "w07-lstn__n", zone: `sn${i}`, k, fx: "fade", win: w, attrs: `style="left:${lx.toFixed(0)}px;top:${ly.toFixed(0)}px"`, html: `<span class="w07-lstn__t w07-lstn__t--${side}"><b class="fig">${i + 1}</b>${esc(S.stations[i])}</span>` });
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
  const api = at(it, { scr: [road[0], rungs[0] - 60] }, { id: "api", k: 4, cls: "w07-lb fig", zone: "api", ax: 0, ay: 1, text: "tools/fetch_ads.py" });
  const depth = at(it, { c: "DE", x: 0, y: -368, dy: 5 }, { id: "dn", k: 2, cls: "w07-dlab fig", zone: "dn", ax: 0, ay: 0, win: ".6,1", text: S.depthNote });
  // the display number: every row of the twelve tables, summed under the column, its leader into the foot of the block
  const total = d.strata.reduce((sum, s) => sum + s.rows, 0);
  const sum = at(it, { scr: [SOURCES_TOTAL[0] - 48, SOURCES_TOTAL[1]] }, { id: "tot", tag: "p", k: 2, cls: "w07-total", zone: "tot", ax: 1, ay: 0.5, win: ".7,1", html: `<b class="w07-disp" data-count="0,${total},0" data-step="2" data-fx="none" data-win=".7,1">${num(total, d.lang)}</b>` });
  const term = takes.connector.text ? it({ id: "term", tag: "div", cls: "w07-term out", zone: "term", k: 4, html: `<p class="fig">$ python3 tools/fetch_ads.py</p><p class="fig" data-rec="take">${esc(takes.connector.text.split("\n")[0])}</p>` }) : "";
  const stage = `${world("s07", 4, col + tags + api + depth + sum)}${pulse}
${it({ id: "tsum", tag: "p", cls: "w07-sum", zone: "tsum", k: 0, html: `<b>${d.vars.sources}</b> ${esc(S.sourcesWord)} · <b>${d.vars.tables}</b> ${esc(S.tablesWord)}` })}
${term}
${it({ id: "csrc", tag: "p", cls: "w07-src fig", zone: "csrc", k: 3, text: t(S.costSrc) })}`;
  return { head: hd(it, t(S.h)), stage };
}

/* 10 · eight tools on one picture: one press per zone, its bracket drawn in ink and its names on leaders; the zones before step back */
export function tools(it, ctx, d, c) {
  const S = c.s.tools;
  const homes = TOOLS_GRID.flatMap(({ k, tools, ax }, g) => tools.map((i, n) => at(it, toolAt(g, n), { id: `m${i}`, tag: "p", k, cls: "w07-tool", zone: `m${i}`, fx: "pop", ax, ay: 1, win: `${(0.3 + n * 0.14).toFixed(2)},${Math.min(1, 0.75 + n * 0.08).toFixed(2)}`, focus: i, text: S.rows[i - 1] }))).join("");
  // the planted slip lies on paper under the block, its leader up to the root it belongs to (the depth zone's)
  const slipAt = `<div class="w07-at" data-w07-at='${JSON.stringify({ scr: TOOLS_SLIP })}' data-ax="0.5" data-ay="0" data-w07-focus="4">${slip(it, d, c, { k: 3, mode: "id", cls: "w07-slip--s08 w07-slip--grey", attrs: 'style="--dy:40px"' })}</div>`;
  const stage = `${world("s08", 4, homes + slipAt)}`;
  return { head: hd(it, S.h), stage };
}

/* 11 · on paper: slide 8's picture moves aside, dimmed; the room's sheet (the same one slides 10 to 15 carry) slides up,
 * box 0 takes the first suspicion, then the kit line of strip S1 lands on its head */
export function paper(it, ctx, d, c) {
  const S = c.s.paper, t = T(d);
  const kit = kitLine(it, c, { k: 3, label: `${d.sheet.strip} S1`, line: d.vars.lineS1 });
  const stage = `${world("s09", 3, "", { cls: "w07-scene--dim" })}
${roomSheet(d, c, "paper", kit, false, { k: 1, fx: "move", attrs: ' style="--dy:340px"' })}`;
  return { head: hd(it, t(S.h)), stage };
}
