/**
 * Slides 10 to 18 and the appendix: the five live steps (the Claude window on the left replays the recorded take or shows
 * the prompt only, the world on the right shows what each fact means), the limits, the measurement, the digest.
 */
import { esc, fill } from "./motion.mjs";
import { num } from "./data.mjs";
import { answerRows, at, claudeWindow, glyph, kitLine, promptBubble, slip, world } from "./parts.mjs";
import { sealLabel } from "./slides-a.mjs";
import { STEP1_BIG } from "./views.mjs";
import { STEP4_DISP, TICKS, ladder, rootSlots } from "./views.mjs";

const T = (d) => (s) => fill(s, d.vars);
const SD = 46, X1 = 83 * 15;
const xd = (day) => day * 15 + 7.5;
/** The calendar date of a day index of the case (day 0 is the first day of the data). */
const isoOf = (d, day) => new Date(Date.parse(`${d.get("data.first_day")}T00:00:00Z`) + day * 864e5).toISOString().slice(0, 10);
const hd = (it, text, o = {}) => it({ id: "h", tag: "h2", cls: `headline headline--live${o.cls ? ` ${o.cls}` : ""}`, zone: "h", k: 0, fx: "fade", text });

/**
 * The room's sheet on the six live slides: the Ursachenbogen of slide 9 again (same paper, same place on all six), its
 * fields in the kit's order (paper/rca-sheet.md: box 0, strips S1 to S4, box 2). A field fills in pen at the press its kit
 * line appears; the field of this step carries an ink tab; the kit line itself sits on the sheet's head. Step 3 draws the
 * five suspects as five empty boxes, step 4 ticks the one that holds. With a recorded take the sheet folds to a strip.
 */
const SHEET = {
  paper: { now: "f0", filled: [], at: { f0: 2 } },
  setup: { now: null, filled: ["f0"] },
  step1: { now: "s1", filled: ["f0"], at: { s1: 2 } },
  step2: { now: "s2", filled: ["f0", "s1"], at: { s2: 2 } },
  step3: { now: "s3", filled: ["f0", "s1", "s2"], at: { s3: 2 } },
  step4: { now: "s3", next: { s4: 3 }, filled: ["f0", "s1", "s2", "s3box"], at: { tick: 2, s4: 3 } },
  step5: { now: "f2", filled: ["f0", "s1", "s2", "s3box", "tick", "s4"], at: { f2: 2 } },
};
export function roomSheet(d, c, id, kit, strip, enter = { k: 0, fx: "none", attrs: "" }) {
  const cfg = SHEET[id], t = T(d), S4 = c.s.step4, roots = d.plans.step3?.roots ?? [];
  const value = { f0: t(c.s.paper.pen0), s1: d.vars.firstLow, s2: d.vars.deploy, s4: t(S4.seg.deHeavy), f2: d.vars.atFrom };
  const label = { f0: d.sheet.box0, s1: "S1", s2: "S2", s3: "S3", s4: "S4", f2: d.sheet.box2 };
  const when = (key) => (cfg.filled.includes(key) ? 0 : cfg.at?.[key]);
  const pen = (key) => {
    const k = when(key);
    return k === undefined ? '<i class="w07-ps__pen"></i>' : `<i class="w07-ps__pen"><span data-step="${k}" data-fx="${k ? "type" : "none"}"${k ? ' data-win=".35,1"' : ""}>${esc(value[key])}</span></i>`;
  };
  // the five suspects, top to bottom as on slide 13; the tick lands on the one that holds
  const order = ["deploy", "meta", "delivery", "goods_demand", "payment"];
  const boxK = when("s3box") ?? when("s3"), tickK = when("tick");
  const boxes = `<i class="w07-ps__boxes">${order.map((rid, i) => {
    const r = roots.find((x) => x.id === rid), held = d.get("test.supported") === rid;
    const tick = held && tickK !== undefined ? `<svg class="w07-ps__tick" viewBox="0 0 24 24" aria-hidden="true" data-step="${tickK}" data-fx="${tickK ? "pop" : "none"}"${tickK ? ' data-win=".5,1"' : ""}><use href="#w07-g-check"/></svg>` : "";
    return boxK === undefined ? "" : `<b data-step="${boxK}" data-fx="${boxK ? "pop" : "none"}"${boxK ? ` data-win="${(0.4 + i * 0.08).toFixed(2)},${(0.7 + i * 0.08).toFixed(2)}"` : ""}>${glyph(d.strata[r ? r.k : 0].glyphs[0], "w07-ps__g")}${tick}</b>`;
  }).join("")}</i>`;
  // the ink tab of the field this step fills (step 4 hands it from S3 to S4 at the press S4 is checked)
  const handOver = cfg.next ? Object.values(cfg.next)[0] : undefined;
  const mark = (key) => {
    const from = cfg.now === key ? 0 : cfg.next?.[key];
    if (from === undefined) return "";
    const out = cfg.now === key ? handOver : undefined;
    return `<i class="w07-ps__now" data-step="${from}" data-fx="${from ? "fade" : "none"}"${out !== undefined ? ` data-out="${out}" data-out-win="0,.25"` : ""}></i>`;
  };
  const cell = (key, body) => `<span class="w07-ps__c w07-ps__c--${key}">${mark(key)}<em>${esc(label[key])}</em>${body}</span>`;
  const cells = [cell("f0", pen("f0")), cell("s1", pen("s1")), cell("s2", pen("s2")), cell("s3", boxes), cell("s4", pen("s4")), cell("f2", pen("f2"))].join("");
  return `<div class="w07-psheet fig${strip ? " w07-psheet--strip" : ""}" data-step="${enter.k}" data-fx="${enter.fx}"${enter.attrs}><header><b>${esc(d.sheet.title)}</b>${kit ?? ""}</header><div class="w07-ps__grid">${cells}</div></div>`;
}

