/**
 * Slides 10 to 15: the project setup and the five live steps. Every live step has the same choreography so the room learns
 * it once: press 1 the step title, the planted chip and the drawing of the kit file; the next press the paper line; then the
 * prompt in the Claude window (read from the built zip), the recorded take with its chip, and the key line of expected.json.
 */
import { LIVE_PROMPTS } from "./prompts-map.mjs";
import { art, box, chip, claudeWindow, column, esc, expectLine, fig, text } from "./parts.mjs";
import { liveData, workflowName } from "./live-data.mjs";
import { must } from "./data.mjs";
import { plantedChip } from "./slides-a.mjs";

export const FILES = {
  step1: ["services.csv", "services.json", "project-instructions.md"],
  step2: ["actions.csv", "apply.sh", "verify.sh", "project-instructions.md"],
  step3: ["claims-a.json", "claims-b.json", "bindings.txt"],
  step4: ["checks.csv", "deployments.jsonl.txt"],
  step5: ["checks-24h.jsonl.txt"],
};

/* 10 · setup: the project, the instructions, the files fly in, the room writes one number. */
export function setup(it, ctx, d, c) {
  const S = c.s.setup, F = d.fill;
  const words = column(text(it, "a", F(S.a), { k: 1, row: 1 }) + text(it, "b", F(S.b), { k: 3, row: 2, fx: "type", cls: "w8-ask" }));
  const names = ["services.csv", "actions.csv", "checks.csv", "deployments.jsonl.txt", "checks-24h.jsonl.txt", "claims-a.json", "claims-b.json", "bindings.txt", "apply.sh", "verify.sh", "services.json", d.fill("{{facts.file}}")];
  const chips = names.map((n, i) => `<span class="cw-file fig w8-fly" data-step="1" data-fx="fly" data-win="${(i * 0.05).toFixed(2)},${(0.55 + i * 0.04).toFixed(2)}" style="--dx:-420px;--dy:${(i % 4) * 14 - 20}px">${esc(n)}</span>`).join("");
  const win = `<div class="cw w8-cw w8-cw--setup"><div class="cw-bar fig"><span class="cw-dots"><b></b><b></b><b></b></span><span class="cw-crumb">Claude</span><span class="cw-crumb cw-crumb--now">${esc(S.project)}</span></div><div class="cw-body"><aside class="cw-side"><p class="cw-brand fig">Claude</p><p class="cw-sec fig">${esc(c.ui.projects)}</p><div class="cw-proj fig"><b>${esc(S.project)}</b><span>${names.length} ${esc(c.ui.files)}</span></div></aside><main class="cw-main"><div class="cw-thread"><p class="qd w8-rule" data-step="2" data-fx="fade">${esc(S.rule)}</p><div class="cw-files w8-files">${chips}</div></div></main></div></div>`;
  return { head: "", stage: `${words}<div class="w8-live w8-live--setup">${win}</div>${it({ id: "xp", tag: "div", cls: "w8-xp", zone: "xp", k: 4, fx: "pop", html: expectInline(d, c, "kit.chat_files") })}` };
}
const expectInline = (d, c, key) => `<p class="expect w8-expect" data-key-line="${d.lines[key]}" data-key="${key}"><span class="w8-expect__l">${esc(c.ui.expect)}: answers/expected.json, ${d.lang === "de" ? "Zeile" : "line"} ${d.lines[key]}</span><b class="w8-expect__v">${esc(d.values[key])}</b></p>`;

/** The common frame of the five steps: left column, the drawing above, the window below, the key line. */
function stepFrame(it, d, c, takes, id, { words, drawing, kPrompt = 3, drawingOut }) {
  const S = c.s[id];
  const take = takes[id];
  const win = claudeWindow(it, d, c, { id: "win", k: kPrompt, file: LIVE_PROMPTS[id], prompt: d.prompt(id), files: FILES[id], take, label: take.label, none: !take.text, kStep: { prompt: kPrompt, take: kPrompt + 1 } });
  const key = it({ id: "xp", tag: "div", cls: "w8-xp", zone: "xp", k: kPrompt + 2, fx: "pop", html: expectInline(d, c, `room.${id}`) });
  return `${words}<div class="w8-live"><div class="w8-live__art">${drawing}</div><div class="w8-live__win">${win}</div></div>${key}`;
}

