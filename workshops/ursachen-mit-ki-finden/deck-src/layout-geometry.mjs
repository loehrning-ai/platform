/**
 * Pure geometry and decision helpers of the Workshop 07 layout audit (layout-check.mjs).
 * Every function here is self-contained (no imports, no module constants) because layout-check.mjs also injects their
 * source into the page (window.__lg), where the in-page collector calls them. Boxes are {x0, y0, x1, y1} on the 1920 x 1080
 * canvas. Unit tests: workshops/ursachen-mit-ki-finden/__tests__/layout.test.mjs.
 */

/** Intersection extents of two boxes: {dx, dy} (negative when they do not meet on that axis). */
export function overlapExtent(a, b) {
  return { dx: Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), dy: Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) };
}

/** True when the boxes overlap by more than slack on both axes (anti-aliasing is not a collision). */
export function boxesHit(a, b, slack) {
  const o = overlapExtent(a, b);
  return o.dx > slack && o.dy > slack;
}

/** The box shrunk by d on every side (grown when d is negative). */
export function insetBox(b, d) {
  return { x0: b.x0 + d, y0: b.y0 + d, x1: b.x1 - d, y1: b.y1 - d };
}

export function unionBox(boxes) {
  const out = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const b of boxes) {
    out.x0 = Math.min(out.x0, b.x0);
    out.y0 = Math.min(out.y0, b.y0);
    out.x1 = Math.max(out.x1, b.x1);
    out.y1 = Math.max(out.y1, b.y1);
  }
  return out;
}

/** The common part of two boxes, or null when they do not meet. */
export function intersectBox(a, b) {
  const r = { x0: Math.max(a.x0, b.x0), y0: Math.max(a.y0, b.y0), x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1) };
  return r.x1 > r.x0 && r.y1 > r.y0 ? r : null;
}

export function boxArea(b) {
  return Math.max(0, b.x1 - b.x0) * Math.max(0, b.y1 - b.y0);
}

/** True when outer holds inner (within tol). */
export function boxContains(outer, inner, tol) {
  return inner.x0 >= outer.x0 - tol && inner.y0 >= outer.y0 - tol && inner.x1 <= outer.x1 + tol && inner.y1 <= outer.y1 + tol;
}

export function pointInBox(x, y, b) {
  return x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1;
}

/** Shortest distance between two boxes (0 when they touch or overlap). */
export function boxGap(a, b) {
  const dx = Math.max(0, Math.max(a.x0, b.x0) - Math.min(a.x1, b.x1));
  const dy = Math.max(0, Math.max(a.y0, b.y0) - Math.min(a.y1, b.y1));
  return Math.hypot(dx, dy);
}

/** Distance from a point to a box (0 inside). */
export function pointBoxDistance(x, y, b) {
  return Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1));
}

/**
 * How far the box leaves the clip on each side: {l, t, r, b} in px (0 when inside). Used for "text clipped by its
 * container, the camera clip or the canvas".
 */
export function overhang(box, clip) {
  return {
    l: Math.max(0, clip.x0 - box.x0),
    t: Math.max(0, clip.y0 - box.y0),
    r: Math.max(0, box.x1 - clip.x1),
    b: Math.max(0, box.y1 - clip.y1)
  };
}

/** The camera clip of the label layer: CSS "inset(t r b l)" in px, on the 1920 canvas; null when there is none. */
export function parseInset(value, width, height) {
  const m = /inset\(([^)]*)\)/.exec(value || "");
  if (!m) return null;
  const head = m[1].split(/\bround\b/)[0].trim().split(/\s+/).filter(Boolean);
  if (!head.length || head.length > 4) return null;
  const num = (token, full) => (token.endsWith("%") ? (Number.parseFloat(token) / 100) * full : Number.parseFloat(token));
  const [t, r = t, b = t, l = r] = head;
  const T = num(t, height), R = num(r, width), B = num(b, height), L = num(l, width);
  if ([T, R, B, L].some((v) => !Number.isFinite(v))) return null;
  return { x0: L, y0: T, x1: width - R, y1: height - B };
}

/** A CSS colour string "rgb(...)" or "rgba(...)" to its alpha (1 for rgb, 0 for transparent). */
export function colorAlpha(css) {
  if (!css || css === "transparent") return 0;
  const m = /rgba?\(([^)]+)\)/.exec(css);
  if (!m) return css === "none" ? 0 : 1;
  const parts = m[1].split(/[\s,\/]+/).filter(Boolean);
  if (parts.length < 4) return 1;
  const a = parts[3].endsWith("%") ? Number.parseFloat(parts[3]) / 100 : Number.parseFloat(parts[3]);
  return Number.isFinite(a) ? a : 1;
}

/** "12px, 4px" or "1 1" or "none" to a number list (units dropped), [] when there is no dash. */
export function parseDashArray(css) {
  if (!css || css === "none") return [];
  const out = String(css).split(/[\s,]+/).filter(Boolean).map((t) => Number.parseFloat(t));
  if (out.some((v) => !Number.isFinite(v) || v < 0)) return [];
  const sum = out.reduce((s, v) => s + v, 0);
  return sum > 0 ? out : [];
}

/**
 * Is the stroke painted at distance s along its path? dash is the dash list in path units (an odd list repeats once, as SVG
 * does), offset the stroke-dashoffset. An empty dash list is a solid stroke.
 */