/** The live layout: window left (prompt from press 1, alone and in full until a take is recorded), world panel right. */
function live(it, d, c, takes, { sid, steps, prompt, labels, kit, extra = "" }) {
  const take = takes[prompt];
  const thread = it({ id: "pr", tag: "div", cls: `w07-thread-in${take.text ? "" : " w07-thread-in--solo"}`, zone: "pr", k: 1, html: promptBubble(c, prompt, d.prompts[prompt]) }) + answerRows(it, take, { k: 2 });
  return `${claudeWindow(it, c, { thread, label: take.label, cls: `${take.text ? "w07-cw--take" : "w07-cw--solo"}` })}
${world(sid, steps, labels, { live: true })}
<i class="w07-rule-v" aria-hidden="true"></i>
${roomSheet(d, c, prompt, kit, Boolean(take.text))}
${extra}`;
}
/** A stagger window for item i of n inside [a, b] of a press. */
const stag = (i, a, step, len) => `${(a + i * step).toFixed(2)},${Math.min(1, a + i * step + len).toFixed(2)}`;

/* 10 · load the database: each stratum sweeps in from the left, its count arrives at the right end, the ruler of days */
export function setup(it, ctx, d, c, takes) {
  const S = c.s.setup, t = T(d), rungs = ladder(300, 70);
  const col = d.strata.map((s, k) => at(it, { scr: [1712, rungs[k]] }, { id: `s${k}`, tag: "p", k: 2, cls: "w07-count", zone: `s${k}`, ax: 0, ay: 0.5, win: stag(k, 0.24, 0.09, 0.16), html: `${glyph(s.glyphs[0])}<b class="fig" data-step="2" data-fx="none" data-count="0,${s.rows},0" data-win="${stag(k, 0.24, 0.09, 0.2)}">${num(s.rows, d.lang)}</b>` })).join("");
  const total = d.strata.reduce((sum, s) => sum + s.rows, 0);
  const ends = [
    at(it, { c: "DE", x: X1, y: -368, dy: 44 }, { id: "d1", k: 3, cls: "w07-dlab w07-dlab--lg fig", zone: "d1", ax: 1, ay: 0, win: ".7,1", text: d.vars.lastDay }),
    at(it, { scr: [1856, 912] }, { id: "tot", tag: "p", k: 2, cls: "w07-total", zone: "tot", ax: 1, ay: 0, win: ".8,1", html: `<b class="w07-disp" data-count="0,${total},0" data-step="2" data-fx="none" data-win=".8,1">${num(total, d.lang)}</b>` }),
  ].join("");
  return { head: hd(it, t(S.h)), stage: live(it, d, c, takes, { sid: "s10", steps: 3, prompt: "setup", labels: col + ends + sealLabel(it, c, 0, undefined, { front: true }), kit: kitLine(it, c, { k: 2, label: S.kit, line: d.vars.lineOrders }) }) };
}

