/**
 * Slides 20 to 24, act 4 "Das System": the digest, the data health, one morning on a time line (the schedule), the list of
 * known causes (the loop) and the room's own morning check (yours). The camera pulls back from the block and shows the daily
 * system around it; slide 24 lays the block flat as the ground and the cover's globe rises over it (w07-system.js). Every
 * slide body is a function of (it, ctx, d, c, takes) and returns { head, stage }. Every number and every quoted line comes
 * from the kit (d.system, data.mjs).
 */
import { createRequire } from "node:module";
import { esc, fill } from "./motion.mjs";
import { at, claudeWindow, glyph, head, promptBubble, world } from "./parts.mjs";
import { globe } from "./globe.mjs";
import { HEALTH_PULL, YOURS, screen } from "./views.mjs";
import { ROLE_GLYPHS } from "./slides-past.mjs";

const WORLD = createRequire(import.meta.url)("./w07-world.js");

const T = (d) => (s) => fill(s, d.vars);
const X1 = 83 * 15;
/** Act 4 headlines stand on one line (the live size), so the cards under them start at the same height on every slide. */
const hd = (it, text, cls = "", o = {}) => head(it, text, { ...o, cls: `headline--live${cls}` });
/** A stagger window for item i inside a press. */
const stag = (i, a, step, len) => `${(a + i * step).toFixed(2)},${Math.min(1, a + i * step + len).toFixed(2)}`;
/** A press attribute string that keeps its effect at press 0 too (the entry press animates). */
const st = (k, fx, win, out, outWin = "0,.25") => ` data-step="${k}" data-fx="${fx}"${win ? ` data-win="${win}"` : ""}${out !== undefined ? ` data-out="${out}" data-out-win="${outWin}"` : ""}`;
/** The screen point of a world anchor on slide id at the settled state of press k (the build-time twin of W.point). */
function point(d, id, k, anchor) {
  const plan = d.plans[id], data = { days: d.series.days, cut: d.series.cut, index: d.series.index, strata: d.strata.map((x) => ({ id: x.id, hatch: x.hatch, top: x.top, bot: x.bot })), plans: d.plans };
  const W = new WORLD.World(data, plan), state = WORLD.settled(plan, k);
  return W.point(WORLD.camera(state.cam), anchor, state).map((n) => Math.round(n));
}
const xd = (day) => day * 15 + 7.5;
/** The stake's post on slides 22 and 23 (shorter than slide 20's: the block stands higher under the rail). */
const POST = 150;
const step = (k, fx, win, out) => ` data-step="${k}" data-fx="${k ? fx : "none"}"${k && win ? ` data-win="${win}"` : ""}${out !== undefined ? ` data-out="${out}" data-out-win="0,.3"` : ""}`;
/** The survey stake at the end of the block: the post, its head 244 px over the ridge of the last day. */
const STAKE = { c: "DE", x: X1 + 30, ridge: 82, band: "t" };

