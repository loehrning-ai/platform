/**
 * Slides 2 to 9 of the Workshop 09 deck: the real case, the invented company, the request, the host, the plan, the method,
 * the paper rule and the dated facts. Each body is a function of `it` (motion.mjs) and returns { head, stage }. Words come
 * from deck-copy.json (placeholders filled by data.mjs), numbers from the answer key, facts from kit-facts.json, the drawn
 * apps and their costs from the kit files (live-data.mjs). Art areas are 1020 x 774 px beside the 620 px text column.
 */
import { liveData } from "./live-data.mjs";
import { art, box, chip, column, esc, expectLine, fig, plantedText, stroke, svgLayer, tag, text } from "./parts.mjs";

const r2 = (x) => x.toFixed(2);
const stagger = (i, n, from = 0, span = 0.5) => `${r2(from + (i * (1 - from - span)) / Math.max(1, n - 1))},${r2(Math.min(1, from + span + (i * (1 - from - span)) / Math.max(1, n - 1)))}`;

/* 2 · the real case: a field of subdomains, one CNAME to a service; the service goes, the record stays, a stranger moves in. */
export function caseSlide(it, ctx, d, c) {
  const S = c.s.case, F = d.fill;
  const words = column(
    text(it, "h", F(S.h), { k: 1, row: 1, cls: "w9-h", fact: "F1" }) +
      text(it, "a", F(S.a), { k: 2, out: 5, row: 2 }) +
      text(it, "b", F(S.b), { k: 3, out: 5, row: 3, fact: "F2" }) +
      text(it, "c", F(S.c), { k: 4, out: 5, row: 4, fact: "F2" }) +
      text(it, "p", F(S.p), { k: 5, row: 2, fx: "type", cls: "w9-ask" }),
  );
  const cols = 8, rows = 4, gx = 66, gy = 66, x0 = 0, y0 = 70;
  const hot = { r: 1, c: cols - 1 };
  const dots = [];
  for (let r = 0; r < rows; r += 1) for (let i = 0; i < cols; i += 1) {
    const on = r === hot.r && i === hot.c;
    const n = r * cols + i;
    dots.push(box(it, `sd${n}`, { x: x0 + i * gx, y: y0 + r * gy, w: 30, h: 30, cls: `w9-sub${on ? " w9-sub--hot" : ""}`, k: 1, fx: "pop", win: stagger(n, rows * cols, 0, 0.4) }));
  }
  const hx = x0 + hot.c * gx + 30, hy = y0 + hot.r * gy + 15;
  const svc = { x: 700, y: hy - 90, w: 280, h: 180 };
  const subLabel = box(it, "sd-l", { x: 0, y: 20, label: S.subs, k: 1 });
  const cname = box(it, "cn", { x: hx + 6, y: hy - 2, w: svc.x - hx - 6, h: 4, cls: "w9-cname", k: 1, fx: "line", win: ".4,.9" });
  const cnLabel = box(it, "cn-l", { x: hx + 30, y: hy - 40, label: S.cname, k: 1, win: ".5,1" });
  const cnHot = box(it, "cn2", { x: hx + 6, y: hy - 4, w: svc.x - hx - 6, h: 8, cls: "w9-cname w9-cname--hot", k: 3, fx: "line" });
  // the service: appears at 1, dims at 2 (dim inside a box that is hidden until 1), its tag says it was given up
  const svcInner = it({ id: "svc-in", tag: "i", cls: "w9-svc__in", k: 2, fx: "dim" });
  const service = box(it, "svc", { ...svc, cls: "w9-svc", label: S.svc, k: 1, fx: "pop", win: ".2,.7", html: svcInner });
  const gone = box(it, "gone", { x: svc.x, y: svc.y + svc.h + 14, label: S.gone, k: 2, cls: "w9-gonel" });
  const foreign = box(it, "fr", { x: svc.x + 70, y: svc.y + 40, w: 140, h: 100, cls: "w9-foreign", label: S.foreign, k: 4, fx: "fly", dx: 260, dy: 360, win: ".05,.85" });
  // mail: packets leave the stranger's box through the old name into many inboxes (hidden until press 6)
  const inbox = Array.from({ length: 10 }, (_, i) => box(it, `ib${i}`, { x: i * 98, y: 560, w: 64, h: 44, cls: "w9-inbox", k: 6, fx: "pop", win: stagger(i, 10, 0.35, 0.4) })).join("");
  const ibLabel = box(it, "ib-l", { x: 0, y: 616, label: S.inbox, k: 6, win: ".4,1" });
  const packets = Array.from({ length: 5 }, (_, i) => {
    const tx = 17 + i * 196, ty = 571;
    // each packet leaves from the old subdomain (the trusted name the stranger now sends under), not from the box
    const sx = hx - 30, sy = hy - 11;
    return box(it, `pk${i}`, { x: tx, y: ty, w: 30, h: 22, cls: "w9-mail", k: 6, fx: "travel", dx: sx - tx, dy: sy - ty, win: stagger(i, 5, 0.05, 0.6) });
  }).join("");
  const mailWrap = it({ id: "mailw", tag: "div", cls: "w9-wrap", k: 6, fx: "fade", win: "0,.08", html: packets });
  const srcs = box(it, "srcs", { x: 0, y: 700, k: 1, html: `<div class="w9-sources">${[S.src1, S.src2, S.src3].map((s) => fig(F(s), "w9-src fig-data")).join("")}</div>` });
  return { head: "", stage: `${words}${art(subLabel + dots.join("") + cname + cnLabel + service + cnHot + gone + foreign + inbox + ibLabel + mailWrap + srcs)}` };
}

