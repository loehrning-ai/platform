/** Numbers and names the way they stand in a sentence. */
import type { Locale } from "@/lib/i18n/locale";
import { euro } from "../app/format";
import type { AdPlatform, ProductGroup } from "../data/types";
import type { TableName } from "../queries";

const LANGUAGE: Readonly<Record<Locale, string>> = { de: "de-DE", en: "en-GB" };

const SMALL: Readonly<Record<Locale, readonly string[]>> = {
  de: ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"],
  en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"],
};

/** "fünf" up to twelve, digits above. */
export function count(value: number, locale: Locale): string {
  return SMALL[locale][value] ?? String(value);
}

export function capital(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Whole per cent without the sign: 0.272 is "27". */
export function percent(share: number): string {
  return String(Math.round(Math.abs(share) * 100));
}

/** "zwei bis drei" for an average of 2.4. */
export function between(value: number, locale: Locale): string {
  const [low, high] = [Math.floor(value), Math.ceil(value)];
  if (low === high) return count(low, locale);
  return locale === "de"
    ? `${count(low, locale)} bis ${count(high, locale)}`
    : `${count(low, locale)} to ${count(high, locale)}`;
}

/** "12, 14 und 23" */
export function listing(items: readonly string[], locale: Locale): string {
  return new Intl.ListFormat(LANGUAGE[locale], { type: "conjunction" }).format(items);
}

/** "Mai" for "2027-05-31", "2027-05" or "05". */
export function monthName(date: string, locale: Locale): string {
  const value = Number(date.length === 2 ? date : date.slice(5, 7));
  return new Intl.DateTimeFormat(LANGUAGE[locale], {
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2027, value - 1, 1)));
}

/** "31.5." or "31 May": as short as a date gets. */
export function shortDay(iso: string, locale: Locale): string {
  const [, month = "1", day = "1"] = iso.split("-");
  return locale === "de"
    ? `${Number(day)}.${Number(month)}.`
    : `${Number(day)} ${monthName(month, locale).slice(0, 3)}`;
}

/** "15.000" for the axis; the unit stands in its title. */
export function plain(value: number, locale: Locale): string {
  return new Intl.NumberFormat(LANGUAGE[locale], {
    maximumFractionDigits: 1,
  }).format(value);
}

/** "+17.595 €" with a real minus sign. */
export function signedEuro(value: number, locale: Locale): string {
  const rounded = Math.round(value);
  return `${rounded > 0 ? "+" : rounded < 0 ? "−" : ""}${euro(Math.abs(rounded), locale)}`;
}

export const PLATFORMS: Readonly<Record<AdPlatform, string>> = {
  google: "Google Ads",
  meta: "Meta",
};

interface GroupWord {
  readonly name: string;
  readonly plural: boolean;
}

export const GROUPS: Readonly<Record<Locale, Readonly<Record<ProductGroup, GroupWord>>>> = {
  de: {
    chains: { name: "Ketten", plural: true },
    brakes: { name: "Bremsen", plural: true },
    tyres: { name: "Reifen", plural: true },
    lights: { name: "Licht", plural: false },
    saddles: { name: "Sättel", plural: true },
    tools: { name: "Werkzeug", plural: false },
  },
  en: {
    chains: { name: "Chains", plural: true },
    brakes: { name: "Brakes", plural: true },
    tyres: { name: "Tyres", plural: true },
    lights: { name: "Lights", plural: true },
    saddles: { name: "Saddles", plural: true },
    tools: { name: "Tools", plural: true },
  },
};

export const TABLE_ROWS: Readonly<Record<Locale, Readonly<Record<TableName, string>>>> = {
  de: {
    customers: "Kunden",
    orders: "Bestellungen",
    offers: "Angebote",
    campaigns: "Kampagnen",
    ad_months: "Monatszeilen aus den Werbekonten",
  },
  en: {
    customers: "customers",
    orders: "orders",
    offers: "offers",
    campaigns: "campaigns",
    ad_months: "monthly rows from the ad accounts",
  },
};