/** One row of a digest sample (the kit's own file): segment, the two day labels with their bar widths, value, usual. */
function rowOf(html, tr, bar) {
  const from = html.indexOf(tr), to = html.indexOf("</td></tr>\n", from);
  const row = from < 0 || to < 0 ? "" : html.slice(from, to);
  const name = /<strong>([^<]+)<\/strong>/.exec(row)?.[1];
  const days = [...row.matchAll(/width:25%">([^<]+)<br>/g)].map((x) => x[1]);
  const bars = [...row.matchAll(new RegExp(`<td width="(\\d+)%" bgcolor="${bar}"`, "g"))].map((x) => Number(x[1]));
  const value = /text-align:right">([^<]+)<br><span[^>]*>([^<]+)<\/span>/.exec(row);
  if (!name || days.length !== 2 || bars.length !== 2 || !value) throw new Error("digest: the sample lost its flagged row");
  return { name, days, bars, value: value[1].trim(), usual: value[2].trim() };
}
/** The flagged row of the digest of 4.11. (the accent: it is the cause). */
export const flaggedRow = (html) => rowOf(html, '<tr bgcolor="#f3dcd3">', "#9a2f14");
/** The flagged row as the slides show it: the usual in whole orders ("üblich etwa 25 und 26"), read from the sample's own values. */
function plainRow(d, c) {
  const r = flaggedRow(d.digest), m = /([\d.,]+)\D+([\d.,]+)/.exec(r.usual);
  if (!m) throw new Error("digest: the sample's usual lost its two values");
  const whole = (x) => String(Math.round(Number(x.replace(",", "."))));
  // The reference sample has relative day labels. Anchor them to its dated briefing so a direct link is legible.
  const flag = Date.parse(d.system.flag + "T00:00:00Z");
  const days = [2, 1].map((offset) => d.dayLabel(new Date(flag - offset * 86_400_000).toISOString().slice(0, 10)));
  return { ...r, days, metric: c.s.digest.metric, usual: fill(c.s.digest.usual, { a: whole(m[1]), b: whole(m[2]) }) };
}
function rowHtml(r, press) {
  const reveal = (fx, win) => press === undefined ? "" : st(press, fx, win);
  const bars = r.days.map((day, i) => `<span><em>${esc(day)}</em><i><s${reveal("line", stag(i, .65, .11, .20))} style="width:${r.bars[i]}%"></s></i></span>`).join("");
  return `<div class="w07-drow"><b><small>${esc(r.metric)}</small>${esc(r.name)}</b>${bars}<span class="w07-drow__v"><em${reveal("fade", ".52,.72")}>${esc(r.usual)}</em><span class="w07-drow__actual"${reveal("fade", ".79,.99")}>${value(r.value)}</span></span></div>`;
}
/** The flagged value as the kit writes it ("13 / 12 Bestellungen"): the numbers big, the unit on its own small line. */
function value(v) {
  const m = /^([\d\s/.,]*\d)\s+(\D.*)$/.exec(v);
  return m ? `<b>${esc(m[1])}</b><em>${esc(m[2])}</em>` : `<b>${esc(v)}</b>`;
}

/**
 * The data health line of a card: one cell per table in strata order (a missing table's cell goes dashed at press `gone`, the
 * late one half at press `late`), then the sample's own line; the three lines of the three samples cross-fade in one place.
 */
function dataLine(d, { gone, late, read, texts }) {
  const Y = d.system;
  const cells = Y.tables.map((t, i) => {
    const g = gone !== undefined && Y.missing.includes(t), l = late !== undefined && t === Y.late.table;
    return `<b${read === undefined ? "" : st(read, "fade", stag(i, .34, .035, .10))}>${g ? `<i class="w07-dl__x w07-dl__x--gone"${step(gone, "fade", ".24,.6")}></i>` : l ? `<i class="w07-dl__x w07-dl__x--late"${step(late, "fade", ".5,.9")}></i>` : ""}</b>`;
  }).join("");
  const lines = texts.map(({ key, k, out }) => `<span${step(k, "fade", read === k ? ".63,.84" : ".35,.75", out)}>${esc(Y.health[key].line)}</span>`).join("");
  return `<p class="w07-dl" style="margin:0 0 18px;padding:0 0 12px;border-top:0;border-bottom:1px solid var(--w07-soil)"><span class="w07-dl__c" aria-hidden="true">${cells}</span><span class="w07-dl__t">${lines}</span></p>`;
}
const cardHead = (S, d, c) => `<header class="fig"><span>${esc(fill(S.digestTitle, d.vars))}</span><span>${esc(c.ui.brand)} · Sivec Outdoor</span></header>`;

/**
 * Slide 20's gap: the days from the morning check's first alert to the weekly meeting, one tick per day, counted up in the
 * bracket over them; the meeting's guess under its day (ink: the guess is not the cause).
 */
const GAP = { x: 112, y: 612, w: 812, x0: 28, x1: 784, axis: 92 };
function weeklyGap(it, d, S) {
  const n = Number(d.vars.weeklyGap), flag = d.day("digest.de_first_flag_asof");
  if (!(n > 0) || d.dayOf(d.get("notes.wrong_consensus_date")) - flag !== n) throw new Error("digest: the weekly gap lost its days");
  const xs = Array.from({ length: n + 1 }, (_, i) => GAP.x0 + (i * (GAP.x1 - GAP.x0)) / n), y = GAP.axis;
  const ticks = xs.map((x, i) => `<path${step(3, "fade", stag(i, 0.15, 0.7 / n, 0.08))} d="M${x.toFixed(1)} ${y - 12}V${y + 12}"/>`).join("");
  const ends = [xs[0], xs[n]].map((x, i) => `<circle cx="${x.toFixed(1)}" cy="${y}" r="7"${step(3, "fade", i ? ".85,1" : "0,.12")}/>`).join("");
  const scan = `<g${st(3, "fade", ".15,.2", 3, ".85,1")}><circle cx="${xs[n]}" cy="${y}" r="4" style="--dx:${xs[0] - xs[n]}px" data-ease="linear"${st(3, "move", ".15,.85")}/></g>`;
  const svg = `<svg viewBox="0 0 ${GAP.w} 132" aria-hidden="true" focusable="false"><path class="w07-wg__ax" d="M${xs[0]} ${y}H${xs[n]}"/>${ticks}<path class="w07-wg__br" pathLength="1"${step(3, "draw", ".1,.85")} d="M${xs[0]} ${y - 30}V${y - 40}H${xs[n]}V${y - 30}"/>${scan}${ends}</svg>`;
  const [pre, post] = fill(S.gap, { ...d.vars, weeklyGap: "\u0000" }).split("\u0000");
  const count = `<p class="w07-wg__n"${step(3, "fade", ".1,.4")}>${esc(pre)}<b class="w07-disp" data-step="3" data-fx="none" data-count="0,${n},0" data-ease="linear" data-win=".15,.85">${n}</b>${esc(post)}</p>`;
  // the right end in two lines under its own tick: the meeting's day, then what it took for the reason
  const labels = `<p class="w07-wg__a">${esc(fill(S.alertDay, d.vars))}</p><p class="w07-wg__b"${step(3, "fade", ".84,1")}><span>${esc(fill(S.weekly, d.vars))}</span><span>${esc(fill(S.weeklyWhy, d.vars))}</span></p>`;
  return it({ id: "gap", tag: "div", cls: "w07-wg fig", zone: "gap", k: 3, fx: "fade", win: "0,.2", attrs: `style="left:${GAP.x}px;top:${GAP.y}px;width:${GAP.w}px"`, html: `${svg}${count}${labels}` });
}

/* 20 · the digest: the drawer slides back in; the stake's pen writes one tick a morning from the first sample day; on 4.11. it
   ticks high; the envelope rises, the card comes out of it with the flagged row and the data health under it */
export function digest(it, ctx, d, c) {
  const S = c.s.digest, t = T(d);
  const firstIso = d.get("digest.sample_dates")[0], first = d.dayOf(firstIso), flag = d.day("digest.de_first_flag_asof");
  const n = flag - first + 1, xAt = (day) => 12 + (day - first) * (336 / (n - 1));
  const ticks = Array.from({ length: n }, (_, i) => {
    const day = first + i, on = day === flag;
    return `<path${on ? ' class="w07-cause"' : ""} data-step="1" data-fx="fade" data-win="${stag(i, 0, 0.8 / (n - 1), 0.05)}" d="M${xAt(day).toFixed(1)} ${on ? 8 : 30}V56"/>`;
  }).join("");
  // the pen rides the strip at the speed of the ticks (one window, linear) and stops on the flag
  const pen = `<i class="w07-pen" data-step="1" data-fx="move" data-ease="linear" data-win="0,.8" style="left:${(10 + xAt(flag)).toFixed(0)}px;--dx:-336px"></i>`;
  const post = at(it, STAKE, { id: "stk", tag: "div", k: 0, cls: "w07-post", zone: "stk", fx: "grow", ax: 0.5, ay: 1, html: "<i></i>" });
  const strip = at(it, { ...STAKE, dy: -244, dx: -64 }, { id: "strip", tag: "div", k: 1, cls: "w07-strip", zone: "strip", fx: "fade", ax: 1, ay: 1, win: "0,.15", html: `<svg viewBox="0 0 360 64" aria-hidden="true">${ticks}<path class="w07-strip__base" d="M0 56H360"/></svg>${pen}<b class="w07-disp w07-strip__disp" style="left:${(10 + xAt(flag)).toFixed(0)}px">${esc(d.vars.flagDay)}</b><p class="w07-strip__leg fig">${esc(fill(S.legend, { ...d.vars, tickFrom: d.dayLabel(firstIso) }))}</p><p class="w07-strip__leg w07-strip__leg--n fig">${esc(fill(S.flagFig, d.vars))}</p>` });
  const env = at(it, { ...STAKE, dy: -244 }, { id: "envg", tag: "div", k: 2, cls: "w07-envg", zone: "envg", fx: "fly", ax: 0.5, ay: 1, win: "0,.45", attrs: 'style="--dy:236px"', html: glyph("envelope", "w07-envg__g") });
  const question = `<div class="w07-thread-in w07-thread-in--solo" data-prompt-context style="margin:0 0 14px">${promptBubble(c, "morning-flag", d.prompts.morningFlag)}</div>`;
  const card = it({ id: "env", tag: "div", cls: "w07-env out", zone: "env", k: 2, fx: "fly", win: ".23,.53", attrs: 'data-ease="out" style="--dx:1270px;--dy:100px;--s:.06"', html: `${cardHead(S, d, c)}${question}${dataLine(d, { read: 2, texts: [{ key: "main", k: 2 }] })}${rowHtml(plainRow(d, c), 2)}` });
  const cause = it({ id: "cause", tag: "p", cls: "w07-box w07-box--cause", zone: "cause", k: 4, fx: "fly", win: ".3,1", attrs: 'style="--dy:30px"', html: `<b class="fig">${esc(S.cause)}</b><strong>${esc(c.strata.courier)}</strong><code class="fig">${esc(d.vars.causeSource)}</code>` });
  return { head: hd(it, t(S.h), "", { kick: S.kicker, fig: S.intro, introWin: ".35,.75" }), stage: `${world("s18", 4, post + strip + env)}${card}${weeklyGap(it, d, S)}${cause}` };
}

/* 21 · health: expose what is missing or late and what the briefing cannot establish. */
export function health(it, ctx, d, c) {
  const S = c.s.health, D = c.s.digest, Y = d.system;
  const f = (s) => fill(s, { ...d.vars, lateDay: d.dayLabel(Y.late.lastDay) });
  const line = dataLine(d, { gone: 1, late: 2, texts: [{ key: "main", k: 0, out: 1 }, { key: "missing", k: 1, out: 2 }, { key: "stale", k: 2 }] });
  // The missing courier rows change the explanation only. The observed counts never move, repaint or disappear.
  const gate = `<div class="w07-evidence-gate" data-health-boundary><div class="w07-bound-observed"><b>${esc(S.observed)}</b><span>${esc(S.orderEvidence)}</span></div><div class="w07-evidence-gate__open w07-bound-open"${step(1, "fade", ".54,.85")}><b>${esc(S.open)}</b><span style="display:grid"><span style="grid-area:1/1"${step(1, "fade", ".68,.95", 3)}>${esc(S.goneLabel)}</span><span style="grid-area:1/1"${step(3, "fade", ".32,.85")}>${esc(S.verdict)}</span></span><i aria-hidden="true"${st(3, "line", ".36,.86")}></i></div></div>`;
  const card = it({ id: "env", tag: "div", cls: "w07-env w07-env--h out", zone: "env", k: 0, fx: "none", html: `${cardHead(D, d, c)}${line}${rowHtml(plainRow(d, c))}${gate}` });
  // the ads stratum stops short: ink to the end of its last day, open from there to the morning of the digest
  const [g0, g1, g2] = d.plans.health.gap, pt = (q) => `${q[0]} ${q[1]}`;
  const gap = `<svg class="w07-gap" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><path class="w07-gap__ink" pathLength="1"${step(2, "draw", "0,.5")} d="M${pt(g0)}L${pt(g1)}"/><path class="w07-gap__end"${step(2, "fade", ".45,.6")} d="M${g1[0]} ${g1[1] - 9}V${g1[1] + 9}"/><path class="w07-gap__open"${step(2, "fade", ".5,.85")} d="M${g1[0] + 6} ${g1[1]}L${pt(g2)}"/></svg>`;
  const labels = [
    at(it, { c: "DE", x: X1, sk: 3, sf: 1, dx: HEALTH_PULL, dy: 12 }, { id: "gone", tag: "p", k: 1, cls: "w07-lb w07-lb--stack fig", zone: "gone", ax: 1, ay: 0, win: ".6,1", html: `<span>${esc(S.goneLabel)}</span><em>${esc(Y.missing.join(", "))}</em>` }),
    // the late table stands right of the block at its own stratum (the ads), its line on the front face ends a day short
    at(it, { c: "NL", x: X1, sk: 0, zf: "back", dx: 16 }, { id: "late", tag: "p", k: 2, cls: "w07-lb w07-lb--stack w07-lb--l fig", zone: "late", ax: 0, ay: 0.5, win: ".55,1", html: `<span>${esc(S.lateLabel)}</span><span>${esc(f(S.until))}</span><em>${esc(Y.late.table)}</em>` }),
  ].join("");
  return { head: hd(it, S.h, "", { intro: S.intro, introWin: ".22,.65" }), stage: `${world("s19", 3, labels)}${gap}${card}` };
}


/* ── drawn objects of slide 22 ── */
/** A wall clock: face, twelve hour marks, two hands that sweep from the full hour to the schedule's minute in press 0. */
function clock(time, k = 0) {
  const [hh, mm] = time.split(":").map(Number), r = 52, c = 60;
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) throw new Error(`schedule: the clock lost its time (${time})`);
  const marks = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180, l = i % 3 === 0 ? 11 : 6;
    return `M${(c + Math.sin(a) * (r - 3)).toFixed(1)} ${(c - Math.cos(a) * (r - 3)).toFixed(1)}L${(c + Math.sin(a) * (r - 3 - l)).toFixed(1)} ${(c - Math.cos(a) * (r - 3 - l)).toFixed(1)}`;
  }).join("");
  const hA = (hh % 12) * 30 + mm / 2, mA = mm * 6;
  // both hands start at the full hour and turn to the scheduled minute: --a0 + --p * --da (degrees, w07-system.css)
  const hand = (len, w, a1, a0) => `<path class="s22-hand"${st(k, "none", ".25,.85")} style="--a0:${a0}deg;--da:${a1 - a0}deg" d="M${c} ${c + 8}V${c - len}" stroke-width="${w}"/>`;
  return `<svg class="s22-clock" viewBox="0 0 120 120" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" class="s22-clock__f"/><path d="${marks}" class="s22-clock__m"/>${hand(30, 5, hA, (hh % 12) * 30)}${hand(44, 3, mA, 0)}<circle cx="${c}" cy="${c}" r="4.5" class="s22-clock__c"/><circle cx="${c}" cy="${c}" r="${r}" class="s22-ring"${st(k, "none", ".82,1")}/></svg>`;
}
/** A coffee mug on its saucer, side view, ink on paper: body, handle, rim, the coffee's surface. */
const MUG = `<svg class="s22-mug" viewBox="0 0 150 120" aria-hidden="true"><path class="s22-mug__s" d="M8 108h134"/><path class="s22-mug__p" d="M18 108c10 6 104 6 114 0"/><path class="s22-mug__b" d="M30 28h72v56c0 12-8 20-20 20H50c-12 0-20-8-20-20z"/><path class="s22-mug__h" d="M102 42h10c11 0 17 8 17 18s-6 18-17 18h-10"/><path class="s22-mug__h" d="M102 52h8c5 0 8 3 8 8s-3 8-8 8h-8"/><ellipse class="s22-mug__r" cx="66" cy="28" rx="36" ry="6"/><ellipse class="s22-mug__c" cx="66" cy="29" rx="30" ry="3.6"/></svg>`;

