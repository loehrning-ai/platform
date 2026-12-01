import assert from "node:assert/strict";
import { test } from "node:test";
import vm from "node:vm";
import { helperSource } from "../workshop07/deck-src/layout-check.mjs";
import * as g from "../workshop07/deck-src/layout-geometry.mjs";

const box = (x0, y0, x1, y1) => ({ x0, y0, x1, y1 });

test("boxes: overlap, slack, inset, union, intersection, gap", () => {
  assert.deepEqual(g.overlapExtent(box(0, 0, 10, 10), box(5, 8, 20, 30)), { dx: 5, dy: 2 });
  assert.equal(g.boxesHit(box(0, 0, 10, 10), box(9, 0, 20, 10), 2), false, "one pixel of contact is anti-aliasing");
  assert.equal(g.boxesHit(box(0, 0, 10, 10), box(7, 0, 20, 10), 2), true);
  assert.equal(g.boxesHit(box(0, 0, 10, 10), box(20, 0, 30, 10), 0), false);
  assert.deepEqual(g.insetBox(box(0, 0, 10, 10), 1), box(1, 1, 9, 9));
  assert.deepEqual(g.insetBox(box(0, 0, 10, 10), -2), box(-2, -2, 12, 12));
  assert.deepEqual(g.unionBox([box(0, 5, 4, 6), box(3, 0, 9, 2)]), box(0, 0, 9, 6));
  assert.deepEqual(g.intersectBox(box(0, 0, 10, 10), box(4, 4, 20, 20)), box(4, 4, 10, 10));
  assert.equal(g.intersectBox(box(0, 0, 10, 10), box(10, 0, 20, 10)), null);
  assert.equal(g.boxArea(box(0, 0, 4, 5)), 20);
  assert.equal(g.boxContains(box(0, 0, 10, 10), box(1, 1, 10.5, 9), 1), true);
  assert.equal(g.boxContains(box(0, 0, 10, 10), box(1, 1, 12, 9), 1), false);
  assert.equal(g.pointInBox(5, 5, box(0, 0, 10, 10)), true);
  assert.equal(g.boxGap(box(0, 0, 10, 10), box(10, 0, 20, 10)), 0);
  assert.equal(g.boxGap(box(0, 0, 10, 10), box(40, 10, 50, 20)), 30);
  assert.equal(g.boxGap(box(0, 0, 10, 10), box(13, 14, 20, 20)), 5);
  assert.equal(g.pointBoxDistance(5, 5, box(0, 0, 10, 10)), 0);
  assert.equal(g.pointBoxDistance(13, 14, box(0, 0, 10, 10)), 5);
});

test("overhang says how far a box leaves its clip", () => {
  assert.deepEqual(g.overhang(box(-3, 0, 50, 12), box(0, 0, 40, 10)), { l: 3, t: 0, r: 10, b: 2 });
  assert.deepEqual(g.overhang(box(5, 5, 20, 8), box(0, 0, 40, 10)), { l: 0, t: 0, r: 0, b: 0 });
});

test("parseInset reads the camera clip of the label layer", () => {
  assert.deepEqual(g.parseInset("inset(0px)", 1920, 1080), box(0, 0, 1920, 1080));
  assert.deepEqual(g.parseInset("inset(10px 20px 30px 40px)", 1920, 1080), box(40, 10, 1900, 1050));
  assert.deepEqual(g.parseInset("inset(10px 20px)", 1920, 1080), box(20, 10, 1900, 1070));
  assert.deepEqual(g.parseInset("inset(10% 0px 0px 50%)", 1000, 500), box(500, 50, 1000, 500));
  assert.equal(g.parseInset("none", 1920, 1080), null);
  assert.equal(g.parseInset("circle(50%)", 1920, 1080), null);
});

