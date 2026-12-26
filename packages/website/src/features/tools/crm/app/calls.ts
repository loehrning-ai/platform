/** Who to call today and why, and the mail that could go out instead. */
import type { Locale } from "@/lib/i18n/locale";
import { QUERIES, type CallRow } from "../queries";
import type { CrmData, Offer, Order, ProductGroup } from "../data/types";
import { day, euro } from "./format";

/** One customer to call, with one or two reasons. */
export interface Call {
  readonly customerId: string;
  readonly name: string;
  readonly contact: string;
  readonly owner: string;
  readonly quiet: CallRow | null;
  readonly offers: readonly CallRow[];
}

/** The order of the query stays: quiet customers first, the largest at the top. */
export function callsToday(data: CrmData, locale: Locale): readonly Call[] {
  const calls = new Map<string, Call>();
  for (const row of QUERIES.calls.run(data, { locale })) {
    const known = calls.get(row.customer_id);
    calls.set(row.customer_id, {
      customerId: row.customer_id,
      name: row.name,
      contact: row.contact,
      owner: row.owner,
      quiet: row.reason === "quiet" ? row : (known?.quiet ?? null),
      offers: row.reason === "offer" ? [...(known?.offers ?? []), row] : (known?.offers ?? []),
    });
  }
  return [...calls.values()];
}

const DAYS: Readonly<Record<Locale, (n: number) => string>> = {
  de: (n) => (n === 1 ? "1 Tag" : `${n} Tage`),
  en: (n) => (n === 1 ? "1 day" : `${n} days`),
};

/** "alle 11 Tage", from the average gap between two orders. */
export function every(gap: number, locale: Locale): string {
  const days = Math.max(1, Math.round(gap));
  if (days === 1) return locale === "de" ? "jeden Tag" : "every day";
  return locale === "de" ? `alle ${DAYS.de(days)}` : `every ${DAYS.en(days)}`;
}

export function ago(days: number, locale: Locale): string {
  if (days === 0) return locale === "de" ? "heute" : "today";
  if (days === 1) return locale === "de" ? "gestern" : "yesterday";
  return locale === "de" ? `vor ${days} Tagen` : `${days} days ago`;
}

function quietReason(row: CallRow, locale: Locale): string {
  const gap = every(row.usual_gap ?? 0, locale);
  return locale === "de"
    ? `Bestellt sonst ${gap}, letzte Bestellung ${ago(row.days, locale)}.`
    : `Usually orders ${gap}, last order ${ago(row.days, locale)}.`;
}

function offerReason(row: CallRow, locale: Locale): string {
  return locale === "de"
    ? `Angebot über ${euro(row.net, locale)}, seit ${row.days} Tagen kein Kontakt.`
    : `Offer for ${euro(row.net, locale)}, no contact for ${row.days} days.`;
}

/** One sentence per reason, computed from the rows. */
export function reasons(call: Call, locale: Locale): readonly string[] {
  return [
    ...(call.quiet ? [quietReason(call.quiet, locale)] : []),
    ...call.offers.map((row) => offerReason(row, locale)),
  ];
}

export const GROUP_WORDS: Readonly<Record<Locale, Readonly<Record<ProductGroup, string>>>> = {
  de: { chains: "Ketten", brakes: "Bremsen", tyres: "Reifen", lights: "Licht", saddles: "Sättel", tools: "Werkzeug" },
  en: { chains: "chains", brakes: "brakes", tyres: "tyres", lights: "lights", saddles: "saddles", tools: "tools" },
};

export interface Letter {
  readonly to: string;
  readonly subject: string;
  readonly text: string;
}

export const SENDER = "Mehmet Aydin";
const OWNER_NAMES: Readonly<Record<string, string>> = { Jana: "Jana Reuter", Mehmet: SENDER };