/* 22 · schedule: one morning on a time line. Five stations under the block; the clock card with the honest limits; press 1
   the briefing fills the block, press 2 the alert and the envelope on the stake, press 3 the envelope flies
   into Claude's window (the alert prompt) and its question runs down to the cause, press 4 the finding next to a coffee. */
const TRACK = { y: 826, x0: 112, x1: 1808, nx: [112, 476, 840, 1204, 1568], lab: [344, 344, 344, 344, 288] };
const SCH = { card: [112, 232, 788], cw: [112, 548, 860], rep: [330, 548, 570], mug: [112, 640], qy: 318 };
export function schedule(it, ctx, d, c) {
  const S = c.s.schedule, Y = d.system, V = { ...d.vars, flagIso: Y.flag }, f = (x) => fill(x, V);
  if (S.stations.length !== TRACK.nx.length || S.details.length !== TRACK.nx.length) throw new Error("schedule: one detail per station");
  // The ink reaches the station when that event happens above it, not one press later.
  const runs = [[1, 0, 1, .02, .30], [1, 1, 2, .32, .83], [2, 2, 3, .38, .91], [3, 3, 4, .33, .91]];
  const segs = runs.map(([k, from, to, a, b]) => `<path class="s22-seg" pathLength="1" data-ease="linear"${st(k, "draw", `${a},${b}`)} d="M${TRACK.nx[from] + 12} ${TRACK.y}H${TRACK.nx[to] - 12}"/>`).join("");
  const nodes = TRACK.nx.map((x, i) => {
    const [k, , , , end] = runs[i - 1] || [0, 0, 0, 0, .55];
    return `<circle class="s22-node" cx="${x}" cy="${TRACK.y}" r="11"/><circle class="s22-dot"${st(k, "pop", `${end},${Math.min(1, end + .12).toFixed(2)}`)} style="--origin:${x}px ${TRACK.y}px" cx="${x}" cy="${TRACK.y}" r="6"/>`;
  }).join("");
  const pulses = runs.map(([k, from, to, a, b]) => {
    const cx = TRACK.nx[to] - 12;
    return `<g${st(k, "fade", `${a},${(a + .05).toFixed(2)}`, k, `${b},${Math.min(1, b + .09).toFixed(2)}`)}><circle class="s22-pulse" cx="${cx}" cy="${TRACK.y}" r="5" data-ease="linear" style="--dx:${TRACK.nx[from] + 12 - cx}px"${st(k, "move", `${a},${b}`)}/></g>`;
  }).join("");
  const track = `<svg class="s22-track" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><path class="s22-base" d="M${TRACK.x0} ${TRACK.y}H${TRACK.x1}"/>${segs}${nodes}${pulses}</svg>`;
  // a quiet morning ends at the signal: the line under it stays from the signal's press on
  const quiet = (i) => (i === 3 ? `<span class="fig s22-quiet"${st(2, "fade", ".55,.9")}>${esc(f(S.quiet))}</span>` : "");
  const labels = S.stations.map((n, i) => {
    const [k, , , , end] = runs[i - 1] || [0, 0, 0, 0, .55];
    const arrival = `${(end - .04).toFixed(2)},${Math.min(1, end + .12).toFixed(2)}`;
    // All station names orient the room first. The details come into focus once the pulse reaches a station.
    const caption = `<span class="fig s22-detail"${st(k, "fade", arrival)}>${i === 4 ? glyph("person") : ""}${esc(f(S.details[i]))}</span>`;
    return it({ id: `sn${i}`, tag: "p", cls: "s22-stn", zone: `sn${i}`, k: 0, win: `${(0.3 + i * 0.07).toFixed(2)},${(0.75 + i * 0.05).toFixed(2)}`, attrs: `style="left:${TRACK.nx[i]}px;top:${TRACK.y + 22}px;width:${TRACK.lab[i]}px"`, html: `<b>${esc(n)}</b>${caption}${quiet(i)}` });
  }).join("");
  const morning = it({ id: "mrn", tag: "p", cls: "s22-mrn fig", zone: "mrn", k: 0, win: ".4,.8", attrs: `style="right:${1920 - TRACK.x1}px;top:${TRACK.y - 34}px"`, text: f(S.morning) });
  // the schedule card: the clock, the task, the two dated limits of Claude Desktop, the free route
  const lim = (text, src) => `<span class="s22-limit__r"><span>${esc(f(text))}</span><em>${esc(f(src))}</em></span>`;
  const [cx, cy, cw] = SCH.card;
  const card = it({ id: "card", tag: "div", cls: "s22-card fig", zone: "card", k: 0, fx: "fly", win: ".2,.7", attrs: `style="left:${cx}px;top:${cy}px;width:${cw}px;--dy:24px"`, html: `${clock(d.vars.schedAt)}<div class="s22-card__t"><b>${esc(f(S.card[0]))}</b><span>${esc(f(S.card[1]))}</span><span class="s22-card__w">${esc(f(S.card[2]))}</span><p class="s22-limit">${lim(S.limit, S.limitSrc)}${lim(S.paid, S.paidSrc)}</p><p class="s22-free">${esc(f(S.free))}</p></div>` });
  // press 1: the morning check fills the block and writes its data status under it
  const cells = Array.from({ length: Y.tables.length }, (_, i) => `<b${st(1, "pop", `${(0.1 + i * 0.06).toFixed(2)},${(0.3 + i * 0.06).toFixed(2)}`)}></b>`).join("");
  const dl = it({ id: "dl", tag: "p", cls: "w07-dl s22-dl fig", zone: "dl", k: 1, win: ".05,.3", html: `<span class="w07-dl__c" aria-hidden="true">${cells}</span><span class="w07-dl__t"><span${st(1, "fade", ".75,1")}>${esc(Y.health.main.line)}</span></span>` });
  // A briefing alerts its reader, not a caller of a terminal command.
  const sig = it({ id: "sig", tag: "p", cls: "w07-exit s22-sig fig", zone: "sig", k: 2, fx: "fly", win: ".05,.45", attrs: 'style="--dy:20px"', html: `<b class="is-on">${esc(S.alert)}</b>` });
  const STAKE_HI = { ...STAKE, dy: -POST - 8 };
  const stake = [
    at(it, STAKE, { id: "stk", tag: "div", k: 1, cls: "w07-post s22-post", zone: "stk", fx: "grow", ax: 0.5, ay: 1, win: "0,.35", html: "<i></i>" }),
    at(it, STAKE_HI, { id: "envg", tag: "div", k: 2, out: 3, cls: "w07-envg w07-envg--s", zone: "envg", fx: "fly", ax: 0.5, ay: 1, win: ".45,.9", outWin: "0,.12", attrs: `style="--dy:${POST}px;--s:.4"`, html: glyph("envelope", "w07-envg__g") }),
    at(it, { ...STAKE, dy: -POST - 52, dx: -66 }, { id: "envl", tag: "p", k: 2, out: 3, cls: "w07-lb fig", zone: "envl", ax: 1, ay: 0.5, win: ".7,1", outWin: "0,.15", text: S.stations[3] }),
  ].join("");
  // press 3: the envelope flies from the stake into Claude's window; Claude reads it with the alert prompt and the database
  const envAt = point(d, "schedule", 2, STAKE_HI), [wx, wy, ww] = SCH.cw, chip0 = [wx + 207, wy + 66];
  // it flies under the clock card (the card stands over it), so it never crosses the card's lines, and fades into the chip
  // (the wrapper fades it out where it landed; the arc itself never runs backwards)
  const fly = it({ id: "fly", tag: "div", cls: "s22-fly", zone: "fly", k: 3, out: 3, fx: "fade", win: "0,.02", outWin: ".35,.5", attrs: `style="left:${chip0[0] - 16}px;top:${chip0[1] - 16}px"`, html: `<i class="s22-fly__a" data-step="3" data-fx="arc" data-win="0,.4" style="--dx:${envAt[0] - chip0[0]}px;--dy:${envAt[1] - 50 - chip0[1]}px;--s:4.6;--lift:120px">${glyph("envelope", "s22-fly__g")}</i>` });
  // the question goes from the window to the database: a dotted line over the block that drops onto the roots' head
  const hp = point(d, "schedule", 3, { head: 1 });
  const qx = wx + ww + 18;
  const q = `<svg class="s22-q" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><path${st(3, "fade", ".28,.5", 4, "0,.3")} d="M${wx + ww + 8} ${wy + 74}H${qx}V${SCH.qy}H${hp[0]}V${hp[1] - 14}"/></svg>`;
  const qLab = it({ id: "qlab", tag: "p", cls: "w07-lb s22-qlab fig", zone: "qlab", k: 3, out: 4, win: ".45,.65", outWin: "0,.3", attrs: `style="left:${Math.round((qx + hp[0]) / 2)}px;top:${SCH.qy}px"`, text: f(S.query) });
  // A casual follow-up in the briefing session; project rules handle where to look.
  const first = `<p class="w07-att fig"${st(3, "fade", ".5,.75")}><span>${glyph("file")}${esc(S.knownFirst)}</span><span>${glyph("db")}sivec.db</span></p>`;
  const win = it({ id: "cw", tag: "div", cls: "cw cl-ui w07-lcw s22-cw", zone: "cw", k: 3, out: 4, fx: "fly", win: "0,.35", outWin: "0,.3", attrs: `style="left:${wx}px;top:${wy}px;width:${ww}px;--dy:30px"`, html: `<div class="cw-bar fig"><span class="cw-dots"><b></b><b></b><b></b></span><span class="cw-crumb cw-crumb--now">${esc(c.ui.crumbs.split(" · ")[0])}</span></div><div class="w07-lcw__b w07-thread-in--solo">${promptBubble(c, "dig-in", d.prompts.digIn)}${first}</div>` });
  // press 4: the finding comes out of the window as a file; a person reads it with a coffee. The cause is the one accent.
  const R = S.report, [rx, ry, rw] = SCH.rep;
  const lines = [R[0], R[1], null, R[4], R[5]];
  const rep = it({ id: "rep", tag: "div", cls: "s22-rep fig", zone: "rep", k: 4, fx: "fly", win: ".15,.6", attrs: `style="left:${rx}px;top:${ry}px;width:${rw}px;--dx:-26px;--dy:-28px;--s:.97"`, html: `<header>${glyph("file")}<span><b>${esc(f(S.reportTitle))}</b><em>${esc(S.projectReply)}</em></span></header><ul>${lines.map((x, i) => (x === null ? `<li class="s22-rep__c"${st(4, "fade", ".57,.82")}>${esc(f(R[2]))}<u class="w07-cause" data-cause>${esc(f(R[3]))}</u></li>` : `<li${st(4, "fade", stag(i, .37, .12, .15))}>${esc(f(x))}</li>`)).join("")}</ul>` });
  const mug = it({ id: "mug", tag: "div", cls: "s22-mugw", zone: "mug", k: 4, fx: "fly", win: ".5,.95", attrs: `style="left:${SCH.mug[0]}px;top:${SCH.mug[1]}px;--dy:26px"`, html: MUG });
  return { head: hd(it, f(S.h), " headline--a4s"), stage: `${world("s20", 4, stake)}${track}${labels}${morning}${card}${dl}${sig}${q}${qLab}${win}${fly}${rep}${mug}` };
}

