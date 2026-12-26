import type { PieceId, RoadId, SlipPose, StageFrame, StageScene } from "../types";
import { boardView, RATIO } from "../framing";
import { REPORT_BARS } from "../pieces";
import { bestCustomer } from "./best-customer";
import { arrival, kindRows, kindRowsOf, leadRows, resultCamera, resultLabels, resultPose, SETUPS, shopColumns, type Mode, type Setup } from "./charts";
import { claimedTwice, hundred, tenOfWeek } from "./picked";
import { barrierAt, flowPose, inRack, inTray, minuteAt, weekPose, type FlowPlan } from "./flow";

/** Pieces and roads of the company before the last lessons add to it. */
const LINE: PieceId[] = ["shops", "mail", "claude", "slack", "erp"];
const LINE_ROADS: RoadId[] = ["shops-mail", "mail-claude", "claude-slack", "slack-erp"];
const TEAM = { mehmet: [7.6, 1.7], kofi: [16.2, 1.4] } as const;

/** Most orders lie in the stock system, a few still in the inbox. */
const mostlyDone = (pieces: readonly PieceId[]) => (index: number): SlipPose => {
  if (index >= 12) return { ...inRack(index - 12), tone: "right" };
  return pieces.includes("mail") ? inTray(index) : { ...inTray(index), show: 0 };
};

