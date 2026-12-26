import type { Locale } from "@/lib/i18n/locale";

import type { ByShape, Camera, Shape, SlipPose, StageLabel, StageLine, Tone } from "../types";
import { RATIO } from "../framing";
import { week } from "./poses";

/**
 * Charts made of the 312 slips themselves. They lie flat on the board, and
 * the camera looks straight down on them. One slip is always one order.
 */

type Text = Readonly<Record<Locale, string>>;

const flat = (x: number, y: number, span: number): Camera => ({ x, y, span, yaw: 0, pitch: 90 });

const count = (value: number): Text => ({ de: String(value), en: String(value) });

/* ------------------------------------------------------------------ *
 * Results: right, asked, wrong and missing in four fixed fields.
 * ------------------------------------------------------------------ */

export const SETUPS = ["haiku-liste", "opus-liste", "haiku-wissen", "haiku-regeln"] as const;
export type Setup = (typeof SETUPS)[number];
export type Outcome = "r" | "o" | "w" | "m";

export const gradesOf = (setup: Setup) => week.grades[setup];

export function totals(setup: Setup): Record<Outcome, number> {
  const result = { r: 0, o: 0, w: 0, m: 0 };
  for (const grade of gradesOf(setup)) result[grade as Outcome] += 1;
  return result;
}

// Slips that are right in every setup come first, so they keep their place
// and only the ones that change have to move.
const steady = week.ids
  .map((_, index) => index)
  .sort((a, b) => {
    const trouble = (index: number) => SETUPS.filter((setup) => gradesOf(setup)[index] !== "r").length;
    return trouble(a) - trouble(b) || a - b;
  });

const ranks = new Map<Setup, readonly number[]>(
  SETUPS.map((setup) => {
    const next = { r: 0, o: 0, w: 0, m: 0 };
    const rank: number[] = [];
    for (const index of steady) rank[index] = next[gradesOf(setup)[index] as Outcome]++;
    return [setup, rank];
  }),
);

const FIELDS: ByShape<Record<Outcome, { x: number; y: number; columns: number }> & { step: readonly [number, number]; scale: number }> = {
  wide: {
    r: { x: -15.9, y: -5.2, columns: 22 },
    o: { x: 1.6, y: -5.2, columns: 5 },
    w: { x: 7, y: -5.2, columns: 5 },
    m: { x: 12, y: -5.2, columns: 5 },
    step: [0.7, 0.92],
    scale: 1,
  },
  tall: {
    r: { x: -7.9, y: -4.9, columns: 32 },
    o: { x: -7.9, y: 4.8, columns: 12 },
    w: { x: -0.7, y: 4.8, columns: 11 },
    m: { x: 5.6, y: 4.8, columns: 6 },
    step: [0.51, 0.68],
    scale: 0.74,
  },
};

export const resultCamera: ByShape<Camera> = { wide: flat(-0.4, 0, 34), tall: flat(0, 0.7, 17.4) };

export function resultPose(setup: Setup, index: number, shape: Shape): SlipPose {
  const fields = FIELDS[shape];
  const grade = gradesOf(setup)[index] as Outcome;
  const rank = ranks.get(setup)![index]!;
  const field = fields[grade];
  return {
    x: field.x + (rank % field.columns) * fields.step[0],
    y: field.y + Math.floor(rank / field.columns) * fields.step[1],
    z: 0,
    scale: fields.scale,
    tone: OUTCOME_TONES[grade],
    show: grade === "m" ? 0.98 : 1,
  };
}

const OUTCOME_NAMES: Record<Outcome, Text> = {
  r: { de: "richtig", en: "right" },
  o: { de: "nachgefragt", en: "asked" },
  w: { de: "falsch", en: "wrong" },
  m: { de: "fehlen", en: "missing" },
};

export function resultLabels(setup: Setup, shape: Shape): StageLabel[] {
  const sums = totals(setup);
  const fields = FIELDS[shape];
  return (["r", "o", "w", "m"] as const).flatMap((outcome) => {
    const field = fields[outcome];
    const left = field.x - 0.3 * fields.scale;
    if (outcome === "m" && sums.m === 0) return [];
    return [
      { id: outcome, at: [left, field.y - (shape === "wide" ? 1.7 : 1.35), 0], count: sums[outcome], text: OUTCOME_NAMES[outcome], align: "left", size: "big" },
    ] satisfies StageLabel[];
  });
}

/* ------------------------------------------------------------------ *
 * Rows of slips, one row per group: the bar is made of the orders.
 * ------------------------------------------------------------------ */

export interface Group {
  readonly id: string;
  readonly text: Text;
}

export interface Rows {
  readonly pose: (index: number, shape: Shape) => SlipPose;
  readonly labels: (shape: Shape) => StageLabel[];
  readonly camera: ByShape<Camera>;
}

