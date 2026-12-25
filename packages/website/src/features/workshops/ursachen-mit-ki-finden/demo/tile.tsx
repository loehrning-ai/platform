import { TileSvg, type TileProps } from "../../demos/components/hub/tile-kit";

/*
 * W07 "Schichten und Bohrung", hub miniature: a section through the shop's data. The line of
 * orders runs along the top and falls; four layers lie under it. A borehole drills down from the
 * fall through the layers and stops in the courier layer, where a root in the accent colour
 * spreads and the counter shows the drop. The start frame already shows the line and the layers.
 * Motion: tile-motion.ts. End frame: the line has fallen, the hole is drilled, the root stands.
 */
const BANDS = [128, 164, 200, 236] as const;
const H = 28;
const bands = BANDS.map((y) => `M32 ${y}h336v${H}h-336z`).join("");
const ticks = BANDS.map((y, i) => `M44 ${y + 8 + (i % 2) * 6}h${70 + i * 30}M44 ${y + 18 - (i % 2) * 4}h${40 + i * 20}`).join("");
const RIDGE = "M32 62L62 56L92 64L122 58L152 62L182 56L212 60L226 62L238 98L262 102L292 100L322 104L368 101";
const BEFORE = "M32 62L62 56L92 64L122 58L152 62L182 56L212 60L238 62L262 58L292 61L322 57L368 60";

export default function Tile({ reducedMotion }: TileProps) {
  return (
    <TileSvg reducedMotion={reducedMotion}>
      <path className="dt-fill-ground dt-stroke-ink" d={bands} strokeWidth="2" />
      <path className="dt-stroke-ghost" d={ticks} strokeWidth="2" fill="none" />
      <path data-t="before" className="dt-stroke-ghost" d={BEFORE} strokeWidth="3" fill="none" strokeDasharray="6 5" />
      <path data-t="ridge" className="dt-stroke-ink" d={RIDGE} strokeWidth="4" fill="none" strokeLinejoin="round" pathLength="1" strokeDasharray="1" />
      <path data-t="hole" className="dt-stroke-ink" d="M232 70V236" strokeWidth="4" fill="none" pathLength="1" strokeDasharray="1" />
      <path data-t="root" className="dt-stroke-mark" d="M232 236C232 252 214 262 196 268M232 236C232 254 246 264 268 270M232 244V276" strokeWidth="4" fill="none" strokeLinecap="round" pathLength="1" strokeDasharray="1" />
      <text data-t="n" className="dt-fig dt-fill-mark" x="364" y="36" fontSize="26" textAnchor="end">
        {"−55 %"}
      </text>
    </TileSvg>
  );
}
