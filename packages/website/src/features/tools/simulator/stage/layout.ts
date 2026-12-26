/**
 * Where everything stands. The world is drawn in 2:1 isometry: x runs down to
 * the right, y down to the left, z up, and one unit is `k` pixels. The
 * stations stand in a row from left to right, so all desks have the same
 * height on the screen and the piles on them can be compared. On a narrow
 * screen the row breaks like a line of text: a sheet that leaves on the right
 * comes in again on the left of the next row.
 */
import type { Step, Workflow } from "../model";

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Sizes in units. */
export const DESK = { length: 2.2, depth: 1.1, height: 0.82 } as const;
export const MACHINE = { x: 1.15, y: 1.05, height: 1.22, slot: 0.6, tray: 0.5 } as const;
export const SHEET = { x: 0.76, y: 1.02 } as const;
export const MAT = 2.1;
/** On the desk: where the pile lies and where the sheet lies that is worked on. */
export const PILE = { x: 0.5, y: 0.55 } as const;
export const SPOT = { x: 1.5, y: 0.57 } as const;
/** Where the person stands, seen from the desk's corner. */
export const STAND = { x: 1.52, y: -0.4 } as const;
/** Floor behind and in front of the line the furniture stands on, and the edge below it. */
export const FLOOR = { back: 0.66, front: 1.76, thickness: 0.14 } as const;

/** Room for the highest pile: it grows into whatever height a lane has to spare. */
const PILE_ROOM = { least: 2, wanted: 2.7, most: 4.2, compact: 2.3 } as const;
/** From the line of the furniture up to the underside of a pile, and from its top to the number. */
const PILE_BASE = 0.3;
const PILE_TOP = 0.46;
const NUMBER_ROOM = 38;
const LABEL = { gap: 6, line: 19, end: 9 } as const;

export interface Station {
  readonly kind: "door" | "step" | "done";
  /** Index of the step, -1 for the entrance and the end. */
  readonly step: number;
  /** Middle of the cell and the line all furniture of its row stands on. */
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly row: number;
  /** Top of the text under the station. */
  readonly labelTop: number;
}

export interface StageLayout {
  readonly width: number;
  readonly height: number;
  readonly k: number;
  /** Whether words stand on the left of the floor. */
  readonly beside: boolean;
  readonly rows: readonly { readonly y: number; readonly left: number; readonly right: number }[];
  /** Entrance, steps in order, end. */
  readonly stations: readonly Station[];
  /** Height of one sheet on a pile in pixels; the same in both lanes. */
  readonly sheet: number;
  /** The tallest a pile gets in pixels. */
  readonly pileRoom: number;
}

export interface Label {
  readonly name: string;
  readonly who: string;
}

export interface LayoutInput {
  readonly width: number;
  /** Where the first station begins when the words about a lane stand on its left. */
  readonly left?: number;
  /** The texts under the steps, in order. */
  readonly labels: readonly Label[];
  /** The largest pile of the week in either lane. */
  readonly peak: number;
  /** One lane at a time, wrapped into rows. */
  readonly compact: boolean;
  /** The height a lane with one row should have. */
  readonly height: number;
}

/** Units one step needs, machine and desk side by side. */
const STEP_UNITS = 5.5;
const UNIT = { least: 27, most: 54 } as const;
/** The narrowest station whose name can still be read. */
const MIN_STATION = 126;
/** The narrowest station when the words of the lane take away room on the left. */
const MIN_STATION_BESIDE = 146;

const DOOR_SHARE = 0.62;
const DONE_SHARE = 1;

export function sidePadding(width: number): number {
  return width < 360 ? 5 : width < 640 ? 8 : width < 1024 ? 24 : 40;
}

/**
 * - `beside`: both lanes, the words about a lane on its left.
 * - `above`: both lanes, the words above the picture, because there are many steps.
 * - `single`: one lane at a time, in rows.
 */
export type Arrangement = "beside" | "above" | "single";

export function arrange(width: number, left: number, steps: number): Arrangement {
  const shares = steps + DOOR_SHARE + DONE_SHARE;
  const pad = sidePadding(width);
  if ((width - left - pad) / shares >= MIN_STATION_BESIDE) return "beside";
  return width >= 1000 && (width - 2 * pad) / shares >= MIN_STATION ? "above" : "single";
}

/** Lines a label needs, one or two. Bold letters of 16 pixels are about 8.6 pixels wide. */
function linesOf(text: string, width: number, letter: number): number {
  return text.length * letter > width ? 2 : 1;
}

export function labelWidth(station: number, compact: boolean): number {
  return Math.min(station - (compact ? 8 : 10), 230);
}

