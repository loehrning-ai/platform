import type { ReactNode } from "react";
import "./hero-dim.css";

/**
 * "Dim": the scene of Workshop 09 (operations: cost, safety and decommissioning). Story, in the
 * order the decommissioning runs: dots, the active people, flow into eight app blocks; one block
 * gets a single dot. Under it a cost bar rises in the accent, nearly as tall as the bar of the
 * busiest block; a dashed outline of that bar stays under it for good. Beside the DNS dot a small card
 * gets its tick (the re-add value is saved first).
 * The block's monitor ring lifts off, then the block pauses: its dot leaves and it hollows to an
 * outline, while its cost bar stays (a pause barely lowers the bill). Its thin line to the DNS dot
 * retracts, a ring around the DNS dot closes once (one TTL of waiting), and only then the block
 * lifts away and its bar drops to nothing, so only the dashed outlines of the block and of its bar
 * are left. A small arc draws over the block's outline: the way back.
 *
 * Meaning sits in shape (filled, hollow, dashed, a line or none), never in colour alone, and no
 * word or number is drawn. Pure SVG with class names, no id, no gradient, no filter, no script.
 * hero-dim.css holds the colours (scene tokens) and plays the story under
 * `prefers-reduced-motion: no-preference` only; the base styles are the finished still frame
 * (seven blocks with their dots, a dashed outline where the eighth stood with the arc over it and
 * a dashed outline of its cost bar, no line from there to the DNS dot, the tick on the saved card).
 * One viewBox (600 x 500); the top right (x above 520, y under 90) stays free for the pause control.
 */

const COL = { x0: 81, w: 46, step: 56 } as const;
const BLOCK = { y: 112, h: 52 } as const;
const BASE = 322;
const DNS = { cx: 300, cy: 410, r: 7 } as const;
/** The block that gets almost no one: the one that is stopped. */
const GONE = 5;

/**
 * Per column: dots (active people, at most nine, on a log scale), cost bar height (in proportion to the monthly
 * bill), and whether it has a DNS name and a monitor. The columns follow the kit's apps in alphabetical order, so
 * the dots and bars keep the kit's order of magnitude (the fourth app has one active person and no bill to speak of).
 */
const APPS: readonly { readonly dots: number; readonly bar: number; readonly dns: boolean }[] = [
  { dots: 3, bar: 100, dns: false },
  { dots: 9, bar: 116, dns: true },
  { dots: 7, bar: 17, dns: false },
  { dots: 1, bar: 4, dns: true },
  { dots: 2, bar: 88, dns: true },
  { dots: 1, bar: 92, dns: true },
  { dots: 1, bar: 5, dns: false },
  { dots: 3, bar: 4, dns: true },
];

const colX = (index: number): number => COL.x0 + index * COL.step;
const colCx = (index: number): number => colX(index) + COL.w / 2;

/** Dot centres inside a block, filled from the bottom row up, left to right. */
function dotSpots(index: number, count: number): readonly (readonly [number, number])[] {
  const cx = colCx(index);
  const spots: [number, number][] = [];
  for (let row = 2; row >= 0; row -= 1) {
    for (let col = -1; col <= 1; col += 1) spots.push([cx + col * 13, BLOCK.y + 13 + row * 13]);
  }
  return spots.slice(0, count);
}

/** The thin line from the DNS dot up to the foot of a column. */
const dnsPath = (index: number): string => {
  const cx = colCx(index);
  return `M${DNS.cx} ${DNS.cy - DNS.r}C${DNS.cx} ${DNS.cy - 42} ${cx} 366 ${cx} 330`;
};

export function DimScene(): ReactNode {
  const gx = colX(GONE);
  const gcx = colCx(GONE);
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-hero-motion="dim"
      viewBox="0 0 600 500"
      preserveAspectRatio="xMidYMid meet"
      className="hd9-root block size-full"
    >
      {/* Cost: one bar under each block on a shared axis; the stopped block's bar is the accent, with a dashed outline that stays when the bar drops. */}
      <path d={`M70 ${BASE + 2}H530`} className="hd9-axis" />
      {APPS.map((app, index) =>
        index === GONE ? null : (
          <rect key={`bar-${index}`} x={colCx(index) - 11} y={BASE - app.bar} width="22" height={app.bar} className="hd9-bar" />
        ),
      )}
      <rect x={gcx - 11} y={BASE - APPS[GONE]!.bar} width="22" height={APPS[GONE]!.bar} className="hd9-ghost-bar" />
      <rect x={gcx - 11} y={BASE - APPS[GONE]!.bar} width="22" height={APPS[GONE]!.bar} className="hd9-cost" />

      {/* DNS: thin lines from one dot to the columns with a name; the stopped block's line retracts. */}
      {APPS.map((app, index) =>
        app.dns && index !== GONE ? <path key={`dns-${index}`} d={dnsPath(index)} className="hd9-link" /> : null,
      )}
      <path d={dnsPath(GONE)} pathLength="1" className="hd9-cut" />
      <circle cx={DNS.cx} cy={DNS.cy} r={DNS.r} className="hd9-dns" />
      <circle cx={DNS.cx} cy={DNS.cy} r="16" pathLength="1" className="hd9-wait" />
      <rect x="238" y="393" width="28" height="34" className="hd9-card" />
      <path d="M244.5 410.5l5 5 9-10" pathLength="1" className="hd9-saved" />

      {/* Monitors: a ring on a short stem over each block with a name. */}
      {APPS.map((app, index) =>
        app.dns && index !== GONE ? (
          <g key={`probe-${index}`} className="hd9-probe">
            <circle cx={colCx(index)} cy="96" r="6" />
            <path d={`M${colCx(index)} 102V${BLOCK.y}`} />
          </g>
        ) : null,
      )}
      <g className="hd9-ring">
        <circle cx={gcx} cy="96" r="6" />
        <path d={`M${gcx} 102V${BLOCK.y}`} />
      </g>

      {/* The eight blocks; where the eighth stood a dashed outline stays. */}
      {APPS.map((_, index) =>
        index === GONE ? null : (
          <rect key={`block-${index}`} x={colX(index)} y={BLOCK.y} width={COL.w} height={BLOCK.h} className="hd9-block" />
        ),
      )}
      <rect x={gx} y={BLOCK.y} width={COL.w} height={BLOCK.h} className="hd9-ghost" />
      <g className="hd9-gone">
        <rect x={gx} y={BLOCK.y} width={COL.w} height={BLOCK.h} className="hd9-core" />
        <rect x={gx} y={BLOCK.y} width={COL.w} height={BLOCK.h} className="hd9-shell" />
      </g>

      {/* The people: one group of dots per block, each flows in from above. */}
      {APPS.map((app, index) => (
        <g key={`dots-${index}`} className={`hd9-dots hd9-dots-${index + 1}`}>
          {dotSpots(index, app.dots).map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" />
          ))}
        </g>
      ))}

      {/* The way back: an arc from where the block went down into its outline. */}
      <path d={`M${gcx + 30} 70C${gcx + 54} 80 ${gcx + 46} 106 ${gcx + 12} 106M${gcx + 19} 99l-7 7 8 6`} pathLength="1" className="hd9-back" />
    </svg>
  );
}