/** The product group the customer orders most often. */
function mainGroup(orders: readonly Order[]): ProductGroup | null {
  const count = new Map<ProductGroup, number>();
  for (const { group } of orders) count.set(group, (count.get(group) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

/** The draft: only facts from the rows, so that every name, date and amount is right. */
export function draft(call: Call, data: CrmData, locale: Locale): Letter {
  const customer = data.customers.find(({ id }) => id === call.customerId);
  const group = mainGroup(data.orders.filter(({ customerId }) => customerId === call.customerId));
  const goods = group ? GROUP_WORDS[locale][group] : "";
  const offers = call.offers.flatMap((row) => data.offers.find(({ id }) => id === row.offer_id) ?? []);
  const body = locale === "de" ? germanLetter(call, offers, goods) : englishLetter(call, offers, goods);
  return { to: customer?.email ?? "", ...body };
}

const boss = (call: Call) => (call.owner === "Mehmet" ? undefined : OWNER_NAMES[call.owner]);
const inTouchSince = (offer: Offer) => offer.stage === "followed" && offer.touched !== offer.created;

function germanLetter(call: Call, offers: readonly Offer[], goods: string): Omit<Letter, "to"> {
  const lines = [`Guten Tag ${call.contact},`];
  const what = (offer: Offer) => `„${offer.title.de}“ für ${euro(offer.net, "de")} netto`;
  if (call.quiet) {
    lines.push(
      `Ihre letzte Bestellung ist vom ${day(call.quiet.last, "de")}. Sonst hören wir etwa ${every(call.quiet.usual_gap ?? 0, "de")} von Ihnen, meistens geht es um ${goods}. Hat mit der letzten Lieferung etwas nicht gestimmt?`,
    );
  }
  offers.forEach((offer, i) => {
    const contact = inTouchSince(offer) ? ` Zuletzt hatten wir am ${day(offer.touched, "de")} Kontakt.` : "";
    lines.push(
      call.quiet || i > 0
        ? `Seit dem ${day(offer.created, "de")} liegt außerdem unser Angebot ${offer.id} bei Ihnen, ${what(offer)}.${contact}`
        : `am ${day(offer.created, "de")} haben Sie unser Angebot ${offer.id} bekommen, ${what(offer)}.${contact}`,
    );
  });
  if (offers.length > 0) {
    lines.push(
      "Passt die Menge noch? Wenn nicht, schreiben Sie mir die neue Zahl, dann rechne ich das Angebot neu.",
    );
  }
  lines.push(
    call.quiet
      ? "Wenn Sie im Moment nur nichts brauchen, genügt eine kurze Antwort."
      : "Eine kurze Antwort genügt, auch wenn es ein Nein ist.",
    `Viele Grüße${boss(call) ? `, auch von ${boss(call)}` : ""}\n${SENDER}\nSpeichenhof GmbH`,
  );
  const [first] = offers;
  return {
    subject:
      call.quiet || !first ? `${goods} für ${call.name}` : `Unser Angebot ${first.id} über ${euro(first.net, "de")}`,
    text: lines.join("\n\n"),
  };
}

function englishLetter(call: Call, offers: readonly Offer[], goods: string): Omit<Letter, "to"> {
  const lines = [`Dear ${call.contact},`];
  const what = (offer: Offer) => `“${offer.title.en}” for ${euro(offer.net, "en")} net`;
  if (call.quiet) {
    lines.push(
      `Your last order was on ${day(call.quiet.last, "en")}. We usually hear from you about ${every(call.quiet.usual_gap ?? 0, "en")}, mostly about ${goods}. Was something wrong with the last delivery?`,
    );
  }
  offers.forEach((offer, i) => {
    const contact = inTouchSince(offer) ? ` We were last in touch on ${day(offer.touched, "en")}.` : "";
    lines.push(
      call.quiet || i > 0
        ? `You have also had our offer ${offer.id} since ${day(offer.created, "en")}, ${what(offer)}.${contact}`
        : `On ${day(offer.created, "en")} we sent you our offer ${offer.id}, ${what(offer)}.${contact}`,
    );
  });
  if (offers.length > 0) {
    lines.push("Is the quantity still right? If not, send me the new number and I will work the offer out again.");
  }
  lines.push(
    call.quiet
      ? "If you just don't need anything at the moment, a short reply is enough."
      : "A short reply is enough, even if it is a no.",
    `Kind regards${boss(call) ? `, also from ${boss(call)}` : ""}\n${SENDER}\nSpeichenhof GmbH`,
  );
  const [first] = offers;
  return {
    subject:
      call.quiet || !first
        ? `${goods.charAt(0).toUpperCase()}${goods.slice(1)} for ${call.name}`
        : `Our offer ${first.id} for ${euro(first.net, "en")}`,
    text: lines.join("\n\n"),
  };
}
