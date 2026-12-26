import type { ByShape, Camera, Shape, SlipPose, StageFrame, StageLine } from "../types";
import { jitter, SLIP_COUNT, week } from "./poses";

/** Pictures in which only a few of the slips matter, seen from straight above. */

const flat = (x: number, y: number, span: number): Camera => ({ x, y, span, yaw: 0, pitch: 90 });

const frameLines = (left: number, top: number, right: number, bottom: number): StageLine[] => [
  { from: [left, top, 0], to: [right, top, 0], weight: 2.5 },
  { from: [right, top, 0], to: [right, bottom, 0], weight: 2.5 },
  { from: [right, bottom, 0], to: [left, bottom, 0], weight: 2.5 },
  { from: [left, bottom, 0], to: [left, top, 0], weight: 2.5 },
];

/* ------------------------------------------------------------------ *
 * Ten first orders of new shops: Google claims the first nine, Meta
 * the last seven, so six of them lie in both frames.
 * ------------------------------------------------------------------ */

const NEW_SHOPS = 10;

export const claimedTwice: StageFrame = {
  id: "doppelt",
  camera: { wide: flat(0, 0, 29.5), tall: flat(0, 0, 17) },
  settle: 2,
  pose: (index) => {
    const at = index % 30;
    // Column by column: three for Google only, six for both, one for Meta only.
    const place = { x: (Math.floor(at / 3) - 1.5) * 2.7, y: ((at % 3) - 1) * 3.1, z: 0, scale: 3 };
    return index < NEW_SHOPS ? place : { ...place, x: 0, y: 0, scale: 0.5, show: 0 };
  },
  lines: () => [...frameLines(-5.6, -5.1, 2.7, 4.7), ...frameLines(-2.7, -4.7, 5.6, 5.1)],
  labels: () => [
    { id: "google", at: [-5.6, -6.3, 0], count: 9, text: { de: "meldet Google", en: "reported by Google" }, align: "left", size: "big" },
    { id: "meta", at: [5.6, 6.3, 0], count: 7, text: { de: "meldet Meta", en: "reported by Meta" }, align: "right", size: "big" },
  ],
};

/* ------------------------------------------------------------------ *
 * The weekly look: ten slips drawn at random from all 312.
 * ------------------------------------------------------------------ */

const DRAWN = 10;

/** Nine that are right and one of the two at which Claude asked. */
const drawn = (() => {
  const grades = week.grades["haiku-regeln"];
  const order = Array.from({ length: SLIP_COUNT }, (_, index) => index).sort((a, b) => jitter(a, 5) - jitter(b, 5));
  const right = order.filter((index) => grades[index] === "r").slice(0, DRAWN - 1);
  return [...right, grades.indexOf("o")].sort((a, b) => a - b);
})();

const SAMPLE: ByShape<{ readonly columns: number; readonly step: readonly [number, number]; readonly scale: number; readonly perRow: number; readonly big: number; readonly gap: number }> = {
  wide: { columns: 39, step: [0.7, 0.92], scale: 1, perRow: 10, big: 2.9, gap: 3.6 },
  tall: { columns: 26, step: [0.62, 0.8], scale: 0.86, perRow: 5, big: 3.1, gap: 3.1 },
};

function sample(shape: Shape) {
  const { columns, step, scale, perRow, big, gap } = SAMPLE[shape];
  const rows = Math.ceil(SLIP_COUNT / columns);
  const width = columns * step[0];
  const left = -width / 2;
  const foot = rows * step[1];
  const tall = big * 0.8 + 0.7;
  return {
    left,
    foot,
    gap,
    height: foot + gap + Math.ceil(DRAWN / perRow) * tall,
    pose: (index: number): SlipPose => {
      const order = drawn.indexOf(index);
      if (order < 0) return { x: left + ((index % columns) + 0.5) * step[0], y: (Math.floor(index / columns) + 0.5) * step[1], z: 0, scale };
      const column = order % perRow;
      return {
        x: left + big * 0.3 + (column * (width - big * 0.6)) / (perRow - 1),
        y: foot + gap + Math.floor(order / perRow) * tall + big * 0.4,
        z: 0,
        scale: big,
        tone: week.grades["haiku-regeln"][index] === "r" ? "right" : "open",
      };
    },
  };
}

const samples = { wide: sample("wide"), tall: sample("tall") };

export const tenOfWeek: StageFrame = {
  id: "zehn",
  camera: { wide: flat(0, samples.wide.height / 2 - 0.9, 30.5), tall: flat(0, samples.tall.height / 2 - 1.4, 22.8) },
  settle: 2,
  pose: (index, _, { shape }) => samples[shape].pose(index),
  labels: ({ shape }) => [
    { id: "all", at: [samples[shape].left, -1.4, 0], count: SLIP_COUNT, text: { de: "in der Woche", en: "in the week" }, align: "left", size: "big" },
    { id: "ten", at: [samples[shape].left, samples[shape].foot + samples[shape].gap - 1.4, 0], count: DRAWN, text: { de: "liest Mehmet nach", en: "Mehmet reads again" }, align: "left", size: "big" },
  ],
};

/* ------------------------------------------------------------------ *
 * A hundred companies, one slip each. The last nine carry a tick.
 * ------------------------------------------------------------------ */

const COMPANIES = 100;
const WITHOUT_EFFECT = 91;

export const hundred: StageFrame = {
  id: "hundert",
  camera: { wide: flat(0, 0, 35), tall: flat(0, 0, 18.4) },
  settle: 2,
  pose: (index, _, { shape }) => {
    const [dx, dy, scale] = shape === "wide" ? [1.12, 1.45, 1.5] : [1.02, 1.32, 1.36];
    const at = index % COMPANIES;
    const place = { x: ((at % 10) - 4.5) * dx, y: (Math.floor(at / 10) - 4.5) * dy, z: 0, scale };
    return index < COMPANIES ? { ...place, tone: at < WITHOUT_EFFECT ? "paper" : "right" } : { ...place, show: 0 };
  },
  labels: ({ shape }) => {
    const [left, top, bottom] = shape === "wide" ? [-5.6, -8.3, 8.3] : [-5.1, -7.5, 7.5];
    return [
      { id: "ohne", at: [left, top, 0], count: WITHOUT_EFFECT, text: { de: "keine Wirkung", en: "no effect" }, align: "left", size: "big" },
      { id: "mit", at: [-left, bottom, 0], count: COMPANIES - WITHOUT_EFFECT, text: { de: "eine Wirkung", en: "an effect" }, align: "right", size: "big" },
    ];
  },
};
