import { TileSvg, type TileProps } from "../hub/tile-kit";

/*
 * W09 "Was übrig bleibt", hub miniature: a bill and a loose end. Eight bars stand on a base line; the first one grows
 * tall in the accent colour, although its app has almost no users (two small dots under it, many under the others).
 * On the right a DNS line runs from a name box to a target box; the line stays while the target box empties and turns
 * into a hollow dashed outline: what is left behind. Motion: tile-motion.ts. End frame: the tall bar, the dangling line.
 */
const HEIGHTS = [150, 46, 38, 30, 26, 22, 18, 14];
const BARS = HEIGHTS.slice(1)
  .map((height, index) => `M${66 + index * 22} ${200 - height}h14v${height}h-14z`)
  .join("");

export default function Tile({ reducedMotion }: TileProps) {
  return (
    <TileSvg reducedMotion={reducedMotion}>
      <path data-t="base" className="dt-stroke-ink" d="M28 200H228" strokeWidth="3" fill="none" pathLength="1" strokeDasharray="1" />
      <path data-t="bars" className="dt-fill-ink" d={BARS} />
      <rect data-t="top" className="dt-fill-mark" x="36" y={200 - (HEIGHTS[0] ?? 0)} width="20" height={HEIGHTS[0]} />
      <g data-t="people">
        <circle className="dt-fill-mark" cx="41" cy="222" r="4" />
        <circle className="dt-fill-mark" cx="51" cy="222" r="4" />
        {Array.from({ length: 7 }, (_, index) => (
          <circle key={index} className="dt-fill-ghost" cx={73 + index * 22} cy="222" r="4" />
        ))}
      </g>
      <rect data-t="name" className="dt-stroke-ink dt-fill-ground" x="262" y="60" width="104" height="40" rx="6" strokeWidth="3" />
      <path data-t="link" className="dt-stroke-ink" d="M314 100V180" strokeWidth="3" fill="none" pathLength="1" strokeDasharray="1" />
      <rect data-t="target" className="dt-fill-ink" x="262" y="180" width="104" height="40" rx="6" />
      <rect data-t="hollow" className="dt-stroke-mark dt-fill-ground" x="262" y="180" width="104" height="40" rx="6" strokeWidth="3" strokeDasharray="8 6" />
    </TileSvg>
  );
}