/* 23 · loop: the list of known causes. known-causes.md is empty; Claude's proposal (from slide 22's finding) is confirmed by a
   person in press 1, the entry types into the file and one row goes into the change list (the bottom stratum in ink); press 2
   the next real alert drops onto the stake, the alert prompt reads the file first and checks the courier stratum first; press 3
   its finding names known cause 1 and proposes to extend it. Claude proposes, a person saves; the database stays read only. */
const DOC = { x: 112, y: 268, w: 788, ly: 434 };
const LOOP = { ok: 618, prop: 660, who: 836 };
export function loop(it, ctx, d, c) {
  const S = c.s.loop, Y = d.system, V = { ...d.vars, flagIso: Y.flag, atFlagIso: d.get("digest.at_first_flag_asof"), logId: d.vars.logId }, f = (x) => fill(x, V);
  // the file as it is on disk: line numbers in the gutter; the entry types in at press 1 (after the confirmation)
  const row = (n, text, attrs = "", cls = "") => `<li class="${cls}"${attrs}><i>${n}</i><span>${esc(text)}</span></li>`;
  const empty = row(3, S.empty, st(0, "none", "", 1, "0,.2"), "l23-dim");
  const entry = S.entry.map((x, i) => row(3 + i, f(x), st(1, "fade", stag(i, .54, .069, .11)), i === 0 ? "l23-h2" : "")).join("");
  // The read marker frames the saved finding, then a trace shows where the matching source is checked.
  const lines = `${row(1, S.title, "", "l23-h1")}${row(2, "")}<div class="l23-slot">${empty}<i class="l23-hl"${st(2, "grow", ".30,.56")}></i><div class="l23-entry" style="position:relative;z-index:1">${entry}</div></div>`;
  const tab = `<header class="l23-tab fig">${glyph("file")}<span>${esc(d.system.knownCauses.file)}</span><b class="l23-read"${st(2, "fly", "0,.3")} style="--dx:30px">${glyph("search")}<span>${esc(f(S.read))}</span></b></header>`;
  const doc = it({ id: "doc", tag: "div", cls: "l23-doc", zone: "doc", k: 0, fx: "fly", win: ".3,.8", attrs: `style="left:${DOC.x}px;top:${DOC.y}px;width:${DOC.w}px;--dy:30px"`, html: `${tab}<ol class="l23-lines fig">${lines}</ol>` });
  // press 2: from the entry's source line straight into the courier stratum, along it to the spine
  const bl = point(d, "loop", 2, { c: "DE", x: 0, sk: 3 }), sp = point(d, "loop", 2, { c: "DE", x: xd(d.series.cut.DE), sk: 3 });
  const route = `M${DOC.x + DOC.w + 8} ${DOC.ly}L${bl[0] - 6} ${bl[1]}L${sp[0] - 14} ${sp[1]}`;
  const path = `<svg class="l23-q" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><path${st(2, "fade", ".45,.7")} d="${route}"/><g${st(2, "fade", ".41,.45", 2, ".8,1")}><path class="l23-q__read" pathLength="1"${st(2, "draw", ".41,.8")} d="${route}"/></g></svg>`;
  const qLab = it({ id: "qlab", tag: "p", cls: "w07-lb l23-qlab fig", zone: "qlab", k: 2, win: ".6,.85", attrs: `style="left:${DOC.x + DOC.w + 14}px;top:${DOC.ly - 44}px"`, text: f(S.check) });
  // the proposal at the end of slide 22's finding, confirmed by a person in press 1; who saves it, in plain words
  const P = S.prop;
  const prop = it({ id: "prop", tag: "div", cls: "l23-prop fig", zone: "prop", k: 0, out: 3, fx: "fly", win: ".45,.95", outWin: "0,.3", attrs: `style="top:${LOOP.prop}px;--dy:24px"`, html: `<header>${glyph("file")}<span>${esc(f(P[0]))}</span></header><p>${esc(f(P[1]))}</p><p class="l23-prop__e">${esc(f(P[2]))}</p>` });
  const ok = it({ id: "ok", tag: "p", cls: "l23-ok fig", zone: "ok", k: 1, out: 3, fx: "pop", win: "0,.3", outWin: "0,.3", attrs: `style="top:${LOOP.ok}px"`, html: `${glyph("check", "l23-ok__g")}<b>${esc(f(S.ok))}</b><span>${esc(f(S.okFig))}</span>` });
  const who = it({ id: "who", tag: "p", cls: "l23-who fig", zone: "who", k: 1, out: 3, win: ".55,.9", outWin: "0,.3", attrs: `style="top:${LOOP.who}px"`, text: f(S.who) });
  // Move the confirmed entry to the project file only. Logistics owns the source record; the connector cannot write.
  const logAnchor = { c: "DE", x: xd(d.dayOf(d.get("courier.de_heavy_valid_from"))), y: -368, dy: 14 };
  const propAt = [520, LOOP.prop + 60], docAt = [430, DOC.y + 110];
  const fly1 = it({ id: "f1", tag: "p", cls: "l23-chip fig", zone: "f1", k: 1, out: 1, fx: "arc", win: ".25,.55", outWin: ".52,.6", attrs: `style="left:${docAt[0]}px;top:${docAt[1]}px;--dx:${propAt[0] - docAt[0]}px;--dy:${propAt[1] - docAt[1]}px;--lift:60px"`, html: `<span>${esc(f(P[2]))}</span>` });
  const labels = [
    at(it, STAKE, { id: "stk", tag: "div", k: 0, cls: "w07-post s22-post", zone: "stk", fx: "none", ax: 0.5, ay: 1, html: "<i></i>" }),
    at(it, logAnchor, { id: "log", tag: "p", k: 1, cls: "w07-lb w07-lb--stack l23-log fig", zone: "log", ax: 0.7, ay: 0, win: ".6,.9", html: `<span>${esc(f(S.log[0]))}</span><em>${esc(f(S.log[1]))}</em>` }),
    // press 2: the next alert drops onto the stake
    at(it, { ...STAKE, dy: -POST - 8 }, { id: "envg", tag: "div", k: 2, cls: "w07-envg w07-envg--s", zone: "envg", fx: "fly", ax: 0.5, ay: 1, win: "0,.35", attrs: 'style="--dy:-80px"', html: glyph("envelope", "w07-envg__g") }),
    at(it, { ...STAKE, dy: -POST - 8 - 92 - 14, dx: 46 }, { id: "next", tag: "p", k: 2, cls: "l23-next fig", zone: "next", ax: 1, ay: 1, win: ".2,.5", html: `<b>${esc(f(S.next))}</b><span>${esc(f(S.nextFig))}</span>` }),
    at(it, { tip: "delivery", dx: -24, dy: 30 }, { id: "first", tag: "p", k: 2, cls: "w07-lb l23-first fig", zone: "first", ax: 1, ay: 0, win: ".75,1", html: `${glyph("check", "l23-first__g")}<span>${esc(f(S.first))}</span>` }),
  ].join("");
  // press 3: the finding of the next alert names the known cause; it takes the proposal's place; the dated second way under it
  const R2 = S.rep2;
  const rep2 = it({ id: "rep2", tag: "div", cls: "l23-prop l23-rep2 fig", zone: "rep2", k: 3, fx: "fly", win: ".3,.85", attrs: `style="top:${LOOP.prop}px;--dy:24px"`, html: `<header>${glyph("file")}<span>${esc(f(R2[0]))}</span></header><p class="l23-prop__e">${esc(f(R2[1]))}</p><p>${esc(f(R2[2]))}</p><p>${esc(f(R2[3]))}</p>` });
  return { head: hd(it, f(S.h), " headline--a4s", { intro: f(S.intro) }), stage: `${world("s21", 3, labels)}${path}${qLab}${doc}${prop}${ok}${who}${fly1}${rep2}` };
}