/* 11 · step 1, frame: four brackets and the drop with its number in the wedge; the is and is not slices; the slip */
export function step1(it, ctx, d, c, takes) {
  const S = c.s.step1, t = T(d);
  const tickRow = (cty, items, from, glyphId) => at(it, TICKS[cty], { id: `t${cty}`, tag: "div", k: 3, cls: "w07-ticks", zone: `t${cty}`, ax: 0, ay: 1, html: items.map((txt, i) => `<span class="w07-tick" data-step="3" data-fx="fly" style="--dy:-40px" data-win="${(from + i * 0.08).toFixed(2)},${(from + 0.4 + i * 0.08).toFixed(2)}">${i === 2 || cty === "NL" ? glyph(glyphId, "w07-tgl") : ""}${esc(txt)}</span>`).join("") });
  const labels = [
    tickRow("DE", S.deTicks, 0.35, "down"),
    tickRow("NL", S.nlTicks, 0.5, "dash"),
    at(it, { c: "DE", ridge: 1, band: "t", dy: -10 }, { id: "is", k: 3, cls: "w07-cty", zone: "is", ax: 0, ay: 1, win: ".3,.8", text: S.is }),
    at(it, { c: "NL", ridge: 1, band: "t", dy: -10 }, { id: "isnot", k: 3, cls: "w07-cty", zone: "isnot", ax: 0, ay: 1, win: ".4,.9", text: S.isnot }),
    // the drop sits on paper under the block, its leader up into the wedge it measures
    at(it, { scr: STEP1_BIG }, { id: "big", tag: "p", k: 2, cls: "w07-big w07-big--wedge", zone: "big", ax: 1, ay: 1, win: ".4,1", html: `<b data-count="0,${Math.round(d.get("problem.de_drop_pct"))},0" data-step="2" data-fx="none">${d.vars.drop}</b> %` }),
  ].join("");
  const extra = slip(it, d, c, { k: 4, cls: "w07-slip--s11", attrs: 'style="--dy:60px"' });
  return { head: hd(it, t(S.h)), stage: live(it, d, c, takes, { sid: "s11", steps: 4, prompt: "step1", labels, extra, kit: kitLine(it, c, { k: 2, label: `${d.sheet.strip} S1`, line: d.vars.lineS1 }) }) };
}

/* 12 · step 2, timeline: nine changes drop as pins onto the change axis; the window before the first low day stays empty */
export function step2(it, ctx, d, c, takes) {
  const S = c.s.step2, t = T(d), P = d.plans.step2;
  const fl = d.day("problem.first_low_day"), axisAt = (day, dy, z = 520) => ({ c: "DE", x: day * 15, y: 0, z, dy });
  const dates = P.axisDays.map((day, i) => at(it, axisAt(day + (i === P.axisDays.length - 1 ? 1 : 0), 16), { id: `x${i}`, k: 2, cls: "w07-dlab fig", zone: `x${i}`, ax: i === 0 ? 0 : i === P.axisDays.length - 1 ? 1 : 0.5, ay: 0, win: `${(0.1 + i * 0.1).toFixed(2)},${(0.5 + i * 0.1).toFixed(2)}`, text: d.dayLabel(isoOf(d, day)) })).join("");
  const labels = [
    dates,
    at(it, axisAt(P.axisDays[0], -14), { id: "n", k: 2, cls: "w07-lb fig", zone: "n", ax: 0, ay: 1, win: ".6,1", text: t(S.count) }),
    at(it, axisAt((P.window[0] + P.window[1] + 1) / 2, 0, 640), { id: "win", tag: "p", k: 3, cls: "w07-dispw", zone: "win", ax: 0.5, ay: 0, win: ".5,1", html: `<b class="w07-disp">${d.get("rules.change_window_days")}</b>` }),
    at(it, { c: "DE", x: fl * 15, hy: 1.25, dy: -8 }, { id: "on", k: 3, cls: "w07-lb fig", zone: "on", ax: 1, ay: 1, dx: -8, win: ".5,1", text: t(S.onset) }),
    at(it, { c: "DE", x: xd(d.deployDay), y: 0, z: 520, dy: -84, dx: 22 }, { id: "dep", k: 3, cls: "w07-lb fig", zone: "dep", ax: 0, ay: 0.5, win: ".6,1", text: t(S.deploy) }),
  ].join("");
  const extra = slip(it, d, c, { k: 4, cls: "w07-slip--s12", attrs: 'style="--dy:-60px"' });
  return { head: hd(it, t(S.h)), stage: live(it, d, c, takes, { sid: "s12", steps: 4, prompt: "step2", labels, extra, kit: kitLine(it, c, { k: 2, label: `${d.sheet.strip} S2`, line: d.vars.lineS2 }) }) };
}

