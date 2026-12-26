import type { Camera, PieceId, RoadId, StageFrame, StageScene } from "../types";
import { arrival, kindRows, leadRows, resultCamera, resultLabels, resultPose, SETUPS, type Mode, type Setup } from "./charts";
import { barrierAt, flowPose, inRack, inTray, minuteAt, weekPose, type FlowPlan } from "./flow";

const YAW = 21;
const wide = (x: number, y: number, span: number, pitch = 40): Camera => ({ x, y, span, yaw: YAW, pitch });
const tall = (x: number, y: number, span: number, pitch = 44): Camera => ({ x, y, span, yaw: 58, pitch });

/** Today: a pile, a person, a keyboard. */
const pile: StageFrame = {
  id: "stapel",
  camera: { wide: wide(-4.4, 1.2, 25), tall: tall(-4, 0.4, 15) },
  pieces: ["shops", "mail", "desk", "erp"],
  roads: ["shops-mail"],
  people: { mehmet: [-1, 1.9], kofi: [16.2, 1.4] },
  settle: 2,
  pose: (index) => inTray(index),
};

const arrivals: StageFrame = {
  id: "eingang",
  camera: arrival.camera,
  settle: 2,
  pose: (index, _, { shape }) => arrival.pose(index, shape),
  labels: ({ shape }) => arrival.labels(shape),
  lines: ({ shape }) => arrival.lines(shape),
};

const kinds: StageFrame = {
  id: "arten",
  camera: kindRows.camera,
  settle: 2,
  pose: (index, _, { shape }) => kindRows.pose(index, shape),
  labels: ({ shape }) => kindRows.labels(shape),
};

const lead = (mode: Mode): StageFrame => ({
  id: `durchlauf-${mode}`,
  camera: leadRows[mode].camera,
  settle: 2,
  pose: (index, _, { shape }) => leadRows[mode].pose(index, shape),
  labels: ({ shape }) => leadRows[mode].labels(shape),
});

/** The week as a film; `params.at` is the position of the slider. */
const week = (mode: Mode): StageFrame => ({
  id: `woche-${mode}`,
  camera: { wide: wide(0, 1.2, 34.5), tall: tall(-1, 0.6, 21) },
  pieces: mode === "today" ? ["shops", "mail", "desk", "erp"] : ["shops", "mail", "claude", "slack", "erp"],
  roads: mode === "today" ? ["shops-mail"] : ["shops-mail", "mail-claude", "claude-slack", "slack-erp"],
  people: mode === "today" ? { mehmet: [-1, 1.9], kofi: [16.2, 1.4] } : { mehmet: [7.6, 1.7], kofi: [16.2, 1.4] },
  settle: 2,
  pose: (index, _, { params }) => weekPose(mode, index, minuteAt(params.at ?? 0)),
});

const result = (setup: Setup): StageFrame => ({
  id: setup,
  camera: resultCamera,
  settle: 2,
  pose: (index, _, { shape }) => resultPose(setup, index, shape),
  labels: ({ shape }) => resultLabels(setup, shape),
});

const firstRun: FlowPlan = { run: 24, every: 0.14, approved: 0, approveFrom: 0, approveEvery: 1, before: 0 };
const approvals: FlowPlan = { run: 24, every: 0.001, approved: 18, approveFrom: 2, approveEvery: 0.42, before: 0 };

const flow = (id: string, plan: FlowPlan, settle: number): StageFrame => ({
  id,
  camera: { wide: wide(1.8, 1, 26.5), tall: tall(0.6, 0.4, 17) },
  pieces: ["shops", "mail", "claude", "slack", "erp"],
  roads: ["shops-mail", "mail-claude", "claude-slack", "slack-erp"],
  people: { mehmet: [7.6, 1.7], kofi: [16.2, 1.4] },
  settle,
  pose: (index, seconds) => flowPose(plan, index, seconds),
  state: (seconds) => ({ barrier: barrierAt(plan, seconds) }),
});

const everything: PieceId[] = ["shops", "mail", "claude", "slack", "erp", "notion", "bigquery", "crm", "ads", "auswertung"];
const everyRoad: RoadId[] = ["shops-mail", "mail-claude", "claude-slack", "slack-erp", "notion-claude", "erp-bigquery", "bigquery-claude", "bigquery-auswertung", "bigquery-crm", "ads-shops", "ads-bigquery"];

/** The whole company as it stands at the end of the course. */
const whole: StageFrame = {
  id: "fertig",
  camera: { wide: wide(0.6, 0.4, 39.5), tall: tall(1.4, -1.6, 37) },
  pieces: everything,
  roads: everyRoad,
  people: { mehmet: [7.6, 1.7], jana: [17.4, -7.2], kofi: [16.2, 1.4] },
  settle: 2.6,
  pose: (index) => (index < 12 ? inTray(index) : { ...inRack(index - 12), tone: "right" }),
  state: () => ({ notes: 1, cards: 1, barrier: 0 }),
};

const RATIO = { wide: 0.54, tall: 1.22 } as const;

/** The result of the 312 mails: also shown on the homepage. */
export const RESULT_SCENE: StageScene = {
  id: "ergebnis",
  ratio: RATIO,
  frames: [pile, ...SETUPS.map(result)],
};

export const SCENES = {
  ergebnis: RESULT_SCENE,
  aufschreiben: { id: "aufschreiben", ratio: RATIO, frames: [pile, week("today"), arrivals, lead("today"), kinds] },
  uebergeben: { id: "uebergeben", ratio: RATIO, frames: [pile, flow("vorbereiten", firstRun, 5.4), flow("freigeben", approvals, 10.6), week("prepared"), lead("prepared")] },
  firma: { id: "firma", ratio: RATIO, frames: [pile, whole] },
} as const satisfies Record<string, StageScene>;

export type SceneId = keyof typeof SCENES;
