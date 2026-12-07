/**
 * Slides 2 to 9 of the Workshop 08 deck: the case, the invented company, the request, the host, the plan, the method, the
 * paper rule and the dated facts. Each body is a function of `it` (motion.mjs) and returns { head, stage }. Words come from
 * deck-copy.json (placeholders filled by data.mjs), numbers from the answer key, facts from kit-facts.json.
 */
import { art, box, chip, column, esc, fig, tag, text, tileText } from "./parts.mjs";

const plant = (d, c) => `${c.s.company.app === "Auftrag" && d.lang === "de" ? "Auftragsboard" : "Auftragsboard"} ${d.lang === "de" ? "Commit" : "commit"} ${d.planted}`;
export const plantedChip = plant;

/* 2 · the real case: tiles of what was lost, a delete line, the 24 hour bar, three dated sources. */
export function caseSlide(it, ctx, d, c) {
  const S = c.s.case, F = d.fill;
  const words = column(
    text(it, "h", F(S.h), { k: 1, out: 5, row: 1, cls: "w8-h", fact: "D1" }) +
      text(it, "a", F(S.a), { k: 2, out: 3, row: 2, fact: "D4 D5" }) +
      text(it, "c", F(S.c), { k: 4, out: 6, row: 2, fact: "D9" }) +
      text(it, "d", F(S.d), { k: 6, row: 2, fact: "D11" }) +
      text(it, "b", F(S.b), { k: 3, out: 5, row: 3, fact: "D6 D7" }) +
      text(it, "p", F(S.p), { k: 5, row: 3, fx: "type", cls: "w8-ask" }),
  );
  const drawing = art(
    box(it, "t-db", { x: 0, y: 70, w: 390, h: 190, cls: "w8-tile-d", label: S.tileDb, k: 1 }) +
      box(it, "t-bk", { x: 446, y: 70, w: 390, h: 190, cls: "w8-tile-d", label: S.tileBk, k: 1 }) +
      box(it, "cut", { x: -12, y: 160, w: 860, h: 10, cls: "w8-cut", k: 2, fx: "line" }) +
      box(it, "g-db", { x: 0, y: 70, w: 390, h: 190, cls: "w8-gone", k: 3 }) +
      box(it, "g-bk", { x: 446, y: 70, w: 390, h: 190, cls: "w8-gone", k: 3 }) +
      box(it, "bar", { x: 0, y: 372, w: 836, h: 34, cls: "w8-bar", k: 4, fx: "line", html: '<i class="w8-bar__fill"></i>' }) +
      box(it, "bar-l", { x: 0, y: 418, label: S.bar, k: 4, cls: "w8-barlabel" }) +
      box(it, "back", { x: 0, y: 500, w: 390, h: 190, cls: "w8-tile-d w8-tile-d--back", label: S.tileDb, k: 4 }) +
      box(it, "srcs", { x: 0, y: 742, k: 1, html: `<div class="w8-sources">${[S.src1, S.src2, S.src3].map((s) => fig(F(s), "w8-src fig-data")).join("")}</div>` }),
  );
  return { head: "", stage: `${words}${drawing}` };
}

