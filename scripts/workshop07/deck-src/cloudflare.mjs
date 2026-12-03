import { esc, fill } from "./motion.mjs";
import { CF_5XX_DOMAIN as DOMAIN, CF_5XX_EVENTS as EVENT, CF_5XX_SERIES as SERIES, CF_5XX_SOURCE } from "./cloudflare-data.mjs";

const PLOT = { left: 112, right: 1808, top: 356, bottom: 773 };
// Stop before the visible recovery. All three beats use the same time scale.
const HOLD = 864;
const round = (n) => Math.round(n * 10) / 10;
const x = (m) => round(PLOT.left + (PLOT.right - PLOT.left) * (m - DOMAIN.start) / (DOMAIN.end - DOMAIN.start));
const y = (v) => round(PLOT.bottom - 14 - (PLOT.bottom - PLOT.top - 28) * v / DOMAIN.max);
const yAt = (minute) => y(SERIES[minute - DOMAIN.start][1]);
const time = (m) => [Math.floor(m / 60), m % 60].map((n) => String(n).padStart(2, "0")).join(":");
const show = (step, win, out = null, outWin = "0,.28") => `data-step="${step}" data-win="${win}" data-fx="fade"${out === null ? "" : ` data-out="${out}" data-out-win="${outWin}"`}`;
const group = (inner, attrs = "") => `<g ${attrs}>${inner}</g>`;
const line = (d, cls, attrs = "") => `<path class="${cls}" d="${d}" ${attrs}/>`;
const rect = (u, v, w, h, attrs = "") => `<rect x="${u}" y="${v}" width="${w}" height="${h}" ${attrs}/>`;
const circle = (u, v, r, cls = "") => `<circle cx="${u}" cy="${v}" r="${r}" class="${cls}"/>`;
const CHAPTERS = 3;

function trace(start, end) {
  const d = SERIES.filter(([m]) => m >= start && m <= end)
    .map(([m, v], i) => `${i ? "L" : "M"}${x(m)} ${y(v)}`).join("");
  const area = `${d}V${PLOT.bottom}H${x(start)}Z`;
  return line(area, "cf-fill") + line(area, "cf-grain") + line(d, "cf-trace");
}
function wipe(id, start, end, step, win) {
  return `<clipPath id="${id}">${rect(x(start), PLOT.top, x(end) - x(start) + 1, PLOT.bottom - PLOT.top + 1,
    `class="cf-wipe" style="transform-origin:${x(start)}px 0" data-step="${step}" data-fx="line" data-ease="linear" data-win="${win}"`)}</clipPath>`;
}
function scan(start, end, step, win) {
  const u = x(end);
  return group(line(`M${u} ${PLOT.top}V${PLOT.bottom}`, "cf-cursor-line") + circle(u, PLOT.top, 4),
    `class="cf-cursor" data-step="${step}" data-fx="move" data-ease="linear" data-win="${win}" style="--dx:${x(start) - u}px"`);
}
function pulse(m, win) {
  return group(circle(x(m), yAt(m), 18, "cf-echo") + circle(x(m), yAt(m), 4, "cf-echo-dot"),
    `class="cf-pulse" data-step="0" data-fx="fade" data-ease="linear" data-win="${win}"`);
}

