import type { Locale } from "@/lib/i18n/locale";
import type { CustomerKind, OfferStage, OrderChannel } from "../data/types";
import type { ViewId } from "../model";

interface AppCopy {
  readonly window: string;
  readonly nav: string;
  readonly views: Readonly<Record<ViewId, string>>;
  readonly sheet: {
    readonly file: string;
    readonly program: string;
    readonly region: string;
    readonly columns: readonly [string, string, string, string, string];
    readonly tabs: readonly [string, string, string];
  };
  readonly customers: {
    readonly search: string;
    readonly count: (shown: number, all: number) => string;
    readonly none: (query: string) => string;
    readonly sortBy: string;
    readonly sort: { readonly name: string; readonly last: string; readonly net: string };
    /** Added to the revenue where there is room. */
    readonly year: string;
    readonly never: string;
    readonly double: string;
    readonly questionsLeft: (count: number) => string;
    readonly questionsDone: string;
  };
  readonly question: {
    readonly step: (now: number, all: number) => string;
    readonly title: string;
    readonly proposal: string;
    readonly row: (index: number) => string;
    readonly noMail: string;
    readonly merge: string;
    readonly apart: string;
    readonly all: string;
  };
  readonly wrong: {
    readonly title: string;
    readonly titleAll: string;
    readonly quiet: (lost: string, days: number, every: string) => string;
    readonly hidden: (kept: string, ago: string) => string;
    readonly offer: (lost: string, amount: string, kept: string) => string;
    readonly evidence: string;
    readonly split: string;
    readonly keep: string;
    readonly line: (kept: string) => string;
  };
  readonly answers: {
    readonly title: string;
    readonly merged: string;
    readonly apart: string;
    readonly open: string;
    readonly change: string;
    readonly changeFor: (name: string) => string;
    readonly close: string;
  };
  readonly detail: {
    readonly back: string;
    readonly kind: Readonly<Record<CustomerKind, string>>;
    readonly care: (owner: string) => string;
    readonly last: (ago: string) => string;
    readonly usual: (every: string) => string;
    readonly year: (orders: number, net: string) => string;
    readonly noOrders: string;
    readonly chart: string;
    readonly pick: string;
    readonly channel: Readonly<Record<OrderChannel, string>>;
    readonly silence: (days: number) => string;
    readonly offers: string;
    readonly contact: (ago: string) => string;
    readonly noOffers: string;
  };
  readonly stages: Readonly<Record<OfferStage, string>>;
  readonly offers: {
    readonly count: (count: number) => string;
    readonly waiting: (days: number) => string;
    readonly move: string;
    readonly moveFor: (name: string, title: string) => string;
    readonly moveTo: string;
    readonly show: (stage: string) => string;
    readonly moved: (name: string, stage: string, sum: string) => string;
    readonly draft: string;
    readonly released: string;
    readonly empty: string;
  };
  readonly calls: {
    readonly title: string;
    readonly count: (count: number) => string;
    readonly none: string;
    /** After a wrong merge: who is missing here, and why. */
    readonly missing: (lost: string, kept: string) => string;
    readonly showSlack: string;
    readonly slack: {
      readonly place: string;
      readonly time: string;
      readonly from: string;
      readonly hello: (count: number) => string;
      readonly more: (names: readonly string[]) => string;
      readonly drafts: string;
      readonly end: string;
    };
    readonly draftOpen: string;
    readonly draftDone: (time: string) => string;
    readonly back: string;
  };
  readonly draft: {
    readonly title: string;
    readonly released: string;
    readonly to: string;
    readonly subject: string;
    readonly text: string;
    readonly approve: string;
    readonly change: string;
    readonly done: string;
    readonly reset: string;
    readonly log: (name: string, date: string, time: string) => string;
    readonly notSent: string;
    readonly takeBack: string;
  };
}