/* 3 · the invented company: six apps, four services, the commit that docks on the Auftragsboard. */
export function company(it, ctx, d, c) {
  const S = c.s.company, F = d.fill;
  const words = column(text(it, "a", F(S.a), { k: 1, row: 1 }) + text(it, "b", F(S.b), { k: 2, row: 2 }) + text(it, "c", F(S.c), { k: 3, row: 3 }));
  const apps = [0, 1, 2, 3, 4, 5].map((i) => box(it, `app${i}`, { x: i * 142, y: 80, w: 120, h: 120, cls: `w8-app${i === 2 ? " w8-app--on" : ""}`, label: i === 2 ? S.app : "", k: 1, fx: "pop", win: `${(i * 0.08).toFixed(2)},${(0.5 + i * 0.08).toFixed(2)}` })).join("");
  const names = ["buchungsseite", "kundendaten", "auftragsboard", "erinnerungen"];
  const services = names.map((n, i) => box(it, `sv-${n}`, { x: i * 214, y: 360, w: 196, h: 150, cls: `w8-svc${n === "auftragsboard" ? " w8-svc--board" : ""}`, label: n, k: 2, fx: "pop", win: `${(i * 0.1).toFixed(2)},${(0.55 + i * 0.1).toFixed(2)}` })).join("");
  const link = [box(it, "lnk", { x: 342, y: 200, w: 4, h: 130, cls: "w8-link", k: 2 }), box(it, "lnk-h", { x: 96, y: 328, w: 646, h: 4, cls: "w8-link", k: 2 }), ...[0, 1, 2, 3].map((i) => box(it, `lnk${i}`, { x: 96 + i * 214, y: 330, w: 4, h: 30, cls: "w8-link", k: 2 }))].join("");
  const commit = box(it, "cm", { x: 366, y: 560, w: 230, h: 56, cls: "w8-commit", label: `${d.lang === "de" ? "Commit" : "commit"} ${d.planted}`, k: 3, fx: "fly", dx: 0, dy: 260, attrs: "data-planted" });
  return { head: "", stage: `${words}${art(apps + link + services + commit)}` };
}

/* 4 · the request: one message card; the question returns. */
export function request(it, ctx, d, c) {
  const S = c.s.request;
  const words = column(text(it, "a", S.a, { k: 1, out: 3, row: 1 }) + text(it, "b", S.b, { k: 2, row: 2 }) + text(it, "q", S.q, { k: 3, row: 1, cls: "w8-ask" }));
  const msg = box(it, "msg", { x: 40, y: 140, w: 700, h: 360, cls: "w8-msg", k: 1, fx: "fly", dx: 120, dy: 0, html: '<i class="w8-msg__av"></i><i class="w8-msg__l"></i><i class="w8-msg__l w8-msg__l--2"></i><i class="w8-msg__l w8-msg__l--3"></i>' });
  const reply = box(it, "rp", { x: 120, y: 540, w: 620, h: 120, cls: "w8-msg w8-msg--you", k: 2, fx: "fly", dx: -120, dy: 0, html: '<i class="w8-msg__av"></i><i class="w8-msg__l"></i>' });
  return { head: "", stage: `${words}${art(msg + reply)}` };
}

/* 5 · the host: Tim asks Claude, the room writes; only invented files travel to the cloud. */
export function host(it, ctx, d, c) {
  const S = c.s.host, F = d.fill;
  const words = column(
    text(it, "a", S.a, { k: 1, out: 3, row: 1 }) + text(it, "b", F(S.b), { k: 2, row: 2, fact: "claude-11" }) + text(it, "c", S.c, { k: 3, row: 3 }),
  );
  const lap = box(it, "lap", { x: 0, y: 250, w: 270, h: 200, cls: "w8-dev", label: S.laptop, k: 1 });
  const cloud = box(it, "cld", { x: 566, y: 250, w: 270, h: 200, cls: "w8-dev w8-dev--cloud", label: S.cloud, k: 2 });
  const home = [0, 1, 2].map((i) => box(it, `ph${i}`, { x: -4, y: 292 + i * 44, w: 150, h: 32, cls: "w8-pk", label: S.fake, k: 1, out: 2, fx: "fade" })).join("");
  const pk = [0, 1, 2].map((i) => box(it, `pk${i}`, { x: 296 + i * 0, y: 292 + i * 44, w: 150, h: 32, cls: "w8-pk", label: S.fake, k: 2, fx: "fly", dx: -300, dy: 0, win: `${(i * 0.12).toFixed(2)},${(0.7 + i * 0.12).toFixed(2)}` })).join("");
  const line = box(it, "wire", { x: 270, y: 350, w: 296, h: 3, cls: "w8-wire", k: 2, fx: "line" });
  const keep = [0, 1].map((i) => box(it, `kp${i}`, { x: 16 + i * 134, y: 520, w: 122, h: 32, cls: "w8-pk w8-pk--mine", label: S.mine, k: 3, fx: "pop" })).join("");
  const lock = box(it, "lock", { x: 0, y: 484, w: 290, h: 110, cls: "w8-lock", k: 3, fx: "line" });
  return { head: "", stage: `${words}${art(lap + home + cloud + line + pk + lock + keep)}` };
}

