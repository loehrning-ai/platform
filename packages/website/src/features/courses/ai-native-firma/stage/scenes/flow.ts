import { along, clamp, easeInOut } from "../camera";
import { PLACE } from "../layout";
import type { SlipPose, Tone, Vec3 } from "../types";
import { heap, jitter, week } from "./poses";
import type { Mode } from "./charts";

/** Heaps of the pieces on which orders come to rest. */
export const inTray = (order: number): SlipPose => heap(order, PLACE.mail, 4, 3);
export const inRack = (order: number): SlipPose => ({ ...heap(order, [PLACE.erp[0] - 0.4, PLACE.erp[1] + 0.85], 6, 3), lift: 1 });

const shopDoor = (index: number): Vec3 => {
  const shop = week.shops[index]!;
  return [PLACE.shops[0] + ((shop % 5) - 2) * 1.32, PLACE.shops[1] + (Math.floor(shop / 5) - 3.5) * 1.24, 1.2];
};

function fly(from: SlipPose, to: SlipPose, t: number, height: number, index: number, tone?: Tone): SlipPose {
  const p = easeInOut(clamp(t));
  const up = Math.sin(Math.PI * p);
  return {
    x: from.x + (to.x - from.x) * p,
    y: from.y + (to.y - from.y) * p,
    z: from.z + (to.z - from.z) * p + up * height,
    turn: (from.turn ?? 0) + ((to.turn ?? 0) - (from.turn ?? 0)) * p + up * (jitter(index, 7) - 0.5) * 60,
    tilt: up * 30,
    tone: tone ?? to.tone,
    lift: 3,
  };
}

/* ------------------------------------------------------------------ *
 * The week as a film: the clock runs from Monday morning to Friday.
 * ------------------------------------------------------------------ */

export const WEEK_START = 5.5 * 60;
export const WEEK_END = 4 * 1440 + 18 * 60;

/** Nights pass eight times as fast as days. */
const spans: { from: number; to: number; share: number }[] = [];
for (let day = 0; day < 5; day++) {
  const morning = day * 1440 + (day === 0 ? 330 : 420);
  spans.push({ from: morning, to: day * 1440 + 1110, share: day * 1440 + 1110 - morning });
  if (day < 4) spans.push({ from: day * 1440 + 1110, to: (day + 1) * 1440 + 420, share: 750 / 8 });
}
const whole = spans.reduce((sum, span) => sum + span.share, 0);

/** Minutes since Monday 0:00 for a position of the slider from 0 to 1. */
export function minuteAt(position: number): number {
  let rest = clamp(position) * whole;
  for (const span of spans) {
    if (rest <= span.share) return span.from + (rest / span.share) * (span.to - span.from);
    rest -= span.share;
  }
  return spans[spans.length - 1]!.to;
}

/** How many of the week's orders wait and are done at a minute. */
export function standing(mode: Mode, minute: number) {
  let waiting = 0;
  let done = 0;
  week.arrival.forEach((arrived, index) => {
    if (arrived > minute) return;
    if (week[mode][index]![1]! <= minute) done += 1;
    else waiting += 1;
  });
  return { waiting, done };
}

/** Orders are worked on in the order in which they came in. */
const finishOrder: Record<Mode, readonly number[]> = {
  today: rankBy(week.today.map(([start]) => start!)),
  prepared: rankBy(week.prepared.map(([start]) => start!)),
};

function rankBy(values: readonly number[]) {
  const sorted = values.map((value, index) => [value, index] as const).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const rank: number[] = [];
  sorted.forEach(([, index], order) => (rank[index] = order));
  return rank;
}

export function weekPose(mode: Mode, index: number, minute: number): SlipPose {
  const arrived = week.arrival[index]!;
  const [start] = week[mode][index]!;
  const order = finishOrder[mode][index]!;
  const door = shopDoor(index);
  const shop: SlipPose = { x: door[0], y: door[1], z: door[2], show: 0 };
  const lead = 80;
  if (minute < arrived - lead) return shop;

  const doneBefore = finishedBefore(mode, minute);
  const tray = (() => {
    const pose = inTray(Math.max(0, order - doneBefore));
    return mode === "prepared" ? { ...pose, x: pose.x + PLACE.slack[0] - PLACE.mail[0] - 2.4, tone: "draft" as const } : pose;
  })();
  if (minute < arrived) return { ...fly(shop, inTray(Math.max(0, order - doneBefore)), (minute - arrived + lead) / lead, 3.4, index), show: 1 };
  if (mode === "prepared" && minute < arrived + 50) {
    return { ...fly(inTray(Math.max(0, order - doneBefore)), tray, (minute - arrived) / 50, 0.3, index), tone: minute > arrived + 25 ? "draft" : "paper" };
  }
  if (minute < start!) return tray;

  const rack = { ...inRack(order), tone: "right" as const };
  const way = 95;
  if (minute < start! + way) {
    const t = (minute - start!) / way;
    if (mode === "today") {
      const table: SlipPose = { x: PLACE.desk[0] - 0.8, y: PLACE.desk[1] + 0.3, z: 1.06, lift: 1 };
      if (t < 0.32) return fly(tray, table, t / 0.32, 0.8, index);
      if (t < 0.48) return table;
      return fly(table, rack, (t - 0.48) / 0.52, 2.6, index);
    }
    return fly(tray, rack, t, 1.8, index);
  }
  return rack;
}

