/**
 * The camera views of the one world and the plan of every world slide: per press a partial state (lib/w07-world.js BASE keys)
 * the press moves to, the camera it flies from on entry, and the world objects of that slide (roots, pins, streams, leaders).
 * The plans are pure data: the page carries them as JSON, the renderer interpolates between the settled states. Nothing here
 * is a number of the case: days come from expected.json through data.mjs, heights from the kit's CSV files.
 */
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const WORLD = require("./w07-world.js");
import { macbook } from "./macbook.mjs";

export const DX = 15;
export const SD = 46;
export const HI = 118;
const X1 = 83 * DX;
const xd = (d) => d * DX + DX / 2;
/** The front z of each plate while the block is sliced (slice 1: DE forward, NL back by one slice). */
const SLICE_Z = { NL: 153 - 120, AT: 313, DE: 480 + 120 };

/**
 * Where the display numbers sit (screen points their leaders start from): slide 3's 23 % (its right edge), slide 7's row
 * total (its right edge), slide 14's 27 to 12 (its top edge). The slides place the numbers with the same points.
 */
export const SIVEC_BIG = [432, 526];
/** Slide 3's slip: the point on its top edge its leader starts from (up beside the block, into the courier stratum). */
export const SIVEC_SLIP = [690, 800];
export const SOURCES_TOTAL = [600, 930];
/**
 * Slide 6: the row of eight panels (left, top, width, height, gap), the share of press 2 each panel's fall takes (the first
 * starts at 0, panel k at k times step, every fall lasts len; the block's fill starts with the first landing), the ladder
 * of strata names left of the block (x, rows), the knee of their leaders, the display's top right corner.
 */
export const SILOS = { x: 112, y: 288, w: 198, h: 148, gap: 16, fall: [0.3, 0.06, 0.3], labelX: 112, rungs: Array.from({ length: 8 }, (_, k) => 628 + k * 52), kx: 700, disp: [1808, 108] };
/**
 * Slide 7 (past, proto-past B): the small world block at the lower left (PASTV), the wall of tiles (y0, the tile columns
 * from tx0 to tx1, tile size, row pitch, the gap between groups, the x of the row chips), the card the alarm tile turns
 * into, its plot, the manual search row (objects' x, their top, the "?" at qx).
 */
export const PASTV = { yaw: 10, pitch: 16, hs: 1, box: [112, 800, 500, 952] };
export const PAST = {
  wall: { y0: 352, tx0: 652, tx1: 1808, cols: 30, tw: 33, th: 22, py: 27, gg: 14, headX: 604 },
  card: { x: 1000, y: 386, w: 808, h: 330 },
  plot: [1028, 492, 500, 98],
  hunt: { y: 778, objY: 840, xs: [652, 880, 1180], qx: 1380 },
  badges: { x: 112, y: 336, pitch: 104, w: 400 },
};
PAST.wall.px = (PAST.wall.tx1 - PAST.wall.tx0 - PAST.wall.tw) / (PAST.wall.cols - 1);
/**
 * Slide 8 (now, proto-now A): the MacBook (macbook.mjs), the Claude window scaled into its screen (design size 1040 x 620,
 * its origin and scale), the database cylinder on the left, the two routes, the badge under the laptop, the left column of
 * small print. grid is the box of the twelve file chips in the thread (window units): sources flies its block out of it.
 */
const NOW_MAC = { cx: 1300, top: 270, sw: 900 };
const NOW_M = macbook(NOW_MAC);
const NOW_WY = NOW_M.S.y0 + NOW_M.mb + 14;
const NOW_S = Math.floor(Math.min((NOW_M.S.x1 - NOW_M.S.x0 - 40) / 1040, (NOW_M.S.y1 - 12 - NOW_WY) / 620) * 1000) / 1000;
export const NOW = {
  mac: NOW_MAC, M: NOW_M,
  win: { x: NOW_M.S.x0 + 20, y: NOW_WY, s: NOW_S, w: 1040, h: 620 },
  grid: { x: 118, y: 62, cw: 194, ch: 32, gap: 8, cols: 3, rows: 4 },
  db: { cx: 230, top: 330, w: 220, h: 230, ry: 22 },
  routes: { x0: 356, x1: 812, yDb: 384, yF: 486 },
  badge: { y: 924 },
  col: { x: 112, w: 660 },
};
/** A window point (design units) on the slide. */
export const nowAt = (x, y) => [NOW.win.x + x * NOW.win.s, NOW.win.y + y * NOW.win.s];

/**
 * Slide 8's three zones: press, tools, the first label's anchor point (baseline; ax the label's x anchor) and the step to
 * the next one. The surface's names sit in a row over the block's bracket, the time axis's right-aligned left of its start,
 * the depth's in a column right of the depth bracket. The leaders start from the same points.
 */
export const TOOLS_GRID = [
  { k: 1, tools: [1, 2], scr: [700, 380], step: [420, 0], ax: 0 },
  { k: 2, tools: [3, 7], scr: [548, 520], step: [0, 100], ax: 1 },
  { k: 3, tools: [4, 6, 5, 8], scr: [1510, 520], step: [0, 100], ax: 0 },
];
/** A tool label's anchor point, offset by o. */
export const toolAt = (g, n, o = [0, 0]) => {
  const G = TOOLS_GRID[g];
  return { scr: [G.scr[0] + n * G.step[0] + o[0], G.scr[1] + n * G.step[1] + o[1]] };
};
/** Slide 8's slip under the block: the middle of its top edge. */
export const TOOLS_SLIP = [1010, 900];
export const STEP4_DISP = [1096, 892];
/** Slide 16's "bis 2 kg": on paper right of the cores, under the slip (its bottom), its leader down onto the back ridge. */
export const STEP4_LIGHT = 300;
/** Slide 11's 23 %: its bottom right corner on paper under the block (its leader starts just right of it). */
export const STEP1_BIG = [1380, 1000];
/** Slide 14's paper row over the block: the 14 and the onset label stand on it (their bottoms). */
export const STEP2_ROW = 338;
/** The onset label stands one row higher, so the deploy label fits under it right of the onset line. */
export const STEP2_ROW_UP = 46;
/** Slide 19's paper row over the block: the deploy label stands on it (its bottom). */
export const LIMITS_ROW = 396;