/** Today: a pile, a person, a keyboard. */
const pile: StageFrame = {
  id: "stapel",
  camera: boardView(["shops", "mail", "desk"]),
  pieces: ["shops", "mail", "desk"],
  roads: ["shops-mail"],
  people: { mehmet: [-1, 1.9] },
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
  camera: boardView(mode === "today" ? ["shops", "mail", "desk", "erp"] : LINE),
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

const rubberStamp: FlowPlan = { run: 40, every: 0.001, approved: 40, approveFrom: 2, approveEvery: 0.1, before: 0 };

const flow = (id: string, plan: FlowPlan, settle: number): StageFrame => ({
  id,
  camera: boardView(["mail", "claude", "slack", "erp"]),
  pieces: ["mail", "claude", "slack", "erp"],
  roads: ["mail-claude", "claude-slack", "slack-erp"],
  people: { mehmet: [7.6, 1.7], kofi: [16.2, 1.4] },
  settle,
  pose: (index, seconds) => flowPose(plan, index, seconds),
  state: (seconds) => ({ barrier: barrierAt(plan, seconds) }),
});

const everything: PieceId[] = ["shops", "mail", "claude", "slack", "erp", "notion", "bigquery", "crm", "ads", "auswertung"];
const everyRoad: RoadId[] = ["shops-mail", "mail-claude", "claude-slack", "slack-erp", "notion-claude", "erp-bigquery", "bigquery-claude", "bigquery-auswertung", "bigquery-crm", "ads-shops", "ads-bigquery"];

/** Far enough away for the whole company. */
const FAR = boardView(everything, 0.09);

/** The whole company as it stands at the end of the course. */
const whole: StageFrame = {
  id: "fertig",
  camera: FAR,
  pieces: everything,
  roads: everyRoad,
  people: { mehmet: [7.6, 1.7], jana: [13, -11.4], kofi: [16.2, 1.4] },
  settle: 2.6,
  pose: mostlyDone(["mail"]),
  state: () => ({ notes: 1, cards: 1, barrier: 0 }),
};

/** Claude in front of the pile; `notes` says how full the shelf in Notion is. */
const shelf = (id: string, notes: number): StageFrame => ({
  id,
  camera: boardView(["mail", "claude", "notion"]),
  pieces: ["mail", "claude", "notion"],
  roads: ["mail-claude", "notion-claude"],
  people: notes > 0 ? { mehmet: [-3, -4.9] } : {},
  settle: 2.4,
  pose: (index) => inTray(index),
  state: (seconds) => ({ notes: notes * Math.min(1, seconds / 2.2) }),
});

/** The company with a choice of pieces; `focus` says which ones fill the picture. */
const company = (
  id: string,
  pieces: readonly PieceId[],
  roads: readonly RoadId[],
  { focus = pieces, ...more }: Partial<StageFrame> & { readonly focus?: readonly PieceId[] } = {},
): StageFrame => ({
  id,
  camera: focus === everything ? FAR : boardView(focus),
  pieces,
  roads,
  people: TEAM,
  settle: 2.4,
  pose: mostlyDone(pieces),
  state: () => ({ notes: 1, cards: 1 }),
  ...more,
});

const columns = (id: string): StageFrame => ({
  id,
  camera: shopColumns.camera,
  settle: 2,
  pose: (index, _, { shape }) => shopColumns.pose(index, shape),
  labels: ({ shape }) => shopColumns.labels(shape),
  lines: ({ shape }) => shopColumns.lines(shape),
});

const graded = (setup: Setup): StageFrame => {
  const rows = kindRowsOf(setup);
  return {
    id: `arten-${setup}`,
    camera: rows.camera,
    settle: 2,
    pose: (index, _, { shape }) => rows.pose(index, shape),
    labels: ({ shape }) => rows.labels(shape),
  };
};

const grow = (seconds: number, over = 2) => Math.min(1, seconds / over);
const reportGrows = (seconds: number) => ({ bars: REPORT_BARS.map((bar, i) => bar * grow(seconds - 0.8 - i * 0.12, 0.7)) });
const JANA_READS = { jana: [17.9, -9.4], kofi: [16.2, 1.4] } as const;

/** The result of the 312 mails: also shown on the homepage. */
export const RESULT_SCENE: StageScene = {
  id: "ergebnis",
  ratio: RATIO,
  frames: [pile, ...SETUPS.map(result)],
};

/** Claude is gone and Mehmet types again. */
const switchedOff = company("aus", ["shops", "mail", "desk", "erp"], ["shops-mail"], { people: { mehmet: [-1, 1.9], kofi: [16.2, 1.4] } });

/**
 * One scene per lesson. The comment behind a frame is the number a lesson
 * uses in `frame`.
 */
export const SCENES = {
  ergebnis: RESULT_SCENE,
  firma: { id: "firma", ratio: RATIO, frames: [pile, whole] },
  // The course page: the finished company, then one picture per step.
  kurs: {
    id: "kurs",
    ratio: RATIO,
    frames: [
      whole, // 0 where the course ends
      pile, // 1 write down
      company("geordnet", ["shops", "mail", "desk", "erp", "notion", "bigquery"], ["shops-mail", "erp-bigquery"], { people: { mehmet: [-1, 1.9], kofi: [16.2, 1.4] } }), // 2 put in order
      company("uebergeben", [...LINE, "notion", "bigquery", "crm", "ads"], everyRoad.filter((road) => road !== "bigquery-auswertung"), { focus: everything }), // 3 hand over
      result("haiku-regeln"), // 4 check
      whole, // 5 run it
    ],
  },
  // The presentation for a leadership team, one picture per slide.
  vortrag: {
    id: "vortrag",
    ratio: RATIO,
    frames: [
      whole, // 0 title
      hundred, // 1 a hundred companies
      pile, // 2 one week of orders
      lead("today"), // 3 how long they lie
      shelf("leer", 0), // 4 Claude and an empty shelf
      result("opus-liste"), // 5 the big model
      shelf("voll", 1), // 6 the shelf fills up
      result("haiku-regeln"), // 7 the small model with knowledge and rules
      company("verbunden", [...LINE, "notion", "ads", "bigquery"], [...LINE_ROADS, "notion-claude", "ads-shops", "erp-bigquery", "ads-bigquery"], { focus: everything }), // 8 the figures in one place
      flow("freigeben", approvals, 10.6), // 9 Mehmet approves one by one
      lead("prepared"), // 10 how long they lie now
      bestCustomer, // 11 the own CRM
      claimedTwice, // 12 the ads
      flow("durchwinken", rubberStamp, 8), // 13 the barrier stays open
      tenOfWeek, // 14 the weekly look
      switchedOff, // 15 without Claude
      company("anfang", ["mail", "claude", "slack", "erp", "notion", "bigquery"], ["mail-claude", "claude-slack", "slack-erp", "notion-claude", "bigquery-claude", "erp-bigquery"]), // 16 what the start costs
      { ...switchedOff, id: "stufe-1", camera: FAR }, // 17 to 20 the four stages
      company("stufe-2", ["shops", "mail", "claude", "erp", "notion"], ["shops-mail", "notion-claude"], { focus: everything, people: { mehmet: [-3, -4.9], kofi: [16.2, 1.4] } }),
      company("stufe-3", [...LINE, "notion", "bigquery"], [...LINE_ROADS, "notion-claude", "erp-bigquery", "bigquery-claude"], { focus: everything }),
      whole,
      pile, // 21 the first workflow
    ],
  },
  aufschreiben: {
    id: "aufschreiben",
    ratio: RATIO,
    frames: [
      pile, // 0 the pile in the inbox, Mehmet at his desk
      week("today"), // 1 film of the week, needs the slider "today"
      arrivals, // 2 arrival by hour
      lead("today"), // 3 how long the orders lie
      kinds, // 4 what is missing in the mails
    ],
  },
  wissen: {
    id: "wissen",
    ratio: RATIO,
    frames: [
      shelf("leer", 0), // 0 Claude, the pile and an empty shelf
      result("haiku-liste"), // 1 to 2 results with the article list only
      result("opus-liste"),
      shelf("voll", 1), // 3 the shelf in Notion fills up
      result("haiku-wissen"), // 4 with knowledge
      result("haiku-regeln"), // 5 with rules
    ],
  },
  daten: {
    id: "daten",
    ratio: RATIO,
    frames: [
      company("getrennt", [...LINE, "notion", "ads"], [...LINE_ROADS, "notion-claude", "ads-shops"], { focus: everything }), // 0 systems that do not know each other
      company("verbunden", [...LINE, "notion", "ads", "bigquery"], [...LINE_ROADS, "notion-claude", "ads-shops", "erp-bigquery", "ads-bigquery"], { focus: everything }), // 1 BigQuery and its roads
      columns("laeden"), // 2 the orders as rows of a table, one column per shop
      company("bericht", ["erp", "bigquery", "auswertung"], ["erp-bigquery", "bigquery-auswertung"], { camera: boardView(["erp", "bigquery", "auswertung"], 0.2), people: JANA_READS, state: reportGrows }), // 3 the own report grows
      company("frage", ["claude", "slack", "erp", "bigquery", "auswertung"], ["bigquery-claude", "claude-slack", "erp-bigquery", "bigquery-auswertung"], { camera: boardView(["claude", "slack", "erp", "bigquery", "auswertung"], 0.17), people: { ...TEAM, ...JANA_READS } }), // 4 Claude asks the database
    ],
  },
  freigabe: {
    id: "freigabe",
    ratio: RATIO,
    frames: [
      pile, // 0 today
      flow("vorbereiten", firstRun, 5.4), // 1 Claude prepares, everything stops at the barrier
      flow("freigeben", approvals, 10.6), // 2 Mehmet approves one by one
      flow("durchwinken", rubberStamp, 8), // 3 the barrier stays open
      week("prepared"), // 4 film of the week, needs the slider "prepared"
      lead("prepared"), // 5 how long the orders lie now
    ],
  },
  crm: {
    id: "crm",
    ratio: RATIO,
    frames: [
      company("ohne", [...LINE, "bigquery"], [...LINE_ROADS, "erp-bigquery", "bigquery-claude"]), // 0 without a CRM
      bestCustomer, // 1 mails per shop, the most frequent and the best customer marked
      company("leer", ["claude", "slack", "erp", "bigquery", "crm"], ["claude-slack", "slack-erp", "erp-bigquery", "bigquery-crm"], { focus: ["erp", "bigquery", "crm"], state: () => ({ cards: 0 }) }), // 2 an empty table
      company("voll", ["claude", "slack", "crm"], ["claude-slack"], { pose: (index) => ({ ...inRack(index), show: 0 }), state: (seconds) => ({ cards: grow(seconds - 0.8) }), people: { mehmet: TEAM.mehmet, jana: [8.2, 8.6] } }), // 3 a card for every shop
    ],
  },
  werbung: {
    id: "werbung",
    ratio: RATIO,
    frames: [
      company("anzeigen", ["shops", "mail", "ads"], ["shops-mail", "ads-shops"], { people: {}, pose: (index) => inTray(index) }), // 0 ads bring new shops
      company("kosten", [...LINE, "ads", "bigquery"], [...LINE_ROADS, "ads-shops", "erp-bigquery", "ads-bigquery"]), // 1 what ads cost meets what is sold
      columns("neue"), // 2 orders per shop
      company("vorschlag", ["claude", "slack", "bigquery", "erp", "ads"], ["bigquery-claude", "claude-slack", "erp-bigquery", "ads-bigquery"], { people: { jana: [7.6, 1.7], kofi: [16.2, 1.4] } }), // 3 Claude proposes, Jana decides
      claimedTwice, // 4 ten new shops, six of them claimed by Google and Meta
    ],
  },
  testen: {
    id: "testen",
    ratio: RATIO,
    frames: [
      kinds, // 0 the kinds of mails
      graded("haiku-liste"), // 1 which kinds go wrong with the article list
      graded("haiku-wissen"), // 2 with knowledge
      graded("haiku-regeln"), // 3 with rules
      lead("today"), // 4 how long orders lie today
      lead("prepared"), // 5 how long they lie when Claude prepares
    ],
  },
  betrieb: {
    id: "betrieb",
    ratio: RATIO,
    frames: [
      whole, // 0 the whole company
      switchedOff, // 1 Claude is switched off, Mehmet types again
      company("an", LINE, LINE_ROADS), // 2 and on again
      whole, // 3
      tenOfWeek, // 4 ten slips drawn from the 312 for the weekly look
    ],
  },
} as const satisfies Record<string, StageScene>;

export type SceneId = keyof typeof SCENES;
