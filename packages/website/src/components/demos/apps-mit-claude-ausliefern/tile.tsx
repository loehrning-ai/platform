import { TileSvg, type TileProps } from "../hub/tile-kit";

/*
 * W08 "Das stille Grün", hub miniature: a gate. Ten solid check squares stand in a row at the top, all green. A release
 * square runs along a line toward a gate bar and stops in front of it. Under the line a row of heartbeat dots beats on
 * and then breaks off: a stretch of hollow dashed dots stays where the beats should be, and the hour 10:30 appears
 * in the accent colour. The start frame already shows the checks and the line.
 * Motion: tile-motion.ts. End frame: the checks stand, the release is at the gate, the beats have a gap.
 */
const CHECKS = Array.from({ length: 10 }, (_, index) => `M${24 + index * 36} 36h26v26h-26z`).join("");
const BEATS_A = Array.from({ length: 11 }, (_, index) => ({ x: 34 + index * 15, key: `a${index}` }));
const BEATS_GAP = Array.from({ length: 6 }, (_, index) => ({ x: 34 + (11 + index) * 15, key: `g${index}` }));
const BEATS_B = Array.from({ length: 6 }, (_, index) => ({ x: 34 + (17 + index) * 15, key: `b${index}` }));

export default function Tile({ reducedMotion }: TileProps) {
  return (
    <TileSvg reducedMotion={reducedMotion}>
      <path data-t="checks" className="dt-fill-ink" d={CHECKS} />
      <path data-t="line" className="dt-stroke-ink" d="M24 130H376" strokeWidth="4" fill="none" pathLength="1" strokeDasharray="1" />
      <path data-t="gate" className="dt-stroke-ink" d="M286 104V156" strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect data-t="release" className="dt-fill-mark" x="236" y="116" width="28" height="28" />
      <g data-t="beats">
        {BEATS_A.map((dot) => (
          <circle key={dot.key} className="dt-fill-ink" cx={dot.x} cy="222" r="5" />
        ))}
      </g>
      <g data-t="gap">
        {BEATS_GAP.map((dot) => (
          <circle key={dot.key} className="dt-stroke-mark dt-fill-ground" cx={dot.x} cy="222" r="5" strokeWidth="2.5" strokeDasharray="3 3" />
        ))}
      </g>
      <g data-t="after">
        {BEATS_B.map((dot) => (
          <circle key={dot.key} className="dt-fill-ghost" cx={dot.x} cy="222" r="5" />
        ))}
      </g>
      <text data-t="n" className="dt-fig dt-fill-mark" x="376" y="274" fontSize="26" textAnchor="end">
        10:30
      </text>
    </TileSvg>
  );
}