/* 13 · step 3, suspects: the spine and four bones end inside the strata their suspects live in, each with its glyph */
export function step3(it, ctx, d, c, takes) {
  const S = c.s.step3, roots = d.plans.step3.roots;
  const dates = { deploy: d.get("suspects.deploy_date"), meta: d.get("suspects.meta_date"), payment: d.get("suspects.payment_date"), delivery: d.get("courier.de_heavy_valid_from") };
  const slots = rootSlots(roots);
  const names = slots.map((s, i) => at(it, { scr: [1652, s.y] }, { id: `r${i}`, tag: "p", k: 2, cls: "w07-lb w07-lb--root", zone: `r${i}`, ax: 0, ay: 0.5, win: `${(0.5 + i * 0.08).toFixed(2)},1`, html: `<span>${esc(S.roots[s.id])}</span>${dates[s.id] ? `<b class="fig" data-step="3" data-fx="fade" data-win="${(i * 0.08).toFixed(2)},${(0.5 + i * 0.08).toFixed(2)}">${esc(d.dayLabel(dates[s.id]))}</b>` : ""}` })).join("");
  const chips = roots.map((r, i) => at(it, { tip: r.id }, { id: `g${i}`, tag: "span", k: 2, cls: "w07-chipg w07-chipg--tip", zone: `g${i}`, fx: "pop", ax: 0.5, ay: 0.5, win: `${(0.45 + r.order * 0.1).toFixed(2)},${(0.7 + r.order * 0.1).toFixed(2)}`, html: glyph(d.strata[r.k].glyphs[0]) })).join("");
  const extra = slip(it, d, c, { k: 2, cls: "w07-slip--s13 w07-slip--grey", attrs: 'style="--dy:-60px"' });
  return { head: hd(it, T(d)(S.h)), stage: live(it, d, c, takes, { sid: "s13", steps: 4, prompt: "step3", labels: names + chips, extra, kit: it({ id: "kit", tag: "p", cls: "w07-kit fig", zone: "kit", k: 4, html: `${glyph("strip", "w07-kit__g")}<span>${esc(d.sheet.box1)}</span><b>${esc(S.kit)}</b>` }) }) };
}

/* 14 · step 4, test: five cores rise out of their holes, one in the accent; a Pareto inset; the courier row slides in */
export function step4(it, ctx, d, c, takes) {
  const S = c.s.step4, t = T(d), P = d.plans.step4;
  const share = (k) => d.get(k);
  const bars = [["pareto.de_over_2kg_lost", S.seg.deHeavy], ["pareto.de_up_to_2kg_lost", S.seg.deLight], ["pareto.nl_over_2kg_lost", S.seg.nlHeavy]];
  const max = share(bars[0][0]);
  const pareto = it({ id: "par", tag: "div", cls: "w07-pareto", zone: "par", k: 3, out: 4, html: `<p class="w07-pareto__h"><b data-count="0,${Math.round(d.get("pareto.top_share_pct"))},0" data-step="3" data-fx="none">${d.vars.topShare}</b> % ${esc(S.share)}</p><div class="w07-pareto__bars fig">${bars.map(([key, name], i) => `<span class="w07-bar"><i data-step="3" data-fx="line" data-win="${(0.15 + i * 0.1).toFixed(2)},${(0.7 + i * 0.1).toFixed(2)}" style="width:${Math.max(2, Math.round((share(key) / max) * 100))}%"></i><span>${esc(t(name))}</span></span>`).join("")}</div>` });
  const card = it({ id: "card", tag: "p", cls: "w07-card w07-card--s14", zone: "card", k: 4, fx: "fly", attrs: 'style="--dy:40px"', html: `<span>${esc(t(S.card))}</span> <u class="w07-cause" data-cause>${esc(d.vars.deDays)}</u>` });
  const names = P.roots.map((r, i) => at(it, { tip: r.id, sy: P.trayY - P.coreLen - 64 }, { id: `n${i}`, k: 2, cls: "w07-name fig", zone: `n${i}`, ax: 0.5, ay: 1, win: `${(0.55 + i * 0.08).toFixed(2)},${(0.85 + i * 0.03).toFixed(2)}`, text: S.cores[r.id] })).join("");
  const labels = [
    names,
    at(it, { scr: STEP4_DISP }, { id: "heavy", tag: "div", k: 4, cls: "w07-pair", zone: "heavy", ax: 0.5, ay: 0, win: ".6,1", html: `<p class="w07-disp"><b>${d.vars.heavyBase}</b>${glyph("right", "w07-pair__a")}<b>${d.vars.heavyAfter}</b></p><p class="fig">${esc(t(S.heavyCap))}</p>` }),
    at(it, { c: "DE", ridge: 80, band: "l", zf: "back", dy: -10 }, { id: "light", k: 5, cls: "w07-lb fig", zone: "light", ax: 1, ay: 1, win: ".45,1", text: t(S.light) }),
  ].join("");
  const kit = `${kitLine(it, c, { id: "kit3", zone: "kit", k: 2, out: 3, label: `${d.sheet.strip} S3`, line: d.vars.lineS3 })}${kitLine(it, c, { id: "kit4", zone: "kit", k: 3, label: `${d.sheet.strip} S4`, line: d.vars.lineS4 })}`;
  const extra = `${pareto}${card}${slip(it, d, c, { k: 4, cls: "w07-slip--s14 w07-slip--grey", attrs: 'style="--dx:120px"' })}`;
  return { head: hd(it, t(S.h)), stage: live(it, d, c, takes, { sid: "s14", steps: 5, prompt: "step4", labels, kit, extra }) };
}

