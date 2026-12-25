import type { StratumId } from "@/features/workshops/ursachen-mit-ki-finden/case/model";

/**
 * The glyphs of the eight layers (and the funnel mark), drawn on a 24 unit grid as hairline icons: no vendor
 * logos. The same shapes sit in the stage, in the picks and in the digest. Each glyph is a list of path
 * strings; the caller sets the stroke.
 */
export type GlyphId = "megaphone" | "lens" | "chart" | "receipt" | "shelf" | "card" | "parcel" | "bubble" | "pencil" | "funnel";

export const GLYPHS: Readonly<Record<GlyphId, readonly string[]>> = {
  megaphone: ["M3.5 10v4h3.5l7.5 4V6L7 10Z", "M17.5 9.5c1 1.3 1 3.7 0 5", "M7.5 14l1 4.5h2.2L10 15.5"],
  lens: ["M10.5 4.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z", "M15 15l5 5"],
  chart: ["M3.5 4v16.5h17", "M6.5 15.5l4-4.5 3.5 3L19.5 7"],
  receipt: ["M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4Z", "M9 8h6", "M9 11.5h6", "M9 15h3"],
  shelf: ["M4 4.5h16v15H4Z", "M4 10h16", "M4 15h16", "M8 10V6.5", "M13 10V7.5", "M7 15v-3", "M15.5 15v-3.5"],
  card: ["M3 6h18v12H3Z", "M3 10h18", "M6 14.5h4"],
  parcel: ["M3.5 8l8.5-4 8.5 4v9L12 21l-8.5-4Z", "M3.5 8l8.5 4 8.5-4", "M12 12v9", "M7.8 6l8.5 4"],
  bubble: ["M4 5h16v11h-8.5L7 20v-4H4Z", "M8 9h8", "M8 12h5"],
  pencil: ["M4.5 19.5l1-4L16 5l3 3L8.5 18.5Z", "M14 7l3 3", "M4 22h16"],
  funnel: ["M3.5 5h17l-6.5 7.5V19l-4 2v-8.5Z"],
};

/** The glyph or glyphs a layer is drawn with: the ads layer holds two (social and search). */
export const STRATUM_GLYPHS: Readonly<Record<StratumId, readonly GlyphId[]>> = {
  ads: ["megaphone", "lens"],
  web: ["chart"],
  shop: ["receipt"],
  stock: ["shelf"],
  pay: ["card"],
  courier: ["parcel"],
  support: ["bubble"],
  log: ["pencil"],
};

/** A glyph inside an SVG at (x, y) of a given size (24 grid units scaled). */
export function GlyphMark({ id, x, y, size = 24 }: { readonly id: GlyphId; readonly x: number; readonly y: number; readonly size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 24})`} fill="none" stroke="currentColor" strokeWidth={1.5 * (24 / size) > 2.4 ? 2.4 : 1.5} strokeLinecap="round" strokeLinejoin="round" data-glyph={id}>
      {GLYPHS[id].map((path) => (
        <path key={path} d={path} />
      ))}
    </g>
  );
}

/** A glyph as its own small SVG for buttons and lists. */
export function GlyphIcon({ id, size = 22, className }: { readonly id: GlyphId; readonly size?: number; readonly className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" data-glyph={id}>
      {GLYPHS[id].map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}