/* 3 · the invented company: eight apps, people flow in, one bill, the cost bars; messeplaner carries a near-top bar for 2 people. */
export function company(it, ctx, d, c) {
  const S = c.s.company, F = d.fill, L = liveData(d.lang);
  const words = column(
    text(it, "a", F(S.a), { k: 1, row: 1 }) + text(it, "b", F(S.b), { k: 2, row: 2 }) + chip(it, "pc", plantedText(d), { k: 4, row: 3 }) + text(it, "c", F(S.c), { k: 5, row: 4 }),
  );
  const total = (app) => Number(d.values[`cost.total.${app}`]);
  const max = Math.max(...L.apps.map(total));
  const W = 230, H = 150, G = 24;
  const pos = (i) => ({ x: (i % 4) * (W + G), y: 30 + Math.floor(i / 4) * 300 });
  const blocks = L.apps.map((app, i) => {
    const p = pos(i);
    const active = Number(d.values[`usage.active.${app}`]);
    const n = Math.min(6, active);
    const dots = Array.from({ length: n }, (_, j) => it({ id: `pp${i}-${j}`, tag: "i", cls: "w9-person", k: 1, fx: "travel", win: stagger(j, 6, 0.3, 0.5), attrs: `style="left:${18 + j * 32}px;top:20px;--dx:0px;--dy:-120px"` })).join("");
    return box(it, `ap${i}`, { ...p, w: W, h: H, cls: "w9-app", label: app, k: 1, fx: "pop", win: stagger(i, 8, 0, 0.35), html: dots });
  }).join("");
  const bars = L.apps.map((app, i) => {
    const p = pos(i), w = Math.max(6, Math.round((total(app) / max) * W));
    return box(it, `br${i}`, { x: p.x, y: p.y + H + 18, w, h: 18, cls: `w9-cost${app === d.planted ? " w9-cost--on" : ""}`, k: 3, fx: "line", win: stagger(i, 8, 0, 0.5) }) +
      box(it, `bv${i}`, { x: p.x, y: p.y + H + 42, label: `${F(`{{cost.total.${app}|num}}`)} EUR`, k: 3, win: stagger(i, 8, 0.3, 0.5), cls: "w9-costl" });
  }).join("");
  // press 3: one packet per app flies from bill.csv into its cost bar, then the bar draws
  const packets = L.apps.map((app, i) => {
    const p = pos(i), to = { x: p.x + 4, y: p.y + H + 22 };
    return it({ id: `pk${i}`, tag: "i", cls: "w9-pkt", k: 3, out: 4, fx: "arc", win: stagger(i, 8, 0, 0.45), attrs: `style="left:${to.x}px;top:${to.y}px;--dx:${170 - to.x}px;--dy:${690 - to.y}px;--lift:60px"` });
  }).join("");
  const mi = L.apps.indexOf(d.planted), mp = pos(mi);
  const ring = box(it, "ring", { x: mp.x - 10, y: mp.y - 10, w: W + 20, h: H + 20, cls: "w9-ringbox", k: 4, fx: "fly", dx: -240, dy: 0, attrs: "data-planted" });
  const bill = box(it, "bill", { x: 0, y: 650, w: 340, h: 96, cls: "w9-billcard", label: "bill.csv", k: 2, fx: "move", dy: 160, dx: 0, html: '<i class="w9-billcard__l"></i><i class="w9-billcard__l w9-billcard__l--2"></i>' });
  const third = { x: 820, y: 660 };
  const link = svgLayer(stroke(it, "tp-line", `M${mp.x + W / 2} ${mp.y + H + 84} V${third.y + 30} H${third.x}`, { k: 5, cls: "w9-stroke--acc" }), 1020, 774);
  const dot = box(it, "tp", { x: third.x, y: third.y, w: 60, h: 60, cls: "w9-third", k: 5, fx: "pop", win: ".55,1" });
  const dotL = box(it, "tp-l", { x: third.x - 40, y: third.y + 70, label: S.third, k: 5, win: ".6,1" });
  return { head: "", stage: `${words}${art(blocks + bars + packets + ring + bill + link + dot + dotL)}` };
}

