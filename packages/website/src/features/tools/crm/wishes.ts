/**
 * The eight wishes of the example CRM: the sentence somebody at Speichenhof
 * says, the systems it needs and who keeps which decision. The same texts
 * stand on the page and in the starter app.
 */
import type { Locale } from "@/lib/i18n/locale";
import { WISH_IDS, type WishId } from "./model";
import type { QueryId } from "./queries";

export const SYSTEM_IDS = ["excel", "bigquery", "slack", "notion", "mail", "google-ads", "meta"] as const;
export type SystemId = (typeof SYSTEM_IDS)[number];

/** "writes" always means: after a person has approved it. */
export type Access = "reads" | "writes";

export interface SystemText {
  readonly name: string;
  /** What the line between the system and the app stands for. */
  readonly line: string;
  /** What is read, where there is room for it. */
  readonly what?: string;
}

export interface System {
  readonly id: SystemId;
  readonly access: Access;
  readonly text: Readonly<Record<Locale, SystemText>>;
}

export const SYSTEMS: readonly System[] = [
  {
    id: "excel",
    access: "reads",
    text: { de: { name: "Excel", line: "einmal gelesen" }, en: { name: "Excel", line: "read once" } },
  },
  {
    id: "bigquery",
    access: "reads",
    text: {
      de: { name: "BigQuery", line: "liest", what: "Bestellungen" },
      en: { name: "BigQuery", line: "reads", what: "orders" },
    },
  },
  {
    id: "slack",
    access: "writes",
    text: {
      de: { name: "Slack", line: "schreibt nach Freigabe" },
      en: { name: "Slack", line: "writes after approval" },
    },
  },
  {
    id: "notion",
    access: "writes",
    text: {
      de: { name: "Notion", line: "schreibt nach Freigabe" },
      en: { name: "Notion", line: "writes after approval" },
    },
  },
  {
    id: "mail",
    access: "writes",
    text: {
      de: { name: "E-Mail", line: "schreibt nach Freigabe" },
      en: { name: "Email", line: "writes after approval" },
    },
  },
  {
    id: "google-ads",
    access: "reads",
    text: {
      de: { name: "Google Ads", line: "liest", what: "Kosten" },
      en: { name: "Google Ads", line: "reads", what: "costs" },
    },
  },
  {
    id: "meta",
    access: "reads",
    text: { de: { name: "Meta", line: "liest", what: "Kosten" }, en: { name: "Meta", line: "reads", what: "costs" } },
  },
];

/** "liest Bestellungen", "schreibt nach Freigabe" */
export const lineOf = ({ line, what }: SystemText): string => (what ? `${line} ${what}` : line);

export type Speaker = "jana" | "mehmet";

export interface WishText {
  /** The wish as it is said, without quotation marks. */
  readonly sentence: string;
  /** The wish in two or three words, for the list of wishes. */
  readonly short: string;
  readonly reads: string;
  readonly writes: string;
  /** What a person keeps deciding. */
  readonly person: string;
  /** The rule Claude builds in, in plain words. The query stands below it. */
  readonly rule: string;
}

export interface Wish {
  readonly id: WishId;
  readonly speaker: Speaker;
  readonly systems: readonly SystemId[];
  /** The query this wish needs, shown under "Was Claude dafür baut". */
  readonly query: QueryId;
  readonly text: Readonly<Record<Locale, WishText>>;
}