export function dashOn(s, dash, offset) {
  if (!dash.length) return true;
  const arr = dash.length % 2 ? dash.concat(dash) : dash;
  const total = arr.reduce((acc, v) => acc + v, 0);
  let pos = (((s + offset) % total) + total) % total;
  for (let i = 0; i < arr.length; i++) {
    if (pos < arr[i]) return i % 2 === 0;
    pos -= arr[i];
  }
  return true;
}

/**
 * The absolute M/L/H/V/Z subpaths of a path's d as vertex lists [{pts: [[x, y]...], closed}], or null when d holds any other
 * command (curves, arcs, relative moves): such a path is judged as one stroke.
 */
export function parseSubpaths(d) {
  if (!d || /[^MLHVZ0-9eE.,\s+-]/.test(d)) return null;
  const subs = [];
  let cur = null, x = 0, y = 0;
  const re = /([MLHVZ])([^MLHVZ]*)/g;
  let m;
  while ((m = re.exec(d))) {
    const cmd = m[1], nums = (m[2].match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || []).map(Number);
    if (cmd === "Z") { if (cur) cur.closed = true; continue; }
    if (cmd === "M") {
      if (nums.length < 2) return null;
      x = nums[0]; y = nums[1];
      cur = { pts: [[x, y]], closed: false };
      subs.push(cur);
      for (let i = 2; i + 1 < nums.length; i += 2) { x = nums[i]; y = nums[i + 1]; cur.pts.push([x, y]); }
    } else if (!cur) {
      return null;
    } else if (cmd === "L") {
      for (let i = 0; i + 1 < nums.length; i += 2) { x = nums[i]; y = nums[i + 1]; cur.pts.push([x, y]); }
    } else if (cmd === "H") {
      for (const v of nums) { x = v; cur.pts.push([x, y]); }
    } else if (cmd === "V") {
      for (const v of nums) { y = v; cur.pts.push([x, y]); }
    }
  }
  return subs.length ? subs : null;
}

/** Runs of consecutive true flags: [[from, to]] (inclusive indexes). */
export function runsOf(flags) {
  const out = [];
  let from = -1;
  for (let i = 0; i < flags.length; i++) {
    if (flags[i] && from < 0) from = i;
    if (!flags[i] && from >= 0) { out.push([from, i - 1]); from = -1; }
  }
  if (from >= 0) out.push([from, flags.length - 1]);
  return out;
}

/** Severity order for sorting and for the exit code. */
export function severityRank(severity) {
  return severity === "blocker" ? 0 : severity === "major" ? 1 : 2;
}

/**
 * What a stroke that runs through the box of an object is. len = the length of the stroke inside the box in px (dashes or not),
 * ink = how many painted (dash "on") samples fall inside, paint = "above" (the object is painted over the stroke) | "below"
 * (the stroke is painted over the object), plate = the object has an opaque knockout, through = the stroke enters and leaves
 * the box, ownLeader = the stroke is the object's own leader (exempt), otherLeader = the stroke is the leader of another object,
 * display = the object is a display number, face = the stroke is the outline of a face (a block silhouette or face edge).
 * Returns {severity, kind} or null.
 */
export function classifyStroke(c) {
  if (c.ownLeader || c.ink < 1) return null;
  if (c.display) return { severity: "major", kind: "display-touches-stroke" };
  if (c.otherLeader && c.len >= 6) return { severity: "major", kind: "leader-crosses-label" };
  if (c.paint === "below" && c.len >= 6) return { severity: "major", kind: "stroke-over-object" };
  if (c.paint === "above" && !c.plate && c.len >= 6) return { severity: "major", kind: "line-through-object" };
  if (c.paint === "above" && c.plate && c.through && c.face && c.len > 8) return { severity: "major", kind: "label-crosses-edge" };
  if (c.paint === "above" && c.plate && c.len > 8) return { severity: "minor", kind: "line-under-label" };
  return null;
}

/** The allow-list entry that covers a finding, or null. match is a substring of either object's selector or text. */
export function allowedBy(finding, entries) {
  for (const e of entries || []) {
    if (e.slide !== finding.slide && e.slide !== "*") continue;
    if (e.press !== "*" && e.press !== undefined && Number(e.press) !== finding.press) continue;
    if (e.lang && e.lang !== finding.lang) continue;
    if (e.size && Number(e.size) !== finding.size) continue;
    if (e.kind && e.kind !== finding.kind) continue;
    const hay = [finding.a?.selector, finding.a?.text, finding.b?.selector, finding.b?.text].filter(Boolean).join("\n");
    if (e.match && !hay.includes(e.match)) continue;
    return e;
  }
  return null;
}

/** A stable key of a finding that ignores press and size, so the same defect over several presses counts once. */
export function findingKey(f) {
  const side = (o) => (o ? `${o.selector}|${o.text ?? ""}` : "");
  return [f.lang, f.slide, f.severity, f.kind, side(f.a), side(f.b)].join("::");
}

/** Counts by slide and severity: {slide: {blocker, major, minor, unique, states}} (unique = findings with distinct keys). */
export function countBySlide(findings) {
  const out = {};
  const seen = new Set();
  for (const f of findings) {
    const row = (out[f.slide] ??= { blocker: 0, major: 0, minor: 0, states: 0 });
    row.states += 1;
    const key = findingKey(f);
    if (seen.has(key)) continue;
    seen.add(key);
    row[f.severity] += 1;
  }
  return out;
}
