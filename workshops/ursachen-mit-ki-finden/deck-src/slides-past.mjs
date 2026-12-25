/**
 * Slides 7 and 8, act 2 "Früher und heute": past (proto-past B, "aus der Datenbank gebaut") and now (proto-now A). past builds
 * the wall of model tiles out of the small world block: pipes from its daily strata, one tile per series of the kit
 * (lib/w07-data.js draws the tiles at load from the compact wall data the page carries), the role badges in a column, the
 * alarm tile that turns over into the band chart, the scattered evidence. now starts from past's last state: the tiles fly back
 * down the pipes, the block flies into the database cylinder, the four badges fold into one; then the Claude project, the
 * skill, the two ways to the data and the four tags. Every word from deck-copy.json, every number from data.mjs.
 */
import { esc, fill } from "./motion.mjs";
import { glyph, head, world } from "./parts.mjs";
import { NOW, PAST, PASTV, nowAt, screen } from "./views.mjs";

const T = (d) => (s) => fill(s, d.vars);
const X1 = 83 * 15;
const f1 = (n) => (Math.round(n * 10) / 10).toString();
const win = (a, b) => `${a.toFixed(3)},${Math.min(1, b).toFixed(3)}`;
const lead = (pts) => `M${pts.map((p) => p.map(f1).join(" ")).join("L")}`;
/** The step attributes of one part; in a ghost (now's copy of past's last state) a part carries none and simply shows. */
const st = (g, k, fx, w, extra = "") => (g ? "" : ` data-step="${k}" data-fx="${fx}"${w ? ` data-win="${w}"` : ""}${extra}`);
/** A ghost group: shown at the start of now's entry, gone by the end of its out window (data-step -1: before every press). */
const ghostAttrs = (outWin, fx = "fade", style = "") => ` data-step="-1" data-fx="${fx}" data-out="0" data-out-win="${outWin}"${style ? ` style="${style}"` : ""}`;
export const ROLE_GLYPHS = ["eng", "sci", "ml", "ana"];

/* ── the wall: one tile per series, group by group in the order of the strata, a glyph chip at each group's first row ── */
export function wallLayout(W, G = PAST.wall) {
  const tiles = [], heads = [];
  let row = 0;
  W.groups.forEach((g, gi) => {
    const first = W.all.findIndex((s) => s.group === g.id), y0 = G.y0 + row * G.py + gi * G.gg;
    for (let j = 0; j < g.n; j += 1) {
      const r = Math.floor(j / G.cols), c = j % G.cols;
      tiles.push({ i: first + j, x: G.tx0 + c * G.px, y: y0 + r * G.py, w: G.tw, h: G.th, c, r: row + r, r0: row, gi });
    }
    heads.push({ id: g.id, y: y0, rows: Math.ceil(g.n / G.cols) });
    row += Math.ceil(g.n / G.cols);
  });
  return { tiles, heads, bottom: G.y0 + row * G.py + (W.groups.length - 1) * G.gg - (G.py - G.th), rows: row };
}
/** The y scale of the alarm tile (its card and chart): from zero to the next ten over its highest day. */
const ymaxOf = (s) => Math.ceil(Math.max(...s.win) / 10) * 10;
/**
 * The y domain of a wall tile [lo, hi]. The alarm tile runs from zero; every other tile from 0.6 of its lowest band floor
 * (pct of the usual value) to 1.15 of its highest value, so the grey band fills a readable share of a 33 x 22 px tile.
 */
const domainOf = (s, hero, pct) => {
  if (hero) return [0, ymaxOf(s)];
  const usual = s.bwin.filter((b) => b !== null), m = Math.max(...s.win, ...usual);
  const lo = usual.length ? 0.6 * pct * Math.min(...usual) : 0, hi = m > 0 ? m * 1.15 : 1;
  return [lo, hi > lo ? hi : lo + 1];
};
/** A tile whose daily mean is under this many orders draws its line lighter, so its spikes recede (w07-data.css). */
const QUIET_MEAN = 5;
/**
 * The top step of a tile value: one base-36 digit (0-9, a-z) per value. 36 levels on a 22 px tile are about half a pixel
 * apart, and the string stays lower case, so the page never carries a long mixed-case run that the public scan reads as a
 * possible secret.
 */
const STEPS = 35;
/**
 * The wall as the page carries it (build.mjs, world data): the layout constants and per tile its 49 days and its 49 usual
 * values, each a share of the tile's domain in STEPS + 1 levels (one character). The band's floor is pct of the usual value; in
 * shares that is pct * usual - (1 - pct) * z, with z = lo / (hi - lo) per tile (0 for a tile from zero). quiet: the tiles
 * whose daily mean is under QUIET_MEAN.
 */
export function wallData(d) {
  const W = d.wall, pct = d.get("rules.low_day_pct") / 100;
  const q = (v, lo, hi) => Math.max(0, Math.min(STEPS, Math.round(((v - lo) / (hi - lo)) * STEPS))).toString(36);
  const z = [], quiet = [];
  const series = W.all.map((s, i) => {
    const [lo, hi] = domainOf(s, i === W.hero, pct);
    z.push(Math.round((lo / (hi - lo)) * 1000) / 1000);
    if (i !== W.hero && s.win.reduce((a, v) => a + v, 0) / s.win.length < QUIET_MEAN) quiet.push(i);
    return s.win.map((v) => q(v, lo, hi)).join("") + s.bwin.map((v) => (v === null ? "_" : q(v, lo, hi))).join("");
  }).join("");
  return { G: PAST.wall, pct, hero: W.hero, n: W.all[0].win.length, groups: W.groups.map((g) => ({ id: g.id, n: g.n })), steps: STEPS, q: series, z, quiet };
}
/** One series drawn into a w x h box from zero: the grey band (usual value down to pct of it), the dashed usual value, the line. */
function plotOf(s, w, h, ymax, pct, pad = 1.5) {
  const n = s.win.length, X = (i) => f1((i * w) / (n - 1)), Y = (v) => f1(h - pad - (v / ymax) * (h - 2 * pad));
  const idx = s.bwin.map((b, i) => (b === null ? -1 : i)).filter((i) => i >= 0);
  return {
    band: `M${idx.map((i) => `${X(i)} ${Y(s.bwin[i])}`).join("L")}L${[...idx].reverse().map((i) => `${X(i)} ${Y(pct * s.bwin[i])}`).join("L")}Z`,
    base: `M${idx.map((i) => `${X(i)} ${Y(s.bwin[i])}`).join("L")}`,
    line: `M${s.win.map((v, i) => `${X(i)} ${Y(v)}`).join("L")}`,
  };
}

