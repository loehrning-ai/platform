/**
 * Slides 1 to 9: the cover, the real case, the invented shop and its question, the room's setup, the plan, the sources, the
 * eight tools and the paper. Every slide body is a function of (it, ctx, d, c, takes) and returns { head, stage }.
 */
import { esc, fill } from "./motion.mjs";
import { at, claudeWindow, glyph, slip, kitLine, world } from "./parts.mjs";
import { SOURCES_TOTAL, TOOLS_GRID, TOOLS_SLIP, ladder, toolAt } from "./views.mjs";
import { roomSheet } from "./slides-b.mjs";
import { globe } from "./globe.mjs";
import { num } from "./data.mjs";

const T = (d) => (s) => fill(s, d.vars);
const hd = (it, text, o = {}) => it({ id: "h", tag: "h2", cls: `headline${o.cls ? ` ${o.cls}` : ""}`, zone: o.zone ?? "h", k: o.k ?? 0, out: o.out, fx: o.fx ?? "fade", text });
const SD = 46, X1 = 83 * 15;
/** The cover's one motion, in seconds (the globe rolls in, the routes draw, the parcels travel, the root drops). */
export const COVER_SECONDS = 8;
/** The plate's name at the left end of its terrain, knocked out of what lies behind. */
export const plate = (it, cty, k = 0, o = {}) => at(it, { c: cty, x: 0, hy: o.hy ?? 0.5, dx: -14, ...(o.at ?? {}) }, { id: `p${cty}`, k, out: o.out, cls: "w07-plate fig", zone: `p${cty}`, ax: 1, ay: 0.5, text: cty });
/** The seal on Austria's plate: its label sits on the seal's top, knocked out. */
export const sealLabel = (it, c, k = 0, out, o = {}) => at(it, o.front ? { c: "AT", x: X1 / 2, hy: 1.12, y: 12 } : { c: "AT", x: 640, hy: 1.12, y: 12, zf: "mid" }, { id: "seal", k, out, cls: "w07-lb w07-lb--seal", zone: "seal", ax: 0.5, ay: 0.5, attrs: `role="img" aria-label="${esc(c.s.sivec.seal)}"`, html: glyph("lock", "w07-seal__g") });

/* 1 · cover: the whole globe in its panel, three routes, the German parcels slow down, one root into the strata band */
export function cover(it, ctx, d, c) {
  const S = c.s.cover, t = T(d), g = globe(d.strata);
  const stage = `<div class="w07-cover" data-seconds="${COVER_SECONDS}" data-centre="${g.centre}">
<p class="cv-caps fig">${esc(t(S.caps))}</p>
<p class="cv-num" aria-hidden="true">${esc(d.vars.num)}</p>
<h1 class="cv-title">${esc(S.title)}</h1>
<div class="cv-panel">${g.svg}<p class="cv-sk fig" style="left:${g.skopje[0] + 16}px;top:${g.skopje[1] - 14}px">${esc(d.vars.city)}</p></div>
<i class="w07-drive" data-step="0" data-fx="none" data-ease="linear" aria-hidden="true"></i>
</div>`;
  return { head: "", stage };
}