/* 15 · step 5, prediction: the arrow ends in a ring on Austria's 9.11. first, then the data arrives into it and Austria's
   ground sags under the tip; the peak stays on screen, the money lands at its foot in one line (the five whys are in the notes) */
export function step5(it, ctx, d, c, takes) {
  const S = c.s.step5, t = T(d), P = d.plans.step5;
  const tail = P.arrowFrom;
  const labels = [
    ...["AT", "NL"].map((cty) => at(it, { c: cty, x: X1, hy: 0.6, dx: 14 }, { id: `p${cty}`, k: 1, cls: "w07-plate fig", zone: `p${cty}`, ax: 0, ay: 0.5, text: cty })),
    at(it, { scr: [tail[0], tail[1] - 10] }, { id: "atd", tag: "p", k: 2, cls: "w07-dispw", zone: "atd", ax: 0.5, ay: 1, win: ".05,.45", html: `<b class="w07-disp">${esc(d.vars.atFrom)}</b>` }),
    at(it, { c: "AT", ridge: d.day("prediction.at_valid_from") + 7, band: "h", dy: 22 }, { id: "atv", k: 3, cls: "w07-lb w07-lb--on fig", zone: "atv", ax: 0, ay: 0, win: ".85,1", text: t(S.at) }),
    at(it, { c: "NL", ridge: 70, band: "h", dy: -14 }, { id: "nlv", k: 3, cls: "w07-lb", zone: "nlv", ax: 0.5, ay: 1, win: ".85,1", text: S.nl }),
    at(it, { c: "AT", x: xd(d.day("prediction.at_valid_from")) + 140, hy: 1.12, y: 12 }, { id: "seal", k: 0, out: 3, cls: "w07-lb w07-lb--seal", zone: "seal", ax: 0, ay: 0.5, text: c.s.sivec.seal }),
  ].join("");
  const cards = `${it({ id: "cat", tag: "p", cls: "w07-card w07-card--at", zone: "cat", k: 1, out: 4, html: cardRow(t(S.atCard), d.vars.atDays) })}${it({ id: "cnl", tag: "p", cls: "w07-card w07-card--nl", zone: "cnl", k: 1, out: 4, html: cardRow(t(S.nlCard), d.vars.nlDays) })}`;
  const saved = d.get("money.de_saved_eur_per_day"), lostEur = d.get("money.de_lost_revenue_eur_per_day");
  const bar = (cls, value, label, i) => `<p class="w07-mbar${cls}"><span>${label}</span><i data-step="4" data-fx="line" data-win="${stag(i, 0.1, 0.25, 0.6)}" style="width:${Math.max(0.4, (value / lostEur) * 100).toFixed(2)}%"></i></p>`;
  const money = it({ id: "money", tag: "div", cls: "w07-money", zone: "money", k: 4, html: `${bar(" w07-mbar--saved", saved, `<b data-count="0,${saved},0" data-step="4" data-fx="none">${d.vars.saved}</b> € ${esc(S.moneySaved)}`, 0)}${bar("", lostEur, `<b data-count="0,${lostEur},0" data-step="4" data-fx="none">${d.vars.lostEur}</b> € ${esc(S.moneyLost)}`, 1)}` });
  const kit = `${it({ id: "kit", tag: "p", cls: "w07-kit fig", zone: "kit", k: 2, attrs: `data-kit-line="${d.vars.lineAt}"`, html: `${glyph("strip", "w07-kit__g")}<span>${esc(d.sheet.box2)}</span><b>${esc(c.ui.check)} expected.json, ${esc(c.ui.line)} ${d.vars.lineAt}</b>` })}`;
  const tag = slip(it, d, c, { k: 1, mode: "tag", cls: "w07-slip--s15 w07-slip--grey", attrs: 'style="--dy:40px"' });
  return { head: hd(it, t(S.h)), stage: live(it, d, c, takes, { sid: "s15", steps: 4, prompt: "step5", labels, kit, extra: `${cards}${money}${tag}` }) };
}
/** One courier row on one line: the days in it underlined only where they are the cause (Austria's), never in the accent elsewhere. */
const cardRow = (text, days) => esc(text).replace(esc(days), `<span class="w07-days">${esc(days)}</span>`);

