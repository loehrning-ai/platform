import type { ReactNode } from "react";
import "./hero-gate.css";

/**
 * "The gate": the scene of Workshop 08 (apps with Claude, shipped and operated). Story: four
 * service tiles on the right each tick "up" in turn. A small square, the release, leaves a block
 * of code on the left and waits in front of a gate; a second, hollow square queues behind it. A ring
 * on the post closes (the one blocking check) and only then the bar lifts. Both squares cross; the
 * release lands on the third tile, the container service, and the hollow one slides in under it.
 * Underneath, a row of eight heartbeat slots on a time axis fills from left to right until one slot
 * stays out: a bracket spans the silence and a dashed frame marks the slot. One missing row is the alarm.
 *
 * The heartbeat dots are always drawn; a cover in the ground colour hides them and shrinks away in
 * eight steps, so one element carries the whole row (docs/experience-system.md caps a scene at 16
 * animated elements). The slot rings, the axis and the dashed marker sit above the cover.
 *
 * Meaning sits in shape (solid, dashed, missing, closed ring), never in colour alone, and no word or
 * number is drawn. Pure SVG with class names, no id, no gradient, no filter, no script.
 * hero-gate.css holds the colours (scene tokens) and plays the story under
 * `prefers-reduced-motion: no-preference` only; the base styles are the finished still frame
 * (gate open with its bar lifted to a stub, four ticks, the square on the tile, seven solid dots and
 * one dashed empty slot under a bracket).
 * One viewBox (600 x 500); the top right (x above 520, y under 90) stays free for the pause control.
 */

const AXIS = 233;
const TILE = { x: 390, w: 120, h: 54, step: 66, y0: 74 } as const;
const BEAT = { x0: 112, step: 54, y: 398, count: 8, missing: 5 } as const;
const MISSING_X = BEAT.x0 + BEAT.missing * BEAT.step;
/** The cover of the heartbeat row: it shrinks from its left edge by one slot step per beat. */
const COVER = { x: BEAT.x0 - 42, w: BEAT.count * BEAT.step } as const;

const BEATS = Array.from({ length: BEAT.count }, (_, index) => ({ index, cx: BEAT.x0 + index * BEAT.step }));
const CODE_LINES: readonly (readonly [number, number, number])[] = [
  [68, 203, 44],
  [80, 219, 38],
  [80, 235, 52],
  [68, 251, 30],
  [68, 267, 46],
];

export function GateScene(): ReactNode {
  const tileY = (n: number): number => TILE.y0 + n * TILE.step;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-hero-motion="gate"
      viewBox="0 0 600 500"
      preserveAspectRatio="xMidYMid meet"
      className="hg-root block size-full"
    >
      {/* Left: the code the release comes from. */}
      <rect x="56" y="183" width="80" height="100" className="hg-code" />
      {CODE_LINES.map(([x, y, length]) => (
        <path key={y} d={`M${x} ${y}h${length}`} className="hg-line" />
      ))}

      {/* The way: a dashed rail from the code to the target tile, through the gate. */}
      <path d={`M136 ${AXIS}H374`} className="hg-rail" />
      <path d={`M372 ${AXIS - 9}l9 9-9 9`} className="hg-arrow" />

      {/* The gate: two posts, a bar between them, and the ring of the one blocking check. */}
      <path d="M290 124V148" className="hg-link" />
      <circle cx="290" cy="108" r="16" className="hg-ring-track" />
      <circle cx="290" cy="108" r="16" pathLength="1" className="hg-ring" />
      <path d="M281 108l7 7 12-13" pathLength="1" className="hg-tick" />
      <rect x="285" y="188" width="10" height="90" className="hg-bar" />
      <rect x="272" y="148" width="36" height="40" className="hg-post" />
      <rect x="272" y="278" width="36" height="40" className="hg-post" />

      {/* Right: four service tiles, each with a status tick on its right. The third one, the container, is the target. */}
      {[0, 1, 2, 3].map((n) => (
        <rect key={n} x={TILE.x} y={tileY(n)} width={TILE.w} height={TILE.h} className="hg-tile" />
      ))}
      <rect x={TILE.x + 3} y={tileY(2) + 3} width={TILE.w - 6} height={TILE.h - 6} className="hg-target" />
      <path d="M440 93h56M440 109h34" className="hg-line" />
      <circle cx="448" cy="167" r="4.5" className="hg-icon-dot" />
      <circle cx="466" cy="167" r="4.5" className="hg-icon-dot" />
      <circle cx="484" cy="167" r="4.5" className="hg-icon-dot" />
      <rect x="460" y="215" width="36" height="36" className="hg-icon" />
      <rect x="469" y="224" width="18" height="18" className="hg-icon" />
      <circle cx="478" cy="299" r="15" className="hg-icon" />
      <circle cx="478" cy="299" r="5" className="hg-icon" />
      {[0, 1, 2, 3].map((n) => (
        <path key={n} d={`M525 ${tileY(n) + 28}l5.5 5.5 10-11`} pathLength="1" className={`hg-ok hg-ok-${n + 1}`} />
      ))}

      {/* The queued change, the release and where they go. */}
      <rect x="407" y={AXIS - 9} width="18" height="18" className="hg-next" />
      <rect x="402" y={AXIS - 14} width="28" height="28" className="hg-release" />

      {/* Bottom: eight heartbeat slots on a time axis, seven filled, one dashed and empty. */}
      {BEATS.filter(({ index }) => index !== BEAT.missing).map(({ index, cx }) => (
        <circle key={`beat-${index}`} cx={cx} cy={BEAT.y} r="9" className="hg-beat" />
      ))}
      <rect x={COVER.x} y={BEAT.y - 18} width={COVER.w} height="36" className="hg-run" />
      {BEATS.map(({ index, cx }) => (
        <circle key={`slot-${index}`} cx={cx} cy={BEAT.y} r="12" className="hg-slot-ring" />
      ))}
      <path d="M96 428H506M96 421v14M506 421v14" className="hg-axis" />
      <path d={`M${MISSING_X - 42} 372V364H${MISSING_X + 42}V372`} pathLength="1" className="hg-silence" />
      <g className="hg-slot">
        <circle cx={MISSING_X} cy={BEAT.y} r="19" className="hg-slot-halo" />
        <circle cx={MISSING_X} cy={BEAT.y} r="12" className="hg-slot-gap" />
      </g>
    </svg>
  );
}
