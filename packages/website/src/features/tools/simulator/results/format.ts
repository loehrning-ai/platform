/** Numbers as words an owner reads without a manual. Durations are working time: a day has eight hours. */
import type { Locale } from "@/lib/i18n/locale";
import { DAY_MINUTES } from "../model";

const LANGUAGE: Readonly<Record<Locale, string>> = { de: "de-DE", en: "en-GB" };

/** Digits only, no thousands separator, at most `digits` decimals. */
export function decimal(value: number, locale: Locale, digits = 1): string {
  return new Intl.NumberFormat(LANGUAGE[locale], { maximumFractionDigits: digits, useGrouping: false }).format(value);
}

export function percent(share: number, locale: Locale): string {
  return decimal(share * 100, locale, 0);
}

/** Two amounts with the same number of decimals, so that they can be compared at a glance. */
export function pair(a: number, b: number, locale: Locale): readonly [string, string] {
  const digits = Math.abs(a - b) >= 2 || (a >= 100 && b >= 100) || (a === 0 && b >= 2) || (b === 0 && a >= 2) ? 0 : 1;
  return [amount(a, locale, digits), amount(b, locale, digits)];
}

function amount(value: number, locale: Locale, digits: number): string {
  // Never round something small down to nothing.
  if (value > 0 && value < 0.5) return decimal(Math.max(0.1, value), locale, 1);
  return decimal(value, locale, digits);
}

export type DurationUnit = "minutes" | "hours" | "days";
export type Nearly = "about" | "under" | "over";

export interface Duration {
  readonly unit: DurationUnit;
  readonly value: number;
  readonly nearly: Nearly;
}

/** 427 minutes are about 7 working hours, 890 minutes just under 2 working days. */
export function duration(minutes: number): Duration {
  if (minutes < 57.5) {
    const value = minutes < 10 ? Math.max(1, Math.round(minutes)) : Math.round(minutes / 5) * 5;
    return { unit: "minutes", value, nearly: "about" };
  }
  if (minutes < DAY_MINUTES * 0.96) {
    const hours = minutes / 60;
    return { unit: "hours", value: hours < 4 ? Math.round(hours * 2) / 2 : Math.round(hours), nearly: "about" };
  }
  const days = minutes / DAY_MINUTES;
  const whole = Math.round(days);
  const off = days - whole;
  if (Math.abs(off) <= 0.1) return { unit: "days", value: whole, nearly: "about" };
  if (Math.abs(off) <= 0.32) return { unit: "days", value: whole, nearly: off < 0 ? "under" : "over" };
  return { unit: "days", value: Math.floor(days) + 0.5, nearly: "about" };
}

export function sameDuration(a: Duration, b: Duration): boolean {
  return a.unit === b.unit && a.value === b.value;
}

/** True when a reader would call two amounts the same. */
export function alike(a: number, b: number, least: number, part = 0.06): boolean {
  return Math.abs(a - b) < Math.max(least, part * Math.max(a, b));
}