/* ── the parts both slides draw (past with its presses, now's ghost of it without) ── */
/** A role badge: the drawn tile (lit at its own press, dark at the next), the name, what it built. */
function badge(S, i, x, y, w, g) {
  const r = S.roles[i], k = i + 1;
  // the tile turns ink at its own press and back at the next (its --p mixes the two colours, w07-data.css)
  const lit = g ? "" : ` data-step="${k}" data-fx="none" data-keep data-win="0,.3" data-out="${k + 1}" data-out-win="0,.3"`;
  return `<div class="w07-bd fig" style="left:${x}px;top:${y}px;width:${w}px"${st(g, 0, "pop", win(0.25 + i * 0.1, 0.65 + i * 0.1))}><span class="w07-bd__t"${lit}>${glyph(ROLE_GLYPHS[i], "w07-bd__g")}</span><span class="w07-bd__x"${g ? ghostAttrs("0,.05") : ""}><b>${esc(r.name)}</b><em>${esc(r.job)}</em></span></div>`;
}
const badges = (S, g) => S.roles.map((_, i) => badge(S, i, PAST.badges.x, PAST.badges.y + i * PAST.badges.pitch, PAST.badges.w, g)).join("");
/** The pipes out of the block's right face at the middle of each daily stratum, up to their row's chip; they never cross. */
function pipes(d, lay, cam, g) {
  const G = PAST.wall;
  return lay.heads.map((h, gi) => {
    const s = d.strata.find((x) => x.id === h.id), [sx, sy] = screen(cam, X1, (s.top + s.bot) / 2, 0), ex = 540 + gi * 11, hy = h.y + G.th / 2;
    return `<path class="w07-pipe" pathLength="1" d="${lead([[sx + 4, sy], [ex, sy], [ex, hy], [G.headX - 6, hy]])}"${g ? ghostAttrs(win(0.34 + gi * 0.02, 0.5 + gi * 0.02), "draw") : st(g, 1, "draw", win(0.1 + gi * 0.08, 0.6 + gi * 0.08))}/>`;
  }).join("");
}
const heads = (d, lay, g) => lay.heads.map((h, gi) => `<p class="w07-phead" style="left:${PAST.wall.headX}px;top:${h.y + PAST.wall.th / 2 - 17}px"${g ? ghostAttrs(win(0.3 + gi * 0.02, 0.42 + gi * 0.02), "pop") : st(g, 1, "pop", win(0.55 + gi * 0.08, 0.85 + gi * 0.03))}>${glyph(d.strata.find((x) => x.id === h.id).glyphs[0])}</p>`).join("");
const frameOf = (lay) => ({ x: PAST.wall.headX - 16, y: PAST.wall.y0 - 48, w: 1824 - PAST.wall.headX + 16, h: lay.bottom - PAST.wall.y0 + 60 });
const dash = (lay, g) => { const fr = frameOf(lay); return `<div class="w07-pdash" style="left:${fr.x}px;top:${fr.y}px;width:${fr.w}px;height:${fr.h}px"${st(g, 4, "fade", "0,.5")}><i class="w07-pbell"${g ? "" : " data-bell"}>${glyph("bell")}</i></div>`; };
/** The band chart of the alarm series on the card: the band, the dashed usual value, the line, three days, before and after. */
function chart(d, S, t, g) {
  const W = d.wall, s = W.all[W.hero], C = PAST.card, [x, y, w, h] = PAST.plot, pct = d.get("rules.low_day_pct") / 100;
  const ym = ymaxOf(s), P = plotOf(s, w, h, ym, pct, 0), n = s.win.length, X = (i) => x + (i * w) / (n - 1), Y = (v) => y + h - (v / ym) * h;
  const iFl = W.fl - W.d0, iLast = n - 1, k = 6, w0 = ".82,1";
  const ax = `<path class="w07-pch__ax" d="M${x} ${y + h}H${x + w}M${f1(X(0))} ${y + h}v8M${f1(X(iFl))} ${y + h}v8M${f1(X(iLast))} ${y + h}v8"/>`;
  // Pin the first low day on the monitored metric, without assigning it a
  // cause: ink for the observation, no accent for a hypothesis.
  const onsetX = f1(X(iFl)), onsetY = f1(Y(s.win[iFl]));
  const onset = `<path d="M${onsetX} ${y + h}V${onsetY}" pathLength="1" fill="none" stroke="var(--w07-ink-2)" stroke-width="1.4"${st(g, k, "draw", ".82,.96")}/><circle cx="${onsetX}" cy="${onsetY}" r="3.5" fill="var(--w07-top)" stroke="var(--w07-ink)" stroke-width="1.6"${st(g, k, "fade", ".94,1")}/>`;
  const plot = `<svg class="w07-pch" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"${st(g, k, "fade", ".78,.92")}>${ax}<g transform="translate(${x} ${y})"><path class="w07-pch__b" d="${P.band}"/><path class="w07-pch__e" d="${P.base}"/><path class="w07-pch__l" pathLength="1" d="${P.line}"${st(g, k, "draw", ".84,.98")}/></g>${onset}</svg>`;
  const day = (i, al) => {
    const px = X(i), pos = al === "r" ? `right:${f1(1920 - px)}px` : al === "c" ? `left:${f1(px - 60)}px;width:120px;text-align:center` : `left:${f1(px)}px`;
    return `<p class="w07-pch__d" style="${pos};top:${y + h + 14}px">${esc(d.dayLabel(d.act2.isoOf(W.d0 + i)))}</p>`;
  };
  // "before" between the legend and the plot, over the first week; "after" right of the line's end
  const vb = `<p class="w07-pch__v" style="left:${f1(X(2))}px;top:${C.y + 74}px">${esc(t(S.before))}</p>`;
  const va = `<p class="w07-pch__v w07-pch__v--after" style="left:${f1(X(iLast) + 16)}px;width:${f1(C.x + C.w - 14 - X(iLast) - 16)}px;top:${f1(Y(s.win[iLast]) - 14)}px">${esc(t(S.after))}</p>`;
  const title = `<p class="w07-pch__s" style="left:${x}px;top:${C.y + 20}px">${esc(t(S.series))}<br>${esc(S.band)}</p>`;
  const labels = `<div class="w07-pch__labs fig"${st(g, k, "fade", w0)}>${title}${day(0, "l")}${day(iFl, "c")}${day(iLast, "r")}${vb}${va}</div>`;
  const tags = `<div class="w07-ptags fig" style="left:${x}px;top:${C.y + C.h - 76}px">${S.tags.map((tag, i) => `<span class="w07-ptag${i < 2 ? "" : " is-off"}"${st(g, k, "pop", win(0.84 + i * 0.04, 0.96 + i * 0.04))}><b>${glyph(i < 2 ? "check" : "dash")}${esc(tag)}</b><em>${esc(S.tagState[i])}</em></span>`).join("")}</div>`;
  return plot + labels + tags;
}
/** Evidence spread across three sources, with a dotted route to the diagnosis and LinkedIn's documented example. */
function hunt(d, S, t, g) {
  const H = PAST.hunt, [x0, x1, x2] = H.xs, y = H.objY, m = Number(d.vars.meetings), n = Number(d.vars.logEntries);
  const tickets = { x: x0, y, w: 120, h: 86, svg: [2, 1, 0].map((j) => `<g transform="translate(${j * 9} ${j * 7})"><rect x="1" y="1" width="96" height="62" class="w07-pobj__p"/><path d="M10 14h40 M10 28h66 M10 38h58 M10 48h44" class="w07-pobj__t${j === 0 ? "" : " w07-pobj__t--b"}"/></g>`).join("") };
  const sheets = { x: x1, y: y - 4, w: 36 + m * 24, h: 92, svg: Array.from({ length: m }, (_, j) => `<g transform="translate(${30 + j * 24} 46) rotate(${(j - (m - 1) / 2) * 6})"><rect x="-26" y="-37" width="52" height="74" class="w07-pobj__p"/><path d="M-18 -27h22 M-18 -17h36 M-18 -9h30 M-18 -1h36 M-18 7h26 M-18 15h34 M-18 23h20" class="w07-pobj__t w07-pobj__t--b"/></g>`).join("") };
  const log = { x: x2, y, w: 114, h: 86, svg: `<rect x="1" y="1" width="110" height="82" class="w07-pobj__p"/><path d="M8 12H104" class="w07-pobj__t"/><path d="${Array.from({ length: n }, (_, j) => `M8 ${20 + j * 6.4}H104`).join(" ")}" class="w07-pobj__t w07-pobj__t--b"/><path d="M38 8V80" class="w07-pobj__t w07-pobj__t--b"/>` };
  const objs = [tickets, sheets, log];
  if (sheets.x + sheets.w > x2 - 40 || tickets.x + tickets.w > x1 - 40) throw new Error("past: the piles of the search touch");
  const svg = objs.map((o, j) => `<svg class="w07-pobj" viewBox="0 0 ${o.w} ${o.h}" style="left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px;--dy:8px" aria-hidden="true" focusable="false"${st(g, 7, "move", win(.15 + j * .19, .45 + j * .17))}>${o.svg}</svg>`).join("");
  const labs = S.hunt.map((text, j) => `<p class="w07-phl" style="left:${H.xs[j]}px;top:${y + 98}px"${st(g, 7, "fade", win(.27 + j * .19, .55 + j * .17))}>${esc(t(text))}</p>`).join("");
  // the trail: from under the question over each pile in an arch clear of its corners, to the "?" (Catmull-Rom as Béziers)
  const P = [];
  for (const b of objs) P.push([b.x - 20, b.y + b.h * 0.42], [b.x - 6, b.y - 12], [b.x + b.w / 2, b.y - 22], [b.x + b.w + 6, b.y - 12], [b.x + b.w + 20, b.y + b.h * 0.42]);
  P.push([H.qx - 8, y + 43]);
  let path = `M${f1(P[0][0])} ${f1(P[0][1])}`;
  for (let i = 0; i < P.length - 1; i += 1) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    path += `C${[c1, c2, p2].map((p) => `${f1(p[0])} ${f1(p[1])}`).join(" ")}`;
  }
  const dot = `<circle class="w07-trail__dot" cx="${f1(P[0][0])}" cy="${f1(P[0][1])}" r="4"${st(g, 7, "fade", ".05,.15")}/>`;
  const trail = g
    ? `<svg class="w07-plines" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false">${dot}<path class="w07-trail" d="${path}"/></svg>`
    : `<svg class="w07-plines" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><defs><mask id="w07-trail-m" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><path pathLength="1" d="${path}" fill="none" stroke="#fff" stroke-width="16" data-step="7" data-fx="draw" data-win=".1,.88"/></mask></defs>${dot}<path class="w07-trail" d="${path}" mask="url(#w07-trail-m)"/></svg>`;
  return `<p class="w07-pwhy fig" style="left:${PAST.wall.headX}px;top:${H.y}px"${st(g, 7, "fade", "0,.3")}><b>${esc(S.why)}</b><span>${esc(S.huntLead)}</span></p>
<div class="w07-phunt fig"${st(g, 7, "fade", ".05,.4")}>${svg}${labs}</div>${trail}
<p class="w07-pend fig" style="left:${H.qx}px;top:${y + 23}px"${st(g, 7, "pop", ".84,1")}><b>?</b></p>
<p class="w07-pweeks fig" style="left:${PAST.badges.x}px;top:${y + 128}px"${st(g, 7, "fade", ".5,1")}>${esc(t(S.weeksSrc))}</p>`;
}
/** The count at the top right: the copy's sentence split round {series}, the number large between its two halves. */
function counter(d, S, g) {
  const [before, after] = S.counter.split("{series}");
  if (after === undefined) throw new Error("past: the counter sentence lost {series}");
  const n = d.wall.all.length;
  return `<div class="w07-pcount fig"${st(g, 2, "fade", "0,.3")}><em>${esc(before.trim())}</em><b class="w07-disp"${g ? "" : ` data-step="2" data-fx="none" data-count="0,${n},0" data-win=".05,.95"`}>${esc(d.vars.series)}</b><em>${esc(after.trim())}</em></div>`;
}
const dbLabel = (S, g) => `<p class="w07-pdbl fig" style="left:${PASTV.box[0] + 56}px;top:${PASTV.box[1] - 32}px"${st(g, 1, "fade", "0,.4")}>${esc(S.db)}</p>`;
const teamCap = (S, g) => `<p class="w07-pteam fig" style="left:${PAST.badges.x}px;top:${PAST.badges.y - 40}px"${st(g, 0, "fade", ".2,.6")}>${esc(S.teamCap)}</p>`;
const source = (t, S, g) => `<p class="w07-psrc fig"${st(g, 0, "fade", ".3,.8")}>${esc(t(S.src))}</p>`;
/** The alarm tile, small, as its card starts (ink side): its band and line in the tile's own box. */
function heroTile(d) {
  const W = d.wall, s = W.all[W.hero], G = PAST.wall, P = plotOf(s, G.tw, G.th, ymaxOf(s), d.get("rules.low_day_pct") / 100);
  return `<svg viewBox="0 0 ${G.tw} ${G.th}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="w07-tl__b" d="${P.band}"/><path class="w07-tl__l" d="${P.line}"/></svg>`;
}

