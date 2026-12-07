/**
 * The cover, slides 16 to 18 (limits, measured, take-home) and the thirteen appendix pages of the Workshop 08 deck.
 * Same rules as the other modules: every word is deck-copy.json, every number data.mjs, every answer line a recording.
 */
import { LIVE_PROMPTS } from "./prompts-map.mjs";
import { FILES } from "./slides-b.mjs";
import { art, box, claudeWindow, column, esc, fig, text } from "./parts.mjs";

/** The cover's one motion, in seconds (the globe rolls in, the change passes the gate). */
export const COVER_SECONDS = 4;

/* 1 · cover: the globe family (engine canvas globe) in a beacon panel; one change passes a gate; the numeral stays still. */
export function cover(it, ctx, d, c) {
  const S = c.s.cover;
  const left = [
    it({ id: "kick", tag: "p", cls: "w8-kick", zone: "kick", k: 0, fx: "fade", win: "0,.2", text: S.kick }),
    it({ id: "num", tag: "p", cls: "w8-num fig", zone: "num", k: 0, fx: "none", attrs: 'aria-hidden="true"', text: S.num }),
    it({ id: "title", tag: "h1", cls: "w8-title", zone: "title", k: 0, fx: "fade", win: ".08,.34", text: S.title }),
    it({ id: "q", tag: "p", cls: "w8-cq", zone: "q", k: 0, fx: "fade", win: ".3,.6", text: S.q }),
  ].join("");
  const gate = `<svg class="w8-gate-svg" viewBox="0 0 768 140" aria-hidden="true" focusable="false"><path class="w8-gate-track" d="M20 96H748"/><path class="w8-gate-post" d="M470 96V34M560 96V34M464 34H566"/></svg>`;
  const panel = `<div class="w8-panel" aria-hidden="true"><canvas class="w8-globe" data-globe data-lat="42" data-speed="7" data-home="64" data-cx=".5" data-cy=".5" data-r=".47"></canvas>${gate}<i class="w8-sq"></i></div>`;
  return { raw: `<div class="w8-cover" data-seconds="${COVER_SECONDS}"><div class="w8-cover__l">${left}</div>${panel}</div>` };
}

/* 16 · limits: the gate stands open, one dot is missing; the neighbour workshop is one sentence. */
export function limits(it, ctx, d, c) {
  const S = c.s.limits;
  const words = column(text(it, "a", S.a, { k: 1, out: 3, row: 1, cls: "w8-h" }) + text(it, "b", S.b, { k: 2, row: 2 }) + text(it, "c", S.c, { k: 3, row: 1, cls: "w8-ask" }));
  const dots = Array.from({ length: 9 }, (_, i) => box(it, `d${i}`, { x: 40 + i * 84, y: 300, w: 56, h: 56, cls: `w8-dotc${i === 5 ? " w8-dotc--gone" : ""}`, k: 1, fx: "pop", win: `${(i * 0.06).toFixed(2)},${(0.5 + i * 0.06).toFixed(2)}` })).join("");
  const post = [0, 1].map((i) => box(it, `gp${i}`, { x: 300 + i * 200, y: 110, w: 18, h: 170, cls: "w8-post", k: 1, fx: "grow" })).join("");
  const lintel = box(it, "gl", { x: 292, y: 100, w: 234, h: 18, cls: "w8-post w8-post--lintel", k: 2, fx: "line" });
  const hole = box(it, "hole", { x: 40 + 5 * 84 - 6, y: 294, w: 68, h: 68, cls: "w8-hole", k: 3, fx: "pop" });
  return { head: "", stage: `${words}${art(post + lintel + dots + hole, "w8-art--c")}` };
}

