import type { Locale } from "@/lib/i18n/locale";
import type { Step } from "../model";
import type { Facts } from "./scene";

export type LaneId = "today" | "planned";
/** A fact as the number that is set in bold and the words after it. */
export type FactWords = readonly [strong: string, rest: string];

interface StageCopy {
  readonly label: string;
  readonly lanes: Readonly<Record<LaneId, string>>;
  readonly laneChoice: string;
  /** Stands on the machine. */
  readonly sign: string;
  readonly door: string;
  readonly done: string;
  readonly days: readonly string[];
  readonly shortDays: readonly string[];
  readonly clock: (day: string, time: string) => string;
  readonly play: string;
  readonly pause: string;
  readonly resume: string;
  readonly again: string;
  readonly restart: string;
  readonly speed: string;
  readonly normal: string;
  readonly fast: string;
  readonly slider: string;
  readonly legend: string;
  readonly who: (step: Step) => string;
  readonly backAt: (time: string) => string;
  readonly backTomorrow: string;
  readonly backMonday: string;
  readonly finished: (count: number) => FactWords;
  readonly waiting: (facts: Pick<Facts, "waiting" | "longest">) => FactWords;
  readonly waitingShort: (count: number) => string;
  readonly wrong: (count: number) => FactWords;
}

/** A name for the middle of a sentence: at most 24 characters. */
function brief(name: string): string {
  if (name.length <= 24) return name;
  const cut = name.slice(0, 23);
  const space = cut.lastIndexOf(" ");
  return `${(space > 8 ? cut.slice(0, space) : cut).trimEnd()}\u2026`;
}

export const STAGE_COPY: Readonly<Record<Locale, StageCopy>> = {
  de: {
    label: "Eine Arbeitswoche, einmal wie heute und einmal mit KI",
    lanes: { today: "Heute", planned: "Mit KI" },
    laneChoice: "Welche Woche willst du sehen?",
    sign: "KI",
    door: "Eingang",
    done: "Fertig",
    days: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag"],
    shortDays: ["Mo", "Di", "Mi", "Do", "Fr"],
    clock: (day, time) => `${day}, ${time} Uhr`,
    play: "Woche abspielen",
    pause: "Anhalten",
    resume: "Weiter",
    again: "Noch einmal",
    restart: "Von vorn",
    speed: "Tempo",
    normal: "Normal",
    fast: "Schnell",
    slider: "Zeitpunkt in der Woche",
    legend:
      "Jedes Blatt ist ein Fall. Ein rotes Blatt trägt einen Fehler, den in der Firma niemand bemerkt hat.",
    who: (step) => {
      switch (step.mode) {
        case "person":
          return step.who;
        case "approve":
          return `KI, ${step.checker} prüft`;
        case "sample":
          return `KI, ${step.checker} prüft Stichproben`;
        case "alone":
          return "KI allein";
        case "rule":
          return "Feste Regel";
      }
    },
    backAt: (time) => `weg bis ${time} Uhr`,
    backTomorrow: "weg bis morgen",
    backMonday: "weg bis Montag",
    finished: (count) => [String(count), "fertig"],
    waiting: ({ waiting, longest }) => {
      if (waiting === 0 || !longest) return ["0", "warten"];
      if (waiting === 1) return ["1", `wartet bei ${brief(longest.who)}`];
      if (waiting === longest.count) return [String(waiting), `warten, alle bei ${brief(longest.who)}`];
      return [String(waiting), `warten, ${longest.count} davon bei ${brief(longest.who)}`];
    },
    waitingShort: (count) => (count === 1 ? "1 wartet" : `${count} warten`),
    wrong: (count) => [String(count), "mit unbemerktem Fehler raus"],
  },
  en: {
    label: "One working week, once as it is today and once with AI",
    lanes: { today: "Today", planned: "With AI" },
    laneChoice: "Which week do you want to see?",
    sign: "AI",
    door: "Arrivals",
    done: "Finished",
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    shortDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    clock: (day, time) => `${day}, ${time}`,
    play: "Play the week",
    pause: "Pause",
    resume: "Continue",
    again: "Play again",
    restart: "Start over",
    speed: "Speed",
    normal: "Normal",
    fast: "Fast",
    slider: "Moment in the week",
    legend: "Each sheet is one case. A red sheet carries an error that nobody in the company has noticed.",
    who: (step) => {
      switch (step.mode) {
        case "person":
          return step.who;
        case "approve":
          return `AI, ${step.checker} checks`;
        case "sample":
          return `AI, ${step.checker} checks samples`;
        case "alone":
          return "AI alone";
        case "rule":
          return "Fixed rule";
      }
    },
    backAt: (time) => `back at ${time}`,
    backTomorrow: "back tomorrow",
    backMonday: "back on Monday",
    finished: (count) => [String(count), "finished"],
    waiting: ({ waiting, longest }) => {
      if (waiting === 0 || !longest) return ["0", "waiting"];
      if (waiting === 1) return ["1", `waiting for ${brief(longest.who)}`];
      if (waiting === longest.count) return [String(waiting), `waiting, all for ${brief(longest.who)}`];
      return [String(waiting), `waiting, ${longest.count} of them for ${brief(longest.who)}`];
    },
    waitingShort: (count) => `${count} waiting`,
    wrong: (count) => [String(count), "sent out with an unnoticed error"],
  },
};
