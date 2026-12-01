/**
 * The cover globe, drawn at build time: Europe close up on the near side of the globe, seen from low orbit (the vertical
 * perspective projection, Snyder 1987, from 1.05 earth radii over 47 N, 16 E), so Skopje, Vienna, Berlin and Amsterdam
 * span about half the panel and the horizon still shows as the globe's rim. The coast, the borders and the countries
 * Germany, Austria, the Netherlands and North Macedonia come from europe-50m.json (W07's own copy of Natural Earth 1:50m,
 * public domain, via world-atlas 2.0.2; see its `source` field). Skopje is a dot, three routes leave it lifted off the
 * ground by different heights (DE the highest and in the accent, AT and NL in ink; NL swings low round Germany's west,
 * so no route crosses another country's fill), 24 parcel dots ride them and pile up at the ends. The eight strata of the
 * world lie across the panel's foot as the section the globe sits in: its lower part is buried there, and the root drops
 * from the German route's end node straight into that ground and stops on the courier stratum with its node.
 * lib/w07-world.js moves the globe, the dots and the lines on the cover's one press; the still is its last frame.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { HATCH } = require("./w07-world.js");
const HERE = path.dirname(fileURLToPath(import.meta.url));
const GEO = path.join(HERE, "europe-50m.json");
/** The view: scale S px per radian at the centre, the eye at P earth radii from the earth's centre. */
const S = 3200, P = 1.05, LON0 = 16, LAT0 = 47, RAD = Math.PI / 180;
export const CX = 1400, CY = 540;
/** The rim on screen: the horizon seen from P radii is a circle of this radius. */
export const R = Math.round(S * Math.sqrt((P - 1) / (P + 1)));
/** The section under the globe: eight strata of 32 px from y 820 to the slide's foot (the panel starts at x 880). */
const BAND = { x0: 880, x1: 1920, y0: 820, h: 32 };
/** Places on the routes (lon, lat): Skopje and a point inside each country. Geography, not case data. Germany's point
 * lies in its south-west (near Stuttgart), so the root that drops from it crosses no other country's fill on its way down
 * (Switzerland, Italy and the sea lie between it and the section). */
export const PLACES = { skopje: [21.43, 42.0], DE: [9.2, 48.75], AT: [15.5, 47.3], NL: [5.0, 51.8] };
/** How far the German and Austrian routes rise off the ground (px): Germany's the highest, clear of Austria's fill. */
const LIFT = { DE: 230, AT: 90 };
/** The Netherlands' route passes low through this point of the western Alps, round Germany's west and south of Austria. */
const VIA = { NL: [7.7, 45.3] };

function project([lon, lat]) {
  const l = (lon - LON0) * RAD, p = lat * RAD, p0 = LAT0 * RAD;
  const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
  const k = (P - 1) / (P - cosc);
  const x = S * k * Math.cos(p) * Math.sin(l), y = S * k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l));
  return [CX + x, CY - y, cosc >= 1 / P];
}
const r0 = Math.round;
/** Whether a screen point is worth drawing: on the near side, inside the panel and above the section. */
const shown = (q) => q[2] && q[0] >= BAND.x0 - 8 && q[1] <= BAND.y0 + 8;
/** A line as screen runs of shown points at least `min` px apart (closed rings stay closed when whole). */
function runs(points, { min = 3, closed = false } = {}) {
  const out = [];
  let run = [];
  const flush = () => { if (run.length > 1) out.push(run); run = []; };
  for (const pt of points) {
    const q = project(pt);
    if (!shown(q)) { flush(); continue; }
    const last = run.at(-1);
    if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) >= min) run.push([r0(q[0]), r0(q[1])]);
  }
  flush();
  const whole = closed && out.length === 1 && out[0].length > 2;
  return out.map((r) => `M${r[0][0]} ${r[0][1]}l${rel(r)}${whole ? "Z" : ""}`).join("");
}
/** A run's later points as relative steps, written as short as SVG allows ("6-28 7-28"): the cover is the page's largest slide. */
function rel(run) {
  let out = "";
  for (let i = 1; i < run.length; i++) {
    const dx = run[i][0] - run[i - 1][0], dy = run[i][1] - run[i - 1][1];
    out += `${i > 1 && dx >= 0 ? " " : ""}${dx}${dy >= 0 ? " " : ""}${dy}`;
  }
  return out;
}

/** The great circle from a to b on the ground, lifted on screen by `lift` px in the middle like a route. */
function route(a, b, lift, n = 32) {
  const v = ([lon, lat]) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
  const A = v(a), B = v(b), w = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, s1 = Math.sin((1 - t) * w) / Math.sin(w), s2 = Math.sin(t * w) / Math.sin(w);
    const p = [s1 * A[0] + s2 * B[0], s1 * A[1] + s2 * B[1], s1 * A[2] + s2 * B[2]];
    const q = project([Math.atan2(p[1], p[0]) / RAD, Math.asin(p[2]) / RAD]);
    return [r0(q[0]), r0(q[1] - lift * Math.sin(Math.PI * t))];
  });
}

/** The quadratic curve from a through via (at its middle) to b, on screen: a low route that swings sideways. */
function bend(a, via, b, n = 32) {
  const A = project(a), V = project(via), B = project(b), C = [2 * V[0] - (A[0] + B[0]) / 2, 2 * V[1] - (A[1] + B[1]) / 2];
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t;
    return [r0(u * u * A[0] + 2 * u * t * C[0] + t * t * B[0]), r0(u * u * A[1] + 2 * u * t * C[1] + t * t * B[1])];
  });
}