/* 7 · past: the block, its pipes, the wall of {series} monitored metrics, the mixed system, the alarm and the evidence */
export function past(it, ctx, d, c) {
  const S = c.s.past, t = T(d), W = d.wall, cam = d.plans.past.steps[0].cam;
  const lay = wallLayout(W), hero = lay.tiles.find((q) => q.i === W.hero), fr = frameOf(lay), C = PAST.card;
  if (hero.c + 1 !== W.groups.find((g) => g.id === W.all[W.hero].group).n) throw new Error("past: the alarm tile is no longer the last of its row");
  const alarm = `<p class="w07-palarm fig" style="left:${f1(hero.x + hero.w + 14)}px;top:${f1(hero.y + hero.h / 2 - 16)}px" data-step="5" data-fx="fade" data-win=".3,.75" data-out="6" data-out-win="0,.2">${glyph("bell")}<span>${esc(t(S.alarm))}</span></p>`;
  const slot = `<i class="w07-pslot" style="left:${f1(hero.x)}px;top:${f1(hero.y)}px;width:${hero.w}px;height:${hero.h}px" data-step="6" data-fx="fade" data-win=".1,.25"></i>`;
  const sweep = `<div class="w07-psweep" data-sweep style="top:${fr.y + 40}px;height:${lay.bottom - fr.y - 32}px"><i></i></div>`;
  const card = `<div class="w07-pcard" data-card data-from="${[hero.x, hero.y, hero.w, hero.h].map(f1).join(",")}" data-to="${[C.x, C.y, C.w, C.h].join(",")}" data-plot="${PAST.plot.join(",")}" data-k="6">${heroTile(d)}</div>`;
  // the line under the headline says what to look at: how to read a tile (press 2, the drawing's key, small mono like every
  // key under a headline), what the alert reported (6), what still needed evidence (7)
  const slot3 = `<div class="w07-slot">${it({ id: "intro", tag: "p", cls: "w07-hfig fig", zone: "intro", k: 2, win: ".3,.9", out: 6, outWin: ".5,.7", text: S.intro })}${it({ id: "ww", tag: "p", cls: "w07-intro", zone: "ww", k: 6, win: ".78,1", out: 7, outWin: "0,.25", text: S.whatWhen })}${it({ id: "why", tag: "p", cls: "w07-intro", zone: "why", k: 7, win: ".3,.8", text: S.whyLine })}</div>`;
  const stage = `${world("s7", 7, "")}${dbLabel(S)}<svg class="w07-plines" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false">${pipes(d, lay, cam)}</svg>
${dash(lay)}<div class="w07-wall" data-wall="past" aria-hidden="true"><svg class="w07-wall__s" viewBox="0 0 1920 1080" focusable="false"></svg></div>${heads(d, lay)}${slot}${alarm}${sweep}
${card}${chart(d, S, t)}${hunt(d, S, t)}
${teamCap(S)}${badges(S)}${counter(d, S)}${source(t, S)}`;
  return { head: hd(it, t(S.h), "headline--past") + slot3, stage };
}
const hd = (it, text, cls) => head(it, text, { cls });

