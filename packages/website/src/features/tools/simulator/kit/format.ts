import type { Locale } from "@/lib/i18n/locale";
import { DAY_MINUTES } from "../model";

export interface Format {
  /** A number with at most `digits` places after the comma. */
  readonly number: (value: number, digits?: number) => string;
  /** 0.12 as "12", 0.055 as "5,5". */
  readonly percent: (rate: number) => string;
  /** "Mehmet, Jana und Kofi" */
  readonly list: (names: readonly string[]) => string;
  /** Working minutes in the unit that fits `scale`, so two values in one row share a unit. */
  readonly duration: (minutes: number, scale?: number) => string;
  readonly weeks: (weeks: number) => string;
}

const UNITS = {
  de: { minutes: "Minuten", hour: "Stunde", hours: "Stunden", day: "Arbeitstag", days: "Arbeitstage" },
  en: { minutes: "minutes", hour: "hour", hours: "hours", day: "working day", days: "working days" },
} as const;

export function createFormat(locale: Locale): Format {
  const tag = locale === "de" ? "de-DE" : "en-GB";
  const units = UNITS[locale];
  const number = (value: number, digits = 1) =>
    new Intl.NumberFormat(tag, { maximumFractionDigits: digits }).format(value);
  const count = (value: string, one: string, many: string) => `${value} ${value === "1" ? one : many}`;
  return {
    number,
    percent: (rate) => number(rate * 100),
    list: (names) => new Intl.ListFormat(tag, { type: "conjunction" }).format(names),
    duration: (minutes, scale = minutes) => {
      if (scale < 90) return `${number(minutes, 0)} ${units.minutes}`;
      if (scale < 2 * DAY_MINUTES) return count(number(minutes / 60), units.hour, units.hours);
      return count(number(minutes / DAY_MINUTES), units.day, units.days);
    },
    weeks: (weeks) => {
      const full = Math.ceil(weeks);
      if (locale === "de") return full <= 1 ? "höchstens 1 Woche" : `etwa ${number(full, 0)} Wochen`;
      return full <= 1 ? "at most 1 week" : `about ${number(full, 0)} weeks`;
    },
  };
}
