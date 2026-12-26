/**
 * The words of the ask page. `lead` answers the question in one sentence,
 * `more` says what belongs to it or what the numbers cannot show.
 */
import type { Locale } from "@/lib/i18n/locale";
import { euro } from "../app/format";
import {
  OFFER_WAIT_DAYS,
  type AdsRow,
  type HalfYearCustomerRow,
  type HalfYearGroupRow,
  type MonthRow,
  type OfferDaysRow,
  type OpenOfferRow,
  type QuietOrderRow,
  type TopCustomerRow,
  type TopShareRow,
} from "../queries";
import { sumOf } from "./facts";
import { GROUPS, capital, count, listing, monthName, percent } from "./words";

export interface Said {
  readonly lead: string;
  readonly more: string;
}

/** One row per quiet customer, taken from the rows of their orders. */
export function quietCustomers(rows: readonly QuietOrderRow[]): readonly QuietOrderRow[] {
  return rows.filter((row, i) => rows.findIndex((other) => other.customer_id === row.customer_id) === i);
}

export interface AskCopy {
  readonly title: string;
  readonly hint: string;
  readonly ask: string;
  readonly list: string;
  /** Only on a phone, where the list stands below the answer. */
  readonly toList: string;
  readonly about: string;
  readonly near: (question: string) => string;
  readonly none: string;
  readonly noneMore: string;
  readonly behind: string;
  readonly charts: {
    readonly customers: string;
    readonly share: string;
    readonly months: string;
    readonly quiet: string;
    readonly slower: string;
    readonly groups: string;
    readonly tyres: string;
    readonly offers: string;
    readonly days: string;
    readonly ads: string;
  };
  readonly labels: {
    readonly topThree: (share: string) => string;
    readonly others: (share: string, customers: number) => string;
    readonly days: (count: number) => string;
    readonly every: (count: number) => string;
    readonly today: string;
    readonly before: string;
    readonly after: string;
    readonly fromTo: (before: string, after: string) => string;
    readonly offerDay: string;
    readonly waiting: string;
    readonly offers: (count: number) => string;
    readonly name: string;
    readonly customer: string;
    readonly orders: string;
    readonly net: string;
    readonly month: string;
    readonly group: string;
    readonly offer: string;
    readonly stage: string;
    readonly campaign: string;
    readonly cost: string;
    readonly each: string;
    readonly date: string;
    readonly silent: string;
    readonly usual: string;
  };
  readonly say: {
    readonly topCustomers: (rows: readonly TopCustomerRow[]) => Said;
    readonly topShare: (rows: readonly TopShareRow[], customers: number) => Said;
    readonly months: (rows: readonly MonthRow[], firstDay: string) => Said;
    readonly quiet: (rows: readonly QuietOrderRow[]) => Said;
    readonly slower: (rows: readonly HalfYearCustomerRow[]) => Said;
    readonly groups: (rows: readonly HalfYearGroupRow[]) => Said;
    readonly tyres: (rows: readonly MonthRow[]) => Said;
    readonly openOffers: (rows: readonly OpenOfferRow[]) => Said;
    readonly offerDays: (rows: readonly OfferDaysRow[]) => Said;
    readonly ads: (rows: readonly AdsRow[]) => Said;
  };
}

const byNet = (rows: readonly MonthRow[]) => [...rows].sort((a, b) => b.net - a.net);
export const isWaiting = (row: OpenOfferRow) => row.stage !== "draft" && row.days >= OFFER_WAIT_DAYS;
const waitingNet = (rows: readonly OpenOfferRow[]) => sumOf(rows.filter(isWaiting), (row) => row.net);
/** With fewer won offers than this, an average says nothing. */
export const ENOUGH_OFFERS = 20;
const mean = (rows: readonly OfferDaysRow[]) => Math.round(sumOf(rows, (row) => row.days) / rows.length);