/* 2 · Cloudflare, 18.11.2025: two timelines on one time scale; the cause came first, 15 minutes earlier, and was one file */
const CF = { t0: 10 * 60 + 50, t1: 12 * 60 + 5, x0: 160, x1: 1440, yUp: 520, yLo: 860, bad: 380, good: 500, lim: 1856 };
const FILE = { x: 1600, w: 100, unit: 1.54 };
const tx = (min) => Math.round(CF.x0 + ((min - CF.t0) / (CF.t1 - CF.t0)) * (CF.x1 - CF.x0));
export function cloudflare(it, ctx, d, c) {
  const S = c.s.cloudflare, t = T(d);
  const [ch, cm] = d.vars.cfChange.split(":").map(Number), change = ch * 60 + cm, [sh, sm] = d.vars.cfStart.split(":").map(Number), start = sh * 60 + sm, dy = CF.yLo - CF.yUp;
  const pinX = tx(change), fileX = FILE.x + FILE.w / 2;
  // the error line: quiet until the bad files begin, then good or bad in five-minute stretches (the post's own words)
  let path = `M${CF.x0} ${CF.good}H${tx(start)}`, level = CF.good;
  for (let m = start; m < CF.t1 - 5; m += 5) { level = level === CF.good ? CF.bad : CF.good; path += `V${level}H${tx(m + 5)}`; }
  const last = tx(CF.t1 - 5);
  const flick = `<path class="cf-line cf-flick cf-flick--bad" d="M${last} ${level}V${CF.bad}H${CF.x1}"/><path class="cf-line cf-flick cf-flick--good" d="M${last} ${level}V${CF.good}H${CF.x1}"/>`;
  const ticks = (y) => Array.from({ length: 6 }, (_, i) => CF.t0 + 10 + i * 15).filter((m) => m <= CF.t1).map((m) => `M${tx(m)} ${y - 6}V${y + 6}`).join("");
  const fy = (n) => Math.round(CF.yLo - n * FILE.unit), limitY = fy(d.vars.cfLimit), usedY = fy(d.vars.cfUsed), topY = fy(d.vars.cfLimit * 1.3);
  const rows = (from, to) => Array.from({ length: Math.floor((from - to) / 4) }, (_, i) => `<rect x="${FILE.x}" y="${from - 4 - i * 4}" width="${FILE.w}" height="2"/>`).join("");
  const svg = `<svg class="cf-svg" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false">
<g data-step="0" data-fx="draw" data-win="0,.6"><path class="cf-axis" pathLength="1" d="M${CF.x0} ${CF.yUp}H${CF.x1}"/></g>
<path class="cf-ticks" d="${ticks(CF.yUp)}" data-step="0" data-fx="fade" data-win=".3,.8"/>
<path class="cf-line" pathLength="1" d="${path}" data-step="0" data-fx="draw" data-win=".2,1"/>
<g class="cf-flicker" data-step="0" data-fx="fade" data-win=".8,1">${flick}</g>
<path class="cf-lead" pathLength="1" d="M${pinX} ${CF.yLo - 84}L${FILE.x} ${CF.yLo - 6}" data-step="3" data-out="5" data-fx="draw" data-win=".4,1" data-cause/>
<path class="cf-lead" pathLength="1" d="M${pinX} ${CF.yUp + 8}V${CF.yLo - 6}H${FILE.x}" data-step="5" data-fx="draw" data-win=".6,1" data-cause/>
<g class="cf-lower" data-step="5" data-fx="move" data-keep style="--dy:${dy}px">
<g data-step="0" data-fx="fade"><path class="cf-axis" d="M${CF.x0} ${CF.yLo - dy}H${CF.x1}"/><path class="cf-ticks" d="${ticks(CF.yLo - dy)}"/>
<text class="cf-tl fig" x="${pinX}" y="${CF.yLo - dy + 34}">${esc(d.vars.cfChange)}</text><text class="cf-tl fig" x="${tx(start)}" y="${CF.yLo - dy + 34}">${esc(d.vars.cfStart)}</text></g>
<g class="cf-pin" data-step="3" data-fx="pop" style="--origin:${pinX}px ${CF.yLo - dy}px" data-cause><path d="M${pinX} ${CF.yLo - dy}V${CF.yLo - dy - 78}"/><circle cx="${pinX}" cy="${CF.yLo - dy - 84}" r="9"/></g>
</g>
<g class="cf-gap" data-step="5" data-fx="fade" data-win=".7,1"><path d="M${pinX} ${CF.yUp + 56}v12H${tx(start)}v-12"/><text class="cf-tl fig" x="${(pinX + tx(start)) / 2}" y="${CF.yUp + 98}">${esc(fill(S.gap, { n: start - change }))}</text></g>
<g class="cf-file" data-step="3" data-fx="fade"><path class="cf-axis" d="M${FILE.x - 40} ${CF.yLo}H${FILE.x + FILE.w + 40}"/><rect class="cf-ghost" x="${FILE.x - 6}" y="${usedY}" width="${FILE.w + 12}" height="${CF.yLo - usedY}"/><g class="cf-stripes">${rows(CF.yLo, usedY)}</g><path class="cf-limit" d="M${FILE.x - 28} ${limitY}H${CF.lim}"/></g>
<g class="cf-grow" data-step="4" data-fx="grow" style="transform-origin:${fileX}px ${CF.yLo}px"><g class="cf-stripes">${rows(CF.yLo, topY)}</g></g>
</svg>`;
  const lab = (id, k, cls, style, text, o = {}) => it({ id, tag: "p", cls: `cf-lb ${cls}`, zone: id, k, out: o.out, fx: o.fx ?? "fade", win: o.win, attrs: `style="${style}"`, text });
  const right = (x) => `right:${1920 - x}px`;
  const stage = `${svg}
${lab("day", 0, "fig", `left:${CF.x0}px;top:${CF.yUp + 18}px`, t(S.day))}
${lab("err", 0, "fig", `left:${CF.x0}px;top:${CF.bad - 50}px`, S.errors)}
${lab("log", 0, "fig", `left:${CF.x0}px;top:${CF.yLo - 50}px`, S.lane, { out: 5 })}
${it({ id: "status", tag: "div", cls: "cf-status fig", zone: "status", k: 0, html: `<span>${esc(S.status)}</span><i class="cf-down" data-step="1" data-fx="fade" aria-hidden="true"></i>` })}
${lab("pin", 3, "fig cf-pinlb", `${right(pinX - 18)};top:${CF.yLo - 98}px`, t(S.pin), { out: 5 })}
${lab("pin2", 5, "fig cf-pinlb", `${right(pinX - 18)};top:${CF.yUp - 98}px`, t(S.pin), { win: ".55,1" })}
${lab("limit", 3, "fig", `${right(FILE.x - 36)};top:${limitY - 14}px`, t(S.limit))}
${lab("used", 3, "fig", `${right(FILE.x - 18)};top:${usedY + 10}px`, t(S.used))}
${it({ id: "lim", tag: "p", cls: "cf-disp fig", zone: "lim", k: 3, win: ".3,1", attrs: `style="${right(CF.lim)};top:${limitY - 84}px"`, html: `<b class="w07-disp">${esc(String(d.vars.cfLimit))}</b>` })}
${it({ id: "quote", tag: "p", cls: "cf-quote qd", zone: "quote", k: 4, attrs: `lang="en" style="${right(FILE.x + FILE.w + 28)};top:${topY - 52}px"`, text: `“${d.vars.cfQuote}”` })}
${it({ id: "src", tag: "p", cls: "cf-src fig", zone: "src", k: 0, text: t(S.source) })}`;
  return { head: `${hd(it, S.h1, { k: 2, zone: "h1" })}${hd(it, S.h2, { k: 5, zone: "h2", cls: "headline--2" })}`, stage };
}