/* 16 · limits: the courier drawer slides out and leaves its slot empty; the withheld prompt; a false trail stops short */
/** Slide 16: how far right of the block's end the 125 % sits; its leader starts there (views.mjs, limits). */
export const DRIFT_DX = 76;
export function limits(it, ctx, d, c, takes) {
  const S = c.s.limits, t = T(d);
  const take = takes.withheld;
  const labels = [
    at(it, { c: "DE", x: X1, sk: 3, dx: d.plans.limits.pullPx + 16 }, { id: "gone", k: 1, cls: "w07-lb fig", zone: "gone", ax: 0, ay: 0.5, win: ".7,1", text: c.strata.courier }),
    at(it, { c: "DE", x: xd(d.deployDay), sk: 2, sf: 1, dx: 38 }, { id: "dep", k: 3, cls: "w07-lb fig", zone: "dep", ax: 0, ay: 0.5, win: ".6,1", text: t(c.s.step2.deploy) }),
    at(it, { c: "DE", x: X1, hy: 1.25, dx: DRIFT_DX }, { id: "drift", tag: "div", k: 4, cls: "w07-pair w07-pair--drift", zone: "drift", ax: 0, ay: 1, win: ".6,1", html: `<p class="w07-disp"><b data-count="0,${d.get("platform.reported_pct_of_orders")},0" data-step="4" data-fx="none" data-win=".6,1">${esc(d.vars.platform)}</b> %</p><p class="fig">${esc(t(S.driftCap))}</p>` }),
  ].join("");
  const panel = it({ id: "wh", tag: "div", cls: "cw cl-ui w07-mini-cw", zone: "wh", k: 2, html: `<div class="cw-bar fig"><span class="cw-dots"><b></b><b></b><b></b></span><span class="cw-crumb cw-crumb--now">prompts/withheld.md</span></div><div class="w07-mini-cw__b">${promptBubble(c, "withheld", d.prompts.withheld)}${take.text ? `<p class="out">${esc(take.text.split("\n")[0])}</p>` : ""}<p class="w07-rec fig" data-rec-label data-rec="${take.text ? "take" : "none"}">${esc(take.label)}</p></div>` });
  return { head: hd(it, t(S.h), { cls: "headline--full" }).replace("headline--live", ""), stage: `${world("s16", 4, labels)}${panel}` };
}

/*
 * 17 · measured: the recording plan as survey points on the block's top face, one ring per planned take (record-runs.mjs:
 * three recordings, the chain of slides 10 to 15, the withheld run of 16 and the ads API run, three takes each, in both
 * languages: 18 rings); the chain first, then the other two runs. With takes an accepted ring fills in ink and a rejected
 * one is added hollow with a cross; the two trays with the counts exist only then.
 */
