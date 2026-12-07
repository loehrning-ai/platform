/**
 * The cover, slides 16 to 18 (limits, measured, take-home) and the thirteen appendix pages of the Workshop 09 deck.
 * Same rules as the other modules: every word is deck-copy.json, every number data.mjs, every fact kit-facts.json, every
 * answer line a recording.
 */
import { LIVE_PROMPTS } from "./prompts-map.mjs";
import { FILES, projectName } from "./slides-b.mjs";
import { expectInline } from "./slides-a.mjs";
import { liveData } from "./live-data.mjs";
import { WORDS } from "../kit-gen/placeholders.mjs";
import { art, box, claudeWindow, column, esc, fig, text } from "./parts.mjs";

/** The cover's one motion, in seconds (the globe turns to Germany; one light of eight lets go of its line and goes out). */
export const COVER_SECONDS = 4;

const r2 = (x) => x.toFixed(2);

/* 1 · cover: the globe family (engine canvas globe) in an ash panel; eight lights, one releases its DNS line and goes out. */
export function cover(it, ctx, d, c) {
  const S = c.s.cover;
  const left = [
    it({ id: "kick", tag: "p", cls: "w9-kick", zone: "kick", k: 0, fx: "fade", win: "0,.2", text: S.kick }),
    it({ id: "num", tag: "p", cls: "w9-num fig", zone: "num", k: 0, fx: "none", attrs: 'aria-hidden="true"', text: S.num }),
    it({ id: "title", tag: "h1", cls: "w9-title", zone: "title", k: 0, fx: "fade", win: ".08,.34", html: `${esc(S.title)}<span class="w9-subt">${esc(S.sub)}</span>` }),
    it({ id: "q", tag: "p", cls: "w9-cq", zone: "q", k: 0, fx: "fade", win: ".3,.6", text: S.q }),
  ].join("");
  // eight lights on one rail; the sixth one (index 5) holds a line to the DNS dot until the motion releases it
  const X = (i) => 70 + i * 86;
  const lights = Array.from({ length: 8 }, (_, i) => `<circle class="w9-light${i === 5 ? " w9-light--go" : ""}" cx="${X(i)}" cy="96" r="22"/>`).join("");
  const strip = `<svg class="w9-strip" viewBox="0 0 768 150" aria-hidden="true" focusable="false"><path class="w9-strip__rail" d="M40 96H738"/>${lights}<path class="w9-strip__line" d="M${X(5)} 74V30H700" pathLength="1"/><circle class="w9-strip__dns" cx="700" cy="30" r="12"/></svg>`;
  const panel = `<div class="w9-panel" aria-hidden="true"><canvas class="w9-globe" data-globe data-lat="40" data-speed="6" data-home="40" data-cx=".5" data-cy=".46" data-r=".44"></canvas>${strip}</div>`;
  return { raw: `<div class="w9-cover" data-seconds="${COVER_SECONDS}"><div class="w9-cover__l">${left}</div>${panel}</div>` };
}

/* 16 · limits: the bill shows cost, not use; an export without a restore test is no backup; a remainder on paper. */
export function limits(it, ctx, d, c) {
  const S = c.s.limits;
  const words = column(text(it, "a", S.a, { k: 1, out: 3, row: 1, cls: "w9-h" }) + text(it, "b", S.b, { k: 2, row: 2 }) + text(it, "c", S.c, { k: 3, row: 1, cls: "w9-ask" }));
  const bill = box(it, "bill", { x: 0, y: 40, w: 380, h: 300, cls: "w9-billcard w9-billcard--tall", label: "bill.csv", k: 1, fx: "pop", html: Array.from({ length: 5 }, (_, i) => `<i class="w9-billrow" style="top:${70 + i * 40}px;width:${[78, 64, 70, 52, 80][i]}%"></i>`).join("") });
  const use = box(it, "use", { x: 440, y: 40, w: 300, h: 300, cls: "w9-unknown", label: S.use, k: 1, fx: "pop", win: ".3,.8" });
  const exp = box(it, "exp", { x: 0, y: 400, w: 380, h: 150, cls: "w9-proj w9-proj--db", label: S.export, k: 2, fx: "pop" });
  const arrow = box(it, "arr", { x: 390, y: 472, w: 120, h: 4, cls: "w9-wire", k: 2, fx: "line", win: ".3,.6" });
  const back = box(it, "bk", { x: 520, y: 400, w: 220, h: 150, cls: "w9-hole", label: S.restore, k: 2, fx: "pop", win: ".5,1" });
  const slip = box(it, "slip", { x: 780, y: 220, w: 230, h: 120, cls: "w9-slip", label: S.paper, k: 3, fx: "fly", dx: 0, dy: 160 });
  return { head: "", stage: `${words}${art(bill + use + exp + arrow + back + slip, "w9-art--c")}` };
}