export function rowsOf(groups: readonly Group[], groupOf: (index: number) => string, tone: (index: number) => Tone = () => "paper"): Rows {
  const members = new Map<string, number[]>(groups.map((group) => [group.id, []]));
  week.ids.forEach((_, index) => members.get(groupOf(index))!.push(index));

  const build = (shape: Shape) => {
    const wide = shape === "wide";
    const perRow = wide ? 42 : 40;
    const step = wide ? ([0.62, 0.84] as const) : ([0.41, 0.56] as const);
    const scale = wide ? 0.9 : 0.6;
    const left = wide ? -9.6 : -8;
    const poses: SlipPose[] = [];
    const labels: StageLabel[] = [];
    let y = 0;
    for (const group of groups) {
      const list = members.get(group.id)!;
      const top = y;
      list.forEach((index, order) => {
        poses[index] = {
          x: left + (order % perRow) * step[0],
          y: top + Math.floor(order / perRow) * step[1],
          z: 0,
          scale,
          tone: tone(index),
        };
      });
      let rows = Math.max(1, Math.ceil(list.length / perRow));
      if (wide) {
        labels.push({ id: group.id, at: [left - 0.9, top, 0], text: group.text, align: "right", size: "note" });
        labels.push({ id: `${group.id}-count`, at: [left + (Math.min(perRow, Math.max(1, list.length)) - 1) * step[0] + 0.7, top, 0], text: count(list.length), align: "left", size: "name" });
      } else {
        // Number and name continue the last row of slips, or start a new one.
        const inLast = list.length % perRow || perRow;
        const room = inLast <= perRow - 15;
        if (!room) rows += 1;
        labels.push({ id: group.id, at: [room ? left + inLast * step[0] + 0.05 : left - 0.2, top + (rows - 1) * step[1] + (room ? 0 : 0.1), 0], count: list.length, text: group.text, align: "left", size: "note" });
      }
      y += rows * step[1] + (wide ? 0.62 : 0.52);
    }
    return { poses, labels, height: y, middle: (wide ? y - 0.62 : y - 0.52) / 2 - step[1] / 2 };
  };
  const built = { wide: build("wide"), tall: build("tall") };
  return {
    pose: (index, shape) => built[shape].poses[index]!,
    labels: (shape) => built[shape].labels,
    camera: { wide: flat(0.4, built.wide.middle, 38), tall: flat(0, built.tall.middle, Math.max(17.4, built.tall.height / RATIO.tall)) },
  };
}

export const KIND_GROUPS: readonly Group[] = [
  { id: "klar", text: { de: "alles steht drin", en: "everything is there" } },
  { id: "name", text: { de: "Name statt Nummer", en: "name, no number" } },
  { id: "karton", text: { de: "Karton statt Stück", en: "boxes, not pieces" } },
  { id: "auslauf", text: { de: "Artikel ist ersetzt", en: "article replaced" } },
  { id: "gewohnheit", text: { de: "„wie immer“", en: "“the usual”" } },
  { id: "luecke", text: { de: "Angabe fehlt", en: "detail missing" } },
  { id: "adresse", text: { de: "andere Adresse", en: "other address" } },
  { id: "andere", text: { de: "keine Bestellung", en: "not an order" } },
  { id: "falle", text: { de: "versteckte Anweisung", en: "hidden instruction" } },
];

const OUTCOME_TONES: Record<Outcome, Tone> = { r: "right", o: "open", w: "wrong", m: "paper" };

export const kindRows = rowsOf(KIND_GROUPS, (index) => week.kinds[index]!);

/** The same rows with the marks of a setup: which kind of mail goes wrong. */
export const kindRowsOf = (setup: Setup): Rows =>
  rowsOf(KIND_GROUPS, (index) => week.kinds[index]!, (index) => OUTCOME_TONES[gradesOf(setup)[index] as Outcome]);

export type Mode = "today" | "prepared";

const LEAD_GROUPS: readonly Group[] = [
  { id: "1", text: { de: "in unter 1 Stunde", en: "in under 1 hour" } },
  { id: "2", text: { de: "nach 1 bis 2 Stunden", en: "after 1 to 2 hours" } },
  { id: "4", text: { de: "nach 2 bis 4 Stunden", en: "after 2 to 4 hours" } },
  { id: "10", text: { de: "nach 4 bis 10 Stunden", en: "after 4 to 10 hours" } },
  { id: "24", text: { de: "am nächsten Tag", en: "the next day" } },
  { id: "99", text: { de: "nach dem Wochenende", en: "after the weekend" } },
];

export const leadHours = (mode: Mode, index: number) => (week[mode][index]![1]! - week.arrival[index]!) / 60;

const leadGroup = (mode: Mode) => (index: number) => {
  const hours = leadHours(mode, index);
  return LEAD_GROUPS.find((group) => hours < Number(group.id))!.id;
};

export const leadRows: Record<Mode, Rows> = {
  today: rowsOf(LEAD_GROUPS, leadGroup("today")),
  prepared: rowsOf(LEAD_GROUPS, leadGroup("prepared"), () => "draft"),
};

/* ------------------------------------------------------------------ *
 * Arrival: every slip stands in the hour in which its mail came in.
 * ------------------------------------------------------------------ */