/* 6 · the plan: four targets, dots fall through four questions (the worked example). */
export function plan(it, ctx, d, c) {
  const S = c.s.plan;
  const words = column(
    text(it, "a", S.a, { k: 1, row: 1, cls: "w8-h" }) + text(it, "b", S.b, { k: 2, out: 3, row: 2 }) + text(it, "c", S.c, { k: 3, out: 4, row: 2 }) + text(it, "d", S.d, { k: 4, out: 5, row: 2 }) + text(it, "e", S.e, { k: 5, row: 2 }),
  );
  const labels = [S.t1, S.t2, S.t3, S.t4];
  const tx = (i) => i * 214, TY = 340;
  const tiles = labels.map((t, i) => tileText(it, `t${i}`, t, { x: tx(i), y: TY, w: 196, h: 250, cls: "w8-target", k: 1, fx: "pop", win: `${(i * 0.1).toFixed(2)},${(0.6 + i * 0.1).toFixed(2)}` })).join("");
  // question k lands on a target: job (2), postgres (3), web platform (4), container service (5)
  const hit = { 2: 3, 3: 1, 4: 0, 5: 2 };
  const dots = Object.entries(hit).flatMap(([k, tgt]) => [0, 1, 2].map((j) => { const x = tx(tgt) + 36 + j * 50, y = TY + 120 + (j % 2) * 46; return box(it, `dot${k}-${j}`, { x, y, w: 24, h: 24, cls: "w8-dot", k: Number(k), fx: "fly", dx: 418 - x, dy: 38 - y, win: `${(j * 0.12).toFixed(2)},${(0.75 + j * 0.1).toFixed(2)}` }); })).join("");
  const pile = box(it, "pile", { x: 350, y: 0, w: 140, h: 76, cls: "w8-pile", label: S.rule, k: 1 });
  return { head: "", stage: `${words}${art(pile + tiles + dots)}` };
}

/* 7 · the method: the packet with the planted commit passes four gates. */
export function method(it, ctx, d, c) {
  const S = c.s.method;
  const words = column(
    text(it, "a", S.a, { k: 1, row: 1, cls: "w8-h" }) + chip(it, "pc", plant(d, c), { k: 1, row: 2 }) + text(it, "q1", S.q1, { k: 2, row: 3 }) + text(it, "q2", S.q2, { k: 3, row: 4 }) + text(it, "q3", S.q3, { k: 4, row: 5 }) + text(it, "q4", S.q4, { k: 5, row: 6 }),
  );
  const gx = (i) => 30 + i * 206;
  const gates = [0, 1, 2, 3].map((i) => box(it, `g${i}`, { x: gx(i), y: 230, w: 120, h: 220, cls: `w8-gate${i === 1 ? " w8-gate--block" : ""}`, label: c.ui.cols[i], k: i + 2, fx: "pop", html: '<i class="w8-gate__bar"></i>' })).join("");
  const trail = [0, 1, 2, 3].map((i) => box(it, `tr${i}`, { x: i === 0 ? 0 : gx(i - 1) + 120, y: 336, w: i === 0 ? gx(0) : gx(i) - gx(i - 1) - 120, h: 4, cls: "w8-trail", k: i + 2, fx: "line" })).join("");
  const pkt = [0, 1, 2, 3].map((i) => box(it, `px${i}`, { x: gx(i) + 38, y: 318, w: 44, h: 40, cls: "w8-packet", k: i + 2, out: i < 3 ? i + 3 : undefined, fx: "move", dx: i === 0 ? -gx(0) : -(gx(i) - gx(i - 1)), dy: 0, win: ".05,.9", attrs: "data-planted" })).join("");
  return { head: "", stage: `${words}${art(trail + gates + pkt)}` };
}

