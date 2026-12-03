/**
 * Slides 12 to 19 and the appendix, act 3 "Die Suche": the five live steps (the Claude window on the left replays the
 * recorded take or shows the prompt only, the world on the right shows what each fact means), the meeting notes (headline
 * only until act 3 draws it), the limits. measured has left the main path: its body stays here, exported, for the rings
 * strip that joins limits. The digest lives in slides-c.mjs.
 */
import { esc, fill } from "./motion.mjs";
import { num } from "./data.mjs";
import { answerRows, at, claudeWindow, expectBubble, glyph, head, kitLine, promptBubble, slip, world } from "./parts.mjs";
import { sealLabel } from "./slides-a.mjs";
import { HI, STEP1_BIG, screen } from "./views.mjs";
import { STEP2_ROW, STEP2_ROW_UP, STEP4_DISP, STEP4_LIGHT, ladder, rootSlots } from "./views.mjs";
import { TAKES_PER_STEP, withheldVerdict } from "./recording.mjs";

const T = (d) => (s) => fill(s, d.vars);
const SD = 46, X1 = 83 * 15;
const xd = (day) => day * 15 + 7.5;
/** The calendar date of a day index of the case (day 0 is the first day of the data). */
const isoOf = (d, day) => new Date(Date.parse(`${d.get("data.first_day")}T00:00:00Z`) + day * 864e5).toISOString().slice(0, 10);
const hd = (it, text, o = {}) => head(it, text, { ...o, cls: `headline--live${o.cls ? ` ${o.cls}` : ""}` });

/**
 * The card "Was wir bisher wissen" at the bottom left of the six live slides, where the room's sheet sat in round 5: one row
 * per step, the earlier rows stay. A row ends in its answer key chip (Lösung: Zeile N) once its slide is past; on its own slide
 * the row types in at the press its result is on screen, and the slide's kit chip in the card's head points into the kit.
 * With a recorded take the window is taller and only the kit chip stays, under it.
 */
const CARD = { setup: 2, step1: 2, step2: 3, step3: 2, step4: 4, step5: 3 };
const CARD_ORDER = Object.keys(CARD);
export function knowCard(d, c, id, kit, strip, receipt = "") {
  if (!(id in CARD) || strip) return kit ? `<div class="w07-kitsolo${strip ? " w07-kitsolo--take" : ""}">${kit}</div>` : "";
  const C = c.s.card, t = T(d), now = CARD_ORDER.indexOf(id);
  const rows = CARD_ORDER.slice(0, now + 1).map((key, i) => {
    const L = C.lines[key], text = t(L.text), line = t(L.line);
    if (/\{\w+\}/.test(text + line)) throw new Error(`card ${key}: an unfilled placeholder`);
    // an earlier row's kit line in a right-aligned gutter (the header's chip names the answer key)
    const chip = i < now ? `<em class="w07-know__k">${esc(line).replace(/ (\d)\b/g, "\u00a0$1")}</em>` : "";
    return `<li${i === now ? ` class="is-now" data-step="${CARD[key]}" data-fx="type" data-win=".3,1"` : ""}><span>${esc(text)}</span>${chip}</li>`;
  });
  return `<div class="w07-know fig"><header><b>${esc(C.title)}</b><span class="w07-know__kit">${kit}</span></header><ol>${rows.join("")}</ol>${receipt}</div>`;
}

/**
 * The live layout: window left (the kit prompt from press 1 under its file name, alone and in full until a take is
 * recorded), world panel right. card: the row of "Was wir bisher wissen" this slide fills (the slide's id).
 */
function live(it, d, c, takes, { sid, steps, prompt, card, labels, kit, extra = "", expect, followUp }) {
  const take = takes[prompt];
  let thread = it({ id: "pr", tag: "div", cls: `w07-thread-in${take.text ? "" : " w07-thread-in--solo"}`, zone: "pr", k: 1, fx: "move", win: ".08,.68", attrs: 'style="--dy:14px"', html: promptBubble(c, prompt, d.prompts[prompt]) }) + (take.text ? answerRows(it, take, { k: 2, rows: followUp ? 2 : 9 }) : expect ? expectBubble(it, c, expectText(d, expect.text), { k: expect.k }) : "");
  if (followUp) {
    const reply = takes[followUp.prompt];
    thread += it({ id: "pr-follow", tag: "div", cls: "w07-thread-in w07-thread-in--solo", zone: "pr-follow", k: followUp.k, win: "0,.3", html: promptBubble(c, followUp.prompt, d.prompts[followUp.prompt]) });
    thread += reply.text ? answerRows(it, reply, { id: "ans-follow", zone: "ans-follow", k: followUp.answer.k, rows: 2 }) : expectBubble(it, c, expectText(d, followUp.answer.text), { id: "exp-follow", zone: "exp-follow", k: followUp.answer.k, win: ".58,1" });
  }
  return `${claudeWindow(it, c, { thread, label: take.label, cls: `${take.text ? "w07-cw--take" : "w07-cw--solo"}${followUp ? " w07-cw--exchange" : ""}` })}
${world(sid, steps, labels, { live: true })}
<i class="w07-rule-v" aria-hidden="true"></i>
${knowCard(d, c, card, kit, Boolean(take.text))}
${extra}`;
}
/** The expected answer's line, filled from the answer key (d.vars); an unfilled placeholder fails the build. */
function expectText(d, text) {
  const out = fill(text, d.vars);
  if (/\{\w+\}/.test(out)) throw new Error(`expected answer: an unfilled placeholder in "${text}"`);
  return out;
}
/** A stagger window for item i of n inside [a, b] of a press. */
const stag = (i, a, step, len) => `${(a + i * step).toFixed(2)},${Math.min(1, a + i * step + len).toFixed(2)}`;
/** A single-pass reading cursor. The same endpoint is fully at rest in a jump, PDF or reduced mode. */
const evidenceScan = (step, window, x0, x1, y, cls = "") => `<path class="w07-evidence-scan ${cls}" data-step="${step}" data-fx="move" data-ease="linear" data-win="${window}" style="--dx:${x0 - x1}px" d="M${x1} ${y[0]}V${y[1]}"/>`;
const evidenceSvg = (markup) => `<svg class="w07-evidence" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false">${markup}</svg>`;