export function cloudflare(it, ctx, d, c) {
  const C = c.s.cloudflare;
  const t = (s) => fill(s, d.vars);
  const split = x(HOLD), repair = x(EVENT.recovery);
  const rail = `<nav class="cf-rail fig" aria-label="${esc(C.chapters)}">${C.rail.map((title, i) =>
    `<button type="button" data-cf-chapter="${i}"><span class="cf-rail-index">0${i + 1}</span><strong>${esc(title)}</strong></button>`).join("")}</nav>`;
  const chartTicks = [600, 720, 840, 960].map((m, i) => {
    const anchor = i === 0 ? "start" : "middle";
    return line(`M${x(m)} ${PLOT.top}V${PLOT.bottom + 7}`, "cf-grid-x")
      + `<text class="cf-tick" x="${x(m)}" y="${PLOT.bottom + 34}" text-anchor="${anchor}">${time(m)}</text>`;
  }).join("");
  const branchingY = [455, 553, 651];
  const stemY = yAt(HOLD);
  const startY = stemY + 13, linkX = 1341, junction = 1215;
  const branches = group(
    line(`M${split} ${startY}H${junction}`, "cf-branch", 'pathLength="1" data-step="1" data-fx="draw" data-win="0,.27"')
    + branchingY.map((v, i) => {
      const a = .13 + i * .10, b = .51 + i * .10;
      return line(`M${junction} ${startY}C${junction + 62} ${startY} ${linkX - 63} ${v} ${linkX} ${v}`,
        "cf-branch", `pathLength="1" data-step="1" data-fx="draw" data-win="${a.toFixed(2)},${b.toFixed(2)}"`);
    }).join("")
    + group(circle(junction, startY, 5, "cf-junction"), show(1, ".13,.39")),
    `class="cf-branches" ${show(1, "0,.35", 2, "0,.33")}`);
  const selectedRoute = group(line(`M${linkX} ${branchingY[2]}C${linkX - 75} ${branchingY[2]} ${repair + 85} ${startY + 72} ${repair} ${startY}`,
    "cf-branch-picked", 'pathLength="1" data-step="2" data-fx="draw" data-win=".04,.23"'),
  `class="cf-pass" data-step="2" data-fx="fade" data-ease="linear" data-win="0,.31"`);
  const chart = `<svg class="cf-main-chart" viewBox="0 0 1920 1080" role="img" aria-label="${esc(C.chartDescription)}">
    <defs>
      <pattern id="cf-trace-grain" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M.5 0v7" stroke="currentColor" stroke-width="1"/></pattern>
      <pattern id="cf-held-grain" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M-1 12L12-1M11 13L13 11" stroke="currentColor" stroke-width="1"/></pattern>
      ${wipe("cf-open-reveal", DOMAIN.start, HOLD, 0, ".08,.91")}
      ${wipe("cf-tail-reveal", HOLD, DOMAIN.end, 2, ".30,.92")}
    </defs>
    ${rect(PLOT.left, PLOT.top, PLOT.right - PLOT.left, PLOT.bottom - PLOT.top, 'class="cf-plot-paper"')}
    ${[8, 16, 24].map((n) => line(`M${PLOT.left} ${y(n)}H${PLOT.right}`, "cf-grid-y")).join("")}
    ${chartTicks}
    ${group(rect(split + 1, PLOT.top + 1, PLOT.right - split - 1, PLOT.bottom - PLOT.top - 2, 'class="cf-unseen"'), show(0, ".15,.55", 2, ".22,.57"))}
    ${group(trace(DOMAIN.start, HOLD), 'clip-path="url(#cf-open-reveal)"')}
    ${group(trace(HOLD, DOMAIN.end), `clip-path="url(#cf-tail-reveal)" ${show(2, ".25,.35")}`)}
    ${scan(DOMAIN.start, HOLD, 0, ".08,.91")}
    ${scan(HOLD, DOMAIN.end, 2, ".30,.92")}
    ${pulse(EVENT.customerErrors + 4, ".37,.51")}
    ${pulse(734, ".51,.66")}
    ${pulse(752, ".57,.72")}
    ${branches}
    ${selectedRoute}
    ${group(line(`M${repair} ${PLOT.top + 1}V${PLOT.bottom + 7}`, "cf-repair") + circle(repair, yAt(EVENT.recovery), 6, "cf-repair-dot"), show(2, ".38,.66"))}
  </svg>`;
  const hypotheses = it({ id: "hypotheses", tag: "div", cls: "cf-hypotheses fig", zone: "suspects", k: 1, out: 2,
    outWin: ".08,.34", win: "0,.22", html: `<p class="cf-hypotheses-label">${esc(C.filterLabel)}</p>
      ${C.possibilities.map((label, i) => it({ id: `suspect${i}`, tag: "p", cls: "cf-suspect fig", k: 1, fx: "move",
        win: `${(.29 + i * .1).toFixed(2)},${(.64 + i * .1).toFixed(2)}`,
        attrs: `style="top:${branchingY[i] - 33}px;--dx:20px"`, html: `<span aria-hidden="true">0${i + 1}</span>${esc(label)}` })).join("")}` });
  const reading = it({ id: "reading", tag: "p", cls: "cf-reading fig", zone: "takeaway", k: 0, out: 1, outWin: "0,.30",
    win: ".55,.94", text: C.early });
  const finding = it({ id: "finding", tag: "p", cls: "cf-finding fig", zone: "takeaway", k: 2, fx: "move",
    attrs: 'style="--dy:12px"', win: ".50,.93", text: C.answer });
  const restored = it({ id: "restored", tag: "p", cls: "cf-restored fig", k: 2, win: ".53,.81",
    attrs: `style="left:${repair + 14}px"`, text: C.recovered });
  const source = `<p class="cf-source fig"><a href="${CF_5XX_SOURCE}" target="_blank" rel="noopener noreferrer">${esc(t(C.sourceLink))}</a><span>${esc(C.estimate)}</span></p>`;
  const head = it({ id: "kick", tag: "p", cls: "w07-kick", zone: "kick", k: 0, text: C.kicker })
    + C.hero.map((title, i) => it({ id: `h${i}`, tag: "h2", cls: "headline", zone: "h", k: i,
      out: i + 1 < CHAPTERS ? i + 1 : null, outWin: "0,.24", win: i === 0 ? "0,.48" : ".25,.61", text: title })).join("");
  const stage = `${chart}<p class="cf-chart-label fig">${esc(C.traceLabel)}</p><p class="cf-chart-date fig">${esc(t(C.day))} · UTC</p>${hypotheses}${reading}${finding}${restored}${rail}${source}`;
  return { head, stage };
}
