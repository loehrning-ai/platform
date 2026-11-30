/**
 * Slide 6's laptop, drawn: a MacBook seen from the front, slightly from above. A 16:10 screen in a thin ink bezel with the
 * camera notch and a word-free menu bar, the hinge, the flat deck (its back edge as wide as the lid, its front a tenth wider)
 * with a front lip, the thumb scoop and faint keyboard and trackpad. Ink hairlines on paper; the classes live in w07-fx.css.
 * Returns the svg group and the boxes the slide places things by: L the lid, S the screen, mb the menu bar's height, base
 * the deck's front edge (x0, x1) and its foot (y1).
 */
const r = (n) => Math.round(n * 10) / 10;
/** A rounded rectangle with its own top and bottom radii. */
const rr = (x0, y0, x1, y1, t, b) => `M${r(x0 + t)} ${r(y0)}H${r(x1 - t)}Q${r(x1)} ${r(y0)} ${r(x1)} ${r(y0 + t)}V${r(y1 - b)}Q${r(x1)} ${r(y1)} ${r(x1 - b)} ${r(y1)}H${r(x0 + b)}Q${r(x0)} ${r(y1)} ${r(x0)} ${r(y1 - b)}V${r(y0 + t)}Q${r(x0)} ${r(y0)} ${r(x0 + t)} ${r(y0)}Z`;