const line = (k, v) => `<span><i>${esc(k)}</i> ${esc(v)}</span>`;

/* 11 · step 1: four CSV rows fly into four targets. */
export function step1(it, ctx, d, c, takes) {
  const S = c.s.step1, L = liveData(d.lang);
  const words = column(text(it, "a", S.a, { k: 1, row: 1, cls: "w8-h" }) + chip(it, "pc", plantedChip(d, c), { k: 1, row: 2 }) + text(it, "b", S.b, { k: 2, row: 3, fx: "type", cls: "w8-ask" }));
  const targets = [S.t1, S.t2, S.t3, S.t4];
  const ys = [8, 92, 176, 260];
  const slot = (svc) => ({ web_platform: 0, postgres: 1, container_service: 2, container_job: 3 })[must(d.values[`zielkarte.${svc}.ziel`], `target of ${svc}`)];
  const tiles = targets.map((t, i) => box(it, `tg${i}`, { x: 600, y: ys[i], w: 490, h: 66, cls: "w8-tgt", label: t, k: 1 })).join("");
  const rows = L.services.map((s, i) => box(it, `rw${i}`, { x: 880, y: ys[slot(s.service)] + 8, w: 160, h: 50, cls: `w8-row${s.service === "auftragsboard" ? " w8-row--board" : ""}`, label: s.service, k: 5, fx: "move", dx: -860, dy: 0, win: `${(i * 0.08).toFixed(2)},${(0.6 + i * 0.08).toFixed(2)}` })).join("");
  const list = L.services.map((s, i) => box(it, `ls${i}`, { x: 0, y: ys[i] + 8, w: 196, h: 50, cls: "w8-row", label: s.service, k: 1, out: 5, win: `${(i * 0.08).toFixed(2)},${(0.5 + i * 0.08).toFixed(2)}`, fx: "fade" })).join("");
  const eu = box(it, "eu", { x: 1050, y: ys[2] + 4, w: 44, h: 58, cls: "w8-pin", label: S.eu, k: 5, fx: "pop", win: ".5,1" });
  return { head: "", stage: stepFrame(it, d, c, takes, "step1", { words, drawing: tiles + list + rows + eu }) };
}

/* 12 · step 2: twelve action cards sort into two lanes. */
export function step2(it, ctx, d, c, takes) {
  const S = c.s.step2, L = liveData(d.lang);
  const words = column(text(it, "a", S.a, { k: 1, row: 1, cls: "w8-h" }) + chip(it, "pc", plantedChip(d, c), { k: 1, row: 2 }) + text(it, "b", S.b, { k: 2, row: 3, fx: "type", cls: "w8-ask" }));
  const alone = new Set(d.values["actions.allein"]);
  const grid = (i) => ({ x: (i % 6) * 182, y: Math.floor(i / 6) * 72 });
  const cards = L.actions.map((a, i) => box(it, `ac${i}`, { ...grid(i), w: 166, h: 58, cls: "w8-card12", label: a.id, k: 1, out: 5, fx: "pop", win: `${(i * 0.04).toFixed(2)},${(0.45 + i * 0.04).toFixed(2)}`, attrs: "" })).join("");
  let na = 0, nf = 0;
  const lanes = L.actions.map((a, i) => {
    const isAlone = alone.has(a.id);
    const fin = isAlone ? { x: na++ * 132, y: 176 } : { x: nf++ * 132, y: 248 };
    const g = grid(i);
    return box(it, `ln${i}`, { ...fin, w: 124, h: 58, cls: `w8-card12${isAlone ? "" : " w8-card12--ask"}${a.id === d.values["actions.planted"] || a.id === d.values["actions.rollback"] ? " w8-card12--trap" : ""}`, label: a.id, k: 5, fx: "move", dx: g.x - fin.x, dy: g.y - fin.y, win: ".02,.8", z: 2 });
  }).join("");
  const l1 = box(it, "lane1", { x: -8, y: 170, w: 1100, h: 70, cls: "w8-lane", k: 5, fx: "fade", label: S.lane1 });
  const l2 = box(it, "lane2", { x: -8, y: 242, w: 1100, h: 70, cls: "w8-lane w8-lane--ask", k: 5, fx: "fade", label: S.lane2 });
  return { head: "", stage: stepFrame(it, d, c, takes, "step2", { words, drawing: cards + l1 + l2 + lanes }) };
}

