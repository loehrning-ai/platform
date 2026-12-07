/**
 * Slides 10 to 15: the project setup and the five live steps. Every live step has the same choreography so the room learns
 * it once: press 1 the step title, the planted chip and the drawing's frame; press 2 the paper line; press 3 the prompt in
 * the Claude window (read from the built zip); press 4 the plausible wrong answer with the facts that make it look right;
 * press 5 the fact that moves it, the recorded take and its chip; the last press the key line of expected.json.
 * Live drawings are 1170 x 318 px above the window; every value they draw is read from the kit files or the answer key.
 */
import { LIVE_PROMPTS } from "./prompts-map.mjs";
import { WORDS, formatDay, formatNumber } from "../kit-gen/placeholders.mjs";
import { art, box, chip, claudeWindow, column, esc, fig, plantedText, text } from "./parts.mjs";
import { liveData } from "./live-data.mjs";
import { kitFile, must, workspaceFiles } from "./data.mjs";
import { expectInline } from "./slides-a.mjs";

/** The project files each step's window shows (all of them live in workspace/ of the kit). */
export const FILES = {
  step1: ["bill.csv", "usage.csv"],
  step2: ["inventory.json", "bill.csv", "usage.csv"],
  step3: ["actions.csv"],
  step4: ["steps-shuffled.txt", "inventory.json"],
  step5: ["live-config.json", "repo-config.json", "heartbeat.csv"],
};

const r2 = (x) => x.toFixed(2);
const stagger = (i, n, from = 0, span = 0.5) => `${r2(from + (i * (1 - from - span)) / Math.max(1, n - 1))},${r2(Math.min(1, from + span + (i * (1 - from - span)) / Math.max(1, n - 1)))}`;

