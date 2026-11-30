/* w07-world.js: the section drawing of Workshop 07 (source scripts/workshop07/deck-src/w07-world.js, copied to lib/ by the
 * deck build). One world: x = time (one day = 15 units), y = up (ground at 0, eight strata below, each as thick as log10 of
 * its rows, the block 368 units deep), z = towards the viewer (three country plates NL, AT, DE). Each world slide owns an
 * <svg class="w07-world"> and a label layer; its look is a pure function of (step, p): the state of the step before, the
 * state of this step, p from the step's driver (--p, written by lib/scenes.js). No clock, no loop of its own: it draws when
 * the engine writes data-view (every frame of a press) or when the slide becomes active. Reduced motion, jumps, the
 * presenter preview and the PDF export get p = 1. Node: module.exports.
 * A camera carries hs (the soil scale of its view) and its clip box (x0, y0, x1, y1 on the 1920 x 1080 canvas): a view
 * may crop the block, and a flight moves the camera, the zoom and the clip together.
 *
 * The drawing rules every slide inherits (round 4, no overlaps anywhere), and the helpers the act overlays call on
 * window.W07 (all boxes and points in canvas px, 1920 x 1080, whatever the window size):
 *   1. Labels on top, knocked out. World labels live in the slide's label layer (.w07-labels, painted after every stroke);
 *      W07.layer(slide) returns it, W07.label(slide, o) puts a knocked-out label there ({text|html, at: [x, y], ax, ay,
 *      cls, id}). Every svg text.fig gets a paper halo (css); W07.knock(textEl) also puts a paper plate under one.
 *   2. Icons above lines. A glyph that sits on a road, root, stratum or stake stands on a paper plate: W07.plate(svgEl, r)
 *      puts a paper disc of radius r under an svg glyph; HTML icons take class w07-plated (an opaque paper square).
 *      Lines stop at the plate's edge: draw them with W07.trim.
 *   3. Leaders end at the box. A plan leader {key, a, b, via, la, lb, ra, rb} starts 4 px (W07.GAP) outside the box of the
 *      label la (data-id or data-zone) and ends 4 px outside the box of lb; ra / rb stop it that far from a round end
 *      (a tip disc). An anchor may be a box: {el: id, at: [fx, fy], dx, dy} is the point at share fx, fy of that box.
 *      W07.trim(points, {a: box, b: box, ra, rb}) does the same for any polyline; W07.box(slide, id) measures a box.
 *   4. Display numbers stand on paper or on one flat face, 24 px clear of every other object and edge.
 *   5. No label crosses a block silhouette or a face edge: a label sits fully on paper or fully inside one face.
 *   6. Safe frame: nothing but full-bleed drawing within 48 px of the canvas edge; the headline zone, the chapter rail
 *      (top right, .w07-rail) and the page counter are reserved.
 * scripts/workshop07/deck-src/layout-check.mjs is the gate: zero blocker and zero major findings, both editions and sizes.
 * W07 also carries the world itself for overlays: W07.mount(slide, plan) mounts a world plan on a slide that has an
 * <svg class="w07-world"> (returns its draw function), W07.plans and W07.data are the page's world data, and W07.project,
 * W07.camera, W07.ease and the colour tokens W07.INK, W07.PAPER, W07.TOP, W07.ACC are the renderer's own. */
(function () {
'use strict';
var DEG = Math.PI / 180, NS = 'http://www.w3.org/2000/svg';
var DX = 15, SD = 46, NSTR = 8, YB = -368, HI = 118, INSET = 7, SLICE = 120, DIM = 0.25;
var SLAB = { NL: [0, 160], AT: [160, 320], DE: [320, 480] };
var INK = '#14323c', ACC = '#d44e29', TOP = '#F7FAFA', SIDE = '#E2EBED', SOIL = '#D3E0E4', SOILR = '#C3D3D8', PAPER = '#EEF3F4', SEALG = '#E4ECEE';
/** Hatch strength of a stratum: the active ones, the neutral state (no stratum named), the others, and context while a
 * subject is solid (paper, a pale ground tone for context, solid ink for the one thing the slide is about). */
var HOT = 0.62, NEUTRAL = 0.46, COLD = 0.2, PALE = 0.15, SOLIDR = '#2c4a53';
var HATCH = {
	diag: '<path d="M-2 18L18 -2M-2 38L38 -2M18 38L38 18" stroke-width="1.1"/>',
	dots: '<circle cx="5" cy="5" r="1.6" stroke="none" fill="currentColor"/><circle cx="15" cy="15" r="1.6" stroke="none" fill="currentColor"/>',
	brick: '<path d="M0 0.5H20M0 10.5H20M5 0.5V10.5M15 10.5V20.5" stroke-width="1"/>',
	dash: '<path d="M2 5H10M12 15H20M-8 15H0" stroke-width="1.3"/>',
	vert: '<path d="M5 0V20M15 0V20" stroke-width="1"/>',
	cross: '<path d="M0 0L20 20M20 0L0 20" stroke-width="1"/>',
	wave: '<path d="M0 7C5 3 5 3 10 7S15 11 20 7M0 17C5 13 5 13 10 17S15 21 20 17" stroke-width="1"/>',
	ring: '<circle cx="5" cy="5" r="2.6" stroke-width="1"/><circle cx="15" cy="15" r="2.6" stroke-width="1"/>'
};

/* ── numbers ── */
function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
function seg(t, a, b) { return clamp((t - a) / ((b - a) || 1)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function f1(n) { return Math.round(n * 10) / 10; }
/** cubic-bezier(.2,.7,.1,1), the one easing of every flight and press. */
function ease(t) {
	t = clamp(t);
	if (t === 0 || t === 1) return t;
	var x1 = 0.2, y1 = 0.7, x2 = 0.1, y2 = 1, u = t, i, bx, d;
	for (i = 0; i < 8; i++) {
		bx = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u - t;
		d = 3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2);
		if (Math.abs(bx) < 1e-5 || d === 0) break;
		u = clamp(u - bx / d);
	}
	return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
}
/** The camera's own easing (cubic in and out): a flight starts and lands slowly, so the room sees the world turn. */
function easeIO(t) { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2; }

/* ── camera: orthographic axonometric, yaw about y, pitch over the horizon ── */
function camera(c) {
	return { c: c, cy: Math.cos(c.yaw * DEG), sy: Math.sin(c.yaw * DEG), cp: Math.cos(c.pitch * DEG), sp: Math.sin(c.pitch * DEG) };
}
function project(K, x, y, z) {
	var c = K.c, dx = x - c.tx, dy = y - c.ty, dz = z - c.tz;
	var u = dx * K.cy - dz * K.sy, w = dx * K.sy + dz * K.cy;
	return [c.cx + c.zoom * u, c.cy - c.zoom * (dy * K.cp - w * K.sp)];
}
function pathOf(pts, close) {
	var s = 'M', i;
	for (i = 0; i < pts.length; i++) s += (i ? 'L' : '') + f1(pts[i][0]) + ' ' + f1(pts[i][1]);
	return s + (close === false ? '' : 'Z');
}
/** The first share t of a polyline (by length), for lines that draw without a dash trick (dotted ones). */
function partial(pts, t) {
	if (t >= 1) return pts;
	var len = 0, i, seglen = [];
	for (i = 1; i < pts.length; i++) { seglen.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); len += seglen[i - 1]; }
	var want = len * clamp(t), out = [pts[0]];
	for (i = 1; i < pts.length; i++) {
		if (want >= seglen[i - 1]) { out.push(pts[i]); want -= seglen[i - 1]; continue; }
		var u = seglen[i - 1] ? want / seglen[i - 1] : 0;
		out.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]);
		break;
	}
	return out;
}
/** The affine that lays a pattern flat on a projected face: pattern (a, b) to fn(a, b). */
function planeMatrix(fn) {
	var o = fn(0, 0), a = fn(1, 0), b = fn(0, 1);
	return 'matrix(' + [a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1]].map(function (v) { return v.toFixed(4); }).join(' ') + ' ' + o[0].toFixed(2) + ' ' + o[1].toFixed(2) + ')';
}