/** The recording plan of record-runs.mjs (RECORDINGS, LOCALES, TAKES), drawn as days on the DE ridge. */
const RECORDINGS = ["chain", "withheld", "connector"];
const SURVEY = { days: [[8, 14, 20], [34, 40, 46], [60, 66, 72]], rows: ["de", "en"], takes: 3 };
export function measured(it, ctx, d, c, takes, m) {
  const S = c.s.measured, own = d.lang, rows = [own, ...SURVEY.rows.filter((l) => l !== own)];
  const ring = (rec, g, loc, row, i, cls) => at(it, { c: "DE", ridge: SURVEY.days[g][Math.min(i, 2)], band: "t", zf: row ? "back" : undefined, dx: i > 2 ? (i - 2) * 30 : 0 }, { id: `r${g}${row}${i}`, tag: "b", k: g ? 2 : 1, cls: `w07-survey${cls}`, zone: `r${g}${row}${i}`, fx: "pop", ax: 0.5, ay: 0.5, win: `${(i * 0.12 + row * 0.2).toFixed(2)},${(0.4 + i * 0.12 + row * 0.2).toFixed(2)}`, html: "" });
  const points = RECORDINGS.flatMap((rec, g) => rows.flatMap((loc, row) => {
    const got = m?.by?.[`${loc}-${rec}`] ?? { accepted: 0, rejected: 0 };
    const planned = Array.from({ length: SURVEY.takes }, (_, i) => ring(rec, g, loc, row, i, i < got.accepted ? " is-ok" : ""));
    const extra = Array.from({ length: got.rejected }, (_, j) => ring(rec, g, loc, row, SURVEY.takes + j, " is-no"));
    return [...planned, ...extra];
  })).join("");
  const names = S.slots.map((name, g) => at(it, { c: "DE", ridge: SURVEY.days[g][1], band: "t", dy: 34 }, { id: `n${g}`, tag: "p", k: g ? 2 : 1, cls: "w07-lb fig", zone: `n${g}`, ax: 0.5, ay: 0, win: ".3,1", text: name })).join("");
  const langs = rows.map((loc, row) => at(it, { c: "DE", ridge: SURVEY.days[0][0], band: "t", zf: row ? "back" : undefined, dx: -34 }, { id: `l${row}`, tag: "p", k: 1, cls: "w07-lb fig", zone: `l${row}`, ax: 1, ay: 0.5, win: ".2,1", text: loc.toUpperCase() })).join("");
  const bin = (key, n) => `<span class="w07-tray"><b data-count="0,${n},0" data-step="3" data-fx="none">${n}</b>${esc(S[key])}</span>`;
  const stage = `${world("s17", 3, points + names + langs)}
${m ? it({ id: "bins", tag: "p", cls: "w07-trays", zone: "bins", k: 3, html: `${bin("accepted", m.accepted)}${bin("rejected", m.rejected)}` }) : ""}
${it({ id: "rec", tag: "p", cls: "w07-rec w07-rec--big fig", zone: "rec", k: 3, attrs: `data-rec="${m ? "take" : "none"}" data-rec-label`, text: takes.setup.label })}`;
  return { head: hd(it, T(d)(S.h)).replace("headline--live", ""), stage };
}