/* 24 · yours: the data team's badges give way to one project with three parts. Each part appears in the project and
   travels to the diagram. The setup prompt is a worked example, not a live response. The globe and a two-check handoff
   close the workshop after the example recedes. */
const YA = { x0: 112, col: 720, bTop: 252, db: 1000, core: 1440, stake: 1806, obj: 84, s: 0.8, sun: 654, steps: [540, 628, 716], card: 840 };
const PROJECT_AT = (i) => [690 + i * 52, 423];
export function yours(it, ctx, d, c) {
  const S = c.s.yours, P = d.prompts.mySetup, cam = d.plans.yours.steps[0].cam, G = YOURS.ground;
  const sy = (k, f = 0.5) => screen(cam, 0, d.strata[k].top + (d.strata[k].bot - d.strata[k].top) * f, 480)[1];
  const kOf = (id) => d.strata.findIndex((x) => x.id === id);
  if (Math.abs(screen(cam, 0, 0, 480)[1] - G) > 1) throw new Error("yours: the flat view lost its ground line");
  // left: the team (grey, small), the divider, you (dark) and the small Claude window with three empty slots
  const team = S.roles.map((name, i) => `<div class="w07-bd w07-bd--s fig" style="left:${YA.x0}px;top:${YA.bTop + i * 54}px"><span class="w07-bd__t">${glyph(ROLE_GLYPHS[i], "w07-bd__g")}</span><span class="w07-bd__x"><b>${esc(name)}</b></span></div>`).join("");
  const then = it({ id: "team", tag: "div", cls: "y24-team", zone: "team", k: 0, fx: "fade", win: ".2,.7", html: `${team}<p class="y24-cap fig" style="left:${YA.x0}px">${esc(S.then)}</p>` });
  const div = it({ id: "div", tag: "i", cls: "y24-div", zone: "div", k: 1, fx: "grow", win: "0,.4" });
  const you = it({ id: "you", tag: "div", cls: "w07-bd w07-bd--you fig", zone: "you", k: 1, fx: "fly", win: ".15,.55", attrs: 'style="left:392px;top:252px;--dy:-40px"', html: `<span class="w07-bd__t is-on">${glyph("person", "w07-bd__g")}</span><span class="w07-bd__x"><b>${esc(S.you)}</b><em>${esc(S.youSub)}</em></span>` });
  const STEP_G = ["db", "skill", "stake"];
  const slots = STEP_G.map((g, i) => `<span class="y24-slot"><span class="y24-slot__g"${st(i + 2, "pop", ".12,.38")}>${glyph(g)}</span></span>`).join("");
  const mini = it({ id: "mini", tag: "div", cls: "cw cl-ui y24-mini", zone: "mini", k: 1, fx: "fly", win: ".35,.8", attrs: 'style="--dy:30px"', html: `<div class="cw-bar fig"><span class="cw-dots" aria-hidden="true"><b></b><b></b><b></b></span><span class="cw-crumb cw-crumb--now">${esc(c.ui.brand ?? "Claude")}</span></div><div class="y24-mini__b"><p class="y24-mini__p fig">${glyph("file")}<span>${esc(S.project)}</span></p><p class="y24-slots" aria-hidden="true">${slots}</p></div>` });
  const now = it({ id: "now", tag: "p", cls: "y24-cap fig", zone: "now", k: 1, win: ".5,.9", attrs: 'style="left:392px"', text: S.now });
  // the three steps (names counted, lines fig), one per press
  const steps = S.steps.map((name, i) => it({ id: `st${i}`, tag: "div", cls: "y24-st", zone: `st${i}`, k: i + 2, fx: "fly", win: "0,.45", attrs: `style="left:${YA.x0}px;top:${YA.steps[i]}px;--dy:24px"`, html: `<span class="y24-st__t">${glyph(STEP_G[i])}</span><span class="y24-st__x"><b><span class="fig">${i + 1}</span> ${esc(name)}</b><em class="fig">${esc(S.stepLines[i])}</em></span>` })).join("");
  // Press 5: the kit prompt (byte for byte). Press 6: the two checks that come before scheduling.
  const pc = it({ id: "pc", tag: "div", cls: "y24-pc fig", zone: "pc", k: 5, out: 6, fx: "fly", win: "0,.4", attrs: `style="left:${YA.x0}px;top:${YA.card}px;width:${YA.col}px;--dy:30px"`, html: `<p class="y24-pc__f">${glyph("file")}<span>${esc(S.prompt)}</span></p><p class="y24-pc__b">${esc(S.promptCap)}</p><p class="y24-pc__l">${glyph("lock")}<span>${esc(S.lock)}</span></p>` });
  const handoff = it({ id: "handoff", tag: "div", cls: "y24-pc y24-handoff fig", zone: "pc", k: 6, fx: "fly", win: ".35,.72", attrs: `data-ease="out" style="left:${YA.x0}px;top:${YA.card}px;width:${YA.col}px;--dy:16px"`, html: `<p class="y24-pc__f">${glyph("file")}<span>YOUR-DATA.md</span></p><p class="y24-pc__b"><b>${esc(S.checkTitle)}</b></p><p class="y24-pc__l"${st(6, "fade", ".53,.78")}>${glyph("search")}<span>${esc(S.checkLine)}</span></p><p class="y24-pc__l"${st(6, "fade", ".72,1")}>${glyph("dash")}<span>${esc(S.checkGap)}</span></p>` });
  const room = it({ id: "room", tag: "p", cls: "y24-room", zone: "room", k: 5, out: 6, win: ".1,.45", attrs: 'style="left:928px;top:198px"', text: S.room });
  const W = { x: 928, y: 266, w: 928, h: 296 };
  // Keep the example on its own side of the divider, including during its entry and exit.
  const own = { ...c, ui: { ...c.ui, crumbs: S.project } };
  const bubble = promptBubble(c, "own", P, { cls: "y24-bubble" });
  const win = claudeWindow(it, own, { id: "win", zone: "win", k: 5, cls: "y24-win", fx: "fly", label: null, thread: bubble, win: ".2,.66", attrs: `data-out="6" data-out-win="0,.32" data-ease="out" style="left:${W.x}px;top:${W.y}px;width:${W.w}px;height:${W.h}px;--dy:24px;--s:.96"` });
  // Right: each installed project part travels from its slot into the ground.
  // each box is the glyph's drawn extent (viewBox in glyph units) at the scale of an 84 px glyph, standing on the ground line
  const o = YA.obj, sc = o / 24, shop = sy(kOf("shop")), bottom = YOURS.bottom;
  const OB = [
    { g: "db", x: YA.db, k: 2, vb: [4, 2, 16, 20] },
    { g: STEP_G[1], x: YA.core, k: 3, vb: [4, 1.5, 16, 21] },
    { g: "stake", x: YA.stake, k: 4, vb: [4, 2.75, 16, 20] },
  ].map((b) => ({ ...b, w: b.vb[2] * sc, h: b.vb[3] * sc, y: G - 1 - b.vb[3] * sc }));
  // A continuous atlas ends above the instrument row, so no map edge runs through an icon.
  const mapFoot = G - 96;
  const gx = (x) => Math.round(1400 + YA.s * (x - 1400)), gy = (y) => Math.round(mapFoot + YA.s * (y - 820));
  const objs = OB.map((b, i) => {
    const [rx, ry] = PROJECT_AT(i), cy = b.y + b.h / 2;
    return it({ id: `o${i}`, tag: "div", cls: "y24-obj", zone: `o${i}`, k: b.k, fx: "arc", win: ".27,.72", attrs: `data-ease="out" style="left:${(b.x - b.w / 2).toFixed(1)}px;top:${b.y.toFixed(1)}px;width:${b.w.toFixed(1)}px;height:${b.h.toFixed(1)}px;--dx:${Math.round(rx - b.x)}px;--dy:${Math.round(ry - cy)}px;--s:.38;--lift:92px"`, html: `<svg class="y24-obj__g" viewBox="${b.vb.join(" ")}" aria-hidden="true" focusable="false"><use href="#w07-g-${b.g}" x="0" y="0" width="24" height="24"/></svg>` });
  }).join("");
  const tags = OB.map((b, i) => it({ id: `tg${i}`, tag: "p", cls: "y24-tag y24-tag--label fig", zone: `tg${i}`, k: b.k, fx: "fade", win: ".76,.97", attrs: `style="left:${b.x - o / 2 - 40}px;top:${G + 31}px"`, text: S.instrumentLabels[i] })).join("");
  const ticks = d.strata.slice(1).map((x) => sy(d.strata.indexOf(x), 0)).filter((y) => y < bottom - 4).map((y) => `M${YA.core - 8} ${y}h16`).join("");
  const halo = '<defs><filter id="y24-halo" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="3" result="d"/><feFlood style="flood-color:var(--w07-top)"/><feComposite in2="d" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
  const routeY = G - 117;
  const route = OB.slice(1).map((b, i) => {
    const a = OB[i], end = b.y - 8, mid = b.x - 15;
    return `<g${st(b.k, "fade", ".67,.76", 6, "0,.36")}><path class="y24-guide" pathLength="1"${st(b.k, "draw", ".67,.96")} d="M${a.x} ${a.y - 8}V${routeY}H${mid}Q${b.x} ${routeY} ${b.x} ${routeY + 15}V${end - 7}"/><path class="y24-guide" pathLength="1"${st(b.k, "draw", ".93,1")} d="M${b.x - 5} ${end - 12}l5 6 5-6"/></g>`;
  }).join("");
  const ground = `<svg class="y24-g" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false">${halo}${route}<path class="y24-pipe" pathLength="1"${st(2, "draw", ".67,.91")} d="M${YA.db} ${G}V${shop}"/><path class="y24-hole" pathLength="1"${st(3, "draw", ".67,.96")} d="M${YA.core} ${G}V${bottom - 3}"/><path class="y24-hole__t"${st(3, "fade", ".86,1")} d="${ticks}"/><path class="y24-pipe" pathLength="1"${st(4, "draw", ".67,.91")} d="M${YA.stake} ${G - 2}V${G + 16}"/></svg>`;
  // press 6: the cover's globe rises out of the ground (a clone of the cover's, w07-system.js), its root in the accent
  const g = globe(d.strata), de = /w07-root-line" pathLength="1" d="M(\d+) (\d+)V(\d+)"/.exec(g.svg);
  if (!de) throw new Error("yours: the cover globe lost its root line");
  const rx = gx(+de[1]), ry = gy(+de[2]), rootEnd = Math.round(sy(kOf("courier")));
  // Fade the last few pixels of the atlas into the blank instrument margin.
  const sky = `clip-path:inset(110px 0 ${1080 - mapFoot}px ${YOURS.split + 2}px);mask-image:linear-gradient(to bottom,#000 ${mapFoot - 22}px,transparent ${mapFoot}px)`;
  const sun = `<div class="y24-sky" aria-hidden="true" style="${sky}"><div class="y24-sun"${st(6, "none", ".24,.84")} style="--rise:${YA.sun}px"><div class="y24-sun__in" data-w07-globe style="--gt:translate(${Math.round(1400 * (1 - YA.s))}px,${Math.round(mapFoot - 820 * YA.s)}px) scale(${YA.s})"></div></div></div>`;
  const root = `<svg class="y24-root" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><path class="w07-cause-line" pathLength="1"${st(6, "draw", ".6,.92")} d="M${rx} ${ry}V${rootEnd - 8}"/><circle class="w07-cause-dot"${st(6, "pop", ".88,1")} style="--origin:${rx}px ${rootEnd}px" cx="${rx}" cy="${rootEnd}" r="7"/></svg>`;
  const sk = [gx(g.skopje[0]), gy(g.skopje[1])];
  const city = it({ id: "city", tag: "p", cls: "y24-city fig", zone: "city", k: 6, win: ".85,1", attrs: `style="left:${sk[0] + 14}px;top:${sk[1] - 13}px"`, text: d.vars.city });
  const split = it({ id: "split", tag: "i", cls: "y24-split", zone: "split", k: 0, fx: "grow", win: ".1,.6", attrs: `style="left:${YOURS.split - 1}px"` });
  return { head: hd(it, S.h, " headline--a4y"), stage: `${world("s22", 6)}${split}${sun}${ground}${root}${objs}${tags}${city}${then}${div}${you}${mini}${now}${steps}${pc}${handoff}${room}${win}` };
}