export function stageLayout(input: LayoutInput): StageLayout {
  const { width, labels, compact } = input;
  const steps = labels.length;
  const pad = sidePadding(width);
  const start = input.left ?? pad;
  const kinds: Station["kind"][] = ["door", ...Array<"step">(steps).fill("step"), "done"];
  const share = (kind: Station["kind"]) => (kind === "door" ? DOOR_SHARE : kind === "done" ? DONE_SHARE : 1);

  const inner = width - start - pad;
  const lines = compact ? wrap(kinds.length, Math.max(3, Math.floor(inner / MIN_STATION))) : [kinds.length];
  let cell = Infinity;
  let at = 0;
  for (const count of lines) {
    const units = kinds.slice(at, at + count).reduce((sum, kind) => sum + share(kind), 0);
    cell = Math.min(cell, inner / units);
    at += count;
  }

  const text = labelWidth(cell, compact);
  const nameLines = labels.map(({ name }) => linesOf(name, text, compact ? 8.1 : 8.6));
  // On a small screen the note about who is away gets a line of its own.
  const textLines = labels.map(({ who }, i) => (nameLines[i] as number) + linesOf(who, text, 7.6) + (compact ? 1 : 0));
  const labelHeight = (lines: readonly number[]) => LABEL.gap + Math.max(2, ...lines) * LABEL.line + LABEL.end;
  const units = PILE_BASE + PILE_TOP + FLOOR.front + FLOOR.thickness;
  const free = input.height - NUMBER_ROOM - labelHeight(textLines);
  // A longer line about who does a step takes from the room for piles, so that a
  // click on another way of working does not change the size of everything.
  const wrapped = Math.max(0, Math.max(...textLines) - Math.max(...nameLines) - 1) * LABEL.line;
  const high = (free + wrapped) / (units + PILE_ROOM.wanted);
  const k = Math.min(compact ? UNIT.most : Math.min(UNIT.most, Math.max(UNIT.least, high)), cell / STEP_UNITS);
  cell = Math.min(cell, k * STEP_UNITS + 90);

  const room = compact ? PILE_ROOM.compact : Math.max(PILE_ROOM.least, Math.min(PILE_ROOM.most, free / k - units));
  const pileRoom = room * k;
  const below = (FLOOR.front + FLOOR.thickness) * k;
  const above = NUMBER_ROOM + pileRoom + (PILE_BASE + PILE_TOP) * k;

  const stations: Station[] = [];
  const rows: { y: number; left: number; right: number }[] = [];
  at = 0;
  let top = 0;
  lines.forEach((count, row) => {
    const line = kinds.slice(at, at + count);
    const units = line.reduce((sum, kind) => sum + share(kind), 0);
    // A short last row spreads out, but never further than half a cell.
    const size = Math.min(inner / units, cell * 1.25);
    const y = top + above;
    top = Math.round(y + below + labelHeight(textLines.slice(Math.max(0, at - 1), at + count - 1)));
    const from = input.left ?? (width - size * units) / 2;
    let x = from;
    line.forEach((kind, i) => {
      const w = size * share(kind);
      stations.push({
        kind,
        step: kind === "step" ? at + i - 1 : -1,
        x: x + w / 2,
        y,
        width: w,
        row,
        labelTop: y + below + LABEL.gap,
      });
      x += w;
    });
    rows.push({ y, left: from, right: from + size * units });
    at += count;
  });

  return {
    width,
    height: top,
    k,
    beside: input.left !== undefined,
    rows,
    stations,
    sheet: Math.min(0.44 * k, Math.max(0.075 * k, pileRoom / Math.max(1, input.peak))),
    pileRoom,
  };
}

/** Rows of at most `most` stations, the longer rows first. */
function wrap(count: number, most: number): number[] {
  const rows = Math.ceil(count / most);
  return Array.from({ length: rows }, (_, i) => Math.floor(count / rows) + (i < count % rows ? 1 : 0));
}

/** Screen offset of a point in the world. */
export function iso(k: number, x: number, y: number, z = 0): Point {
  return { x: (x - y) * k, y: ((x + y) / 2 - z) * k };
}

/** Corner of the furniture of one step: `desk`, `machine` and `gate` as far as the step has them. */
export interface Furniture {
  readonly desk: Point | null;
  readonly machine: Point | null;
  readonly gate: Point | null;
}

export function furniture(station: Station, step: Step, k: number): Furniture {
  const at = (dx: number, dy: number): Point => ({ x: station.x + dx * k, y: station.y + dy * k });
  switch (step.mode) {
    case "person":
      return { desk: at(-0.55, 0), machine: null, gate: null };
    case "approve":
    case "sample":
      return { desk: at(0.6, 0), machine: at(-1.5, -0.1), gate: null };
    case "alone":
      return { desk: null, machine: at(-0.25, 0), gate: null };
    case "rule":
      return { desk: null, machine: null, gate: at(0, 0.62) };
  }
}

/** Colour number of every person of the workflow, the same in both lanes. */
export function personIndex(workflow: Workflow, name: string): number {
  return Math.max(0, workflow.people.findIndex((person) => person.name === name));
}
