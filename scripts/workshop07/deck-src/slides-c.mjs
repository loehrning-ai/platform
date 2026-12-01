/**
 * Slides 20 to 24, act 4 "Das System": the digest, the data health, one morning on a time line (the schedule), the list of
 * known causes (the loop) and the room's own morning check (yours). The camera pulls back from the block and shows the daily
 * system around it; slide 24 lays the block flat as the ground and the cover's globe rises over it (w07-system.js). Every
 * slide body is a function of (it, ctx, d, c, takes) and returns { head, stage }. Every number and every quoted line comes
 * from the kit (d.system, data.mjs).
 */
import { createRequire } from "node:module";
import { esc, fill } from "./motion.mjs";
import { kitFile } from "./data.mjs";
import { RAIL, at, claudeWindow, glyph, head, promptBubble, world } from "./parts.mjs";
import { CX as GLOBE_CX, CY as GLOBE_CY, R as GLOBE_R, globe } from "./globe.mjs";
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
  return { ...r, usual: fill(c.s.digest.usual, { a: whole(m[1]), b: whole(m[2]) }) };
}
const rowHtml = (r, cls = "", attrs = "", note = "") => `<div class="w07-drow${cls}"${attrs}><b>${esc(r.name)}</b>${r.days.map((day, i) => `<span><em>${esc(day)}</em><i><s style="width:${r.bars[i]}%"></s></i></span>`).join("")}<span class="w07-drow__v">${value(r.value)}<em>${esc(note || r.usual)}</em></span></div>`;
/** The flagged value as the kit writes it ("13 / 12 Bestellungen"): the numbers big, the unit on its own small line. */
function value(v) {
  const m = /^([\d\s/.,]*\d)\s+(\D.*)$/.exec(v);
  return m ? `<b>${esc(m[1])}</b><em>${esc(m[2])}</em>` : `<b>${esc(v)}</b>`;
}

/**
 * The data health line of a card: one cell per table in strata order (a missing table's cell goes dashed at press `gone`, the
 * late one half at press `late`), then the sample's own line; the three lines of the three samples cross-fade in one place.
 */
function dataLine(d, { gone, late, texts }) {
  const Y = d.system;
  const cells = Y.tables.map((t) => {
    const g = gone !== undefined && Y.missing.includes(t), l = late !== undefined && t === Y.late.table;
    return `<b>${g ? `<i class="w07-dl__x w07-dl__x--gone"${step(gone, "fade", ".2,.6")}></i>` : l ? `<i class="w07-dl__x w07-dl__x--late"${step(late, "fade", ".5,.9")}></i>` : ""}</b>`;
  }).join("");
  const lines = texts.map(({ key, k, out }) => `<span${step(k, "fade", ".35,.75", out)}>${esc(Y.health[key].line)}</span>`).join("");
  return `<p class="w07-dl"><span class="w07-dl__c" aria-hidden="true">${cells}</span><span class="w07-dl__t">${lines}</span></p>`;
}
const cardHead = (S, d, extra = "") => `<header class="fig"><span>${esc(fill(S.digestTitle, d.vars))}</span><span class="w07-toggle"><i></i>${esc(S.send)}</span></header>${extra}`;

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
  const ends = [xs[0], xs[n]].map((x) => `<circle cx="${x.toFixed(1)}" cy="${y}" r="7"/>`).join("");
  const svg = `<svg viewBox="0 0 ${GAP.w} 132" aria-hidden="true" focusable="false"><path class="w07-wg__ax" d="M${xs[0]} ${y}H${xs[n]}"/>${ticks}<path class="w07-wg__br" pathLength="1"${step(3, "draw", ".1,.85")} d="M${xs[0]} ${y - 30}V${y - 40}H${xs[n]}V${y - 30}"/>${ends}</svg>`;
  const [pre, post] = fill(S.gap, { ...d.vars, weeklyGap: "\u0000" }).split("\u0000");
  const count = `<p class="w07-wg__n"${step(3, "fade", ".1,.4")}>${esc(pre)}<b class="w07-disp" data-step="3" data-fx="none" data-count="0,${n},0" data-ease="linear" data-win=".15,.85">${n}</b>${esc(post)}</p>`;
  // the right end in two lines under its own tick: the meeting's day, then what it took for the reason
  const labels = `<p class="w07-wg__a">${esc(d.vars.flagDay)}</p><p class="w07-wg__b"${step(3, "fade", ".6,1")}><span>${esc(fill(S.weekly, d.vars))}</span><span>${esc(fill(S.weeklyWhy, d.vars))}</span></p>`;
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
  const card = it({ id: "env", tag: "div", cls: "w07-env out", zone: "env", k: 2, fx: "fly", win: ".45,1", attrs: 'style="--dx:1270px;--dy:100px;--s:.06"', html: `${cardHead(S, d)}${rowHtml(plainRow(d, c))}${dataLine(d, { texts: [{ key: "main", k: 0 }] })}` });
  const cause = it({ id: "cause", tag: "p", cls: "w07-box w07-box--cause", zone: "cause", k: 4, fx: "fly", win: ".3,1", attrs: 'style="--dy:30px"', html: `<b class="fig">${esc(S.cause)}</b><strong>${esc(c.strata.courier)}</strong><code class="fig">${esc(d.vars.causeSource)}</code>` });
  return { head: hd(it, t(S.h), "", { kick: S.kicker }), stage: `${world("s18", 4, post + strip + env)}${card}${weeklyGap(it, d, S)}${cause}` };
}