export const ASK_COPY: Readonly<Record<Locale, AskCopy>> = {
  de: {
    title: "Was willst du wissen?",
    hint: "Schreib eine Frage oder nimm eine aus der Liste.",
    ask: "Fragen",
    list: "Vorbereitete Fragen",
    toList: "Vorbereitete Fragen ansehen",
    about:
      "Diese zehn Fragen rechnet die Seite wirklich aus den Beispieldaten. In eurer Firma schreibt Claude zu jeder Frage eine neue Abfrage.",
    near: (question) => `Am nächsten liegt diese vorbereitete Frage: ${question}`,
    none: "Diese Frage ist hier nicht vorbereitet.",
    noneMore:
      "In eurer Firma schreibt Claude dafür eine neue Abfrage. Hier geht es mit einer der Fragen aus der Liste weiter.",
    behind: "Abfrage und Ergebnis",
    charts: {
      customers: "Umsatz der zehn größten Kunden in zwölf Monaten",
      share: "Umsatz aller Kunden in zwölf Monaten",
      months: "Umsatz je Monat in Euro",
      quiet: "Bestellungen der letzten sechs Monate",
      slower: "Umsatz im letzten halben Jahr, verglichen mit dem halben Jahr davor",
      groups: "Umsatz je Warengruppe, vom vorletzten zum letzten halben Jahr",
      tyres: "Umsatz mit Reifen je Monat in Euro",
      offers: "Offene Angebote nach Stand, jedes so hoch wie seine Summe",
      days: "Tage vom Angebot bis zum Auftrag",
      ads: "Werbekosten je gebuchter Bestellung",
    },
    labels: {
      topThree: (share) => `${share} %`,
      others: (share, customers) => `${share} % verteilen sich auf ${customers} andere`,
      days: (n) => (n === 1 ? "1 Tag" : `${n} Tage`),
      every: (n) => `sonst alle ${n} Tage`,
      today: "heute",
      before: "vorletztes halbes Jahr",
      after: "letztes halbes Jahr",
      fromTo: (before, after) => `${before}, dann ${after}`,
      offerDay: "Angebot",
      waiting: "Seit mindestens zehn Tagen keine Mail und kein Anruf",
      offers: (n) => (n === 1 ? "1 Angebot" : `${n} Angebote`),
      name: "Name",
      customer: "Kunde",
      orders: "Bestellungen",
      net: "Umsatz",
      month: "Monat",
      group: "Warengruppe",
      offer: "Angebot",
      stage: "Stand",
      campaign: "Kampagne",
      cost: "Kosten",
      each: "Je Bestellung",
      date: "Datum",
      silent: "Tage her",
      usual: "Sonst alle",
    },
    say: {
      topCustomers: (rows) => {
        const first = rows[0];
        const share = percent(sumOf(rows, (row) => row.net) / (first?.total ?? 1));
        return {
          lead: `Die ${count(rows.length, "de")} größten bringen ${share} Prozent des Umsatzes, vorn liegt ${first?.name ?? ""} mit ${euro(first?.net ?? 0, "de")}.`,
          more: "Gerechnet sind die zwölf Monate bis heute.",
        };
      },
      topShare: (rows, customers) => {
        const [first] = rows;
        const net = sumOf(rows, (row) => row.net);
        const all = first?.total ?? 1;
        return {
          lead: `${percent(net / all)} Prozent, das sind ${euro(net, "de")} von ${euro(all, "de")} in zwölf Monaten.`,
          more: `Fiele ${first?.name ?? ""} weg, fehlten ${euro(first?.net ?? 0, "de")} im Jahr. Die übrigen ${customers - rows.length} Kunden bringen zusammen ${euro(all - net, "de")}.`,
        };
      },
      months: (rows, firstDay) => {
        const [last, best] = [rows.at(-1), byNet(rows)[0]];
        const cut = rows[0] && firstDay.slice(0, 7) === rows[0].month && Number(firstDay.slice(-2)) > 3;
        return {
          lead:
            last && best && last !== best
              ? `Im ${monthName(last.month, "de")} waren es ${euro(last.net, "de")}, am meisten kam im ${monthName(best.month, "de")} herein, ${euro(best.net, "de")}.`
              : `Im ${monthName(last?.month ?? "01", "de")} waren es ${euro(last?.net ?? 0, "de")}, so viel wie in keinem anderen Monat.`,
          more: cut
            ? `Der ${monthName(firstDay, "de")} ${firstDay.slice(0, 4)} ist nicht vollständig, denn die Daten beginnen erst am ${Number(firstDay.slice(-2))}.`
            : "",
        };
      },
      quiet: (rows) => {
        const customers = quietCustomers(rows);
        const [first] = customers;
        if (!first)
          return {
            lead: "Niemand. Alle Kunden bestellen in ihrem üblichen Abstand.",
            more: "",
          };
        return {
          lead: `${customers.length === 1 ? "Ein Kunde" : `${capital(count(customers.length, "de"))} Kunden`}, allen voran ${first.name}: sonst alle ${Math.round(first.usual_gap)} Tage eine Bestellung, jetzt seit ${first.days} Tagen keine.`,
          more: `Zusammen haben sie in zwölf Monaten ${euro(
            sumOf(customers, (row) => row.net_year),
            "de",
          )} gebracht. Jeder Strich ist eine Bestellung.`,
        };
      },
      slower: (rows) => {
        const [first] = rows;
        if (!first)
          return {
            lead: "Kein größerer Kunde bestellt weniger als vorher.",
            more: "",
          };
        const all = first.all_after / first.all_before - 1;
        return {
          lead: `${rows.length === 1 ? "Ein größerer Kunde" : `${capital(count(rows.length, "de"))} größere Kunden`}, am deutlichsten ${first.name} mit ${euro(first.net_before - first.net_after, "de")} weniger in einem halben Jahr.`,
          more: `Der Umsatz aller Kunden ist in derselben Zeit um ${percent(all)} Prozent ${all >= 0 ? "gestiegen" : "gefallen"}. Viel heißt hier: mehr als der durchschnittliche Kunde.`,
        };
      },
      groups: (rows) => {
        const [first] = rows;
        const down = rows
          .filter((row) => row.net_after < row.net_before)
          .map((row) => GROUPS.de[row.product_group].name);
        if (!first) return { lead: "Dafür gibt es noch keine Bestellungen.", more: "" };
        const word = GROUPS.de[first.product_group];
        return {
          lead: `${word.name} ${word.plural ? "wachsen" : "wächst"} am stärksten, von ${euro(first.net_before, "de")} auf ${euro(first.net_after, "de")} im halben Jahr.`,
          more: `${down.length > 0 ? `Weniger geworden ${down.length === 1 ? "ist" : "sind"} ${listing([...down].sort(), "de")}. ` : ""}Wie viel davon Saison ist, zeigen die Zahlen nicht, dafür fehlt das Jahr davor.`,
        };
      },
      tyres: (rows) => {
        const [first, second] = byNet(rows);
        if (!first || !second)
          return {
            lead: "Dafür gibt es noch zu wenige Bestellungen.",
            more: "",
          };
        const close = second.net / first.net > 0.95;
        return {
          lead: `Im ${monthName(first.month, "de")}, ${close ? "fast gleichauf mit" : "mit Abstand vor"} dem ${monthName(second.month, "de")}.`,
          more: `Das waren ${euro(first.net, "de")} und ${euro(second.net, "de")}. Gezählt ist der Umsatz, denn Stückzahlen stehen nicht in den Daten. Aus einem einzigen Jahr wird auch noch keine Regel.`,
        };
      },
      openOffers: (rows) => {
        const [first] = rows;
        if (!first) return { lead: "Keines, zurzeit ist kein Angebot offen.", more: "" };
        const waiting = waitingNet(rows);
        return {
          lead: `${euro(
            sumOf(rows, (row) => row.net),
            "de",
          )} in ${count(rows.length, "de")} Angeboten${waiting > 0 ? `, davon ${euro(waiting, "de")} ohne Kontakt seit mindestens zehn Tagen` : ""}.`,
          more: `Das größte ist „${first.title}“ für ${first.name}.`,
        };
      },
      offerDays: (rows) => {
        if (rows.length === 0)
          return {
            lead: "Das lässt sich noch nicht sagen, denn bisher ist kein Angebot gewonnen.",
            more: "",
          };
        const days = listing(
          rows.map((row) => String(row.days)),
          "de",
        );
        if (rows.length >= ENOUGH_OFFERS) return { lead: `Im Schnitt ${mean(rows)} Tage.`, more: "" };
        return {
          lead: `Das lässt sich noch nicht sagen, denn ${rows.length === 1 ? "ein gewonnenes Angebot ist" : `${count(rows.length, "de")} gewonnene Angebote sind`} dafür zu wenig.`,
          more: `Gedauert hat es ${days} Tage. Ein Mittelwert daraus wäre Zufall, mit zwanzig oder dreißig Angeboten sieht das anders aus.`,
        };
      },
      ads: (rows) => {
        const [cost, booked] = [sumOf(rows, (row) => row.cost), sumOf(rows, (row) => row.booked_orders)];
        const ranked = rankedAds(rows);
        const [dear, cheap] = [ranked[0], ranked.at(-1)];
        return {
          lead: `${booked} Bestellungen in drei Monaten für ${euro(cost, "de")}, im Schnitt also ${euro(cost / Math.max(1, booked), "de")} Werbung je Bestellung.`,
          more: `${dear && cheap ? `Am teuersten war **${dear.name}** mit ${euro(dear.each, "de")}, am günstigsten **${cheap.name}** mit ${euro(cheap.each, "de")}. ` : ""}Gezählt sind März bis Mai 2027 und nur Bestellungen nach einem Klick.`,
        };
      },
    },
  },
  en: {
    title: "What would you like to know?",
    hint: "Type a question or pick one from the list.",
    ask: "Ask",
    list: "Prepared questions",
    toList: "See the prepared questions",
    about:
      "The page really works out these ten questions from the example data. In your company, Claude writes a new query for every question.",
    near: (question) => `The nearest prepared question is this one: ${question}`,
    none: "This question is not prepared here.",
    noneMore:
      "In your company, Claude would write a new query for it. Here you can go on with a question from the list.",
    behind: "Query and result",
    charts: {
      customers: "Revenue of the ten largest customers in twelve months",
      share: "Revenue of all customers in twelve months",
      months: "Revenue per month in euros",
      quiet: "Orders in the last six months",
      slower: "Revenue in the last half-year, compared with the half-year before",
      groups: "Revenue per product group, from one half-year to the next",
      tyres: "Revenue from tyres per month in euros",
      offers: "Open offers by stage, each as tall as its value",
      days: "Days from offer to order",
      ads: "Ad spend per booked order",
    },
    labels: {
      topThree: (share) => `${share}%`,
      others: (share, customers) => `${share}% is spread over ${customers} others`,
      days: (n) => (n === 1 ? "1 day" : `${n} days`),
      every: (n) => `usually every ${n} days`,
      today: "today",
      before: "half-year before",
      after: "last half-year",
      fromTo: (before, after) => `${before}, then ${after}`,
      offerDay: "Offer",
      waiting: "No email and no call for at least ten days",
      offers: (n) => (n === 1 ? "1 offer" : `${n} offers`),
      name: "Name",
      customer: "Customer",
      orders: "Orders",
      net: "Revenue",
      month: "Month",
      group: "Product group",
      offer: "Offer",
      stage: "Stage",
      campaign: "Campaign",
      cost: "Cost",
      each: "Per order",
      date: "Date",
      silent: "Days ago",
      usual: "Usually every",
    },
    say: {
      topCustomers: (rows) => {
        const first = rows[0];
        const share = percent(sumOf(rows, (row) => row.net) / (first?.total ?? 1));
        return {
          lead: `The ${count(rows.length, "en")} largest bring ${share} per cent of revenue, led by ${first?.name ?? ""} with ${euro(first?.net ?? 0, "en")}.`,
          more: "This covers the twelve months up to today.",
        };
      },
      topShare: (rows, customers) => {
        const [first] = rows;
        const net = sumOf(rows, (row) => row.net);
        const all = first?.total ?? 1;
        return {
          lead: `${percent(net / all)} per cent, which is ${euro(net, "en")} of ${euro(all, "en")} in twelve months.`,
          more: `Without ${first?.name ?? ""}, ${euro(first?.net ?? 0, "en")} a year would be missing. The other ${customers - rows.length} customers bring ${euro(all - net, "en")} together.`,
        };
      },
      months: (rows, firstDay) => {
        const [last, best] = [rows.at(-1), byNet(rows)[0]];
        const cut = rows[0] && firstDay.slice(0, 7) === rows[0].month && Number(firstDay.slice(-2)) > 3;
        return {
          lead:
            last && best && last !== best
              ? `It was ${euro(last.net, "en")} in ${monthName(last.month, "en")}. The most came in ${monthName(best.month, "en")}, ${euro(best.net, "en")}.`
              : `It was ${euro(last?.net ?? 0, "en")} in ${monthName(last?.month ?? "01", "en")}, more than in any other month.`,
          more: cut
            ? `${monthName(firstDay, "en")} ${firstDay.slice(0, 4)} is not complete, because the data only starts on day ${Number(firstDay.slice(-2))}.`
            : "",
        };
      },
      quiet: (rows) => {
        const customers = quietCustomers(rows);
        const [first] = customers;
        if (!first)
          return {
            lead: "Nobody. All customers are ordering at their usual pace.",
            more: "",
          };
        return {
          lead: `${customers.length === 1 ? "One customer" : `${capital(count(customers.length, "en"))} customers`}, most importantly ${first.name}: usually an order every ${Math.round(first.usual_gap)} days, now none for ${first.days} days.`,
          more: `Together they brought in ${euro(
            sumOf(customers, (row) => row.net_year),
            "en",
          )} in twelve months. Each stroke is an order.`,
        };
      },
      slower: (rows) => {
        const [first] = rows;
        if (!first)
          return {
            lead: "No larger customer is ordering less than before.",
            more: "",
          };
        const all = first.all_after / first.all_before - 1;
        return {
          lead: `${rows.length === 1 ? "One larger customer" : `${capital(count(rows.length, "en"))} larger customers`}, most of all ${first.name} with ${euro(first.net_before - first.net_after, "en")} less in half a year.`,
          more: `Revenue from all customers ${all >= 0 ? "rose" : "fell"} by ${percent(all)} per cent over the same time. A lot means more than the average customer here.`,
        };
      },
      groups: (rows) => {
        const [first] = rows;
        const down = rows
          .filter((row) => row.net_after < row.net_before)
          .map((row) => GROUPS.en[row.product_group].name.toLowerCase());
        if (!first) return { lead: "There are no orders for this yet.", more: "" };
        const word = GROUPS.en[first.product_group];
        return {
          lead: `${word.name} ${word.plural ? "are" : "is"} growing the most, from ${euro(first.net_before, "en")} to ${euro(first.net_after, "en")} in half a year.`,
          more: `${down.length > 0 ? `Revenue from ${listing([...down].sort(), "en")} has gone down. ` : ""}The numbers do not show how much of this is the season, because the year before is missing.`,
        };
      },
      tyres: (rows) => {
        const [first, second] = byNet(rows);
        if (!first || !second) return { lead: "There are too few orders for this yet.", more: "" };
        const close = second.net / first.net > 0.95;
        return {
          lead: `In ${monthName(first.month, "en")}, ${close ? "almost level with" : "well ahead of"} ${monthName(second.month, "en")}.`,
          more: `That was ${euro(first.net, "en")} and ${euro(second.net, "en")}. This counts revenue, because the data has no quantities. A single year does not make a rule yet, either.`,
        };
      },
      openOffers: (rows) => {
        const [first] = rows;
        if (!first)
          return {
            lead: "None, there is no open offer at the moment.",
            more: "",
          };
        const waiting = waitingNet(rows);
        return {
          lead: `${euro(
            sumOf(rows, (row) => row.net),
            "en",
          )} in ${count(rows.length, "en")} offers${waiting > 0 ? `, of which ${euro(waiting, "en")} without contact for at least ten days` : ""}.`,
          more: `The largest is “${first.title}” for ${first.name}.`,
        };
      },
      offerDays: (rows) => {
        if (rows.length === 0)
          return {
            lead: "It is too early to say, because no offer has been won yet.",
            more: "",
          };
        const days = listing(
          rows.map((row) => String(row.days)),
          "en",
        );
        if (rows.length >= ENOUGH_OFFERS) return { lead: `${mean(rows)} days on average.`, more: "" };
        return {
          lead: `It is too early to say, because ${rows.length === 1 ? "one won offer is" : `${count(rows.length, "en")} won offers are`} not enough.`,
          more: `It took ${days} days. An average of these would be chance. With twenty or thirty offers that changes.`,
        };
      },
      ads: (rows) => {
        const [cost, booked] = [sumOf(rows, (row) => row.cost), sumOf(rows, (row) => row.booked_orders)];
        const ranked = rankedAds(rows);
        const [dear, cheap] = [ranked[0], ranked.at(-1)];
        return {
          lead: `${booked} orders in three months for ${euro(cost, "en")}, so ${euro(cost / Math.max(1, booked), "en")} of advertising per order on average.`,
          more: `${dear && cheap ? `**${dear.name}** was the most expensive at ${euro(dear.each, "en")}, **${cheap.name}** the cheapest at ${euro(cheap.each, "en")}. ` : ""}This covers March to May 2027 and only orders after a click.`,
        };
      },
    },
  },
};

/** Campaigns with at least one booked order, the most expensive order first. */
export function rankedAds(rows: readonly AdsRow[]): readonly (AdsRow & { readonly each: number })[] {
  return rows
    .filter((row) => row.booked_orders > 0)
    .map((row) => ({ ...row, each: row.cost / row.booked_orders }))
    .sort((a, b) => b.each - a.each);
}
