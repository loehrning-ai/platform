/**
 * The words of the three report pages. Every number comes in as an argument,
 * so no sentence can say something the data does not. `**` marks bold text.
 */
import type { Locale } from "@/lib/i18n/locale";
import { day, euro } from "../app/format";
import type { AdsFacts, Campaign, Platform, WeekFacts } from "./facts";
import { GROUPS, PLATFORMS, between, capital, count, monthName, percent } from "./words";

export interface Source {
  readonly label: string;
  readonly href: string;
}

interface Explained {
  readonly text: string;
  readonly source: Source;
}

interface ReportCopy {
  readonly shared: {
    readonly why: string;
    readonly query: string;
    readonly rows: string;
    readonly read: (parts: string) => string;
    readonly rule: string;
  };
  readonly ads: {
    readonly title: string;
    readonly answer: (facts: AdsFacts) => string;
    readonly mode: string;
    readonly claimed: string;
    readonly booked: string;
    readonly allClaimed: string;
    readonly allBooked: (claimed: number) => string;
    readonly legendClaimed: string;
    readonly legendBooked: string;
    readonly legendOpen: string;
    readonly spent: (cost: string) => string;
    readonly ofClaimed: (booked: number, claimed: number) => string;
    readonly slipOpen: string;
    readonly table: {
      readonly caption: string;
      readonly campaign: string;
      readonly cost: string;
      readonly claimed: string;
      readonly booked: string;
      readonly each: string;
      readonly none: string;
    };
    readonly whyTitle: string;
    readonly why: readonly Explained[];
    readonly limitTitle: string;
    readonly known: (facts: AdsFacts, brand: Campaign | undefined) => string;
    readonly limit: string;
    readonly planTitle: string;
    readonly plan: (facts: AdsFacts) => readonly { readonly title: string; readonly text: string }[];
    readonly personTitle: string;
    readonly person: string;
    readonly google: Explained;
    readonly evidence: string;
    readonly evidenceRule: string;
    readonly order: {
      readonly date: string;
      readonly customer: string;
      readonly campaign: string;
      readonly net: string;
    };
  };
  readonly week: {
    readonly title: (facts: WeekFacts) => string;
    readonly byline: (today: string) => string;
    readonly open: string;
    readonly approve: string;
    readonly approved: string;
    readonly takeBack: string;
    readonly topics: {
      readonly revenue: string;
      readonly groups: string;
      readonly customers: string;
      readonly offers: string;
      readonly ads: string;
    };
    readonly revenue: (facts: WeekFacts) => string;
    readonly groups: (facts: WeekFacts) => string;
    readonly customers: (facts: WeekFacts) => string;
    readonly offers: (facts: WeekFacts) => string;
    readonly ads: (facts: WeekFacts) => string;
    readonly rules: {
      readonly revenue: string;
      readonly groups: string;
      readonly customers: string;
      readonly offers: string;
      readonly ads: string;
    };
    readonly chart: string;
    readonly lastWeek: string;
    readonly average: (net: string) => string;
    readonly weekOf: (date: string) => string;
    readonly orders: (count: number) => string;
    readonly waiting: string;
    readonly columns: Readonly<
      Record<
        | "week"
        | "orders"
        | "net"
        | "group"
        | "usual"
        | "change"
        | "customer"
        | "last"
        | "days"
        | "gap"
        | "year"
        | "offer"
        | "state"
        | "platform"
        | "month"
        | "cost"
        | "claimed"
        | "booked"
        | "date",
        string
      >
    >;
    readonly allOrders: string;
  };
}

/** The page that explains it, once in each language. */
const GOOGLE_HELP = "https://support.google.com/google-ads/answer/15299024";
const GOOGLE_SERVER = "https://github.com/googleads/google-ads-mcp";

const campaign = (facts: AdsFacts, id: string): Campaign | undefined =>
  facts.platforms.flatMap((platform) => platform.campaigns).find((row) => row.campaign_id === id);

const each = (platform: Platform, locale: Locale) =>
  platform.perOrder === null ? null : euro(platform.perOrder, locale);