const starts: Record<Mode, readonly number[]> = {
  today: week.today.map(([start]) => start!).sort((a, b) => a - b),
  prepared: week.prepared.map(([start]) => start!).sort((a, b) => a - b),
};

function finishedBefore(mode: Mode, minute: number) {
  const list = starts[mode];
  let low = 0;
  let high = list.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (list[middle]! <= minute) low = middle + 1;
    else high = middle;
  }
  return low;
}

/* ------------------------------------------------------------------ *
 * Orders run through the gate and stop at the barrier.
 * ------------------------------------------------------------------ */

const line = PLACE.claude[1];
const toBarrier: readonly Vec3[] = [[-4.7, line, 0.06], [-1.8, line, 0.06], [1.6, line, 0.06], [4.5, line, 0.06]];

/** The stack in front of the barrier: approved from the bottom, one by one. */
const atBarrier = (order: number): SlipPose => ({
  x: 4.45 - (order % 3) * 0.72,
  y: line + (jitter(order, 3) - 0.5) * 0.3,
  z: 0.06 + Math.floor(order / 3) * 0.05,
  turn: -90 + (jitter(order, 5) - 0.5) * 14,
  tone: "draft",
});

export interface FlowPlan {
  /** Orders that run through Claude, counted from the top of the pile. */
  readonly run: number;
  /** Seconds between two orders. */
  readonly every: number;
  /** How many of them are approved, and when that starts. */
  readonly approved: number;
  readonly approveFrom: number;
  readonly approveEvery: number;
  /** Orders that already lie in the stock system. */
  readonly before: number;
}

export function flowPose(plan: FlowPlan, index: number, seconds: number): SlipPose {
  const total = week.ids.length;
  if (index < plan.before) return { ...inRack(index), tone: "right" };
  const order = index - plan.before;
  const pile = total - plan.before;
  // The pile is taken from the top, so nothing in it has to move.
  const rest = inTray(pile - 1 - order);
  if (order >= plan.run) return rest;
  const start = 0.4 + order * plan.every;
  const travelTime = 1.5;
  const t = seconds - start;
  if (t <= 0) return rest;
  const wait = atBarrier(order);
  if (t < 0.35) return { ...fly(rest, { x: -4.7, y: line, z: 0.06, turn: -90 }, t / 0.35, 0.7, index) };
  if (t < 0.35 + travelTime) {
    const p = (t - 0.35) / travelTime;
    const [x, y, z] = along([...toBarrier.slice(0, 3), [wait.x, wait.y, wait.z]], p);
    return { x, y, z, turn: -90, tone: x > 0 ? "draft" : "paper" };
  }
  if (order >= plan.approved) return wait;
  const approvedAt = plan.approveFrom + order * plan.approveEvery;
  const after = seconds - approvedAt;
  if (after <= 0 || t < 0.35 + travelTime + 0.05) return wait;
  const goal: SlipPose = { ...inRack(plan.before + order), tone: "right" };
  if (after < 1.1) return fly(wait, goal, after / 1.1, 1.1, index, "right");
  return goal;
}

/** The barrier nods for every approval while there are some. */
export function barrierAt(plan: FlowPlan, seconds: number): number {
  const from = plan.approveFrom;
  const to = from + plan.approved * plan.approveEvery;
  if (plan.approved === 0 || seconds < from - 0.2 || seconds > to + 0.5) return 0;
  if (plan.approveEvery < 0.25) return clamp(Math.min((seconds - from + 0.2) * 5, (to + 0.5 - seconds) * 5));
  const beat = ((seconds - from) % plan.approveEvery) / plan.approveEvery;
  return Math.sin(Math.PI * clamp(beat * 1.5)) * 0.85;
}