/* 3 · Sivec Outdoor: the block, parcels from Skopje, the German sag, NL level, AT sealed, the slip on 9.11. */
export function sivec(it, ctx, d, c) {
  const S = c.s.sivec, t = T(d), P = d.plans.sivec;
  const labels = [
    plate(it, "DE"),
    plate(it, "AT"),
    plate(it, "NL"),
    at(it, { c: "NL", ridge: 74, band: "t", dy: -22 }, { id: "nlok", k: 3, cls: "w07-lb", zone: "nlok", ax: 0.5, ay: 1, text: S.nl }),
    sealLabel(it, c, 3, undefined, { front: true }),
    at(it, { c: "DE", x: d.day("problem.first_low_day") * 15, hy: 1, dy: -12 }, { id: "on", k: 2, cls: "w07-lb fig", zone: "on", ax: 0.5, ay: 1, fx: "pop", win: ".5,1", text: d.vars.firstLow }),
    at(it, { c: "NL", x: P.skopje[0], hy: P.skopje[1], z: P.skopje[2], dy: -16 }, { id: "sk", k: 1, cls: "w07-lb fig", zone: "sk", ax: 0.5, ay: 1, text: d.vars.city }),
  ].join("");
  const stage = `${world("s03", 4, labels)}
${it({ id: "big", tag: "p", cls: "w07-big", zone: "big", k: 2, html: `<b data-count="0,${Math.round(d.get("problem.de_drop_pct"))},0" data-step="2" data-fx="none">${d.vars.drop}</b> %` })}
${it({ id: "bigl", tag: "p", cls: "w07-bigl", zone: "bigl", k: 2, text: t(S.bigLabel) })}
${slip(it, d, c, { k: 4, mode: "excerpt", cls: "w07-slip--s03", attrs: 'style="--dy:-60px"' })}`;
  return { head: hd(it, t(S.h)), stage };
}