/* ── 8 · now ── */
/** The hatches of the eight strata (w07-world.js HATCH), as SVG patterns on the database cylinder. */
const HATCH = {
  diag: '<path d="M-2 18L18 -2M-2 38L38 -2M18 38L38 18" stroke-width="1.1"/>',
  dots: '<circle cx="5" cy="5" r="1.6" stroke="none" fill="currentColor"/><circle cx="15" cy="15" r="1.6" stroke="none" fill="currentColor"/>',
  brick: '<path d="M0 0.5H20M0 10.5H20M5 0.5V10.5M15 10.5V20.5" stroke-width="1"/>',
  dash: '<path d="M2 5H10M12 15H20M-8 15H0" stroke-width="1.3"/>',
  vert: '<path d="M5 0V20M15 0V20" stroke-width="1"/>',
  cross: '<path d="M0 0L20 20M20 0L0 20" stroke-width="1"/>',
  wave: '<path d="M0 7C5 3 5 3 10 7S15 11 20 7M0 17C5 13 5 13 10 17S15 21 20 17" stroke-width="1"/>',
  ring: '<circle cx="5" cy="5" r="2.6" stroke-width="1"/><circle cx="15" cy="15" r="2.6" stroke-width="1"/>',
};
/** The database: a cylinder of eight hatched bands, one per stratum (top: ads, bottom: the change list); the bands grow in. */
function cylinder(d) {
  const { cx, top, w, h, ry } = NOW.db, x0 = cx - w / 2, x1 = cx + w / 2, bh = h / d.strata.length, rx = w / 2;
  const defs = d.strata.map((s) => {
    if (!HATCH[s.hatch]) throw new Error(`now: no hatch ${s.hatch} for the database`);
    return `<pattern id="w07-ndb-${s.id}" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="scale(.8)"><rect width="20" height="20" class="w07-ndb__bg"/><g class="w07-ndb__h">${HATCH[s.hatch]}</g></pattern>`;
  }).join("");
  const bands = d.strata.map((s, i) => {
    const ya = top + i * bh, yb = ya + bh;
    return `<path class="w07-ndb__band" fill="url(#w07-ndb-${s.id})" d="M${f1(x0)} ${f1(ya)}A${f1(rx)} ${ry} 0 0 0 ${f1(x1)} ${f1(ya)}V${f1(yb)}A${f1(rx)} ${ry} 0 0 1 ${f1(x0)} ${f1(yb)}Z" data-step="0" data-fx="grow" data-win="${win(0.66 + (d.strata.length - 1 - i) * 0.025, 0.78 + (d.strata.length - 1 - i) * 0.025)}"/>`;
  }).join("");
  const seams = d.strata.slice(1).map((_, i) => `M${f1(x0)} ${f1(top + (i + 1) * bh)}A${f1(rx)} ${ry} 0 0 0 ${f1(x1)} ${f1(top + (i + 1) * bh)}`).join("");
  return `<svg class="w07-ndb" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><defs>${defs}</defs>${bands}<g data-step="0" data-fx="fade" data-win=".62,.78"><path class="w07-ndb__seam" d="${seams}"/><path class="w07-ndb__side" d="M${f1(x0)} ${top}V${top + h}A${f1(rx)} ${ry} 0 0 0 ${f1(x1)} ${top + h}V${top}"/><ellipse class="w07-ndb__top" cx="${cx}" cy="${top}" rx="${f1(rx)}" ry="${ry}"/></g></svg>`;
}
const ICON = {
  plus: "M12 5.5v13M5.5 12h13", side: "M4 5h16v14H4zM9.5 5v14", tools: "M4 8h9M17 8h3M4 16h3M11 16h9M15 6v4M9 14v4",
  send: "M12 18.5v-13M6.5 11l5.5-5.5 5.5 5.5", folder: "M3.5 7.5V18h17V9h-8.5L10 6.5H3.5z", chat: "M5 6.5h14v9H10l-4 3v-3H5z",
};
const icon = (id) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICON[id]}"/></svg>`;
const SPARK = '<svg class="w07-nx__spark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5 13.9 10.1 21.5 12 13.9 13.9 12 21.5 10.1 13.9 2.5 12 10.1 10.1Z"/></svg>';
/** The animated mock controls paint the track and thumb from the same step progress, independent of popover motion. */
const toggle = (k) => `<span class="w07-nx__tgl" aria-hidden="true" data-step="${k}" data-fx="none" data-keep data-win=".35,.7"></span>`;
/** The chip grid in window units, reused as the origin of the database block on the next slide. */
const chipAt = (i) => [NOW.grid.x + (i % NOW.grid.cols) * (NOW.grid.cw + NOW.grid.gap), NOW.grid.y + Math.floor(i / NOW.grid.cols) * (NOW.grid.ch + NOW.grid.gap)];
const chip = (f, attrs = "", kind = "file") => `<i class="w07-nx__att w07-nx__att--${kind}"${attrs}>${glyph(kind, "w07-nx__attg")}<span>${esc(f)}</span></i>`;
const dbTables = (d) => [...d.system.tables].sort();
/** When file i leaves the database on press 2 (its copy lands in the composer half a press later, where the chip appears). */
const flyA = (i) => 0.08 + i * 0.035;
/** Where the composer's chips sit (window units): the grid moved down into the composer. */
const COMPOSER = { y: 522, chipsY: 370 };