/* 17 · measured: the counts of the recording run, or "Noch nicht aufgezeichnet". */
export function measured(it, ctx, d, c, takes, m) {
  const S = c.s.measured;
  if (!m) {
    const words = column(text(it, "n", S.none, { k: 1, row: 1, cls: "w9-h" }) + text(it, "w", S.why, { k: 2, row: 2 }));
    const tray = box(it, "tray", { x: 0, y: 160, w: 360, h: 220, cls: "w9-tray", k: 1, fx: "pop" });
    const rows = Array.from({ length: 5 }, (_, i) => box(it, `r${i}`, { x: 420, y: 160 + i * 46, w: 400, h: 34, cls: "w9-trow w9-trow--empty", label: `${c.ui.step} ${i + 1}`, k: 2, fx: "fade", win: `${r2(i * 0.1)},${r2(0.5 + i * 0.1)}` })).join("");
    return { head: "", stage: `${words}${art(tray + rows, "w9-art--c")}` };
  }
  const words = column(text(it, "a", d.fill(S.a), { k: 1, out: 3, row: 1, cls: "w9-h" }) + text(it, "b", d.fill(S.b), { k: 2, row: 2 }));
  const rows = Array.from({ length: m.accepted }, (_, i) => box(it, `r${i}`, { x: 420, y: 100 + i * 46, w: 400, h: 34, cls: `w9-trow${i < m.matched ? " w9-trow--ok" : ""}`, label: i < m.matched ? S.ok : S.no, k: 2, fx: "fade", win: `${r2((i * 0.03) % 0.4)},${r2(0.55 + ((i * 0.03) % 0.4))}` })).join("");
  const tray = box(it, "tray", { x: 0, y: 160, w: 360, h: 220, cls: "w9-tray", k: 1, fx: "pop", html: Array.from({ length: m.rejected }, (_, i) => `<i style="left:${14 + (i % 8) * 40}px;top:${14 + Math.floor(i / 8) * 40}px"></i>`).join("") });
  return { head: "", stage: `${words}${art(tray + rows, "w9-art--c")}` };
}

/* 18 · take-home: the five columns of YOUR-APPS.md drop onto the sheet; the question of slide 2 comes back. */
export function takehome(it, ctx, d, c) {
  const S = c.s.takehome;
  const words = column(
    text(it, "a", S.a, { k: 1, out: 4, row: 1, cls: "w9-h" }) + text(it, "b", S.b, { k: 2, out: 4, row: 2 }) + text(it, "c", S.c, { k: 3, out: 4, row: 3 }) +
      it({ id: "q", tag: "p", cls: "focus w9-t w9-ask w9-focus", zone: "q", k: 4, fx: "type", attrs: 'style="grid-row:1"', html: esc(c.s.case.p) }),
  );
  const sheet = box(it, "sheet", { x: 0, y: 60, w: 1010, h: 520, cls: "w9-sheet", label: "YOUR-APPS.md", k: 1, fx: "pop" });
  const cols = c.ui.cols.map((h, i) => box(it, `col${i}`, { x: 20 + i * 196, y: 120, w: 184, h: 56, cls: "w9-colhead", html: fig(h), k: 2, fx: "fly", dx: 0, dy: -120, win: `${r2(i * 0.1)},${r2(0.6 + i * 0.08)}` })).join("");
  const rows = [0, 1, 2].map((r) => box(it, `row${r}`, { x: 20, y: 200 + r * 110, w: 970, h: 90, cls: "w9-yrow", k: 3, fx: "fade", win: `${r2(r * 0.15)},${r2(0.6 + r * 0.15)}` })).join("");
  const key = it({ id: "xp", tag: "div", cls: "w9-xp", zone: "xp", k: 5, fx: "pop", html: expectInline(d, c, "room.case") });
  return { head: "", stage: `${words}${art(sheet + cols + rows)}${key}` };
}

/* ─── the appendix ─── */
const heading = (it, str) => it({ id: "h", tag: "h2", cls: "headline w9-apph", zone: "h", k: 0, fx: "none", text: str });
const list = (it, items, cls = "") => it({ id: "list", tag: "div", cls: `w9-applist${cls ? ` ${cls}` : ""}`, zone: "list", k: 0, fx: "none", html: items.join("") });
const row = (str, attrs = "", mark = "") => `<p class="w9-t w9-approw"${attrs ? ` ${attrs}` : ""}>${esc(str)}${mark ? ` ${fig(mark, "w9-mark fig-data")}` : ""}</p>`;
const url = (str) => `<p class="fig fig-data w9-url">${esc(str)}</p>`;
/** A fact of kit-facts.json as a row: its own words, its id, its kind and its date (page date or the read date). */
const factRow = (d, c, id) => { const f = d.fact(id); return row(f[d.lang], `data-fact="${id}"`, `${id} · ${c.kind[f.kind] ?? f.kind} · ${d.factDate(id)}`); };