/* 4 · the request: one message from the management, the bill docks beside it. */
export function request(it, ctx, d, c) {
  const S = c.s.request;
  const words = column(text(it, "a", S.a, { k: 1, row: 1 }) + text(it, "b", S.b, { k: 2, row: 2, cls: "w9-ask" }));
  const msg = box(it, "msg", { x: 40, y: 150, w: 560, h: 300, cls: "w9-msg", k: 1, fx: "fly", dx: 140, dy: 0, html: '<i class="w9-msg__av"></i><i class="w9-msg__l"></i><i class="w9-msg__l w9-msg__l--2"></i><i class="w9-msg__l w9-msg__l--3"></i>' });
  const ask = box(it, "msg-q", { x: 136, y: 300, w: 420, h: 60, cls: "w9-msg__q", k: 2, fx: "fade" });
  const bill = box(it, "bill", { x: 640, y: 150, w: 340, h: 420, cls: "w9-billcard w9-billcard--tall", label: "bill.csv", k: 3, fx: "move", dx: 360, dy: 0, html: Array.from({ length: 8 }, (_, i) => `<i class="w9-billrow" style="top:${70 + i * 40}px;width:${[78, 64, 70, 52, 80, 58, 66, 48][i]}%"></i>`).join("") });
  return { head: "", stage: `${words}${art(msg + ask + bill)}` };
}

