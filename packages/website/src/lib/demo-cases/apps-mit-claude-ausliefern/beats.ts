/**
 * The W08 beats, the red line of deck, kit and demo, on the case "Birkenhof Software": the visitor gives each of four
 * services a way to ship (and sees the map), sorts twelve actions into "Claude allein" and "erst fragen" and runs the toy
 * script twice, binds two service accounts to the workflow that may use them, picks the one check that may block and the
 * way back, drags the 24 hour log until the dashboard stays green and shows only the sign-in page, counts their own services
 * (counts only, nothing leaves the page), and takes the sheet and the skill home. Plain data, both languages, importable
 * from client code. The kit ships in two editions with the same data files, so the beats name no single kitFile.
 */

import type { Beat } from "@/lib/demo-beats";

export type BeatId = "ziel" | "weg" | "freigabe" | "bindung" | "tor" | "puls" | "eigene-dienste" | "mitnehmen";

/** How long the four service cards take to arrive when the first beat opens. */
export const ARRIVE_SECONDS = 0.9;
/** How long the routes take to draw from the services to their targets. */
export const ROUTES_SECONDS = 1.2;
/** How long the twelve actions take to take their places. */
export const ACTIONS_SECONDS = 1.1;
/** How long the two tokens take to reach the gate. */
export const TOKENS_SECONDS = 1.1;
/** How long the checks take to line up at the gate. */
export const GATE_SECONDS = 1.2;
/** How long the day of the log takes to run up to the first moment shown. */
export const LOG_SECONDS = 1.4;
/** How long the sheet takes to fill with the visitor's counts. */
export const SHEET_SECONDS = 0.8;
/** How long the take-home takes to rise. */
export const HOME_SECONDS = 1;

export const BEATS: readonly Beat[] = [
  {
    id: "ziel",
    kind: "commit",
    seconds: ARRIVE_SECONDS,
    label: { de: "Zielkarte", en: "Target card" },
    step: {
      de: "Du gibst jedem der vier Dienste ein Ziel, bevor du die Karte siehst.",
      en: "You give each of the four services a target before you see the map.",
    },
  },
  {
    id: "weg",
    kind: "reveal",
    seconds: ROUTES_SECONDS,
    label: { de: "Der Weg", en: "The route" },
    step: { de: "Du siehst, welchen Weg jeder Dienst nimmt und woran du es erkennst.", en: "You see the route each service takes and how you can tell." },
    nextName: { de: "den Weg", en: "the route" },
  },
  {
    id: "freigabe",
    kind: "tool",
    seconds: ACTIONS_SECONDS,
    label: { de: "Freigabe", en: "Approval" },
    step: { de: "Du sortierst zwölf Aktionen und lässt das Skript zweimal laufen.", en: "You sort twelve actions and run the script twice." },
    nextName: { de: "die Freigabe", en: "the approval" },
  },
  {
    id: "bindung",
    kind: "apply",
    seconds: TOKENS_SECONDS,
    label: { de: "Anmeldung", en: "Login" },
    step: { de: "Du bindest zwei Konten an je einen Workflow und siehst, wer hineinkommt.", en: "You bind two accounts to one workflow each and see who gets in." },
    nextName: { de: "die Anmeldung", en: "the login" },
  },
  {
    id: "tor",
    kind: "apply",
    seconds: GATE_SECONDS,
    label: { de: "Das Tor", en: "The gate" },
    step: { de: "Du wählst die eine Prüfung, die blockieren darf, und den Weg zurück.", en: "You pick the one check that may block and the way back." },
    nextName: { de: "das Tor", en: "the gate" },
  },
  {
    id: "puls",
    kind: "apply",
    seconds: LOG_SECONDS,
    label: { de: "Der Puls", en: "The pulse" },
    step: { de: "Du ziehst den Tag durch das Protokoll und findest, ab wann Grün nichts mehr zeigt.", en: "You drag the day through the log and find from when green shows nothing." },
    nextName: { de: "den Puls", en: "the pulse" },
  },
  {
    id: "eigene-dienste",
    kind: "own",
    seconds: SHEET_SECONDS,
    label: { de: "Eigene Dienste", en: "Your services" },
    step: {
      de: "Du zählst die Dienste deiner Firma nach ihrem Weg und siehst, was daraus folgt. Nichts verlässt die Seite.",
      en: "You count the services of your company by route and see what follows. Nothing leaves the page.",
    },
    nextName: { de: "deine Dienste", en: "your services" },
  },
  {
    id: "mitnehmen",
    kind: "takehome",
    seconds: HOME_SECONDS,
    label: { de: "Mitnehmen", en: "Take home" },
    step: { de: "Du nimmst das Kit, den Skill und das Blatt für deine Dienste mit.", en: "You take the kit, the skill and the sheet for your services home." },
    nextName: { de: "das Mitnehmen", en: "the take-home" },
  },
];

/** Minutes per scene; their sum is the demo's minutes in demos.ts. */
export const SCENE_MINUTES: Readonly<Record<BeatId, number>> = {
  ziel: 1,
  weg: 0.5,
  freigabe: 1.5,
  bindung: 1.5,
  tor: 1.5,
  puls: 2,
  "eigene-dienste": 1.5,
  mitnehmen: 0.5,
};