/* 17 · measured: the counts of the recording run, or "Noch nicht aufgezeichnet". */
export function measured(it, ctx, d, c, takes, m) {
  const S = c.s.measured;
  if (!m) {
    const words = column(text(it, "n", S.none, { k: 1, row: 1, cls: "w8-h" }));
    const tray = box(it, "tray", { x: 0, y: 160, w: 360, h: 220, cls: "w8-tray", k: 1, fx: "pop" });
    const rows = Array.from({ length: 5 }, (_, i) => box(it, `r${i}`, { x: 420, y: 160 + i * 46, w: 400, h: 34, cls: "w8-trow w8-trow--empty", k: 2, fx: "fade", win: `${(i * 0.1).toFixed(2)},${(0.5 + i * 0.1).toFixed(2)}` })).join("");
    return { head: "", stage: `${words}${art(tray + rows, "w8-art--c")}` };
  }
  const words = column(text(it, "a", d.fill(S.a), { k: 1, out: 3, row: 1, cls: "w8-h" }) + text(it, "b", d.fill(S.b), { k: 2, row: 2 }));
  const rows = Array.from({ length: m.accepted }, (_, i) => box(it, `r${i}`, { x: 420, y: 100 + i * 46, w: 400, h: 34, cls: `w8-trow${i < m.matched ? " w8-trow--ok" : ""}`, label: i < m.matched ? S.ok : S.no, k: 2, fx: "fade", win: `${((i * 0.03) % 0.4).toFixed(2)},${(0.55 + ((i * 0.03) % 0.4)).toFixed(2)}` })).join("");
  const tray = box(it, "tray", { x: 0, y: 160, w: 360, h: 220, cls: "w8-tray", k: 1, fx: "pop", html: Array.from({ length: m.rejected }, (_, i) => `<i style="left:${14 + (i % 8) * 40}px;top:${14 + Math.floor(i / 8) * 40}px"></i>`).join("") });
  return { head: "", stage: `${words}${art(tray + rows, "w8-art--c")}` };
}

/* 18 · take-home: four question cards slide onto the sheet of the participant's own services. */
export function takehome(it, ctx, d, c) {
  const S = c.s.takehome;
  const words = column(text(it, "a", S.a, { k: 1, out: 4, row: 1, cls: "w8-h" }) + text(it, "b", S.b, { k: 2, out: 3, row: 2 }) + text(it, "c", S.c, { k: 3, row: 2 }) + text(it, "q", S.q, { k: 4, row: 1, cls: "w8-ask" }));
  const sheet = box(it, "sheet", { x: 40, y: 80, w: 780, h: 560, cls: "w8-sheet", label: "YOUR-SERVICES.md", k: 1, fx: "pop" });
  const heads = c.ui.cols.map((t) => fig(t));
  const cols = heads.map((h, i) => box(it, `col${i}`, { x: 60 + i * 190, y: 150, w: 170, h: 40, cls: "w8-colhead", html: h, k: 2, fx: "fly", dx: 0, dy: -120, win: `${(i * 0.1).toFixed(2)},${(0.6 + i * 0.1).toFixed(2)}` })).join("");
  const rows = [0, 1, 2, 3].map((r) => box(it, `row${r}`, { x: 60, y: 210 + r * 100, w: 740, h: 76, cls: "w8-yrow", label: `${S.own} ${r + 1}`, k: 2, fx: "fade", win: `${(0.3 + r * 0.1).toFixed(2)},${(0.8 + r * 0.05).toFixed(2)}` })).join("");
  return { head: "", stage: `${words}${art(sheet + cols + rows)}` };
}

/* ─── the appendix ─── */
const KIND = (c, k) => c.kind[k] ?? k;
const heading = (it, str) => it({ id: "h", tag: "h2", cls: "headline w8-apph", zone: "h", k: 0, fx: "none", text: str });
const list = (it, items, cls = "") => it({ id: "list", tag: "div", cls: `w8-applist${cls ? ` ${cls}` : ""}`, zone: "list", k: 0, fx: "none", html: items.join("") });
const row = (str, attrs = "", mark = "") => `<p class="w8-t w8-approw"${attrs ? ` ${attrs}` : ""}>${esc(str)}${mark ? ` ${fig(mark, "w8-mark")}` : ""}</p>`;

