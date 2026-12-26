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
export const DESK = { length: 2.2, depth: 1.06, height: 0.82 } as const;
export const MACHINE = { x: 1.25, y: 1.15, height: 1.3, slot: 0.62, tray: 0.5 } as const;
export const SHEET = { x: 0.7, y: 0.94 } as const;
export const MAT = 2.1;
/** On the desk: where the pile lies and where the sheet lies that is worked on. */
export const PILE = { x: 0.5, y: 0.53 } as const;
export const SPOT = { x: 1.48, y: 0.55 } as const;
/** Where the person stands, seen from the desk's corner. */
export const STAND = { x: 1.5, y: -0.38 } as const;

const PILE_ROOM = 2.6;
const FLOOR_BACK = 0.62;
const FLOOR_FRONT = 1.85;
const NUMBER_ROOM = 32;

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
  readonly rows: readonly { readonly y: number; readonly left: number; readonly right: number }[];
  /** Entrance, steps in order, end. */
  readonly stations: readonly Station[];
  /** Height of one sheet on a pile in pixels; the same in both lanes. */
  readonly sheet: number;
  /** The tallest a pile gets in pixels. */
  readonly pileRoom: number;
}

export interface LayoutInput {
  readonly width: number;
  readonly steps: number;
  /** The largest pile of the week in either lane. */
  readonly peak: number;
  /** One lane at a time, wrapped into rows. */
  readonly compact: boolean;
  /** Upper limit for `k`, from the height of the window. */
  readonly maxUnit: number;
}

/** Units one step needs, machine and desk side by side. */
const STEP_UNITS = 5.75;
/** The narrowest station whose name can still be read. */
export const MIN_STATION = 126;

const DOOR_SHARE = 0.62;
const DONE_SHARE = 1;

export function sidePadding(width: number): number {
  return width < 360 ? 5 : width < 640 ? 8 : width < 1024 ? 24 : 40;
}

/** Whether both lanes fit above each other with all steps in one row. */
export function fitsBothLanes(width: number, steps: number): boolean {
  const cell = (width - 2 * sidePadding(width)) / (steps + DOOR_SHARE + DONE_SHARE);
  return width >= 720 && cell >= MIN_STATION;
}

export function stageLayout(input: LayoutInput): StageLayout {
  const { width, steps, compact } = input;
  const pad = sidePadding(width);
  const kinds: Station["kind"][] = ["door", ...Array<"step">(steps).fill("step"), "done"];
  const share = (kind: Station["kind"]) => (kind === "door" ? DOOR_SHARE : kind === "done" ? DONE_SHARE : 1);

  const inner = width - 2 * pad;
  const lines = compact ? wrap(kinds.length, Math.max(3, Math.floor(inner / MIN_STATION))) : [kinds.length];
  let cell = Infinity;
  let at = 0;
  for (const count of lines) {
    const units = kinds.slice(at, at + count).reduce((sum, kind) => sum + share(kind), 0);
    cell = Math.min(cell, inner / units);
    at += count;
  }
  const k = Math.min(input.maxUnit, cell / STEP_UNITS);
  cell = Math.min(cell, k * STEP_UNITS + 90);

  const pileRoom = PILE_ROOM * k;
  const above = NUMBER_ROOM + pileRoom + 0.72 * k;
  const label = compact ? 96 : 92;
  const rowHeight = above + FLOOR_FRONT * k + 0.2 * k + label;

  const stations: Station[] = [];
  const rows: { y: number; left: number; right: number }[] = [];
  at = 0;
  lines.forEach((count, row) => {
    const line = kinds.slice(at, at + count);
    const units = line.reduce((sum, kind) => sum + share(kind), 0);
    // A short last row spreads out, but never further than half a cell.
    const size = Math.min(inner / units, cell * 1.25);
    const y = row * rowHeight + above;
    let x = (width - size * units) / 2;
    line.forEach((kind, i) => {
      const w = size * share(kind);
      stations.push({
        kind,
        step: kind === "step" ? at + i - 1 : -1,
        x: x + w / 2,
        y,
        width: w,
        row,
        labelTop: y + (FLOOR_FRONT + 0.2) * k + 8,
      });
      x += w;
    });
    rows.push({ y, left: (width - size * units) / 2, right: (width + size * units) / 2 });
    at += count;
  });

  return {
    width,
    height: rowHeight * lines.length,
    k,
    rows,
    stations,
    sheet: Math.min(0.3 * k, Math.max(0.075 * k, pileRoom / Math.max(1, input.peak))),
    pileRoom,
  };
}

/** Rows of at most `most` stations, the longer rows first. */
function wrap(count: number, most: number): number[] {
  const rows = Math.ceil(count / most);
  return Array.from({ length: rows }, (_, i) => Math.floor(count / rows) + (i < count % rows ? 1 : 0));
}

export const FLOOR = { back: FLOOR_BACK, front: FLOOR_FRONT, thickness: 0.2 } as const;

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
      return { desk: at(-0.6, 0), machine: null, gate: null };
    case "approve":
    case "sample":
      return { desk: at(0.62, 0), machine: at(-1.66, -0.12), gate: null };
    case "alone":
      return { desk: null, machine: at(-0.2, 0), gate: null };
    case "rule":
      return { desk: null, machine: null, gate: at(0, 0.62) };
  }
}

/** Colour number of every person of the workflow, the same in both lanes. */
export function personIndex(workflow: Workflow, name: string): number {
  return Math.max(0, workflow.people.findIndex((person) => person.name === name));
}