const DAYS: readonly Text[] = [
  { de: "Montag", en: "Monday" },
  { de: "Dienstag", en: "Tuesday" },
  { de: "Mittwoch", en: "Wednesday" },
  { de: "Donnerstag", en: "Thursday" },
  { de: "Freitag", en: "Friday" },
];

function arrivalLayout(shape: Shape) {
  const wide = shape === "wide";
  // Night and evening share the first and last column of a day.
  const width = wide ? 1 : 2;
  const first = 7;
  const last = 18;
  const columns = Math.floor((last - first) / width) + 1;
  const step = wide ? ([0.58, 0.8] as const) : ([0.4, 0.54] as const);
  const gap = wide ? 0.62 : 0.3;
  const total = 5 * columns * step[0] + 4 * gap;
  const filled = new Map<number, number>();
  const poses = week.arrival.map((minute) => {
    const day = Math.floor(minute / 1440);
    const hour = Math.min(last, Math.max(first, Math.floor((minute % 1440) / 60)));
    const column = Math.floor((hour - first) / width);
    const key = day * 100 + column;
    const level = filled.get(key) ?? 0;
    filled.set(key, level + 1);
    return {
      x: -total / 2 + day * (columns * step[0] + gap) + (column + 0.5) * step[0],
      y: -level * step[1],
      z: 0,
      scale: wide ? 0.84 : 0.58,
    } satisfies SlipPose;
  });
  const dayWidth = columns * step[0];
  const start = (day: number) => -total / 2 + day * (dayWidth + gap);
  const labels: StageLabel[] = DAYS.map((text, day) => ({
    id: `day-${day}`,
    at: [start(day) + dayWidth / 2, step[1] * 0.5 + (wide ? 0.95 : 0.85), 0],
    text: wide ? text : { de: text.de.slice(0, 2), en: text.en.slice(0, 3) },
    size: "name",
  }));
  const lines: StageLine[] = DAYS.map((_, day) => ({
    from: [start(day), step[1] * 0.62, 0],
    to: [start(day) + dayWidth, step[1] * 0.62, 0],
    weight: 2,
  }));
  const highest = Math.max(...filled.values());
  return { poses, labels, lines, middle: (-highest * step[1]) / 2 + 0.7 };
}

const arrivals = { wide: arrivalLayout("wide"), tall: arrivalLayout("tall") };

export const arrival = {
  pose: (index: number, shape: Shape): SlipPose => arrivals[shape].poses[index]!,
  labels: (shape: Shape): readonly StageLabel[] => arrivals[shape].labels,
  lines: (shape: Shape): readonly StageLine[] => arrivals[shape].lines,
  camera: { wide: flat(0, arrivals.wide.middle, 39), tall: flat(0, arrivals.tall.middle, 15.8) } satisfies ByShape<Camera>,
};

/* ------------------------------------------------------------------ *
 * Shops: one column per shop, every order of the week in its column.
 * ------------------------------------------------------------------ */

const shopOrder = (() => {
  const orders = Array.from({ length: 40 }, () => 0);
  for (const shop of week.shops) orders[shop]! += 1;
  const sorted = orders.map((_, shop) => shop).sort((a, b) => orders[b]! - orders[a]! || a - b);
  const place: number[] = [];
  sorted.forEach((shop, order) => (place[shop] = order));
  return place;
})();

function shopLayout(shape: Shape) {
  const wide = shape === "wide";
  const step = wide ? ([0.86, 0.94] as const) : ([0.335, 0.46] as const);
  const filled = new Map<number, number>();
  const poses = week.shops.map((shop) => {
    const column = shopOrder[shop]!;
    const level = filled.get(shop) ?? 0;
    filled.set(shop, level + 1);
    return { x: (column - 19.5) * step[0], y: -level * step[1], z: 0, scale: wide ? 1.05 : 0.5 } satisfies SlipPose;
  });
  const half = 20 * step[0];
  const lines: StageLine[] = [{ from: [-half, step[1] * 0.62, 0], to: [half, step[1] * 0.62, 0], weight: 2 }];
  const low = step[1] * 0.62 + (wide ? 1 : 0.8);
  const labels: StageLabel[] = [
    { id: "most", at: [-half, low, 0], text: { de: "14 Bestellungen", en: "14 orders" }, align: "left", size: "note" },
    { id: "least", at: [half, low, 0], text: { de: "4 Bestellungen", en: "4 orders" }, align: "right", size: "note" },
  ];
  return { poses, lines, labels, middle: -13 * step[1] / 2 + 0.6 };
}

const shopLayouts = { wide: shopLayout("wide"), tall: shopLayout("tall") };

export const shopColumns = {
  pose: (index: number, shape: Shape): SlipPose => shopLayouts[shape].poses[index]!,
  labels: (shape: Shape): readonly StageLabel[] => shopLayouts[shape].labels,
  lines: (shape: Shape): readonly StageLine[] => shopLayouts[shape].lines,
  camera: { wide: flat(0, shopLayouts.wide.middle, 38), tall: flat(0, shopLayouts.tall.middle, 14.4) } satisfies ByShape<Camera>,
};