/** The project's name, as the title line of project-instructions.md writes it ("# Projektanweisungen: Birkenhof Stilllegung"). */
export const projectName = (lang) => must(/^#[^:\n]*:\s*(.+)$/m.exec(kitFile(lang, "project-instructions.md"))?.[1], "project name in project-instructions.md");
/** The three rules of the project, word for word (the numbered lines of project-instructions.md). */
/** The three rules of project-instructions.md, each cut to its first two sentences, word for word (the window stays short). */
const projectRules = (lang) => kitFile(lang, "project-instructions.md").split("\n").filter((l) => /^\d+\.\s/.test(l)).map((l) => l.split(/(?<=\D\.)\s+/).slice(0, 2).join(" "));

/* 10 · setup: the project, the instructions type in, the files of workspace/ fly in, the room writes one number. */
export function setup(it, ctx, d, c) {
  const S = c.s.setup, F = d.fill;
  const name = projectName(d.lang);
  const names = workspaceFiles(d.lang);
  const words = column(text(it, "a", F(S.a), { k: 1, row: 1 }) + text(it, "b", F(S.b), { k: 4, row: 2, cls: "w9-ask" }));
  const chips = names.map((n, i) => `<span class="cw-file fig w9-fly" data-step="3" data-fx="fly" data-win="${stagger(i, names.length, 0, 0.45)}" style="--dx:-460px;--dy:${(i % 4) * 16 - 24}px"><i>${esc((/\.(\w+)$/.exec(n)?.[1] ?? "").slice(0, 4))}</i><b>${esc(n)}</b></span>`).join("");
  const rules = `<div class="qd w9-rules" data-kit-file="project-instructions.md" data-step="2" data-fx="type">${projectRules(d.lang).map((l) => `<p>${esc(l)}</p>`).join("")}</div>`;
  const win = `<div class="cw w9-cw w9-cw--setup" data-step="1" data-fx="fade"><div class="cw-bar fig"><span class="cw-dots"><b></b><b></b><b></b></span><span class="cw-crumb">Claude</span><span class="cw-crumb cw-crumb--now">${esc(name)}</span></div><div class="cw-body"><aside class="cw-side"><p class="cw-brand fig">Claude</p><p class="cw-sec fig">${esc(c.ui.projects)}</p><div class="cw-proj fig"><b>${esc(name)}</b></div></aside><main class="cw-main"><div class="cw-thread"><p class="fig w9-rulehead">project-instructions.md</p>${rules}<div class="cw-files w9-files">${chips}</div></div></main></div></div>`;
  return { head: "", stage: `${words}<div class="w9-live w9-live--setup">${win}</div>${it({ id: "xp", tag: "div", cls: "w9-xp", zone: "xp", k: 5, fx: "pop", html: expectInline(d, c, "room.setup") })}` };
}

/** The common frame of the five steps: left column, the drawing above, the window below, the key line. */
function stepFrame(it, d, c, takes, id, { words, drawing, kPrompt = 3, kTake = 5, kKey = 6 }) {
  const take = takes[id];
  const win = claudeWindow(it, d, c, { id: "win", k: kPrompt, file: LIVE_PROMPTS[id], prompt: d.prompt(id), files: FILES[id], take, label: take.label, none: !take.text, kStep: { prompt: kPrompt, take: kTake }, project: projectName(d.lang) });
  const key = it({ id: "xp", tag: "div", cls: "w9-xp", zone: "xp", k: kKey, fx: "pop", html: expectInline(d, c, `room.${id}`) });
  return `${words}<div class="w9-live"><div class="w9-live__art">${drawing}</div><div class="w9-live__win">${win}</div></div>${key}`;
}

/** The left column of a live step: title, chip, the paper line, the plausible wrong line (leaves at kRight), the right line. */
function stepWords(it, d, c, id, { kWrong = 4, kRight = 5 } = {}) {
  const S = c.s[id], F = d.fill;
  return column(
    text(it, "a", F(S.a), { k: 1, row: 1, cls: "w9-h" }) +
      chip(it, "pc", plantedText(d), { k: 1, row: 2 }) +
      text(it, "b", F(S.b), { k: 2, row: 3, fx: "type", cls: "w9-ask" }) +
      text(it, "w", F(S.w), { k: kWrong, out: kRight, row: 4, cls: "w9-wrong" }) +
      text(it, "r", F(S.r), { k: kRight, row: 4, cls: "w9-right" }),
  );
}

/* 11 · step 1: eight bars per account, all short; per active person messeplaner's bar jumps to the top. */
export function step1(it, ctx, d, c, takes) {
  const S = c.s.step1, L = liveData(d.lang), v = d.values;
  const per = (kind, app) => Number(must(v[`cost.${kind}.${app}`], `cost.${kind}.${app}`));
  const top = Math.max(...L.apps.map((a) => per("per_map", a)));
  const X = (i) => 24 + i * 144, BASE = 252, HMAX = 214, W = 96;
  const h = (x) => Math.max(3, Math.round((x / top) * HMAX));
  const base = box(it, "base", { x: 0, y: BASE, w: 1160, h: 2, cls: "w9-axis", k: 1, fx: "line" });
  const names = L.apps.map((a, i) => box(it, `nm${i}`, { x: X(i) - 10, y: BASE + 10, w: W + 20, label: a, cls: `w9-barname${a === d.planted ? " w9-barname--on" : ""}`, k: 1, win: stagger(i, 8, 0.2, 0.4) })).join("");
  const acc = L.apps.map((a, i) => box(it, `ac${i}`, { x: X(i), y: BASE - h(per("per_account", a)), w: W, h: h(per("per_account", a)), cls: "w9-bar", k: 4, out: 5, fx: "grow", win: stagger(i, 8, 0.1, 0.5) })).join("");
  const accL = box(it, "ac-l", { x: 0, y: 0, label: S.acc, k: 4, out: 5, cls: "w9-barcap" });
  const map = L.apps.map((a, i) => box(it, `mp${i}`, { x: X(i), y: BASE - h(per("per_map", a)), w: W, h: h(per("per_map", a)), cls: `w9-bar${a === d.planted ? " w9-bar--on" : ""}`, k: 5, fx: "grow", win: stagger(i, 8, 0.25, 0.55) })).join("");
  const mi = L.apps.indexOf(d.planted);
  const mapV = box(it, "mp-v", { x: X(mi) + W + 10, y: BASE - HMAX, label: `${d.fill("{{cost.messeplaner_per_map|num}}")} EUR`, cls: "w9-barval", k: 5, win: ".7,1" });
  const mapL = box(it, "mp-l", { x: 0, y: 0, label: S.map, k: 5, cls: "w9-barcap" });
  return { head: "", stage: stepFrame(it, d, c, takes, "step1", { words: stepWords(it, d, c, "step1"), drawing: base + names + accL + acc + mapL + map + mapV }) };
}

/* 12 · step 2: messeplaner's four bill lines; the pause takes out the calls only, the database runs on and its job keeps mailing. */
export function step2(it, ctx, d, c, takes) {
  const S = c.s.step2, L = liveData(d.lang);
  const lines = L.linesOf(d.planted);
  const sum = lines.reduce((s, l) => s + Number(l.betrag_eur), 0);
  const word = (p) => WORDS[d.lang][p] ?? p;
  const webPart = (l) => l.posten === "Aufrufe";
  const web = box(it, "web", { x: 0, y: 10, w: 330, h: 120, cls: "w9-proj", label: S.web, k: 1, html: it({ id: "web-in", tag: "i", cls: "w9-proj__in", k: 5, fx: "dim", win: ".1,.5" }) });
  const paused = box(it, "pz", { x: 240, y: 26, w: 72, h: 72, cls: "w9-pause", k: 5, fx: "pop", win: "0,.4", html: "<i></i><i></i>" });
  const db = box(it, "db", { x: 370, y: 10, w: 520, h: 120, cls: "w9-proj w9-proj--db", label: S.db, k: 1 });
  const job = box(it, "job", { x: 760, y: 46, w: 110, h: 64, cls: "w9-job", label: d.values["planted.job"], k: 1 });
  const inbox = Array.from({ length: 4 }, (_, i) => box(it, `ib${i}`, { x: 960 + (i % 2) * 104, y: 34 + Math.floor(i / 2) * 76, w: 84, h: 56, cls: "w9-inbox", k: 1, win: stagger(i, 4, 0.3, 0.4) })).join("");
  const ibL = box(it, "ib-l", { x: 960, y: 0, label: S.inbox, k: 1 });
  // the bill lines of the planted app, one row each with its amount; the pause takes out the calls line only
  const RY = 150, RH = 34, RW = 600;
  const rows = lines.map((l, i) => box(it, `bl${i}`, { x: 0, y: RY + i * (RH + 6), w: RW, h: RH, cls: `w9-billline${webPart(l) ? " w9-billline--web" : ""}`, k: 4, out: webPart(l) ? 5 : undefined, outWin: "0,.35", fx: "fly", dx: 0, dy: -40, win: stagger(i, lines.length, 0, 0.5), html: `${fig(word(l.posten), "w9-billline__p")}${fig(`${formatNumber(l.betrag_eur, d.lang)} EUR`, "w9-billline__a")}` })).join("");
  if (Math.abs(sum - Number(d.values["cost.messeplaner_total"])) > 0.005) throw new Error("step2: the bill lines of the planted app do not add up to cost.messeplaner_total");
  const totalL = box(it, "tot", { x: RW + 40, y: RY + 40, label: `${d.fill("{{cost.messeplaner_total|num}}")} EUR`, cls: "w9-segv", k: 4, out: 5, win: ".5,1" });
  const afterL = box(it, "aft", { x: RW + 40, y: RY + 40, label: `${d.fill("{{messeplaner.after_pause_eur|num}}")} EUR`, cls: "w9-segv w9-segv--on", k: 5, win: ".35,.8" });
  const mails = Array.from({ length: 4 }, (_, i) => {
    const tx = 986 + (i % 2) * 104, ty = 50 + Math.floor(i / 2) * 76;
    return box(it, `ml${i}`, { x: tx, y: ty, w: 32, h: 24, cls: "w9-mail", k: 5, fx: "travel", dx: 815 - tx, dy: 66 - ty, win: stagger(i, 4, 0.3, 0.5) });
  }).join("");
  const mailWrap = it({ id: "mlw", tag: "div", cls: "w9-wrap", k: 5, fx: "fade", win: ".25,.32", html: mails });
  return { head: "", stage: stepFrame(it, d, c, takes, "step2", { words: stepWords(it, d, c, "step2"), drawing: web + db + job + ibL + inbox + paused + rows + totalL + afterL + mailWrap }) };
}

/* 13 · step 3: twelve action cards fly into four rings; the export and the CNAME hop over to the person's band. */
export function step3(it, ctx, d, c, takes) {
  const S = c.s.step3, v = d.values;
  const rings = ["read", "reversible", "delete", "access"];
  const ringOf = Object.fromEntries(rings.flatMap((r) => must(v[`actions.${r}`], `actions.${r}`).map((id) => [id, r])));
  const person = new Set(must(v["actions.person"], "actions.person"));
  const moved = new Set([v["actions.trap"], v["actions.cname"]]);
  const LW = 290, A = { y: 58 }, B = { y: 196 };
  const lane = (i) => i * LW;
  const head = rings.map((r, i) => box(it, `lh${i}`, { x: lane(i) + 10, y: 0, label: WORDS[d.lang][r], cls: "w9-lanehead", k: 1, win: stagger(i, 4, 0, 0.5) })).join("");
  const bands = box(it, "bA", { x: 0, y: A.y - 18, w: LW * 4 - 10, h: 128, cls: "w9-band", label: S.alone, k: 1 }) + box(it, "bB", { x: 0, y: B.y - 18, w: LW * 4 - 10, h: 128, cls: "w9-band w9-band--person", label: S.person, k: 1 });
  const sep = [1, 2, 3].map((i) => box(it, `sp${i}`, { x: lane(i) - 6, y: 30, w: 2, h: 288, cls: "w9-lanesep", k: 1 })).join("");
  const slot = (ringIdx, band, j) => ({ x: lane(ringIdx) + 16 + (j % 3) * 88, y: (band === "A" ? A.y + 10 : B.y + 10) + Math.floor(j / 3) * 52 });
  const count = {};
  const next = (r, band) => { const key = `${r}${band}`; count[key] = (count[key] ?? 0) + 1; return count[key] - 1; };
  const ids = Object.keys(ringOf).sort();
  const first = {};
  for (const id of ids) { const r = ringOf[id], band = person.has(id) && !moved.has(id) ? "B" : "A"; first[id] = slot(rings.indexOf(r), band, next(r, band)); }
  const cards = ids.map((id, i) => box(it, `c${id}`, { ...first[id], w: 78, h: 40, cls: `w9-act${moved.has(id) ? " w9-act--trap" : ""}${person.has(id) && !moved.has(id) ? " w9-act--person" : ""}`, label: id, k: 4, out: moved.has(id) ? 5 : undefined, outWin: "0,.2", fx: "fly", dx: 420 - first[id].x + 600, dy: -40, win: stagger(i, ids.length, 0, 0.45) })).join("");
  const hops = [...moved].map((id, i) => {
    const r = ringOf[id], to = slot(rings.indexOf(r), "B", next(r, "B"));
    const tag = id === v["actions.trap"] ? S.tagTrap : S.tagCname;
    return box(it, `h${id}`, { ...to, w: 78, h: 40, cls: "w9-act w9-act--person w9-act--trap", label: id, k: 5, fx: "move", dx: first[id].x - to.x, dy: first[id].y - to.y, win: `${r2(0.05 + i * 0.15)},${r2(0.7 + i * 0.15)}` }) +
      box(it, `ht${id}`, { x: to.x, y: to.y + 44, label: tag, cls: "w9-acttag", k: 5, win: ".6,1" });
  }).join("");
  return { head: "", stage: stepFrame(it, d, c, takes, "step3", { words: stepWords(it, d, c, "step3"), drawing: bands + head + sep + cards + hops }) };
}

/* 14 · step 4: fourteen steps shuffled; the wrong order opens a gap at the old name; sorted, the CNAME goes before both deletes. */
export function step4(it, ctx, d, c, takes) {
  const S = c.s.step4, L = liveData(d.lang), v = d.values;
  const order = must(v["order.example"], "order.example");
  const roleOf = Object.fromEntries(Object.entries(v).filter(([k]) => k.startsWith("order.id.")).map(([k, id]) => [id, k.slice("order.id.".length)]));
  const CW = 156, CH = 50, GX = 165;
  // the second row sits far enough down that a way-back label under a first-row card reads as that card's
  const pos = (j) => ({ x: (j % 7) * GX, y: Math.floor(j / 7) * 118 });
  const cls = (id) => `w9-stepc${id === v["order.cname_id"] ? " w9-stepc--cname" : ""}${id === v["order.db_delete_id"] || id === v["order.web_delete_id"] ? " w9-stepc--del" : ""}`;
  const face = (id) => `${fig(id, "w9-stepc__id")}${fig(must(S.short[roleOf[id]], `short label of ${roleOf[id]}`), "w9-stepc__t")}`;
  const shuffled = L.steps.map((s, j) => box(it, `s${s.id}`, { ...pos(j), w: CW, h: CH, cls: cls(s.id), html: face(s.id), k: 1, out: 5, outWin: "0,.25", fx: "pop", win: stagger(j, 14, 0, 0.4) })).join("");
  const sorted = order.map((id, j) => {
    const from = pos(L.steps.findIndex((s) => s.id === id)), to = pos(j);
    return box(it, `o${id}`, { ...to, w: CW, h: CH, cls: cls(id), html: face(id), k: 5, fx: "move", dx: from.x - to.x, dy: from.y - to.y, win: stagger(j, 14, 0, 0.6) });
  }).join("");
  const marked = must(v["rollback.marked"], "rollback.marked"), none = v["rollback.none"];
  const backs = marked.map((id, i) => { const p = pos(order.indexOf(id)); return box(it, `rb${id}`, { x: p.x, y: p.y + CH + 2, w: CW, label: S.back[roleOf[id]], cls: `w9-rb${id === none ? " w9-rb--none" : ""}`, k: id === none ? 7 : 6, fx: "pop", win: id === none ? "0,.5" : stagger(i, marked.length - 1, 0, 0.5) }); }).join("");
  // the takeover gap: the old name, a stranger approaching (wrong order), then one TTL and the stranger turns away
  const nameBox = box(it, "nm", { x: 690, y: 230, w: 300, h: 56, cls: "w9-name", label: v["planted.cname"], k: 1 });
  const stranger = box(it, "st", { x: 1010, y: 236, w: 44, h: 44, cls: "w9-stranger", k: 4, out: 5, outWin: ".3,.6", fx: "fly", dx: 160, dy: 0, win: ".3,1" });
  const away = box(it, "st2", { x: 1124, y: 236, w: 44, h: 44, cls: "w9-stranger w9-stranger--off", k: 5, fx: "move", dx: -114, dy: 0, win: ".55,1" });
  const ttl = box(it, "ttl", { x: 0, y: 252, w: 640, h: 14, cls: "w9-ttlbar", k: 5, fx: "line", win: ".35,.85" });
  const ttlL = box(it, "ttl-l", { x: 0, y: 274, label: d.fill(S.ttl), cls: "w9-ttll", k: 5, win: ".4,1" });
  return { head: "", stage: stepFrame(it, d, c, takes, "step4", { words: stepWords(it, d, c, "step4"), drawing: shuffled + sorted + backs + nameBox + stranger + away + ttl + ttlL, kKey: 7 }) };
}

/* 15 · step 5: seven differences, five fade, two stay; the report arrives every night while the heartbeat turns red. */
export function step5(it, ctx, d, c, takes) {
  const S = c.s.step5, L = liveData(d.lang), v = d.values;
  const matter = new Set(must(v["drift.matter_fields"], "drift.matter_fields"));
  const fields = [...v["drift.matter_fields"], ...must(v["drift.noise_fields"], "drift.noise_fields")];
  if (fields.length !== Number(v["drift.total"])) throw new Error("step5: the fields of the drawing are not drift.total");
  const rows = fields.map((f, i) => {
    const on = matter.has(f);
    const inner = on ? it({ id: `fm${i}`, tag: "i", cls: "w9-diff__mark", k: 5, fx: "pop", win: ".3,.8" }) : it({ id: `fd${i}`, tag: "i", cls: "w9-diff__veil", k: 5, fx: "pop", win: stagger(i, fields.length, 0, 0.5) });
    return box(it, `df${i}`, { x: 0, y: 10 + i * 43, w: 500, h: 36, cls: `w9-diff${on ? " w9-diff--on" : ""}`, k: 4, fx: "pop", win: stagger(i, fields.length, 0, 0.45), html: `${fig(f, "w9-diff__f fig-data")}${fig(`${S.live} ≠ ${S.repo}`, "w9-diff__lr")}${inner}` });
  }).join("");
  const nights = L.heartbeat;
  const NX = (i) => 590 + i * 41;
  const rep = nights.map((n, i) => box(it, `rp${i}`, { x: NX(i), y: 60, w: 34, h: 50, cls: `w9-night${n.bericht_gesendet === "true" ? " w9-night--sent" : ""}`, k: 4, fx: "pop", win: stagger(i, nights.length, 0, 0.4) })).join("");
  // the heartbeat shows its real colours from the first press; press 6 marks the first red night
  const hb = nights.map((n, i) => box(it, `hb${i}`, { x: NX(i), y: 160, w: 34, h: 50, cls: `w9-night w9-night--${n.ok === "false" ? "red" : "ok"}`, k: 4, fx: "pop", win: stagger(i, nights.length, 0.1, 0.4) })).join("");
  const red = nights.map((n, i) => (n.ok === "false" ? i : -1)).filter((i) => i >= 0);
  const reds = box(it, `rd${red[0]}`, { x: NX(red[0]) - 6, y: 154, w: 46, h: 62, cls: "w9-night w9-night--first", k: 6, fx: "pop" });
  const labels = box(it, "rp-l", { x: 590, y: 30, label: S.report, k: 4 }) + box(it, "hb-l", { x: 590, y: 130, label: S.beat, k: 4 });
  const first = nights[0].nacht, last = nights.at(-1).nacht;
  const dates = [[0, first], [red[0], v["drift.first_red"]], [nights.length - 1, last]].map(([i, iso], j) => box(it, `dt${j}`, { x: NX(i) - (j === 2 ? 40 : 0), y: 220, label: formatDay(iso, d.lang), cls: `w9-date${j === 1 ? " w9-date--on" : ""}`, k: j === 1 ? 6 : 4, win: j === 1 ? ".5,1" : ".5,1" })).join("");
  return { head: "", stage: stepFrame(it, d, c, takes, "step5", { words: stepWords(it, d, c, "step5"), drawing: rows + labels + rep + hb + reds + dates, kKey: 7 }) };
}
