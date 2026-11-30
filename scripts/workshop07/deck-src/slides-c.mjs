/**
 * Slides 20 to 24, act 4 "Das System": the digest, the data health, the three ways to Claude, one morning end to end and the
 * room's own source plan (paper/strata-plan.md). The camera pulls back from the block and shows the daily system around it; slide 24 lands in the
 * cover's band and the cover's globe returns over it (w07-system.js). Every slide body is a function of (it, ctx, d, c, takes)
 * and returns { head, stage }. Every number and every quoted line comes from the kit (d.system, data.mjs).
 */
import { esc, fill } from "./motion.mjs";
import { at, glyph, head, world } from "./parts.mjs";
import { globe } from "./globe.mjs";
import { HEALTH_PULL } from "./views.mjs";

const T = (d) => (s) => fill(s, d.vars);
const X1 = 83 * 15;
/** Act 4 headlines stand on one line (the live size), so the cards under them start at the same height on every slide. */
const hd = (it, text, cls = "", o = {}) => head(it, text, { ...o, cls: `headline--live${cls}` });
/** A stagger window for item i inside a press. */
const stag = (i, a, step, len) => `${(a + i * step).toFixed(2)},${Math.min(1, a + i * step + len).toFixed(2)}`;
const isoPlus = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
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
  const strip = at(it, { ...STAKE, dy: -244, dx: -64 }, { id: "strip", tag: "div", k: 1, cls: "w07-strip", zone: "strip", fx: "fade", ax: 1, ay: 1, win: "0,.15", html: `<svg viewBox="0 0 360 64" aria-hidden="true">${ticks}<path class="w07-strip__base" d="M0 56H360"/></svg>${pen}<b class="w07-disp w07-strip__disp" style="left:${(10 + xAt(flag)).toFixed(0)}px">${esc(d.vars.flagDay)}</b><p class="fig"><span>${esc(d.dayLabel(firstIso))}</span></p><p class="w07-strip__leg fig">${esc(fill(S.legend, { ...d.vars, tickFrom: d.dayLabel(firstIso) }))}</p>` });
  const env = at(it, { ...STAKE, dy: -244 }, { id: "envg", tag: "div", k: 2, cls: "w07-envg", zone: "envg", fx: "fly", ax: 0.5, ay: 1, win: "0,.45", attrs: 'style="--dy:236px"', html: glyph("envelope", "w07-envg__g") });
  const card = it({ id: "env", tag: "div", cls: "w07-env out", zone: "env", k: 2, fx: "fly", win: ".45,1", attrs: 'style="--dx:1270px;--dy:100px;--s:.06"', html: `${cardHead(S, d)}${rowHtml(plainRow(d, c))}${dataLine(d, { texts: [{ key: "main", k: 0 }] })}` });
  const box0 = it({ id: "box", tag: "p", cls: "w07-box w07-box--s18", zone: "box", k: 3, html: `<b class="fig">${esc(d.sheet.box0)}</b>${esc(S.box0)}` });
  const cause = it({ id: "cause", tag: "p", cls: "w07-box w07-box--cause", zone: "cause", k: 4, fx: "fly", win: ".3,1", attrs: 'style="--dy:30px"', html: `<b class="fig">${esc(S.cause)}</b><strong>${esc(c.strata.courier)}</strong><code class="fig">${esc(d.vars.causeSource)}</code>` });
  return { head: hd(it, t(S.h), "", { kick: S.kicker }), stage: `${world("s18", 4, post + strip + env)}${card}${box0}${cause}` };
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

/* 22 · connect: the database fills the left half with its tables and the text sources under it; three pipes, one per press,
   leave its right end for three dated stations that fill the right half: files (in a Claude chat), a connection (read only,
   the lock beside its pipe), a schedule (the kit's alarm script, quoted). Each station's key lines read from the back row;
   only the source lines stay small. */