/* 4 · the question: the owner's words, a leader onto the German sag, eight glyph chips onto the strata, box 0 */
export function question(it, ctx, d, c) {
  const S = c.s.question;
  const rungs = ladder(560, 60);
  const chips = d.strata.map((s, k) => at(it, { scr: [870, rungs[k]] }, { id: `g${k}`, tag: "span", cls: "w07-chipg", zone: `g${k}`, k: 2, fx: "fly", ax: 1, ay: 0.5, attrs: 'style="--dy:-90px"', win: `${(k * 0.06).toFixed(2)},${(0.45 + k * 0.06).toFixed(2)}`, html: glyph(s.glyphs[0]) })).join("");
  const stage = `${world("s04", 3, sealLabel(it, c, 2) + chips)}
${it({ id: "q", tag: "figure", cls: "w07-q", zone: "q", k: 0, fx: "pop", win: ".35,1", html: `<blockquote>${esc(c.question)}</blockquote><figcaption class="fig">${esc(S.who)}</figcaption>` })}
${it({ id: "box0", tag: "p", cls: "w07-box w07-box--s04", zone: "box0", k: 3, html: `<b class="fig">${esc(d.sheet.box0)}</b>${esc(S.box0)}` })}`;
  return { head: "", stage };
}

/* 5 · live: the laptop with the kit folder and a small block on its screen, twelve files into Claude's prompt box */
export function host(it, ctx, d, c) {
  const S = c.s.host, t = T(d);
  const csv = d.dataFiles.filter((f) => f.endsWith(".csv")).map((f) => f.replace(/\.csv$/, ""));
  const chipW = Math.max(...csv.map((f) => f.length)) * 11 + 24 + 36;
  const files = csv.map((f, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    return `<i class="w07-attach" data-step="2" data-fx="travel" data-win="${(i * 0.04).toFixed(2)},${(0.5 + i * 0.04).toFixed(2)}" style="--dx:${-760 + col * -chipW + (i % 3) * 30}px;--dy:${-60 - row * 34}px;--lift:140px;width:${chipW}px;left:${col * (chipW + 12)}px;top:${row * 44}px">${glyph("file", "w07-fgl")}<span class="fig">${esc(f)}</span></i>`;
  }).join("");
  const mini = d.strata.map((s, k) => `<rect x="0" y="${k * 15}" width="200" height="15" fill="url(#w07cv-${s.id})"/>`).join("");
  const screen = `<svg class="w07-lap__block" viewBox="-1 -1 202 122" aria-hidden="true">${mini}<path d="M0 0H200V120H0Z${d.strata.map((_, k) => `M0 ${k * 15}H200`).join("")}"/></svg>`;
  const attach = `<div class="w07-attachs">${files}</div>`;
  const stage = `<div class="w07-host">
${it({ id: "lap", tag: "div", cls: "w07-lap fig", zone: "lap", k: 0, html: `<svg viewBox="0 0 600 420" aria-hidden="true"><rect x="70" y="20" width="460" height="300" rx="14"/><rect x="92" y="42" width="416" height="256" rx="4"/><path d="M14 336h572l-30 44H44z"/><path d="M250 352h100"/></svg><span class="w07-lap__f">${screen}<span>${esc(S.folder)}</span></span>` })}
${it({ id: "pd", tag: "p", cls: "w07-pd fig", zone: "pd", k: 3, fx: "pop", html: `${glyph("lock", "w07-fgl")}<span>${esc(S.personal)}</span>` })}
<svg class="w07-hostpath" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><path d="M700 470C860 470 900 700 1120 760" data-step="2" data-fx="fade" data-win="0,.3"/></svg>
${claudeWindow(it, c, { id: "win", thread: "", label: null, k: 1, zone: "win", cls: "w07-desk", attach, fx: "fade" })}
${it({ id: "fact", tag: "p", cls: "w07-tag w07-tag--s05 fig", zone: "fact", k: 3, text: `${S.fact} · ${t(S.factSrc)}` })}
</div>`;
  return { head: hd(it, t(S.h)), stage };
}