test("colour alpha and dash lists", () => {
  assert.equal(g.colorAlpha("rgb(20, 50, 60)"), 1);
  assert.equal(g.colorAlpha("rgba(20, 50, 60, 0.16)"), 0.16);
  assert.equal(g.colorAlpha("rgba(0, 0, 0, 0)"), 0);
  assert.equal(g.colorAlpha("transparent"), 0);
  assert.equal(g.colorAlpha("none"), 0);
  assert.deepEqual(g.parseDashArray("12px, 4px"), [12, 4]);
  assert.deepEqual(g.parseDashArray("1 1"), [1, 1]);
  assert.deepEqual(g.parseDashArray("none"), []);
  assert.deepEqual(g.parseDashArray("0, 0"), []);
});

test("dashOn follows the SVG dash pattern, offset included", () => {
  assert.equal(g.dashOn(3, [], 0), true, "no dash array is a solid stroke");
  assert.equal(g.dashOn(1, [4, 6], 0), true);
  assert.equal(g.dashOn(5, [4, 6], 0), false);
  assert.equal(g.dashOn(10.5, [4, 6], 0), true, "the pattern repeats");
  assert.equal(g.dashOn(0, [4, 6], 4), false, "an offset of 4 starts in the gap");
  assert.equal(g.dashOn(0, [3], 0), true, "an odd list repeats once: 3 on, 3 off");
  assert.equal(g.dashOn(4, [3], 0), false);
  // a line drawn by stroke-dashoffset (path length 100, dash 100 100): nothing at offset 100, all at offset 0
  assert.equal(g.dashOn(50, [100, 100], 100), false);
  assert.equal(g.dashOn(50, [100, 100], 0), true);
  assert.equal(g.dashOn(50, [100, 100], 40), true);
  assert.equal(g.dashOn(70, [100, 100], 40), false);
});

test("parseSubpaths splits plain polylines and refuses curves", () => {
  const leaders = g.parseSubpaths("M10 20L30 20L30 60M100 100L140 180");
  assert.equal(leaders.length, 2);
  assert.deepEqual(leaders[0].pts, [[10, 20], [30, 20], [30, 60]]);
  assert.equal(leaders[1].closed, false);
  assert.deepEqual(g.parseSubpaths("M5 5H25V40Z")[0], { pts: [[5, 5], [25, 5], [25, 40]], closed: true });
  assert.deepEqual(g.parseSubpaths("M1.5 -2.25L-3 4e1")[0].pts, [[1.5, -2.25], [-3, 40]]);
  assert.equal(g.parseSubpaths("M0 0C10 10 20 10 30 0"), null, "a curve is judged as one stroke");
  assert.equal(g.parseSubpaths("m0 0l10 10"), null, "relative commands are not split");
  assert.equal(g.parseSubpaths(""), null);
});

test("runsOf finds the stretches of a stroke inside a box", () => {
  assert.deepEqual(g.runsOf([false, true, true, false, true]), [[1, 2], [4, 4]]);
  assert.deepEqual(g.runsOf([false, false]), []);
  assert.deepEqual(g.runsOf([true, true]), [[0, 1]]);
});

test("classifyStroke: what a stroke through an object is", () => {
  const base = { len: 40, ink: 10, paint: "above", plate: false, through: false, ownLeader: false, otherLeader: false, display: false, face: false };
  assert.equal(g.classifyStroke({ ...base, ownLeader: true }), null, "an object's own leader is not a collision");
  assert.equal(g.classifyStroke({ ...base, ink: 0 }), null, "a dash gap does not paint");
  assert.deepEqual(g.classifyStroke({ ...base, paint: "below" }), { severity: "major", kind: "stroke-over-object" });
  assert.deepEqual(g.classifyStroke(base), { severity: "major", kind: "line-through-object" }, "no knockout: the line shows through");
  assert.deepEqual(g.classifyStroke({ ...base, plate: true }), { severity: "minor", kind: "line-under-label" });
  assert.equal(g.classifyStroke({ ...base, plate: true, len: 8 }), null, "8 px under a knockout is allowed");
  assert.deepEqual(g.classifyStroke({ ...base, plate: true, through: true, face: true }), { severity: "major", kind: "label-crosses-edge" });
  assert.deepEqual(g.classifyStroke({ ...base, plate: true, through: true, face: false }), { severity: "minor", kind: "line-under-label" });
  assert.deepEqual(g.classifyStroke({ ...base, display: true, plate: true, len: 2 }), { severity: "major", kind: "display-touches-stroke" });
  assert.deepEqual(g.classifyStroke({ ...base, otherLeader: true, plate: true }), { severity: "major", kind: "leader-crosses-label" });
  assert.equal(g.classifyStroke({ ...base, len: 3 }), null, "a corner grazed for 3 px is noise");
});