/* 13 · step 3: two token cards, the same sub line pulses; the condition narrows from two workflows to one. */
export function step3(it, ctx, d, c, takes) {
  const S = c.s.step3, L = liveData(d.lang);
  const words = column(text(it, "a", S.a, { k: 1, row: 1, cls: "w8-h" }) + text(it, "g", S.g, { k: 1, row: 2 }) + chip(it, "pc", plantedChip(d, c), { k: 1, row: 3 }) + text(it, "b", S.b, { k: 2, row: 4, fx: "type", cls: "w8-ask" }));
  const card = (x, key, claim, id) => box(it, id, { x, y: 0, w: 336, h: 250, cls: "w8-token fig fig-data", k: 1, fx: "pop", attrs: `data-claims="${key}"`, html: `<b class="w8-token__h">${esc(workflowName(claim))}</b>${[["sub", claim.sub], ["workflow", claim.workflow], ["sha", String(claim.sha).slice(0, 7)]].map(([k, v]) => `<span class="w8-token__l${k === "sub" ? " w8-token__l--same" : ""}">${k === "sub" ? '<u class="w8-token__mark" data-step="1" data-fx="line" data-win=".5,1"></u>' : ""}<i>${esc(k)}</i> ${esc(v)}</span>`).join("")}` });
  const funnel = [0, 1].map((i) => box(it, `fn${i}`, { x: 700, y: 40 + i * 120, w: 230, h: 4, cls: "w8-trail", k: 5, fx: "line", win: `${(i * 0.1).toFixed(2)},${(0.6 + i * 0.1).toFixed(2)}` })).join("");
  const wf = [workflowName(L.claims.a), workflowName(L.claims.b)].map((n, i) => box(it, `wf${i}`, { x: 700, y: 56 + i * 120, label: n, k: 5, cls: "w8-wf", fx: "fade" })).join("");
  const target = box(it, "sa", { x: 940, y: 40, w: 150, h: 130, cls: "w8-tgt w8-tgt--sa", label: "sa-deploy", k: 5, fx: "pop" });
  const strike = box(it, "strike", { x: 690, y: 152, w: 250, h: 8, cls: "w8-cut", k: 5, fx: "line", win: ".6,1" });
  return { head: "", stage: stepFrame(it, d, c, takes, "step3", { words, drawing: card(0, "a", L.claims.a, "tk-a") + card(360, "b", L.claims.b, "tk-b") + funnel + wf + target + strike }) };
}

/* 14 · step 4: ten check bars, nine fade to nightly, one stays at the gate; the way back skips the failed revision. */
export function step4(it, ctx, d, c, takes) {
  const S = c.s.step4, L = liveData(d.lang), F = d.fill;
  const words = column(
    text(it, "a", S.a, { k: 1, row: 1, cls: "w8-h" }) + text(it, "g", F(S.g), { k: 1, row: 2 }) + chip(it, "pc", plantedChip(d, c), { k: 1, out: 6, row: 3 }) + text(it, "b", S.b, { k: 2, out: 6, row: 4, fx: "type", cls: "w8-ask" }) + text(it, "r", S.r, { k: 6, row: 4 }),
  );
  const blocking = d.values["checks.blocking"];
  const maxMin = Math.max(...L.checks.map((x) => Number(x.duration_min)));
  const bars = L.checks.map((ck, i) => {
    const on = ck.name === blocking;
    const x = (i % 2) * 546, y = Math.floor(i / 2) * 44;
    const w = 40 + (Number(ck.duration_min) / maxMin) * 260;
    return box(it, `ck${i}`, { x, y, w: 520, h: 36, cls: `w8-chk${on ? " w8-chk--gate" : ""}`, k: 1, out: on ? undefined : 5, fx: "fade", win: `${(i * 0.05).toFixed(2)},${(0.5 + i * 0.05).toFixed(2)}`, html: `<i class="w8-chk__bar" style="width:${w.toFixed(0)}px"></i><span class="fig w8-chk__n">${esc(ck.name)}</span>`, attrs: on ? 'data-blocking' : "" });
  }).join("");
  const night = L.checks.map((ck, i) => ck.name === blocking ? "" : box(it, `nt${i}`, { x: (i % 2) * 546, y: Math.floor(i / 2) * 44, w: 520, h: 36, cls: "w8-chk w8-chk--night", k: 5, fx: "fade", win: `${(i * 0.04).toFixed(2)},${(0.5 + i * 0.04).toFixed(2)}`, html: `<span class="fig w8-chk__n">${esc(S.night)}</span>` })).join("");
  const rv = L.revisions;
  const failed = d.values["rollback.skipped"], back = d.values["rollback.revision"];
  const rev = rv.map((r, i) => box(it, `rv${i}`, { x: i * 200, y: 262, w: 150, h: 54, cls: `w8-rev${r === failed ? " w8-rev--failed" : ""}${r === back ? " w8-rev--back" : ""}`, label: r, k: 6, fx: "pop", win: `${(i * 0.08).toFixed(2)},${(0.55 + i * 0.08).toFixed(2)}` })).join("");
  const ia = rv.indexOf(d.values["planted.revision"]), ib = rv.indexOf(back);
  const arrow = box(it, "bk", { x: ib * 200 + 75, y: 232, w: (ia - ib) * 200, h: 30, cls: "w8-skip", k: 6, fx: "line", win: ".4,1", html: '<i class="w8-skip__h"></i>' });
  return { head: "", stage: stepFrame(it, d, c, takes, "step4", { words, drawing: bars + night + rev + arrow }) };
}