/* 6 · the plan: one survey shaft down the German block on the first low day, five stops deeper and deeper, the digest */
export function plan(it, ctx, d, c) {
  const S = c.s.plan, P = d.plans.plan, hx = d.day("problem.first_low_day") * 15 + 7.5;
  const stops = S.stakes.map((name, i) => at(it, { c: "DE", x: hx, y: P.walk.stops[i], dx: -24 }, { id: `st${i}`, tag: "p", k: 1, cls: "w07-stop", zone: `st${i}`, fx: "fade", ax: 1, ay: 0.5, win: `${(i * 0.12).toFixed(2)},${(0.3 + i * 0.12).toFixed(2)}`, html: `<b class="w07-stake__n fig">${i + 1}</b><span>${esc(name)}</span>` })).join("");
  const env = at(it, { c: "DE", ridge: d.day("problem.first_low_day"), band: "t", y: 70, dx: 132 }, { id: "env", tag: "p", k: 2, cls: "w07-stop w07-stop--env", zone: "env", fx: "pop", ax: 0, ay: 0.5, win: ".4,1", html: `${glyph("envelope", "w07-stake__g")}<span>${esc(S.digest)}</span>` });
  return { head: hd(it, S.h), stage: world("s06", 2, stops + env) };
}

/* 7 · every source has a road: the names on a ladder, each road by its way in, streams into the strata, the counts */
export function sources(it, ctx, d, c, takes) {
  const S = c.s.sources, t = T(d), P = d.plans.sources, road = P.roadX, rungs = P.ladder;
  const col = d.strata.map((s, k) => at(it, { scr: [112, rungs[k]] }, { id: `s${k}`, tag: "p", k: 1, cls: "w07-stratum", zone: `s${k}`, ax: 0, ay: 0.5, win: `${(k * 0.06).toFixed(2)},${(0.5 + k * 0.06).toFixed(2)}`, html: `${s.glyphs.map((g) => glyph(g)).join("")}<span>${esc(c.strata[s.id])}</span><b class="fig" data-step="2" data-fx="none" data-count="0,${s.rows},0" data-win="${(0.35 + (7 - k) * 0.06).toFixed(2)},${(0.75 + (7 - k) * 0.03).toFixed(2)}">${num(s.rows, d.lang)}</b>` })).join("");
  const tags = [["ads", 0], ["web", 1], ["shop", 2]].map(([key, k], i) => at(it, { scr: [(road[0] + road[1]) / 2, rungs[k]], dy: -8 }, { id: `c${i}`, k: 3, cls: "w07-tag fig", zone: `c${i}`, fx: "pop", ax: 0.5, ay: 1, win: `${(0.2 + i * 0.15).toFixed(2)},${(0.7 + i * 0.1).toFixed(2)}`, text: S.costs[key] })).join("");
  // the script's name sits over the ads road, clear of the block, its leader down to the road's way in
  const api = at(it, { scr: [road[0], rungs[0] - 52] }, { id: "api", k: 4, cls: "w07-lb fig", zone: "api", ax: 0, ay: 1, text: "tools/fetch_ads.py" });
  const depth = at(it, { c: "DE", x: 0, y: -368, dy: 14 }, { id: "dn", k: 2, cls: "w07-dlab fig", zone: "dn", ax: 0, ay: 0, win: ".6,1", text: S.depthNote });
  // the display number: every row of the twelve tables, summed under the column, its leader into the foot of the block
  const total = d.strata.reduce((sum, s) => sum + s.rows, 0);
  const sum = at(it, { scr: [SOURCES_TOTAL[0] - 48, SOURCES_TOTAL[1]] }, { id: "tot", tag: "p", k: 2, cls: "w07-total", zone: "tot", ax: 1, ay: 0.5, win: ".7,1", html: `<b class="w07-disp" data-count="0,${total},0" data-step="2" data-fx="none" data-win=".7,1">${num(total, d.lang)}</b>` });
  const term = takes.connector.text ? it({ id: "term", tag: "div", cls: "w07-term out", zone: "term", k: 4, html: `<p class="fig">$ python3 tools/fetch_ads.py</p><p class="fig" data-rec="take">${esc(takes.connector.text.split("\n")[0])}</p>` }) : "";
  const stage = `${world("s07", 4, col + tags + api + depth + sum)}
${it({ id: "tsum", tag: "p", cls: "w07-sum", zone: "tsum", k: 0, html: `<b>${d.vars.sources}</b> ${esc(S.sourcesWord)} · <b>${d.vars.tables}</b> ${esc(S.tablesWord)}` })}
${term}
${it({ id: "csrc", tag: "p", cls: "w07-src fig", zone: "csrc", k: 3, text: t(S.costSrc) })}`;
  return { head: hd(it, t(S.h)), stage };
}

