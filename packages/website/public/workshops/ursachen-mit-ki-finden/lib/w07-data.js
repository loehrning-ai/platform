/* Owner: act 2 (the data, slides 6 to 11). Workshop 07 overlay: the panels that fall into the block (slide 6), the stack
 * that folds into one line (slide 7), the nightly pulse down every road (slide 8). Each draws from the slide's data-view and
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

	/* slide 7: on press 3 the stack folds into a compact grey ladder: top box first, each frame shortens from its top while it
	   rises onto the box above, its name rides along, and the whole box greys out; it stays (the export shows then and now) */
	function shift(slide) {
		var boxes = Array.prototype.map.call(slide.querySelectorAll('[data-fold]'), function (el) {
			return { el: el, i: Number(el.getAttribute('data-fold')), dy: Number(el.getAttribute('data-dy')), s: Number(el.getAttribute('data-h1')) / Number(el.getAttribute('data-h0')), h: Number(el.getAttribute('data-h1')) - Number(el.getAttribute('data-h0')), f: el.querySelector('.w07-stk__f'), t: el.querySelector('b') };
		});
		if (!boxes.length) return null;
		var n = boxes.length, GREY = 0.56;
		return function () {
			var s = pressOf(slide);
			boxes.forEach(function (b) {
				var a = (n - 1 - b.i) * 0.04, t = s.k < 3 ? 0 : s.k > 3 ? 1 : seg(s.p, a, a + 0.42), e = ease(t);
				b.el.style.transform = e > 0 ? 'translateY(' + (b.dy * e).toFixed(1) + 'px)' : '';
				b.el.style.opacity = e > 0 ? (1 - (1 - GREY) * e).toFixed(3) : '';
				if (b.f) b.f.style.transform = e > 0 ? 'scaleY(' + (1 - (1 - b.s) * e).toFixed(4) + ')' : '';
				if (b.t) b.t.style.transform = e > 0 ? 'translateY(' + (b.h * e / 2).toFixed(1) + 'px)' : '';
			});
		};
	}

	/* slide 8: on its press one dot runs down every road at once, the night's load */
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
		[['silos', silos], ['shift', shift], ['sources', pulse]].forEach(function (x) {
			var slide = document.getElementById(x[0]), draw = slide && x[1](slide);
			if (draw) wire(slide, draw);
		});
	}
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