/* 12 · set the rules once, connect the database, then ask one ordinary question. */
export function setup(it, ctx, d, c) {
  const S = c.s.setup, t = T(d), rungs = ladder(300, 70);
  const col = d.strata.map((s, k) => at(it, { scr: [1712, rungs[k]] }, { id: `s${k}`, tag: "p", k: 2, cls: "w07-count", zone: `s${k}`, ax: 0, ay: 0.5, win: stag(k, 0.24, 0.09, 0.16), html: `${glyph(s.glyphs[0])}<b class="fig" data-step="2" data-fx="none" data-count="0,${s.rows},0" data-win="${stag(k, 0.24, 0.09, 0.2)}">${num(s.rows, d.lang)}</b>` })).join("");
  const total = d.strata.reduce((sum, s) => sum + s.rows, 0);
  const ends = [
    at(it, { c: "DE", x: X1, y: -368, dy: 36 }, { id: "d1", k: 3, cls: "w07-dlab w07-dlab--lg fig", zone: "d1", ax: 1, ay: 0, win: ".7,1", text: d.vars.lastDay }),
    at(it, { scr: [1856, 898] }, { id: "tot", tag: "p", k: 2, cls: "w07-total", zone: "tot", ax: 1, ay: 0, win: ".8,1", html: `<b class="w07-disp" data-count="0,${total},0" data-step="2" data-fx="none" data-win=".8,1">${num(total, d.lang)}</b><em class="fig">${esc(S.totalCap)}</em>` }),
  ].join("");
  const rows = d.projectInstructions.map(({ title }, i) => `<li class="w07-invest-rule" data-step="0" data-fx="move" data-win="${stag(i, 0.18, 0.11, 0.27)}" style="--dy:9px"><b>${esc(title)}</b><span>${esc(t(S.context[i]))}</span></li>`).join("");
  const context = it({ id: "rules", tag: "div", cls: "w07-prompt w07-prompt--field fig", zone: "rules", k: 0, html: `<p class="w07-prompt__file">${glyph("file", "w07-prompt__g")}${esc(d.prompts.instructions.file)}</p><ul style="padding:0;margin:0;list-style:none;font:400 19px/1.2 var(--cw-sans)">${rows}</ul>` });
  const question = it({ id: "pr", tag: "div", cls: "w07-thread-in w07-thread-in--solo", zone: "pr", k: 1, fx: "fly", win: ".12,.82", attrs: 'style="--dy:18px"', html: promptBubble(c, "look", d.prompts.look) });
  // The kit receipt is an expected cross-check, not a claim that a tool just ran in the presentation.
  const [expected, tables, orders, snapshot] = S.receipt;
  const checks = [[tables, d.vars.tables], [orders, d.vars.orders], [snapshot, `${d.vars.firstDay} / ${d.vars.lastDay}`]];
  const receipt = it({ id: "receipt", tag: "div", cls: "w07-check-receipt fig", zone: "receipt", k: 2, win: ".29,.62", html: `<p>${esc(expected)}</p><dl>${checks.map(([label, value], i) => `<div data-step="2" data-fx="move" data-win="${stag(i, 0.42, 0.14, 0.26)}" style="--dy:12px"><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>` });
  const labels = col + ends + sealLabel(it, c, 0, undefined, { scr: [904, 204], text: S.seal });
  const stage = `${claudeWindow(it, c, { thread: context + question, label: null, cls: "w07-cw--solo" })}
${world("s10", 3, labels, { live: true })}<i class="w07-rule-v" aria-hidden="true"></i>
${knowCard(d, c, "setup", kitLine(it, c, { k: 2, label: S.kit, line: c.ui.sec.s1 }), false, receipt)}`;
  return { head: hd(it, t(S.h), { kick: S.kicker, intro: S.intro }), stage };
}

/* 13 · step 1, frame: four brackets and the drop with its number in the wedge; the is and is not slices; the slip */
export function step1(it, ctx, d, c, takes) {
  const S = c.s.step1, t = T(d);
  // both rows stand on paper over the sliced block: the label, then its ticks in one line (dx: the label's width and a gap)
  const R = d.plans.step1.rows, row = (cty, dx = 0) => ({ c: cty, x: 0, sx: R[cty][0], sy: R[cty][1], dx });
  const tickRow = (cty, name, items, from, glyphId) => at(it, row(cty), { id: `t${cty}`, tag: "div", k: 3, cls: "w07-ticks fig", zone: `t${cty}`, ax: 0, ay: 1, html: `<b class="w07-cty" data-step="3" data-fx="move" data-win="${stag(0, from, 0, 0.27)}" style="--dx:-14px">${esc(name)}</b><i class="w07-ticks__br"></i>${items.map((txt, i) => `<span class="w07-tick" data-step="3" data-fx="move" style="--dy:13px" data-win="${stag(i, from + 0.14, 0.09, 0.31)}">${i === items.length - 1 || cty === "NL" ? glyph(glyphId, "w07-tgl") : ""}${esc(txt)}</span>`).join("")}` });
  // the four facts on the four corner brackets round the sag (w07-world.js draws them on press 2): what and where on top, since
  // when and how much below
  if (S.facts.length !== d.plans.step1.brackets.length) throw new Error("step1: one fact per corner bracket");
  const facts = it({ id: "facts", tag: "p", cls: "w07-facts fig", zone: "facts", k: 2, fx: "move", win: ".62,.96", attrs: 'style="--dx:-12px"', html: esc(t(S.final)) });
  const labels = [
    tickRow("DE", S.is, S.deTicks, 0.18, "down"),
    tickRow("NL", S.isnot, S.nlTicks, 0.45, "dash"),
    // the drop sits on paper under the block, its leader up into the wedge it measures
    at(it, { scr: STEP1_BIG }, { id: "big", tag: "p", k: 2, cls: "w07-big w07-big--wedge", zone: "big", ax: 1, ay: 1, fx: "move", win: ".46,.90", attrs: 'style="--dy:13px"', html: `<b data-count="0,${Math.round(d.get("problem.de_drop_pct"))},0" data-step="2" data-fx="none" data-win=".48,.90">${d.vars.drop}</b> %` }),
  ].join("");
  // the ticket comes in on step 3, where the prompt first lets Claude read it
  return { head: hd(it, t(S.h)), stage: live(it, d, c, takes, { sid: "s11", steps: 4, prompt: "step1", card: "step1", labels, extra: facts, expect: { k: 2, text: S.expect }, kit: kitLine(it, c, { k: 2, label: S.kit, line: c.ui.sec.s1 }) }) };
}

/* 14 · step 2, timeline: nine changes drop as pins onto the change axis; the window before the first low day stays empty */
export function step2(it, ctx, d, c, takes) {
  const S = c.s.step2, t = T(d), P = d.plans.step2;
  const fl = d.day("problem.first_low_day"), axisAt = (day, dy, z = 520) => ({ c: "DE", x: day * 15, y: 0, z, dy });
  // the inner dates stand right of their day's line (the onset line runs down through the axis there)
  const dates = P.axisDays.map((day, i) => at(it, { ...axisAt(day + (i === P.axisDays.length - 1 ? 1 : 0), 16), ...(i > 0 && i < P.axisDays.length - 1 ? { dx: 8 } : {}) }, { id: `x${i}`, k: 2, cls: "w07-dlab fig", zone: `x${i}`, ax: i === 0 ? 0 : i === P.axisDays.length - 1 ? 1 : 0, ay: 0, win: `${(0.1 + i * 0.1).toFixed(2)},${(0.5 + i * 0.1).toFixed(2)}`, text: d.dayLabel(isoOf(d, day)) })).join("");
  const labels = [
    dates,
    // the count is a card under the time axis, left on the first day, clear of the pins and their leaders
    at(it, axisAt(P.axisDays[0], 56), { id: "n", k: 2, cls: "w07-card w07-card--n fig", zone: "n", ax: 0, ay: 0, win: ".6,1", text: t(S.count) }),
    at(it, { ...axisAt((P.window[0] + P.window[1] + 1) / 2, 0, 534), sy: STEP2_ROW }, { id: "win", tag: "p", k: 3, cls: "w07-dispw", zone: "win", ax: 0.7, ay: 1, fx: "move", win: ".21,.59", attrs: 'style="--dy:13px"', html: `<b class="w07-disp">${d.get("rules.change_window_days")}</b><em class="fig">${esc(S.windowCap)}</em>` }),
    at(it, { c: "DE", x: fl * 15, sy: STEP2_ROW - STEP2_ROW_UP, dx: -6 }, { id: "on", k: 3, cls: "w07-lb fig", zone: "on", ax: 0, ay: 1, fx: "move", win: ".45,.69", attrs: 'style="--dy:12px"', text: t(S.onset) }),
    at(it, { c: "DE", x: xd(d.deployDay), y: 0, z: 520, sy: STEP2_ROW, dx: 8 }, { id: "dep", k: 3, cls: "w07-lb fig", zone: "dep", ax: 0, ay: 1, fx: "move", win: ".68,.98", attrs: 'style="--dy:12px"', text: t(S.deploy) }),
  ].join("");
  const cam = P.steps[0].cam;
  const [scanFrom, axisY] = screen(cam, P.window[0] * 15, 0, 520);
  const [scanTo] = screen(cam, fl * 15, 0, 520);
  const scan = evidenceSvg(evidenceScan(3, ".05,.53", scanFrom, scanTo, [axisY - 68, axisY + 8]));
  return { head: hd(it, t(S.h)), stage: live(it, d, c, takes, { sid: "s12", steps: 4, prompt: "step2", card: "step2", labels, extra: scan, expect: { k: 3, text: S.expect }, kit: kitLine(it, c, { k: 2, label: S.kit, line: c.ui.sec.s2 }) }) };
}

/* 15 · step 3, suspects: the spine and four bones end inside the strata their suspects live in, each with its glyph */
export function step3(it, ctx, d, c, takes) {
  const S = c.s.step3, roots = d.plans.step3.roots;
  const dates = { deploy: d.get("suspects.deploy_date"), meta: d.get("suspects.meta_date"), payment: d.get("suspects.payment_date"), delivery: d.get("courier.de_heavy_valid_from") };
  const slots = rootSlots(roots);
  for (const s of slots) if (!S.refute?.[s.id]) throw new Error(`step3: no refuting number for ${s.id}`);
  const names = slots.map((s, i) => at(it, { scr: [1644, s.y] }, { id: `r${i}`, tag: "p", k: 2, cls: "w07-lb w07-lb--root", zone: `r${i}`, ax: 0, ay: 0.5, fx: "move", win: stag(i, 0.43, 0.08, 0.23), attrs: 'style="--dx:18px"', html: `<span>${esc(S.roots[s.id]).replace(/(\w)-(\w)/g, "$1\u2011$2")}</span>${dates[s.id] ? `<b class="fig" data-step="3" data-fx="fade" data-win="${stag(i, 0.06, 0.10, 0.23)}">${esc(d.dayLabel(dates[s.id]))}</b>` : ""}<i class="w07-lb__rf${s.id === "delivery" ? " w07-lb__rf--key" : ""} fig" data-step="3" data-fx="move" style="--dx:9px" data-win="${stag(i, 0.15, 0.10, 0.29)}">${esc(T(d)(S.refute[s.id]))}</i>` })).join("");
  const chips = roots.map((r, i) => at(it, { tip: r.id }, { id: `g${i}`, tag: "span", k: 2, cls: "w07-chipg w07-chipg--tip", zone: `g${i}`, fx: "pop", ax: 0.5, ay: 0.5, win: `${(0.45 + r.order * 0.1).toFixed(2)},${(0.7 + r.order * 0.1).toFixed(2)}`, html: glyph(d.strata[r.k].glyphs[0]) })).join("");
  const extra = slip(it, d, c, { k: 2, cls: "w07-slip--s13 w07-slip--grey", attrs: 'style="--dy:-60px"' });
  return { head: hd(it, T(d)(S.h)), stage: live(it, d, c, takes, { sid: "s13", steps: 4, prompt: "step3", card: "step3", labels: names + chips, expect: { k: 3, text: S.expect }, extra: extra + it({ id: "leg", tag: "p", cls: "w07-leg w07-leg--s13 fig", zone: "leg", k: 2, win: ".2,.7", text: S.legend }) + "", kit: it({ id: "kit", tag: "p", cls: "w07-kit w07-kit--s3 fig", zone: "kit", k: 4, html: `${glyph("strip", "w07-kit__g")}<span>${esc(S.kitLabel).replace(/ (\d)\b/g, "\u00a0$1")}</span><b>${esc(S.kit)}</b>` }) }) };
}

/* 16 · step 4, test: five cores rise out of their holes, one in the accent; a Pareto inset; the courier row slides in */
export function step4(it, ctx, d, c, takes) {
  const S = c.s.step4, t = T(d), P = d.plans.step4;
  const share = (k) => d.get(k);
  const bars = [["pareto.de_over_2kg_lost", S.seg.deHeavy], ["pareto.de_up_to_2kg_lost", S.seg.deLight], ["pareto.nl_over_2kg_lost", S.seg.nlHeavy]];
  const max = share(bars[0][0]);
  const pareto = it({ id: "par", tag: "div", cls: "w07-pareto", zone: "par", k: 3, out: 4, html: `<p class="w07-pareto__h"><b data-count="0,${Math.round(d.get("pareto.top_share_pct"))},0" data-step="3" data-fx="none">${d.vars.topShare}</b> % ${esc(S.share)}</p><div class="w07-pareto__bars fig">${bars.map(([key, name], i) => `<span class="w07-bar"><i data-step="3" data-fx="line" data-win="${(0.15 + i * 0.1).toFixed(2)},${(0.7 + i * 0.1).toFixed(2)}" style="width:${Math.max(2, Math.round((share(key) / max) * 100))}%"></i><span>${esc(t(name))}</span></span>`).join("")}</div>` });
  const card = it({ id: "card", tag: "p", cls: "w07-card w07-card--s14", zone: "card", k: 4, fx: "fly", attrs: 'style="--dy:40px"', html: `<span>${esc(t(S.card))}</span><br><span class="w07-card__was fig">${esc(t(S.cardWas))}</span> <u class="w07-cause" data-cause>${esc(d.vars.deDays)}</u>` });
  // each core's mark is its verdict in the answer key (test.<suspect>, views.mjs); a small one carries its share
  for (const r of P.roots) if (!(r.verdict in MARKS) || !S.key[r.verdict]) throw new Error(`step4: no mark or legend word for the verdict ${r.verdict} of ${r.id}`);
  const shareOf = (r) => (r.verdict === "small" ? `\u00a0${num(Math.round(d.get(`test.${r.id}.share_pct`)), d.lang)}\u00a0%` : "");
  const names = P.roots.map((r, i) => at(it, { tip: r.id, sy: P.trayY - P.coreLen - 64 - (i % 2 ? 30 : 0) }, { id: `n${i}`, k: 2, cls: "w07-name fig", zone: `n${i}`, ax: 0.5, ay: 1, win: `${(0.55 + i * 0.08).toFixed(2)},${(0.85 + i * 0.03).toFixed(2)}`, attrs: `data-verdict="${r.verdict}"`, text: `${S.cores[r.id]}${shareOf(r)}` })).join("");
  const labels = [
    names,
    at(it, { scr: STEP4_DISP }, { id: "heavy", tag: "div", k: 4, cls: "w07-pair", zone: "heavy", ax: 0.5, ay: 0, win: ".34,.60", html: `<p class="w07-disp"><b class="w07-ref-count" data-step="4" data-fx="fade" data-win=".43,.62">${d.vars.heavyBase}</b><i data-step="4" data-fx="line" data-win=".57,.77">${glyph("right", "w07-pair__a")}</i><b data-step="4" data-fx="move" data-win=".70,1" style="--dx:18px">${d.vars.heavyAfter}</b></p><p class="fig">${esc(t(S.heavyCap))}</p>` }),
    at(it, { c: "DE", ridge: 80, band: "l", zf: "back", sy: STEP4_LIGHT, dx: -24 }, { id: "light", k: 5, cls: "w07-lb w07-lb--wrap fig", zone: "light", ax: 0, ay: 1, win: ".45,1", text: t(S.light) }),
  ].join("");
  const kit = `${kitLine(it, c, { id: "kit3", zone: "kit", k: 2, out: 3, label: S.kit3, line: c.ui.sec.s4 })}${kitLine(it, c, { id: "kit4", zone: "kit", k: 3, label: S.kit4, line: c.ui.sec.s4 })}`;
  // the legend: one sentence with the cores and the key of their marks (the one red tick shows which suspect holds)
  const leg = it({ id: "leg", tag: "p", cls: "w07-leg w07-leg--s14 fig", zone: "leg", k: 2, out: 4, win: ".3,.8", html: `<span>${esc(S.legend)}</span> <span class="w07-leg__key">${[...new Set(P.roots.map((r) => r.verdict))].sort((a, b) => Object.keys(MARKS).indexOf(a) - Object.keys(MARKS).indexOf(b)).map((v) => `${MARKS[v]} ${esc(S.key[v])}`).join(" · ")}</span>` });
  const extra = `${pareto}${card}${leg}${slip(it, d, c, { k: 4, out: 5, cls: "w07-slip--s14 w07-slip--grey", attrs: 'style="--dx:120px"' })}`;
  return { head: hd(it, t(S.h)), stage: live(it, d, c, takes, { sid: "s14", steps: 5, prompt: "step4", card: "step4", labels, kit, extra, expect: { k: 4, text: S.expect } }) };
}

/** The legend's mark per verdict, as w07-world.js draws it on the core (supported a tick, small a bar, refuted a cross). */
const MARKS = { supported: "✓", refuted: "✕", small: '<i class="w07-leg__bar"></i>' };

/**
 * The two readings on the same index scale, before = 100, using the answer key's matched dates. Show the
 * observations only on the outcome press, after check-austria. The tick is the reference value, not a point prediction.
 */
function comparisonStrip(it, d, S) {
  const [measure, scale] = S.compare.map(T(d));
  const at = d.get("prediction.at_heavy_change_pct"), nl = d.get("prediction.nl_heavy_change_pct");
  const baseline = 100, right = Math.max(108, baseline + at, baseline + nl), width = 174;
  const atX = (v) => Math.max(0, v / right * width).toFixed(2);
  const pct = (change) => `${change > 0 ? "+" : ""}${num(change, d.lang, 1)} %`;
  const reading = (country, change, i) => {
    const to = baseline + change;
    return `<div class="w07-comparison__read" data-country="${country}"><b>${country}</b><svg viewBox="-2 0 ${width + 4} 25" aria-hidden="true" focusable="false"><path class="w07-comparison__baseline" d="M0 15H${width}"/><path class="w07-comparison__target" data-step="3" data-fx="fade" data-win=".35,.56" d="M${atX(baseline)} 6v16"/><path class="w07-comparison__actual" pathLength="1" data-step="3" data-fx="draw" data-win="${stag(i, 0.54, 0.13, 0.23)}" d="M0 15H${atX(to)}"/><circle data-step="3" data-fx="fade" data-win="${stag(i, 0.7, 0.12, 0.17)}" class="w07-comparison__point" cx="${atX(to)}" cy="15" r="3.5"/></svg><span data-step="3" data-fx="move" style="--dx:8px" data-win="${stag(i, 0.74, 0.10, 0.16)}">${esc(pct(change))}</span></div>`;
  };
  return it({ id: "comparison", tag: "div", cls: "w07-comparison fig", zone: "comparison", k: 3, out: 4, win: ".30,.56", html: `<p><b>${esc(measure)}</b><span>${esc(scale)}</span></p>${reading("AT", at, 0)}${reading("NL", nl, 1)}` });
}

/* 17 · step 5, prediction: the arrow ends in a ring on Austria's 9.11. first, then the data arrives into it and Austria's
   ground sags under the tip; the peak stays on screen, the money lands at its foot in one line (the five whys are in the notes) */
export function step5(it, ctx, d, c, takes) {
  const S = c.s.step5, t = T(d), P = d.plans.step5;
  const tail = P.arrowFrom;
  // the foot of Austria's back right edge: under the Netherlands' foot, so the paper right of it is clear
  const atFoot = { c: "AT", x: X1, zf: "back", sk: d.strata.length - 1, sf: 1, dx: 16 };
  const labels = [
    // the plates, the seal and both verdicts stand on paper right of their own slab's right face: NL's beside NL, AT's under NL's
    // foot beside AT, so no word sits on a drawn edge; the seal hands its place to Austria's verdict at press 3
    ...["AT", "NL"].map((cty) => at(it, cty === "AT" ? { ...atFoot, dy: -36 } : { c: cty, x: X1, zf: "back", hy: 0.55, dx: 16 }, { id: `p${cty}`, k: 1, cls: "w07-plate fig", zone: `p${cty}`, ax: 0, ay: cty === "AT" ? 0 : 1, text: cty })),
    at(it, { scr: [tail[0], tail[1] - 10] }, { id: "atd", tag: "p", k: 2, cls: "w07-dispw w07-prediction-date", zone: "atd", ax: 0.5, ay: 1, fx: "move", win: ".05,.45", attrs: 'style="--dy:10px"', html: `<span class="fig">${esc(S.dateCap ?? "")}</span><b class="w07-disp">${esc(d.vars.atFrom)}</b>` }),
    at(it, { ...atFoot, dy: 8 }, { id: "atv", k: 3, cls: "w07-lb w07-lb--on fig", zone: "atv", ax: 0, ay: 0, win: ".85,1", html: esc(t(S.at)).replace(/(\d+\u00a0\S+\u00a0\d+) /, "$1<br>") }),
    at(it, { c: "NL", x: X1, zf: "back", hy: 0.55, dx: 16, dy: 10 }, { id: "nlv", k: 3, cls: "w07-lb", zone: "nlv", ax: 0, ay: 0, win: ".85,1", text: S.nl }),
    at(it, { ...atFoot, dx: 16 + 64, dy: -36 }, { id: "seal", k: 1, out: 3, cls: "w07-lb w07-lb--sealt fig", zone: "seal", ax: 0, ay: 0, html: `<i class="w07-sealt__g">${glyph("lock", "w07-seal__g")}</i><span>${esc(S.seal)}</span>` }),
  ].join("");
  const cards = `${it({ id: "cat", tag: "p", cls: "w07-card w07-card--at", zone: "cat", k: 1, out: 4, html: cardRow(t(S.atCard), d.vars.atDays) })}${it({ id: "cnl", tag: "p", cls: "w07-card w07-card--nl", zone: "cnl", k: 1, out: 4, html: cardRow(t(S.nlCard), d.vars.nlDays) })}`;
  const saved = d.get("money.de_saved_eur_per_day"), lostEur = d.get("money.de_lost_revenue_eur_per_day");
  const bar = (cls, value, label, i) => `<p class="w07-mbar${cls}"><i data-step="4" data-fx="line" data-win="${stag(i, 0.1, 0.25, 0.6)}" style="width:${Math.max(0.4, (value / lostEur) * 50).toFixed(2)}%"></i><span>${label}</span></p>`;
  const money = it({ id: "money", tag: "div", cls: "w07-money", zone: "money", k: 4, html: `${bar(" w07-mbar--saved", saved, `<b data-count="0,${saved},0" data-step="4" data-fx="none">${d.vars.saved}</b> € ${esc(S.moneySaved)}`, 0)}${bar("", lostEur, `≈<b data-count="0,${lostEur},0" data-step="4" data-fx="none">${d.vars.lostEur}</b> € ${esc(S.moneyLost)}`, 1)}` });
  const kit = kitLine(it, c, { k: 2, label: S.kit, line: c.ui.sec.s5 });
  const caps = it({ id: "ccap", tag: "p", cls: "w07-ccap fig", zone: "ccap", k: 1, out: 4, text: t(S.cardsCap) });
  const legend = it({ id: "leg", tag: "p", cls: "w07-leg w07-leg--s15 fig", zone: "leg", k: 2, out: 3, win: ".4,1", text: S.legend });
  const tag = slip(it, d, c, { k: 1, out: 4, mode: "tag", cls: "w07-slip--s15 w07-slip--grey", attrs: 'style="--dy:40px"' });
  return { head: hd(it, t(S.h)), stage: live(it, d, c, takes, {
    sid: "s15", steps: 4, prompt: "step5", card: "step5", labels, kit, extra: `${caps}${cards}${legend}${comparisonStrip(it, d, S)}${money}${tag}`,
    expect: { k: 2, text: S.expect },
    followUp: { prompt: "check-austria", k: 3, answer: { k: 3, text: S.check } },
  }) };
}
/** One courier row on one line: the days in it underlined only where they are the cause (Austria's), never in the accent elsewhere. */
const cardRow = (text, days) => esc(text).replace(esc(days), `<span class="w07-days">${esc(days)}</span>`);

/*
 * 18 · notes: the four transcripts lie on the block's top face at their days; the decision line lifts off the logistics
 * sheet and becomes the quote; an accent thread runs from it down the root to the seam the join already marks; last, the
 * weekly meeting's guess is crossed out in ink. Drawn here at build time on the settled camera of the slide (views.mjs,
 * notes), so the reduced-motion page, the jump and the PDF export show the same drawing; lib/w07-notes.css styles it.
 */
/* The transcripts lie on the block's top face as paper sheets, each from its day on (left edge at the day) and as wide as
   its date needs, a header band of h at the back with the date set upright on a plate of the band's colour, then one row of text per
   eight transcript lines (3 to 7), so a longer meeting is a deeper sheet. They lie at the height of the higher back plate on
   their days, in a row along the back; a sheet marked front lies in front of the sheets it shares days with, below their
   headers. Where two sheets share days the earlier meeting lies on top (it lands first, the later one slides under it), so
   a sheet's date and its depth are chosen per sheet: the band end (right first) and the depth in its range that keep the
   date's plate furthest from the plates' own top-face lines under the paper, and never under a sheet on top. */
const NOTE = { h: 72, per: 8, rows: [3, 7], gap: 18, back: [0, 50], front: [6, 160], fronts: [1], pad: 12, char: 13.2, plate: 22, clear: 3 };
const SLAB_Z = { NL: [0, 160], AT: [160, 320], DE: [320, 480] };
/** w07-world.js: a plate's top face starts this far inside its slab (NL at the back and DE at the front run to the edge). */
const FACE_INSET = 7;
/** The depths of the lines a plate draws across its top face: its back edge, the seam of its two bands and its front edge. */
const faceLines = (c) => {
  const [a, b] = SLAB_Z[c], z0 = c === "NL" ? a : a + FACE_INSET, z1 = c === "DE" ? b : b - FACE_INSET;
  return [z0, (z0 + z1) / 2, z1];
};
const pts = (list) => list.map((p) => `${p[0]} ${p[1]}`).join("L");
const noteRows = (s) => Math.min(NOTE.rows[1], Math.max(NOTE.rows[0], Math.round(s.lines / NOTE.per)));
/** A plate's ridge height at world x: its day values joined at the day centres, as the world draws it. */
function ridgeAt(t, x) {
  const f = Math.min(t.length - 1, Math.max(0, (x - 7.5) / 15)), i = Math.min(t.length - 2, Math.floor(f));
  return HI * (t[i] + (t[i + 1] - t[i]) * (f - i));
}
/** How far (px) a box centred at (cx, cy), hw by hh each side, stays from the NL and AT top-face lines. */
function lineClearance(d, cam, cx, cy, hw, hh) {
  let best = Infinity;
  for (const c of ["NL", "AT"]) for (const z of faceLines(c)) {
    const a = screen(cam, 0, 0, z), b = screen(cam, 1000, 0, z), t = d.series.index[c].t;
    for (let sx = cx - hw; sx <= cx + hw; sx += 1) {
      const x = ((sx - a[0]) / (b[0] - a[0])) * 1000, ly = screen(cam, x, ridgeAt(t, x), z)[1];
      best = Math.min(best, Math.abs(ly - cy) - hh);
    }
  }
  return best;
}
/** One transcript sheet flat on the top face at depth z0, its date at the band's right or left end, on screen. */
function sheetAt(d, cam, s, z0, end) {
  // as wide as its date's plate and a pad each side (world units along x)
  const label = d.dayLabel(s.iso), pw = Math.ceil(label.length * NOTE.char) + 2, kx = (screen(cam, 1000, 0, 0)[0] - screen(cam, 0, 0, 0)[0]) / 1000;
  const w = Math.ceil(pw / kx + 2 * NOTE.pad), rows = noteRows(s), x0 = s.day * 15, x1 = x0 + w, zh = z0 + NOTE.h, z1 = zh + 30 + (rows - 1) * NOTE.gap;
  const days = Math.ceil(w / 15) + 1, top = Math.max(...["NL", "AT"].map((c) => Math.max(...d.series.index[c].t.slice(s.day, s.day + days))));
  const y = HI * top + 3, P = (x, z) => screen(cam, x, y, z);
  const zr = (r) => zh + 16 + r * NOTE.gap;
  const row = (r) => {
    const len = (w - 16) * (r === rows - 1 ? 0.55 : 0.7 + 0.3 * ((r * 0.618) % 1));
    return [P(x0 + 8, zr(r)), P(x0 + 8 + len, zr(r))];
  };
  const [ha, hb] = [P(x0, z0), P(x1, z0)], slope = (hb[1] - ha[1]) / (hb[0] - ha[0]);
  // the date stands upright at one end of the band, centred on the band's midline where it stands; its plate is tight
  const sign = end === "right" ? -1 : 1;
  const e = P(end === "right" ? x1 - NOTE.pad : x0 + NOTE.pad, (z0 + zh) / 2);
  const date = { label, pw, end, cx: Math.round(e[0] + (sign * pw) / 2), cy: Math.round(e[1] + ((sign * pw) / 2) * slope) };
  return { x: [x0, x1], z: [z0, z1], zh, corners: [P(x0, z0), P(x1, z0), P(x1, z1), P(x0, z1)], band: [P(x0, z0), P(x1, z0), P(x1, zh), P(x0, zh)], date, rows, row, at: (dx, r) => P(x0 + dx, zr(r)) };
}
const shareDays = (a, b) => a.x[0] < b.x[1] && b.x[0] < a.x[1];
const inBox = (p, box) => p[0] >= box[0] && p[0] <= box[2] && p[1] >= box[1] && p[1] <= box[3];
/** The screen box of a sheet's date plate. */
const plateBox = (g) => [g.date.cx - g.date.pw / 2, g.date.cy - NOTE.plate / 2, g.date.cx + g.date.pw / 2, g.date.cy + NOTE.plate / 2];
/** Is a screen point inside a sheet's footprint (its four corners, a parallelogram)? */
function onSheet(g, p) {
  const [a, b, , dd] = g.corners, u = [b[0] - a[0], b[1] - a[1]], v = [dd[0] - a[0], dd[1] - a[1]], w = [p[0] - a[0], p[1] - a[1]];
  const det = u[0] * v[1] - u[1] * v[0], s = (w[0] * v[1] - w[1] * v[0]) / det, t = (u[0] * w[1] - u[1] * w[0]) / det;
  return s >= 0 && s <= 1 && t >= 0 && t <= 1;
}
/** The four corners of a screen box. */
const boxCorners = (b) => [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]];
/**
 * The sheets laid out: per sheet every band end (right first; keepRight only right) and depth in its range whose date keeps
 * NOTE.clear px from the lines under the paper; then the one combination with the clearest worst date in which no date lies
 * under an earlier meeting's sheet and every front sheet lies below the headers of the back sheets it shares days with.
 */
function laySheets(d, cam, list, keepRight) {
  const fronts = new Set(NOTE.fronts);
  const cands = list.map((s, i) => {
    const out = [], [lo, hi] = fronts.has(i) ? [0, NOTE.front[1]] : NOTE.back;
    for (const end of keepRight.includes(i) ? ["right"] : ["right", "left"]) for (let z0 = lo; z0 <= hi; z0 += 1) {
      const g = sheetAt(d, cam, s, z0, end), clear = lineClearance(d, cam, g.date.cx, g.date.cy, g.date.pw / 2, NOTE.plate / 2);
      if (clear >= NOTE.clear && g.z[1] <= SLAB_Z.DE[0]) out.push({ g, clear });
    }
    return out.sort((a, b) => b.clear - a.clear || (a.g.date.end === b.g.date.end ? a.g.z[0] - b.g.z[0] : a.g.date.end === "right" ? -1 : 1));
  });
  // a front sheet lies on top of the back sheets it shares days with, so it must be the earlier meeting
  for (const f of fronts) for (let j = 0; j < list.length; j++) {
    if (!fronts.has(j) && j < f && cands[f][0] && cands[j][0] && shareDays(cands[f][0].g, cands[j][0].g)) throw new Error(`notes: ${list[f].iso} would lie in front of an earlier meeting`);
  }
  const fits = (i, c, pick) => {
    for (const [j, o] of pick) {
      if (!shareDays(o.g, c.g)) continue;
      const [top, under] = j < i ? [o, c] : [c, o];
      if (boxCorners(plateBox(under.g)).some((p) => onSheet(top.g, p))) return false;
      if (fronts.has(i) && !fronts.has(j) && c.g.z[0] < o.g.zh + NOTE.front[0]) return false;
    }
    return true;
  };
  const order = [...list.keys()].filter((i) => !fronts.has(i)).concat([...fronts]);
  let best = null;
  const walk = (k, pick, worst) => {
    if (k === order.length) {
      if (!best || worst > best.worst) best = { worst, pick: new Map(pick) };
      return;
    }
    const i = order[k];
    for (const c of cands[i]) {
      if (best && Math.min(worst, c.clear) <= best.worst) break;
      if (!fits(i, c, pick)) continue;
      pick.set(i, c);
      walk(k + 1, pick, Math.min(worst, c.clear));
      pick.delete(i);
    }
  };
  walk(0, new Map(), Infinity);
  if (!best) throw new Error(`notes: no layout keeps every date ${NOTE.clear} px clear of the lines under its sheet and off the sheets on top`);
  return list.map((s, i) => best.pick.get(i).g);
}
export function notes(it, ctx, d, c, takes) {
  const S = c.s.notes, t = T(d), N = d.notes, cam = d.plans.notes.steps[0].cam;
  // the decision sheet keeps its date at the right end: the thread runs down through its band left of it
  const lay = laySheets(d, cam, N.sheets, [N.decision.sheet]);
  const sheets = N.sheets.map((s, i) => ({ ...s, i, g: lay[i] }));
  const qRow = (s, f) => Math.min(s.g.rows - 1, Math.max(0, Math.round(f * (s.g.rows - 1))));
  const dec = sheets[N.decision.sheet], wk = sheets[N.weekly.sheet], decRow = qRow(dec, N.decision.at), wkRow = qRow(wk, N.weekly.at);
  // painted latest meeting first, so an earlier one lies on top where two share days; each flies in on its own, in the
  // order of the meetings. A sheet under another is cut where that one lies (a fixed clip: the one on top lands first),
  // so nothing of it stays under paper it cannot be seen through
  const clips = [];
  const order = [...sheets].reverse();
  const sheetSvg = order.map((s) => {
    const lines = Array.from({ length: s.g.rows }, (_, r) => {
      const [a, b] = s.g.row(r), q = s === wk && r === wkRow;
      return `<path class="w07-nt__row${q ? " w07-nt__row--q" : ""}" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}"/>`;
    }).join("");
    // the date's plate has the band's own colour (invisible: a knockout for what lies under the sheet)
    const { label, pw, cx, cy } = s.g.date;
    const g = `<g data-step="1" data-fx="fly" data-win="${stag(s.i, 0.05, 0.12, 0.5)}" style="--dy:-40px"><path class="w07-nt__sheet" d="M${pts(s.g.corners)}Z"/><path class="w07-nt__band" d="M${pts(s.g.band)}Z"/><rect class="w07-nt__plate" x="${cx - pw / 2}" y="${cy - NOTE.plate / 2}" width="${pw}" height="${NOTE.plate}"/><text class="w07-nt__date" x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>${lines}</g>`;
    const over = sheets.filter((o) => o.i < s.i && shareDays(o.g, s.g));
    if (!over.length) return g;
    clips.push(`<clipPath id="w07-nt-u${s.i}"><path clip-rule="evenodd" d="M0 0H1920V1080H0Z${over.map((o) => `M${pts(o.g.corners)}Z`).join("")}"/></clipPath>`);
    return `<g clip-path="url(#w07-nt-u${s.i})">${g}</g>`;
  }).join("");
  // the decision's line is marked in the accent as the quote lifts off it; the quote stands on paper over the block
  const [ma, mb] = dec.g.row(decRow), mark = `<path class="w07-nt__mark" data-cause data-step="2" data-fx="draw" data-win="0,.35" pathLength="1" d="M${ma[0]} ${ma[1]}L${mb[0]} ${mb[1]}"/>`;
  const from = dec.g.at(30, decRow), Q = NOTES_QUOTE;
  const quote = it({ id: "q", tag: "figure", cls: "w07-nq", zone: "q", k: 2, fx: "fly", win: ".32,.91", attrs: `style="left:${Q.x}px;top:${Q.y}px;max-width:${Q.w}px;--dx:${Math.round(from[0] - Q.x - Q.w / 2)}px;--dy:${Math.round(from[1] - Q.y - Q.h / 2)}px;--s:.16"`, html: `<blockquote>${esc(t(S.quote).replace("{first}", N.decision.first))}</blockquote><figcaption class="fig">${t(S.quoteCap).split("|").map(esc).join("<br>")}</figcaption>` });
  // the thread: from the quote's foot through the marked line onto the head of the root, which runs on to the seam; it leaves the
  // line near its start, left of the sheet's date, so it never crosses the header
  const fl = d.day("problem.first_low_day"), head = screen(cam, fl * 15 + 7.5, HI * d.series.index.DE.t[fl], 480);
  const foot = [from[0], Q.y + Q.h + 4], end = [head[0], head[1] - 3];
  // the caption under the quote is about 260 px wide: the thread leaves the quote right of it
  if (foot[0] < Q.x + 270 || foot[0] > Q.x + Q.w - 24) throw new Error("notes: the thread would leave the quote outside its free edge");
  const thread = `<path class="w07-nt__thread" data-cause data-step="3" data-fx="draw" data-win=".05,.85" pathLength="1" d="M${foot[0]} ${foot[1]}L${from[0]} ${from[1]}C${from[0] + 10} ${from[1] + 90} ${end[0]} ${end[1] - 120} ${end[0]} ${end[1]}"/>`;
  // the thread runs down through the decision sheet's band left of its date
  if (dec.g.date.end !== "right" || from[0] > dec.g.date.cx - dec.g.date.pw / 2 - 12) throw new Error("notes: the thread would cross the decision sheet's date");
  const read = evidenceScan(2, ".04,.34", ma[0], mb[0], [Math.min(ma[1], mb[1]) - 5, Math.max(ma[1], mb[1]) + 5], "w07-evidence-scan--cause");
  const svg = `<svg class="w07-nt" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><defs>${clips.join("")}</defs>${sheetSvg}${mark}${read}${thread}</svg>`;
  // the weekly meeting's guess takes the weekly day's place, crossed out in ink
  const [wkWho, wkSaid] = fill(S.weekly, { ...d.vars, weeklyDay: d.dayLabel(wk.iso) }).split(": ");
  if (!wkSaid) throw new Error("notes: the weekly guess reads 'meeting: guess'");
  const guess = at(it, { scr: [wk.g.corners[0][0] - 14, wk.g.corners[0][1] - NOTES_GAP] }, { id: "guess", tag: "p", k: 4, cls: "w07-lb fig w07-nt__guess", zone: "guess", ax: 0, ay: 1, win: ".3,.7", html: `<span>${esc(wkWho)}:</span><em>${esc(S.weeklyWhy)}</em><b>${esc(wkSaid)}<i data-step="4" data-fx="line" data-win=".6,.95"></i></b>` });
  const sheetsCap = it({ id: "scap", tag: "p", cls: "w07-scap fig", zone: "scap", k: 1, out: 2, win: ".5,1", attrs: `style="left:${Q.x}px;top:${Q.y}px"`, text: t(S.sheetsCap) });
  // the decision's promise against the data, on the last press: what the round planned to save a day (DE and AT, at the
  // volumes before) against what the same two countries measured since, and what DE lost; a ledger on paper right of the quote, the numbers count in
  const L = S.ledger, n = (key) => d.get(key), cell = (key, at) => `<b class="w07-disp" data-count="0,${n(key)},0" data-count-unit="\u2009€" data-step="4" data-fx="none" data-win="${at}">${num(n(key), d.lang)}\u2009€</b>`;
  const ledger = it({ id: "led", tag: "div", cls: "w07-ledger fig", zone: "led", k: 4, fx: "pop", win: ".05,.45", attrs: 'style="--origin:left top"', html: `<span class="w07-ledger__h">${esc(L.unit)}</span><span class="w07-ledger__h">${esc(L.saved)}</span><span class="w07-ledger__h">${esc(L.lost)}</span><span>${esc(L.planned)}</span><span class="w07-ledger__n">${cell("notes.planned_saving_eur_per_day", ".15,.6")}</span><span></span><span>${esc(L.measured)}</span><span class="w07-ledger__n">${cell("money.de_at_saved_eur_per_day", ".3,.75")}</span><span class="w07-ledger__n">${cell("money.de_lost_revenue_eur_per_day", ".4,.95")}</span><em>${esc(L.scope)}</em>` });
  const kit = kitLine(it, c, { k: 2, label: S.why, line: c.ui.sec.notes });
  const next = it({ id: "next", tag: "div", cls: "w07-notes-decision fig", zone: "next", k: 4, fx: "fly", win: ".72,1", attrs: 'style="--dx:24px"', html: `${glyph("right")}<span><b>${esc(S.owner)}</b>${esc(S.next)}</span>` });
  return { head: hd(it, t(S.h)), stage: live(it, d, c, takes, { sid: "s16n", steps: 4, prompt: "meetings", card: "notes", labels: svg + guess, kit, extra: quote + ledger + sheetsCap + next, expect: { k: 2, text: S.expect } }) };
}
/** Slide 18's quote: its box on the canvas (h the height of its two lines, lib/w07-notes.css) and the gap of the day labels over the back edge. */
const NOTES_QUOTE = { x: 912, y: 200, w: 620, h: 104 };
const NOTES_GAP = 14;