export const APP_COPY: Readonly<Record<Locale, AppCopy>> = {
  de: {
    window: "Das CRM von Speichenhof",
    nav: "Seiten im CRM",
    views: {
      sheet: "Excel-Liste",
      customers: "Kunden",
      offers: "Angebote",
      calls: "Anrufe",
      ads: "Werbung",
      week: "Montag",
      ask: "Fragen",
    },
    sheet: {
      file: "Kundenliste_aktuell_NEU2.xlsx",
      program: "Excel",
      region: "Die alte Kundenliste in Excel, 38 Zeilen",
      columns: ["Firma", "Ort", "Kontakt", "E-Mail", "Notiz"],
      tabs: ["Tabelle1", "alt 2023", "Preise"],
    },
    customers: {
      search: "Kunde suchen",
      count: (shown, all) => (shown === all ? `${all} Kunden` : `${shown} von ${all}`),
      none: (query) => `Kein Kunde mit „${query}“.`,
      sortBy: "Sortieren nach",
      sort: { name: "Name", last: "Letzte Bestellung", net: "Umsatz" },
      year: "12 Monate",
      never: "keine Bestellung",
      double: "doppelt?",
      questionsLeft: (count) => (count === 1 ? "Noch eine Frage von Claude" : `Noch ${count} Fragen von Claude`),
      questionsDone: "Antworten zu Doppelten ansehen",
    },
    question: {
      step: (now, all) => `Frage ${now} von ${all}`,
      title: "Ist das derselbe Kunde?",
      proposal: "Claude schlägt vor, die beiden zusammenzulegen.",
      row: (index) => `Zeile ${index}`,
      noMail: "keine E-Mail",
      merge: "Zusammenlegen",
      apart: "Getrennt lassen",
      all: "Alle Vorschläge annehmen",
    },
    wrong: {
      title: "Das waren zwei Läden",
      titleAll: "Vier Vorschläge stimmen, einer nicht",
      quiet: (lost, days, every) => `${lost} hat seit ${days} Tagen nichts bestellt, sonst kommt ${every} etwas.`,
      hidden: (kept, ago) => `Im gemeinsamen Eintrag sieht das niemand mehr, denn ${kept} hat erst ${ago} bestellt.`,
      offer: (lost, amount, kept) => `Auch das Angebot über ${amount} an ${lost} steht jetzt bei ${kept}.`,
      evidence: "In der Excel-Liste war der Unterschied zu sehen: zwei Kontakte und zwei E-Mail-Adressen.",
      split: "Wieder trennen",
      keep: "So lassen",
      line: (kept) => `In „${kept}“ stecken zwei Kunden.`,
    },
    answers: {
      title: "Deine Antworten",
      merged: "zusammengelegt",
      apart: "getrennt gelassen",
      open: "noch offen",
      change: "Ändern",
      changeFor: (name) => `Antwort zu ${name} ändern`,
      close: "Schließen",
    },
    detail: {
      back: "Alle Kunden",
      kind: { shop: "Laden", workshop: "Werkstatt", online: "Onlineshop", club: "Verein oder Verleih" },
      care: (owner) => `betreut von ${owner}`,
      last: (ago) => `Letzte Bestellung ${ago}.`,
      usual: (every) => `Sonst kommt ${every} eine.`,
      year: (orders, net) => `${orders} Bestellungen in zwölf Monaten, zusammen ${net}`,
      noOrders: "In den letzten zwölf Monaten gab es keine Bestellung.",
      chart: "Bestellungen der letzten zwölf Monate, mit den Pfeiltasten einzeln lesbar",
      pick: "Jeder Strich ist eine Bestellung.",
      channel: { phone: "per Telefon", mail: "per E-Mail", shop: "im Onlineshop" },
      silence: (days) => `${days} Tage`,
      offers: "Angebote",
      contact: (ago) => `letzter Kontakt ${ago}`,
      noOffers: "Zurzeit gibt es kein Angebot.",
    },
    stages: {
      draft: "Entwurf",
      sent: "Verschickt",
      followed: "Nachgefasst",
      won: "Gewonnen",
      lost: "Verloren",
    },
    offers: {
      count: (count) => (count === 1 ? "1 Angebot" : `${count} Angebote`),
      waiting: (days) => `wartet ${days} Tage`,
      move: "Verschieben",
      moveFor: (name, title) => `${name}, ${title}: verschieben`,
      moveTo: "Verschieben nach",
      show: (stage) => `${stage}: Angebote zeigen`,
      moved: (name, stage, sum) => `${name} steht jetzt unter ${stage}. Summe dort: ${sum}.`,
      draft: "Mail liegt bereit",
      released: "Mail freigegeben",
      empty: "Hier liegt nichts.",
    },
    calls: {
      title: "Heute anrufen",
      count: (count) => (count === 1 ? "1 Kunde" : `${count} Kunden`),
      none: "Heute muss niemand angerufen werden.",
      missing: (lost, kept) => `${lost} fehlt hier, weil der Kunde mit ${kept} zusammengelegt ist.`,
      showSlack: "Nachricht in Slack ansehen",
      slack: {
        place: "Slack, Kanal von Mehmet",
        time: "Montag, 8:00 Uhr",
        from: "Speichenhof CRM",
        hello: (count) => `Guten Morgen Mehmet. Heute sind es ${count} Anrufe, die wichtigsten zuerst:`,
        more: (names) => `Danach ${listOf(names, "und")}.`,
        drafts: "Zu jedem Anruf liegt eine Mail bereit. Verschickt wird sie erst, wenn du sie freigibst.",
        end: "Die Gründe für alle stehen im CRM.",
      },
      draftOpen: "Mail wartet auf Freigabe",
      draftDone: (time) => `Mail freigegeben um ${time} Uhr`,
      back: "Alle Anrufe",
    },
    draft: {
      title: "Von Claude geschrieben, noch nicht freigegeben",
      released: "Freigegeben",
      to: "An",
      subject: "Betreff",
      text: "Text",
      approve: "Freigeben",
      change: "Ändern",
      done: "Fertig geändert",
      reset: "Zurück zum Vorschlag",
      log: (name, date, time) => `${name}, ${date}, ${time} Uhr`,
      notSent: "In diesem Beispiel wird keine Mail verschickt.",
      takeBack: "Freigabe zurücknehmen",
    },
  },
  en: {
    window: "The Speichenhof CRM",
    nav: "Pages of the CRM",
    views: {
      sheet: "Excel list",
      customers: "Customers",
      offers: "Offers",
      calls: "Calls",
      ads: "Ads",
      week: "Monday",
      ask: "Ask",
    },
    sheet: {
      file: "Customer_list_current_NEW2.xlsx",
      program: "Excel",
      region: "The old customer list in Excel, 38 rows",
      columns: ["Company", "Town", "Contact", "Email", "Note"],
      tabs: ["Sheet1", "old 2023", "Prices"],
    },
    customers: {
      search: "Search customers",
      count: (shown, all) => (shown === all ? `${all} customers` : `${shown} of ${all}`),
      none: (query) => `No customer matches “${query}”.`,
      sortBy: "Sort by",
      sort: { name: "Name", last: "Last order", net: "Revenue" },
      year: "12 months",
      never: "no orders",
      double: "duplicate?",
      questionsLeft: (count) => (count === 1 ? "One more question from Claude" : `${count} more questions from Claude`),
      questionsDone: "Show answers about duplicates",
    },
    question: {
      step: (now, all) => `Question ${now} of ${all}`,
      title: "Is this the same customer?",
      proposal: "Claude suggests merging the two.",
      row: (index) => `Row ${index}`,
      noMail: "no email",
      merge: "Merge",
      apart: "Keep apart",
      all: "Accept all suggestions",
    },
    wrong: {
      title: "Those were two shops",
      titleAll: "Four suggestions are right, one is wrong",
      quiet: (lost, days, every) => `${lost} has not ordered for ${days} days and usually orders ${every}.`,
      hidden: (kept, ago) => `In the shared entry nobody will notice, because ${kept} last ordered only ${ago}.`,
      offer: (lost, amount, kept) => `The offer for ${amount} to ${lost} is now filed under ${kept} as well.`,
      evidence: "The Excel list did show the difference: two contacts and two email addresses.",
      split: "Split them again",
      keep: "Leave it",
      line: (kept) => `“${kept}” holds two customers.`,
    },
    answers: {
      title: "Your answers",
      merged: "merged",
      apart: "kept apart",
      open: "still open",
      change: "Change",
      changeFor: (name) => `Change the answer for ${name}`,
      close: "Close",
    },
    detail: {
      back: "All customers",
      kind: { shop: "Shop", workshop: "Workshop", online: "Online shop", club: "Club or hire" },
      care: (owner) => `looked after by ${owner}`,
      last: (ago) => `Last order ${ago}.`,
      usual: (every) => `Usually there is one ${every}.`,
      year: (orders, net) => `${orders} orders in twelve months, ${net} in total`,
      noOrders: "There were no orders in the last twelve months.",
      chart: "Orders of the last twelve months, use the arrow keys to read them one by one",
      pick: "Each line is one order.",
      channel: { phone: "by phone", mail: "by email", shop: "in the online shop" },
      silence: (days) => `${days} days`,
      offers: "Offers",
      contact: (ago) => `last contact ${ago}`,
      noOffers: "There is no offer at the moment.",
    },
    stages: { draft: "Draft", sent: "Sent", followed: "Followed up", won: "Won", lost: "Lost" },
    offers: {
      count: (count) => (count === 1 ? "1 offer" : `${count} offers`),
      waiting: (days) => `waiting ${days} days`,
      move: "Move",
      moveFor: (name, title) => `${name}, ${title}: move`,
      moveTo: "Move to",
      show: (stage) => `${stage}: show offers`,
      moved: (name, stage, sum) => `${name} is now under ${stage}. Total there: ${sum}.`,
      draft: "Email is ready",
      released: "Email approved",
      empty: "Nothing here.",
    },
    calls: {
      title: "Call today",
      count: (count) => (count === 1 ? "1 customer" : `${count} customers`),
      none: "Nobody needs a call today.",
      missing: (lost, kept) => `${lost} is missing here because it was merged with ${kept}.`,
      showSlack: "Show the Slack message",
      slack: {
        place: "Slack, Mehmet's channel",
        time: "Monday, 8:00",
        from: "Speichenhof CRM",
        hello: (count) => `Good morning Mehmet. There are ${count} calls today, the most important first:`,
        more: (names) => `After that ${listOf(names, "and")}.`,
        drafts: "There is an email ready for every call. It is only sent once you approve it.",
        end: "The reasons for all of them are in the CRM.",
      },
      draftOpen: "Email waiting for approval",
      draftDone: (time) => `Email approved at ${time}`,
      back: "All calls",
    },
    draft: {
      title: "Written by Claude, not yet approved",
      released: "Approved",
      to: "To",
      subject: "Subject",
      text: "Text",
      approve: "Approve",
      change: "Edit",
      done: "Done editing",
      reset: "Back to the suggestion",
      log: (name, date, time) => `${name}, ${date}, ${time}`,
      notSent: "No email is sent in this example.",
      takeBack: "Withdraw approval",
    },
  },
};

function listOf(names: readonly string[], and: string): string {
  if (names.length < 2) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} ${and} ${names.at(-1)}`;
}