function quellen(it, ctx, d, c) {
  const A = c.appendix.quellen, S = d.facts.facts.case.sources;
  const rows = S.map((s) => `<div class="w8-src-row" data-source="${esc(s.id)}"><p class="w8-t w8-approw">${esc(s.role?.[d.lang] ?? s.title)}${s.outlet ? ` · ${esc(s.outlet)}` : ""}</p><p class="fig fig-data w8-url">${esc(s.published ? `${d.short(s.published)} · ` : "")}${esc(s.url)}</p></div>`);
  const body = list(it, [...rows, `<p class="fig fig-data w8-url">${esc(A.redirect)}</p>`, row(d.fill(A.read)), row(A.honest, 'class="w8-honest"')]);
  return { head: heading(it, A.h), stage: body };
}
function zahlen(it, ctx, d, c) {
  const A = c.appendix.zahlen, E = d.facts.facts.eurostat;
  const num = (v) => (d.lang === "de" ? String(v).replace(".", ",") : String(v));
  const rows = E.rows.map((r) => `<div class="w8-eu-row" data-fact="${esc(r.id)}"><p class="w8-t w8-approw">${esc(r[d.lang])}</p><p class="fig fig-data w8-eu-n"><b>${num(r.pct_10_49)} %</b><b>${num(r.pct_50_249)} %</b><span>${esc(A.survey)} ${r.survey}, ${esc(A.ref)} ${r.reference}</span></p></div>`);
  const head = `<p class="fig fig-data w8-eu-cols"><b>${esc(A.cols[0])}</b><b>${esc(A.cols[1])}</b></p>`;
  return { head: heading(it, A.h), stage: list(it, [head, ...rows, row(E.closing[d.lang]), `<p class="fig fig-data w8-url">${esc(A.proxy)}</p>`, `<p class="fig fig-data w8-url">${esc(d.fill(A.read))}</p>`]) };
}
function claude(it, ctx, d, c) {
  const A = c.appendix.claude;
  const rows = A.rows.map(([id, t]) => row(t, `data-fact="${id}"`, `${id} ${KIND(c, d.fact(id).kind)}`));
  return { head: heading(it, d.fill(A.h)), stage: list(it, rows) };
}
function schluessel(it, ctx, d, c) {
  const A = c.appendix.schluessel, v = d.values;
  const services = ["buchungsseite", "kundendaten", "auftragsboard", "erinnerungen"];
  const trs = services.map((s) => `<tr data-planted-row="${s === "auftragsboard" ? 1 : 0}"><td>${esc(s)}</td><td>${esc(A.ziel[v[`zielkarte.${s}.ziel`]])}</td><td>${esc(A.region[v[`zielkarte.${s}.region`]])}</td><td>${esc(A.trigger[v[`zielkarte.${s}.trigger`]])}</td></tr>`);
  const table = `<table class="fig fig-data w8-keytab"><thead><tr>${A.cols.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${trs.join("")}</tbody></table>`;
  return { head: heading(it, A.h), stage: list(it, [table]) };
}
function fall2017(it, ctx, d, c) {
  const A = c.appendix.fall2017, G = d.facts.facts.case2017.facts;
  const rows = A.ids.map((id) => { const f = G.find((g) => g.id === id); if (!f) throw new Error(`appendix: case2017 fact ${id} missing`); return row(f[d.lang], `data-fact="${id}"`); });
  return { head: heading(it, A.h), stage: list(it, [...rows, `<p class="fig fig-data w8-url">${esc(A.src)}</p>`]) };
}
function windows(it, ctx, d, c) {
  const A = c.appendix.windows;
  return { head: heading(it, A.h), stage: list(it, [row(A.p1), row(A.p2), row(d.fill(A.p3), 'data-fact="claude-07"')]) };
}
function recht(it, ctx, d, c) {
  const A = c.appendix.recht;
  const rows = A.rows.map(([id, t, m]) => row(t, `data-fact="${id}"`, m));
  return { head: heading(it, d.fill(A.h)), stage: list(it, [...rows, row(A.note, 'class="w8-honest"')]) };
}
const stepPage = (n) => (it, ctx, d, c, takes) => {
  const id = `step${n}`, take = takes[id];
  const win = claudeWindow(it, d, c, { id: "win", k: 0, file: LIVE_PROMPTS[id], prompt: d.prompt(id), files: FILES[id], take, label: take.label, none: !take.text, kStep: { prompt: 0, take: 0 } });
  const key = it({ id: "xp", tag: "div", cls: "w8-xp w8-xp--app", zone: "xp", k: 0, fx: "none", html: `<p class="expect w8-expect" data-key-line="${d.lines[`room.${id}`]}" data-key="room.${id}"><span class="w8-expect__l">${esc(c.ui.expect)}: answers/expected.json, ${d.lang === "de" ? "Zeile" : "line"} ${d.lines[`room.${id}`]}</span><b class="w8-expect__v">${esc(d.values[`room.${id}`])}</b></p>` });
  return { head: heading(it, c.appendix.step.h.replace("{n}", n)), stage: `<div class="w8-live w8-live--app"><div class="w8-live__win">${win}</div></div>${key}` };
};
function takesPage(it, ctx, d, c, takes, m) {
  const A = c.appendix.takes, S = c.s.measured;
  const first = Object.values(takes).find((t) => t.rec)?.rec;
  const rows = first
    ? [`<p class="fig fig-data w8-url">${esc(A.date)}: ${esc(first.recorded_at.slice(0, 10))} · ${esc(A.model)}: ${esc(first.model)}</p>`, m ? row(d.fill(S.a)) : "", m ? row(d.fill(S.b)) : ""]
    : [row(S.none)];
  return { head: heading(it, A.h), stage: list(it, rows) };
}

export const APPENDIX = { quellen, zahlen, claude, schluessel, fall2017, windows, recht, step1: stepPage(1), step2: stepPage(2), step3: stepPage(3), step4: stepPage(4), step5: stepPage(5), takes: takesPage };