/** The flagged row of the digest sample (the kit's own file): segment, the two day labels with their bar widths, value, usual. */
export function flaggedRow(html) {
  const from = html.indexOf('<tr bgcolor="#f3dcd3">'), to = html.indexOf("</td></tr>\n", from);
  const row = from < 0 || to < 0 ? "" : html.slice(from, to);
  const name = /<strong>([^<]+)<\/strong>/.exec(row)?.[1];
  const days = [...row.matchAll(/width:25%">([^<]+)<br>/g)].map((x) => x[1]);
  const bars = [...row.matchAll(/<td width="(\d+)%" bgcolor="#9a2f14"/g)].map((x) => Number(x[1]));
  const value = /text-align:right">([^<]+)<br><span[^>]*>([^<]+)<\/span>/.exec(row);
  if (!name || days.length !== 2 || bars.length !== 2 || !value) throw new Error("digest: the sample lost its flagged row");
  return { name, days, bars, value: value[1].trim(), usual: value[2].trim() };
}

/* 18 · your case, your digest: the stake's strip ticks once a morning; on 4.11. it flags; the envelope opens on the row */
export function digest(it, ctx, d, c) {
  const S = c.s.digest, t = T(d);
  const first = d.dayOf("2026-10-30"), last = d.get("data.days") - 1, flag = d.day("digest.de_first_flag_asof");
  const n = last - first + 1, xAt = (day) => 12 + (day - first) * (336 / (n - 1));
  const lines = Array.from({ length: n }, (_, i) => {
    const day = first + i, on = day === flag;
    return `<path${on ? ' class="w07-cause"' : ""} data-step="1" data-fx="fade" data-win="${stag(i, 0, 0.8 / n, 0.08)}" d="M${xAt(day).toFixed(1)} ${on ? 8 : 30}V56"/>`;
  }).join("");
  const stakeAt = { c: "DE", x: X1 + 30, ridge: 82, band: "t" };
  const post = at(it, stakeAt, { id: "stk", tag: "div", k: 0, cls: "w07-post", zone: "stk", fx: "grow", ax: 0.5, ay: 1, html: "<i></i>" });
  const strip = at(it, { ...stakeAt, dy: -236 }, { id: "strip", tag: "div", k: 1, cls: "w07-strip", zone: "strip", fx: "fade", ax: 1, ay: 0, html: `<svg viewBox="0 0 360 64" aria-hidden="true">${lines}<path class="w07-strip__base" d="M0 56H360"/></svg><b class="w07-disp w07-strip__disp" style="left:${(10 + xAt(flag)).toFixed(0)}px">${esc(d.vars.flagDay)}</b><p class="fig"><span>${esc(d.dayLabel("2026-10-30"))}</span><span>${esc(d.vars.lastDay)}</span></p>` });
  const sched = at(it, { ...stakeAt, dy: 12, dx: 10 }, { id: "sch", tag: "p", k: 1, cls: "w07-tag w07-tag--wrap fig", zone: "sch", ax: 1, ay: 0, win: ".5,1", text: `${S.schedule} · ${t(S.scheduleSrc)}` });
  // the envelope rises along the stake to its head; the digest card then comes out of it, growing as it travels
  const env = at(it, { ...stakeAt, dy: -244 }, { id: "envg", tag: "div", k: 2, cls: "w07-envg", zone: "envg", fx: "fly", ax: 0.5, ay: 1, win: "0,.45", attrs: 'style="--dy:236px"', html: glyph("envelope", "w07-envg__g") });
  const r = flaggedRow(d.digest);
  const rowHtml = `<div class="w07-drow"><b>${esc(r.name)}</b>${r.days.map((day, i) => `<span><em>${esc(day)}</em><i><s style="width:${r.bars[i]}%"></s></i></span>`).join("")}<span class="w07-drow__v"><b>${esc(r.value)}</b><em>${esc(r.usual)}</em></span></div>`;
  const card = it({ id: "env", tag: "div", cls: "w07-env out", zone: "env", k: 2, fx: "fly", win: ".45,1", attrs: 'style="--dx:1270px;--dy:100px;--s:.06"', html: `<header class="fig"><span>${esc(S.digestTitle)}</span><span class="w07-toggle"><i></i>${esc(S.send)}</span></header>${rowHtml}` });
  const box0 = it({ id: "box", tag: "p", cls: "w07-box w07-box--s18", zone: "box", k: 3, html: `<b class="fig">${esc(d.sheet.box0)}</b>${esc(c.s.question.box0)}` });
  const cause = it({ id: "cause", tag: "p", cls: "w07-box w07-box--cause", zone: "cause", k: 4, fx: "fly", win: ".3,1", attrs: 'style="--dy:30px"', html: `<b class="fig">${esc(S.cause)}</b><code>${esc(d.vars.causeSource)}</code>` });
  return { head: hd(it, t(S.h)).replace("headline--live", ""), stage: `${world("s18", 4, post + strip + sched + env)}${card}${box0}${cause}` };
}

/* appendix pages: plain pages outside the arrow path (Esc returns), at most 60 words each */
export function appendixPage(id, d, c, total) {
  const A = c.appendixPages[id], t = T(d);
  const items = A.items.map((x) => `<li>${x.split(" | ").map((part, i) => (i ? `<span class="fig">${esc(t(part))}</span>` : `<b>${esc(t(part))}</b>`)).join("")}</li>`).join("");
  return `<header class="hd"><h2 class="headline">${esc(t(A.h))}</h2></header>\n<div class="stage"><ul class="w07-app">${items}</ul>${A.src ? `<p class="w07-src fig">${esc(t(A.src))}</p>` : ""}</div>\n<footer class="foot"><span class="foot__inv"></span><span class="foot__n">${esc(c.appendix)} ${id.toUpperCase()}</span></footer>`;
  void total;
}