export function macbook({ cx, top, sw }) {
  const sh = (sw * 10) / 16, b = Math.round(sw * 0.016), rim = 2.5;
  const L = { x0: cx - sw / 2 - b, x1: cx + sw / 2 + b, y0: top, y1: top + sh + 2 * b };
  const S = { x0: cx - sw / 2, x1: cx + sw / 2, y0: top + b, y1: top + b + sh };
  const rT = Math.round(sw * 0.028), rB = 7;
  const lid = rr(L.x0, L.y0, L.x1, L.y1, rT, rB);
  const bezel = rr(L.x0 + rim, L.y0 + rim, L.x1 - rim, L.y1 - rim, rT - rim, rB - 1);
  const scr = rr(S.x0, S.y0, S.x1, S.y1, 9, 3);
  // the camera notch hangs from the bezel into the menu bar
  const nw = Math.round(sw * 0.085), nh = Math.round(sh * 0.03), nr = 6, n0 = cx - nw / 2, n1 = cx + nw / 2;
  const notch = `M${r(n0 - 4)} ${r(S.y0 - 1)}Q${r(n0)} ${r(S.y0 - 1)} ${r(n0)} ${r(S.y0 + 3)}V${r(S.y0 + nh - nr)}Q${r(n0)} ${r(S.y0 + nh)} ${r(n0 + nr)} ${r(S.y0 + nh)}H${r(n1 - nr)}Q${r(n1)} ${r(S.y0 + nh)} ${r(n1)} ${r(S.y0 + nh - nr)}V${r(S.y0 + 3)}Q${r(n1)} ${r(S.y0 - 1)} ${r(n1 + 4)} ${r(S.y0 - 1)}Z`;
  // the hinge: a thin dark band under the lid, a little narrower
  const hi = { x0: L.x0 + sw * 0.05, x1: L.x1 - sw * 0.05, y0: L.y1, y1: L.y1 + 7 };
  // the deck: a flat slab seen slightly from above, a front lip, the thumb scoop, keyboard and trackpad as faint hints
  const bw = (L.x1 - L.x0) * 1.1, dd = Math.round(sw * 0.032), lip = Math.round(sw * 0.014);
  const D = { bx0: L.x0 - 6, bx1: L.x1 + 6, by: hi.y1 - 2, fx0: cx - bw / 2, fx1: cx + bw / 2, fy: hi.y1 - 2 + dd };
  const deck = `M${r(D.bx0 + 6)} ${r(D.by)}H${r(D.bx1 - 6)}Q${r(D.bx1)} ${r(D.by)} ${r(D.bx1 + 3)} ${r(D.by + 3)}L${r(D.fx1 - 2)} ${r(D.fy - 3)}Q${r(D.fx1 + 2)} ${r(D.fy)} ${r(D.fx1 - 6)} ${r(D.fy)}H${r(D.fx0 + 6)}Q${r(D.fx0 - 2)} ${r(D.fy)} ${r(D.fx0 + 2)} ${r(D.fy - 3)}L${r(D.bx0 - 3)} ${r(D.by + 3)}Q${r(D.bx0)} ${r(D.by)} ${r(D.bx0 + 6)} ${r(D.by)}Z`;
  const k = { y0: D.by + dd * 0.14, y1: D.by + dd * 0.42 }, kw0 = (L.x1 - L.x0) * 0.78, kw1 = kw0 * 1.035;
  const keys = `M${r(cx - kw0 / 2)} ${r(k.y0)}H${r(cx + kw0 / 2)}L${r(cx + kw1 / 2)} ${r(k.y1)}H${r(cx - kw1 / 2)}Z`;
  const t = { y0: D.by + dd * 0.5, y1: D.by + dd * 0.78 }, tw0 = sw * 0.3, tw1 = tw0 * 1.02;
  const pad = `M${r(cx - tw0 / 2)} ${r(t.y0)}H${r(cx + tw0 / 2)}L${r(cx + tw1 / 2)} ${r(t.y1)}H${r(cx - tw1 / 2)}Z`;
  const lipD = `M${r(D.fx0 + 6)} ${r(D.fy)}H${r(D.fx1 - 6)}Q${r(D.fx1 + 1)} ${r(D.fy)} ${r(D.fx1 + 1)} ${r(D.fy + 4)}Q${r(D.fx1 + 1)} ${r(D.fy + lip)} ${r(D.fx1 - 12)} ${r(D.fy + lip)}H${r(D.fx0 + 12)}Q${r(D.fx0 - 1)} ${r(D.fy + lip)} ${r(D.fx0 - 1)} ${r(D.fy + 4)}Q${r(D.fx0 - 1)} ${r(D.fy)} ${r(D.fx0 + 6)} ${r(D.fy)}Z`;
  const sw2 = sw * 0.06, sd = 3;
  const scoop = `M${r(cx - sw2)} ${r(D.fy)}C${r(cx - sw2 * 0.5)} ${r(D.fy)} ${r(cx - sw2 * 0.55)} ${r(D.fy - sd)} ${r(cx)} ${r(D.fy - sd)}S${r(cx + sw2 * 0.5)} ${r(D.fy)} ${r(cx + sw2)} ${r(D.fy)}Z`;
  // the menu bar: no words, a few grey dashes left of the notch, three marks right of it
  const mb = Math.round(sh * 0.036);
  const menu = [0, 1, 2, 3, 4].map((i) => `<rect class="mac-mb" x="${r(S.x0 + 22 + i * sw * 0.052)}" y="${r(S.y0 + mb / 2 - 2)}" width="${r(i === 0 ? sw * 0.03 : sw * 0.036)}" height="4" rx="2"/>`).join("")
    + [0, 1, 2].map((i) => `<rect class="mac-mb" x="${r(S.x1 - 22 - (i + 1) * sw * 0.034)}" y="${r(S.y0 + mb / 2 - 2)}" width="${r(sw * 0.022)}" height="4" rx="2"/>`).join("");
  const svg = `<g class="mac"><path class="mac-lid" d="${lid}"/><path class="mac-bezel" d="${bezel}"/><path class="mac-screen" d="${scr}"/><rect class="mac-menu" x="${r(S.x0)}" y="${r(S.y0)}" width="${r(sw)}" height="${mb}"/><path class="mac-menuline" d="M${r(S.x0)} ${r(S.y0 + mb)}H${r(S.x1)}"/>${menu}<path class="mac-notch" d="${notch}"/><circle class="mac-cam" cx="${r(cx)}" cy="${r(S.y0 + nh / 2)}" r="2.4"/><path class="mac-deck" d="${deck}"/><path class="mac-keys" d="${keys}"/><path class="mac-pad" d="${pad}"/><path class="mac-lip" d="${lipD}"/><path class="mac-scoop" d="${scoop}"/><rect class="mac-hinge" x="${r(hi.x0)}" y="${r(hi.y0)}" width="${r(hi.x1 - hi.x0)}" height="${r(hi.y1 - hi.y0)}" rx="3"/></g>`;
  return { svg, L, S, mb, base: { x0: D.fx0, x1: D.fx1, y1: D.fy + lip } };
}