const BY_ID: Readonly<Record<WishId, Omit<Wish, "id">>> = {
  list: {
    speaker: "mehmet",
    systems: ["excel"],
    query: "customers",
    text: {
      de: {
        sentence:
          "Mach aus unserer Excel-Liste eine Kundenliste, die man durchsuchen kann. Wenn ein Kunde doppelt ist, frag mich.",
        short: "Kundenliste",
        reads: "Die ganze Excel-Liste, auch die doppelten Zeilen.",
        writes: "Nur in das neue CRM. Die Excel-Datei bleibt, wie sie ist.",
        person: "Mehmet entscheidet bei jedem Paar, ob es derselbe Kunde ist.",
        rule: "Zwei Zeilen, die sich ähnlich sehen, führt die App nicht selbst zusammen. Sie zeigt beide und fragt.",
      },
      en: {
        sentence:
          "Turn our Excel list into a customer list we can search. If a customer is in there twice, ask me.",
        short: "Customer list",
        reads: "The whole Excel list, duplicate rows included.",
        writes: "Only to the new CRM. The Excel file stays as it is.",
        person: "Mehmet decides for each pair whether it is the same customer.",
        rule: "The app never merges two similar rows by itself. It shows both and asks.",
      },
    },
  },
  history: {
    speaker: "mehmet",
    systems: ["bigquery"],
    query: "customer-months",
    text: {
      de: {
        sentence: "Zeig mir bei jedem Kunden Bestellungen und Angebote auf einen Blick.",
        short: "Bestellungen je Kunde",
        reads: "Die Bestellungen der letzten zwölf Monate und alle Angebote.",
        writes: "Nichts.",
        person: "Was ein Kunde als Nächstes braucht, beurteilt, wer ihn betreut.",
        rule: "Zu jedem Kunden gehört eine Zeile je Monat mit der Zahl der Bestellungen und ihrer Summe.",
      },
      en: {
        sentence: "Show me each customer’s orders and offers at a glance.",
        short: "Orders per customer",
        reads: "The orders of the last twelve months and all offers.",
        writes: "Nothing.",
        person: "Whoever looks after a customer judges what they need next.",
        rule: "Each customer has one row per month with the number of orders and their total.",
      },
    },
  },
  board: {
    speaker: "mehmet",
    systems: ["bigquery"],
    query: "offers",
    text: {
      de: {
        sentence: "Stell die offenen Angebote in Spalten, die ich verschieben kann.",
        short: "Angebote in Spalten",
        reads: "Alle Angebote mit Summe, Stand und letztem Kontakt.",
        writes: "Den Stand eines Angebots, wenn Mehmet es verschiebt, und nur im CRM.",
        person: "Mehmet entscheidet, wann ein Angebot gewonnen oder verloren ist.",
        rule: "Jedes Angebot steht in der Spalte seines Standes, das älteste ohne Kontakt oben.",
      },
      en: {
        sentence: "Put the open offers into columns so that I can move them.",
        short: "Offers in columns",
        reads: "All offers with their value, stage and last contact.",
        writes: "The stage of an offer when Mehmet moves it, and only in the CRM.",
        person: "Mehmet decides when an offer is won or lost.",
        rule: "Each offer stands in the column of its stage, the one without contact for longest at the top.",
      },
    },
  },
  calls: {
    speaker: "mehmet",
    systems: ["bigquery", "slack"],
    query: "calls",
    text: {
      de: {
        sentence: "Sag mir jeden Morgen in Slack, wen ich anrufen soll und warum.",
        short: "Anrufliste in Slack",
        reads: "Wann jeder Kunde zuletzt bestellt hat, wie viele Tage sonst dazwischen liegen und welche Angebote warten.",
        writes: "Jeden Morgen eine Nachricht an Mehmet. Aufbau und Uhrzeit hat er einmal freigegeben.",
        person: "Mehmet ruft an. Er entscheidet auch, wen er heute auslässt.",
        rule: "Auf die Liste kommt, wer anderthalbmal so lange nicht bestellt hat wie sonst, und jedes Angebot, bei dem seit zehn Tagen nichts passiert ist.",
      },
      en: {
        sentence: "Tell me in Slack every morning who I should call, and why.",
        short: "Call list in Slack",
        reads: "When each customer last ordered, how many days usually lie between orders, and which offers are waiting.",
        writes: "One message to Mehmet every morning. He approved its layout and time once.",
        person: "Mehmet makes the call. He also decides who to leave out today.",
        rule: "The list has everyone whose last order is one and a half times as long ago as usual, and every offer nobody has touched for ten days.",
      },
    },
  },
  mail: {
    speaker: "mehmet",
    systems: ["bigquery", "mail"],
    query: "calls",
    text: {
      de: {
        sentence: "Schreib die Nachfass-Mail schon mal vor. Abschicken will ich selbst.",
        short: "Nachfass-Mail",
        reads: "Den Grund für den Anruf, das offene Angebot und die letzten Bestellungen des Kunden.",
        writes: "Die Mail geht erst raus, wenn Mehmet sie freigibt.",
        person: "Mehmet liest jede Mail, ändert sie oder wirft sie weg.",
        rule: "Der Entwurf nimmt Namen, Summen und Tage nur aus dieser Abfrage. Ohne Freigabe verlässt keine Mail das Haus.",
      },
      en: {
        sentence: "Draft the follow-up email for me. I want to send it myself.",
        short: "Follow-up email",
        reads: "The reason for the call, the open offer and the customer’s latest orders.",
        writes: "The email only goes out once Mehmet has approved it.",
        person: "Mehmet reads every email, then changes it or throws it away.",
        rule: "The draft takes names, amounts and dates from this query only. No email leaves without approval.",
      },
    },
  },
  ads: {
    speaker: "jana",
    systems: ["bigquery", "google-ads", "meta"],
    query: "ads",
    text: {
      de: {
        sentence: "Zeig mir, was Google Ads und Meta wirklich verkaufen.",
        short: "Werbung und Verkäufe",
        reads: "Kosten und gemeldete Verkäufe aus beiden Werbekonten, dazu die gebuchten Bestellungen.",
        writes: "Nichts. In beiden Konten hat Claude nur Leserechte.",
        person: "Jana entscheidet über Budgets und Kampagnen.",
        rule: "Eine Bestellung zählt für eine Kampagne, wenn der Kunde in den 30 Tagen davor auf ihre Anzeige geklickt hat.",
      },
      en: {
        sentence: "Show me what Google Ads and Meta really sell.",
        short: "Ads and sales",
        reads: "Costs and claimed sales from both ad accounts, and the orders in the books.",
        writes: "Nothing. Claude can only read in both accounts.",
        person: "Jana decides on budgets and campaigns.",
        rule: "An order counts for a campaign if the customer clicked its ad in the 30 days before.",
      },
    },
  },
  week: {
    speaker: "jana",
    systems: ["bigquery", "notion"],
    query: "week",
    text: {
      de: {
        sentence: "Schreib mir montags auf eine Seite, was sich geändert hat.",
        short: "Seite am Montag",
        reads: "Bestellungen und Angebote der letzten Woche und der Woche davor.",
        writes: "Eine Seite in Notion, sobald Jana sie freigegeben hat.",
        person: "Jana liest die Seite, bevor das Team sie sieht.",
        rule: "Auf der Seite steht nur, was sich gegenüber der Vorwoche geändert hat, und zu jeder Zahl der Weg zu ihren Bestellungen.",
      },
      en: {
        sentence: "Every Monday, write me one page about what has changed.",
        short: "Monday page",
        reads: "Orders and offers of last week and the week before.",
        writes: "A page in Notion as soon as Jana has approved it.",
        person: "Jana reads the page before the team sees it.",
        rule: "The page only has what changed since the week before, and each number leads to its orders.",
      },
    },
  },
  ask: {
    speaker: "jana",
    systems: ["bigquery"],
    query: "ask-top-customers",
    text: {
      de: {
        sentence: "Ich will unsere Zahlen einfach fragen können.",
        short: "Fragen an die Zahlen",
        reads: "Kunden, Bestellungen, Angebote und Werbekosten.",
        writes: "Nichts. Claude kann in den Zahlen lesen und nichts ändern.",
        person: "Wer fragt, sieht die Abfrage und kann sie nachrechnen lassen.",
        rule: "Zu jeder Antwort steht die Abfrage, aus der sie kommt.",
      },
      en: {
        sentence: "I want to be able to just ask our numbers.",
        short: "Ask the numbers",
        reads: "Customers, orders, offers and ad costs.",
        writes: "Nothing. Claude can read the numbers and change none of them.",
        person: "Whoever asks sees the query and can have it checked.",
        rule: "Every answer comes with the query behind it.",
      },
    },
  },
};

export const WISHES: readonly Wish[] = WISH_IDS.map((id) => ({ id, ...BY_ID[id] }));

export function wishById(id: WishId): Wish {
  return { id, ...BY_ID[id] };
}
