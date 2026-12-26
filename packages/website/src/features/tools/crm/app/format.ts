import type { Locale } from "@/lib/i18n/locale";

const LANGUAGE: Readonly<Record<Locale, string>> = { de: "de-DE", en: "en-GB" };

/** "40.980 €" in German, "€40,980" in English. */
export function euro(value: number, locale: Locale): string {
  return new Intl.NumberFormat(LANGUAGE[locale], {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

/** "27. April" or "27 April"; with the year when asked for. */
export function day(iso: string, locale: Locale, withYear = false): string {
  return new Intl.DateTimeFormat(LANGUAGE[locale], {
    day: "numeric",
    month: "long",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

/** "Apr", for the scale under the orders. */
export function shortMonth(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(LANGUAGE[locale], { month: "short", timeZone: "UTC" })
    .format(new Date(`${iso}T00:00:00Z`))
    .replace(".", "")
    .slice(0, 3);
}