/* 19 · keep the measured drop in view while one source is removed. Then test the misleading date, not a line to an empty slot. */
export function limits(it, ctx, d, c, takes, m) {
  const S = c.s.limits, t = T(d);
  const take = takes.withheld;
  const verdict = withheldVerdict(m, d.lang);
  const p = d.plans.limits, cam = p.steps[0].cam;
  const courier = d.strata.find((s) => s.id === "courier");
  const [, trayY] = screen(cam, X1, courier.bot, 480);
  // Same pull geometry as w07-world.js. The label is outside the block and attached to the emerging front lip.
  const [lipX, lipY] = screen(cam, X1 + p.pullPx / cam.zoom / Math.cos(cam.yaw * Math.PI / 180) * .55, courier.bot, 480);
  const readoutY = Math.max(trayY, lipY) + 34;
  const gone = it({ id: "gone", tag: "div", k: 1, cls: "w07-limit-missing fig", zone: "gone", win: ".62,.96", attrs: `style="left:${lipX - 45}px;top:${readoutY}px"`, html: `<b>${esc(S.exclusion)}</b><span>${courier.tables.map((table) => `<code>${esc(table)}.csv</code>`).join("")}</span>` });
  const onset = d.day("problem.first_low_day");
  const [markX, markY] = screen(cam, xd(onset), HI * cam.hs * d.series.index.DE.t[onset], 480);
  const leaders = `<svg class="w07-limit-leaders" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false">
    <path data-step="1" data-fx="draw" data-win=".48,.75" pathLength="1" d="M${lipX} ${lipY + 2}V${readoutY}"/>
    <circle data-step="1" data-fx="fade" data-win=".48,.67" cx="${lipX}" cy="${lipY + 2}" r="3.5"/>
    <path data-step="3" data-fx="draw" data-win=".05,.48" pathLength="1" d="M${markX} ${markY - 54}V${markY - 9}"/>
    <circle data-step="3" data-fx="fade" data-win=".18,.42" cx="${markX}" cy="${markY}" r="8"/>
  </svg>`;
  const signal = it({ id: "order-signal", tag: "p", cls: "w07-limit-signal fig", zone: "order-signal", k: 0, win: ".54,1", attrs: verdict ? 'style="top:376px"' : undefined, html: `<strong>${esc(d.vars.drop)} %</strong><span><b>${esc(S.orderSignal[0])}</b>${esc(S.orderSignal[1])}</span>` });
  const panel = it({ id: "wh", tag: "div", cls: `cw cl-ui w07-mini-cw${take.text ? " w07-mini-cw--recorded" : ""}`, zone: "wh", k: 2, fx: "fly", win: ".15,.92", attrs: 'style="--dy:20px" data-ease="out"', html: `<div class="cw-bar fig"><span class="cw-dots"><b></b><b></b><b></b></span><span class="cw-crumb cw-crumb--now" data-prompt-file>${esc(d.prompts.withheld.file)}</span></div><div class="w07-mini-cw__b">${promptBubble(c, "withheld", d.prompts.withheld, { chip: false })}${take.text ? `<p class="out">${esc(take.text.split("\n")[0])}</p>` : ""}<p class="w07-rec fig" data-rec-label data-rec="${take.text ? "take" : "none"}">${esc(take.label)}</p></div>` });
  const [kicker, first, update, conclusion] = S.chronology;
  const chronology = it({ id: "timing", tag: "div", k: 3, cls: "w07-limit-timing fig", zone: "timing", win: ".25,.5", html: `<div class="w07-limit-timebase"><b>${esc(kicker)}</b><div class="w07-limit-events"><i data-step="3" data-fx="line" data-win=".30,.73" aria-hidden="true"></i><em class="w07-invest-datelight" data-step="3" data-fx="none" data-ease="linear" data-win=".35,.76" aria-hidden="true"></em><span data-step="3" data-fx="move" style="--dy:8px" data-win=".34,.55"><b>${esc(d.vars.firstLow)}</b>${esc(first)}</span><span data-step="3" data-fx="move" style="--dy:8px" data-win=".56,.79"><b>${esc(d.vars.deploy)}</b>${esc(update)}</span></div></div><strong data-step="3" data-fx="move" style="--dx:10px" data-win=".78,1">${esc(conclusion)}</strong>` });
  const next = it({ id: "request", tag: "p", cls: "w07-limit-request fig", zone: "request", k: 3, fx: "fly", win: ".64,1", attrs: 'style="--dy:16px" data-ease="out"', html: `<b>${esc(S.next[0])}</b><span>${esc(S.next[1])}</span>` });
  // the headline is measured: what the withheld takes of this edition said (V1 wrong cause, V2 a guess, V3 none), else the claim
  const h = verdict ? fill(S[verdict.key], verdict.vars) : t(S.h);
  return { head: hd(it, h, { cls: "headline--full", intro: S.intro }).replace("headline--live", ""), stage: `${world("s16", 3)}${leaders}${gone}${signal}<div class="w07-limit-thread">${panel}${next}</div>${chronology}${m ? ringsBand(it, d, c, m, 2) : ""}` };
}