/* 8 · eight tools on one picture: one press per zone, its bracket drawn in ink and its names on leaders; the zones before step back */
export function tools(it, ctx, d, c) {
  const S = c.s.tools;
  const homes = TOOLS_GRID.flatMap(({ k, tools, ax }, g) => tools.map((i, n) => at(it, toolAt(g, n), { id: `m${i}`, tag: "p", k, cls: "w07-tool", zone: `m${i}`, fx: "pop", ax, ay: 1, win: `${(0.3 + n * 0.14).toFixed(2)},${Math.min(1, 0.75 + n * 0.08).toFixed(2)}`, focus: i, text: S.rows[i - 1] }))).join("");
  // the planted slip lies on paper under the block, its leader up to the root it belongs to (the depth zone's)
  const slipAt = `<div class="w07-at" data-w07-at='${JSON.stringify({ scr: TOOLS_SLIP })}' data-ax="0.5" data-ay="0" data-w07-focus="4">${slip(it, d, c, { k: 3, mode: "id", cls: "w07-slip--s08 w07-slip--grey", attrs: 'style="--dy:40px"' })}</div>`;
  const stage = `${world("s08", 4, homes + slipAt)}`;
  return { head: hd(it, S.h), stage };
}

/* 9 · on paper: slide 8's picture moves aside, dimmed; the room's sheet (the same one slides 10 to 15 carry) slides up,
 * box 0 takes the first suspicion, then the kit line of strip S1 lands on its head */
export function paper(it, ctx, d, c) {
  const S = c.s.paper, t = T(d);
  const kit = kitLine(it, c, { k: 3, label: `${d.sheet.strip} S1`, line: d.vars.lineS1 });
  const stage = `${world("s09", 3, "", { cls: "w07-scene--dim" })}
${roomSheet(d, c, "paper", kit, false, { k: 1, fx: "move", attrs: ' style="--dy:340px"' })}`;
  return { head: hd(it, t(S.h)), stage };
}