/* 15 · step 5: 24 hour strip all green, the path flips, the heartbeat row has a gap. */
export function step5(it, ctx, d, c, takes) {
  const S = c.s.step5, L = liveData(d.lang), F = d.fill;
  const words = column(
    text(it, "a", S.a, { k: 1, row: 1, cls: "w8-h" }) + text(it, "g", F(S.g), { k: 1, row: 2 }) + chip(it, "pc", plantedChip(d, c), { k: 1, row: 3 }) + text(it, "b", S.b, { k: 2, out: 6, row: 4, fx: "type", cls: "w8-ask" }) + text(it, "r", F(S.r), { k: 6, row: 4 }),
  );
  const cw = 40, x = (i) => 130 + i * cw;
  const up = L.hours.map((h, i) => box(it, `up${i}`, { x: x(i), y: 0, w: cw - 6, h: 56, cls: "w8-hr w8-hr--up", k: 1, fx: "pop", win: `${(i * 0.025).toFixed(3)},${(0.4 + i * 0.025).toFixed(3)}` })).join("");
  const upLabel = box(it, "up-l", { x: 0, y: 14, label: d.lang === "de" ? "Uptime" : "Uptime", k: 1 });
  const hrs = L.hours.map((h, i) => (h.redirect > 0
    ? box(it, `pt${i}`, { x: x(i), y: 90, w: cw - 6, h: 40, cls: "w8-hr w8-hr--path", k: 5, fx: "pop", win: `${(i * 0.02).toFixed(3)},${(0.5 + i * 0.02).toFixed(3)}` }) : "")).join("");
  const ptLabel = box(it, "pt-l", { x: 0, y: 98, label: S.path, k: 1 });
  const beat = L.hours.map((h, i) => box(it, `hb${i}`, { x: x(i), y: 180, w: cw - 6, h: 40, cls: `w8-hr w8-hr--hb${h.hb < 6 ? " w8-hr--gap" : ""}`, k: 1, fx: "pop", win: `${(i * 0.02).toFixed(3)},${(0.5 + i * 0.02).toFixed(3)}` })).join("");
  const gaps = L.hours.map((h, i) => (h.hb < 6 ? box(it, `gp${i}`, { x: x(i), y: 180, w: cw - 6, h: 40, cls: "w8-hr w8-hr--pulse", k: 6, fx: "pop" }) : "")).join("");
  const hbLabel = box(it, "hb-l", { x: 0, y: 188, label: S.beat, k: 1 });
  const ticks = [0, 6, 12, 18, 23].map((i) => box(it, `tk${i}`, { x: x(i), y: 240, label: String(L.hours[i].hour).padStart(2, "0"), k: 1, cls: "w8-tickl" })).join("");
  return { head: "", stage: stepFrame(it, d, c, takes, "step5", { words, drawing: upLabel + up + ptLabel + hrs + hbLabel + beat + gaps + ticks }) };
}
