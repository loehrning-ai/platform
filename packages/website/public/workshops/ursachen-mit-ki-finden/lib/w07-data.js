/* Owner: act 2 (the data, slides 6 to 11). Workshop 07 overlay: the panels that fall into the block (slide 6), the wall of
 * model tiles (slide 7, and its last state at the start of slide 8), the nightly pulse down every road (slide 9). Each draws from the slide's data-view and
 * its press driver's --p, as the world does; a later press, the export, the preview and reduced motion show the final state. */
(function () {
	'use strict';
	if (typeof document === 'undefined') return;
	function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
	function seg(t, a, b) { return clamp((t - a) / ((b - a) || 1)); }
	function ease(t) { return window.W07 && window.W07.ease ? window.W07.ease(t) : t; }
	function points(s) { return s.split(' ').map(function (p) { return p.split(',').map(Number); }); }
	/** The point at share t of a polyline's length. */
	function along(list, t) {
		var len = [], total = 0, i;
		for (i = 1; i < list.length; i++) { total += Math.hypot(list[i][0] - list[i - 1][0], list[i][1] - list[i - 1][1]); len.push(total); }
		var at = clamp(t) * total, from = 0;
		for (i = 1; i < list.length; i++) {
			if (at <= len[i - 1] || i === list.length - 1) {
				var u = clamp((at - from) / ((len[i - 1] - from) || 1)), a = list[i - 1], b = list[i];
				return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
			}
			from = len[i - 1];
		}
		return list[list.length - 1];
	}
	/** The shown press and its driver's progress (no data-view yet: the final state). */
	function pressOf(slide) {
		var v = slide.getAttribute('data-view'), k = v === null ? 99 : Number(v), d = slide.querySelector('.w07-drive[data-step="' + k + '"]');
		return { k: k, p: d ? Number(d.style.getPropertyValue('--p') || 1) : 1 };
	}

	/* slide 6: on press 2 each panel's frame flies onto the front face of its stratum, one after another */
	function silos(slide) {
		var svg = slide.querySelector('svg.w07-fall');
		if (!svg) return null;
		var f = svg.getAttribute('data-fall').split(',').map(Number), step = f[1], len = f[2];
		var frames = Array.prototype.map.call(svg.querySelectorAll('path[data-k]'), function (el) {
			return { el: el, k: Number(el.getAttribute('data-k')), a: points(el.getAttribute('data-from')), b: points(el.getAttribute('data-to')) };
		});
		return function () {
			var s = pressOf(slide);
			frames.forEach(function (fr) {
				var t = s.k === 2 ? seg(s.p, fr.k * step, fr.k * step + len) : s.k < 2 ? 0 : 1;
				if (t <= 0 || t >= 1) { fr.el.setAttribute('d', 'M0 0'); return; }
				var e = ease(t), q = fr.a.map(function (p, i) { return [p[0] + (fr.b[i][0] - p[0]) * e, p[1] + (fr.b[i][1] - p[1]) * e]; });
				fr.el.setAttribute('d', 'M' + q.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'Z');
				fr.el.style.opacity = (1 - seg(t, 0.85, 1)).toFixed(3);
			});
		};
	}

	/* slides 7 and 8: the wall of model tiles, one per series of the kit, drawn here from the page's compact wall data
	   (W07.data.wall: the layout, then per tile 49 days and 49 usual values as shares of the tile's height, one base-36 digit
	   each, 0 to wall.steps). past (7) builds it on press 2 out of the pipes' chips, sweeps it on 3, steps all but the alarm
	   tile back on 5; now (8) opens on past's last state and sends every tile back down its pipe on press 0. */
	var WALL;
	/** The wall's part of the page's world data (read here, so the order of the scripts does not matter). */
	function wallData() {
		if (WALL === undefined) { var node = document.getElementById('w07-world-data'); WALL = node ? JSON.parse(node.textContent).wall || null : null; }
		return WALL;
	}
	function easeOut(t) { return 1 - Math.pow(1 - clamp(t), 3); }
	function easeIO(t) { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2; }
	function wallTiles(W) {
		var G = W.G, out = [], row = 0, first = 0, NS = 'http://www.w3.org/2000/svg';
		W.groups.forEach(function (g, gi) {
			var y0 = G.y0 + row * G.py + gi * G.gg, rows = Math.ceil(g.n / G.cols);
			for (var j = 0; j < g.n; j++) {
				var r = Math.floor(j / G.cols), c = j % G.cols, x = G.tx0 + c * G.px;
				out.push({ i: first + j, x: x, y: y0 + r * G.py, dx: G.headX + 16 - x, a: Math.min(0.62, gi * 0.07 + (c / 29) * 0.42 + r * 0.03), b: 0.02 + gi * 0.02 + (c / 29) * 0.08 + r * 0.012, hero: first + j === W.hero });
			}
			row += rows; first += g.n;
		});
		var n = W.n, h = G.th, w = G.tw, pad = 1.5, X = function (i) { return (i * w / (n - 1)).toFixed(1); };
		var S = function (ch) { return parseInt(ch, 36) / W.steps; };
		var Y = function (s) { return (h - pad - Math.max(0, s) * (h - 2 * pad)).toFixed(1); };
		var quiet = {};
		(W.quiet || []).forEach(function (i) { quiet[i] = 1; });
		out.forEach(function (t) {
			// the band's floor is pct of the usual value, in the tile's own domain (z = lo / (hi - lo), wallData)
			var q = W.q.substr(t.i * 2 * n, 2 * n), z = (W.z && W.z[t.i]) || 0, line = [], top = [], bot = [];
			t.quiet = !!quiet[t.i];
			for (var d = 0; d < n; d++) {
				line.push(X(d) + ' ' + Y(S(q[d])));
				if (q[n + d] !== '_') { top.push(X(d) + ' ' + Y(S(q[n + d]))); bot.unshift(X(d) + ' ' + Y(W.pct * S(q[n + d]) - (1 - W.pct) * z)); }
			}
			t.line = 'M' + line.join('L'); t.band = top.length ? 'M' + top.join('L') + 'L' + bot.join('L') + 'Z' : '';
		});
		out.NS = NS;
		return out;
	}
	/** Draw the tiles into the wall's svg once; returns them with their elements. */
	function drawWall(svg, W) {
		var tiles = wallTiles(W), G = W.G, html = '';
		tiles.forEach(function (t) {
			html += '<g class="w07-tl' + (t.hero ? ' w07-tl--hero' : '') + (t.quiet ? ' w07-tl--quiet' : '') + '"><rect class="w07-tl__f" width="' + G.tw + '" height="' + G.th + '"/><path class="w07-tl__b" d="' + t.band + '"/><path class="w07-tl__l" pathLength="1" d="' + t.line + '"/>'
				+ (t.hero ? '<g class="w07-tl__on"><rect x="-2" y="-2" width="' + (G.tw + 4) + '" height="' + (G.th + 4) + '"/><path class="w07-tl__b" d="' + t.band + '"/><path class="w07-tl__l" d="' + t.line + '"/></g>' : '') + '</g>';
		});
		svg.innerHTML = html;
		var gs = svg.querySelectorAll('g.w07-tl');
		tiles.forEach(function (t, j) { t.el = gs[j]; t.ln = gs[j].querySelector('.w07-tl__l'); t.on = gs[j].querySelector('.w07-tl__on'); });
		return tiles;
	}
	function place(t, G, x, s, o) {
		var cx = x + G.tw / 2, cy = t.y + G.th / 2;
		t.el.setAttribute('transform', s === 1 ? 'translate(' + x.toFixed(1) + ' ' + t.y + ')' : 'translate(' + cx.toFixed(1) + ' ' + cy + ') scale(' + s.toFixed(3) + ') translate(' + (-G.tw / 2) + ' ' + (-G.th / 2) + ')');
		t.el.style.opacity = o >= 1 ? '' : o.toFixed(3);
	}
	function past(slide) {
		var svg = slide.querySelector('[data-wall="past"] svg'), W = wallData();
		if (!svg || !W) return null;
		var tiles = drawWall(svg, W), G = W.G, last = '';
		var sweep = slide.querySelector('[data-sweep]'), bell = slide.querySelector('[data-bell]'), card = slide.querySelector('[data-card]');
		var cx = tiles.map(function (t) { return t.x + G.tw / 2; }), SX0 = Math.min.apply(null, cx) - 50, SX1 = Math.max.apply(null, cx) + 50;
		var F = card.getAttribute('data-from').split(',').map(Number), TO = card.getAttribute('data-to').split(',').map(Number), PL = card.getAttribute('data-plot').split(',').map(Number), K = Number(card.getAttribute('data-k'));
		var sv = card.querySelector('svg'), in1 = [PL[0] - TO[0], PL[1] - TO[1], TO[0] + TO[2] - (PL[0] + PL[2]), TO[1] + TO[3] - (PL[1] + PL[3])];
		return function () {
			var s = pressOf(slide), k = s.k, p = s.p, key = k + ':' + ([2, 3, 5, 6].indexOf(k) >= 0 ? p.toFixed(3) : '');
			if (key === last) return;
			last = key;
			var CR = k < K ? null : (function () { var g = k > K ? 1 : easeIO(seg(p, 0, 0.6)); return F.map(function (v, i) { return v + (TO[i] - v) * g; }); })();
			var dim = k < 5 ? 1 : k > 5 ? 0.36 : 1 - 0.64 * easeOut(seg(p, 0.15, 0.55)), on = k < 5 ? 0 : k > 5 ? 1 : seg(p, 0.1, 0.4);
			// press 3, the nightly run: a bar crosses the wall once; each tile it has just passed redraws its frame (the refit)
			var sx = SX0 + (SX1 - SX0) * seg(p, 0.04, 0.94), sweepOn = k === 3 && p < 1;
			tiles.forEach(function (t) {
				var u = k < 2 ? 0 : k > 2 ? 1 : seg(p, t.a, t.a + 0.3), e = easeOut(u), l = k < 2 ? 0 : k > 2 ? 1 : seg(p, t.a + 0.14, t.a + 0.38);
				var c = t.x + G.tw / 2;
				// from press 6 on the card stands over the wall: the alarm tile is the card, the tiles it covers are not drawn
				if (k >= K && (t.hero || (t.x >= CR[0] && t.y >= CR[1] && t.x + G.tw <= CR[0] + CR[2] && t.y + G.th <= CR[1] + CR[3]))) { t.el.style.display = 'none'; return; }
				t.el.style.display = u > 0 ? '' : 'none';
				if (u <= 0) return;
				place(t, G, t.x + (1 - e) * t.dx, 0.4 + 0.6 * e, Math.min(1, u * 3) * (t.hero ? 1 : dim));
				t.ln.style.strokeDashoffset = (1 - l).toFixed(3);
				t.el.classList.toggle('is-fit', sweepOn && c < sx && c > sx - 90);
				if (t.on) t.on.style.opacity = on.toFixed(3);
			});
			sweep.style.opacity = sweepOn ? (seg(p, 0, 0.06) * (1 - seg(p, 0.94, 1))).toFixed(3) : '0';
			sweep.style.transform = 'translateX(' + sx.toFixed(1) + 'px)';
			// press 5, the alarm: the dashboard's bell swings
			var b = k === 5 ? seg(p, 0.12, 0.9) : 1;
			bell.style.transform = k === 5 && b < 1 ? 'rotate(' + (18 * Math.sin(b * Math.PI * 6) * (1 - b)).toFixed(2) + 'deg)' : '';
			// press 6: the alarm tile lifts off the wall as a card and grows in place, turns over, its drawing settles into the plot
			if (k < K) { card.style.opacity = '0'; return; }
			var g = k > K ? 1 : easeIO(seg(p, 0, 0.6)), f = k > K ? 1 : seg(p, 0.6, 0.8), back = f >= 0.5;
			var R = F.map(function (v, i) { return v + (TO[i] - v) * g; }), I = in1.map(function (v) { return back ? v : v * g * 0.5; });
			card.style.opacity = '1';
			card.style.left = R[0].toFixed(1) + 'px'; card.style.top = R[1].toFixed(1) + 'px'; card.style.width = R[2].toFixed(1) + 'px'; card.style.height = R[3].toFixed(1) + 'px';
			card.style.transform = f > 0 && f < 1 ? 'scaleX(' + Math.abs(Math.cos(f * Math.PI)).toFixed(3) + ')' : '';
			card.classList.toggle('is-back', back);
			card.style.boxShadow = (back ? 'inset 0 0 0 1.5px var(--w07-ink), ' : '') + (10 * g).toFixed(1) + 'px ' + (10 * g).toFixed(1) + 'px 0 rgba(20,50,60,.16)';
			sv.style.left = I[0].toFixed(1) + 'px'; sv.style.top = I[1].toFixed(1) + 'px';
			sv.style.width = 'calc(100% - ' + (I[0] + I[2]).toFixed(1) + 'px)'; sv.style.height = 'calc(100% - ' + (I[1] + I[3]).toFixed(1) + 'px)';
			sv.style.opacity = k > K || p > 0.9 ? '0' : '1';
		};
	}
	function nowGhost(slide) {
		var svg = slide.querySelector('[data-wall="now"] svg'), W = wallData();
		if (!svg || !W) return null;
		var tiles = drawWall(svg, W), G = W.G, last = '';
		// past's last state: the tiles under the card are not drawn (the card stands over them as it did on past)
		var cd = slide.querySelector('.w07-pcard--final'), CR = cd ? ['left', 'top', 'width', 'height'].map(function (k) { return parseFloat(cd.style[k]); }) : null;
		var under = function (t) { return CR && t.x >= CR[0] && t.y >= CR[1] && t.x + G.tw <= CR[0] + CR[2] && t.y + G.th <= CR[1] + CR[3]; };
		tiles.forEach(function (t) { t.ln.style.strokeDashoffset = '0'; if (t.on) t.on.style.opacity = '1'; t.under = under(t); });
		return function () {
			var s = pressOf(slide), k = s.k, p = s.p, key = k + ':' + (k === 0 ? p.toFixed(3) : '');
			if (key === last) return;
			last = key;
			svg.style.display = k === 0 ? '' : 'none';
			if (k !== 0) return;
			// every tile slides back into its row's chip (the reverse of past's press 2), the alarm tile's place stays empty
			tiles.forEach(function (t) {
				if (t.hero || t.under) { t.el.style.display = 'none'; return; }
				var u = seg(p, t.b, t.b + 0.14), e = easeOut(u);
				t.el.style.display = u >= 1 ? 'none' : '';
				if (u < 1) place(t, G, t.x + e * t.dx, 1 - 0.6 * e, 0.36 * (1 - seg(u, 0.35, 1)));
			});
		};
	}

	/* slide 9: on its press one dot runs down every road at once, the night's load */
	function pulse(slide) {
		var svg = slide.querySelector('svg.w07-pulse');
		if (!svg) return null;
		var k0 = Number(svg.getAttribute('data-press'));
		var dots = Array.prototype.map.call(svg.querySelectorAll('circle[data-road]'), function (el) { return { el: el, road: points(el.getAttribute('data-road')) }; });
		return function () {
			var s = pressOf(slide), t = s.k === k0 ? seg(s.p, 0.05, 0.7) : 0;
			dots.forEach(function (d) {
				if (t <= 0 || t >= 1) { d.el.setAttribute('opacity', 0); return; }
				var q = along(d.road, ease(t));
				d.el.setAttribute('cx', q[0].toFixed(1)); d.el.setAttribute('cy', q[1].toFixed(1)); d.el.setAttribute('opacity', 1);
			});
		};
	}

	function wire(slide, draw) {
		var all = /[?&](export=final|preview)\b/.test(window.location.search);
		var run = function () { if (all || slide.hasAttribute('data-deck-active')) draw(); };
		var mo = new MutationObserver(run);
		mo.observe(slide, { attributes: true, attributeFilter: ['data-view', 'data-deck-active'] });
		Array.prototype.forEach.call(slide.querySelectorAll('.w07-drive'), function (d) { mo.observe(d, { attributes: true, attributeFilter: ['style'] }); });
		draw();
	}
	function start() {
		[['silos', silos], ['past', past], ['now', nowGhost], ['sources', pulse]].forEach(function (x) {
			var slide = document.getElementById(x[0]), draw = slide && x[1](slide);
			if (draw) wire(slide, draw);
		});
	}
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
