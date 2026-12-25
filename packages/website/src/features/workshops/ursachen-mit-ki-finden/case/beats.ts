/**
 * The W07 beats, the red line of deck, kit and demo, on the case "Sivec Outdoor": the visitor picks the
 * layer where the cause sits and a number that would rule the suspect out, reads the change log and the day
 * the drop began, tests five suspects, slides the new courier tariff over the orders until the line breaks,
 * calls the day Austria must fall before its data is uncovered, names two sources of their own firm, drags the
 * morning briefing through the sample period until a briefing shows an alert (and takes the courier data
 * away to see the data status raise one), and takes an example briefing and the kit home. Plain data, both
 * languages, importable from client code. The kit ships in two editions with the same data paths, so the
 * beats name no single kitFile.
 */

import type { Beat } from "@/features/workshops/demos/lib/demo-beats";

export type BeatId = "verdacht" | "zeitachse" | "bohren" | "verbinden" | "oesterreich" | "eigene-quellen" | "morgen-check" | "digest";

/** How long the strata take to fill and their row counts to run up when the first beat opens. */
export const FILL_SECONDS = 0.9;
/** How long the change-log pins take to drop onto the time axis. */
export const PINS_SECONDS = 1.2;
/** How long a borehole takes to reach its stratum. */
export const DRILL_SECONDS = 1.4;
/** How long the courier root takes to draw across the boundary. */
export const ROOT_SECONDS = 1.2;
/** How long the seal takes to open after the visitor has set a day. */
export const SEAL_SECONDS = 1.2;
/** How long the stake's pen takes to write the mornings up to the first one shown. */
export const PEN_SECONDS = 1.2;
/** How long the envelope takes to rise from the stake. */
export const ENVELOPE_SECONDS = 1.4;

export const BEATS: readonly Beat[] = [
  {
    id: "verdacht",
    kind: "commit",
    seconds: FILL_SECONDS,
    label: { de: "Verdacht", en: "Suspect" },
    step: {
      de: "Du wählst die Schicht, in der du die Ursache vermutest, und eine Zahl, die deinen Verdacht ausschließen würde.",
      en: "You pick the layer where you expect the cause and one number that would rule your suspect out.",
    },
  },
  {
    id: "zeitachse",
    kind: "reveal",
    seconds: PINS_SECONDS,
    label: { de: "Zeitachse", en: "Timeline" },
    step: { de: "Du siehst, wann der Einbruch begann und was in der Änderungsliste steht.", en: "You see when the drop began and what the change log holds." },
    nextName: { de: "die Zeitachse", en: "the timeline" },
  },
  {
    id: "bohren",
    kind: "tool",
    seconds: DRILL_SECONDS,
    label: { de: "Testen", en: "Test" },
    step: { de: "Du testest einen Verdächtigen in seiner Schicht und siehst, ob der Verdacht hält.", en: "You test a suspect in its layer and see whether it holds." },
    nextName: { de: "die Tests", en: "the tests" },
  },
  {
    id: "verbinden",
    kind: "apply",
    seconds: ROOT_SECONDS,
    label: { de: "Verknüpfen", en: "Link" },
    step: {
      de: "Du schiebst den neuen Kurier-Tarif über die Bestellungen, bis die Linie bricht.",
      en: "You slide the new courier tariff over the orders until the line breaks.",
    },
    nextName: { de: "das Verknüpfen", en: "linking the sources" },
  },
  {
    id: "oesterreich",
    kind: "apply",
    seconds: 0,
    label: { de: "Österreich", en: "Austria" },
    step: { de: "Du legst den Tag für Österreich fest, dann deckst du die Daten auf.", en: "You set the day for Austria, then you uncover its data." },
    nextName: { de: "Österreich", en: "Austria" },
  },
  {
    id: "eigene-quellen",
    kind: "own",
    seconds: 0,
    label: { de: "Eigene Quellen", en: "Your sources" },
    step: {
      de: "Du wählst zwei Quellen deiner Firma, die du zuerst verknüpfen würdest, und eine Änderung, die du ab jetzt in die Änderungsliste einträgst. Nichts verlässt die Seite.",
      en: "You pick two sources of your company you would link first and one change you will enter in the change log from now on. Nothing leaves the page.",
    },
    nextName: { de: "deine Quellen", en: "your sources" },
  },
  {
    id: "morgen-check",
    kind: "apply",
    seconds: PEN_SECONDS,
    label: { de: "Morgenbriefing", en: "Morning briefing" },
    step: {
      de: "Du ziehst den Tag über die Morgen, siehst, wann ein Briefing einen Alarm meldet, und gehst dem Alarm nach.",
      en: "You drag the day across the mornings, see when a briefing shows an alert, and dig into it.",
    },
    nextName: { de: "das Morgenbriefing", en: "the morning briefing" },
  },
  {
    id: "digest",
    kind: "takehome",
    seconds: ENVELOPE_SECONDS,
    label: { de: "Beispielbriefing", en: "Example briefing" },
    step: { de: "Du siehst ein Beispiel-Briefing vom 4.11. und nimmst das Kit und den Briefing-Satz mit.", en: "You see an example briefing of 4 Nov and take the kit and the briefing sentence home." },
    nextName: { de: "das Beispiel-Briefing", en: "the example briefing" },
  },
];

/** Minutes per scene; their sum is the demo's minutes in demos.ts. */
export const SCENE_MINUTES: Readonly<Record<BeatId, number>> = {
  verdacht: 1,
  zeitachse: 1,
  bohren: 1.5,
  verbinden: 1.5,
  oesterreich: 1.5,
  "eigene-quellen": 1,
  "morgen-check": 1,
  digest: 0.5,
};
