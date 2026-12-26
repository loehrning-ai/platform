import week from "../../data/week.json";
import { PLACE, TRAY_FLOOR } from "../layout";
import type { SlipPose } from "../types";

export const SLIP_COUNT = week.ids.length;

/** The same small irregularity for the same slip, every time. */
export function jitter(index: number, salt = 0) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/** A heap in a tray: many small stacks next to each other. */
export function heap(index: number, place: readonly [number, number], columns = 4, rows = 3, floor = TRAY_FLOOR): SlipPose {
  const stacks = columns * rows;
  const stack = index % stacks;
  const level = Math.floor(index / stacks);
  return {
    x: place[0] + ((stack % columns) - (columns - 1) / 2) * 0.68 + (jitter(index) - 0.5) * 0.16,
    y: place[1] + (Math.floor(stack / columns) - (rows - 1) / 2) * 0.86 + (jitter(index, 1) - 0.5) * 0.14,
    z: floor + level * 0.045,
    turn: (jitter(index, 2) - 0.5) * 26,
  };
}

export { PLACE, week };
