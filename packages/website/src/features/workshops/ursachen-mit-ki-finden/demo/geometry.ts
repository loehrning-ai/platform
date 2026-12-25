/**
 * The drawing's geometry: one time axis for every layer. A day is a column, a layer is a band, the terrain
 * above the bands is what everyone looks at (the order line). Pure functions, no DOM, so a test can hold
 * them to the model. All numbers are viewBox units of a 640 by 408 frame.
 */
import type { StratumId } from "@/features/workshops/ursachen-mit-ki-finden/case/model";

export const VIEW_W = 640;
export const VIEW_H = 408;
export const PLOT_LEFT = 52;
export const PLOT_RIGHT = 628;
export const TERRAIN_TOP = 22;
export const TERRAIN_BASE = 100;
export const BAND_TOP = 116;
export const BAND_H = 28;
export const BAND_GAP = 4;
export const AXIS_Y = 398;

export const STRATUM_ORDER: readonly StratumId[] = ["ads", "web", "shop", "stock", "pay", "courier", "support", "log"];

/** x of a day column, 0 to count minus 1. */
export function dayX(day: number, count: number): number {
  return PLOT_LEFT + (count <= 1 ? 0 : (day / (count - 1)) * (PLOT_RIGHT - PLOT_LEFT));
}

/** The day column nearest to an x. */
export function xDay(x: number, count: number): number {
  const share = (x - PLOT_LEFT) / (PLOT_RIGHT - PLOT_LEFT);
  return Math.min(count - 1, Math.max(0, Math.round(share * (count - 1))));
}

export const bandTop = (stratum: StratumId): number => BAND_TOP + STRATUM_ORDER.indexOf(stratum) * (BAND_H + BAND_GAP);
export const bandMid = (stratum: StratumId): number => bandTop(stratum) + BAND_H / 2;

/** Value to y inside [top, bottom]; min maps to the bottom edge, max to the top edge. */
export function scaleY(value: number, min: number, max: number, top: number, bottom: number): number {
  if (max <= min) return bottom;
  return bottom - ((value - min) / (max - min)) * (bottom - top);
}

const fixed = (value: number): string => (Math.round(value * 10) / 10).toString();

/** A polyline path through the day columns of a series. */
export function linePath(values: readonly number[], y: (value: number) => number, from = 0, to = values.length - 1): string {
  const count = values.length;
  const parts: string[] = [];
  for (let day = from; day <= to; day += 1) parts.push(`${day === from ? "M" : "L"}${fixed(dayX(day, count))} ${fixed(y(values[day] as number))}`);
  return parts.join("");
}

/** The same line closed down to a baseline, for the terrain's filled face. */
export function areaPath(values: readonly number[], y: (value: number) => number, base: number): string {
  const count = values.length;
  return `${linePath(values, y)}L${fixed(dayX(count - 1, count))} ${base}L${fixed(dayX(0, count))} ${base}Z`;
}

/** A step line: the base level before a day, the after level from it (the means the join compares). */
export function stepPath(before: number, after: number, at: number, count: number, y: (value: number) => number, from: number): string {
  const x0 = dayX(from, count);
  const x1 = dayX(at, count);
  const x2 = dayX(count - 1, count);
  return `M${fixed(x0)} ${fixed(y(before))}H${fixed(x1)}V${fixed(y(after))}H${fixed(x2)}`;
}

/** The share of an animation that has reached a part: parts run one after the other over [0, 1]. */
export function partShare(progress: number, index: number, parts: number): number {
  return Math.min(1, Math.max(0, progress * parts - index));
}

/** Mean per day before and after a day, over the base window and to the end (the join's two levels). */
export function levels(values: readonly number[], at: number, weeks = 4): { readonly before: number; readonly after: number; readonly changePct: number } {
  const from = Math.max(0, at - weeks * 7);
  const slice = (a: number, b: number) => values.slice(a, b);
  const avg = (list: readonly number[]) => (list.length === 0 ? 0 : list.reduce((sum, value) => sum + value, 0) / list.length);
  const before = avg(slice(from, at));
  const after = avg(slice(at, values.length));
  return { before, after, changePct: before === 0 ? 0 : (100 * (after - before)) / before };
}