/** Slide 24's split: the rule, the ground line of the flat block and where its strata are cut (above the page counter). */
export const YOURS = { split: 880, ground: 832, bottom: 1008 };
/** The canvas boxes: full slides hold the block right of the words, live slides inside the panel right of the rule. */
const FULL = [720, 170, 1856, 1000];
const PANEL = [904, 190, 1856, 1000];
const LIVE_CLIP = [880, 176, 1920, 1080];
const CANVAS = [0, 0, 1920, 1080];

/**
 * yaw and pitch in degrees, hs the soil scale of the view (1, the proportional plate, unless the sag is the subject), z the
 * depth range the view must hold (slices move DE forward, NL back), x the day range it must hold, box the screen box the
 * framed range lands in. A crop {at, to, f} then zooms the framed view by f about the world point at and puts that point on
 * the screen point to; clip is the canvas box the view draws in (labels clip with it).
 */
/**
 * The flat view whose front face covers the twelve file chips of slide 8's thread exactly: as tall as the chip grid (the
 * German ridge's top to the block's floor), centred on it; a flat view's box top is its ground line.
 */
function lapView(d) {
  const g = NOW.grid, [x0, y0] = nowAt(g.x, g.y), [x1, y1] = nowAt(g.x + g.cols * g.cw + (g.cols - 1) * g.gap, g.y + g.rows * g.ch + (g.rows - 1) * g.gap);
  const ridge = HI * Math.max(...d.series.index.DE.t), z = (y1 - y0) / (368 + ridge), w = X1 * z, cx = (x0 + x1) / 2;
  return { yaw: 0, pitch: 0, hs: 1, box: [cx - w / 2, y0 + ridge * z, cx + w / 2, y1], flat: true };
}
function views(d) {
  const S = d.strata, fl = d.day("problem.first_low_day"), at0 = d.day("prediction.at_valid_from"), jd = d.day("join.boundary_date");
  const flag = d.day("digest.de_first_flag_asof");
  return {
    // act 2: the twelve kit files in the Claude window on slide 8's laptop (the flat block slide 9 flies out of), the silos
    // block under the row of panels, past's small block at the lower left, now's block inside the database cylinder, the
    // plan's loop view (the whole block with room for the loop round it)
    lap: lapView(d),
    silos: { yaw: 10, pitch: 16, hs: 1, box: [600, 470, 1856, 1012] },
    pastv: PASTV,
    nowdb: { yaw: 10, pitch: 16, hs: 1, box: [NOW.db.cx - NOW.db.w / 2 + 14, NOW.db.top + 30, NOW.db.cx + NOW.db.w / 2 - 14, NOW.db.top + NOW.db.h - 22] },
    planLoop: { yaw: 8, pitch: 24, hs: 1, box: [760, 380, 1600, 880] },
    band: { yaw: 0, pitch: 0, hs: 1, box: [880, 884, 1920, 1080], flat: true, clip: [880, 884, 1920, 1080] },
    above: { yaw: 8, pitch: 34, hs: 1.5, box: [860, 200, 1856, 1000] },
    sag: { yaw: 8, pitch: 20, hs: 2.2, box: FULL, clip: [980, 0, 1920, 1080], crop: { at: [xd(fl + 10), HI * 1.1, 480], to: [1400, 540], f: 1.5 } },
    qfull: { yaw: 8, pitch: 18, hs: 1, box: [940, 330, 1856, 960] },
    high: { yaw: 6, pitch: 18, hs: 1, box: [980, 200, 1856, 1000], crop: { at: [xd(fl), -184, 480], to: [1400, 760], f: 1.4 } },
    face: { yaw: 3, pitch: 8, hs: 1, box: [860, 200, 1856, 1000], crop: { at: [0, -184, 480], to: [900, 730], f: 1.6 } },
    tools: { yaw: 16, pitch: 14, hs: 1, box: [600, 380, 1420, 880], z: [-130, 610] },
    under: { yaw: 16, pitch: 6, hs: 1, box: FULL, z: [0, 530], crop: { at: [xd(fl) - 60, -120, 480], to: [1290, 600], f: 1.6 } },
    faceLive: { yaw: 4, pitch: 10, hs: 1, box: [904, 230, 1660, 960], clip: LIVE_CLIP, crop: { at: [X1, -184, 480], to: [1640, 640], f: 1.7 } },
    slices: { yaw: 14, pitch: 30, hs: 1.7, box: [904, 400, 1856, 950], z: [-130, 610], clip: LIVE_CLIP },
    axisLive: { yaw: 6, pitch: 14, hs: 1, box: [904, 300, 1856, 900], z: [0, 540], x: [d.dayOf("2026-10-15") * DX, X1], clip: LIVE_CLIP, crop: { at: [xd(fl) - 60, 20, 520], to: [1330, 650], f: 1.3 } },
    roots: { yaw: 4, pitch: 8, hs: 1, box: PANEL, z: [0, 480], clip: LIVE_CLIP, crop: { at: [xd(fl), (S[2].top + S[4].bot) / 2, 480], to: [1330, 660], f: 2 } },
    drill: { yaw: 6, pitch: 12, hs: 1, box: PANEL, z: [0, 480], clip: LIVE_CLIP, crop: { at: [xd(jd) + 40, S[3].top, 480], to: [1400, 680], f: 1.2 } },
    austria: { yaw: 16, pitch: 28, hs: 1, box: PANEL, z: [-130, 610], clip: LIVE_CLIP, crop: { at: [xd(at0), HI, 313], to: [1380, 540], f: 1.15 } },
    whys: { yaw: 6, pitch: 10, hs: 1, box: PANEL, z: [0, 480], clip: LIVE_CLIP, crop: { at: [xd(fl), -200, 480], to: [1330, 600], f: 1.5 } },
    // slide 18: the joined block from higher up, so its top face holds the four transcripts; the join stays in view
    notes: { yaw: 12, pitch: 24, hs: 1, box: PANEL, z: [0, 480], clip: LIVE_CLIP, crop: { at: [xd(d.day("problem.first_low_day")), HI, 0], to: [1320, 410], f: 1.75 } },
    limits: { yaw: 8, pitch: 16, hs: 1, box: [720, 250, 1500, 900], z: [0, 540] },
    measured: { yaw: 8, pitch: 22, hs: 1, box: [880, 300, 1856, 900] },
    stake: { yaw: 8, pitch: 12, hs: 1, box: FULL, x: [0, X1 + 60], clip: [960, 150, 1920, 1080], crop: { at: [xd(flag), HI, 480], to: [1300, 640], f: 1.8 } },
    // act 4: the data health (the right end of the block, the drawer room right of it), the block small left of its pipes, the loop, yours
    health: { yaw: 8, pitch: 16, hs: 1, box: [1000, 300, 1560, 960], z: [0, 540], clip: [960, 150, 1920, 1080], crop: { at: [X1 - 200, -184, 480], to: [1300, 600], f: 2.3 } },
    // slides 22 and 23: the block in the right half under the rail, its floor clear of the morning track (22) and of the
    // change list's row under it (23); slide 24: the block laid flat as the ground of the right panel (the strata cut at 1008)
    sched: { yaw: 8, pitch: 14, hs: 1, box: [1000, 352, 1808, 690], x: [0, X1 + 60], clip: [960, 110, 1920, 1080] },
    loopA: { yaw: 11, pitch: 17, hs: 1, box: [1000, 400, 1808, 860], x: [0, X1 + 60], clip: [960, 110, 1920, 1080] },
    yground: { yaw: 0, pitch: 0, hs: 0.01, box: [YOURS.split, YOURS.ground, 1920, YOURS.bottom], flat: true, clip: [YOURS.split + 2, 110, 1920, YOURS.bottom] },
  };
}
/** The largest zoom at which the framed range (with the seal on top and the rulers under it) fits the view's box, then the crop. */
function fit(v) {
  const [x0, y0, x1, y1] = v.box;
  const c = { yaw: v.yaw, pitch: v.pitch, tx: 0, ty: 0, tz: 0, zoom: 1, cx: 0, cy: 0, hs: v.hs };
  const K = WORLD.camera(c), pts = [];
  const ys = v.flat ? [0, -SD] : [-368 - 34, HI * v.hs * 1.14 + 20];
  for (const x of v.x ?? [0, X1]) for (const y of ys) for (const z of v.z ?? [0, 480]) pts.push(WORLD.project(K, x, y, z));
  const px = pts.map((q) => q[0]), py = pts.map((q) => q[1]);
  let zoom = Math.min((x1 - x0) / (Math.max(...px) - Math.min(...px)), v.flat ? Infinity : (y1 - y0) / (Math.max(...py) - Math.min(...py)));
  let cx = (x0 + x1) / 2 - zoom * (Math.max(...px) + Math.min(...px)) / 2, cy = (y0 + y1) / 2 - zoom * (Math.max(...py) + Math.min(...py)) / 2;
  if (v.flat) cy = y0 - zoom * WORLD.project(K, 0, 0, 480)[1];
  if (v.crop) {
    zoom *= v.crop.f;
    const q = WORLD.project(K, ...v.crop.at);
    cx = v.crop.to[0] - zoom * q[0];
    cy = v.crop.to[1] - zoom * q[1];
  }
  const [k0, k1, k2, k3] = v.clip ?? CANVAS;
  return { ...c, zoom: Math.round(zoom * 1000) / 1000, cx: Math.round(cx), cy: Math.round(cy), x0: k0, y0: k1, x1: k2, y1: k3 };
}
const camsOf = (d) => Object.fromEntries(Object.entries(views(d)).map(([name, v]) => [name, fit(v)]));