const STN = { x: 1040, w: 816, tops: [176, 468, 718], hs: [278, 234, 286], knee: 880 };
export function connect(it, ctx, d, c) {
  const S = c.s.connect, Y = d.system, t = T(d), P = d.plans.connect;
  const vars = { ...d.vars, meetings: Y.notes.length };
  const files = ["orders.csv", "courier_services.csv", "tickets.csv"];
  for (const file of files) if (!d.dataFiles.includes(file)) throw new Error(`connect: the kit lost data/${file}`);
  // each pipe lands on its station's title row; it bends once between the block and the knee, then runs level into the card
  const ends = STN.tops.map((y) => y + 46);
  const pipe = (i) => {
    const [px, py] = P.ports[i], sy = ends[i], mx = Math.round((px + STN.knee) / 2);
    if (px + 24 > STN.knee) throw new Error("connect: the block's right end runs into the pipes' knee");
    return `<path class="w07-pipe" pathLength="1"${step(i + 1, "draw", "0,.55")} d="M${px + 8} ${py}C${mx} ${py} ${mx} ${sy} ${STN.knee} ${sy}H${STN.x - 10}"/><circle class="w07-pipe__end" cx="${STN.x - 10}" cy="${sy}" r="6"${step(i + 1, "fade", ".5,.65")}/>`;
  };
  const pipes = `<svg class="w07-pipes" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false">${[0, 1, 2].map(pipe).join("")}</svg>`;
  // the key line (what the way does, a dated fact) reads from the back row; its source stays small
  const chip = (i) => `<p class="w07-chip fig"><span>${esc(S.chips[i])}</span><span>${esc(t(S.read))} · ${esc(S.srcs[i])}</span></p>`;
  const bodies = [
    `<div class="w07-stn__cw"><p class="w07-stn__bar fig"><span class="w07-stn__dots"><b></b><b></b><b></b></span><span>data/</span></p><p class="w07-files fig">${files.map((x) => `<span>${glyph("file")}${esc(x)}</span>`).join("")}</p></div>`,
    `<p class="w07-stn__row fig">${glyph("db")}<span>sivec.db</span></p>`,
    `<ol class="w07-stn__run fig">${S.run.map((x, i) => `<li><b>${i + 1}</b>${esc(x)}</li>`).join("")}</ol>`,
  ];
  const stations = STN.tops.map((y, i) => it({ id: `st${i}`, tag: "div", cls: "w07-stn", zone: `st${i}`, k: i + 1, fx: "fly", win: ".35,1", attrs: `style="top:${y}px;height:${STN.hs[i]}px;--dx:40px"`, html: `<h3><b class="fig">${i + 1}</b>${esc(Y.connect[i])}</h3>${bodies[i]}${chip(i)}` })).join("");
  // the lock stands on paper over pipe 2's level run, clear of the line (a read-only user is what keeps the pipe safe)
  const lock = it({ id: "lock", tag: "p", cls: "w07-lock fig", zone: "lock", k: 2, fx: "pop", win: ".45,.8", attrs: `style="left:${STN.knee - 6}px;top:${ends[1] - 64}px;width:${STN.x - STN.knee - 8}px"`, html: `${glyph("lock", "w07-lock__g")}<span>${esc(S.ro)}</span>` });
  // the database label stands over the block, the text sources lie under it as files: both ride on the block (world anchors)
  const db = at(it, { c: "NL", x: 0, hy: 1.25, zf: "back" }, { id: "db", tag: "p", cls: "w07-dbl fig", zone: "db", k: 0, fx: "fade", ax: 0, ay: 1, win: ".55,1", html: `${glyph("db", "w07-dbl__g")}<b>sivec.db</b><span>${esc(t(S.db))}</span>` });
  const text = at(it, { c: "DE", x: 0, y: -368, dy: 66 }, { id: "txt", tag: "div", cls: "w07-tsrc", zone: "txt", k: 0, fx: "fade", ax: 0, ay: 0, win: ".65,1", html: `<p class="w07-tsrc__h">${esc(Y.connect[3])}</p><p class="fig">${glyph("file")}<span>notes/</span><em>${esc(fill(S.notes, vars))}</em></p><p class="fig">${glyph("ticket")}<span>data/tickets.csv</span></p>` });
  return { head: hd(it, S.h), stage: `${world("s20", 3, db + text)}${pipes}${lock}${stations}` };
}

/* 23 · loop: one morning end to end. Five stations; load (the strata fill), check and flag (the envelope, the card); search
   (Claude reads the digest, the tables, the notes and the tickets, data health first, then five steps; the roots run down to
   the join); learn (a person confirms, one change-log row, and the next morning the cause is already in the log) */
