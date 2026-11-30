/* Owner: act 4 (the system, slides 20 to 24). Workshop 07 overlay.
 * Slide 24 pulls back into the cover: its placeholder [data-w07-globe] gets a copy of the cover's globe in its final state (the
 * globe in place, the three routes drawn, the root down into the ground, its node set), without the parcels and without the
 * cover's own strata band (the world draws the band itself in the band view). Ids are dropped so nothing is defined twice. */
(function () {
	'use strict';
	function each(root, sel, fn) { Array.prototype.forEach.call(root.querySelectorAll(sel), fn); }
	function globe() {
		var src = document.querySelector('.w07-cover svg.w07-globe');
		if (!src) return;
		each(document, '[data-w07-globe]', function (host) {
			if (host.firstChild) return;
			var g = src.cloneNode(true);
			each(g, '.w07-dot, .w07-cv-band, defs', function (n) { n.parentNode.removeChild(n); });
			each(g, '[id]', function (n) { n.removeAttribute('id'); });
			var turn = g.querySelector('.w07-globe-g');
			if (turn) turn.removeAttribute('transform');
			each(g, '.w07-arc, .w07-root-line, .w07-pin', function (n) { n.style.strokeDashoffset = '0'; });
			each(g, '.w07-root-node', function (n) { n.setAttribute('opacity', '1'); });
			host.appendChild(g);
		});
	}
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', globe);
	else globe();
})();
