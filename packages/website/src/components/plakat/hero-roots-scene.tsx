import type { ReactNode } from "react";
import "./hero-roots.css";

/**
 * "The roots": the scene of Workshop 07 (finding root causes), the section drawing of the deck in
 * miniature. Five sources (courier, orders, web analytics, ads, support: the deck's own glyphs) pour
 * packets into one block. The block is the database: three plates of ground on top (what everyone
 * sees) and four strata in its cut face (the data under it). The ground over the left third sags
 * below a dashed outline of where it was. Five roots grow from the sag into the strata, the
 * suspects; one of them is traced in the accent down through two strata and stops where the second
 * and the third stratum touch, and a node and a short seam mark that boundary: the cause shows only
 * where two sources meet. The other four streams fall quiet.
 *
 * Meaning sits in shape and position (the sag, the ghost outline, the one traced root, the node on
 * the seam), never in colour alone, and no word or number is drawn. Pure SVG with class names, no
 * id, no defs, no use, no gradient, no filter, no script. hero-roots.css holds the colours (scene
 * tokens) and plays the story under `prefers-reduced-motion: no-preference` only; the base styles
 * are the finished still frame. One viewBox (600 x 500), content inside x 50 to 550, y 50 to 450,
 * the top-right corner left free for the pause control.
 */

/** Oblique projection of the block: x to the right, y up, z into the picture (up and to the right). */
const ORIGIN = { x: 80, y: 300 } as const;
const DEPTH = { x: 0.75, y: 0.6 } as const;
export const BLOCK = { width: 360, depth: 120, soil: 24, stratum: 30, strata: 4 } as const;
/** How far the ground over the left third sinks (scene units). */
export const SAG = 18;

type Point = readonly [number, number];

function project(x: number, y: number, z: number): Point {
  return [ORIGIN.x + x + DEPTH.x * z, ORIGIN.y - y - DEPTH.y * z];
}

function round(value: number): string {
  return String(Math.round(value * 10) / 10);
}

function polygon(points: readonly Point[]): string {
  return `M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}Z`;
}

/** The three plates of ground, left to right, with a 4 unit groove between them. */
export const PLATES: readonly (readonly [number, number])[] = [
  [0, 118],
  [122, 238],
  [242, 360],
];

function plateFaces([x0, x1]: readonly [number, number]): { top: string; front: string; side: string } {
  const { depth: d, soil: h } = BLOCK;
  return {
    top: polygon([project(x0, h, 0), project(x1, h, 0), project(x1, h, d), project(x0, h, d)]),
    front: polygon([project(x0, 0, 0), project(x1, 0, 0), project(x1, h, 0), project(x0, h, 0)]),
    side: polygon([project(x1, 0, 0), project(x1, 0, d), project(x1, h, d), project(x1, h, 0)]),
  };
}

const FRONT = { left: ORIGIN.x, right: ORIGIN.x + BLOCK.width, top: ORIGIN.y } as const;
const bandTop = (band: number): number => FRONT.top + band * BLOCK.stratum;
/** Screen y of the boundary between stratum 2 and stratum 3: where the traced root stops. */
export const SEAM_Y = bandTop(2);

/** Hatch of stratum 1 (web analytics): a field of small dots. */
function dots(): string {
  const parts: string[] = [];
  for (let row = 0; row < 2; row += 1) {
    const y = bandTop(0) + 7.5 + row * 15;
    for (let x = FRONT.left + 7.5 + (row % 2) * 7.5; x < FRONT.right - 2; x += 15) {
      parts.push(`M${round(x - 1.3)} ${y}a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0`);
    }
  }
  return parts.join("");
}

/** Hatch of stratum 2 (orders): brick courses. */
function bricks(): string {
  const top = bandTop(1);
  const parts = [`M${FRONT.left} ${top + 10}H${FRONT.right}`, `M${FRONT.left} ${top + 20}H${FRONT.right}`];
  for (let course = 0; course < 3; course += 1) {
    for (let x = FRONT.left + (course % 2 === 0 ? 20 : 10); x < FRONT.right; x += 20) {
      parts.push(`M${x} ${top + course * 10}v10`);
    }
  }
  return parts.join("");
}

/** Hatch of stratum 3 (courier): staggered dashes. */
function dashes(): string {
  const top = bandTop(2);
  const parts: string[] = [];
  [7.5, 15, 22.5].forEach((dy, row) => {
    for (let x = FRONT.left + 3 + (row % 2) * 7.5; x + 8 <= FRONT.right; x += 15) parts.push(`M${x} ${top + dy}h8`);
  });
  return parts.join("");
}