/** The screen point of a world point under a camera (for build-time placement). */
export const screen = (c, x, y, z) => WORLD.project(WORLD.camera(c), x, y, z).map((n) => Math.round(n));

/** The y of stratum k at share f of its thickness (0 = its top, 1 = its floor). */
const ysOf = (d) => (k, f = 0.5) => d.strata[k].top + (d.strata[k].bot - d.strata[k].top) * f;

/**
 * The five roots, Ishikawa turned by 90 degrees: the spine runs straight down from the head (the German ridge on the first
 * low day) to the courier stratum; four bones fan out from it, tips 85 units apart, each ending inside the stratum its
 * suspect lives in, at 45 degrees where the depth allows. order is the growing order (spine first).
 */
export function rootsOf(d) {
  const hx = xd(d.day("problem.first_low_day")), ys = ysOf(d);
  const root = (id, dx, k, order) => {
    const ty = ys(k, 0.55);
    return { id, order, k, tip: [hx + dx, ty], from: [hx, Math.min(-4, ty + Math.abs(dx))], s: k + 1, verdict: d.get(`test.${id}`) };
  };
  return [root("deploy", -170, 1, 1), root("meta", -85, 0, 2), root("delivery", 0, 3, 0), root("goods_demand", 85, 4, 3), root("payment", 170, 5, 4)];
}