/**
 * Slide 19's rings strip, a compact band under the drawing: the recording plan of record-runs.mjs (two runs, two
 * editions, TAKES_PER_STEP takes each), one ring per planned take; with takes an accepted ring fills in ink and a rejected
 * one is added hollow with a cross. Bound to measured.ts through recording.mjs, never typed.
 */
const RINGS = ["chain", "withheld"];
function ringsBand(it, d, c, m, k) {
  const S = c.s.measured, own = d.lang, locs = [own, own === "de" ? "en" : "de"];
  const ring = (cls, i, g) => `<i class="w07-ring${cls}" data-step="${k}" data-fx="pop" data-win="${stag(i, 0.15 + g * 0.18, 0.04, 0.3)}"></i>`;
  const groups = RINGS.map((rec, g) => {
    const rows = locs.map((loc) => {
      const got = m?.by?.[`${loc}-${rec}`] ?? { accepted: 0, rejected: 0 };
      const planned = Array.from({ length: TAKES_PER_STEP }, (_, i) => (i < got.accepted ? " is-ok" : ""));
      const list = [...planned, ...Array.from({ length: got.rejected }, () => " is-no")];
      return `<span class="w07-rings__row"><em>${loc.toUpperCase()}</em>${list.map((cls, i) => ring(cls, i, g)).join("")}</span>`;
    }).join("");
    return `<span class="w07-rings__g"><b>${esc(S.slots[g])}</b>${rows}</span>`;
  }).join("");
  // the key names every state a ring can show: planned and not recorded yet (hollow), accepted (ink), rejected (crossed)
  const key = `<span class="w07-rings__key"><i class="w07-ring"></i>${esc(c.s.limits.notYet)}<i class="w07-ring is-ok"></i>${esc(S.accepted)}<i class="w07-ring is-no"></i>${esc(S.rejected)}</span>`;
  return it({ id: "rings", tag: "div", cls: "w07-rings fig", zone: "rings", k, out: 3, outWin: "0,.2", html: `<p class="w07-rings__h"><b>${esc(fill(c.s.limits.plan, { takes: TAKES_PER_STEP }))}</b>${key}</p><div class="w07-rings__gs">${groups}</div>` });
}

