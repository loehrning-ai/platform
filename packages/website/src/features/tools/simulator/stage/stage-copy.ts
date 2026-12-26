import type { Locale } from "@/lib/i18n/locale";
import { DAY_MINUTES, type Step } from "../model";
import type { Facts } from "./scene";

export type LaneId = "today" | "planned";
/** A number that is set in bold and the words after it. */
export type FactWords = readonly [strong: string, rest: string];
/** When somebody comes back, in two short lines. */
export type BackWords = readonly [string, string];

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
  readonly backAtOne: BackWords;
  readonly backTomorrow: BackWords;
  readonly backMonday: BackWords;
  readonly waiting: (facts: Pick<Facts, "waiting" | "longest" | "oldest">) => FactWords;
  readonly waitingShort: (count: number) => string;
  readonly finished: (facts: Pick<Facts, "finished" | "wrong">) => readonly FactWords[];
}

/** Working hours, or working days from two days on. Null below one hour. */
function waited(minutes: number, hour: string, hours: string, days: string): string | null {
  if (minutes < 60) return null;
  if (minutes >= 2 * DAY_MINUTES) return `${Math.floor(minutes / DAY_MINUTES)}\u00a0${days}`;
  const whole = Math.floor(minutes / 60);
  return `${whole}\u00a0${whole === 1 ? hour : hours}`;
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
    backAtOne: ["weg bis", "13 Uhr"],
    backTomorrow: ["weg bis", "morgen"],
    backMonday: ["weg bis", "Montag"],
    waiting: ({ waiting, longest, oldest }) => {
      if (waiting === 0 || !longest) return ["0", "warten"];
      const time = waited(oldest, "Arbeitsstunde", "Arbeitsstunden", "Arbeitstagen");
      const who = brief(longest.who);
      if (waiting === 1) return ["1", time ? `wartet seit ${time} bei ${who}` : `wartet bei ${who}`];
      const where = waiting === longest.count ? `alle bei ${who}` : `${longest.count} davon bei ${who}`;
      return [String(waiting), `warten, ${where}${time ? `, der älteste Fall seit ${time}` : ""}`];
    },
    waitingShort: (count) => (count === 1 ? "1 wartet" : `${count} warten`),
    finished: ({ finished, wrong }) => [
      [String(finished), "fertig,"],
      [wrong === 0 ? "keiner" : String(wrong), wrong === 0 ? "mit unbemerktem Fehler" : "davon mit unbemerktem Fehler"],
    ],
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
    backAtOne: ["back at", "1 pm"],
    backTomorrow: ["back", "tomorrow"],
    backMonday: ["back on", "Monday"],
    waiting: ({ waiting, longest, oldest }) => {
      if (waiting === 0 || !longest) return ["0", "waiting"];
      const time = waited(oldest, "working hour", "working hours", "working days");
      const who = brief(longest.who);
      if (waiting === 1) return ["1", time ? `waiting for ${who} for ${time}` : `waiting for ${who}`];
      const where = waiting === longest.count ? `all for ${who}` : `${longest.count} of them for ${who}`;
      return [String(waiting), `waiting, ${where}${time ? `, the oldest for ${time}` : ""}`];
    },
    waitingShort: (count) => `${count} waiting`,
    finished: ({ finished, wrong }) => [
      [String(finished), "finished,"],
      [wrong === 0 ? "none" : String(wrong), "with an unnoticed error"],
    ],
  },
};