/** Root label slots on slide 13: one column right of the bones, top to bottom in the order of the tips' depth. */
export const rootSlots = (roots) => [...roots].sort((a, b) => b.tip[1] - a.tip[1]).map((r, i) => ({ id: r.id, y: 330 + i * 120 }));
/**
 * The is / is-not rows of slide 13, on paper over the sliced block: "Ist: DE" and its four ticks in the top row (a leader
 * down the block's left side onto the German plate), "Ist nicht: NL" and its tick in the row under it, right over the Dutch
 * plate. Screen baselines; the x of each row comes from the slices camera (plan step1.rows).
 */
export const STEP1_ROWS = { DE: 286, NL: 364 };
/** The ladder of slides 7 and 10: one evenly spaced screen row per stratum, so a 28 px label never sits on a thin stratum. */
export const ladder = (y0, step) => Array.from({ length: 8 }, (_, k) => Math.round(y0 + k * step));

/** The strata the wall of slide 7 has tiles of (its daily tables), as a hot list. */
const dailyHot = (d) => d.wall.groups.map((g) => d.strata.findIndex((s) => s.id === g.id)).join(",");
/** Tools' last state (every zone drawn): plan's entry. */
const TOOLS_END = { zoneTop: 1, slice: 1, pinAxis: 1, pins: 1, axisBold: 1, zoneDepth: 1, roots: 1, whys: 1, focus: 9 };