/** Hatch of stratum 4 (support): diagonals, cut to the band. */
function diagonals(): string {
  const top = bandTop(3);
  const bottom = top + BLOCK.stratum;
  const parts: string[] = [];
  for (let c = FRONT.left - BLOCK.stratum + 6; c < FRONT.right; c += 12) {
    const x0 = Math.max(c, FRONT.left);
    const y0 = bottom - (x0 - c);
    const x1 = Math.min(c + BLOCK.stratum, FRONT.right);
    const y1 = bottom - (x1 - c);
    parts.push(`M${round(x0)} ${round(y0)}L${round(x1)} ${round(y1)}`);
  }
  return parts.join("");
}

export const HATCHES: readonly string[] = [dots(), bricks(), dashes(), diagonals()];

/** The five sources: lane centre on screen, packet shape, the deck's glyph (24 px grid). */
type Source = { readonly lane: number; readonly shape: "square" | "circle" | "triangle" | "diamond" | "ring"; readonly glyph: string };

export const SOURCES: readonly Source[] = [
  // Courier: the parcel. Its lane falls on the plate that sags; it is the one that stays lit.
  { lane: 206, shape: "square", glyph: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9M8 5.3l8 4.5" },
  // Orders: the receipt.
  { lane: 270, shape: "circle", glyph: "M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4zM9 8h6M9 11h6M9 14h4" },
  // Web analytics: the chart line.
  { lane: 334, shape: "triangle", glyph: "M4 4v16h16M7 15.5l4-4.5 3 3 5.5-6.5" },
  // Ads: the megaphone.
  { lane: 398, shape: "diamond", glyph: "M3 10h3l9-5v14l-9-5H3zM6 14l1.6 5.5h2.6L9 14.8M18.2 9.2c1.1.8 1.7 1.7 1.7 2.8s-.6 2-1.7 2.8" },
  // Support: the speech bubble.
  { lane: 462, shape: "ring", glyph: "M4 5h16v11H10.5L6 19.5V16H4zM8 9.5h8M8 12.5h5" },
];

/** Source tiles: 44 x 44 at the top; they hide the packets that are still on their way in. */
export const TILE = { y: 64, size: 44 } as const;
/** Packet spacing in a stream; a stream moves by whole spacings, so a restart is invisible. */
export const STREAM_STEP = 20;
const PACKET_FIRST = 116;
const PACKETS = 7;

function packet(shape: Source["shape"], x: number, y: number): string {
  switch (shape) {
    case "square":
      return `M${x - 4.5} ${y - 4.5}h9v9h-9z`;
    case "circle":
      return `M${x - 4.8} ${y}a4.8 4.8 0 1 0 9.6 0a4.8 4.8 0 1 0 -9.6 0z`;
    case "triangle":
      return `M${x} ${y - 5.5}l5.5 9.5h-11z`;
    case "diamond":
      return `M${x} ${y - 6}l6 6-6 6-6-6z`;
    case "ring":
      return `M${x - 4} ${y}a4 4 0 1 0 8 0a4 4 0 1 0 -8 0`;
  }
}

function stream(source: Source): string {
  return Array.from({ length: PACKETS }, (_, index) => packet(source.shape, source.lane, PACKET_FIRST + index * STREAM_STEP)).join("");
}

/** The head of the roots: on the ground line under the middle of the sagging plate. */
const HEAD: Point = [ORIGIN.x + 60, FRONT.top];
/** Four roots that stay suspects (hairline), each ending in a hollow tip: control point and tip. */
const SUSPECTS: readonly (readonly [Point, Point])[] = [
  [[120, 307], [100, 320]],
  [[118, 330], [104, 372]],
  [[140, 360], [130, 408]],
  [[188, 303], [246, 320]],
];
export const ROOTS: readonly string[] = SUSPECTS.map(([[qx, qy], [x, y]]) => `M${HEAD[0]} ${HEAD[1]}Q${qx} ${qy} ${x} ${y}`);
export const TIPS: readonly Point[] = SUSPECTS.map(([, tip]) => tip);
/** The node where the traced root meets the seam between stratum 2 and stratum 3. */
export const NODE: Point = [178, SEAM_Y];
/** The traced root: down through strata 1 and 2, ending on the seam. */
export const THREAD = `M${HEAD[0]} ${HEAD[1]}C144 315 160 322 166 334S174 350 ${NODE[0]} ${NODE[1]}`;

/** The plate that sags, and the dashed outline of where its top was. */
const SAG_PLATE = PLATES[0] as readonly [number, number];
const GHOST = (() => {
  const [x0, x1] = SAG_PLATE;
  const { depth: d, soil: h } = BLOCK;
  const a = project(x0, h, 0);
  const b = project(x1, h, 0);
  const c = project(x1, h, d);
  const e = project(x0, h, d);
  return `M${round(e[0])} ${round(e[1])}L${round(a[0])} ${round(a[1])}L${round(b[0])} ${round(b[1])}M${round(e[0])} ${round(e[1])}L${round(c[0])} ${round(c[1])}`;
})();

const { width: W, depth: D, stratum: S, strata: N } = BLOCK;
const BLOCK_TOP = polygon([project(0, 0, 0), project(W, 0, 0), project(W, 0, D), project(0, 0, D)]);
const BLOCK_SIDE = polygon([project(W, 0, 0), project(W, 0, D), project(W, -S * N, D), project(W, -S * N, 0)]);
const BLOCK_FRONT = polygon([project(0, 0, 0), project(W, 0, 0), project(W, -S * N, 0), project(0, -S * N, 0)]);
const BOUNDARIES = Array.from({ length: N - 1 }, (_, index) => {
  const y = -S * (index + 1);
  const [ax, ay] = project(0, y, 0);
  const [bx] = project(W, y, 0);
  const [cx, cy] = project(W, y, D);
  return `M${ax} ${ay}H${bx}L${round(cx)} ${round(cy)}`;
}).join("");
/** The depth ruler to the left of the cut face: one tick per stratum boundary. */
const RULER = `M${FRONT.left - 12} ${FRONT.top}V${bandTop(N)}${Array.from({ length: N + 1 }, (_, index) => `M${FRONT.left - 16} ${bandTop(index)}H${FRONT.left - 8}`).join("")}`;
/** The seam between stratum 2 and stratum 3 near the node (it grows out from the node). */
const SEAM = `M${NODE[0] - 46} ${SEAM_Y}H${NODE[0] + 46}`;

function Tile({ source }: { readonly source: Source }): ReactNode {
  return (
    <g className="hr-source">
      <rect x={source.lane - TILE.size / 2} y={TILE.y} width={TILE.size} height={TILE.size} className="hr-tile" />
      <path d={source.glyph} transform={`translate(${source.lane - 16.8} ${TILE.y + 5.2}) scale(1.4)`} className="hr-glyph" />
    </g>
  );
}

export function RootsScene(): ReactNode {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-hero-motion="roots"
      viewBox="0 0 600 500"
      preserveAspectRatio="xMidYMid meet"
      className="hr-root block size-full"
    >
      {/* Far: five streams of packets, each behind its source tile and behind the block. */}
      {SOURCES.map((source, index) => (
        <path key={source.lane} d={stream(source)} className={`hr-stream hr-stream-${index + 1} hr-${source.shape}`} />
      ))}

      {/* Mid: the block (the database). The ground on top, the strata in the cut face. */}
      <g className="hr-block">
        <path d={BLOCK_TOP} className="hr-face-top" />
        <path d={BLOCK_SIDE} className="hr-face-side" />
        {PLATES.map((plate, index) => {
          const faces = plateFaces(plate);
          return (
            <g key={plate[0]} className={index === 0 ? "hr-plate hr-sag" : "hr-plate"}>
              <path d={faces.side} className="hr-plate-side" />
              <path d={faces.front} className="hr-plate-front" />
              <path d={faces.top} className="hr-plate-top" />
            </g>
          );
        })}
        <path d={GHOST} className="hr-ghost" />
        <path d={BLOCK_FRONT} className="hr-face-front" />
        {Array.from({ length: N }, (_, index) => (
          <rect key={index} x={FRONT.left} y={bandTop(index)} width={W} height={S} className={`hr-band hr-band-${index + 1}`} />
        ))}
        <path d={HATCHES[0]} className="hr-hatch hr-hatch-1" />
        <path d={HATCHES[3]} className="hr-hatch hr-hatch-4" />
        <g className="hr-join">
          <path d={HATCHES[1]} className="hr-hatch hr-hatch-2" />
          <path d={HATCHES[2]} className="hr-hatch hr-hatch-3" />
        </g>
        <path d={BOUNDARIES} className="hr-boundary" />
        <path d={BLOCK_FRONT} className="hr-outline" />
        <path d={RULER} className="hr-ruler" />
      </g>

      {/* Near: the five source tiles with their glyphs; they cover the packets still on their way. */}
      {SOURCES.slice(0, 1).map((source) => (
        <Tile key={source.lane} source={source} />
      ))}
      <g className="hr-quiet">
        {SOURCES.slice(1).map((source) => (
          <Tile key={source.lane} source={source} />
        ))}
      </g>

      {/* The roots: four suspects in hairline, one traced in the accent, the node on the seam. */}
      <g className="hr-roots">
        {ROOTS.map((root) => (
          <path key={root} d={root} pathLength={1} className="hr-suspect" />
        ))}
        {TIPS.map(([x, y]) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r="3.5" className="hr-tip" />
        ))}
      </g>
      <path d={THREAD} pathLength={1} className="hr-thread" />
      <path d={SEAM} className="hr-seam" />
      <circle cx={NODE[0]} cy={NODE[1]} r="7" className="hr-node" />
    </svg>
  );
}