/*
 * (off the main path) measured: the recording plan as survey points on the block's top face, one ring per planned take (record-runs.mjs:
 * two recordings, the chain of steps and the withheld run, three takes each, in both
 * languages: 12 rings); the chain first, then the withheld run. With takes an accepted ring fills in ink and a rejected
 * one is added hollow with a cross; the two trays with the counts exist only then.
 */
/** The recording plan of record-runs.mjs (RECORDINGS, LOCALES, TAKES), drawn as days on the DE ridge. */
const RECORDINGS = ["chain", "withheld"];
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
${it({ id: "rec", tag: "p", cls: "w07-rec w07-rec--big fig", zone: "rec", k: 3, attrs: `data-rec="${m ? "take" : "none"}" data-rec-label`, text: takes.step1.label })}`;
  return { head: hd(it, T(d)(S.h)).replace("headline--live", ""), stage };
}

/* appendix pages: plain pages outside the arrow path (Esc returns), at most 60 words each */
export function appendixPage(id, d, c, total) {
  const A = c.appendixPages[id], t = T(d);
  const items = A.items.map((x, row) => {
    const start = (.13 + row * .06).toFixed(2), stop = (.40 + row * .06).toFixed(2);
    return `<li data-step="0" data-fx="move" data-win="${start},${stop}" style="--dy:8px">${x.split(" | ").map((part, i) => (i ? `<span class="fig">${esc(t(part))}</span>` : `<b>${esc(t(part))}</b>`)).join("")}</li>`;
  }).join("");
  return `<header class="hd"><h2 class="headline">${esc(t(A.h)).replace(/[\p{L}\d]+(?:-[\p{L}\d]+)+/gu, (w) => `<span class="w07-nw">${w}</span>`)}</h2></header>\n<div class="stage"><ul class="w07-app">${items}</ul>${A.src ? `<p class="w07-src fig">${esc(t(A.src))}</p>` : ""}</div>\n<footer class="foot"><span class="foot__inv"></span><span class="foot__n">${esc(c.appendix)} ${id.toUpperCase()}</span></footer>`;
  void total;
}