/** Every world slide's plan. Keys of a press state that are not named keep the state of the press before. */
export function plans(d) {
  const CAMS = camsOf(d), cam = (name) => CAMS[name], ys = ysOf(d);
  const roots = rootsOf(d);
  const fl = d.day("problem.first_low_day"), win0 = fl - d.get("rules.change_window_days"), hx = xd(fl);
  const at0 = d.day("prediction.at_valid_from"), jd = d.day("join.boundary_date");
  const pins = d.changeLog.map((r) => {
    const day = d.dayOf(r.changed_at);
    return { day, deploy: r.changed_at.slice(0, 10) === d.get("log.first_after"), dim: day < win0 || day >= fl, hollow: r.scope !== "all" && !r.scope.includes("DE") };
  });
  const whyDepths = [ys(2), ys(3), ys(4), ys(5), ys(6)];
  const ticket = d.dayOf(d.ticket.created);
  const roadX = [600, 790];
  const rungs = ladder(416, 60);
  const streams = d.strata.map((s, k) => ({ k, glyph: s.glyphs[0], delay: (7 - k) * 0.025 }));
  const roadKind = (id) => (id === "ads" ? "roadDot" : id === "shop" || id === "courier" ? "roadInk" : "road");
  const focus = (n) => ({ focus: n });
  const ridgeAt = (x) => HI * d.series.index.DE.t[Math.min(82, Math.floor(x / DX))];
  const drillTop = Math.min(...roots.map((r) => screen(cam("drill"), r.tip[0], ridgeAt(r.tip[0]), 480)[1]));
  const ring = screen(cam("austria"), xd(at0), HI, 313);
  // the five survey stops sit in the middle of five strata, so each stop name stands inside one face
  const stops = [0, 2, 3, 5, 7].map((k) => ys(k));
  // slide 13's rows: the German one starts just left of the German plate's day 1 (its leader runs straight down there)
  const deRowX = screen(cam("slices"), xd(1), 0, SLICE_Z.DE)[0] - 14;
  const P = {
    sivec: {
      entry: { cam: cam("band"), deData: 0, seal: 0 },
      skopje: [X1 - 80, 1.9, 0],
      landX: { NL: xd(30), AT: xd(46), DE: xd(56) },
      parcels: true,
      steps: [
        { cam: cam("above"), deData: 0, seal: 0 },
        { route: 1, parcels: 1 },
        { deData: 1, expected: 1, lost: 1, onset: 1, deSolid: 1, pale: 1, lead2: 1 },
        { seal: 1 },
        { lead: 1 },
      ],
      wins: [null, { route: [0, 0.5], parcels: [0.2, 1, "lin"] }, { expected: [0.6, 1], lost: [0.7, 1], onset: [0.5, 0.9], deSolid: [0, 0.5], pale: [0, 0.5], lead2: [0.6, 1] }, null, { lead: [0.4, 1] }],
      leads: [
        { key: "lead", via: "v", a: { scr: SIVEC_SLIP }, b: { c: "DE", x: 0, sk: 3, dx: 26 } },
        { key: "lead2", a: { scr: [SIVEC_BIG[0], SIVEC_BIG[1]] }, b: { c: "DE", x: xd(fl + 12), hy: 0.88 } },
      ],
    },
    question: {
      entry: { cam: cam("above"), expected: 1, lost: 1, deSolid: 1, onset: 1, pale: 1 },
      steps: [{ cam: cam("sag"), expected: 1, lost: 1, deSolid: 1, onset: 0, pale: 1 }, { lead: 1 }, { cam: cam("qfull"), hot: "0,1,2,3,4,5,6,7", hotOn: 1, lead2: 1, sweep: 1, deSolid: 0, pale: 0 }, {}],
      wins: [null, { lead: [0.3, 1] }, { hotOn: [0.85, 1], lead2: [0.4, 0.9], sweep: [0.04, 0.96, "lin"], deSolid: [0, 0.25], pale: [0, 0.25] }],
      leads: [
        { key: "lead", via: "h", a: { scr: [936, 300] }, b: { c: "DE", ridge: 72, band: "t", y: 6 } },
        ...d.strata.map((s, k) => ({ key: "lead2", a: { scr: [874, ladder(560, 60)[k]] }, b: { c: "DE", x: 0, sk: k } })),
      ],
    },
    // slide 6: from the question's last view (every stratum hot) to the block under the row of panels; the block empties,
    // fills stratum by stratum as the panels land (left to right, in the panels' order), then the seam's two strata stand out
    silos: {
      entry: { cam: cam("qfull"), fill: 1, hot: "0,1,2,3,4,5,6,7", hotOn: 1, lead2: 1 },
      fillX: true,
      steps: [{ cam: cam("silos"), fill: 0, hotOn: 0, lead2: 0 }, { hot: "" }, { fill: 1, lead: 1 }, { hot: "2,3", hotOn: 1, pale: 1 }],
      wins: [{ fill: [0, 0.4], hotOn: [0, 0.35], lead2: [0, 0.2] }, null, { fill: [SILOS.fall[0], 1, "lin"], lead: [0.8, 1] }, { hotOn: [0, 0.6], pale: [0, 0.6] }],
      leads: d.strata.map((s, k) => ({ key: "lead", via: "k", kx: SILOS.kx, a: { scr: [SILOS.labelX + 8, SILOS.rungs[k]] }, b: { c: "DE", x: 0, sk: k } })),
    },
    // slide 7 (proto-past B): the block flies small into the lower left; on press 1 its daily strata light (the pipes and the
    // wall are slides-a's and w07-data.js's)
    past: {
      entry: { cam: cam("silos"), fill: 1, hot: "2,3", hotOn: 1, pale: 1, lead: 1 },
      steps: [{ cam: cam("pastv"), fill: 1, hot: "", hotOn: 0, pale: 0, lead: 0 }, { hot: dailyHot(d), hotOn: 1 }, {}, {}, {}, {}, {}, {}],
      wins: [{ cam: [0, 0.85], hotOn: [0, 0.4], pale: [0, 0.4], lead: [0, 0.2] }, { hotOn: [0, 0.5] }],
    },
    // slide 8 (proto-now A): past's block flies into the database cylinder and fades there (the cylinder grows over it); the
    // flight starts while the wall's last tiles stream into their chips, it lands before the cylinder's outline appears
    now: {
      entry: { cam: cam("pastv"), fill: 1, block: 1, hot: dailyHot(d), hotOn: 1 },
      steps: [{ cam: cam("nowdb"), hotOn: 0, block: 0 }, {}, {}, {}, {}, {}],
      wins: [{ cam: [0.3, 0.68], hotOn: [0.3, 0.6], block: [0.7, 0.88] }],
    },
    // slide 9: the whole block inside the loop (the loop and its stations are the slide's own overlay)
    // slide 11: from tools' last view, its zones fade while the camera pulls back to the whole block inside the loop
    plan: {
      entry: { cam: cam("tools"), ...TOOLS_END },
      roots,
      pins,
      whyDepths,
      axisDays: [0, fl, 82],
      steps: [{ cam: cam("planLoop"), ...Object.fromEntries(Object.keys(TOOLS_END).map((key) => [key, 0])) }, {}, {}],
      wins: [{ cam: [0.1, 1], zoneTop: [0, 0.3], slice: [0, 0.4], pinAxis: [0, 0.3], pins: [0, 0.3], axisBold: [0, 0.3], zoneDepth: [0, 0.3], roots: [0, 0.4], whys: [0, 0.3], focus: [0, 0.2] }],
    },
    sources: {
      // the block holds in the laptop's file grid while the chips over it leave, then the camera pulls to the face view; the
      // roads draw only once the block has left the grid
      entry: { cam: cam("lap"), fill: 1, roads: 0 },
      streams,
      roadX,
      ladder: rungs,
      steps: [{ cam: cam("face"), fill: 0, roads: 1 }, {}, { fill: 1, streams: 1, ruler: 1, fillFlash: 1, solid: "2,3", solidOn: 1, pale: 1, lead2: 1 }, {}, { refill: 1, lead3: 1 }],
      wins: [{ cam: [0.2, 1], roads: [0.45, 0.9] }, null, { fill: [0.2, 0.85], streams: [0, 1, "lin"], ruler: [0.6, 1], solidOn: [0.85, 1], pale: [0.85, 1], lead2: [0.8, 1] }, null, { refill: [0.1, 1], lead3: [0.3, 1] }],
      leads: [
        ...d.strata.map((s, k) => ({ key: "roads", g: roadKind(s.id), via: "k", kx: roadX[1], a: { scr: [roadX[0] + 48, rungs[k]] }, b: { c: "DE", x: 0, sk: k } })),
        { key: "lead2", via: "h", a: { scr: SOURCES_TOTAL }, b: { c: "DE", x: 0, y: -368, dx: -16 } },
        { key: "lead3", a: { scr: [(roadX[0] + roadX[1]) / 2, rungs[0] - 56] }, b: { scr: [(roadX[0] + roadX[1]) / 2, rungs[0] - 20] } },
      ],
    },
    tools: {
      entry: { cam: cam("face"), fill: 1, solid: "2,3", solidOn: 1, pale: 1 },
      roots,
      pins,
      whyDepths,
      axisDays: [0, fl, 82],
      // one zone per press, each drawn in solid ink: the surface's bracket over the block (and the German plate solid), the
      // time axis in front of it, the depth bracket beside it; the zones before step back
      steps: [
        { cam: cam("tools"), focus: 0, solidOn: 0, pale: 0 },
        { zoneTop: 1, slice: 1, deSolid: 1, ...focus(1) },
        { pinAxis: 1, pins: 1, axisBold: 1, deSolid: 0, ...focus(2) },
        { zoneDepth: 1, roots: 1, whys: 1, ...focus(3) },
        focus(9),
      ],
      wins: [{ solidOn: [0, 0.4], pale: [0, 0.4] }, { zoneTop: [0, 0.6], slice: [0.3, 1], deSolid: [0.2, 0.7] }, { pinAxis: [0, 0.5], pins: [0.2, 1], axisBold: [0.4, 0.9], deSolid: [0, 0.4] }, { zoneDepth: [0, 0.6], roots: [0.1, 0.7], whys: [0.4, 1] }],
      leads: [
        ...TOOLS_GRID[0].tools.map((i, n) => ({ key: "zoneTop", g: "f1", via: "v", a: toolAt(0, n, [10, -4]), b: { c: "NL", zf: "back", x: X1 * (0.08 + n * 0.5), hy: 1.5, sx: toolAt(0, n, [10, 0]).scr[0] } })),
        ...TOOLS_GRID[1].tools.map((i, n) => ({ key: "pinAxis", g: "f3", via: "h", a: toolAt(1, n, [-4, -12]), b: { c: "DE", x: 0, y: 0, z: 520 } })),
        ...TOOLS_GRID[2].tools.map((i, n) => ({ key: "zoneDepth", g: "f4", a: toolAt(2, n, [4, -12]), b: { c: "NL", zf: "back", x: X1, y: 0, dx: 34, sy: toolAt(2, n, [0, -12]).scr[1] } })),
        { key: "whys", g: "f4", via: "v", a: { scr: [TOOLS_SLIP[0], TOOLS_SLIP[1] - 4] }, b: { tip: "delivery" } },
      ],
    },
    setup: {
      entry: { cam: cam("planLoop") },
      fillX: true,
      steps: [{ cam: cam("faceLive"), fill: 0 }, {}, { fill: 1, ruler: 1, lead: 1, solid: "0,1,2,3,4,5,6,7", solidOn: 1 }, { dateRuler: 1 }],
      wins: [null, null, { fill: [0, 1, "lin"], ruler: [0.5, 1], lead: [0.6, 1], solidOn: [0, 0.05] }, { dateRuler: [0, 0.8] }],
      leads: d.strata.map((s, k) => ({ key: "lead", via: "k", kx: 1688, a: { c: "DE", x: X1, sk: k, dx: 6 }, b: { scr: [1712, ladder(300, 70)[k]] } })),
    },
    step1: {
      entry: { cam: cam("faceLive"), solid: "0,1,2,3,4,5,6,7", solidOn: 1 },
      rows: { DE: [deRowX, STEP1_ROWS.DE], NL: [screen(cam("slices"), xd(1), 0, SLICE_Z.NL)[0], STEP1_ROWS.NL] },
      // the four corner brackets round the sag (w07-world.js: from the cut day less 30 to the block's end plus 10, from 14 under
      // the ground to 1.08 of the plate's height plus 20): top left, top right, bottom left, bottom right, each fact just outside
      brackets: [[d.series.cut.DE * DX - 30, 1.08, 20, -10], [X1 + 10, 1.08, 20, -10], [d.series.cut.DE * DX - 30, 0, -14, 10], [X1 + 10, 0, -14, 10]].map(([x, hy, y, dy]) => ({ c: "DE", x, hy, y, dy })),
      steps: [{ cam: cam("slices") }, {}, { brackets: 1, expected: 1, lost: 1, lead3: 1 }, { slice: 1, deSolid: 1, pale: 1, lead4: 1 }, { lead: 1 }],
      wins: [null, null, { expected: [0.3, 0.8], lost: [0.5, 1], lead3: [0.5, 1] }, { deSolid: [0.4, 1], pale: [0.4, 1], lead4: [0.5, 1] }, { lead: [0.5, 1] }],
      leads: [
        { key: "lead", via: "v", a: { scr: [1742, 318] }, b: { c: "DE", ridge: ticket, band: "t", y: 4 } },
        { key: "lead3", via: "h", a: { scr: [STEP1_BIG[0] + 4, STEP1_BIG[1] - 48] }, b: { c: "DE", x: xd(78), hy: 0.9 } },
        { key: "lead4", via: "v", a: { scr: [deRowX + 14, STEP1_ROWS.DE] }, b: { c: "DE", ridge: 1, band: "t", y: 8 } },
      ],
    },
    step2: {
      entry: { cam: cam("slices"), slice: 1, deSolid: 1, expected: 1, lost: 1, pale: 1 },
      pins,
      pinH: 64,
      pinR: 10,
      window: [win0, fl - 1],
      axisDays: [d.dayOf("2026-10-15"), fl, 82],
      steps: [{ cam: cam("axisLive"), slice: 0, deSolid: 0, expected: 0, lost: 0, pale: 1 }, {}, { pinAxis: 1, pins: 1 }, { window: 1, onset: 1, pinRing: 1, axisBold: 1, lead2: 1 }, { lead: 1 }],
      wins: [null, null, { pinAxis: [0, 0.4], pins: [0.25, 1] }, { window: [0, 0.6], axisBold: [0.3, 0.8], lead2: [0.6, 1] }, { lead: [0.5, 1] }],
      leads: [
        // the slip's leader runs down beside the onset label, then left onto the ridge of the ticket's day
        { key: "lead", via: "v", a: { scr: [1744, 257] }, b: { c: "DE", ridge: ticket, band: "t", y: 10 } },
        // the 14 stands on paper over the window, its leader down onto the window; the onset label flies on the onset line
        { key: "lead2", a: { c: "DE", x: (win0 + fl) / 2 * DX, y: 0, z: 534, sy: STEP2_ROW }, b: { c: "DE", x: (win0 + fl) / 2 * DX, y: 0, z: 534 } },
        { key: "lead2", a: { c: "DE", x: fl * DX, sy: STEP2_ROW - STEP2_ROW_UP }, b: { c: "DE", x: fl * DX, hy: 1.25 } },
        // the deploy's label stands on the lower row right of the onset line, its leader down onto the deploy pin's ring
        { key: "lead2", a: { c: "DE", x: xd(d.deployDay), y: 0, z: 520, sy: STEP2_ROW }, b: { c: "DE", x: xd(d.deployDay), y: 0, z: 520, dy: -82 } },
      ],
    },
    step3: {
      entry: { cam: cam("axisLive"), pale: 1, axisBold: 1 },
      roots,
      whyDepths,
      steps: [{ cam: cam("roots"), slice: 0, ghost: 1, pale: 1 }, {}, { roots: 1, lead: 1, lead2: 1, tipsSolid: 1 }, {}, { hollow: 1, whys: 1 }],
      wins: [null, null, { roots: [0, 0.7], lead: [0.6, 1], lead2: [0.5, 1], tipsSolid: [0.7, 1] }, null, { hollow: [0, 0.8], whys: [0.2, 1] }],
      leads: [
        { key: "lead", g: "dot", via: "h", a: { scr: [1180, 236] }, b: { tip: "delivery", y: 0 } },
        ...rootSlots(roots).map((s) => ({ key: "lead2", a: { tip: s.id }, ra: 12, b: { scr: [1644, s.y] } })),
      ],
    },
    step4: {
      entry: { cam: cam("roots"), ghost: 1, roots: 1, tipsSolid: 1, pale: 1 },
      roots,
      trayY: drillTop - 24,
      coreLen: 110,
      heavy: { day: jd, base: d.get("join.de_heavy_per_day_base"), after: d.get("join.de_heavy_per_day_after"), max: Math.ceil(d.get("join.de_heavy_per_day_base") / 5) * 5 },
      steps: [
        { cam: cam("drill"), slice: 0, ghost: 1, roots: 1, hollow: 1, tipsSolid: 0, pale: 1 },
        {},
        { drill: 1, cores: 1, coreAcc: 1 },
        { hot: "2,3", hotOn: 1 },
        // hot switches at the press middle; hotOn starts there
        { join: 1, facies: 1, step: 1, dimOthers: 1, lead: 1, solid: "2,3", solidOn: 1 },
        { lead2: 1 },
      ],
      wins: [null, null, { drill: [0, 0.5], cores: [0.2, 1], coreAcc: [0.85, 1] }, { hotOn: [0.5, 1] }, { facies: [0, 0.6], join: [0.2, 0.9], step: [0.3, 1], lead: [0.6, 1], solidOn: [0, 0.4] }, { lead2: [0.45, 1] }],
      leads: [
        { key: "lead", via: "v", a: { scr: STEP4_DISP }, b: { c: "DE", x: jd * DX, sk: 2, sf: 0.62 } },
        { key: "lead2", a: { c: "DE", ridge: 80, band: "l", zf: "back", sy: STEP4_LIGHT }, b: { c: "DE", ridge: 80, band: "l", zf: "back", y: 4 } },
      ],
    },
    step5: {
      entry: { cam: cam("drill"), ghost: 1, roots: 1, join: 1, facies: 1, dimOthers: 1, solid: "2,3", solidOn: 1, pale: 1 },
      roots,
      arrowFrom: [ring[0] - 300, ring[1] - 250],
      steps: [
        { cam: cam("drill"), ghost: 1, roots: 1, join: 1, facies: 1, dimOthers: 1, solid: "2,3", solidOn: 1, pale: 1 },
        { cam: cam("austria"), slice: 1, ghost: 0, dimDE: 1, roots: 0, join: 0, facies: 0, dimOthers: 0, split: 1, solidOn: 0 },
        { arrow: 1, ring: 1 },
        { seal: 0, atData: 1, faciesAT: 1, atTick: 1, atSolid: 1 },
        {},
      ],
      wins: [null, { solidOn: [0, 0.4] }, { arrow: [0, 0.8], ring: [0.75, 1] }, { seal: [0, 0.25], atData: [0.25, 0.8, "lin"], faciesAT: [0.6, 0.85], atTick: [0.8, 1], atSolid: [0.7, 1] }],
    },
    // slide 18: back from Austria to the joined block; the join comes back in the accent (the seam the notes explain);
    // the transcripts, the lifted line and its thread are drawn by slides-b (notesSheets) on this camera
    notes: {
      entry: { cam: cam("austria"), slice: 1, dimDE: 1, split: 1, seal: 0, atData: 1, faciesAT: 1, atTick: 1, atSolid: 1, arrow: 1, ring: 1, pale: 1 },
      roots,
      steps: [
        { cam: cam("notes"), slice: 0, dimDE: 0, split: 0, seal: 0, atData: 1, atTick: 0, atSolid: 0, faciesAT: 0, arrow: 0, ring: 0, join: 1, facies: 1, solid: "2,3", solidOn: 1, pale: 1 },
        { lead: 1 },
        {},
        {},
        { lead2: 1 },
      ],
      wins: [{ arrow: [0, 0.3], ring: [0, 0.3], atTick: [0, 0.3], join: [0.45, 1], facies: [0.5, 1], solidOn: [0.5, 1] }, { lead: [0.5, 1] }, null, null, { lead2: [0.3, 0.8] }],
      leads: [],
    },
    limits: {
      entry: { cam: cam("notes"), seal: 0, atData: 1, join: 1, facies: 1, solid: "2,3", solidOn: 1, pale: 1 },
      pins,
      axisDays: [0, fl, 82],
      pullPx: 300,
      deployDay: d.deployDay,
      driftShare: d.get("platform.reported_pct_of_orders") / 100,
      steps: [
        { cam: cam("limits"), split: 0, seal: 1, slice: 0, dimDE: 0, ghost: 0, atData: 0, atSolid: 0, pale: 1 },
        { pull: 1, hole: 1 },
        {},
        { pinAxis: 1, pins: 1, pinRing: 1, trap: 1, lead2: 1 },
        { drift: 1, lead: 1 },
      ],
      wins: [null, { pull: [0, 0.8] }, null, { pinAxis: [0, 0.4], pins: [0.2, 0.7], trap: [0.5, 1], lead2: [0.6, 1] }, { drift: [0, 0.9, "lin"], lead: [0.7, 1] }],
      // the 125 % (slides-b DRIFT_DX right of the block's end) and its leader to the end of the drift line
      leads: [
        { key: "lead", a: { c: "DE", x: X1, hy: 1.25, dx: 70 }, b: { c: "DE", x: xd(81), y: ridgeAt(xd(81)) * (d.get("platform.reported_pct_of_orders") / 100) } },
        // the deploy's label stands on paper over the block, its leader down onto the deploy pin's ring (pinH 46 + r 15)
        { key: "lead2", a: { c: "DE", x: xd(d.deployDay), y: 0, z: 520, sy: LIMITS_ROW }, b: { c: "DE", x: xd(d.deployDay), y: 0, z: 520, dy: -64 } },
      ],
    },
    measured: {
      entry: { cam: cam("limits") },
      steps: [{ cam: cam("measured"), block: 0.3 }, {}, {}, {}],
    },
  };
  Object.assign(P, systemPlans(d, cam, P));
  return P;
}
/**
 * Act 4's plans (slides 20 to 24): the digest leaves the limits drawer by sliding it back in; the data health pulls it out
 * again and stops the ads stratum short of the morning; the schedule loads the block on one morning and runs the roots down
 * to the cause; the loop writes the entry into the change list and reads the courier stratum first; yours lays the block
 * flat as the ground of the room's own sources (the cover's globe rises over it, w07-system.js).
 */