/* 5 · the host: Tim types, the room writes; only invented files travel to Claude, your numbers stay under the lock. */
export function host(it, ctx, d, c) {
  const S = c.s.host;
  const words = column(text(it, "a", S.a, { k: 1, out: 4, row: 1 }) + text(it, "b", S.b, { k: 2, row: 2 }) + text(it, "c", S.c, { k: 3, row: 3 }) + text(it, "d", S.d, { k: 4, row: 1 }));
  const lap = box(it, "lap", { x: 0, y: 150, w: 300, h: 210, cls: "w9-dev", label: S.laptop, k: 1 });
  const cloud = box(it, "cld", { x: 700, y: 150, w: 300, h: 210, cls: "w9-dev w9-dev--cloud", label: S.claude, k: 1, win: ".2,.8" });
  const paper = box(it, "paper", { x: 330, y: 470, w: 330, h: 120, cls: "w9-slip", label: S.paper, k: 2, fx: "fly", dx: 0, dy: 140 });
  const wire = box(it, "wire", { x: 300, y: 254, w: 400, h: 3, cls: "w9-wire", k: 3, fx: "line", win: "0,.4" });
  const pk = [0, 1, 2].map((i) => box(it, `pk${i}`, { x: 730, y: 196 + i * 46, w: 150, h: 34, cls: "w9-pk", label: S.fake, k: 3, fx: "travel", dx: -690, dy: 0, win: stagger(i, 3, 0.2, 0.6) })).join("");
  const pkWrap = it({ id: "pkw", tag: "div", cls: "w9-wrap", k: 3, fx: "fade", win: "0,.1", html: pk });
  const lock = box(it, "lock", { x: 0, y: 420, w: 300, h: 150, cls: "w9-lock", k: 3, fx: "pop", win: ".5,1" });
  const mine = [0, 1].map((i) => box(it, `mn${i}`, { x: 20, y: 450 + i * 50, w: 200, h: 34, cls: "w9-pk w9-pk--mine", label: S.mine, k: 3, fx: "pop", win: stagger(i, 2, 0.55, 0.4) })).join("");
  const w8 = box(it, "w8", { x: 700, y: 470, w: 300, h: 120, cls: "w9-pointer", label: S.pointer, k: 4, fx: "pop" });
  return { head: "", stage: `${words}${art(lap + cloud + paper + wire + pkWrap + lock + mine + w8)}` };
}

/* 6 · the plan: five questions, each pulls its kit file into the centre; the previous file settles into the row. */
export function plan(it, ctx, d, c) {
  const S = c.s.plan;
  const qs = [S.q1, S.q2, S.q3, S.q4, S.q5];
  const words = column(text(it, "a", S.a, { k: 1, row: 1, cls: "w9-h" }) + qs.map((q, i) => text(it, `q${i}`, q, { k: i + 2, out: i < 4 ? i + 3 : undefined, row: 2, cls: "w9-ask" })).join(""));
  const files = c.ui.files5;
  const center = { x: 180, y: 160, w: 660, h: 220 };
  const slot = (i) => ({ x: i * 205, y: 560, w: 190, h: 120 });
  const cards = files.map((f, i) => {
    const k = i + 2, s = slot(i);
    const face = `<b class="w9-plan__n">${i + 1}</b>${f.split(" · ").map((n) => fig(n, "w9-plan__f")).join("")}`;
    const big = box(it, `pc${i}`, { ...center, cls: "w9-plancard", k, out: i < 4 ? k + 1 : undefined, fx: "fly", dx: 420, dy: 0, html: face, win: i ? ".3,1" : "" });
    const small = i < 4 ? box(it, `ps${i}`, { ...s, cls: "w9-plancard w9-plancard--s", k: k + 1, fx: "move", dx: center.x - s.x, dy: center.y - s.y, html: face, win: "0,.7" }) : "";
    return big + small;
  }).join("");
  const rail = box(it, "rail", { x: 0, y: 700, w: 1010, h: 3, cls: "w9-rail", k: 1, fx: "line" });
  return { head: "", stage: `${words}${art(rail + cards)}` };
}