export function loop(it, ctx, d, c) {
  const S = c.s.loop, D = c.s.digest, Y = d.system, t = T(d);
  const K = [[1, 0], [1, 0.3], [1, 0.62], [2, 0.08], [3, 0.1]];
  const check = (k, a) => `<svg class="w07-tick7" viewBox="0 0 24 24" aria-hidden="true"${step(k, "pop", `${a.toFixed(2)},${Math.min(1, a + 0.3).toFixed(2)}`)}><use href="#w07-g-check"/></svg>`;
  const track = it({ id: "trk", tag: "ol", cls: "w07-track fig", zone: "trk", k: 0, fx: "fade", win: ".45,1", html: S.stations.map((name, i) => `<li><span>${esc(name)}</span>${i === 3 ? `<em>${esc(S.searchFig)}</em>` : ""}${check(...K[i])}</li>`).join("") });
  const card = it({ id: "card", tag: "div", cls: "w07-env w07-env--loop out", zone: "card", k: 1, fx: "fly", win: ".6,1", attrs: 'style="--dy:30px"', html: `${cardHead(D, d)}${rowHtml(plainRow(d, c))}${dataLine(d, { texts: [{ key: "main", k: 0 }] })}` });
  const att = [["envelope", `outbox/digest-${Y.flag}.eml`], ["db", "sivec.db"], ["file", `notes/ · ${Y.notes.length}`], ["ticket", "tickets.csv"]];
  const rules = Y.onAlert.rules.map((r, i) => `<li${step(2, "fade", stag(i, 0.35, 0.09, 0.15))}>${check(2, 0.45 + i * 0.09)}<span>${esc(r)}</span></li>`).join("");
  const cw = it({ id: "cw", tag: "div", cls: "cw cl-ui w07-lcw", zone: "cw", k: 2, fx: "fly", win: "0,.4", attrs: 'style="--dy:30px"', html: `<div class="cw-bar fig"><span class="cw-dots"><b></b><b></b><b></b></span><span class="cw-crumb cw-crumb--now">${esc(Y.onAlert.file)}</span></div><div class="w07-lcw__b out"><p class="w07-att fig">${att.map(([g, s], i) => `<span${step(2, "pop", stag(i, 0.15, 0.06, 0.2))}>${glyph(g)}${esc(s)}</span>`).join("")}</p><ol class="w07-rules fig">${rules}</ol></div>` });
  const de = d.courier.de;
  // the new change-log row in plain words (date, area, country, what), its table and id small after it
  const logId = `CH-${String(d.changeLog.length + 1).padStart(2, "0")}`;
  const logRow = t(S.entry).split(" · ");
  const learn = it({ id: "log", tag: "div", cls: "w07-log", zone: "log", k: 3, fx: "fly", win: "0,.45", attrs: 'style="--dy:24px"', html: `<p class="w07-log__ok fig">${glyph("check", "w07-log__g")}<b>${esc(S.ok)}</b></p><p class="w07-log__row fig">${logRow.map((x, i) => `<span${step(3, "type", stag(i, 0.4, 0.08, 0.25))}>${esc(x)}${i < logRow.length - 1 ? " ·" : ""}</span>`).join("")}<em>change_log ${esc(logId)}</em></p>` });
  const labels = [
    at(it, STAKE, { id: "stk", tag: "div", k: 0, cls: "w07-post", zone: "stk", fx: "grow", ax: 0.5, ay: 1, win: ".5,1", html: "<i></i>" }),
    at(it, { ...STAKE, dy: -244 }, { id: "envg", tag: "div", k: 1, cls: "w07-envg w07-envg--s", zone: "envg", fx: "fly", ax: 0.5, ay: 1, win: ".45,.8", attrs: 'style="--dy:236px"', html: glyph("envelope", "w07-envg__g") }),
    at(it, { ...STAKE, dy: -290, dx: -62 }, { id: "next", tag: "p", k: 3, cls: "w07-lb w07-lb--next fig", zone: "next", ax: 1, ay: 0.5, win: ".65,1", text: fill(S.next, { nextDay: d.dayLabel(isoPlus(Y.flag, 1)) }) }),
  ].join("");
  return { head: hd(it, t(S.h), "", { intro: S.intro }), stage: `${world("s21", 3, labels)}${track}${card}${cw}${learn}` };
}