/* ── states: a plan is BASE, then one partial state per step; a press interpolates between two of them ── */
var BASE = {
	cam: { yaw: 17, pitch: 27, tx: 640, ty: -90, tz: 240, zoom: 0.8, cx: 1290, cy: 660, hs: 1, x0: 0, y0: 0, x1: 1920, y1: 1080 },
	block: 1, fill: 1, slice: 0, split: 0, deData: 1, atData: 0, seal: 1, expected: 0, lost: 0, deSolid: 0, facies: 0, faciesAT: 0,
	ghost: 0, ruler: 0, axis: 0, dateRuler: 0, onset: 0, brackets: 0, pins: 0, pinRing: 0, pinAxis: 0, window: 0, roots: 0,
	hollow: 0, drill: 0, cores: 0, coreAcc: 0, dimOthers: 0, join: 0, step: 0, arrow: 0, atTick: 0, ring: 0, taproot: 0, whys: 0,
	parcels: 0, route: 0, streams: 0, roads: 0, refill: 0, walk: 0, focus: 0, pull: 0, dimDE: 0, drift: 0, trap: 0,
	hot: '', hotOn: 0, lead: 0, lead2: 0, lead3: 0, lead4: 0,
	solid: '', solidOn: 0, pale: 0, sweep: 0, fillFlash: 0, atSolid: 0, axisBold: 0, tipsSolid: 0, hole: 0, survey: 0,
	zoneTop: 0, zoneDepth: 0, core: 0
};
function interp(a, b, t, win, fn) {
	var o = {}, k, w, tt, ez = fn || ease;
	for (k in b) {
		w = win && win[k];
		tt = w ? (w[2] === 'lin' ? seg(t, w[0], w[1]) : ez(seg(t, w[0], w[1]))) : ez(t);
		if (typeof b[k] === 'number') o[k] = lerp(a[k] === undefined ? b[k] : a[k], b[k], tt);
		// the camera (the one object of a state) flies in and out; every other key keeps the press easing
		else if (b[k] && typeof b[k] === 'object') o[k] = interp(a[k] || b[k], b[k], w ? seg(t, w[0], w[1]) : t, null, easeIO);
		else o[k] = tt < 0.5 ? a[k] : b[k];
	}
	return o;
}
function merge(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
/** The settled state at the end of step k (k = -1: the entry, step 0 with the camera it flies in from). */
function settled(plan, k) {
	var s = BASE, i;
	for (i = 0; i <= Math.max(0, k); i++) s = merge(s, plan.steps[i] || {});
	if (k < 0) s = merge(s, plan.entry || {});
	return s;
}
function stateAt(plan, k, p) {
	if (p >= 1) return settled(plan, k);
	return interp(settled(plan, k - 1), settled(plan, k), p, (plan.wins || [])[k]);
}
function named(list, k) { return !!list && (',' + list + ',').indexOf(',' + k + ',') >= 0; }

/* ── the label rules: a leader stops GAP px outside the boxes it serves and short of round ends ── */
var GAP = 4;
function grow(b, d) { return { x0: b.x0 - d, y0: b.y0 - d, x1: b.x1 + d, y1: b.y1 + d }; }
function inside(p, b) { return p[0] > b.x0 && p[0] < b.x1 && p[1] > b.y0 && p[1] < b.y1; }
/** Where the segment from p (inside box b) to q leaves the box. */
function exitPoint(p, q, b) {
	var t = 1, dx = q[0] - p[0], dy = q[1] - p[1];
	if (dx > 0) t = Math.min(t, (b.x1 - p[0]) / dx); else if (dx < 0) t = Math.min(t, (b.x0 - p[0]) / dx);
	if (dy > 0) t = Math.min(t, (b.y1 - p[1]) / dy); else if (dy < 0) t = Math.min(t, (b.y0 - p[1]) / dy);
	t = clamp(t);
	return [p[0] + dx * t, p[1] + dy * t];
}
/** The polyline from where it first leaves box b (it starts at the box's edge, not inside it). */
function trimStartBox(pts, b) {
	if (!b || pts.length < 2 || !inside(pts[0], b)) return pts;
	for (var i = 1; i < pts.length; i++) if (!inside(pts[i], b)) return [exitPoint(pts[i - 1], pts[i], b)].concat(pts.slice(i));
	return [];
}
/** The polyline from the point r px away from its first point (it stops at a disc of radius r). */
function trimStartRadius(pts, r) {
	if (!r || pts.length < 2) return pts;
	var o = pts[0], i, k;
	for (i = 1; i < pts.length; i++) {
		if (Math.hypot(pts[i][0] - o[0], pts[i][1] - o[1]) < r) continue;
		var p = pts[i - 1], q = pts[i], lo = 0, hi = 1, m;
		for (k = 0; k < 18; k++) { m = (lo + hi) / 2; if (Math.hypot(lerp(p[0], q[0], m) - o[0], lerp(p[1], q[1], m) - o[1]) < r) lo = m; else hi = m; }
		return [[lerp(p[0], q[0], hi), lerp(p[1], q[1], hi)]].concat(pts.slice(i));
	}
	return [];
}
/** W07.trim: a polyline that starts GAP px outside box a (or ra px from its first point) and ends likewise at b / rb. */
function trimLine(pts, o) {
	o = o || {};
	var g = o.gap === undefined ? GAP : o.gap, out = pts;
	if (o.a) out = trimStartBox(out, grow(o.a, g));
	if (o.ra) out = trimStartRadius(out, o.ra + g);
	out = out.slice().reverse();
	if (o.b) out = trimStartBox(out, grow(o.b, g));
	if (o.rb) out = trimStartRadius(out, o.rb + g);
	return out.reverse();
}
/** The canvas box of an element of a slide (the slide's own scale taken out), or null while the slide is not laid out. */
function boxIn(slide, el, sr) {
	if (!el) return null;
	sr = sr || slide.getBoundingClientRect();
	var s = sr.width / 1920, r = el.getBoundingClientRect();
	if (!(s > 0) || !(r.width > 0)) return null;
	return { x0: (r.left - sr.left) / s, y0: (r.top - sr.top) / s, x1: (r.right - sr.left) / s, y1: (r.bottom - sr.top) / s };
}
function byId(slide, id) { return slide.querySelector('[data-id="' + id + '"]') || slide.querySelector('[data-zone="' + id + '"]'); }
/**
 * The hatch strength of stratum k: neutral while no stratum is named, else hot or cold, faded in by hotOn; while a subject is
 * solid (st.pale) every stratum that is not hot drops to the pale context strength.
 */
function hatchOp(st, k) {
	var on = named(st.hot, k), v = st.hot ? lerp(NEUTRAL, on ? HOT : COLD, st.hotOn) : NEUTRAL;
	return on && st.hotOn > 0.5 ? v : lerp(v, PALE, st.pale);
}
/** How solid (ink) stratum k is: named in st.solid, or passed by the sweep of slide 4 (one stratum after the other, none at its end). */
function solidOp(st, k) {
	var v = named(st.solid, k) ? st.solidOn : 0;
	if (st.sweep > 0 && st.sweep < 1) v = Math.max(v, clamp(1 - Math.abs(st.sweep * 9.5 - 0.75 - k - 0.5) / 0.9));
	return v;
}

/* ── the world model of one slide ── */
function World(data, plan) {
	this.data = data; this.plan = plan;
	this.n = data.days; this.X1 = this.n * DX;
	this.xd = function (d) { return d * DX + DX / 2; };
	this.Y = data.strata.map(function (s) { return [s.top, s.bot]; });
	this.roots = plan.roots || [];
}
/** The y of stratum k at share f of its thickness (0 = its top, 1 = its floor). */
World.prototype.ys = function (k, f) { return lerp(this.Y[k][0], this.Y[k][1], f === undefined ? 0.5 : f); };
World.prototype.slabZ = function (c, st) {
	var s = (c === 'DE' ? 1 : c === 'NL' ? -1 : 0) * st.slice * SLICE;
	return [SLAB[c][0] + s, SLAB[c][1] + s];
};
World.prototype.plateZ = function (c, st) {
	var z = this.slabZ(c, st);
	return [c === 'NL' ? z[0] : z[0] + INSET, c === 'DE' ? z[1] : z[1] - INSET];
};
/** Heights of one plate at day d: back (light) and front (heavy) bands, morphing out of the total by st.split. */
World.prototype.heights = function (c, d, st) {
	var I = this.data.index[c], t = I.t[d], l = I.l[d], h = I.h[d], cut = this.data.cut, p, j, H = HI * (st.cam.hs || 1);
	if (c === 'DE' && d >= cut.DE) {
		j = d - cut.DE;
		p = ease(seg(st.deData, j * 0.025, 0.45 + j * 0.025));
		t = lerp(1, t, p); l = lerp(1, l, p); h = lerp(1, h, p);
	}
	if (c === 'AT' && st.atData < 1) {
		p = clamp(st.atData * (this.n + 8) - d);
		t = lerp(1, t, p); l = lerp(1, l, p); h = lerp(1, h, p);
	}
	return [H * lerp(t, l, st.split), H * lerp(t, h, st.split)];
};
/** The head of the roots: the German ridge on the first low day (the symptom on the surface). */
World.prototype.head = function (st) {
	return [this.xd(this.data.cut.DE), this.heights('DE', this.data.cut.DE, st)[1]];
};
/**
 * A label or leader anchor: {c, x, y, z|zf, ridge, band, hy, sk, sf, tip, head, scr, sx, sy, dx, dy}. hy is a share of the
 * plate's full height (1 = index 1.0 in this view), sk names a stratum (sf the share of its thickness, 0.5 by default),
 * sx and sy pin the screen x or y.
 */
World.prototype.point = function (K, a, st) {
	if (a.scr) return a.scr;
	var x = a.x, y = a.y || 0, z = a.z, pz, r;
	if (a.sk !== undefined) y = this.ys(a.sk, a.sf) + (a.y || 0);
	if (a.tip) { r = this.rootOf(a.tip); x = r.tip[0]; y = r.tip[1] + (a.y || 0); if (z === undefined && !a.c) z = this.slabZ('DE', st)[1]; }
	if (a.head) { r = this.head(st); x = r[0]; y = r[1] + (a.y || 0); if (z === undefined && !a.c) z = this.slabZ('DE', st)[1]; }
	if (a.hy !== undefined) y = HI * (st.cam.hs || 1) * a.hy + (a.y || 0);
	if (a.c) {
		pz = this.plateZ(a.c, st);
		if (z === undefined) z = a.zf === 'back' ? pz[0] : a.zf === 'mid' ? (pz[0] + pz[1]) / 2 : a.zf === 'in' ? pz[1] + (a.zin || 0) : pz[1];
		if (a.ridge !== undefined && x === undefined) x = this.xd(Math.round(a.ridge));
		if (a.ridge !== undefined) y = this.heights(a.c, Math.min(this.n - 1, Math.max(0, Math.round(a.ridge))), st)[a.band === 'l' ? 0 : 1] + (a.y || 0);
	}
	if (z === undefined) z = this.slabZ('DE', st)[1];
	var q = project(K, x, y, z);
	return [(a.sx !== undefined ? a.sx : q[0]) + (a.dx || 0), (a.sy !== undefined ? a.sy : q[1]) + (a.dy || 0)];
};
World.prototype.rootOf = function (id) {
	for (var i = 0; i < this.roots.length; i++) if (this.roots[i].id === id) return this.roots[i];
	return null;
};

/* ── DOM ── */
function mk(tag, attrs, parent) {
	var e = document.createElementNS(NS, tag), k;
	for (k in attrs) e.setAttribute(k, attrs[k]);
	if (parent) parent.appendChild(e);
	return e;
}
function set(e, k, v) { if (e.__w07 === undefined) e.__w07 = {}; if (e.__w07[k] !== v) { e.__w07[k] = v; e.setAttribute(k, v); } }

function build(svg, W, sid, strata) {
	var defs = mk('defs', {}, svg), L = {}, P = {}, PG = {}, g;
	function pat(id, size, body, ground, extra) {
		var p = mk('pattern', Object.assign({ id: sid + '-' + id, patternUnits: 'userSpaceOnUse', width: size, height: size }, extra || {}), defs);
		p.innerHTML = (ground ? '<rect width="' + size + '" height="' + size + '" fill="' + ground + '"/>' : '') + body;
		P[id] = p;
		return p;
	}
	strata.forEach(function (s) {
		// front faces: the hatch alone, in full ink; the face's own opacity sets its strength (hot, neutral, cold)
		var p = pat(s.id + '-f', 20, '<g fill="none" stroke="currentColor" color="' + INK + '" stroke-linecap="square">' + HATCH[s.hatch] + '</g>', null);
		PG[s.id] = p.firstChild;
		// the same hatch in paper, laid over a stratum while it is solid ink, so the strata stay readable (as courier2i)
		PG[s.id + '-i'] = pat(s.id + '-i', 20, '<g fill="none" stroke="currentColor" color="' + PAPER + '" stroke-linecap="square">' + HATCH[s.hatch] + '</g>', null).firstChild;
		pat(s.id + '-r', 20, '<g fill="none" stroke="currentColor" color="rgba(20,50,60,.3)" stroke-linecap="square">' + HATCH[s.hatch] + '</g>', SIDE);
		pat(s.id + '-c', 20, '<g fill="none" stroke="currentColor" color="rgba(20,50,60,.6)">' + HATCH[s.hatch] + '</g>', TOP, { patternTransform: 'scale(.6)' });
	});
	pat('courier2', 10, '<path d="M1 2.5H6M6 7.5H11M-4 7.5H1" fill="none" stroke="' + INK + '" stroke-width="1.3"/>', PAPER);
	pat('courier2i', 10, '<path d="M1 2.5H6M6 7.5H11M-4 7.5H1" fill="none" stroke="' + PAPER + '" stroke-width="1.3"/>', INK);
	pat('lost', 8, '<path d="M-1 9L9 -1" stroke="rgba(20,50,60,.6)" stroke-width="1.2"/>', null);
	pat('win', 8, '<path d="M-1 9L9 -1" stroke="rgba(20,50,60,.5)" stroke-width="1"/>', PAPER, { patternTransform: 'rotate(0)' });
	pat('seal', 12, '<path d="M-1 13L13 -1M-1 1L1 -1M11 13L13 11" stroke="rgba(20,50,60,.55)" stroke-width="1.2"/>', SEALG);
	pat('stop', 6, '<path d="M0 0L6 6M6 0L0 6" stroke="' + INK + '" stroke-width="1.2"/>', TOP);
	var clip = mk('clipPath', { id: sid + '-clip' }, defs);
	L.clip = mk('rect', { x: 0, y: 0, width: 1920, height: 1080 }, clip);
	var scene = mk('g', { 'clip-path': 'url(#' + sid + '-clip)' }, svg);
	function G(id, parent) { return (L[id] = mk('g', {}, parent || scene)); }
	function N(id, tag, attrs, parent) { return (L[id] = mk(tag, attrs, parent || scene)); }
	['NL', 'AT', 'DE'].forEach(function (c) {
		g = G('slab-' + c);
		strata.forEach(function (s, k) {
			N(c + '-sr-' + k, 'path', { fill: 'url(#' + sid + '-' + s.id + '-r)', stroke: INK, 'stroke-width': 1.25, 'stroke-linejoin': 'round' }, g);
			N(c + '-ssr-' + k, 'path', { fill: SOLIDR, stroke: 'none', opacity: 0 }, g);
		});
		strata.forEach(function (s, k) {
			N(c + '-so-' + k, 'path', { fill: PAPER, stroke: 'none' }, g);
			N(c + '-sf-' + k, 'path', { fill: 'url(#' + sid + '-' + s.id + '-f)', stroke: 'none' }, g);
			N(c + '-ss-' + k, 'path', { fill: INK, stroke: 'none', opacity: 0 }, g);
			N(c + '-si-' + k, 'path', { fill: 'url(#' + sid + '-' + s.id + '-i)', stroke: 'none', opacity: 0 }, g);
			N(c + '-sl-' + k, 'path', { fill: 'none', stroke: INK, 'stroke-width': 1.25, 'stroke-linejoin': 'round' }, g);
		});
		if (c === 'DE') {
			// the empty slot the courier drawer leaves (slide 16), the subject of its slide: paper inside, a solid ink rim
			N('slot', 'path', { fill: PAPER, stroke: 'none', opacity: 0 }, g);
			N('slotRim', 'path', { fill: 'none', stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'miter', opacity: 0 }, g);
		}
		N(c + '-sf2', 'path', { fill: 'url(#' + sid + '-courier2)', stroke: INK, 'stroke-width': 1.25, opacity: 0 }, g);
		N(c + '-edge', 'path', { fill: 'none', stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }, g);
		N(c + '-groove', 'path', { fill: SIDE, stroke: INK, 'stroke-width': 1 }, g);
		N(c + '-rb', 'path', { fill: SOILR, stroke: INK, 'stroke-width': 1.5 }, g);
		N(c + '-rf', 'path', { fill: SOILR, stroke: INK, 'stroke-width': 1.5 }, g);
		N(c + '-tb', 'path', { fill: TOP, stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, g);
		N(c + '-wall', 'path', { fill: SOIL, stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, g);
		N(c + '-tf', 'path', { fill: TOP, stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, g);
		N(c + '-grid', 'path', { fill: 'none', stroke: 'rgba(20,50,60,.16)', 'stroke-width': 1 }, g);
		N(c + '-ff', 'path', { fill: SOIL, stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, g);
		N(c + '-solid', 'path', { fill: INK, stroke: 'none', opacity: 0 }, g);
		if (c === 'DE') N('DE-lost', 'path', { fill: 'url(#' + sid + '-lost)', stroke: 'none', opacity: 0 }, g);
		N(c + '-ridge', 'path', { fill: 'none', stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
		if (c === 'DE') {
			N('DE-exp', 'path', { fill: 'none', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '8 6', opacity: 0 }, g);
			N('drift', 'path', { fill: 'none', stroke: INK, 'stroke-width': 2.5, 'stroke-dasharray': '12 7', opacity: 0 }, g);
		}
		if (c === 'AT') {
			G('seal', g);
			N('seal-top', 'path', { fill: 'url(#' + sid + '-seal)', stroke: INK, 'stroke-width': 1.5 }, L.seal);
			N('seal-front', 'path', { fill: '#D5DFE2', stroke: INK, 'stroke-width': 1.5 }, L.seal);
			N('seal-right', 'path', { fill: '#C8D4D7', stroke: INK, 'stroke-width': 1.5 }, L.seal);
		}
	});
	G('marks');
	['ruler', 'axis', 'dateRuler', 'brackets', 'pinAxis'].forEach(function (id) { N(id, 'path', { fill: 'none', stroke: INK, 'stroke-width': 1.5, 'stroke-linecap': 'square' }, L.marks); });
	// slide 8's zones: the surface as a bracket over the block, the depth as a bracket beside its cut face (solid ink)
	N('zoneTop', 'path', { fill: 'none', stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'miter', opacity: 0 }, L.marks);
	N('zoneDepth', 'path', { fill: 'none', stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'miter', opacity: 0 }, L.marks);
	N('window', 'path', { fill: 'url(#' + sid + '-win)', stroke: INK, 'stroke-width': 1.5, opacity: 0 }, L.marks);
	N('onset', 'path', { fill: 'none', stroke: INK, 'stroke-width': 1.5, 'stroke-dasharray': '3 5', opacity: 0 }, L.marks);
	N('heavyStep', 'path', { fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round', opacity: 0 }, L.marks);
	N('pins', 'g', {}, L.marks);
	N('pinRing', 'circle', { r: 15, fill: 'none', stroke: INK, 'stroke-width': 2.5, opacity: 0 }, L.marks);
	N('trap', 'path', { fill: 'none', stroke: INK, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0 }, L.marks);
	N('trapStop', 'path', { fill: 'url(#' + sid + '-stop)', stroke: INK, 'stroke-width': 2, opacity: 0 }, L.marks);
	G('holes', L.marks); G('rootG', L.marks);
	W.roots.forEach(function (r) {
		N('hole-' + r.id, 'path', { fill: TOP, stroke: INK, 'stroke-width': 1.25, 'stroke-dasharray': '4 3', opacity: 0 }, L.holes);
		N('root-' + r.id, 'path', { fill: 'none', stroke: INK, 'stroke-width': r.id === 'delivery' ? 3.5 : 3, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, L.rootG);
	});
	W.roots.forEach(function (r) {
		N('tip-' + r.id, 'circle', { r: 7, fill: TOP, stroke: INK, 'stroke-width': 2 }, L.rootG);
		N('hollow-' + r.id, 'ellipse', { rx: 18, ry: 6, fill: TOP, stroke: INK, 'stroke-width': 2, opacity: 0 }, L.rootG);
	});
	N('head', 'circle', { r: 8, fill: INK, opacity: 0 }, L.rootG);
	N('whys', 'path', { fill: 'none', stroke: INK, 'stroke-width': 3, opacity: 0 }, L.marks);
	N('join-line', 'path', { fill: 'none', stroke: ACC, 'stroke-width': 4, 'stroke-linecap': 'butt', 'data-cause': '' }, L.marks);
	N('root-acc', 'path', { fill: 'none', stroke: ACC, 'stroke-width': 4, 'stroke-linecap': 'round', 'data-cause': '' }, L.marks);
	N('join-node', 'circle', { r: 9, fill: ACC, stroke: TOP, 'stroke-width': 3, opacity: 0, 'data-cause': '' }, L.marks);
	G('cores');
	W.roots.forEach(function (r) {
		var cg = G('core-' + r.id, L.cores);
		N('cl-' + r.id, 'path', { fill: 'none', stroke: INK, 'stroke-width': 1.25, 'stroke-dasharray': '2 4' }, cg);
		N('cb-' + r.id, 'path', { fill: TOP, stroke: INK, 'stroke-width': 2 }, cg);
		N('cbands-' + r.id, 'g', {}, cg);
		N('ct-' + r.id, 'path', { fill: TOP, stroke: INK, 'stroke-width': 2 }, cg);
		N('cv-' + r.id, 'path', { fill: 'none', stroke: INK, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, cg);
	});
	N('route', 'path', { fill: 'none', stroke: INK, 'stroke-width': 1.8, 'stroke-dasharray': '1 7', 'stroke-linecap': 'round', opacity: 0 }, scene);
	N('skDot', 'circle', { r: 7, fill: INK, opacity: 0 }, scene);
	// slide 6's borehole: a solid ink core, five rings on it at the depths of the five steps
	N('walk', 'path', { fill: 'none', stroke: INK, 'stroke-width': 14, 'stroke-linecap': 'butt' }, scene);
	N('walkHeads', 'path', { fill: TOP, stroke: INK, 'stroke-width': 3 }, scene);
	N('parcels', 'g', {}, scene);
	N('leadHalo', 'path', { fill: 'none', stroke: TOP, 'stroke-width': 5, 'stroke-linejoin': 'round', opacity: 0.9 }, scene);
	N('leaders', 'path', { fill: 'none', stroke: INK, 'stroke-width': 1.5 }, scene);
	N('leadDot', 'path', { fill: 'none', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '1 6', 'stroke-linecap': 'round' }, scene);
	// slide 8: the leaders of each zone step back with their labels (focus 1 surface, 3 time axis, 4 depth)
	[1, 3, 4].forEach(function (f) { N('leadF' + f, 'path', { fill: 'none', stroke: INK, 'stroke-width': 2 }, scene); });
	// slide 7's roads: one line each in one grey tone (the API road dotted), the two roads of the join in ink
	N('roads', 'path', { fill: 'none', stroke: 'rgba(20,50,60,.5)', 'stroke-width': 2, 'stroke-linejoin': 'round' }, scene);
	N('roadsDot', 'path', { fill: 'none', stroke: 'rgba(20,50,60,.6)', 'stroke-width': 2.4, 'stroke-dasharray': '1 6', 'stroke-linecap': 'round' }, scene);
	N('roadsInk', 'path', { fill: 'none', stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, scene);
	N('streams', 'g', {}, scene);
	N('arrow', 'path', { fill: 'none', stroke: ACC, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'data-cause': '' }, scene);
	N('arrowhead', 'path', { fill: ACC, stroke: 'none', 'data-cause': '' }, scene);
	N('ring', 'circle', { r: 20, fill: 'none', stroke: ACC, 'stroke-width': 3, opacity: 0, 'data-cause': '' }, scene);
	N('tick-at', 'path', { fill: 'none', stroke: INK, 'stroke-width': 1.5, 'stroke-dasharray': '3 5', opacity: 0 }, scene);
	return { L: L, P: P, PG: PG };
}

/**
 * The share of tool i still in focus on the tools slide: the newest tool in full ink, every earlier one at a quarter; on
 * the last press (focus 9) all eight stand together at 90 percent.
 */
var TOOL_ZONE = [0, 1, 1, 2, 3, 3, 3, 2, 3];
function focusOp(st, i) {
	if (st.focus <= 0) return 1;
	// tools come in three zones, one press each: surface (1, 2), time axis (3, 7), depth (4, 5, 6, 8)
	var one = 1 - (1 - DIM) * clamp(st.focus - (TOOL_ZONE[i] || i));
	return lerp(one, 0.9, clamp(st.focus - 8));
}

/* ── one frame ── */
function render(view, st) {
	var W = view.W, L = view.L, P = view.P, data = W.data, K = camera(st.cam), n = W.n, X1 = W.X1, xd = W.xd, strata = view.strata;
	var cut = data.cut, de0 = cut.DE, at0 = cut.AT, H = HI * (st.cam.hs || 1), Y = W.Y;
	var Pt = function (x, y, z) { return project(K, x, y, z); };
	var on = function (e, v) { set(e, 'opacity', v <= 0.001 ? 0 : f1(v * 100) / 100); };
	var cam = st.cam;
	set(L.clip, 'x', f1(cam.x0)); set(L.clip, 'y', f1(cam.y0)); set(L.clip, 'width', f1(cam.x1 - cam.x0)); set(L.clip, 'height', f1(cam.y1 - cam.y0));
	var ci = 'inset(' + f1(cam.y0) + 'px ' + f1(1920 - cam.x1) + 'px ' + f1(1080 - cam.y1) + 'px ' + f1(cam.x0) + 'px)';
	if (view.labelsEl && view.clipCss !== ci) { view.clipCss = ci; view.labelsEl.style.clipPath = ci; }
	// hatch strokes keep about 1.3 px on screen at every zoom
	var sw = f1(Math.max(0.6, Math.min(1.6, 1.3 / cam.zoom)) * 100) / 100;
	strata.forEach(function (s) { set(view.PG[s.id], 'stroke-width', sw); set(view.PG[s.id + '-i'], 'stroke-width', sw); });
	['NL', 'AT', 'DE'].forEach(function (c) {
		var z = W.slabZ(c, st), z0 = z[0], z1 = z[1], pz = W.plateZ(c, st), pz0 = pz[0], pz1 = pz[1], zm = (pz0 + pz1) / 2;
		var slabOp = st.block * (c === 'DE' ? lerp(1, 0.14, st.dimDE) : lerp(1, 0.15, st.ghost));
		on(L['slab-' + c], slabOp);
		if (slabOp <= 0.001) return;
		var joined = st.slice < 0.01, rz0 = joined && c === 'DE' ? SLAB.NL[0] : z0;
		// a joined block shows only the German front: the strata faces of the plates behind it are inside the block, never
		// seen, so they are not drawn (no hidden line under a label)
		var inner = joined && c !== 'DE' && st.dimDE < 0.001;
		strata.forEach(function (s, k) {
			if (inner) { ['so', 'sf', 'ss', 'si', 'sl', 'sr', 'ssr'].forEach(function (q) { set(L[c + '-' + q + '-' + k], 'd', 'M0 0'); }); return; }
			var ya = Y[k][0], yb = Y[k][1], f = seg(st.fill, (7 - k) * 0.1, 0.3 + (7 - k) * 0.1), fx = 1;
			if (view.fillX) { fx = ease(seg(st.fill, k * 0.09, 0.3 + k * 0.09)); f = fx > 0 ? 1 : 0; }
			if (s.id === 'ads' && st.refill > 0 && st.refill < 1) { f = 1; fx = ease(st.refill); }
			var xs = s.id === 'courier' ? st.pull * (view.pullPx || 320) / cam.zoom / K.cy : 0;
			var face = [Pt(xs, ya, z1), Pt(X1 + xs, ya, z1), Pt(X1 + xs, yb, z1), Pt(xs, yb, z1)];
			var empty = [Pt(0, ya, z1), Pt(X1, ya, z1), Pt(X1, yb, z1), Pt(0, yb, z1)];
			set(L[c + '-so-' + k], 'd', pathOf(face));
			set(L[c + '-sl-' + k], 'd', s.id === 'courier' && st.pull > 0.02 ? pathOf(empty) + pathOf(face) : pathOf(face));
			var top = lerp(yb, ya, f), x1f = X1 * fx, so = solidOp(st, k), held = s.id === 'courier' && st.pull > 0.02;
			// slide 7: a stratum is solid while its rows pour in, then steps back
			if (st.fillFlash > 0 && f > 0 && f < 1) so = Math.max(so, Math.sin(Math.PI * f));
			var fd2 = f <= 0 || fx <= 0 ? 'M0 0' : pathOf([Pt(xs, top, z1), Pt(x1f + xs, top, z1), Pt(x1f + xs, yb, z1), Pt(xs, yb, z1)]);
			set(L[c + '-sf-' + k], 'd', fd2);
			on(L[c + '-sf-' + k], held ? lerp(hatchOp(st, k), 0.3, st.pull) : hatchOp(st, k));
			// a solid subject: the stratum's face in ink (following the fill), its right face a shade lighter, its rim in paper
			set(L[c + '-ss-' + k], 'd', so > 0.001 ? fd2 : 'M0 0'); on(L[c + '-ss-' + k], so);
			set(L[c + '-si-' + k], 'd', so > 0.001 ? fd2 : 'M0 0'); on(L[c + '-si-' + k], so * 0.34);
			var srd = joined && c !== 'DE' ? 'M0 0' : pathOf([Pt(X1 + xs, ya, z1), Pt(X1 + xs, ya, rz0), Pt(X1 + xs, yb, rz0), Pt(X1 + xs, yb, z1)]);
			set(L[c + '-sr-' + k], 'd', srd);
			set(L[c + '-ssr-' + k], 'd', so > 0.001 ? srd : 'M0 0'); on(L[c + '-ssr-' + k], so * (fx >= 0.999 ? 1 : 0));
			set(L[c + '-sl-' + k], 'stroke', so > 0.5 ? PAPER : INK);
			if (s.id === 'courier') set(L[c + '-sl-' + k], 'stroke-dasharray', held ? '8 6' : 'none');
			if (s.id === 'courier' && c === 'DE') {
				// the hole the drawer leaves: paper inside a solid ink rim, the strongest shape of its slide
				var hv = st.hole * seg(st.pull, 0.25, 1);
				set(L.slot, 'd', hv > 0 ? pathOf(empty) : 'M0 0'); on(L.slot, hv);
				set(L.slotRim, 'd', hv > 0 ? pathOf(empty) : 'M0 0'); on(L.slotRim, hv);
			}
		});
		// the outer edges of the slab: front face and right face, 2 px
		set(L[c + '-edge'], 'd', joined && c !== 'DE' ? 'M0 0' : pathOf([Pt(0, 0, z1), Pt(X1, 0, z1), Pt(X1, YB, z1), Pt(0, YB, z1)]) + pathOf([Pt(X1, 0, z1), Pt(X1, 0, rz0), Pt(X1, YB, rz0), Pt(X1, YB, z1)]));
		var fd = c === 'DE' ? de0 : c === 'AT' ? at0 : null, fo = c === 'DE' ? st.facies : c === 'AT' ? st.faciesAT : 0;
		on(L[c + '-sf2'], fd === null ? 0 : fo > 0 ? 1 : 0);
		set(L[c + '-sf2'], 'fill', 'url(#' + view.sid + (solidOp(st, 3) > 0.5 ? '-courier2i)' : '-courier2)'));
		// the courier row from its change day: it slides in from the block's right end onto its day
		if (fd !== null && fo > 0) { var fs = (1 - ease(fo)) * (X1 - fd * DX); set(L[c + '-sf2'], 'd', pathOf([Pt(fd * DX + fs, Y[3][0], z1), Pt(X1 + fs, Y[3][0], z1), Pt(X1 + fs, Y[3][1], z1), Pt(fd * DX + fs, Y[3][1], z1)])); }
		// the German groove lies behind the German terrain: drawn only while the plate is dimmed and it shows through
		set(L[c + '-groove'], 'd', c === 'DE' && pz0 > z0 && st.dimDE > 0.001 ? pathOf([Pt(0, 0, z0), Pt(X1, 0, z0), Pt(X1, 0, pz0), Pt(0, 0, pz0)]) : c === 'AT' ? pathOf([Pt(0, 0, z0), Pt(X1, 0, z0), Pt(X1, 0, z1), Pt(0, 0, z1)]) : c === 'NL' ? pathOf([Pt(0, 0, pz1), Pt(X1, 0, pz1), Pt(X1, 0, z1), Pt(0, 0, z1)]) : 'M0 0');
		var ridgeB = [], ridgeF = [], d, h, xsx, i, j;
		for (d = 0; d < n; d++) {
			h = W.heights(c, d, st);
			xsx = d === 0 ? [0, xd(0)] : d === n - 1 ? [xd(d), X1] : [xd(d)];
			for (i = 0; i < xsx.length; i++) { ridgeB.push([xsx[i], h[0]]); ridgeF.push([xsx[i], h[1]]); }
		}
		var strip = function (rid, za, zb) {
			var a = [], q;
			for (q = 0; q < rid.length; q++) a.push(Pt(rid[q][0], rid[q][1], zb));
			for (q = rid.length - 1; q >= 0; q--) a.push(Pt(rid[q][0], rid[q][1], za));
			return pathOf(a);
		};
		set(L[c + '-tb'], 'd', strip(ridgeB, pz0, zm));
		set(L[c + '-tf'], 'd', strip(ridgeF, zm, pz1));
		if (st.split > 0.01) {
			var wa = [];
			for (j = 0; j < ridgeB.length; j++) wa.push(Pt(ridgeB[j][0], Math.max(ridgeB[j][1], ridgeF[j][1]), zm));
			for (j = ridgeF.length - 1; j >= 0; j--) wa.push(Pt(ridgeF[j][0], ridgeF[j][1], zm));
			set(L[c + '-wall'], 'd', pathOf(wa));
		} else set(L[c + '-wall'], 'd', 'M0 0');
		var ff = [Pt(0, 0, pz1)];
		for (j = 0; j < ridgeF.length; j++) ff.push(Pt(ridgeF[j][0], ridgeF[j][1], pz1));
		ff.push(Pt(X1, 0, pz1));
		set(L[c + '-ff'], 'd', pathOf(ff));
		set(L[c + '-ridge'], 'd', pathOf(ff.slice(1, -1), false));
		var hl = W.heights(c, n - 1, st);
		set(L[c + '-rb'], 'd', pathOf([Pt(X1, 0, pz0), Pt(X1, hl[0], pz0), Pt(X1, hl[0], zm), Pt(X1, 0, zm)]));
		set(L[c + '-rf'], 'd', pathOf([Pt(X1, 0, zm), Pt(X1, hl[1], zm), Pt(X1, hl[1], pz1), Pt(X1, 0, pz1)]));
		var mon = '';
		for (d = 0; d < n; d++) if (data.weekday[d] === 0) {
			h = W.heights(c, d, st);
			mon += pathOf([Pt(xd(d), h[0], pz0), Pt(xd(d), h[0], zm)], false) + pathOf([Pt(xd(d), h[1], zm), Pt(xd(d), h[1], pz1)], false);
		}
		set(L[c + '-grid'], 'd', mon);
		var sol = c === 'DE' ? st.deSolid : c === 'AT' ? st.atSolid : 0;
		set(L[c + '-solid'], 'd', sol > 0.001 ? pathOf(ff) : 'M0 0'); on(L[c + '-solid'], sol);
		if (c === 'DE') {
			set(L['DE-exp'], 'd', pathOf([Pt(de0 * DX, H, pz1), Pt(X1, H, pz1)], false));
			on(L['DE-exp'], st.expected);
			var lr = ridgeF.filter(function (q) { return q[0] >= xd(de0); }), la = [Pt(de0 * DX, H, pz1), Pt(X1, H, pz1)];
			for (j = lr.length - 1; j >= 0; j--) la.push(Pt(lr[j][0], lr[j][1], pz1));
			la.push(Pt(de0 * DX, lr[0][1], pz1));
			set(L['DE-lost'], 'd', pathOf(la));
			on(L['DE-lost'], st.lost);
			// the platform's purchase line along the terrain: the shop's ridge times the platform's own share
			if (st.drift > 0) {
				var dr = [];
				for (j = 0; j < ridgeF.length; j++) dr.push(Pt(ridgeF[j][0], ridgeF[j][1] * (view.driftShare || 1), pz1));
				set(L.drift, 'd', pathOf(partial(dr, st.drift), false));
			}
			on(L.drift, st.drift > 0 ? 1 : 0);
			strata.forEach(function (s) {
				set(P[s.id + '-f'], 'patternTransform', planeMatrix(function (a, b) { return Pt(a, -b, z1); }));
				set(P[s.id + '-r'], 'patternTransform', planeMatrix(function (a, b) { return Pt(X1, -b, z1 - a); }));
			});
			set(P.courier2, 'patternTransform', planeMatrix(function (a, b) { return Pt(a, -b, z1); }));
			set(P.courier2i, 'patternTransform', planeMatrix(function (a, b) { return Pt(a, -b, z1); }));
			strata.forEach(function (s) { set(P[s.id + '-i'], 'patternTransform', planeMatrix(function (a, b) { return Pt(a, -b, z1); })); });
			set(P.lost, 'patternTransform', planeMatrix(function (a, b) { return Pt(a, -b, pz1); }));
		}
		if (c === 'AT') {
			var sl = st.seal, lift = (1 - sl) * 140, y0 = HI * 1.12 * (st.cam.hs || 1) + 6 + lift, y1 = y0 + 12;
			on(L.seal, sl);
			set(L['seal-top'], 'd', pathOf([Pt(0, y1, pz0), Pt(X1, y1, pz0), Pt(X1, y1, pz1), Pt(0, y1, pz1)]));
			set(L['seal-front'], 'd', pathOf([Pt(0, y1, pz1), Pt(X1, y1, pz1), Pt(X1, y0, pz1), Pt(0, y0, pz1)]));
			set(L['seal-right'], 'd', pathOf([Pt(X1, y1, pz1), Pt(X1, y1, pz0), Pt(X1, y0, pz0), Pt(X1, y0, pz1)]));
			set(P.seal, 'patternTransform', planeMatrix(function (a, b) { return Pt(a, y1, pz0 + b); }));
		}
	});
	var dz = W.slabZ('DE', st), dz1 = dz[1], dpz1 = W.plateZ('DE', st)[1];
	// depth ruler at the block's left edge, date axis, the onset marker, the date ruler under the block
	var rul = [pathOf([Pt(0, 0, dz1), Pt(0, YB, dz1)], false)], k;
	for (k = 0; k <= NSTR; k++) { var rq = Pt(0, k === NSTR ? YB : Y[k][0], dz1); rul.push('M' + f1(rq[0] - 14) + ' ' + f1(rq[1]) + 'H' + f1(rq[0])); }
	set(L.ruler, 'd', rul.join('')); on(L.ruler, st.ruler * st.block);
	var ax = [pathOf([Pt(0, YB - 26, dz1), Pt(X1, YB - 26, dz1)], false)], d2;
	for (d2 = 0; d2 < n; d2++) if (data.weekday[d2] === 0 || d2 === 0) ax.push(pathOf([Pt(d2 * DX, YB - 20, dz1), Pt(d2 * DX, YB - 32, dz1)], false));
	set(L.axis, 'd', ax.join('')); on(L.axis, st.axis * st.block);
	set(L.onset, 'd', pathOf([Pt(de0 * DX, H * 1.25, dpz1), Pt(de0 * DX, YB, dpz1)], false)); on(L.onset, st.onset);
	// the subject of step 2: the time axis and the line of the first low day, in solid ink
	set(L.onset, 'stroke-dasharray', st.axisBold > 0.5 ? 'none' : '3 5'); set(L.onset, 'stroke-width', f1(lerp(1.5, 4, st.axisBold)));
	set(L.pinAxis, 'stroke-width', f1(lerp(1.5, 6, st.axisBold)));
	var drv = ease(st.dateRuler), dre = [pathOf([Pt(0, YB - 18, dz1), Pt(X1 * drv, YB - 18, dz1)], false)];
	for (d2 = 0; d2 < n; d2++) if (data.weekday[d2] === 0 && d2 * DX <= X1 * drv) dre.push(pathOf([Pt(d2 * DX, YB - 12, dz1), Pt(d2 * DX, YB - 24, dz1)], false));
	dre.push(pathOf([Pt(0, YB - 6, dz1), Pt(0, YB - 32, dz1)], false));
	if (drv > 0.99) dre.push(pathOf([Pt(X1, YB - 6, dz1), Pt(X1, YB - 32, dz1)], false));
	set(L.dateRuler, 'd', drv > 0 ? dre.join('') : 'M0 0'); on(L.dateRuler, st.dateRuler > 0 ? 1 : 0);
	// the change axis in front of the German plate, with the empty window before the first low day
	var paz = dpz1 + 40, pa = ease(st.pinAxis), pav = [pathOf([Pt(0, 0, paz), Pt(X1 * pa, 0, paz)], false)];
	(view.axisDays || []).forEach(function (dd) { if (dd * DX <= X1 * pa + 1) pav.push(pathOf([Pt(dd * DX, 0, paz - 8), Pt(dd * DX, 0, paz + 8)], false)); });
	set(L.pinAxis, 'd', st.pinAxis > 0 ? pav.join('') : 'M0 0'); on(L.pinAxis, st.pinAxis > 0 ? focusOp(st, 3) : 0);
	if (view.window && st.window > 0) {
		var w0 = view.window[0] * DX, w1 = lerp(w0, (view.window[1] + 1) * DX, ease(st.window));
		set(L.window, 'd', pathOf([Pt(w0, 0, paz + 14), Pt(w1, 0, paz + 14), Pt(w1, 0, paz + 34), Pt(w0, 0, paz + 34)]));
		set(P.win, 'patternTransform', planeMatrix(function (a, b) { return Pt(a, 0, paz + b); }));
	}
	on(L.window, view.window && st.window > 0 ? 1 : 0);
	// four corner brackets around the sag: what, where, when, how much
	var bp = st.brackets;
	if (bp > 0) {
		var bx0 = de0 * DX - 30, bx1 = X1 + 10, by0 = -14, by1 = H * 1.08 + 20, arm = 40 / cam.zoom * ease(bp);
		var cs = [[bx0, by1, 1, -1], [bx1, by1, -1, -1], [bx0, by0, 1, 1], [bx1, by0, -1, 1]].map(function (q) {
			return pathOf([Pt(q[0] + q[2] * arm, q[1], dpz1), Pt(q[0], q[1], dpz1), Pt(q[0], q[1] + q[3] * arm * 0.8, dpz1)], false);
		});
		set(L.brackets, 'd', cs.join('')); set(L.brackets, 'stroke-width', 3); on(L.brackets, focusOp(st, 1));
	} else on(L.brackets, 0);
	// slide 8's surface zone: one bracket over the whole block, its legs down onto the back plate's top
	var zt = st.zoneTop;
	if (zt > 0) {
		var nlz = W.plateZ('NL', st)[0], zy = H * 1.5, zl = H * 1.22, zw = ease(zt), xa = X1 / 2 * (1 - zw), xb = X1 / 2 * (1 + zw);
		set(L.zoneTop, 'd', pathOf([Pt(xa, zl, nlz), Pt(xa, zy, nlz), Pt(xb, zy, nlz), Pt(xb, zl, nlz)], false));
	}
	on(L.zoneTop, zt > 0 ? focusOp(st, 1) : 0);
	// its depth zone: a bracket beside the block's far right edge, from the ground to the floor
	var zd = st.zoneDepth;
	if (zd > 0) {
		var zr = W.slabZ('NL', st)[0], g0 = Pt(X1, 0, zr), g1 = Pt(X1, YB, zr), gx = g0[0] + 34, gy = lerp(g0[1], g1[1], ease(zd));
		set(L.zoneDepth, 'd', 'M' + f1(gx - 18) + ' ' + f1(g0[1]) + 'H' + f1(gx) + 'V' + f1(gy) + 'H' + f1(gx - 18));
	}
	on(L.zoneDepth, zd > 0 ? focusOp(st, 4) : 0);
	// change-log pins on the change axis: each drops from above onto its day
	var pins = view.pins, ph = view.pinH || 46;
	if (st.pins > 0) {
		pins.forEach(function (pn, i) {
			var t = ease(seg(st.pins, i * 0.06, 0.45 + i * 0.06)), base = Pt(xd(pn.day), 0, paz), top2 = [base[0], base[1] - ph - 28 * (1 - t)];
			set(pn.stem, 'd', pathOf([[base[0], base[1]], [top2[0], top2[1] + 6]], false));
			set(pn.head, 'cx', f1(top2[0])); set(pn.head, 'cy', f1(top2[1]));
			on(pn.g, t * (pn.dim ? lerp(1, 0.4, view.window ? st.window : 0) : 1) * focusOp(st, 3));
		});
		var dp = pins.filter(function (q) { return q.deploy; })[0];
		if (dp) { var hb = Pt(xd(dp.day), 0, paz); set(L.pinRing, 'cx', f1(hb[0])); set(L.pinRing, 'cy', f1(hb[1] - ph)); }
		on(L.pinRing, st.pinRing * st.pins);
	} else { pins.forEach(function (pn) { on(pn.g, 0); }); on(L.pinRing, 0); }
	// the false trail: the deploy pin goes down as a thick root and stops short of the empty courier slot
	if (view.deployDay !== undefined && st.trap > 0) {
		var tx0 = xd(view.deployDay), tr0 = Pt(tx0, 0, dz1), tr1 = Pt(tx0, Y[2][1] + 6, dz1);
		set(L.trap, 'd', pathOf(partial([tr0, tr1], ease(seg(st.trap, 0, 0.7))), false));
		set(L.trapStop, 'd', 'M' + f1(tr1[0] - 22) + ' ' + f1(tr1[1]) + 'h44v12h-44z');
		on(L.trap, 1); on(L.trapStop, seg(st.trap, 0.7, 1));
	} else { on(L.trap, 0); on(L.trapStop, 0); }
	// the heavy orders per day on the shop stratum's face: the base level until the change day, then the level after
	if (view.heavy && st.step > 0) {
		var hv = view.heavy, sy0 = Y[2][1], sh = Y[2][0] - Y[2][1], lv = function (v) { return sy0 + sh * 0.12 + (sh * 0.76) * v / hv.max; };
		var hx = hv.day * DX, hs2 = [Pt(0, lv(hv.base), dz1), Pt(hx, lv(hv.base), dz1), Pt(hx, lv(hv.after), dz1), Pt(X1, lv(hv.after), dz1)];
		set(L.heavyStep, 'd', pathOf(partial(hs2, ease(st.step)), false));
		set(L.heavyStep, 'stroke', solidOp(st, 2) > 0.5 ? TOP : INK);
	}
	on(L.heavyStep, view.heavy && st.step > 0 ? 1 : 0);
	// roots: the spine straight down from the head on the surface, four bones at 45 degrees into their strata
	var hd = W.head(st), HX = hd[0], HY = hd[1], head = Pt(HX, HY, dz1), dl = W.rootOf('delivery');
	set(L.head, 'cx', f1(head[0])); set(L.head, 'cy', f1(head[1])); on(L.head, st.roots > 0 ? focusOp(st, 4) : 0);
	W.roots.forEach(function (r, i) {
		var tx = r.tip[0], ty = r.tip[1], ys = r.id === 'delivery' ? HY : Math.min(HY - 6, r.from[1]);
		var s0 = Pt(r.id === 'delivery' ? HX : r.from[0], ys, dz1), t = Pt(tx, ty, dz1);
		var el = L['root-' + r.id], g = ease(seg(st.roots, r.order * 0.12, 0.5 + r.order * 0.12));
		set(el, 'd', 'M' + f1(s0[0]) + ' ' + f1(s0[1]) + 'L' + f1(t[0]) + ' ' + f1(t[1]));
		set(el, 'stroke-dashoffset', (1 - g).toFixed(4)); on(el, g > 0 ? 1 : 0);
		var dimmed = (r.id === 'delivery' ? 1 : lerp(1, 0.3, st.dimOthers)) * focusOp(st, 4);
		set(el, 'stroke-opacity', f1(dimmed * 100) / 100);
		var tip = L['tip-' + r.id];
		set(tip, 'cx', f1(t[0])); set(tip, 'cy', f1(t[1])); on(tip, g >= 0.98 ? dimmed : 0);
		set(tip, 'fill', st.tipsSolid > 0.5 ? INK : TOP); set(tip, 'r', f1(lerp(7, 12, st.tipsSolid)));
		// the borehole collar on the surface, straight above the bone's tip
		var hh = W.heights('DE', Math.min(n - 1, Math.floor(tx / DX)), st)[1], col = Pt(tx, hh, dz1), hw = L['hollow-' + r.id], hv2 = ease(seg(st.hollow, i * 0.08, 0.5 + i * 0.08));
		set(hw, 'cx', f1(col[0])); set(hw, 'cy', f1(col[1])); on(hw, hv2 * dimmed);
		var dp2 = ease(seg(st.drill, i * 0.1, 0.5 + i * 0.1)), yb = lerp(hh, ty - 8, dp2);
		set(L['hole-' + r.id], 'd', pathOf([Pt(tx - 7, hh, dz1), Pt(tx + 7, hh, dz1), Pt(tx + 7, yb, dz1), Pt(tx - 7, yb, dz1)]));
		on(L['hole-' + r.id], dp2 > 0 ? lerp(1, 0.4, r.id === 'delivery' ? 0 : st.dimOthers) : 0);
		// the core rises straight out of its hole and stands above it with its verdict on top
		var cp = seg(st.cores, i * 0.12, 0.52 + i * 0.12), cg = L['core-' + r.id];
		on(cg, cp > 0 ? (r.id === 'delivery' ? 1 : lerp(1, 0.4, st.dimOthers)) : 0);
		if (cp > 0) {
			var holeTop = Pt(tx, hh, dz1), len = view.coreLen || 150, sc = len / Math.max(1, (hh - ty)), cw = 34, ry = 8, cx = holeTop[0];
			var cyb = lerp(holeTop[1] + len, view.trayY, ease(cp)), cyt = cyb - len;
			set(L['cl-' + r.id], 'd', 'M' + f1(cx) + ' ' + f1(holeTop[1] - 4) + 'L' + f1(cx) + ' ' + f1(cyb + ry + 4)); on(L['cl-' + r.id], seg(cp, 0.7, 1));
			set(L['cb-' + r.id], 'd', 'M' + f1(cx - cw / 2) + ' ' + f1(cyt) + 'V' + f1(cyb) + 'A' + cw / 2 + ' ' + ry + ' 0 0 0 ' + f1(cx + cw / 2) + ' ' + f1(cyb) + 'V' + f1(cyt));
			set(L['ct-' + r.id], 'd', 'M' + f1(cx - cw / 2) + ' ' + f1(cyt) + 'A' + cw / 2 + ' ' + ry + ' 0 1 0 ' + f1(cx + cw / 2) + ' ' + f1(cyt) + 'A' + cw / 2 + ' ' + ry + ' 0 1 0 ' + f1(cx - cw / 2) + ' ' + f1(cyt) + 'Z');
			var bands = L['cbands-' + r.id];
			if (!bands.childNodes.length) {
				mk('path', { 'data-k': -1, fill: SOIL, stroke: INK, 'stroke-width': 1 }, bands);
				for (var kk = 0; kk < r.s; kk++) mk('path', { 'data-k': kk, fill: 'url(#' + view.sid + '-' + strata[kk].id + '-c)', stroke: INK, 'stroke-width': 1 }, bands);
				if (r.id === 'delivery') mk('path', { 'data-acc': 1, fill: 'none', stroke: ACC, 'stroke-width': 6, 'data-cause': '' }, bands);
			}
			var yAt = function (y) { return cyt + (hh - y) * sc; };
			Array.prototype.forEach.call(bands.childNodes, function (b) {
				if (b.getAttribute('data-acc')) { var ya = yAt(Y[3][0]); set(b, 'd', 'M' + f1(cx - cw / 2 - 8) + ' ' + f1(ya) + 'H' + f1(cx + cw / 2 + 8)); on(b, st.coreAcc); return; }
				var kq = Number(b.getAttribute('data-k')), y0 = kq < 0 ? yAt(hh) : yAt(Y[kq][0]), y1 = kq < 0 ? yAt(0) : Math.min(cyb, yAt(Y[kq][1]));
				set(b, 'd', 'M' + f1(cx - cw / 2) + ' ' + f1(y0) + 'H' + f1(cx + cw / 2) + 'V' + f1(y1) + 'H' + f1(cx - cw / 2) + 'Z');
			});
			var vy = cyt - 32, s2 = 15, v = L['cv-' + r.id];
			set(v, 'd', r.verdict === 'supported' ? 'M' + f1(cx - s2) + ' ' + f1(vy) + 'l' + f1(s2 * 0.7) + ' ' + f1(s2 * 0.7) + ' ' + f1(s2 * 1.3) + ' ' + f1(-s2 * 1.4)
				: r.verdict === 'small' ? 'M' + f1(cx - s2) + ' ' + f1(vy) + 'h' + 2 * s2
				: 'M' + f1(cx - s2 * 0.8) + ' ' + f1(vy - s2 * 0.8) + 'l' + f1(s2 * 1.6) + ' ' + f1(s2 * 1.6) + 'M' + f1(cx + s2 * 0.8) + ' ' + f1(vy - s2 * 0.8) + 'l' + f1(-s2 * 1.6) + ' ' + f1(s2 * 1.6));
			set(v, 'stroke', r.verdict === 'supported' && st.coreAcc > 0.5 ? ACC : INK);
			if (r.verdict === 'supported') set(v, 'data-cause', '');
			on(v, seg(cp, 0.6, 1));
		}
	});
	// the join: the accent root down the spine to the courier stratum, the shop/courier boundary from the change day
	var j = st.join, tr = st.taproot;
	if (dl) {
		var deep = lerp(Y[3][0], YB - 24, ease(tr)), a1 = Pt(HX, HY, dz1);
		var a2 = Pt(HX, tr > 0 ? deep : lerp(HY, Y[3][0], ease(seg(j, 0, 0.45))), dz1);
		set(L['root-acc'], 'd', 'M' + f1(a1[0]) + ' ' + f1(a1[1]) + 'L' + f1(a2[0]) + ' ' + f1(a2[1])); on(L['root-acc'], j > 0 ? 1 : 0);
		var b1 = Pt(de0 * DX, Y[3][0], dz1), b2 = Pt(lerp(de0 * DX, X1, seg(j, 0.5, 0.95)), Y[3][0], dz1);
		set(L['join-line'], 'd', 'M' + f1(b1[0]) + ' ' + f1(b1[1]) + 'L' + f1(b2[0]) + ' ' + f1(b2[1])); on(L['join-line'], j > 0.5 ? 1 : 0);
		var jn = Pt(HX, Y[3][0], dz1); set(L['join-node'], 'cx', f1(jn[0])); set(L['join-node'], 'cy', f1(jn[1])); on(L['join-node'], seg(j, 0.42, 0.5));
		var wy = view.whyDepths || [], ws = [];
		wy.forEach(function (yy, i) { var q = Pt(HX, yy, dz1), t2 = ease(seg(st.whys, i * 0.12, 0.4 + i * 0.12)); if (t2 > 0) ws.push('M' + f1(q[0] - 18 * t2) + ' ' + f1(q[1]) + 'H' + f1(q[0] + 18 * t2)); });
		set(L.whys, 'd', ws.join('') || 'M0 0'); on(L.whys, st.whys > 0 ? focusOp(st, 6) : 0);
	}
	// the prediction arrow, drawn ahead onto Austria's change day, ending in a ring on its ridge
	var apz1 = W.plateZ('AT', st)[1], ridgeAT = W.heights('AT', at0, st)[1], pt = Pt(at0 * DX + DX / 2, H * 1.0 + 16, apz1);
	if (st.arrow > 0) {
		var s0 = view.arrowFrom || [pt[0] - 200, pt[1] - 300];
		set(L.arrow, 'd', 'M' + f1(s0[0]) + ' ' + f1(s0[1]) + 'C' + f1(s0[0]) + ' ' + f1(s0[1] + 120) + ' ' + f1(pt[0]) + ' ' + f1(pt[1] - 170) + ' ' + f1(pt[0]) + ' ' + f1(pt[1] - 18));
		set(L.arrow, 'stroke-dashoffset', (1 - seg(st.arrow, 0, 0.85)).toFixed(4));
		set(L.arrowhead, 'd', 'M' + f1(pt[0]) + ' ' + f1(pt[1]) + 'l-12 -22h24z');
	}
	on(L.arrow, st.arrow > 0 ? focusOp(st, 8) : 0); on(L.arrowhead, seg(st.arrow, 0.85, 1) * focusOp(st, 8));
	var rg = Pt(at0 * DX + DX / 2, Math.min(ridgeAT, H), apz1);
	set(L.ring, 'cx', f1(rg[0])); set(L.ring, 'cy', f1(rg[1] + 4)); on(L.ring, st.ring);
	set(L['tick-at'], 'd', pathOf([Pt(at0 * DX + DX / 2, H * 1.0 + 10, apz1), Pt(at0 * DX + DX / 2, 0, apz1)], false)); on(L['tick-at'], st.atTick);
	// Skopje: the dot above the block's back corner, one dotted route onto each plate's ridge; the parcels travel it once
	if (view.skopje) {
		var sk = Pt(view.skopje[0], H * view.skopje[1], view.skopje[2]), routes = [];
		set(L.skDot, 'cx', f1(sk[0])); set(L.skDot, 'cy', f1(sk[1])); on(L.skDot, st.route > 0 || st.parcels > 0 ? 1 : 0);
		var curve = function (c) {
			var pz2 = W.plateZ(c, st), lx = view.landX[c], to = Pt(lx, W.heights(c, Math.round(lx / DX), st)[1] + 4, (pz2[0] * 0.3 + pz2[1] * 0.7)), m = [(sk[0] + to[0]) / 2, Math.min(sk[1], to[1]) - 60], out = [], u;
			for (u = 0; u <= 16; u++) { var tt = u / 16; out.push([(1 - tt) * (1 - tt) * sk[0] + 2 * (1 - tt) * tt * m[0] + tt * tt * to[0], (1 - tt) * (1 - tt) * sk[1] + 2 * (1 - tt) * tt * m[1] + tt * tt * to[1]]); }
			return out;
		};
		var cv = { NL: curve('NL'), AT: curve('AT'), DE: curve('DE') };
		['NL', 'AT', 'DE'].forEach(function (c) { routes.push(pathOf(partial(cv[c], st.route), false)); });
		set(L.route, 'd', st.route > 0 ? routes.join('') : 'M0 0'); on(L.route, st.route > 0 ? 1 : 0);
		if (view.parcels) view.parcels.forEach(function (pc) {
			var t = seg(st.parcels, pc.delay, pc.delay + 0.5), q = partial(cv[pc.c], ease(t)), at = q[q.length - 1];
			set(pc.el, 'transform', 'translate(' + f1(at[0]) + ' ' + f1(at[1]) + ')');
			on(pc.el, t > 0 && t < 1 ? 1 : 0);
		});
	}
	// the survey shaft of the plan: one dotted line down from the German ridge on the first low day
	if (view.walk) {
		var wx = xd(de0), wtop = Pt(wx, W.heights('DE', de0, st)[1] + 70, dpz1), wbot = Pt(wx, view.walk.bottom, dpz1), wh = '';
		set(L.walk, 'd', st.walk > 0 ? pathOf(partial([wtop, wbot], ease(st.walk)), false) : 'M0 0');
		view.walk.stops.forEach(function (yy, i) {
			var q = Pt(wx, yy, dpz1), r = 13;
			if (seg(st.lead, i * 0.12, i * 0.12 + 0.2) > 0) wh += 'M' + f1(q[0] - r) + ' ' + f1(q[1]) + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0';
		});
		set(L.walkHeads, 'd', wh || 'M0 0');
	} else { set(L.walk, 'd', 'M0 0'); set(L.walkHeads, 'd', 'M0 0'); }
	// streams: every source pours its glyphs along its road into its stratum; the last one stays on the road
	if (view.streams) view.streams.forEach(function (sm) {
		var t = seg(st.streams, sm.delay, sm.delay + 0.34), face = Pt(0, W.ys(sm.k), dz1), a = [view.roadX[0], view.ladder[sm.k]], e = ease(t);
		if (sm.rest) {
			set(sm.el, 'transform', 'translate(' + f1(lerp(a[0], view.roadX[0] + 30, e)) + ' ' + f1(a[1]) + ')');
			on(sm.el, t > 0 ? 1 : 0);
			return;
		}
		var q = e < 0.6 ? [lerp(a[0], view.roadX[1], e / 0.6), a[1]] : [lerp(view.roadX[1], face[0] + 14, (e - 0.6) / 0.4), lerp(a[1], face[1], (e - 0.6) / 0.4)];
		set(sm.el, 'transform', 'translate(' + f1(q[0]) + ' ' + f1(q[1]) + ')');
		on(sm.el, t > 0 && t < 1 ? Math.min(1, (1 - t) * 4) : 0);
	});
	// labels and world-anchored HTML first: their boxes are where the leaders stop (rule 3)
	var boxes = {}, boxList = [];
	view.labels.forEach(function (lb) {
		var q = W.point(K, lb.at, st), op = (lb.op ? Math.min.apply(null, lb.op.map(function (k2) { return st[k2]; })) : 1) * (lb.focus ? focusOp(st, lb.focus) : 1);
		var tf = 'translate(' + f1(q[0]) + 'px,' + f1(q[1]) + 'px) translate(' + (-lb.ax * 100) + '%,' + (-lb.ay * 100) + '%)';
		if (lb.tf !== tf) { lb.tf = tf; lb.el.style.transform = tf; }
		var o = op <= 0.001 ? '0' : String(Math.round(op * 100) / 100);
		if (lb.o !== o) { lb.o = o; lb.el.style.opacity = o; }
		if (!lb.w) { lb.w = lb.el.offsetWidth; lb.h = lb.el.offsetHeight; }
		if (!lb.w || op <= 0.02) return;
		var bx = { x0: q[0] - lb.ax * lb.w, y0: q[1] - lb.ay * lb.h, x1: q[0] + (1 - lb.ax) * lb.w, y1: q[1] + (1 - lb.ay) * lb.h };
		if (lb.id) boxes[lb.id] = bx;
		if (!lb.free) boxList.push(bx);
	});
	/** The box a leader end serves: the named label (la / lb), else any label the end point lies in. */
	function endBox(name, p) {
		if (name) return boxes[name] || null;
		for (var i = 0; i < boxList.length; i++) if (inside(p, grow(boxList[i], GAP - 0.5))) return boxList[i];
		return null;
	}
	// leaders (solid, dotted, roads by kind): label boxes to world points; an elbow runs level first (h) or down first (v);
	// every leader starts and ends GAP px outside the boxes it serves and short of the round ends it points at
	var groups = { solid: [], dot: [], road: [], roadDot: [], roadInk: [], f1: [], f3: [], f4: [] };
	(view.leads || []).forEach(function (ld) {
		var v = st[ld.key] === undefined ? 0 : st[ld.key];
		if (v <= 0.02) return;
		var a = W.point(K, ld.a, st), b = W.point(K, ld.b, st), pts = ld.via === 'h' ? [a, [b[0], a[1]], b] : ld.via === 'v' ? [a, [a[0], b[1]], b] : ld.via === 'k' ? [a, [ld.kx, a[1]], b] : [a, b];
		pts = trimLine(pts, { a: endBox(ld.la, a), b: endBox(ld.lb, b), ra: ld.ra, rb: ld.rb });
		if (pts.length < 2) return;
		groups[ld.g || 'solid'].push(pathOf(partial(pts, ease(v)), false));
	});
	set(L.leaders, 'd', groups.solid.join('') || 'M0 0');
	set(L.leadHalo, 'd', groups.solid.join('') || 'M0 0');
	set(L.leadDot, 'd', groups.dot.join('') || 'M0 0');
	[1, 3, 4].forEach(function (f) { set(L['leadF' + f], 'd', groups['f' + f].join('') || 'M0 0'); on(L['leadF' + f], focusOp(st, f)); });
	set(L.roads, 'd', groups.road.join('') || 'M0 0');
	set(L.roadsDot, 'd', groups.roadDot.join('') || 'M0 0');
	set(L.roadsInk, 'd', groups.roadInk.join('') || 'M0 0');
}

/* ── mounting in the page ── */
function mount(slide, data, plan, strata) {
	var svg = slide.querySelector('svg.w07-world');
	if (!svg) return null;
	var W = new World(data, plan), sid = svg.getAttribute('data-w07');
	var built = build(svg, W, sid, strata);
	var view = { W: W, L: built.L, P: built.P, PG: built.PG, strata: strata, sid: sid, labelsEl: slide.querySelector('.w07-labels'), trayY: plan.trayY || 300, coreLen: plan.coreLen, arrowFrom: plan.arrowFrom, whyDepths: plan.whyDepths, leads: plan.leads, skopje: plan.skopje, landX: plan.landX, walk: plan.walk, roadX: plan.roadX, ladder: plan.ladder, window: plan.window, axisDays: plan.axisDays, pullPx: plan.pullPx, driftShare: plan.driftShare, fillX: plan.fillX, heavy: plan.heavy, deployDay: plan.deployDay, pinH: plan.pinH };
	view.pins = (plan.pins || []).map(function (pn) {
		var g = mk('g', { opacity: 0 }, built.L.pins);
		return { day: pn.day, deploy: pn.deploy, dim: pn.dim, g: g, stem: mk('path', { stroke: INK, 'stroke-width': 2, fill: 'none' }, g), head: mk('circle', { r: plan.pinR || 7, fill: pn.hollow ? TOP : INK, stroke: INK, 'stroke-width': 2 }, g) };
	});
	if (plan.parcels) {
		view.parcels = [];
		['NL', 'AT', 'DE'].forEach(function (c, ci) {
			for (var i = 0; i < 6; i++) view.parcels.push({ c: c, delay: (ci * 6 + i) * 0.028, el: mk('use', { href: '#w07-g-parcel-dot', width: 14, height: 14, x: -7, y: -7, opacity: 0 }, built.L.parcels) });
		});
	}
	if (plan.streams) {
		view.streams = [];
		plan.streams.forEach(function (sm) {
			for (var i = 0; i < 12; i++) view.streams.push({ k: sm.k, rest: i === 11, delay: sm.delay + i * 0.04, el: mk('use', { href: '#w07-g-' + sm.glyph, width: 26, height: 26, x: -13, y: -13, opacity: 0, color: INK }, built.L.streams) });
		});
	}
	view.labels = Array.prototype.map.call(slide.querySelectorAll('[data-w07-at]'), function (el) {
		var inner = el.firstElementChild, id = inner && (inner.getAttribute('data-zone') || inner.getAttribute('data-id'));
		return { el: el, id: id, free: el.hasAttribute('data-w07-free'), at: JSON.parse(el.getAttribute('data-w07-at')), ax: Number(el.getAttribute('data-ax') || 0), ay: Number(el.getAttribute('data-ay') || 0), op: el.getAttribute('data-w07-op') ? el.getAttribute('data-w07-op').split(',') : null, focus: Number(el.getAttribute('data-w07-focus') || 0) };
	});
	// the label boxes are measured once laid out; fonts arriving late measure them again
	view.remeasure = function () { view.labels.forEach(function (lb) { lb.w = 0; }); };
	var drivers = {};
	Array.prototype.forEach.call(slide.querySelectorAll('.w07-drive'), function (d) { drivers[d.getAttribute('data-step')] = d; });
	var last = '';
	function draw(force) {
		var k = Number(slide.getAttribute('data-view') || plan.steps.length - 1), d = drivers[String(k)];
		var p = d ? Number(d.style.getPropertyValue('--p') || 1) : 1;
		var key = k + ':' + p.toFixed(4);
		if (key === last && !force) return;
		last = key;
		render(view, stateAt(plan, k, p));
	}
	if (typeof window !== 'undefined') window.addEventListener('w07-fonts', function () { view.remeasure(); draw(true); });
	return draw;
}

var api = { BASE: BASE, HATCH: HATCH, HI: HI, SD: SD, YB: YB, SLICE: SLICE, project: project, camera: camera, planeMatrix: planeMatrix, stateAt: stateAt, settled: settled, ease: ease, World: World, render: render };
if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
if (typeof document === 'undefined') return;

/* ── window.W07: the drawing rules as helpers for the act overlays (see the head of this file) ── */
var W07 = window.W07 = window.W07 || {};
/** The slide's label layer (painted after every stroke); made in the stage when a slide has no world. */
function layerOf(slide) {
	var l = slide.querySelector('.w07-labels');
	if (!l) { l = document.createElement('div'); l.className = 'w07-labels'; (slide.querySelector('.stage') || slide).appendChild(l); }
	return l;
}
/** A knocked-out label on the label layer at canvas point o.at, its anchor share ax, ay (0 to 1) of its own box. */
function label(slide, o) {
	var el = document.createElement(o.tag || 'p'), ax = o.ax === undefined ? 0 : o.ax, ay = o.ay === undefined ? 0 : o.ay;
	el.className = 'w07-label' + (o.cls ? ' ' + o.cls : '');
	if (o.id) el.setAttribute('data-id', o.id);
	if (o.html !== undefined) el.innerHTML = o.html; else el.textContent = o.text || '';
	el.style.transform = 'translate(' + f1(o.at[0]) + 'px,' + f1(o.at[1]) + 'px) translate(' + (-ax * 100) + '%,' + (-ay * 100) + '%)';
	layerOf(slide).appendChild(el);
	return el;
}
/** A paper plate under an svg text (its halo comes from the css of svg text.fig and .w07-halo). Idempotent. */
function knock(t, pad) {
	if (!t || !t.getBBox || !t.parentNode) return null;
	pad = pad === undefined ? GAP : pad;
	t.classList.add('w07-halo');
	var b = t.getBBox(), r = t.previousElementSibling;
	if (!r || !r.classList || !r.classList.contains('w07-knock')) { r = mk('rect', { 'class': 'w07-knock', fill: PAPER }); t.parentNode.insertBefore(r, t); }
	set(r, 'x', f1(b.x - pad)); set(r, 'y', f1(b.y - pad)); set(r, 'width', f1(b.width + 2 * pad)); set(r, 'height', f1(b.height + 2 * pad));
	return r;
}
/** A paper disc of radius r (default: half the glyph's larger side + GAP) under an svg glyph, so lines stop at its edge. */
function plate(g, r) {
	if (!g || !g.getBBox || !g.parentNode) return null;
	var b = g.getBBox(), c = g.previousElementSibling;
	if (!c || !c.classList || !c.classList.contains('w07-disc')) { c = mk('circle', { 'class': 'w07-disc', fill: PAPER }); g.parentNode.insertBefore(c, g); }
	set(c, 'cx', f1(b.x + b.width / 2)); set(c, 'cy', f1(b.y + b.height / 2)); set(c, 'r', f1(r || Math.max(b.width, b.height) / 2 + GAP));
	return c;
}
W07.GAP = GAP; W07.INK = INK; W07.PAPER = PAPER; W07.TOP = TOP; W07.ACC = ACC;
W07.layer = layerOf; W07.label = label; W07.knock = knock; W07.plate = plate; W07.trim = trimLine;
W07.box = function (slide, id) { return boxIn(slide, typeof id === 'string' ? byId(slide, id) : id); };
W07.project = project; W07.camera = camera; W07.ease = ease;

/* ── the chapter rail: the ink tile travels from the act before (600 ms) only when the shown act changes ── */
var lastAct = 0, still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function railOn(slide) {
	var r = slide.querySelector('.w07-rail'), act = Number(slide.getAttribute('data-act')) || 0;
	if (!act) return;
	var from = lastAct;
	lastAct = act;
	if (!r || !from || from === act || still || !r.animate) return;
	var on = r.querySelector('.w07-rail__on'), pitch = parseFloat(r.style.getPropertyValue('--pitch')) || 72;
	r.classList.add('w07-rail--go');
	var anim = on.animate([{ transform: 'translateX(' + (from - 1) * pitch + 'px)' }, { transform: 'translateX(' + (act - 1) * pitch + 'px)' }], { duration: 600, easing: 'cubic-bezier(.3,.7,.2,1)' });
	anim.onfinish = anim.oncancel = function () { r.classList.remove('w07-rail--go'); };
}

/* ── the intro: its last press hands the four big glyphs over to the rail. Each station starts on its big glyph at that size,
   shrinks into the free lane under the headline, slides right along it to its own column and climbs into the rail (never
   across the headline); the ink tile and the hairlines come last. Only a forward press from 5 to 6 on the shown slide plays
   it; a jump, a way back, reduced motion, the preview and the export show the rail in place (w07-fx.css). ── */
function handover(slide) {
	var rail = slide.querySelector('.w07-rail'), lines = slide.querySelector('.w07-it__l');
	if (!rail || !rail.animate || !lines) return;
	var lane = Number(lines.getAttribute('data-lane')) || 311, last = Number(slide.getAttribute('data-step-total')) || 6;
	var ms = Number(String(slide.getAttribute('data-durations') || '').split(',')[last]) || 1500;
	var prev = null, anims = [], curve = 'cubic-bezier(.45,0,.2,1)';
	function stop() { anims.forEach(function (a) { a.cancel(); }); anims = []; }
	function play() {
		stop();
		var V = slide.getBoundingClientRect(), s = V.width / 1920 || 1;
		var C = function (el) { var r = el.getBoundingClientRect(); return [(r.left + r.width / 2 - V.left) / s, (r.top + r.height / 2 - V.top) / s, r.width / s]; };
		Array.prototype.forEach.call(rail.querySelectorAll('.w07-rail__st'), function (st, i) {
			var gl = st.querySelector('svg'), bg = slide.querySelector('.w07-it[data-big="' + i + '"] svg');
			if (!gl || !bg) return;
			var g = C(gl), b = C(bg), k = b[2] / g[2], dx = b[0] - g[0], dy = b[1] - g[1], dl = lane - g[1];
			var cs = getComputedStyle(st), fin = cs.color, back = cs.backgroundColor;
			anims.push(st.animate([
				{ transform: 'translate(' + f1(dx) + 'px,' + f1(dy) + 'px) scale(' + k.toFixed(3) + ')', color: INK, backgroundColor: 'transparent', easing: curve },
				{ transform: 'translate(' + f1(dx) + 'px,' + f1(dl) + 'px) scale(1)', color: INK, backgroundColor: 'transparent', offset: 0.32, easing: curve },
				{ transform: 'translate(0px,' + f1(dl) + 'px) scale(1)', color: INK, backgroundColor: 'transparent', offset: 0.72, easing: curve },
				{ transform: 'none', color: INK, backgroundColor: 'transparent', offset: 0.9 },
				{ transform: 'none', color: fin, backgroundColor: back }], { duration: ms }));
		});
		var late = [{ opacity: 0 }, { opacity: 0, offset: 0.86 }, { opacity: 1 }];
		Array.prototype.forEach.call(rail.querySelectorAll('.w07-rail__line,.w07-rail__on'), function (el) { anims.push(el.animate(late, { duration: ms })); });
	}
	new MutationObserver(function () {
		var on = slide.hasAttribute('data-deck-active'), v = Number(slide.getAttribute('data-view'));
		if (!on) { prev = null; stop(); return; }
		if (v === prev) return;
		if (v === last && prev === last - 1 && !still) play(); else if (v !== last) stop();
		prev = v;
	}).observe(slide, { attributes: true, attributeFilter: ['data-view', 'data-deck-active'] });
}

/* ── the cover: Europe in close, parcels leave Skopje on three arcs, the German ones slow down, one root drops ── */
function cover(slide) {
	var host = slide.querySelector('.w07-cover');
	if (!host) return null;
	var drv = slide.querySelector('.w07-drive'), globe = host.querySelector('.w07-globe-g'), arcs = host.querySelectorAll('.w07-arc'), root = host.querySelector('.w07-root-line'), pin = host.querySelector('.w07-pin'), node = host.querySelector('.w07-root-node');
	var T = Number(host.getAttribute('data-seconds') || 8), G = (host.getAttribute('data-centre') || '1400 470').split(' ');
	var dots = Array.prototype.map.call(host.querySelectorAll('.w07-dot'), function (el) {
		return { el: el, arc: Number(el.getAttribute('data-arc')), i: Number(el.getAttribute('data-i')) };
	});
	var paths = Array.prototype.map.call(arcs, function (a) { return JSON.parse(a.getAttribute('data-pts')); });
	function along(pts, t) {
		var f = clamp(t) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), u = f - i;
		return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)];
	}
	/** The German parcels keep pace for 70 percent of the route, then slow down (their share of the distance per time). */
	function heavyPos(r) { return r < 0.5 ? r * 1.4 : 0.7 + 0.3 * Math.sin((r - 0.5) / 0.5 * Math.PI / 2); }
	var last = -1;
	return function () {
		var p = drv ? Number(drv.style.getPropertyValue('--p') || 1) : 1, s = p * T;
		if (p === last) return;
		last = p;
		// 0 to 2.4 s: the globe turns into place about its own centre
		var g = ease(seg(s, 0, 2.4));
		globe.setAttribute('transform', 'translate(' + f1(70 * (1 - g)) + ' 0) rotate(' + f1(-10 * (1 - g)) + ' ' + G[0] + ' ' + G[1] + ')');
		// 1.8 to 3.4 s: three routes draw from Skopje, the German one last
		Array.prototype.forEach.call(arcs, function (a, i) { a.style.strokeDashoffset = (1 - ease(seg(s, 1.8 + i * 0.25, 3.0 + i * 0.25))).toFixed(4); });
		// 3.2 to 8 s: parcels travel each route once and pile up at its end; the German ones keep pace, then slow down and
		// space out, so at the still three of them are still on the way while Austria's and the Netherlands' piles are whole
		dots.forEach(function (d) {
			var de = d.arc === 0, start = 3.2 + d.i * (de ? 0.5 : 0.14), dur = de ? 2.6 : 1.4, r = seg(s, start, start + dur);
			var t = de ? heavyPos(r) : r, pts = paths[d.arc], end = pts[pts.length - 1];
			var q = r >= 1 ? [end[0] + ((d.i % 4) - 1.5) * 12, end[1] - 16 - Math.floor(d.i / 4) * 12] : along(pts, t);
			d.el.setAttribute('transform', 'translate(' + f1(q[0]) + ' ' + f1(q[1]) + ')');
			d.el.setAttribute('opacity', s >= start ? 1 : 0);
		});
		// 6.2 to 7.8 s: the pin's shaft goes into German ground, the root takes it down through the strata band
		if (pin) pin.style.strokeDashoffset = (1 - ease(seg(s, 6.2, 6.8))).toFixed(4);
		root.style.strokeDashoffset = (1 - ease(seg(s, 6.7, 7.7))).toFixed(4);
		if (node) node.setAttribute('opacity', seg(s, 7.6, 7.9).toFixed(2));
	};
}

/** Draw a slide's world whenever the engine writes data-view, moves a driver's --p, or shows the slide. */
function wire(slide, draw, all) {
	var run = function () { if (all || slide.hasAttribute('data-deck-active')) draw(); };
	// the engine moves --p on each driver every frame: watch those styles too, so the world plays with the press
	var mo = new MutationObserver(run);
	mo.observe(slide, { attributes: true, attributeFilter: ['data-view', 'data-deck-active'] });
	Array.prototype.forEach.call(slide.querySelectorAll('.w07-drive'), function (d) { mo.observe(d, { attributes: true, attributeFilter: ['style'] }); });
	draw(true);
}

function start() {
	var node = document.getElementById('w07-world-data');
	if (!node) return;
	var data = JSON.parse(node.textContent), params = new URLSearchParams(window.location.search);
	var all = params.get('export') === 'final' || params.has('preview');
	W07.data = data; W07.plans = data.plans;
	/** Mount a world plan on a slide with an <svg class="w07-world"> and play it with the slide; returns its draw. */
	W07.mount = function (slide, plan) { var draw = mount(slide, data, plan, data.strata); if (draw) wire(slide, draw, all); return draw; };
	data.weekday = data.index.DE.t.map(function (_, d) { return (new Date(Date.UTC(2026, 8, 1 + d)).getUTCDay() + 6) % 7; });
	Array.prototype.forEach.call(document.querySelectorAll('deck-stage > section.slide'), function (slide) {
		// the rail: when this slide becomes the shown one, its tile travels from the act shown before (the cover has no rail
		// but still marks act 1 as shown, so the first slide after it does not travel)
		if (slide.hasAttribute('data-act') && !all) {
			var was = slide.hasAttribute('data-deck-active');
			if (was) railOn(slide);
			new MutationObserver(function () { var is = slide.hasAttribute('data-deck-active'); if (is && !was) railOn(slide); was = is; }).observe(slide, { attributes: true, attributeFilter: ['data-deck-active'] });
		}
		if (slide.id === 'intro' && !all) handover(slide);
		var plan = data.plans[slide.id], draw = plan ? mount(slide, data, plan, data.strata) : cover(slide);
		if (draw) wire(slide, draw, all);
	});
	if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { window.dispatchEvent(new Event('w07-fonts')); });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
