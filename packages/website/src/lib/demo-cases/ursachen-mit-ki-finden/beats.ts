/**
 * The W07 beats, the red line of deck, kit and demo, on the case "Sivec Outdoor": the visitor picks the
 * layer where the cause sits and a number that would prove them wrong, reads the change log and the day
 * the drop began, drills into five suspects, slides the courier row over the orders until the line breaks,
 * calls the day Austria must fall before the seal opens, names two sources of their own firm, drags the
 * morning check through the sample period until the digest raises an alarm (and takes the courier export
 * away to see the data health raise one), and takes the digest and the kit home. Plain data, both
 * languages, importable from client code. The kit ships in two editions with the same data paths, so the
 * beats name no single kitFile.
 */

import type { Beat } from "@/lib/demo-beats";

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
      de: "Du wählst die Schicht, in der du die Ursache vermutest, und schreibst eine Zahl, die dich widerlegen würde.",
      en: "You pick the layer where you expect the cause and write one number that would prove you wrong.",
    },
  },
  {
    id: "zeitachse",
    kind: "reveal",
    seconds: PINS_SECONDS,
    label: { de: "Zeitachse", en: "Timeline" },
    step: { de: "Du siehst, was im Protokoll steht und wann der Rückgang begann.", en: "You see what the log holds and when the drop began." },
    nextName: { de: "die Zeitachse", en: "the timeline" },
  },
  {
    id: "bohren",
    kind: "tool",
    seconds: DRILL_SECONDS,
    label: { de: "Bohren", en: "Drill" },
    step: { de: "Du bohrst in eine Schicht und siehst, ob der Verdacht hält.", en: "You drill into a layer and see whether the suspect holds." },
    nextName: { de: "die Bohrung", en: "the drilling" },
  },
  {
    id: "verbinden",
    kind: "apply",
    seconds: ROOT_SECONDS,
    label: { de: "Verbinden", en: "Join" },
    step: {
      de: "Du schiebst die Kurierzeile über die Bestellungen, bis die Linie bricht.",
      en: "You slide the courier row over the orders until the line breaks.",
    },
    nextName: { de: "das Verbinden", en: "the join" },
  },
  {
    id: "oesterreich",
    kind: "apply",
    seconds: 0,
    label: { de: "Österreich", en: "Austria" },
    step: { de: "Du legst den Tag für Österreich fest, dann öffnet sich das Siegel.", en: "You set the day for Austria, then the seal opens." },
    nextName: { de: "Österreich", en: "Austria" },
  },
  {
    id: "eigene-quellen",
    kind: "own",
    seconds: 0,
    label: { de: "Eigene Quellen", en: "Your sources" },
    step: {
      de: "Du wählst zwei Quellen deiner Firma, die du zuerst verbinden würdest, und eine Änderung, die du ab jetzt einträgst. Nichts verlässt die Seite.",
      en: "You pick two sources of your company you would connect first and one change you will log from now on. Nothing leaves the page.",
    },
    nextName: { de: "deine Quellen", en: "your sources" },
  },
  {
    id: "morgen-check",
    kind: "apply",
    seconds: PEN_SECONDS,
    label: { de: "Morgen-Check", en: "Morning check" },
    step: {
      de: "Du ziehst den Tag durch die Morgen, siehst, wann der Digest anschlägt, und gibst den Alarm an Claude.",
      en: "You drag the day through the mornings, see when the digest raises an alarm, and hand the alarm to Claude.",
    },
    nextName: { de: "der Morgen-Check", en: "the morning check" },
  },
  {
    id: "digest",
    kind: "takehome",
    seconds: ENVELOPE_SECONDS,
    label: { de: "Digest", en: "Digest" },
    step: { de: "Du siehst den Digest vom 4.11. und nimmst das Kit und die cron-Zeile mit.", en: "You see the digest of 4 Nov and take the kit and the cron line." },
    nextName: { de: "der Digest", en: "the digest" },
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