function quellen(it, ctx, d, c) {
  const A = c.appendix.quellen, C = d.facts.facts.case;
  const rows = C.sources.map((s) => `<div class="w9-src-row" data-source="${esc(s.id)}"><p class="w9-t w9-approw">${esc(s.role[d.lang])} · ${esc(s.outlet)}</p>${url(`${d.short(s.published)} · ${s.url}`)}</div>`);
  return { head: heading(it, A.h), stage: list(it, [...rows, row(C.honesty[d.lang], 'class="w9-honest"'), url(d.fill(A.read))]) };
}
function zahlen(it, ctx, d, c) {
  const A = c.appendix.zahlen, E = d.facts.facts.eurostat;
  const num = (v) => (d.lang === "de" ? String(v).replace(".", ",") : String(v));
  const head = `<p class="fig fig-data w9-eu-cols"><b>${esc(A.cols[0])}</b><b>${esc(A.cols[1])}</b></p>`;
  const rows = E.rows.map((r) => `<div class="w9-eu-row" data-fact="${esc(r.id)}"><p class="fig fig-data w9-eu-l">${esc(d.lang === "de" ? r.de.replace(/(\d)\.(\d)/g, "$1,$2") : r.en)}</p><p class="fig fig-data w9-eu-n"><b>${num(r.pct_10_49)} %</b><b>${num(r.pct_50_249)} %</b><span>${esc(A.survey)} ${r.survey}</span></p></div>`);
  return { head: heading(it, A.h), stage: list(it, [head, ...rows, row(E.closing[d.lang]), row(E.scope[d.lang]), url(d.fill(A.read))]) };
}
const factPage = (key) => (it, ctx, d, c) => {
  const A = c.appendix[key];
  return { head: heading(it, A.h), stage: list(it, [...A.ids.map((id) => factRow(d, c, id)), ...(A.note ? [row(A.note, 'class="w9-honest"')] : []), url(d.fill(A.read))]) };
};
function schluessel(it, ctx, d, c) {
  const A = c.appendix.schluessel, v = d.values, L = liveData(d.lang);
  const decision = (app) => (app === v["decision.close"] ? "close" : app === v["decision.pause"] ? "pause" : "keep");
  const trs = L.apps.map((app) => `<tr data-planted-row="${app === d.planted ? 1 : 0}"><td>${esc(app)}</td><td>${esc(String(v[`usage.active.${app}`]))}</td><td>${esc(d.fill(`{{cost.total.${app}|num}}`))}</td><td>${esc(d.fill(`{{cost.per_map.${app}|num}}`))}</td><td>${esc(WORDS[d.lang][decision(app)])}</td></tr>`);
  const table = `<table class="fig fig-data w9-keytab"><thead><tr>${A.cols.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${trs.join("")}</tbody></table>`;
  return { head: heading(it, A.h), stage: list(it, [table, url(`CNAME ${d.plantedName} · ${v["planted.target"]} · TTL ${v["planted.ttl"]}`)]) };
}
function fall2024(it, ctx, d, c) {
  const A = c.appendix.fall2024, R = d.facts.facts.caseReserve;
  const src = Object.fromEntries(R.sources.map((s) => [s.id, s]));
  const rows = R.facts.map((f) => `${row(f[d.lang], `data-fact="${f.id}"`)}${url(`${src[f.source].outlet} · ${d.short(src[f.source].published)} · ${src[f.source].url}`)}`);
  return { head: heading(it, A.h), stage: list(it, [...rows, row(R.honesty[d.lang], 'class="w9-honest"')]) };
}
const stepPage = (n) => (it, ctx, d, c, takes) => {
  const id = `step${n}`, take = takes[id];
  const win = claudeWindow(it, d, c, { id: "win", k: 0, file: LIVE_PROMPTS[id], prompt: d.prompt(id), files: FILES[id], take, label: take.label, none: !take.text, kStep: { prompt: 0, take: 0 }, project: projectName(d.lang) });
  const key = it({ id: "xp", tag: "div", cls: "w9-xp w9-xp--app", zone: "xp", k: 0, fx: "none", html: expectInline(d, c, `room.${id}`) });
  return { head: heading(it, c.appendix.step.h.replace("{n}", n)), stage: `<div class="w9-live w9-live--app"><div class="w9-live__win">${win}</div></div>${key}` };
};
function takesPage(it, ctx, d, c, takes, m) {
  const A = c.appendix.takes, S = c.s.measured;
  const first = Object.values(takes).find((t) => t.rec)?.rec;
  const rows = first
    ? [url(`${A.date}: ${first.recorded_at.slice(0, 10)} · ${A.model}: ${first.model}`), m ? row(d.fill(S.a)) : "", m ? row(d.fill(S.b)) : ""]
    : [row(S.none), row(A.how)];
  return { head: heading(it, A.h), stage: list(it, rows) };
}

export const APPENDIX = {
  quellen, zahlen, claude: factPage("claude"), schluessel, fall2024, dns: factPage("dns"), recht: factPage("recht"),
  step1: stepPage(1), step2: stepPage(2), step3: stepPage(3), step4: stepPage(4), step5: stepPage(5), takes: takesPage,
};