/* 7 · the method: four rings by damage radius; the planted app sits in the middle; a person presses rings three and four. */
export function method(it, ctx, d, c) {
  const S = c.s.method;
  const words = column(
    text(it, "a", S.a, { k: 1, row: 1, cls: "w9-h" }) + chip(it, "pc", plantedText(d), { k: 2, row: 2 }) + text(it, "r", S.r, { k: 5, row: 3 }) + text(it, "s", S.s, { k: 6, row: 4 }),
  );
  const cx = 340, cy = 395, R = [100, 175, 250, 325];
  const rings = svgLayer(R.map((r, i) => stroke(it, `rg${i}`, `cx="${cx}" cy="${cy}" r="${r}"`, { k: 1, tag: "circle", cls: `w9-ring w9-ring--${i + 1}`, win: stagger(i, 4, 0, 0.45) })).join(""), 1020, 774);
  const labelY = [cy - 72, cy - 140, cy - 215, cy - 290];
  const labels = c.ui.rings.map((l, i) => box(it, `rl${i}`, { x: cx - 120, y: labelY[i], w: 240, label: l, cls: "w9-ringl", k: 1, win: stagger(i, 4, 0.3, 0.4) })).join("");
  const centre = box(it, "mid", { x: cx - 76, y: cy - 22, w: 152, h: 44, cls: "w9-midchip", label: d.planted, k: 2, fx: "pop", attrs: "data-planted" });
  const cardY = [cy + 38, cy + 117, cy + 192, cy + 267];
  const cards = S.cards.map((t, i) => box(it, `mc${i}`, { x: cx - 105, y: cardY[i], w: 210, h: 40, cls: `w9-mcard${i > 1 ? " w9-mcard--hard" : ""}`, label: t, k: i < 2 ? 3 : 4, fx: "fly", dx: 560, dy: -120, win: i % 2 ? ".25,1" : "0,.75" })).join("");
  const person = [2, 3].map((i) => box(it, `pm${i}`, { x: cx + 118, y: cardY[i] - 2, w: 44, h: 44, cls: "w9-person-mark", label: "", k: 5, fx: "pop", win: i === 2 ? "0,.6" : ".25,.85", html: '<i class="w9-person-mark__h"></i><i class="w9-person-mark__b"></i>' })).join("");
  const script = box(it, "sc", { x: 700, y: 230, w: 320, h: 320, cls: "w9-script", label: S.script, k: 6, fx: "pop", win: "0,.4" });
  const ticks = S.ticks.map((t, i) => box(it, `tk${i}`, { x: 715, y: 300 + i * 78, w: 290, h: 58, cls: "w9-tick-row", label: t, k: 6, fx: "pop", win: stagger(i, 3, 0.3, 0.35), html: '<i class="w9-tick-row__ok"></i>' })).join("");
  return { head: "", stage: `${words}${art(rings + labels + centre + cards + person + script + ticks)}` };
}