test("allow-list entries cover a finding by slide, press, match, kind, lang and size", () => {
  const f = { slide: "step1", press: 3, lang: "de", size: 1920, kind: "line-under-label", a: { selector: "p.w07-lb", text: "Ist: DE" }, b: { selector: "svg path" } };
  assert.ok(g.allowedBy(f, [{ slide: "step1", press: "*", match: "Ist: DE", reason: "x" }]));
  assert.ok(g.allowedBy(f, [{ slide: "step1", press: 3, match: "p.w07-lb", reason: "x" }]));
  assert.ok(g.allowedBy(f, [{ slide: "*", press: "*", match: "Ist: DE", kind: "line-under-label", reason: "x" }]));
  assert.equal(g.allowedBy(f, [{ slide: "step1", press: 2, match: "Ist: DE", reason: "x" }]), null, "another press");
  assert.equal(g.allowedBy(f, [{ slide: "step2", press: "*", match: "Ist: DE", reason: "x" }]), null, "another slide");
  assert.equal(g.allowedBy(f, [{ slide: "step1", press: "*", match: "Ist: NL", reason: "x" }]), null, "another label");
  assert.equal(g.allowedBy(f, [{ slide: "step1", press: "*", match: "Ist: DE", lang: "en", reason: "x" }]), null, "another edition");
  assert.equal(g.allowedBy(f, [{ slide: "step1", press: "*", match: "Ist: DE", size: 1280, reason: "x" }]), null, "another size");
  assert.equal(g.allowedBy(f, []), null);
  assert.equal(g.allowedBy(f, undefined), null);
});

test("a finding counts once per slide and severity however many presses and sizes repeat it", () => {
  const mk = (press, size) => ({ slide: "s", press, size, lang: "de", severity: "major", kind: "k", a: { selector: "a", text: "t" }, b: { selector: "b" } });
  const rows = [mk(1, 1920), mk(2, 1920), mk(1, 1280), { ...mk(1, 1920), severity: "minor", kind: "m" }];
  assert.deepEqual(g.countBySlide(rows), { s: { blocker: 0, major: 1, minor: 1, states: 4 } });
  assert.equal(g.findingKey(mk(1, 1920)), g.findingKey(mk(9, 1280)));
  assert.ok(g.severityRank("blocker") < g.severityRank("major") && g.severityRank("major") < g.severityRank("minor"));
});

test("the helper source that goes into the page evaluates and exposes every helper", () => {
  const sandbox = { window: {} };
  vm.runInNewContext(helperSource(), sandbox);
  const lg = sandbox.window.__lg;
  assert.ok(lg, "window.__lg is set");
  for (const name of ["boxesHit", "insetBox", "unionBox", "intersectBox", "boxGap", "overhang", "parseInset", "colorAlpha", "parseDashArray", "dashOn", "parseSubpaths", "runsOf", "classifyStroke"]) {
    assert.equal(typeof lg[name], "function", name);
  }
  assert.equal(lg.dashOn(5, [4, 6], 0), false);
  assert.equal(lg.boxGap(box(0, 0, 10, 10), box(13, 14, 20, 20)), 5);
  assert.equal(lg.classifyStroke({ len: 40, ink: 3, paint: "below" }).kind, "stroke-over-object");
});
