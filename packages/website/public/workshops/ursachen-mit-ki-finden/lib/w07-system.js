/* Owner: act 4 (the system, slides 20 to 24). Workshop 07 overlay.
 * Slide 24 ends on the cover's globe: its placeholder [data-w07-globe] gets a copy of the cover's globe (the globe in place,
 * the route ends set), without the parcels, the cover's own strata band and its root (slide 24 draws its own root down into
 * the courier stratum of its ground). The routes draw again with the rise (w07-system.css drives their dash by --p). Ids are
 * dropped so nothing is defined twice. */
(function () {
	'use strict';
	function each(root, sel, fn) { Array.prototype.forEach.call(root.querySelectorAll(sel), fn); }
	function globe() {
		var src = document.querySelector('.w07-cover svg.w07-globe');
		if (!src) return;
		each(document, '[data-w07-globe]', function (host) {
			if (host.firstChild) return;
			var g = src.cloneNode(true);
			each(g, '.w07-dot, .w07-cv-band, defs, .w07-root-line, .w07-root-node', function (n) { n.parentNode.removeChild(n); });
			each(g, '[id]', function (n) { n.removeAttribute('id'); });
			var turn = g.querySelector('.w07-globe-g');
			if (turn) turn.removeAttribute('transform');
			each(g, '.w07-arc', function (n) { n.style.removeProperty('stroke-dashoffset'); });
			each(g, '.w07-pin', function (n) { n.style.strokeDashoffset = '0'; });
			host.appendChild(g);
		});
	}
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', globe);
	else globe();
})();