/* 8 · the paper rule: a paper line slides onto one line of expected.json. */
export function paper(it, ctx, d, c) {
  const S = c.s.paper;
  const KEY = "rows.actions";
  const words = column(text(it, "a", S.a, { k: 1, row: 1 }) + text(it, "b", S.b, { k: 2, row: 2 }) + text(it, "c", S.c, { k: 3, row: 3 }));
  const at = d.lines[KEY];
  const raw = d.key.text.split("\n");
  // only the one line the room checks
  const rows = [{ n: at, text: raw[at - 1].trim().replace(/,$/, "") }];
  const doc = rows.map((r) => `<li${r.n === at ? ` data-mark data-line-key="${KEY}"` : ""}><i>${r.n}</i><span>${esc(r.text)}</span></li>`).join("");
  const sheet = box(it, "doc", { x: 360, y: 90, w: 640, h: 140, cls: "doc w9-doc fig fig-data", k: 1, html: `<p class="doc__head">answers/expected.json</p><ol class="doc__lines">${doc}</ol>` });
  const bubble = box(it, "bub", { x: 0, y: 120, w: 320, h: 120, cls: "w9-bubble", label: "Claude", k: 2, fx: "fly", dx: 0, dy: 80, html: '<i class="w9-msg__l"></i><i class="w9-msg__l w9-msg__l--2"></i>' });
  const slip = box(it, "slip", { x: 0, y: 330, w: 320, h: 76, cls: "w9-slip", label: S.paper, k: 1, out: 3, fx: "fade" });
  const lineY = 90 + 62;
  const slipMove = box(it, "slip2", { x: 640, y: lineY - 2, w: 260, h: 40, cls: "w9-slip w9-slip--on", label: S.paper, k: 3, fx: "move", dx: -640, dy: 330 - (lineY - 2), win: ".05,.8" });
  const tick = box(it, "tick", { x: 920, y: lineY - 14, w: 64, h: 64, cls: "w9-tick", k: 3, fx: "pop", win: ".6,1", html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5l5 5 10-11" fill="none" stroke="currentColor" stroke-width="3"/></svg>' });
  const key = it({ id: "xp", tag: "div", cls: "w9-xp", zone: "xp", k: 4, fx: "pop", html: expectInline(d, c, KEY) });
  return { head: "", stage: `${words}${art(sheet + bubble + slip + slipMove + tick)}${key}` };
}
export const expectInline = (d, c, key) => `<p class="expect w9-expect" data-key-line="${d.lines[key]}" data-key="${key}"><span class="w9-expect__l">${esc(c.ui.expect)}: answers/expected.json, ${d.lang === "de" ? "Zeile" : "line"} ${d.lines[key]}</span><b class="w9-expect__v">${esc(d.values[key])}</b></p>`;

/* 9 · three dated facts: a paid database cannot pause and takes its backups along; a yes in chat stops at the lock; DNS out, one TTL, then delete. */
export function facts(it, ctx, d, c) {
  const S = c.s.facts, F = d.fill;
  const ids = S.ids;
  const words = column(
    text(it, "h", F(S.h), { k: 1, row: 1, cls: "w9-h" }) +
      text(it, "a", F(S.a), { k: 2, out: 3, row: 2, fact: ids[0].join(" ") }) +
      text(it, "b", F(S.b), { k: 3, out: 4, row: 2, fact: ids[1].join(" ") }) +
      text(it, "c", F(S.c), { k: 4, row: 2, fact: ids[2].join(" ") }),
  );
  const tags = (list) => `<div class="w9-tags">${list.map((id) => tag(id, d.factDate(id))).join("")}</div>`;
  const card = (i, k, out, inner) => box(it, `cd${i}`, { x: 20, y: 110, w: 960, h: 520, cls: "w9-card", k, out, fx: "pop", win: "0,.3", html: `<span class="fig w9-card__n">${i + 1} / 3</span>${inner}${tags(ids[i])}` });
  // 1: the database and its backups, struck through together
  const db = `<i class="w9-db" style="left:120px;top:120px"></i>${[0, 1, 2].map((j) => `<i class="w9-bk" style="left:${470 + j * 26}px;top:${150 - j * 18}px"></i>`).join("")}${fig(S.db, "w9-at", 'style="left:120px;top:330px"')}${fig(S.bk, "w9-at", 'style="left:470px;top:330px"')}${it({ id: "x1", tag: "i", cls: "w9-x", k: 2, fx: "line", win: ".55,.85", attrs: 'style="left:90px;top:225px;width:700px"' })}`;
  // 2: a "yes" from the chat flies at the lock and stops short of it
  const yes = `<i class="w9-lockbig" style="left:600px;top:110px"></i>${fig(S.deny, "w9-at", 'style="left:600px;top:340px"')}${it({ id: "yes", tag: "span", cls: "w9-yes", k: 3, fx: "fly", win: ".3,.9", attrs: 'style="left:330px;top:170px;--dx:-280px;--dy:40px"', html: esc(S.yes) })}`;
  // 3: the DNS line goes first (it was there), one TTL runs, then the resource dims
  const dns = `${fig("DNS", "w9-at", 'style="left:80px;top:120px"')}<i class="w9-dnsdot" style="left:90px;top:170px"></i>${it({ id: "dl", tag: "i", cls: "w9-dnsline", k: 0, out: 4, fx: "line", outWin: ".3,.5", attrs: 'style="left:140px;top:191px;width:420px"' })}${it({ id: "ttl", tag: "i", cls: "w9-ttl", k: 4, fx: "line", win: ".5,.78", attrs: 'style="left:140px;top:300px;width:420px"' })}${fig(S.ttl, "w9-at", 'style="left:140px;top:330px"')}<div class="w9-res" style="left:580px;top:120px">${it({ id: "res", tag: "i", cls: "w9-res__in", k: 4, fx: "dim", win: ".8,1" })}</div>`;
  const cards = card(0, 2, 3, db) + card(1, 3, 4, yes) + card(2, 4, undefined, dns);
  return { head: "", stage: `${words}${art(cards)}` };
}
