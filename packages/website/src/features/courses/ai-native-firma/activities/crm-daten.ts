import type { Locale } from "@/lib/i18n/locale";

import customers from "../data/customers.json";
import week from "../data/week.json";

/**
 * One row per shop, put together from the week. The rules only sort it:
 * nothing is added, and nothing is left out.
 */

export type RuleId = "offen" | "umsatz" | "still" | "gut-und-still";
type Text = Readonly<Record<Locale, string>>;

export interface Shop {
  readonly id: string;
  readonly name: string;
  readonly person: string;
  readonly euros: number;
  /** Minutes since Monday, 0:00. */
  readonly last: number;
  /** What Claude could not find in this shop's mails. */
  readonly open: readonly Text[];
}

/** The 14 mails with a missing detail, each in a few words. */
const MISSING: Readonly<Record<string, Text>> = {
  "B-016": { de: "Welches Ventil am Schlauch?", en: "Which valve on the tube?" },
  "B-048": { de: "Kette 11-fach oder 12-fach?", en: "Chain 11-speed or 12-speed?" },
  "B-059": { de: "Welche Schläuche?", en: "Which tubes?" },
  "B-064": { de: "Wie viele Rücklichter?", en: "How many rear lights?" },
  "B-101": { de: "Wie viele Kassetten und Ketten?", en: "How many cassettes and chains?" },
  "B-107": { de: "Die Liste fehlt in der Mail.", en: "The list is missing from the email." },
  "B-123": { de: "5 Reifen oder 15?", en: "5 tyres or 15?" },
  "B-125": { de: "Kettenblätter mit wie vielen Zähnen?", en: "Chainrings with how many teeth?" },
  "B-137": { de: "Welche Bremsbeläge?", en: "Which brake pads?" },
  "B-145": { de: "Wie lang sollen die Speichen sein?", en: "How long should the spokes be?" },
  "B-146": { de: "Welche Bestellung noch einmal?", en: "Which order once more?" },
  "B-201": { de: "Bremsscheiben mit 160, 180 oder 203 mm?", en: "Brake rotors with 160, 180 or 203 mm?" },
  "B-205": { de: "Wie breit sollen die Reifen sein?", en: "How wide should the tyres be?" },
  "B-302": { de: "Artikel 45-900 gibt es nicht.", en: "There is no product 45-900." },
};

export const SHOPS: readonly Shop[] = customers.map((customer, shop) => {
  const mails = week.ids.map((_, index) => index).filter((index) => week.shops[index] === shop);
  const orders = mails.filter((index) => week.value[index]! > 0);
  return {
    id: customer.id,
    name: customer.shop,
    person: customer.person,
    euros: Math.round(orders.reduce((sum, index) => sum + week.value[index]!, 0) / 100),
    last: Math.max(...orders.map((index) => week.arrival[index]!)),
    open: mails.filter((index) => week.kinds[index] === "luecke").map((index) => MISSING[week.ids[index]!]!),
  };
});

/** Half of the shops buy more than this. */
const MIDDLE = [...SHOPS].map((shop) => shop.euros).sort((a, b) => a - b)[SHOPS.length / 2]!;

const byEuros = (a: Shop, b: Shop) => b.euros - a.euros;
const byLast = (a: Shop, b: Shop) => a.last - b.last;

const SORT: Record<RuleId, (a: Shop, b: Shop) => number> = {
  offen: (a, b) => b.open.length - a.open.length || byEuros(a, b),
  umsatz: byEuros,
  still: byLast,
  "gut-und-still": (a, b) => Number(b.euros >= MIDDLE) - Number(a.euros >= MIDDLE) || byLast(a, b),
};

/** So many shops stand large at the top: as many calls as fit into a morning. */
export const TOP = 5;

/** The call list: shops that were reached stand right below the next calls. */
export function callList(rule: RuleId | null, called: readonly string[]): readonly Shop[] {
  const sorted = rule === null ? SHOPS : [...SHOPS].sort(SORT[rule]);
  const waiting = sorted.filter((shop) => !called.includes(shop.id));
  return [...waiting.slice(0, TOP), ...called.map((id) => SHOPS.find((shop) => shop.id === id)!), ...waiting.slice(TOP)];
}