export const REPORT_COPY: Readonly<Record<Locale, ReportCopy>> = {
  de: {
    shared: {
      why: "Woher?",
      query: "Abfrage",
      rows: "Ergebnis",
      read: (parts) => `Gelesen: ${parts}.`,
      rule: "So gerechnet",
    },
    ads: {
      title: "Wo geben wir Geld aus, das nichts bringt?",
      answer: ({ worst, other }) => {
        if (!worst || !other) return "Für diese Monate gibt es keine Werbezahlen.";
        const [a, b] = [each(worst, "de"), each(other, "de")];
        const name = PLATFORMS[worst.id];
        if (a === null)
          return `Bei ${name}, denn dort stehen ${euro(worst.cost, "de")} keiner einzigen Bestellung gegenüber.`;
        return `Am ehesten bei ${name}: Auf jede gebuchte Bestellung kamen dort **${a}** Werbekosten, bei ${PLATFORMS[other.id]} waren es **${b ?? "0 €"}**.`;
      },
      mode: "Welche Bestellungen zählen",
      claimed: "Behauptet",
      booked: "Gebucht",
      allClaimed: "Bestellungen melden Google Ads und Meta für März bis Mai.",
      allBooked: (claimed) => `der ${claimed} gemeldeten Bestellungen stehen auch in den Büchern.`,
      legendClaimed: "Bestellung, die Google Ads oder Meta sich selbst zuschreibt.",
      legendBooked: "Bestellung in den Büchern. Der Kunde hat in den 30 Tagen davor auf die Anzeige geklickt.",
      legendOpen: "Nur gemeldet. In den Büchern gibt es dazu keine Bestellung nach einem Klick.",
      spent: (cost) => `${cost} Werbekosten`,
      ofClaimed: (booked, claimed) => `${booked} von ${claimed}`,
      slipOpen: "Gemeldet, aber nicht in den Büchern",
      table: {
        caption: "Kosten, Bestellungen und Umsatz je Kampagne, März bis Mai 2027",
        campaign: "Kampagne",
        cost: "Kosten",
        claimed: "Behauptet",
        booked: "Gebucht",
        each: "Kosten je gebuchter Bestellung",
        none: "keine",
      },
      whyTitle: "Warum die Plattformen mehr melden",
      why: [
        {
          text: "Jede Plattform zählt für sich, deshalb kann dieselbe Bestellung bei Google und bei Meta stehen.",
          source: {
            label: "Google über die Zählweise der Plattformen",
            href: `${GOOGLE_HELP}?hl=de`,
          },
        },
        {
          text: "Meta zählt je nach Einstellung auch Kunden mit, die eine Anzeige nur gesehen und nicht angeklickt haben.",
          source: {
            label: "Meta über die Einstellung",
            href: "https://de-de.facebook.com/business/help/460276478298895",
          },
        },
      ],
      limitTitle: "Was die Zahlen nicht zeigen",
      known: ({ known, booked }, brand) => {
        const all =
          known === booked ? `Alle ${booked} gebuchten Bestellungen` : `${known} von ${booked} gebuchten Bestellungen`;
        const own =
          brand && brand.booked_orders > 0 && brand.known_orders === brand.booked_orders
            ? `, auch die ${count(brand.booked_orders, "de")} über die Suche nach unserem Namen`
            : "";
        return `${all} kamen von Kunden, die vorher schon bestellt hatten${own}. Ob sie auch ohne Anzeige bestellt hätten, zeigen die Zahlen nicht.`;
      },
      limit:
        "Wer eine Anzeige sieht und dann anruft, fehlt in dieser Rechnung, denn ein Anruf hinterlässt keinen Klick.",
      planTitle: "Das schlägt Claude vor",
      plan: (facts) => {
        const [fresh, season, brand] = [
          campaign(facts, "m-new"),
          campaign(facts, "m-season"),
          campaign(facts, "g-brand"),
        ];
        return [
          ...(fresh && fresh.known_orders === fresh.booked_orders
            ? [
                {
                  title: `„${fresh.name}“ anhalten.`,
                  text: `Die Kampagne hat in drei Monaten ${euro(fresh.cost, "de")} gekostet und keinen neuen Händler gebracht. ${capital(count(fresh.booked_orders, "de"))} Bestellungen stehen in den Büchern, ${allDe(fresh.booked_orders)} von bestehenden Kunden.`,
                },
              ]
            : []),
          ...(season
            ? [
                {
                  title: `„${season.name}“ im nächsten Jahr nicht einfach wiederholen.`,
                  text: `${euro(season.cost, "de")} brachten ${count(season.booked_orders, "de")} Bestellungen${season.buyers === 1 && season.booked_orders > 1 ? `, ${allDe(season.booked_orders)} von einem Kunden (${season.booked[0]?.name ?? ""})` : ""}.`,
                },
              ]
            : []),
          ...(brand
            ? [
                {
                  title: "Die Suche nach unserem Namen einen Monat aussetzen.",
                  text: `Wenn die ${count(brand.buyers, "de")} Kunden von dort im gewohnten Abstand weiter bestellen, spricht das dafür, dass es die Anzeige nicht braucht.`,
                },
              ]
            : []),
        ];
      },
      personTitle: "Das entscheidet Jana",
      person:
        "Budgets und Kampagnen ändert Jana selbst in Google Ads und bei Meta. Claude darf in beiden Konten nur lesen.",
      google: {
        text: "Googles eigener Server für KI-Programme kann mehr als lesen. Nach einem Probelauf ändert er auszuschließende Suchbegriffe, Labels und Assets, also Bausteine von Anzeigen. Budgets und Gebote kann er nicht ändern (Stand 26. Dezember 2026).",
        source: { label: "Googles Server ansehen", href: GOOGLE_SERVER },
      },
      evidence: "Die gebuchten Bestellungen und die Abfrage",
      evidenceRule:
        "Kosten und gemeldete Bestellungen kommen aus den Werbekonten, die gebuchten aus den eigenen Bestellungen. Eine Bestellung gehört zu der Kampagne, deren Anzeige der Kunde in den 30 Tagen davor angeklickt hat.",
      order: {
        date: "Datum",
        customer: "Kunde",
        campaign: "Kampagne",
        net: "Umsatz",
      },
    },
    week: {
      title: ({ monday, sunday }) => {
        const sameMonth = monday.slice(0, 7) === sunday.slice(0, 7);
        return `Die Woche vom ${sameMonth ? `${Number(monday.slice(-2))}.` : day(monday, "de")} bis ${day(sunday, "de")}`;
      },
      byline: (today) => `Montag, ${day(today, "de", true)}. Claude hat diese Seite für Jana geschrieben.`,
      open: "Entwurf. Noch hat ihn niemand freigegeben.",
      approve: "Für Notion freigeben",
      approved: "Freigegeben. In eurer Firma stünde die Seite jetzt in Notion, hier wird nichts gesendet.",
      takeBack: "Zurücknehmen",
      topics: {
        revenue: "Umsatz",
        groups: "Warengruppen",
        customers: "Kunden",
        offers: "Angebote",
        ads: "Werbung",
      },
      revenue: ({ last, average, change, lowest, highest }) => {
        const pct = percent(change);
        const compared =
          pct === "0"
            ? `so viel wie im Schnitt der acht Wochen davor`
            : `${pct} Prozent ${change > 0 ? "mehr" : "weniger"} als im Schnitt der acht Wochen davor (${euro(average, "de")})`;
        const range =
          last.net > highest
            ? " Mehr war es in keiner dieser acht Wochen."
            : last.net < lowest
              ? " Weniger war es in keiner dieser acht Wochen."
              : ` Das ist eine normale Woche, davor lag der Umsatz zwischen ${euro(lowest, "de")} und ${euro(highest, "de")}.`;
        return `Es kamen ${last.orders} Bestellungen über **${euro(last.net, "de")}** herein, ${compared}.${range}`;
      },
      groups: ({ groups, orders }) => {
        const [up, down] = [groups[0], groups.at(-1)];
        if (!up || !down) return "In dieser Woche gab es keine Bestellungen.";
        const [a, b] = [GROUPS.de[up.product_group], GROUPS.de[down.product_group]];
        const largest = orders.find((order) => order.product_group === up.product_group);
        const top = largest ? ` Die größte über ${euro(largest.net, "de")} kam von ${largest.name}.` : "";
        return `Am weitesten über dem Üblichen ${a.plural ? "lagen" : "lag"} **${a.name}** mit ${euro(up.net, "de")} statt ${euro(up.usual_net, "de")}, bei ${ordersDe(up.orders)} statt ${between(up.usual_orders, "de")}.${top} Am weitesten darunter ${b.plural ? "lagen" : "lag"} **${b.name}** mit ${euro(down.net, "de")} statt ${euro(down.usual_net, "de")}. Warum, zeigen die Zahlen nicht.`;
      },
      customers: ({ quiet }) => {
        const fresh = quiet.filter((row) => row.is_new === 1);
        const old = quiet.filter((row) => row.is_new === 0);
        const first = old[0];
        const names = fresh.map((row) => `**${row.name}** (${euro(row.net, "de")} in zwölf Monaten)`).join(", ");
        const news = fresh.length === 0 ? "Neu still geworden ist kein Kunde" : `Neu still geworden: ${names}`;
        if (!first) return `${news}.`;
        const rest = old.length === 1 ? "einer lässt" : `${count(old.length, "de")} lassen`;
        return `${news}, aber ${rest} schon länger auf die nächste Bestellung warten. Am meisten hängt an **${first.name}** mit ${euro(first.net, "de")} in zwölf Monaten. Sonst kommt von dort alle ${Math.round(first.usual_gap)} Tage eine Bestellung, jetzt seit ${first.days} Tagen keine.`;
      },
      offers: ({ offers }) => {
        const [won, lost, waiting] = [offersOf(offers, "won"), offersOf(offers, "lost"), offersOf(offers, "waiting")];
        const oldest = waiting.rows[0];
        const wonText =
          won.rows.length === 0
            ? "Gewonnen haben wir letzte Woche kein Angebot"
            : `Gewonnen haben wir ${won.rows.length === 1 ? "ein Angebot" : `${count(won.rows.length, "de")} Angebote`} über ${won.rows.length === 1 ? "" : "zusammen "}**${euro(won.net, "de")}**`;
        const lostText =
          lost.rows.length === 0
            ? "verloren keines"
            : `verloren ${count(lost.rows.length, "de")} über ${euro(lost.net, "de")}`;
        const waitText = oldest
          ? ` Bei ${waiting.rows.length === 1 ? "einem weiteren" : `${count(waiting.rows.length, "de")} weiteren`} über ${euro(waiting.net, "de")} gab es seit mindestens zehn Tagen keine Mail und keinen Anruf, am längsten bei ${oldest.name} (${oldest.days} Tage).`
          : " Kein Angebot wartet länger als zehn Tage.";
        return `${wonText}, ${lostText}.${waitText}`;
      },
      ads: ({ ads }) => {
        const [first] = ads;
        if (!first) return "Für den letzten Monat gibt es noch keine Werbezahlen.";
        const [cost, claimed, booked] = [total(ads, "cost"), total(ads, "claimed_orders"), total(ads, "booked_orders")];
        return `Im ${monthName(first.month, "de")} kosteten die Anzeigen ${euro(cost, "de")}. Google Ads und Meta melden dafür ${claimed} Bestellungen, in den Büchern stehen **${booked}**. Für einzelne Wochen haben wir keine Werbezahlen.`;
      },
      rules: {
        revenue:
          "Eine Woche geht von Montag bis Sonntag. Der Schnitt ist der Umsatz der acht Wochen vor der letzten, geteilt durch acht.",
        groups:
          "Verglichen wird die letzte Woche mit dem Schnitt der acht Wochen davor. Oben steht das größte Plus, unten das größte Minus.",
        customers:
          "Still ist ein Kunde, wenn die letzte Bestellung mehr als anderthalbmal so lange her ist wie sonst zwischen zwei Bestellungen liegt. Neu heißt, dass das vor sieben Tagen noch nicht so war.",
        offers:
          "Gewonnen und verloren zählt, was letzte Woche entschieden wurde. Ein Angebot wartet, wenn es verschickt ist und seit zehn Tagen niemand geschrieben oder angerufen hat.",
        ads: "Die Werbekonten sind nach Monaten gespeichert, deshalb steht hier der letzte volle Monat.",
      },
      chart: "Umsatz je Woche in Euro",
      lastWeek: "Letzte Woche",
      average: (net) => `Schnitt der acht Wochen davor, ${net}`,
      weekOf: (date) => `Woche ab ${date}`,
      orders: (n) => (n === 1 ? "1 Bestellung" : `${n} Bestellungen`),
      waiting: "Wartet",
      columns: {
        week: "Woche ab",
        orders: "Bestellungen",
        net: "Umsatz",
        group: "Warengruppe",
        usual: "Sonst",
        change: "Unter\u00adschied",
        customer: "Kunde",
        last: "Letzte Bestellung",
        days: "Tage her",
        gap: "Sonst alle",
        year: "In 12 Monaten",
        offer: "Angebot",
        state: "Stand",
        platform: "Plattform",
        month: "Monat",
        cost: "Kosten",
        claimed: "Behauptet",
        booked: "Gebucht",
        date: "Datum",
      },
      allOrders: "Alle Bestellungen der letzten Woche",
    },
  },
  en: {
    shared: {
      why: "Where from?",
      query: "Query",
      rows: "Result",
      read: (parts) => `Read: ${parts}.`,
      rule: "How it is worked out",
    },
    ads: {
      title: "Where are we spending money that brings nothing?",
      answer: ({ worst, other }) => {
        if (!worst || !other) return "There are no ad figures for these months.";
        const [a, b] = [each(worst, "en"), each(other, "en")];
        const name = PLATFORMS[worst.id];
        if (a === null)
          return `On ${name}, because the ${euro(worst.cost, "en")} spent there did not lead to a single order.`;
        return `Most likely on ${name}, where every booked order took **${a}** of advertising. On ${PLATFORMS[other.id]} it was **${b ?? "€0"}**.`;
      },
      mode: "Which orders count",
      claimed: "Claimed",
      booked: "Booked",
      allClaimed: "orders are claimed by Google Ads and Meta for March to May.",
      allBooked: (claimed) => `of the ${claimed} claimed orders are also in the books.`,
      legendClaimed: "Order that Google Ads or Meta credits to its own ad.",
      legendBooked: "Order in the books. The customer clicked the ad in the 30 days before.",
      legendOpen: "Only claimed. The books have no order after a click to match it.",
      spent: (cost) => `${cost} spent`,
      ofClaimed: (booked, claimed) => `${booked} of ${claimed}`,
      slipOpen: "Claimed, but not in the books",
      table: {
        caption: "Cost, orders and revenue per campaign, March to May 2027",
        campaign: "Campaign",
        cost: "Cost",
        claimed: "Claimed",
        booked: "Booked",
        each: "Cost per booked order",
        none: "none",
      },
      whyTitle: "Why the platforms claim more",
      why: [
        {
          text: "Each platform counts for itself, so the same order can appear at Google and at Meta.",
          source: {
            label: "Google on how platforms count",
            href: `${GOOGLE_HELP}?hl=en`,
          },
        },
        {
          text: "Depending on the setting, Meta also counts customers who only saw an ad and did not click it.",
          source: {
            label: "Meta on the setting",
            href: "https://en-gb.facebook.com/business/help/460276478298895",
          },
        },
      ],
      limitTitle: "What the numbers do not show",
      known: ({ known, booked }, brand) => {
        const all = known === booked ? `All ${booked} booked orders` : `${known} of ${booked} booked orders`;
        const own =
          brand && brand.booked_orders > 0 && brand.known_orders === brand.booked_orders
            ? `, including the ${count(brand.booked_orders, "en")} from searches for our own name`
            : "";
        return `${all} came from customers who had ordered before${own}. The numbers do not show whether they would have ordered without the ad.`;
      },
      limit: "Anyone who sees an ad and then phones is missing here, because a call leaves no click behind.",
      planTitle: "What Claude proposes",
      plan: (facts) => {
        const [fresh, season, brand] = [
          campaign(facts, "m-new"),
          campaign(facts, "m-season"),
          campaign(facts, "g-brand"),
        ];
        return [
          ...(fresh && fresh.known_orders === fresh.booked_orders
            ? [
                {
                  title: `Stop “${fresh.name}”.`,
                  text: `In three months the campaign cost ${euro(fresh.cost, "en")} and brought no new dealer. ${capital(count(fresh.booked_orders, "en"))} orders are in the books, ${allEn(fresh.booked_orders)} from existing customers.`,
                },
              ]
            : []),
          ...(season
            ? [
                {
                  title: `Do not simply repeat “${season.name}” next year.`,
                  text: `${euro(season.cost, "en")} brought ${count(season.booked_orders, "en")} orders${season.buyers === 1 && season.booked_orders > 1 ? `, ${allEn(season.booked_orders)} from one customer (${season.booked[0]?.name ?? ""})` : ""}.`,
                },
              ]
            : []),
          ...(brand
            ? [
                {
                  title: "Pause the ad on our own name for a month.",
                  text: `If the ${count(brand.buyers, "en")} customers who came from there keep ordering at their usual pace, that suggests the ad is not needed.`,
                },
              ]
            : []),
        ];
      },
      personTitle: "What Jana decides",
      person:
        "Every change to budgets and campaigns is made by Jana, directly in Google Ads and Meta. Claude can only read in both accounts.",
      google: {
        text: "Google's own server for AI programs can do more than read. After a dry run it changes negative keywords, labels and assets, which are the building blocks of ads. It cannot change budgets or bids (as of 26 December 2026).",
        source: { label: "See Google's server", href: GOOGLE_SERVER },
      },
      evidence: "The booked orders and the query",
      evidenceRule:
        "Costs and claimed orders come from the ad accounts, booked orders from the firm's own books. An order belongs to the campaign whose ad the customer clicked in the 30 days before.",
      order: {
        date: "Date",
        customer: "Customer",
        campaign: "Campaign",
        net: "Revenue",
      },
    },
    week: {
      title: ({ monday, sunday }) => {
        const sameMonth = monday.slice(0, 7) === sunday.slice(0, 7);
        return `The week of ${sameMonth ? Number(monday.slice(-2)) : day(monday, "en")} to ${day(sunday, "en")}`;
      },
      byline: (today) => `Monday, ${day(today, "en", true)}. Claude wrote this page for Jana.`,
      open: "Draft. Nobody has approved it yet.",
      approve: "Approve for Notion",
      approved: "Approved. In your company the page would now be in Notion. Nothing is sent from here.",
      takeBack: "Take back",
      topics: {
        revenue: "Revenue",
        groups: "Product groups",
        customers: "Customers",
        offers: "Offers",
        ads: "Ads",
      },
      revenue: ({ last, average, change, lowest, highest }) => {
        const pct = percent(change);
        const compared =
          pct === "0"
            ? `as much as the average of the eight weeks before`
            : `${pct} per cent ${change > 0 ? "more" : "less"} than the average of the eight weeks before (${euro(average, "en")})`;
        const range =
          last.net > highest
            ? " None of those eight weeks brought more."
            : last.net < lowest
              ? " None of those eight weeks brought less."
              : ` That is a normal week. Before it, revenue was between ${euro(lowest, "en")} and ${euro(highest, "en")}.`;
        return `${last.orders} orders worth **${euro(last.net, "en")}** came in, ${compared}.${range}`;
      },
      groups: ({ groups, orders }) => {
        const [up, down] = [groups[0], groups.at(-1)];
        if (!up || !down) return "There were no orders last week.";
        const [a, b] = [GROUPS.en[up.product_group], GROUPS.en[down.product_group]];
        const largest = orders.find((order) => order.product_group === up.product_group);
        const top = largest ? ` The largest, worth ${euro(largest.net, "en")}, came from ${largest.name}.` : "";
        return `**${a.name}** ${a.plural ? "were" : "was"} furthest above the usual, at ${euro(up.net, "en")} instead of ${euro(up.usual_net, "en")}, with ${ordersEn(up.orders)} instead of ${between(up.usual_orders, "en")}.${top} **${b.name}** ${b.plural ? "were" : "was"} furthest below, at ${euro(down.net, "en")} instead of ${euro(down.usual_net, "en")}. The numbers do not show why.`;
      },
      customers: ({ quiet }) => {
        const fresh = quiet.filter((row) => row.is_new === 1);
        const old = quiet.filter((row) => row.is_new === 0);
        const first = old[0];
        const names = fresh.map((row) => `**${row.name}** (${euro(row.net, "en")} in twelve months)`).join(", ");
        const news = fresh.length === 0 ? "No customer has newly gone quiet" : `Newly quiet: ${names}`;
        if (!first) return `${news}.`;
        const rest = old.length === 1 ? "one has" : `${count(old.length, "en")} have`;
        return `${news}, but ${rest} kept us waiting for the next order for some time. Most is at stake with **${first.name}** at ${euro(first.net, "en")} in twelve months. They usually order every ${Math.round(first.usual_gap)} days, and now there has been nothing for ${first.days} days.`;
      },
      offers: ({ offers }) => {
        const [won, lost, waiting] = [offersOf(offers, "won"), offersOf(offers, "lost"), offersOf(offers, "waiting")];
        const oldest = waiting.rows[0];
        const wonText =
          won.rows.length === 0
            ? "We won no offers last week"
            : `We won ${won.rows.length === 1 ? "one offer" : `${count(won.rows.length, "en")} offers`} worth **${euro(won.net, "en")}**${won.rows.length === 1 ? "" : " together"}`;
        const lostText =
          lost.rows.length === 0
            ? "and lost none"
            : `and lost ${count(lost.rows.length, "en")} worth ${euro(lost.net, "en")}`;
        const waitText = oldest
          ? ` ${capital(count(waiting.rows.length, "en"))} more, worth ${euro(waiting.net, "en")}, ${waiting.rows.length === 1 ? "has" : "have"} had no email and no call for at least ten days. ${oldest.name} has waited longest (${oldest.days} days).`
          : " No offer has been waiting for more than ten days.";
        return `${wonText} ${lostText}.${waitText}`;
      },
      ads: ({ ads }) => {
        const [first] = ads;
        if (!first) return "There are no ad figures for last month yet.";
        const [cost, claimed, booked] = [total(ads, "cost"), total(ads, "claimed_orders"), total(ads, "booked_orders")];
        return `The ads cost ${euro(cost, "en")} in ${monthName(first.month, "en")}. Google Ads and Meta claim ${claimed} orders for it, the books show **${booked}**. We have no ad figures for single weeks.`;
      },
      rules: {
        revenue:
          "A week runs from Monday to Sunday. The average is the revenue of the eight weeks before last week, divided by eight.",
        groups:
          "Last week is compared with the average of the eight weeks before. The biggest rise is at the top, the biggest fall at the bottom.",
        customers:
          "A customer is quiet when the last order is more than one and a half times as long ago as the usual gap between two orders. New means that this was not yet so seven days ago.",
        offers:
          "Won and lost are the offers decided last week. An offer is waiting when it has been sent and nobody has written or called for ten days.",
        ads: "The ad accounts are stored by month, so this is the last full month.",
      },
      chart: "Revenue per week in euros",
      lastWeek: "Last week",
      average: (net) => `Average of the eight weeks before, ${net}`,
      weekOf: (date) => `Week of ${date}`,
      orders: (n) => (n === 1 ? "1 order" : `${n} orders`),
      waiting: "Waiting",
      columns: {
        week: "Week of",
        orders: "Orders",
        net: "Revenue",
        group: "Product group",
        usual: "Usually",
        change: "Difference",
        customer: "Customer",
        last: "Last order",
        days: "Days ago",
        gap: "Usually every",
        year: "In 12 months",
        offer: "Offer",
        state: "Status",
        platform: "Platform",
        month: "Month",
        cost: "Cost",
        claimed: "Claimed",
        booked: "Booked",
        date: "Date",
      },
      allOrders: "All orders of last week",
    },
  },
};

const allDe = (n: number) => (n === 2 ? "beide" : "alle");
const allEn = (n: number) => (n === 2 ? "both" : "all");

function ordersDe(n: number): string {
  return n === 1 ? "einer Bestellung" : `${count(n, "de")} Bestellungen`;
}

function ordersEn(n: number): string {
  return n === 1 ? "one order" : `${count(n, "en")} orders`;
}

function offersOf(offers: WeekFacts["offers"], state: "won" | "lost" | "waiting") {
  const rows = offers.filter((row) => row.state === state);
  return { rows, net: rows.reduce((sum, row) => sum + row.net, 0) };
}

function total<Key extends "cost" | "claimed_orders" | "booked_orders">(rows: WeekFacts["ads"], key: Key): number {
  return rows.reduce((sum, row) => sum + row[key], 0);
}