/* 24 · yours: the strata empty for the room; the Sivec row of the kit's source plan fills the courier stratum; the meetings
   line lands on top of the strata; the camera pulls back into the cover's band and the globe returns over it. The sheet owns
   the left column at every press: tall while it is filled in, then its blank rows fold so the closing line can rise under it.
   The slide shows four of the kit's five columns (the owner column stays on the printed sheet); a path never breaks. */
const YS = { cols: [138, 272, 138, 160], h0: 776, h1: 570, globe: 0.88, blanks: 5 };
export function yours(it, ctx, d, c) {
  const S = c.s.yours, P = d.system.plan;
  const isRole = (h) => /\b(rolle|role)\b/i.test(h);
  if (P.head.filter(isRole).length !== 1 || P.head.length !== YS.cols.length + 1) throw new Error("yours: the kit's plan no longer has five columns with one role column");
  const cols = P.head.map((_, i) => i).filter((i) => !isRole(P.head[i]));
  const code = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
  const row = (cells, cls = "") => `<div class="w07-plan__r${cls}" role="row">${cells.join("")}</div>`;
  const head = row(cols.map((i) => `<span role="columnheader">${esc(P.head[i])}</span>`), " w07-plan__h");
  const ex = row(cols.map((i, n) => `<span role="cell"><span${step(1, "type", stag(n, 0.05, 0.14, 0.4))}>${code(P.example[i])}</span></span>`), " w07-plan__ex");
  // the drawn card keeps a few of the kit's empty rows, so the closing line under it has room
  const nb = Math.min(P.blanks, YS.blanks), blanks = row(cols.map(() => '<span role="cell"></span>'), " w07-plan__b").repeat(nb);
  const grid = `<div class="w07-plan__g" role="table" style="grid-template-columns:${YS.cols.map((w) => `${w}px`).join(" ")};grid-template-rows:auto auto repeat(${nb},minmax(0,1fr))">${head}${ex}${blanks}</div>`;
  const inner = `<div class="w07-plan__in"${step(3, "none", ".02,.5")} data-keep style="--h0:${YS.h0}px;--dh:${YS.h0 - YS.h1}px"><header><b>${esc(P.title)}</b></header><p class="w07-plan__leg">${esc(S.legend)}</p>${grid}<p class="w07-plan__m"><span${step(2, "type", "0,.8")}>${code(P.meetings)}</span></p></div>`;
  const sheet = it({ id: "sheet", tag: "div", cls: "w07-plan fig", zone: "sheet", k: 0, fx: "fly", win: ".35,1", attrs: 'style="--dy:40px"', html: inner });
  // the globe flies back in from the DE node and settles a little smaller about its root's end in the ground, so the chapter
  // rail above it and the page counter under the band both sit on paper
  const g = globe(d.strata), de = /w07-root-line" pathLength="1" d="M(\d+) (\d+)V(\d+)"/.exec(g.svg);
  if (!de) throw new Error("yours: the cover globe lost its root line");
  const glb = it({ id: "glb", tag: "div", cls: "w07-yglobe", zone: "glb", k: 3, fx: "fly", win: ".25,1", attrs: `style="--s:1.7;transform-origin:${de[1]}px ${de[2]}px" aria-hidden="true"`, html: `<div class="w07-yglobe__in" data-w07-globe style="--gs:${YS.globe};--go:${de[1]}px ${de[3]}px"></div>` });
  const mon = it({ id: "mon", tag: "p", cls: "w07-monday", zone: "mon", k: 3, fx: "fly", win: ".5,1", attrs: 'style="--dy:28px"', text: P.monday });
  const labels = [
    at(it, { c: "NL", x: X1, sk: 3, zf: "back", dx: 16 }, { id: "cur", tag: "p", k: 1, out: 3, cls: "w07-lb fig", zone: "cur", ax: 0, ay: 0.5, win: ".5,1", text: P.example[0].replace(/^Sivec: /, "") }),
    at(it, { c: "NL", ridge: 60, band: "t", zf: "back", dy: -40 }, { id: "nts", tag: "p", k: 2, out: 3, cls: "w07-ntile fig", zone: "nts", fx: "pop", ax: 0.5, ay: 1, win: ".5,.9", html: `${glyph("file", "w07-ntile__g")}<span>notes/</span>` }),
  ].join("");
  return { head: hd(it, S.h, " headline--a4w"), stage: `${world("s22", 3, labels)}${glb}${sheet}${mon}` };
}