/** The eight strata as the section under the globe, hatched like the cut face of the block (ids are data.mjs strata). */
/**
 * A route held GAP px clear of another it leaves from (the Austrian route of the German one, both out of Skopje): each point
 * within GAP of ref moves out along ref's normal, to the side the route bends away to; the clearance ramps up over the first
 * RAMP px, so the two meet only at the Skopje dot.
 */
function apart(pts, ref, gap = 8, ramp = 24) {
  const nearest = (p) => {
    let best = { d: Infinity };
    for (let i = 0; i < ref.length - 1; i += 1) {
      const a = ref[i], b = ref[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
      const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0, q = [a[0] + t * dx, a[1] + t * dy];
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (d < best.d) best = { d, q, n: L ? [-dy / Math.sqrt(L), dx / Math.sqrt(L)] : [0, 0] };
    }
    return best;
  };
  const out = pts.find((p) => nearest(p).d > 2 * gap);
  if (!out) throw new Error("globe: the route never leaves the one it should keep clear of");
  const o = nearest(out), side = Math.sign((out[0] - o.q[0]) * o.n[0] + (out[1] - o.q[1]) * o.n[1]) || 1;
  return pts.map((p, i) => {
    const along = Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]), want = gap * Math.min(1, along / ramp), m = nearest(p);
    if (i === 0 || m.d >= want) return p;
    return [Math.round(m.q[0] + side * m.n[0] * want), Math.round(m.q[1] + side * m.n[1] * want)];
  });
}

function band(strata) {
  const defs = strata.map((s) => `<pattern id="w07cv-${s.id}" patternUnits="userSpaceOnUse" width="20" height="20"><rect width="20" height="20" fill="#EEF3F4"/><g fill="none" stroke="currentColor" color="rgba(20,50,60,.42)" stroke-linecap="square">${HATCH[s.hatch]}</g></pattern>`).join("");
  const rows = strata.map((s, k) => `<rect x="${BAND.x0}" y="${BAND.y0 + k * BAND.h}" width="${BAND.x1 - BAND.x0}" height="${BAND.h}" fill="url(#w07cv-${s.id})"/>`).join("");
  const lines = strata.slice(1).map((_, k) => `M${BAND.x0} ${BAND.y0 + (k + 1) * BAND.h}H${BAND.x1}`).join("");
  return `<defs>${defs}</defs><g class="w07-cv-band">${rows}<path d="${lines}"/><path class="w07-cv-ground" d="M${BAND.x0} ${BAND.y0}H${BAND.x1}"/></g>`;
}

export function globe(strata) {
  const g = JSON.parse(readFileSync(GEO, "utf8"));
  const coast = g.coast.map((l) => runs(l)).join("");
  const borders = g.borders.map((l) => runs(l)).join("");
  const country = (rings) => rings.map((r) => runs(r, { min: 2, closed: true })).join("");
  const grat = [];
  for (let lon = -10; lon <= 45; lon += 5) grat.push(runs(Array.from({ length: 49 }, (_, i) => [lon, 25 + i]), { min: 4 }));
  for (let lat = 30; lat <= 70; lat += 5) grat.push(runs(Array.from({ length: 81 }, (_, i) => [-20 + i, lat]), { min: 4 }));
  const sk = project(PLACES.skopje);
  const [toDE, toAT, toNL] = ["DE", "AT", "NL"].map((c) => (VIA[c] ? bend(PLACES.skopje, VIA[c], PLACES[c]) : route(PLACES.skopje, PLACES[c], LIFT[c])));
  // the Austrian route leaves Skopje beside the German one, not on it
  const routes = [toDE, apart(toAT, toDE), toNL];
  const arcs = routes.map((pts, i) => `<path class="w07-arc${i === 0 ? " w07-arc--cause" : ""}" pathLength="1" data-pts='${JSON.stringify(pts)}' d="M${pts.map((q) => q.join(" ")).join("L")}"${i === 0 ? " data-cause" : ""}/>`).join("");
  // the German end node is where the root begins: in the accent, like its route and the root
  const ends = routes.map((pts, i) => `<circle class="w07-end${i === 0 ? " w07-end--cause" : ""}" cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="${i === 0 ? 8 : 6}"${i === 0 ? " data-cause" : ""}/>`).join("");
  const dots = routes.flatMap((_, a) => Array.from({ length: 8 }, (_, i) => `<use class="w07-dot" href="#w07-g-parcel-dot" x="-7" y="-7" width="14" height="14" data-arc="${a}" data-i="${i}"/>`)).join("");
  // the root starts on the German route's end node and drops straight into the section, onto the courier stratum
  const [dx, dy] = routes[0].at(-1), stop = BAND.y0 + 3.5 * BAND.h;
  return {
    skopje: [r0(sk[0]), r0(sk[1])],
    centre: `${CX} ${CY}`,
    svg: `<svg class="w07-globe" viewBox="0 0 1920 1080" aria-hidden="true" focusable="false"><g class="w07-globe-g"><circle class="w07-globe-disc" cx="${CX}" cy="${CY}" r="${R}"/><path class="w07-grat" d="${grat.join("")}"/><path class="w07-nl" d="${country(g.NL)}"/><path class="w07-at" d="${country(g.AT)}"/><path class="w07-de" d="${country(g.DE)}"/><path class="w07-mk" d="${country(g.MK)}"/><path class="w07-land" d="${coast}"/><path class="w07-border" d="${borders}"/><circle class="w07-sk" cx="${r0(sk[0])}" cy="${r0(sk[1])}" r="7"/>${arcs}${ends}${dots}</g>${band(strata)}<path class="w07-root-line" pathLength="1" d="M${dx} ${dy}V${stop}" data-cause/><circle class="w07-root-node" cx="${dx}" cy="${stop}" r="7" opacity="0" data-cause/></svg>`,
  };
}