/** The Claude window at its design size (1040 x 620), scaled into the laptop screen; every box placed, so flights are known. */
function claudeWin(d, c, S, { thread: withThread = true } = {}) {
  const t = T(d), U = S.ui, Wn = S.window, csv = d.dataFiles.filter((f) => f.endsWith(".csv")), dict = d.dataFiles.find((f) => f.endsWith(".md"));
  const tables = dbTables(d), area = NOW.grid.cols * NOW.grid.rows;
  if (csv.length !== area || tables.length !== area || tables.some((name) => !csv.includes(`${name}.csv`))) throw new Error(`now: the ${NOW.grid.cols} x ${NOW.grid.rows} table grid no longer matches the kit`);
  const [crA, crB] = c.ui.crumbs.split(" · ");
  const dy = COMPOSER.chipsY - NOW.grid.y;
  // The database and CSV are different routes. Close the attachment preview before the DB turns on, then show tables.
  const thread = withThread ? tables.map((name, i) => { const [x, y] = chipAt(i); return chip(name, ` style="left:${x}px;top:${y}px" data-step="4" data-fx="fade" data-win="${win(0.43 + i * 0.015, 0.67 + i * 0.015)}"`, "db"); }).join("") : "";
  const comp = csv.map((f, i) => { const [x, y] = chipAt(i); return chip(f, ` style="left:${x - 30}px;top:${y + dy}px" data-step="2" data-fx="fade" data-win="${win(flyA(i) + 0.46, flyA(i) + 0.54)}" data-out="3" data-out-win="0,.22"`); }).join("");
  // Use the kit's five section titles, without shrinking whole paragraphs to fit a projected thumbnail.
  const instr = d.projectInstructions.map(({ title }) => `<li>${esc(title)}</li>`).join("");
  const tags = S.tags.map((tag, i) => `<span data-step="4" data-fx="pop" data-win="${win(0.62 + i * 0.07, 0.8 + i * 0.07)}">${glyph("check")}${esc(tag)}</span>`).join("");
  const skill = d.skillName, ask = d.prompts.ask;
  return `<div class="w07-nx fig" style="left:${f1(NOW.win.x)}px;top:${f1(NOW.win.y)}px;--s:${NOW.win.s}" data-step="0" data-fx="fade" data-win=".62,.9">
<div class="w07-nx__bar"><span class="w07-nx__dots"><b></b><b></b><b></b></span><i class="w07-nx__ic">${icon("side")}</i><span class="w07-nx__brand">${SPARK}<b>${esc(c.ui.brand)}</b></span><span class="w07-nx__cr">${icon("folder")}${esc(crA)}</span><span class="w07-nx__cr w07-nx__cr--now">${esc(crB)}</span></div>
<div class="w07-nx__rail"><i class="is-new">${icon("plus")}</i><i>${icon("chat")}</i><i class="is-on">${icon("folder")}</i></div>
<div class="w07-nx__thread">${thread}
<p class="w07-nx__bubble" data-step="4" data-fx="fly" data-ease="out" data-win=".2,.6" style="--dy:${COMPOSER.y + 12 - 224}px"><span class="w07-nx__pf prompt-file" data-prompt-file>${esc(ask.file)}</span><span class="prompt-body" data-prompt="${esc(ask.file)}" data-prompt-part="full">${esc(ask.text)}</span></p>
<p class="w07-nx__tool" data-step="4" data-fx="fade" data-win=".5,.7">${glyph("skill", "w07-nx__tg")}<b>${esc(skill)}</b><em>${esc(U.used)}</em></p>
<p class="w07-nx__tags">${tags}</p></div>
<div class="w07-nx__pop" data-step="1" data-fx="move" data-win="0,.3" data-out="4" data-out-win="0,.2" style="--dy:10px">
<p class="w07-nx__ph">${esc(U.skills)}</p>
<p class="w07-nx__pr w07-nx__pr--skill">${glyph("skill", "w07-nx__pg")}<span><b>${esc(skill)}</b><em>${esc(Wn.skillLine)}</em></span>${toggle(1)}</p>
<p class="w07-nx__ph">${esc(U.conns)}</p>
<p class="w07-nx__pr">${glyph("db", "w07-nx__pg")}<span><b>sivec.db</b></span><em>${glyph("lock", "w07-nx__pl")}${esc(U.ro)}</em><i class="w07-nx__mcp">${esc(S.mcpTag)}</i>${toggle(3)}</p></div>
<i class="w07-nx__compbg"></i><i class="w07-nx__compbg w07-nx__compbg--tall" data-step="2" data-fx="fade" data-win=".5,.7" data-out="3" data-out-win="0,.25"></i>
${comp}
<p class="w07-nx__phold">${esc(c.ui.reply)}</p>
<p class="w07-nx__tools"><i>${icon("plus")}</i><i class="is-on">${icon("tools")}</i><span class="w07-nx__pill" data-step="4" data-fx="pop" data-win=".3,.6">${glyph("skill", "w07-nx__pillg")}${esc(skill)}</span><span class="w07-nx__pill" data-step="4" data-fx="pop" data-win=".36,.66">${glyph("db", "w07-nx__pillg")}sivec.db</span><b class="w07-nx__send">${icon("send")}</b></p>
<div class="w07-nx__panel">
<p class="w07-nx__pk">${esc(U.project)}</p><p class="w07-nx__pn">${esc(Wn.project)}</p>
<p class="w07-nx__pkh">${esc(Wn.instr)}</p><div class="w07-nx__box"><p class="w07-nx__empty" data-step="0" data-fx="none" data-out="1" data-out-win="0,.2">${esc(U.empty)}</p><ol data-step="1" data-fx="fade" data-win=".15,.6">${instr}</ol></div>
<p class="w07-nx__pkh">${esc(U.files)}</p><p class="w07-nx__file">${glyph("file", "w07-nx__attg")}<span>${esc(dict)}</span></p><p class="w07-nx__file">${glyph("file", "w07-nx__attg")}<span>${esc(d.system.knownCauses.file)}</span></p>
<p class="w07-nx__pkh">${esc(U.skills)}</p><p class="w07-nx__row" data-step="1" data-fx="fade" data-win=".5,.9">${glyph("skill", "w07-nx__attg")}<span>${esc(Wn.skill)}</span></p>
<p class="w07-nx__pkh">${esc(U.conns)}</p><p class="w07-nx__row" data-step="3" data-fx="fade" data-win=".4,.9">${glyph("db", "w07-nx__attg")}<span>${esc(t(Wn.db))}</span></p>
</div></div>`;
}
/** now's copy of past's last state (no presses; each group leaves during now's entry), the tiles drawn by w07-data.js. */
function pastGhost(d, c) {
  const S = c.s.past, t = T(d), lay = wallLayout(d.wall), cam = d.plans.past.steps[0].cam, C = PAST.card, fr = frameOf(lay);
  const fade = (html, outWin = "0,.2") => `<div class="w07-ghost"${ghostAttrs(outWin)}>${html}</div>`;
  const bx = NOW.mac.cx - BADGE_W / 2, by = NOW.badge.y;
  // the four badges fold into the first (their names go first), then the stack travels to the one person under the laptop
  const B0 = PAST.badges, stack = S.roles.map((_, i) => `<div class="w07-ghost w07-ghost--fold" data-keep${ghostAttrs(win(0.06 + (3 - i) * 0.03, 0.3), "move", `--dx:0px;--dy:${-i * B0.pitch}px`)}>${badge(S, i, B0.x, B0.y + i * B0.pitch, B0.w, true)}</div>`).reverse().join("");
  const folding = `<div class="w07-ghost"${ghostAttrs(".3,.64", "move", `--dx:${bx - B0.x}px;--dy:${by - B0.y}px`)}>${stack}</div>`;
  const slotLine = `<p class="w07-intro">${esc(S.whyLine)}</p>`;
  const cardG = `<div class="w07-pcard w07-pcard--final" style="left:${C.x}px;top:${C.y}px;width:${C.w}px;height:${C.h}px"></div>`;
  const hero = lay.tiles.find((q) => q.i === d.wall.hero);
  const slot = `<i class="w07-pslot" style="left:${f1(hero.x)}px;top:${f1(hero.y)}px;width:${hero.w}px;height:${hero.h}px"></i>`;
  // the card shrinks about the one point that maps it onto its slot (scale s = slot width / card width), fading as it lands
  const s = hero.w / C.w, ox = (hero.x - s * C.x) / (1 - s), oy = (hero.y - s * C.y) / (1 - s);
  const back = `<div class="w07-ghost w07-ghost--card"${ghostAttrs("0,.2", "fly", `--s:${s.toFixed(4)};transform-origin:${f1(ox)}px ${f1(oy)}px`)}>${cardG + chart(d, S, t, true)}</div>`;
  return `<div class="w07-pghost" aria-hidden="true">
${fade(`<div class="w07-ghost__hd"><h2 class="headline headline--past">${esc(t(S.h))}</h2><div class="w07-slot">${slotLine}</div></div>`, "0,.18")}
${fade(teamCap(S, true) + dbLabel(S, true) + source(t, S, true) + counter(d, S, true))}
${fade(dash(lay, true))}
<div class="w07-wall" data-wall="now" aria-hidden="true"><svg class="w07-wall__s" viewBox="0 0 1920 1080" focusable="false"></svg></div>
<svg class="w07-plines" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false">${pipes(d, lay, cam, true)}</svg>${heads(d, lay, true)}
${fade(slot, "0,.22")}${back}
${fade(hunt(d, S, t, true))}
${folding}</div>`;
}
const BADGE_W = 340;

