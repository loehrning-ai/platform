/**
 * The W09 beats, the red line of deck, kit and demo, on the case "Birkenhof Software, one year on": the visitor picks the
 * app they think costs most per active person, sees the bill per active person, pauses the planted app and sees what keeps
 * running, sorts the actions into four rings by damage radius, puts the DNS removal before or after the deletes and
 * sees the gap it leaves, counts their own apps (counts only, nothing leaves the page), and takes the kit, the skill and
 * the sheet home. Step 5 of the workshop (drift between live and repo) stays in deck and kit: three apply beats is the
 * cap. Plain data, both languages, importable from client code. The kit ships in two editions with the same data files,
 * so the beats name no single kitFile.
 */

import type { Beat } from "@/lib/demo-beats";

export type BeatId = "kosten" | "rechnung" | "pause" | "ringe" | "reihenfolge" | "eigene-apps" | "mitnehmen";

/** How long the eight app cards take to arrive when the first beat opens. */
export const ARRIVE_SECONDS = 0.9;
/** How long the bars take to grow to the cost per active person. */
export const BARS_SECONDS = 1.2;
/** How long the lines of the planted app take to stack up. */
export const PAUSE_SECONDS = 1;
/** How long the twelve actions take to take their places. */
export const ACTIONS_SECONDS = 1.1;
/** How long the fourteen steps take to line up. */
export const STEPS_SECONDS = 1.2;
/** How long the sheet takes to fill with the visitor's counts. */
export const SHEET_SECONDS = 0.8;
/** How long the take-home takes to rise. */
export const HOME_SECONDS = 1;

export const BEATS: readonly Beat[] = [
  {
    id: "kosten",
    kind: "commit",
    seconds: ARRIVE_SECONDS,
    label: { de: "Deine Wahl", en: "Your pick" },
    step: {
      de: "Du wählst die App, die pro aktiver Person am meisten kostet, bevor du die Zahlen siehst.",
      en: "You pick the app that costs most per active person before you see the numbers.",
    },
  },
  {
    id: "rechnung",
    kind: "reveal",
    seconds: BARS_SECONDS,
    label: { de: "Die Rechnung", en: "The bill" },
    step: { de: "Du siehst die Kosten jeder App pro aktiver Person und pro Konto.", en: "You see the cost of every app per active person and per account." },
    nextName: { de: "die Rechnung", en: "the bill" },
  },
  {
    id: "pause",
    kind: "apply",
    seconds: PAUSE_SECONDS,
    label: { de: "Pausieren", en: "Pause" },
    step: { de: "Du pausierst das Webprojekt der App und siehst, was weiterläuft.", en: "You pause the app's web project and see what keeps running." },
    nextName: { de: "das Pausieren", en: "the pause" },
  },
  {
    id: "ringe",
    kind: "apply",
    seconds: ACTIONS_SECONDS,
    label: { de: "Schadensradius", en: "Damage radius" },
    step: { de: "Du ordnest die Aktionen einem von vier Ringen zu und siehst, welche eine Person ausführt.", en: "You put the actions into one of four rings and see which ones a person carries out." },
    nextName: { de: "den Schadensradius", en: "the damage radius" },
  },
  {
    id: "reihenfolge",
    kind: "apply",
    seconds: STEPS_SECONDS,
    label: { de: "Reihenfolge", en: "Order" },
    step: { de: "Du legst fest, ob der DNS-Eintrag vor oder nach dem Löschen geht, und siehst die Lücke.", en: "You decide whether the DNS record goes before or after the deletes and see the gap." },
    nextName: { de: "die Reihenfolge", en: "the order" },
  },
  {
    id: "eigene-apps",
    kind: "own",
    seconds: SHEET_SECONDS,
    label: { de: "Eigene Apps", en: "Your apps" },
    step: {
      de: "Du gibst Zahlen zu deinen eigenen Apps ein und siehst, welche du zuerst prüfst. Nichts verlässt die Seite.",
      en: "You enter counts for your own apps and see which one to check first. Nothing leaves the page.",
    },
    nextName: { de: "deine Apps", en: "your apps" },
  },
  {
    id: "mitnehmen",
    kind: "takehome",
    seconds: HOME_SECONDS,
    label: { de: "Mitnehmen", en: "Take home" },
    step: { de: "Du nimmst das Kit, den Skill und das Blatt für deine Apps mit.", en: "You take the kit, the skill and the sheet for your apps home." },
    nextName: { de: "das Mitnehmen", en: "the take-home" },
  },
];

/** Minutes per scene; their sum is the demo's minutes in demos.ts. */
export const SCENE_MINUTES: Readonly<Record<BeatId, number>> = {
  kosten: 1,
  rechnung: 1,
  pause: 1.5,
  ringe: 2,
  reihenfolge: 2,
  "eigene-apps": 1.5,
  mitnehmen: 1,
};