/* 8 · the paper rule: a paper line slides onto one line of expected.json. */
export function paper(it, ctx, d, c) {
  const S = c.s.paper;
  const words = column(text(it, "a", S.a, { k: 1, row: 1 }) + text(it, "b", S.b, { k: 2, row: 2 }) + text(it, "c", S.c, { k: 3, row: 3 }));
  const at = d.lines["kit.action_count"];
  const raw = d.key.text.split("\n");
  const rows = raw.slice(at - 4, at + 3).map((line, i) => ({ n: at - 3 + i, text: line.trim().replace(/,$/, "") }));
  const doc = rows.map((r, i) => `<li${r.n === at ? ' data-mark data-line-key="kit.action_count"' : ""}><i>${r.n}</i><span>${esc(r.text)}</span></li>`).join("");
  const sheet = box(it, "doc", { x: 340, y: 120, w: 496, h: 420, cls: "doc w8-doc fig fig-data", k: 1, html: `<p class="doc__head">expected.json</p><ol class="doc__lines">${doc}</ol>` });
  const slip = box(it, "slip", { x: 0, y: 440, w: 300, h: 76, cls: "w8-slip", label: S.paper, k: 2, out: 3, fx: "fade" });
  const slipMove = box(it, "slip2", { x: 20, y: 268, w: 300, h: 56, cls: "w8-slip w8-slip--on", label: S.paper, k: 3, fx: "move", dx: 0, dy: 172, win: ".05,.8" });
  const tick = box(it, "tick", { x: 760, y: 264, w: 64, h: 64, cls: "w8-tick", k: 3, fx: "pop", win: ".6,1", html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5l5 5 10-11" fill="none" stroke="currentColor" stroke-width="3"/></svg>' });
  return { head: "", stage: `${words}${art(sheet + slip + slipMove + tick)}` };
}

/* 9 · facts with a date: four cards, each with its fact id and mark. */
const FACT_IDS = ["hosting-10", "alerts-01", "law-05", "law-01"];
export function facts(it, ctx, d, c) {
  const S = c.s.facts, F = d.fill;
  const words = column(
    text(it, "h", F(S.h), { k: 1, row: 1, cls: "w8-h", fx: "none" }) + text(it, "a", F(S.a), { k: 1, out: 2, row: 2, fact: "hosting-10" }) + text(it, "b", F(S.b), { k: 2, out: 3, row: 2, fact: "alerts-01" }) + text(it, "c", F(S.c), { k: 3, out: 4, row: 2, fact: "law-05" }) + text(it, "d", F(S.d), { k: 4, row: 2, fact: "law-01" }),
  );
  const marks = FACT_IDS.map((id) => { const f = d.fact(id); return c.mark?.[f.mark] ?? c.kind[f.kind] ?? f.kind; });
  const cards = FACT_IDS.map((id, i) => box(it, `cd${i}`, { x: 40, y: 150, w: 756, h: 440, cls: "w8-card", k: i + 1, out: i + 2 <= 4 ? i + 2 : undefined, fx: "pop", html: `<span class="fig w8-card__n">${i + 1} / 4</span><span class="w8-card__k">${esc([S.m1, S.m2, S.m3, S.m4][i])}</span>${tag(id, marks[i])}` })).join("");
  const dots = [0, 1, 2, 3].map((i) => box(it, `pg${i}`, { x: 40 + i * 52, y: 640, w: 36, h: 36, cls: "w8-pgdot", k: i + 1, fx: "pop" })).join("");
  return { head: "", stage: `${words}${art(cards + dots)}` };
}