/**
 * sources' copy of now's last state (no presses of its own), in two layers round sources' world: under it the laptop and the
 * Claude window, every part held at its end (data-step -1; what had left by now's last press stays gone, data-out -1), leaving
 * over 0 to .35; over it the twelve table chips, which leave over .12 to .3, so the flat block (the lap view, the
 * same box) shows through where the connected tables were before the camera pulls away.
 */
export function nowGhost(d, c) {
  const S = c.s.now, enter = ' data-step="0" data-fx="fade" data-win=".62,.9">';
  const held = claudeWin(d, c, S, { thread: false });
  const at0 = held.indexOf(enter);
  if (at0 < 0) throw new Error("now: the window's entry changed; sources' ghost of it needs the new attributes");
  const inner = held.slice(at0 + enter.length).replace(/ data-step="\d+"/g, ' data-step="-1"').replace(/ data-out="\d+"/g, ' data-out="-1"')
    // the ghost is a picture of slide 8's window: the prompt check binds the question on slide 8 only
    .replace(/ data-prompt(?:-part|-file)?(?:="[^"]*")?/g, "");
  const win0 = `${held.slice(0, at0)}${ghostAttrs("0,.35")}>${inner}`;
  const mac = `<div class="w07-ghost"${ghostAttrs("0,.35")}><svg class="w07-mac" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false">${NOW.M.svg}</svg></div>`;
  const chips = `<div class="w07-nx w07-nx--bare fig" style="left:${f1(NOW.win.x)}px;top:${f1(NOW.win.y)}px;--s:${NOW.win.s}"${ghostAttrs(".12,.3")}><div class="w07-nx__thread">${dbTables(d).map((name, i) => { const [x, y] = chipAt(i); return chip(name, ` style="left:${x}px;top:${y}px"`, "db"); }).join("")}</div></div>`;
  return { under: `<div class="w07-sghost" aria-hidden="true">${mac}${win0}</div>`, over: `<div class="w07-sghost w07-sghost--over" aria-hidden="true">${chips}</div>` };
}

/* 8 · now: one person, the Claude project with the skill on, two ways to the data, all four tags */
export function now(it, ctx, d, c) {
  const S = c.s.now, t = T(d), R = NOW.routes, M = NOW.M;
  const db = NOW.db, dbR = db.cx + db.w / 2, cy = db.top + db.h / 2;
  // the routes: the database (read only, over MCP) at press 3, the files into the chat (dotted) at press 2
  const arrow = (y, k, w) => `<path class="w07-nr__end" d="M${R.x1 - 10} ${y - 7}L${R.x1} ${y}L${R.x1 - 10} ${y + 7}" data-step="${k}" data-fx="fade" data-win="${w}"/>`;
  // At the question the open cursor asks the database for a read; the filled
  // cursor brings data back. Unlike the preceding CSV flight no attachment
  // moves into the composer. Table chips appear only after the read returns.
  const read = (request) => {
    const [x0, x1] = request ? [R.x1 - 12, R.x0] : [R.x0, R.x1 - 12];
    return `<circle data-read="${request ? "request" : "result"}" cx="0" cy="0" r="5.5" fill="${request ? "var(--paper)" : "var(--w07-ink)"}" stroke="var(--w07-ink)" stroke-width="2" data-step="4" data-fx="none" data-win="${request ? ".04,.21" : ".21,.42"}" data-ease="linear" style="transform-box:fill-box;offset-path:path('M${x0} ${R.yDb}H${x1}');offset-anchor:center;offset-distance:calc(var(--p,1) * 100%);opacity:calc(4 * var(--p,1) * (1 - var(--p,1)))"/>`;
  };
  const routes = `<svg class="w07-nr" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><path class="w07-nr__db" pathLength="1" d="M${R.x0} ${R.yDb}H${R.x1}" data-step="3" data-fx="draw" data-win="0,.55"/>${arrow(R.yDb, 3, ".45,.6")}<path class="w07-nr__f" d="M${R.x0} ${R.yF}H${R.x1 - 4}" data-step="2" data-fx="fade" data-win="0,.3"/>${arrow(R.yF, 2, ".2,.35")}${read(true)}${read(false)}</svg>`;
  const lab = (id, k, y, glyphId, text, tag, w) => it({ id, tag: "p", cls: "w07-nrl", zone: id, k, win: w, attrs: `style="left:${R.x0}px;top:${y}px"`, html: `${glyph(glyphId, "w07-nrl__g")}<span>${esc(text)}</span><i class="fig">${esc(tag)}</i>` });
  const sub = (id, k, y, text, w) => it({ id, tag: "p", cls: "w07-nrs fig", zone: id, k, win: w, attrs: `style="left:${R.x0}px;top:${y}px"`, text });
  // the files fly out of the database along the dotted route into the composer (copies in slide units; the window's own
  // chips appear as they land)
  const csv = d.dataFiles.filter((f) => f.endsWith(".csv")), s = NOW.win.s;
  const flyers = csv.map((f, i) => {
    const [gx, gy] = chipAt(i), [x, y] = nowAt(gx - 30, gy + COMPOSER.chipsY - NOW.grid.y), a = flyA(i);
    return `<i class="w07-nfly" style="left:${f1(x)}px;top:${f1(y)}px;--dx:${f1(dbR - 30 - x)}px;--dy:${f1(cy - y)}px;--s:.6;--k:${s}" data-step="2" data-fx="fly" data-ease="out" data-win="${win(a, a + 0.5)}" data-out="2" data-out-win="${win(a + 0.48, a + 0.56)}">${chip(f)}</i>`;
  }).join("");
  const person = `<div class="w07-bd w07-bd--one fig" style="left:${NOW.mac.cx - BADGE_W / 2}px;top:${NOW.badge.y}px;width:${BADGE_W}px" data-step="0" data-fx="pop" data-win=".5,.8"><span class="w07-bd__t is-on">${glyph("person", "w07-bd__g")}</span><span class="w07-bd__x"><b>${esc(S.personName)}</b><em>${esc(S.personLine)}</em></span></div>`;
  // what the folded stack was, beside it while it stands at the first badge's place (the names have gone)
  const then = `<p class="w07-nthen fig" style="left:${PAST.badges.x + 82}px;top:${PAST.badges.y + 22}px" data-step="0" data-fx="fade" data-win=".1,.24" data-out="0" data-out-win=".3,.4">${esc(S.then)}</p>`;
  const col = NOW.col;
  // the four facts as one plain list, one dated source line under them
  const facts = `<div class="w07-nfacts">${S.facts.map((x, i) => `<p class="w07-nfact fig" data-step="5" data-fx="fade" data-win="${win(0.05 + i * 0.12, 0.45 + i * 0.12)}">${esc(t(x.text))}</p>`).join("")}<p class="w07-nfact w07-nfact--src fig" data-step="5" data-fx="fade" data-win=".5,.9">${esc(t(S.factsSrc))}</p></div>`;
  const stage = `${pastGhost(d, c)}
${world("s8", 5, "")}${cylinder(d)}
<p class="w07-ncap fig" style="left:${db.cx}px;top:${db.top + db.h + db.ry + 14}px" data-step="0" data-fx="fade" data-win=".82,1">${esc(t(S.window.db))}</p>
<svg class="w07-mac w07-mac--now" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><g data-step="0" data-fx="move" data-win=".42,.8" style="--dy:24px">${M.svg}</g></svg>
${claudeWin(d, c, S)}${routes}${flyers}
${lab("rdb", 3, R.yDb - 44, "db", S.viaDb, S.mcpTag, ".3,.7")}${sub("rdbs", 3, R.yDb + 12, t(S.viaDbSub), ".45,.85")}
${lab("rf", 2, R.yF + 12, "file", S.viaFiles, S.csvTag, ".75,.95")}
<div class="w07-ncol fig" style="left:${col.x}px;top:${db.top + db.h + db.ry + 62}px;width:${col.w}px">
<p class="w07-npd" data-step="2" data-fx="fade" data-win=".7,1">${glyph("lock", "w07-npd__g")}<span>${esc(S.pd)}</span></p>
<p class="w07-nmcp" data-step="3" data-fx="fade" data-win=".55,.95">${esc(S.mcp)}</p>
${facts}</div>
${then}${person}`;
  return { head: head(it, t(S.h), { cls: "headline--now", win: ".3,.75" }), stage };
}