function systemPlans(d, cam, P) {
  const L = P.limits, flag = d.day("digest.de_first_flag_asof"), last = d.dayOf(d.system.late.lastDay);
  const stakeEnd = { cam: cam("stake"), block: 1, expected: 1 };
  return {
    digest: {
      pins: L.pins, axisDays: L.axisDays, pullPx: L.pullPx, deployDay: L.deployDay, driftShare: L.driftShare,
      entry: { cam: cam("limits"), seal: 1, pale: 1, pull: 1, hole: 1, pinAxis: 1, pins: 1, pinRing: 1, trap: 1, drift: 1 },
      steps: [{ ...stakeEnd, pull: 0, hole: 0, pinAxis: 0, pins: 0, pinRing: 0, trap: 0, drift: 0, pale: 0 }, {}, {}, {}, {}],
      wins: [{ pull: [0, 0.6], hole: [0.3, 0.7], pins: [0, 0.3], pinAxis: [0, 0.3], pinRing: [0, 0.3], trap: [0, 0.3], drift: [0, 0.3] }],
      leads: [],
    },
    health: {
      pullPx: HEALTH_PULL,
      entry: stakeEnd,
      steps: [{ cam: cam("health"), expected: 0 }, { pull: 1, hole: 1 }, {}, {}],
      wins: [null, { pull: [0, 0.7], hole: [0.25, 0.7] }],
      // the ads stratum's line on the front face (screen points of the settled view, drawn by slides-c): in ink for two weeks to
      // the end of its last day, then open to the morning of the digest; its label stands right of the block
      gap: [xd(last - 14), xd(last) + 7.5, xd(flag) + 7.5].map((x) => screen(cam("health"), x, ysOf(d)(0), 480)),
    },
    // slide 22: the drawer goes back, the morning check fills the block, the signal, then the roots run down to the cause
    schedule: {
      pullPx: HEALTH_PULL,
      roots: rootsOf(d),
      entry: { cam: cam("health"), pull: 1, hole: 1, expected: 0 },
      steps: [{ cam: cam("sched"), pull: 0, hole: 0, fill: 0, expected: 0 }, { fill: 1, fillFlash: 1 }, { expected: 1 }, { roots: 1, join: 1 }, {}],
      wins: [{ pull: [0, 0.45], hole: [0, 0.35], fill: [0.45, 0.85] }, { fill: [0, 0.9, "lin"] }, { expected: [0.05, 0.5] }, { roots: [0.3, 0.85], join: [0.62, 1] }, {}],
    },
    // slide 23: the entry lands in the change list (the bottom stratum in ink), then the next alert reads the courier stratum first
    loop: {
      roots: rootsOf(d),
      entry: { cam: cam("sched"), fill: 1, expected: 1, roots: 1, join: 1 },
      steps: [{ cam: cam("loopA"), fill: 1, expected: 1, roots: 1, join: 1 }, { solid: "7", solidOn: 1 }, { solidOn: 0, roots: 0, hot: "3", hotOn: 1 }, {}],
      wins: [null, { solidOn: [0.55, 0.85] }, { solidOn: [0, 0.3], roots: [0.35, 0.8], hotOn: [0.5, 0.9] }],
    },
    // slide 24: from the loop's end the block lays itself flat as the ground; step 1 lights the shop stratum (a first source)
    yours: {
      roots: rootsOf(d),
      entry: { cam: cam("loopA"), fill: 1, expected: 1, roots: 0, join: 1, hot: "3", hotOn: 1 },
      steps: [{ cam: cam("yground"), expected: 0, join: 0, hotOn: 0, deData: 0, seal: 0 }, {}, { hot: "2", hotOn: 1 }, {}, {}, {}, {}],
      wins: [{ hotOn: [0, 0.4], join: [0, 0.3], expected: [0, 0.4], deData: [0.2, 0.7], seal: [0, 0.5] }, null, { hotOn: [0.45, 0.85] }],
    },
  };
}
/** Slide 21: how far the courier drawer comes out of the block (screen px). */
export const HEALTH_PULL = 260;