/* 21 · health: the card of 4.11. stays; the courier drawer comes out and the row turns grey (uncertain); the ads stratum's line
   stops a day short of the morning; the subject line names the worst state first and the exit code is 3 */
export function health(it, ctx, d, c) {
  const S = c.s.health, D = c.s.digest, Y = d.system;
  const f = (s) => fill(s, { ...d.vars, lateDay: d.dayLabel(Y.late.lastDay) });
  const rows = `<div class="w07-rows">${rowHtml(plainRow(d, c), "", step(0, "none", "", 1))}${rowHtml({ ...Y.uncertain, usual: "" }, " w07-drow--grey", step(1, "fade", ".3,.8"), Y.uncertain.note)}</div>`;
  const line = dataLine(d, { gone: 1, late: 2, texts: [{ key: "main", k: 0, out: 1 }, { key: "missing", k: 1, out: 2 }, { key: "stale", k: 2 }] });
  const subj = `<p class="w07-subj"><span${step(3, "type", "0,.7")}>${esc(Y.health.stale.subject)}</span></p>`;
  const card = it({ id: "env", tag: "div", cls: "w07-env w07-env--h out", zone: "env", k: 0, fx: "none", html: `${cardHead(D, d, subj)}${rows}${line}` });
  // the ads stratum stops short: ink to the end of its last day, open from there to the morning of the digest
  const [g0, g1, g2] = d.plans.health.gap, pt = (q) => `${q[0]} ${q[1]}`;
  const gap = `<svg class="w07-gap" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><path class="w07-gap__ink" pathLength="1"${step(2, "draw", "0,.5")} d="M${pt(g0)}L${pt(g1)}"/><path class="w07-gap__end"${step(2, "fade", ".45,.6")} d="M${g1[0]} ${g1[1] - 9}V${g1[1] + 9}"/><path class="w07-gap__open"${step(2, "fade", ".5,.85")} d="M${g1[0] + 6} ${g1[1]}L${pt(g2)}"/></svg>`;
  const codes = [["calm", S.codes.calm], ["failed", S.codes.failed], ["flagged", S.codes.flagged], ["data", S.codes.data]];
  const exit = it({ id: "exit", tag: "p", cls: "w07-exit fig", zone: "exit", k: 3, fx: "fly", win: ".4,1", attrs: 'style="--dy:24px"', html: `<span>${esc(S.exit)}</span>${codes.map(([key, name]) => `<b${Y.exit[key] === Y.health.stale.exit ? ' class="is-on"' : ""}><i>${Y.exit[key]}</i>${esc(name)}</b>`).join("")}` });
  const labels = [
    at(it, { c: "DE", x: X1, sk: 3, sf: 1, dx: HEALTH_PULL, dy: 12 }, { id: "gone", tag: "p", k: 1, cls: "w07-lb w07-lb--stack fig", zone: "gone", ax: 1, ay: 0, win: ".6,1", html: `<span>${esc(S.goneLabel)}</span><em>${esc(Y.missing.join(", "))}</em>` }),
    // the late table stands right of the block at its own stratum (the ads), its line on the front face ends a day short
    at(it, { c: "NL", x: X1, sk: 0, zf: "back", dx: 16 }, { id: "late", tag: "p", k: 2, cls: "w07-lb w07-lb--stack w07-lb--l fig", zone: "late", ax: 0, ay: 0.5, win: ".55,1", html: `<span>${esc(S.lateLabel)}</span><span>${esc(f(S.until))}</span><em>${esc(Y.late.table)}</em>` }),
  ].join("");
  return { head: hd(it, S.h, "", { intro: S.intro }), stage: `${world("s19", 3, labels)}${gap}${card}${exit}` };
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
const codesOf = (c) => [["calm", c.s.health.codes.calm], ["failed", c.s.health.codes.failed], ["flagged", c.s.health.codes.flagged], ["data", c.s.health.codes.data]];

/* 22 · schedule: one morning on a time line. Five stations under the block; the clock card with the honest limits; press 1
   the morning check fills the block, press 2 the signal (2 = alert) and the envelope on the stake, press 3 the envelope flies
   into Claude's window (the alert prompt) and its question runs down to the cause, press 4 the finding next to a coffee. */
const TRACK = { y: 826, x0: 112, x1: 1808, nx: [112, 476, 840, 1204, 1568], lab: [344, 344, 344, 344, 288] };
const SCH = { card: [112, 232, 788], cw: [112, 548, 860], rep: [330, 548, 570], mug: [112, 640], qy: 318 };
export function schedule(it, ctx, d, c) {
  const S = c.s.schedule, Y = d.system, V = { ...d.vars, flagIso: Y.flag }, f = (x) => fill(x, V);
  if (S.stations.length !== TRACK.nx.length || S.details.length !== TRACK.nx.length) throw new Error("schedule: one detail per station");
  // the track: hairline ahead, ink behind; one node per station, its name (counted) and its detail (fig) under it
  const segs = TRACK.nx.slice(0, 4).map((x, i) => `<path class="s22-seg" pathLength="1"${st(i + 1, "draw", "0,.45")} d="M${x + 12} ${TRACK.y}H${TRACK.nx[i + 1] - 12}"/>`).join("");
  const nodes = TRACK.nx.map((x, i) => `<circle class="s22-node" cx="${x}" cy="${TRACK.y}" r="11"/><circle class="s22-dot"${st(i, "pop", i ? ".35,.6" : ".55,.8")} style="--origin:${x}px ${TRACK.y}px" cx="${x}" cy="${TRACK.y}" r="6"/>`).join("");
  const track = `<svg class="s22-track" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><path class="s22-base" d="M${TRACK.x0} ${TRACK.y}H${TRACK.x1}"/>${segs}${nodes}</svg>`;
  // a quiet morning ends at the signal: the line under it stays from the signal's press on
  const quiet = (i) => (i === 2 ? `<span class="fig s22-quiet"${st(2, "fade", ".55,.9")}>${esc(f(S.quiet))}</span>` : "");
  const labels = S.stations.map((n, i) => it({ id: `sn${i}`, tag: "p", cls: "s22-stn", zone: `sn${i}`, k: 0, win: `${(0.3 + i * 0.07).toFixed(2)},${(0.75 + i * 0.05).toFixed(2)}`, attrs: `style="left:${TRACK.nx[i]}px;top:${TRACK.y + 22}px;width:${TRACK.lab[i]}px"`, html: `<b>${esc(n)}</b><span class="fig">${esc(f(S.details[i]))}</span>${quiet(i)}` })).join("");
  const morning = it({ id: "mrn", tag: "p", cls: "s22-mrn fig", zone: "mrn", k: 0, win: ".4,.8", attrs: `style="right:${1920 - TRACK.x1}px;top:${TRACK.y - 34}px"`, text: f(S.morning) });
  // the schedule card: the clock, the task, the two dated limits of Claude Desktop, the free route
  const lim = (text, src) => `<span class="s22-limit__r"><span>${esc(f(text))}</span><em>${esc(f(src))}</em></span>`;
  const [cx, cy, cw] = SCH.card;
  const card = it({ id: "card", tag: "div", cls: "s22-card fig", zone: "card", k: 0, fx: "fly", win: ".2,.7", attrs: `style="left:${cx}px;top:${cy}px;width:${cw}px;--dy:24px"`, html: `${clock(d.vars.schedAt)}<div class="s22-card__t"><b>${esc(f(S.card[0]))}</b><span>${esc(f(S.card[1]))}</span><span class="s22-card__w">${esc(f(S.card[2]))}</span><p class="s22-limit">${lim(S.limit, S.limitSrc)}${lim(S.paid, S.paidSrc)}</p><p class="s22-free">${esc(f(S.free))}</p></div>` });
  // press 1: the morning check fills the block and writes its data status under it
  const cells = Array.from({ length: Y.tables.length }, (_, i) => `<b${st(1, "pop", `${(0.1 + i * 0.06).toFixed(2)},${(0.3 + i * 0.06).toFixed(2)}`)}></b>`).join("");
  const dl = it({ id: "dl", tag: "p", cls: "w07-dl s22-dl fig", zone: "dl", k: 1, win: ".05,.3", html: `<span class="w07-dl__c" aria-hidden="true">${cells}</span><span class="w07-dl__t"><span${st(1, "fade", ".75,1")}>${esc(Y.health.main.line)}</span></span>` });
  // press 2: the signal to the schedule; 2 (alert) is lit; the envelope rises on the stake
  const sig = it({ id: "sig", tag: "p", cls: "w07-exit s22-sig fig", zone: "sig", k: 2, fx: "fly", win: ".05,.45", attrs: 'style="--dy:20px"', html: codesOf(c).map(([key, name]) => `<b${Y.exit[key] === Y.exit.flagged ? ` class="is-on"${st(2, "none", ".45,.6")}` : ""}><i>${Y.exit[key]}</i>${esc(name)}</b>`).join("") });
  const STAKE_HI = { ...STAKE, dy: -POST - 8 };
  const stake = [
    at(it, STAKE, { id: "stk", tag: "div", k: 1, cls: "w07-post s22-post", zone: "stk", fx: "grow", ax: 0.5, ay: 1, win: "0,.35", html: "<i></i>" }),
    at(it, STAKE_HI, { id: "envg", tag: "div", k: 2, out: 3, cls: "w07-envg w07-envg--s", zone: "envg", fx: "fly", ax: 0.5, ay: 1, win: ".45,.9", outWin: "0,.12", attrs: `style="--dy:${POST}px;--s:.4"`, html: glyph("envelope", "w07-envg__g") }),
    at(it, { ...STAKE, dy: -POST - 52, dx: -66 }, { id: "envl", tag: "p", k: 2, out: 3, cls: "w07-lb fig", zone: "envl", ax: 1, ay: 0.5, win: ".7,1", outWin: "0,.15", text: f(S.env) }),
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
  // what the alert run reads: the known causes first (the alarm pipes them along), then the digest and the sources
  const att = [["file", "known-causes.md"], ["envelope", `digest-${Y.flag}.eml`], ["db", "sivec.db"], ["file", `notes/ · ${Y.notes.length}`], ["ticket", "tickets.csv"]];
  const tick = (k, a) => `<svg class="w07-tick7" viewBox="0 0 24 24" aria-hidden="true"${st(k, "pop", `${a.toFixed(2)},${Math.min(1, a + 0.2).toFixed(2)}`)}><use href="#w07-g-check"/></svg>`;
  const first = `<p class="w07-rules__0"${st(3, "fade", ".5,.62")}>${tick(3, 0.52)}<span>${esc(S.knownFirst)}</span></p>`;
  const rules = Y.onAlert.rules.map((r, i) => `<li${st(3, "fade", `${(0.58 + i * 0.045).toFixed(2)},${(0.72 + i * 0.045).toFixed(2)}`)}>${tick(3, 0.62 + i * 0.045)}<i>${i + 1}</i><span>${esc(r)}</span></li>`).join("");
  const win = it({ id: "cw", tag: "div", cls: "cw cl-ui w07-lcw s22-cw", zone: "cw", k: 3, out: 4, fx: "fly", win: "0,.35", outWin: "0,.3", attrs: `style="left:${wx}px;top:${wy}px;width:${ww}px;--dy:30px"`, html: `<div class="cw-bar fig"><span class="cw-dots"><b></b><b></b><b></b></span><span class="cw-crumb cw-crumb--now" data-prompt-file>${esc(Y.onAlert.file)}</span></div><div class="w07-lcw__b out"><p class="w07-att fig">${att.map(([g, x], i) => `<span${st(3, "pop", i ? `${(0.42 + i * 0.05).toFixed(2)},${(0.6 + i * 0.05).toFixed(2)}` : ".42,.52")}>${glyph(g)}${esc(x)}</span>`).join("")}</p>${first}<ol class="w07-rules w07-rules--n fig" data-prompt="${esc(Y.onAlert.file)}" data-prompt-part="rules">${rules}</ol></div>` });
  // press 4: the finding comes out of the window as a file; a person reads it with a coffee. The cause is the one accent.
  const R = S.report, [rx, ry, rw] = SCH.rep;
  const lines = [R[0], R[1], null, R[4], R[5]];
  const rep = it({ id: "rep", tag: "div", cls: "s22-rep fig", zone: "rep", k: 4, fx: "fly", win: ".15,.6", attrs: `style="left:${rx}px;top:${ry}px;width:${rw}px;--dx:-40px;--dy:-80px;--s:.92"`, html: `<header>${glyph("file")}<span><b>${esc(f(S.reportTitle))}</b><em>${esc(f(S.reportFile))}</em></span></header><ul>${lines.map((x, i) => (x === null ? `<li class="s22-rep__c"${st(4, "type", ".5,.8")}>${esc(f(R[2]))}<u class="w07-cause" data-cause>${esc(f(R[3]))}</u></li>` : `<li${st(4, "type", `${(0.35 + i * 0.08).toFixed(2)},${(0.6 + i * 0.08).toFixed(2)}`)}>${esc(f(x))}</li>`)).join("")}</ul>` });
  const mug = it({ id: "mug", tag: "div", cls: "s22-mugw", zone: "mug", k: 4, fx: "fly", win: ".5,.95", attrs: `style="left:${SCH.mug[0]}px;top:${SCH.mug[1]}px;--dy:26px"`, html: MUG });
  return { head: hd(it, f(S.h), " headline--a4s"), stage: `${world("s20", 4, stake)}${track}${labels}${morning}${card}${dl}${sig}${q}${qLab}${win}${fly}${rep}${mug}` };
}

/* 23 · loop: the list of known causes. known-causes.md is empty; Claude's proposal (from slide 22's finding) is confirmed by a
   person in press 1, the entry types into the file and one row goes into the change list (the bottom stratum in ink); press 2
   the next real alert drops onto the stake, the alert prompt reads the file first and checks the courier stratum first; press 3
   its finding names known cause 1 and proposes to extend it. Claude proposes, a person saves; the database stays read only. */
const DOC = { x: 112, y: 268, w: 788, ly: 434 };
const LOOP = { ok: 618, prop: 660, who: 836, memory: 864 };
export function loop(it, ctx, d, c) {
  const S = c.s.loop, Y = d.system, V = { ...d.vars, flagIso: Y.flag, atFlagIso: d.get("digest.at_first_flag_asof"), logId: d.vars.logId }, f = (x) => fill(x, V);
  // the file as it is on disk: line numbers in the gutter; the entry types in at press 1 (after the confirmation)
  const row = (n, text, attrs = "", cls = "") => `<li class="${cls}"${attrs}><i>${n}</i><span>${esc(text)}</span></li>`;
  const empty = row(3, S.empty, st(0, "none", "", 1, "0,.2"), "l23-dim");
  const entry = S.entry.map((x, i) => row(3 + i, f(x), st(1, "type", `${(0.42 + i * 0.09).toFixed(2)},${(0.6 + i * 0.09).toFixed(2)}`), i === 0 ? "l23-h2" : "")).join("");
  const lines = `${row(1, S.title, "", "l23-h1")}${row(2, "")}<div class="l23-slot">${empty}<i class="l23-hl"${st(2, "grow", ".15,.55")}></i><div class="l23-entry">${entry}</div></div>`;
  const tab = `<header class="l23-tab fig">${glyph("file")}<span>${esc(d.system.knownCauses.file)}</span><b class="l23-read"${st(2, "fly", "0,.3")} style="--dx:30px">${glyph("search")}<span>${esc(f(S.read))}</span></b></header>`;
  const doc = it({ id: "doc", tag: "div", cls: "l23-doc", zone: "doc", k: 0, fx: "fly", win: ".3,.8", attrs: `style="left:${DOC.x}px;top:${DOC.y}px;width:${DOC.w}px;--dy:30px"`, html: `${tab}<ol class="l23-lines fig">${lines}</ol>` });
  // press 2: from the entry's source line straight into the courier stratum, along it to the spine
  const bl = point(d, "loop", 2, { c: "DE", x: 0, sk: 3 }), sp = point(d, "loop", 2, { c: "DE", x: xd(d.series.cut.DE), sk: 3 });
  const path = `<svg class="l23-q" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><path${st(2, "fade", ".45,.7")} d="M${DOC.x + DOC.w + 8} ${DOC.ly}L${bl[0] - 6} ${bl[1]}L${sp[0] - 14} ${sp[1]}"/></svg>`;
  const qLab = it({ id: "qlab", tag: "p", cls: "w07-lb l23-qlab fig", zone: "qlab", k: 2, win: ".6,.85", attrs: `style="left:${DOC.x + DOC.w + 14}px;top:${DOC.ly - 44}px"`, text: f(S.check) });
  // the proposal at the end of slide 22's finding, confirmed by a person in press 1; who saves it, in plain words
  const P = S.prop;
  const prop = it({ id: "prop", tag: "div", cls: "l23-prop fig", zone: "prop", k: 0, out: 3, fx: "fly", win: ".45,.95", outWin: "0,.3", attrs: `style="top:${LOOP.prop}px;--dy:24px"`, html: `<header>${glyph("file")}<span>${esc(f(P[0]))}</span></header><p>${esc(f(P[1]))}</p><p class="l23-prop__e">${esc(f(P[2]))}</p>` });
  const ok = it({ id: "ok", tag: "p", cls: "l23-ok fig", zone: "ok", k: 1, out: 3, fx: "pop", win: "0,.3", outWin: "0,.3", attrs: `style="top:${LOOP.ok}px"`, html: `${glyph("check", "l23-ok__g")}<b>${esc(f(S.ok))}</b><span>${esc(f(S.okFig))}</span>` });
  const who = it({ id: "who", tag: "p", cls: "l23-who fig", zone: "who", k: 1, out: 3, win: ".55,.9", outWin: "0,.3", attrs: `style="top:${LOOP.who}px"`, text: f(S.who) });
  // press 1: two copies leave the proposal: one into the file (typed there), one into the change list (the bottom stratum)
  const logAnchor = { c: "DE", x: xd(d.dayOf(d.get("courier.de_heavy_valid_from"))), y: -368, dy: 14 };
  const logAt = point(d, "loop", 1, logAnchor), propAt = [520, LOOP.prop + 60], docAt = [430, DOC.y + 110];
  const fly1 = it({ id: "f1", tag: "p", cls: "l23-chip fig", zone: "f1", k: 1, out: 1, fx: "arc", win: ".25,.55", outWin: ".52,.6", attrs: `style="left:${docAt[0]}px;top:${docAt[1]}px;--dx:${propAt[0] - docAt[0]}px;--dy:${propAt[1] - docAt[1]}px;--lift:60px"`, html: `<span>${esc(f(P[2]))}</span>` });
  const fly2 = it({ id: "f2", tag: "p", cls: "l23-chip fig", zone: "f2", k: 1, out: 1, fx: "arc", win: ".25,.6", outWin: ".58,.66", attrs: `style="left:${logAt[0] - 150}px;top:${logAt[1]}px;--dx:${propAt[0] - logAt[0] + 150}px;--dy:${propAt[1] - logAt[1]}px;--lift:90px"`, html: `<span>${esc(f(S.log[1]))}</span>` });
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
  const memory = it({ id: "mem", tag: "p", cls: "l23-mem fig", zone: "mem", k: 3, win: ".55,1", attrs: `style="top:${LOOP.memory}px"`, html: `<span>${esc(f(S.memory))}</span><em>${esc(f(S.memorySrc))}</em>` });
  return { head: hd(it, f(S.h), " headline--a4s", { intro: f(S.intro) }), stage: `${world("s21", 3, labels)}${path}${qLab}${doc}${prop}${ok}${who}${fly1}${fly2}${rep2}${memory}` };
}

/* 24 · yours: the bracket of slide 7 closes. Left: the data team's badges, small and grey; you, dark, and a small Claude window;
   then three steps, each a glyph of the rail that flies into the ground on the right (the block of slide 23 lies flat as the
   ground): the database takes a source, the core drills, the stake is planted. Press 5 the kit prompt card and the room's
   line; Claude opens over the ground with the kit's prompt. Press 6 the window folds back and the cover's globe rises out of
   the ground, its root in the accent down to the courier stratum, the stake's envelope full: this morning's report is in. */
/** Slide 24: the first lines of prompts/own-morning-check.md the window shows under its file name (up to the questions). */
const YOURS_LINES = 3;
const YA = { x0: 112, col: 720, bTop: 252, db: 1000, core: 1440, stake: 1806, obj: 84, s: 0.8, sun: 654, steps: [540, 628, 716], card: 840 };
const RAIL_AT = (g) => [1600 + RAIL.indexOf(g) * 72 + 20, 68];
export function yours(it, ctx, d, c) {
  const S = c.s.yours, P = d.system.ownCheck, cam = d.plans.yours.steps[0].cam, G = YOURS.ground;
  const sy = (k, f = 0.5) => screen(cam, 0, d.strata[k].top + (d.strata[k].bot - d.strata[k].top) * f, 480)[1];
  const kOf = (id) => d.strata.findIndex((x) => x.id === id);
  if (Math.abs(screen(cam, 0, 0, 480)[1] - G) > 1) throw new Error("yours: the flat view lost its ground line");
  const prompt = kitFile(d.lang, P.file).replace(/\n$/, "");
  if (prompt.split("\n")[0] !== P.first) throw new Error(`yours: ${P.file} does not open with its first line`);
  // left: the team (grey, small), the divider, you (dark) and the small Claude window with three empty slots
  const team = S.roles.map((name, i) => `<div class="w07-bd w07-bd--s fig" style="left:${YA.x0}px;top:${YA.bTop + i * 54}px"><span class="w07-bd__t">${glyph(ROLE_GLYPHS[i], "w07-bd__g")}</span><span class="w07-bd__x"><b>${esc(name)}</b></span></div>`).join("");
  const then = it({ id: "team", tag: "div", cls: "y24-team", zone: "team", k: 0, fx: "fade", win: ".2,.7", html: `${team}<p class="y24-cap fig" style="left:${YA.x0}px">${esc(S.then)}</p>` });
  const div = it({ id: "div", tag: "i", cls: "y24-div", zone: "div", k: 1, fx: "grow", win: "0,.4" });
  const you = it({ id: "you", tag: "div", cls: "w07-bd w07-bd--you fig", zone: "you", k: 1, fx: "fly", win: ".15,.55", attrs: 'style="left:392px;top:252px;--dy:-40px"', html: `<span class="w07-bd__t is-on">${glyph("person", "w07-bd__g")}</span><span class="w07-bd__x"><b>${esc(S.you)}</b><em>${esc(S.youSub)}</em></span>` });
  const STEP_G = ["db", "skill", "stake"];
  const slots = STEP_G.map((g, i) => `<span class="y24-slot"><span class="y24-slot__g"${st(i + 2, "pop", ".75,1")}>${glyph(g)}</span></span>`).join("");
  const mini = it({ id: "mini", tag: "div", cls: "cw cl-ui y24-mini", zone: "mini", k: 1, fx: "fly", win: ".35,.8", attrs: 'style="--dy:30px"', html: `<div class="cw-bar fig"><span class="cw-dots" aria-hidden="true"><b></b><b></b><b></b></span><span class="cw-crumb cw-crumb--now">${esc(c.ui.brand ?? "Claude")}</span></div><div class="y24-mini__b"><p class="y24-mini__p fig">${glyph("file")}<span>${esc(S.project)}</span></p><p class="y24-slots" aria-hidden="true">${slots}</p></div>` });
  const now = it({ id: "now", tag: "p", cls: "y24-cap fig", zone: "now", k: 1, win: ".5,.9", attrs: 'style="left:392px"', text: S.now });
  // the three steps (names counted, lines fig), one per press
  const steps = S.steps.map((name, i) => it({ id: `st${i}`, tag: "div", cls: "y24-st", zone: `st${i}`, k: i + 2, fx: "fly", win: "0,.45", attrs: `style="left:${YA.x0}px;top:${YA.steps[i]}px;--dy:24px"`, html: `<span class="y24-st__t">${glyph(STEP_G[i])}</span><span class="y24-st__x"><b><span class="fig">${i + 1}</span> ${esc(name)}</b><em class="fig">${esc(S.stepLines[i])}</em></span>` })).join("");
  // press 5: the kit prompt card; the room's line; Claude over the ground with the kit's prompt (byte for byte)
  const pc = it({ id: "pc", tag: "div", cls: "y24-pc fig", zone: "pc", k: 5, fx: "fly", win: "0,.4", attrs: `style="left:${YA.x0}px;top:${YA.card}px;width:${YA.col}px;--dy:30px"`, html: `<p class="y24-pc__f">${glyph("file")}<span>${esc(S.prompt)}</span></p><p class="y24-pc__b">${esc(S.promptCap)}</p><p class="y24-pc__l">${glyph("lock")}<span>${esc(S.lock)}</span></p>` });
  const room = it({ id: "room", tag: "p", cls: "y24-room", zone: "room", k: 5, out: 6, win: ".1,.45", attrs: 'style="left:928px;top:198px"', text: S.room });
  const W = { x: 928, y: 266, w: 928, h: 452 }, fx = YA.x0 + YA.col / 2 - (W.x + W.w / 2), fy = YA.card + 60 - (W.y + W.h / 2);
  // the deck's Claude window (the live slides' chrome) for the room's own project; the thread holds the kit prompt, faded out
  const own = { ...c, ui: { ...c.ui, crumbs: S.project, reply: S.composer } };
  const bubble = promptBubble(c, "own", { file: P.file, text: prompt.split("\n").slice(0, YOURS_LINES).join("\n") }, { part: "prefix", cls: "y24-bubble" });
  const win = claudeWindow(it, own, { id: "win", zone: "win", k: 5, cls: "y24-win", fx: "fly", label: null, thread: bubble, win: ".2,.75", attrs: `data-out="6" data-out-win="0,.45" style="left:${W.x}px;top:${W.y}px;width:${W.w}px;height:${W.h}px;--dx:${Math.round(fx)}px;--dy:${Math.round(fy)}px;--s:.28"` });
  // right: the objects of the three steps fly out of the rail into the ground
  // each box is the glyph's drawn extent (viewBox in glyph units) at the scale of an 84 px glyph, standing on the ground line
  const o = YA.obj, sc = o / 24, shop = sy(kOf("shop")), bottom = YOURS.bottom;
  const OB = [
    { g: "db", x: YA.db, k: 2, vb: [4, 2, 16, 20] },
    { g: "core", x: YA.core, k: 3, vb: [7.5, 0.75, 9, 19.5] },
    { g: "stake", x: YA.stake, k: 4, vb: [4, 2.75, 16, 20] },
  ].map((b) => ({ ...b, w: b.vb[2] * sc, h: b.vb[3] * sc, y: G - 1 - b.vb[3] * sc }));
  // the cover's globe in this slide's units (scaled by YA.s about x 1400, its foot on the ground line) and its disc
  const gx = (x) => Math.round(1400 + YA.s * (x - 1400)), gy = (y) => Math.round(G + YA.s * (y - 820));
  const disc = { x: gx(GLOBE_CX), y: gy(GLOBE_CY), r: GLOBE_R * YA.s };
  const corners = (x, y, w, h) => [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => Math.hypot(px - disc.x, py - disc.y));
  const onFace = (x, y, w, h) => corners(x, y, w, h).every((r) => r < disc.r - 2);
  const onEdge = (x, y, w, h) => { const r = corners(x, y, w, h); return Math.min(...r) < disc.r && Math.max(...r) > disc.r; };
  for (const b of OB) b.face = onFace(b.x - b.w / 2, b.y, b.w, b.h);
  const objs = OB.map((b, i) => {
    const [rx, ry] = RAIL_AT(b.g), cy = b.y + b.h / 2;
    return it({ id: `o${i}`, tag: "div", cls: `y24-obj${b.face ? " y24-obj--face" : ""}`, zone: `o${i}`, k: b.k, fx: "arc", win: "0,.55", attrs: `style="left:${(b.x - b.w / 2).toFixed(1)}px;top:${b.y.toFixed(1)}px;width:${b.w.toFixed(1)}px;height:${b.h.toFixed(1)}px;--dx:${Math.round(rx - b.x)}px;--dy:${Math.round(ry - cy)}px;--s:${(40 / o).toFixed(2)};--lift:120px"`, html: `<svg class="y24-obj__g" viewBox="${b.vb.join(" ")}" aria-hidden="true" focusable="false"><use href="#w07-g-${b.g}" x="0" y="0" width="24" height="24"/></svg>` });
  }).join("");
  const tags = OB.map((b, i) => it({ id: `tg${i}`, tag: "p", cls: "y24-tag fig", zone: `tg${i}`, k: b.k, fx: "pop", win: ".55,.8", attrs: `style="left:${b.x - o / 2 - 40}px;top:${G - 46}px"`, text: String(i + 1) })).join("");
  const ticks = d.strata.slice(1).map((x) => sy(d.strata.indexOf(x), 0)).filter((y) => y < bottom - 4).map((y) => `M${YA.core - 8} ${y}h16`).join("");
  const halo = '<defs><filter id="y24-halo" x="-25%" y="-25%" width="150%" height="125%"><feMorphology in="SourceAlpha" operator="dilate" radius="3" result="d"/><feFlood style="flood-color:var(--w07-top)"/><feComposite in2="d" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
  const ground = `<svg class="y24-g" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false">${halo}<path class="y24-pipe" pathLength="1"${st(2, "draw", ".55,.8")} d="M${YA.db} ${G}V${shop}"/><path class="y24-hole" pathLength="1"${st(3, "draw", ".55,.9")} d="M${YA.core} ${G}V${bottom - 3}"/><path class="y24-hole__t"${st(3, "fade", ".8,1")} d="${ticks}"/><path class="y24-pipe" pathLength="1"${st(4, "draw", ".5,.75")} d="M${YA.stake} ${G - 2}V${G + 16}"/></svg>`;
  // press 6: the cover's globe rises out of the ground (a clone of the cover's, w07-system.js), its root in the accent
  const g = globe(d.strata), de = /w07-root-line" pathLength="1" d="M(\d+) (\d+)V(\d+)"/.exec(g.svg);
  if (!de) throw new Error("yours: the cover globe lost its root line");
  const rx = gx(+de[1]), ry = gy(+de[2]), rootEnd = Math.round(sy(kOf("courier")));
  // the sky ends at the ground line. The three objects stand in front of the globe with a halo in its face colour (the
  // y24-halo filter in the ground's svg); one that stands wholly on the globe's face is knocked out of the sky, tight to its
  // drawn box and above the ground, and backed in the face colour (y24-obj--face), so no map line runs through it and no plate
  // shows. The tags are boxes of the face colour; a tag on the globe's outline is knocked out the same way, so the outline stops
  // at the box instead of running under it.
  const tagBox = (b) => [b.x - o / 2 - 40, G - 46, 28, 28];
  const tight = ([x, y, w, h], m) => `M${(x - m).toFixed(1)} ${(y - m).toFixed(1)}H${(x + w + m).toFixed(1)}V${Math.min(y + h + m, G - 4).toFixed(1)}H${(x - m).toFixed(1)}Z`;
  const holes = OB.map(tagBox).filter((q) => onEdge(...q)).map((q) => tight(q, 3)).concat(OB.filter((b) => b.face).map((b) => tight([b.x - b.w / 2, b.y, b.w, b.h], 0))).join("");
  const sky = `clip-path:path(evenodd,'M${YOURS.split + 2} 110H1920V${G}H${YOURS.split + 2}Z${holes}')`;
  const sun = `<div class="y24-sky" aria-hidden="true" style="${sky}"><div class="y24-sun"${st(6, "none", ".05,.75")} style="--rise:${YA.sun}px"><div class="y24-sun__in" data-w07-globe style="--gt:translate(${Math.round(1400 * (1 - YA.s))}px,${Math.round(G - 820 * YA.s)}px) scale(${YA.s})"></div></div></div>`;
  const root = `<svg class="y24-root" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><path class="w07-cause-line" pathLength="1"${st(6, "draw", ".6,.92")} d="M${rx} ${ry}V${rootEnd - 8}"/><circle class="w07-cause-dot"${st(6, "pop", ".88,1")} style="--origin:${rx}px ${rootEnd}px" cx="${rx}" cy="${rootEnd}" r="7"/></svg>`;
  const sk = [gx(g.skopje[0]), gy(g.skopje[1])];
  const city = it({ id: "city", tag: "p", cls: "y24-city fig", zone: "city", k: 6, win: ".85,1", attrs: `style="left:${sk[0] + 14}px;top:${sk[1] - 13}px"`, text: d.vars.city });
  // the full mailbox: its head in ink with the envelope's flap knocked out in the face colour (w07-system.css)
  const mail = it({ id: "mail", tag: "i", cls: "y24-mail", zone: "mail", k: 6, fx: "pop", win: ".8,1", attrs: `style="left:${(OB[2].x - OB[2].w / 2 + (5 - OB[2].vb[0]) * sc).toFixed(1)}px;top:${(OB[2].y + (3.5 - OB[2].vb[1]) * sc).toFixed(1)}px;width:${(14 * sc).toFixed(1)}px;height:${(8.5 * sc).toFixed(1)}px"` });
  const split = it({ id: "split", tag: "i", cls: "y24-split", zone: "split", k: 0, fx: "grow", win: ".1,.6", attrs: `style="left:${YOURS.split - 1}px"` });
  return { head: hd(it, S.h, " headline--a4y"), stage: `${world("s22", 6)}${split}${sun}${ground}${root}${objs}${mail}${tags}${city}${then}${div}${you}${mini}${now}${steps}${pc}${room}${win}` };
}
