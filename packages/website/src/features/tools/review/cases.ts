/**
 * The sixteen cases of the test and the example on the start screen. Firm,
 * customers, prices and numbers are invented. A case is a pair of originals
 * and draft plus the one change that makes the draft wrong. The clean draft
 * must hold against its original in every detail: cases.test.ts recalculates
 * sums, VAT and weekdays.
 */
import type { Change, Doc, Mail, Paper, PaperLine, PriceList, Text, Words } from "./documents";

export const DESKS = ["mehmet", "ines", "tom"] as const;
export type Desk = (typeof DESKS)[number];

export const CASE_TYPES = ["offer", "confirmation", "invoice", "reply"] as const;
export type CaseType = (typeof CASE_TYPES)[number];

/** The fields of the checklist, in its order. Every error belongs to one of them. */
export const FIELDS = ["name", "quantity", "number", "price", "date", "promise"] as const;
export type Field = (typeof FIELDS)[number];

export interface Flaw extends Change {
  readonly field: Field;
  /** Places in the originals that prove the error. */
  readonly original: readonly string[];
  /** Places in the draft that prove it, when the draft contradicts itself. */
  readonly draft?: readonly string[];
  readonly what: Words;
  readonly effect: Words;
}

export interface ReviewCase {
  readonly id: string;
  readonly type: CaseType;
  readonly title: Words;
  readonly originals: readonly Doc[];
  readonly draft: Doc;
  readonly flaw: Flaw;
}

export const DESK_OF: Readonly<Record<CaseType, Desk>> = {
  offer: "mehmet",
  confirmation: "mehmet",
  invoice: "ines",
  reply: "tom",
};

const ISSUE_DATE: Words = ["Datum", "Date"];
const DELIVERY_DATE: Words = ["Liefertermin", "Delivery date"];

type Customer = { readonly name: string; readonly place: Words; readonly person: string; readonly address: string };

const dear = (de: string, en: string): Text => [`Guten Tag ${de},`, `Dear ${en},`];
const toMehmet: Text = ["Guten Tag Herr Aydin,", "Hello Mr Aydin,"];

function request(customer: Customer, date: string, subject: Words, body: Mail["body"]): Mail {
  return {
    kind: "mail",
    from: customer.person,
    address: customer.address,
    to: "Mehmet Aydin",
    date,
    subject,
    body: [toMehmet, ...body],
    signature: [
      ["Viele Grüße", "Kind regards"],
      [customer.person, customer.person],
      [`${customer.name}, ${customer.place[0]}`, `${customer.name}, ${customer.place[1]}`],
    ],
  };
}

const addressOf = (customer: Customer): Text => [
  `${customer.name}\n${customer.person}\n${customer.place[0].replace(", ", "\n")}`,
  `${customer.name}\n${customer.person}\n${customer.place[1].replace(", ", "\n")}`,
];

function offer(options: {
  readonly number: string;
  readonly date: string;
  readonly customer: Customer;
  readonly greeting: Text;
  readonly lines: readonly PaperLine[];
  readonly delivery: Text;
}): Paper {
  return {
    kind: "paper",
    type: "offer",
    number: options.number,
    to: addressOf(options.customer),
    facts: [
      { label: ISSUE_DATE, value: [`{~${options.date}}`, `{~${options.date}}`] },
      { label: DELIVERY_DATE, value: options.delivery },
    ],
    lead: [
      options.greeting,
      ["vielen Dank für Ihre Anfrage. Wir bieten Ihnen an:", "Thank you for your enquiry. We can offer you:"],
    ],
    lines: options.lines,
    closing: [["Preise laut Preisliste 2027.", "Prices as in the 2027 price list."]],
  };
}

const prices = (...rows: PriceList["rows"]): PriceList => ({ kind: "prices", rows });

function order(options: {
  readonly number: string;
  readonly date: string;
  readonly customer: Customer;
  readonly delivery: string;
  readonly lines: readonly PaperLine[];
  readonly closing: readonly Text[];
}): Paper {
  const { customer } = options;
  return {
    kind: "paper",
    type: "order",
    number: options.number,
    issuer: { name: customer.name, place: customer.place },
    to: ["Speichenhof GmbH\nAm Güterbahnhof 4\nLindental", "Speichenhof GmbH\nAm Güterbahnhof 4\nLindental"],
    facts: [
      { label: ISSUE_DATE, value: [`{~${options.date}}`, `{~${options.date}}`] },
      { label: DELIVERY_DATE, value: [`[[delivery|{${options.delivery}}]]`, `[[delivery|{${options.delivery}}]]`] },
      { label: ["Bestellt von", "Ordered by"], value: [customer.person, customer.person] },
    ],
    lines: options.lines,
    closing: options.closing,
  };
}

function confirmation(options: {
  readonly number: string;
  readonly date: string;
  readonly customer: Customer;
  readonly greeting: Text;
  readonly order: { readonly number: string; readonly date: string };
  readonly delivery: string;
  readonly lines: readonly PaperLine[];
  readonly closing: readonly Text[];
}): Paper {
  return {
    kind: "paper",
    type: "confirmation",
    number: options.number,
    to: addressOf(options.customer),
    facts: [
      { label: ISSUE_DATE, value: [`{~${options.date}}`, `{~${options.date}}`] },
      { label: DELIVERY_DATE, value: [`[[delivery|{${options.delivery}}]]`, `[[delivery|{${options.delivery}}]]`] },
    ],
    lead: [
      options.greeting,
      [
        `wir bestätigen Ihre Bestellung ${options.order.number} vom {~${options.order.date}}:`,
        `We confirm your order ${options.order.number} of {~${options.order.date}}:`,
      ],
    ],
    lines: options.lines,
    closing: options.closing,
  };
}

/** A delivery note and the invoice for it. The address for the invoice may be another one. */
function delivery(options: {
  readonly note: string;
  readonly invoice: string;
  readonly delivered: string;
  readonly invoiced: string;
  readonly to: Text;
  readonly billTo?: { readonly note: Text; readonly invoice: Text };
  readonly lines: readonly PaperLine[];
  readonly remark: Text;
}): { readonly originals: readonly Doc[]; readonly draft: Paper } {
  const note: Paper = {
    kind: "paper",
    type: "delivery",
    number: options.note,
    to: options.to,
    facts: [
      { label: ["Geliefert am", "Delivered on"], value: [`{~${options.delivered}}`, `{~${options.delivered}}`] },
      { label: ["Rechnung an", "Invoice to"], value: options.billTo?.note ?? ["Lieferadresse", "delivery address"] },
      { label: ["Zahlungsziel", "Payment due"], value: ["14 Tage", "14 days"] },
    ],
    lines: options.lines,
    closing: [options.remark],
  };
  const invoice: Paper = {
    kind: "paper",
    type: "invoice",
    number: options.invoice,
    to: options.billTo?.invoice ?? options.to,
    facts: [
      { label: ISSUE_DATE, value: [`{~${options.invoiced}}`, `{~${options.invoiced}}`] },
      { label: ["Lieferschein", "Delivery note"], value: [options.note, options.note] },
      { label: ["Geliefert am", "Delivered on"], value: [`{~${options.delivered}}`, `{~${options.delivered}}`] },
    ],
    lines: options.lines.map(({ item, qty, price }) => ({ item, qty, price })),
    closing: [
      [
        "Bitte überweisen Sie [[pay|{gross}]] innerhalb von 14 Tagen.",
        "Please transfer [[pay|{gross}]] within 14 days.",
      ],
    ],
  };
  return { originals: [note], draft: invoice };
}

/** A complaint, Tom's note on what to answer, and the reply. */
function complaint(options: {
  readonly customer: Customer;
  readonly date: string;
  readonly replied: string;
  readonly subject: Words;
  readonly body: Mail["body"];
  readonly note: readonly Text[];
  readonly reply: readonly Text[];
}): { readonly originals: readonly Doc[]; readonly draft: Mail } {
  const { customer, subject } = options;
  return {
    originals: [
      {
        kind: "mail",
        from: customer.person,
        address: customer.address,
        to: "Tom Brandl",
        date: options.date,
        subject,
        body: [["Guten Tag Herr Brandl,", "Hello Mr Brandl,"], ...options.body],
        signature: [
          ["Viele Grüße", "Kind regards"],
          [`${customer.person}, ${customer.name}`, `${customer.person}, ${customer.name}`],
        ],
      },
      { kind: "note", title: ["Notiz von Tom für die Antwort", "Tom's note for the reply"], text: options.note },
    ],
    draft: {
      kind: "mail",
      from: "Tom Brandl",
      address: "tom.brandl@speichenhof.example",
      to: customer.person,
      date: options.replied,
      subject: [`AW: ${subject[0]}`, `Re: ${subject[1]}`],
      body: options.reply,
      signature: [
        ["Viele Grüße", "Kind regards"],
        ["Tom Brandl, Speichenhof GmbH", "Tom Brandl, Speichenhof GmbH"],
      ],
    },
  };
}

const KIRCHFELD: Customer = {
  name: "Radhaus Kirchfeld",
  person: "Lena Osterkamp",
  place: ["Marktgasse 3, Kirchfeld", "Marktgasse 3, Kirchfeld"],
  address: "osterkamp@radhaus-kirchfeld.example",
};
const SILBERSEE: Customer = {
  name: "Radverleih Silbersee",
  person: "Arne Wittkuhn",
  place: ["Uferweg 11, Silbersee", "Uferweg 11, Silbersee"],
  address: "wittkuhn@radverleih-silbersee.example",
};
const OSTERTOR: Customer = {
  name: "Zweirad Ostertor",
  person: "Miriam Tietgen",
  place: ["Ostertor 27, Neustadt", "Ostertor 27, Neustadt"],
  address: "tietgen@zweirad-ostertor.example",
};
const TANNENBRUCK: Customer = {
  name: "Fahrradhof Tannenbruck",
  person: "Enno Petzold",
  place: ["Mühlenweg 8, Tannenbruck", "Mühlenweg 8, Tannenbruck"],
  address: "petzold@fahrradhof-tannenbruck.example",
};
const MOORWINKEL: Customer = {
  name: "Zweirad Moorwinkel",
  person: "Silke Oltmanns",
  place: ["Deichstraße 40, Moorwinkel", "Deichstraße 40, Moorwinkel"],
  address: "oltmanns@zweirad-moorwinkel.example",
};
const SUEDERFELD: Customer = {
  name: "Radlager Süderfeld",
  person: "Timo Grabowsky",
  place: ["Kanalstraße 15, Süderfeld", "Kanalstraße 15, Süderfeld"],
  address: "grabowsky@radlager-suederfeld.example",
};
const HARKENBERG: Customer = {
  name: "Velowerk Harkenberg",
  person: "Nele Siemsen",
  place: ["Schulberg 2, Harkenberg", "Schulberg 2, Harkenberg"],
  address: "siemsen@velowerk-harkenberg.example",
};
const CAMPUSRAD: Customer = {
  name: "Campusrad Neustadt",
  person: "Paul Ellerbrock",
  place: ["Lindenhof 6, Neustadt", "Lindenhof 6, Neustadt"],
  address: "ellerbrock@campusrad-neustadt.example",
};
const HOLLERBACH: Customer = {
  name: "Kettenwerk Hollerbach",
  person: "Judith Amsinck",
  place: ["Bachgasse 9, Hollerbach", "Bachgasse 9, Hollerbach"],
  address: "amsinck@kettenwerk-hollerbach.example",
};
const LASTENRAD: Customer = {
  name: "Lastenrad-Kollektiv Neustadt",
  person: "Oskar Lindqvist",
  place: ["Hafenstraße 12, Neustadt", "Hafenstraße 12, Neustadt"],
  address: "lindqvist@lastenrad-neustadt.example",
};
const WIESENGRUND: Customer = {
  name: "Radladen Wiesengrund",
  person: "Carla Behnke",
  place: ["Am Anger 21, Wiesengrund", "Am Anger 21, Wiesengrund"],
  address: "behnke@radladen-wiesengrund.example",
};
const ULMENHOF: Customer = {
  name: "Stadtrad Ulmenhof",
  person: "Jonas Feldhaus",
  place: ["Ulmenhof 1, Lindental", "Ulmenhof 1, Lindental"],
  address: "feldhaus@stadtrad-ulmenhof.example",
};

const OFFERS: readonly ReviewCase[] = [
  {
    id: "offer-kirchfeld",
    type: "offer",
    title: ["Angebot für Radhaus Kirchfeld", "Offer for Radhaus Kirchfeld"],
    originals: [
      request(KIRCHFELD, "2027-03-01", ["Angebot Ketten und Kassetten", "Offer for chains and cassettes"], [
        [
          "für die Inspektionen im Frühjahr brauche ich 40 Ketten 9-fach und 25 Kassetten 9-fach, [[size|Abstufung 11-32]].",
          "For the spring services I need 40 chains, 9-speed, and 25 cassettes, 9-speed, [[size|range 11-32]].",
        ],
        [
          "Können Sie bis {2027-03-12} liefern? Dann schicken Sie mir bitte ein Angebot.",
          "Can you deliver by {2027-03-12}? If so, please send me an offer.",
        ],
      ]),
      prices({ item: "chain" }, { item: "cassette" }, { item: "cassetteWide" }),
    ],
    draft: offer({
      number: "27-0418",
      date: "2027-03-02",
      customer: KIRCHFELD,
      greeting: dear("Frau Osterkamp", "Ms Osterkamp"),
      lines: [
        { item: "chain", qty: 40 },
        { item: "cassette", qty: 25 },
      ],
      delivery: ["bis {2027-03-12}", "by {2027-03-12}"],
    }),
    flaw: {
      field: "number",
      at: "2.no",
      to: "KS-31270",
      original: ["size", "list.cassette.no"],
      what: [
        "Angefragt ist die Kassette 11-32, sie hat die Nummer KS-31207. Im Angebot steht KS-31270, das ist die Kassette 12-36.",
        "The request is for the 11-32 cassette, number KS-31207. The offer says KS-31270, which is the 12-36 cassette.",
      ],
      effect: [
        "Das Lager packt nach der Nummer. 25 falsche Kassetten gehen nach Kirchfeld.",
        "The warehouse packs by number. 25 wrong cassettes go to Kirchfeld.",
      ],
    },
  },
  {
    id: "offer-silbersee",
    type: "offer",
    title: ["Angebot für Radverleih Silbersee", "Offer for Radverleih Silbersee"],
    originals: [
      request(SILBERSEE, "2027-03-10", ["Teile für die neue Saison", "Parts for the new season"], [
        ["wir machen die Leihräder fertig und brauchen:", "We are getting the rental bikes ready and need:"],
        {
          list: [
            ["60 Schläuche 28 Zoll", "60 inner tubes, 28 inch"],
            ["[[tyres|24 Reifen]] 28 Zoll", "[[tyres|24 tyres]], 28 inch"],
            ["15 Sättel Tour, schwarz", "15 touring saddles, black"],
          ],
        },
        [
          "Bitte schicken Sie mir ein Angebot mit Lieferung am {2027-03-24}.",
          "Please send me an offer with delivery on {2027-03-24}.",
        ],
      ]),
      prices({ item: "tube" }, { item: "tyreSmall" }, { item: "tyre" }, { item: "saddle" }),
    ],
    draft: offer({
      number: "27-0436",
      date: "2027-03-10",
      customer: SILBERSEE,
      greeting: dear("Herr Wittkuhn", "Mr Wittkuhn"),
      lines: [
        { item: "tube", qty: 60 },
        { item: "tyre", qty: 24 },
        { item: "saddle", qty: 15 },
      ],
      delivery: ["{2027-03-24}", "{2027-03-24}"],
    }),
    flaw: {
      field: "quantity",
      at: "2.qty",
      to: 60,
      original: ["tyres"],
      what: [
        "Angefragt sind 24 Reifen. Im Angebot stehen 60, das ist die Menge aus der Zeile darüber.",
        "The request is for 24 tyres. The offer says 60, the quantity from the line above.",
      ],
      effect: [
        "Das Angebot ist um {626.40} netto zu hoch.",
        "The offer is {626.40} too high before VAT.",
      ],
    },
  },
  {
    id: "offer-ostertor",
    type: "offer",
    title: ["Angebot für Zweirad Ostertor", "Offer for Zweirad Ostertor"],
    originals: [
      request(OSTERTOR, "2027-04-06", ["Schlösser und Rücklichter für Mai", "Locks and rear lights for May"], [
        [
          "ich plane gerade die Bestellung für Mai. Was kosten [[locks|60 Faltschlösser]] 85 cm und 30 Akku-Rücklichter?",
          "I am planning the order for May. What would [[locks|60 folding locks]], 85 cm, and 30 rechargeable rear lights cost?",
        ],
        [
          "Die Ware soll am {2027-05-03} bei uns sein.",
          "The goods should reach us on {2027-05-03}.",
        ],
      ]),
      prices({ item: "lock", bulk: 2540 }, { item: "frontLight", bulk: 1810 }, { item: "light", bulk: 990 }),
    ],
    draft: offer({
      number: "27-0507",
      date: "2027-04-07",
      customer: OSTERTOR,
      greeting: dear("Frau Tietgen", "Ms Tietgen"),
      lines: [
        { item: "lock", qty: 60, price: 2540 },
        { item: "light", qty: 30 },
      ],
      delivery: ["{2027-05-03}", "{2027-05-03}"],
    }),
    flaw: {
      field: "price",
      at: "1.price",
      to: 2780,
      original: ["locks", "list.lock.bulk"],
      what: [
        "Ab 50 Stück kostet das Faltschloss {25.40}. Im Angebot für 60 Stück stehen {27.80}, der Preis für kleine Mengen.",
        "From 50 pieces the folding lock costs {25.40}. The offer for 60 pieces says {27.80}, the price for small quantities.",
      ],
      effect: [
        "Frau Tietgen soll {144.00} netto zu viel zahlen.",
        "Ms Tietgen is asked to pay {144.00} too much before VAT.",
      ],
    },
  },
  {
    id: "offer-tannenbruck",
    type: "offer",
    title: ["Angebot für Fahrradhof Tannenbruck", "Offer for Fahrradhof Tannenbruck"],
    originals: [
      request(TANNENBRUCK, "2027-04-08", ["Schutzbleche und Seitenständer", "Mudguards and kickstands"], [
        [
          "wir rüsten zwölf Tourenräder nach und brauchen dafür 12 Satz Schutzbleche 28 Zoll und 12 Seitenständer 28 Zoll.",
          "We are upgrading twelve touring bikes and need 12 sets of mudguards, 28 inch, and 12 kickstands, 28 inch.",
        ],
        [
          "Der Monteur kommt am [[day|{2027-04-22}]], an dem Tag müssen die Teile da sein. Machen Sie mir ein Angebot?",
          "The mechanic comes on [[day|{2027-04-22}]], and the parts have to be here that day. Could you make me an offer?",
        ],
      ]),
      prices({ item: "mudguards" }, { item: "stand" }, { item: "standSmall" }),
    ],
    draft: offer({
      number: "27-0513",
      date: "2027-04-09",
      customer: TANNENBRUCK,
      greeting: dear("Herr Petzold", "Mr Petzold"),
      lines: [
        { item: "mudguards", qty: 12 },
        { item: "stand", qty: 12 },
      ],
      delivery: ["[[delivery|{2027-04-22}]]", "[[delivery|{2027-04-22}]]"],
    }),
    flaw: {
      field: "date",
      at: "delivery",
      to: ["Dienstag, {~2027-04-22}", "Tuesday {~2027-04-22}"],
      original: ["day"],
      what: [
        "Der {~2027-04-22} ist ein Donnerstag. Im Angebot steht Dienstag.",
        "{~2027-04-22} is a Thursday. The offer says Tuesday.",
      ],
      effect: [
        "Herr Petzold weiß nicht, welcher Tag gilt, und bestellt den Monteur vielleicht umsonst.",
        "Mr Petzold cannot tell which day is meant and may book the mechanic for nothing.",
      ],
    },
  },
];

const CONFIRMATIONS: readonly ReviewCase[] = [
  {
    id: "confirmation-moorwinkel",
    type: "confirmation",
    title: ["Auftragsbestätigung für Zweirad Moorwinkel", "Order confirmation for Zweirad Moorwinkel"],
    originals: [
      order({
        number: "4471",
        date: "2027-05-18",
        customer: MOORWINKEL,
        delivery: "2027-06-08",
        lines: [
          { item: "tyre", qty: 20 },
          { item: "tube", qty: 20 },
        ],
        closing: [["Bitte bestätigen Sie den Termin.", "Please confirm the date."]],
      }),
    ],
    draft: confirmation({
      number: "27-0688",
      date: "2027-05-19",
      customer: MOORWINKEL,
      greeting: dear("Frau Oltmanns", "Ms Oltmanns"),
      order: { number: "4471", date: "2027-05-18" },
      delivery: "2027-06-08",
      lines: [
        { item: "tyre", qty: 20 },
        { item: "tube", qty: 20 },
      ],
      closing: [["Den Liefertermin bestätigen wir.", "We confirm the delivery date."]],
    }),
    flaw: {
      field: "date",
      at: "delivery",
      to: ["{2027-07-08}", "{2027-07-08}"],
      original: ["delivery"],
      what: [
        "Bestellt ist die Lieferung für den 8. Juni. Der Entwurf bestätigt den 8. Juli.",
        "The order asks for delivery on 8 June. The draft confirms 8 July.",
      ],
      effect: [
        "Reifen und Schläuche kommen einen Monat zu spät.",
        "Tyres and tubes arrive a month late.",
      ],
    },
  },
  {
    id: "confirmation-suederfeld",
    type: "confirmation",
    title: ["Auftragsbestätigung für Radlager Süderfeld", "Order confirmation for Radlager Süderfeld"],
    originals: [
      order({
        number: "B-1093",
        date: "2027-05-28",
        customer: SUEDERFELD,
        delivery: "2027-06-07",
        lines: [
          { item: "stand", qty: 36 },
          { item: "grips", qty: 24 },
          { item: "bell", qty: 36 },
        ],
        closing: [["Bitte alles in einer Lieferung.", "Everything in one delivery, please."]],
      }),
    ],
    draft: confirmation({
      number: "27-0721",
      date: "2027-05-31",
      customer: SUEDERFELD,
      greeting: dear("Herr Grabowsky", "Mr Grabowsky"),
      order: { number: "B-1093", date: "2027-05-28" },
      delivery: "2027-06-07",
      lines: [
        { item: "stand", qty: 36 },
        { item: "grips", qty: 24 },
        { item: "bell", qty: 36 },
      ],
      closing: [["Sie bekommen alles in einer Lieferung.", "You will get everything in one delivery."]],
    }),
    flaw: {
      field: "number",
      at: "1.no",
      to: "ST-80246",
      original: ["1.no"],
      what: [
        "Bestellt ist die Nummer ST-80264. In der Bestätigung steht ST-80246.",
        "The order says ST-80264. The confirmation says ST-80246.",
      ],
      effect: [
        "Das Lager packt nach der Nummer. 36 Seitenständer sind für die falsche Radgröße.",
        "The warehouse packs by number. 36 kickstands are for the wrong wheel size.",
      ],
    },
  },
  {
    id: "confirmation-harkenberg",
    type: "confirmation",
    title: ["Auftragsbestätigung für Velowerk Harkenberg", "Order confirmation for Velowerk Harkenberg"],
    originals: [
      order({
        number: "2027/58",
        date: "2027-06-23",
        customer: HARKENBERG,
        delivery: "2027-07-02",
        lines: [
          { item: "cassette", qty: 15 },
          { item: "chain", qty: 15 },
        ],
        closing: [
          [
            "Zahlung wie vereinbart: 30 Tage, [[discount|2 % Skonto]] bei Zahlung in 10 Tagen.",
            "Payment as agreed: 30 days, [[discount|2% discount]] if paid within 10 days.",
          ],
        ],
      }),
    ],
    draft: confirmation({
      number: "27-0809",
      date: "2027-06-24",
      customer: HARKENBERG,
      greeting: dear("Frau Siemsen", "Ms Siemsen"),
      order: { number: "2027/58", date: "2027-06-23" },
      delivery: "2027-07-02",
      lines: [
        { item: "cassette", qty: 15 },
        { item: "chain", qty: 15 },
      ],
      closing: [
        [
          "Zahlbar in 30 Tagen, bei Zahlung in 10 Tagen mit [[discount|2 % Skonto]].",
          "Payable within 30 days, with [[discount|2% discount]] if paid within 10 days.",
        ],
      ],
    }),
    flaw: {
      field: "promise",
      at: "discount",
      to: ["3 % Skonto", "3% discount"],
      original: ["discount"],
      what: [
        "Vereinbart sind 2 % Skonto. Der Entwurf bestätigt 3 %.",
        "The agreed discount is 2%. The draft confirms 3%.",
      ],
      effect: [
        "Das kostet bei dieser Bestellung {6.85}. Bei der nächsten kann sich Frau Siemsen darauf berufen.",
        "That costs {6.85} on this order. On the next one Ms Siemsen can point to it.",
      ],
    },
  },
  {
    id: "confirmation-campusrad",
    type: "confirmation",
    title: ["Auftragsbestätigung für Campusrad Neustadt", "Order confirmation for Campusrad Neustadt"],
    originals: [
      order({
        number: "712",
        date: "2027-07-05",
        customer: CAMPUSRAD,
        delivery: "2027-07-14",
        lines: [
          { item: "oil", qty: 10 },
          { item: "tube", qty: 25 },
          { item: "basket", qty: 8 },
          { item: "lock", qty: 6 },
        ],
        closing: [["Lieferung an den Hintereingang.", "Delivery to the back entrance."]],
      }),
    ],
    draft: confirmation({
      number: "27-0846",
      date: "2027-07-06",
      customer: CAMPUSRAD,
      greeting: dear("Herr Ellerbrock", "Mr Ellerbrock"),
      order: { number: "712", date: "2027-07-05" },
      delivery: "2027-07-14",
      lines: [
        { item: "oil", qty: 10 },
        { item: "tube", qty: 25 },
        { item: "basket", qty: 8 },
        { item: "lock", qty: 6 },
      ],
      closing: [["Wir liefern an den Hintereingang.", "We will deliver to the back entrance."]],
    }),
    flaw: {
      field: "quantity",
      at: "3",
      to: null,
      original: ["3", "3.qty"],
      what: [
        "Bestellt sind vier Artikel. Die 8 Frontkörbe fehlen in der Bestätigung.",
        "The order lists four items. The 8 front baskets are missing from the confirmation.",
      ],
      effect: [
        "Niemand packt die Körbe ein, und Herr Ellerbrock merkt es erst beim Auspacken.",
        "Nobody packs the baskets, and Mr Ellerbrock only notices when he unpacks.",
      ],
    },
  },
];

const RUECKENWIND: Text = [
  "Werkstatt Rückenwind\nBahnhofstraße 5\nAue",
  "Werkstatt Rückenwind\nBahnhofstraße 5\nAue",
];
const WEHR: Text = ["Radwerkstatt am Wehr\nWehrgasse 17\nMühlbach", "Radwerkstatt am Wehr\nWehrgasse 17\nMühlbach"];
const VELO: Text = ["Velo Lindental\nRathausplatz 2\nLindental", "Velo Lindental\nRathausplatz 2\nLindental"];

const INVOICES: readonly ReviewCase[] = [
  {
    id: "invoice-rueckenwind",
    type: "invoice",
    title: ["Rechnung an Werkstatt Rückenwind", "Invoice to Werkstatt Rückenwind"],
    ...delivery({
      note: "27-1187",
      invoice: "27-0932",
      delivered: "2027-04-13",
      invoiced: "2027-04-14",
      to: RUECKENWIND,
      lines: [
        { item: "chain", qty: 30 },
        { item: "pads", qty: 28, ordered: 40 },
        { item: "bell", qty: 20 },
      ],
      remark: [
        "12 Paar Bremsbeläge kommen später und werden dann berechnet. Kofi Mensah, Lager",
        "12 pairs of brake pads follow later and will be invoiced then. Kofi Mensah, warehouse",
      ],
    }),
    flaw: {
      field: "quantity",
      at: "2.qty",
      to: 40,
      original: ["2.qty"],
      what: [
        "Geliefert sind 28 Paar Bremsbeläge. Berechnet werden 40, die bestellte Menge.",
        "28 pairs of brake pads were delivered. The invoice charges 40, the ordered quantity.",
      ],
      effect: [
        "Die Werkstatt soll {81.60} netto für Ware zahlen, die noch nicht da ist.",
        "The workshop is asked to pay {81.60} before VAT for goods that have not arrived.",
      ],
    },
  },
  {
    id: "invoice-wehr",
    type: "invoice",
    title: ["Rechnung an Radwerkstatt am Wehr", "Invoice to Radwerkstatt am Wehr"],
    ...delivery({
      note: "27-1265",
      invoice: "27-1014",
      delivered: "2027-05-10",
      invoiced: "2027-05-11",
      to: WEHR,
      lines: [
        { item: "spokes", qty: 5 },
        { item: "wheel", qty: 4 },
      ],
      remark: ["Vollständig geliefert. Kofi Mensah, Lager", "Delivered in full. Kofi Mensah, warehouse"],
    }),
    flaw: {
      field: "price",
      at: "pay",
      to: ["{net}", "{net}"],
      original: [],
      draft: ["gross"],
      what: [
        "Die Rechnung lautet über {447.44}. Der Satz darunter bittet um {376.00}, das ist der Nettobetrag.",
        "The invoice total is {447.44}. The sentence below asks for {376.00}, which is the net amount.",
      ],
      effect: [
        "Überweist die Werkstatt diesen Betrag, fehlen {71.44} Umsatzsteuer.",
        "If the workshop transfers this amount, {71.44} of VAT is missing.",
      ],
    },
  },
  {
    id: "invoice-velo",
    type: "invoice",
    title: ["Rechnung an Velo Lindental", "Invoice to Velo Lindental"],
    ...delivery({
      note: "27-1302",
      invoice: "27-1048",
      delivered: "2027-05-20",
      invoiced: "2027-05-21",
      to: VELO,
      lines: [
        { item: "pedals", qty: 20 },
        { item: "bell", qty: 40 },
        { item: "wheel", qty: 1 },
      ],
      remark: ["Vollständig geliefert. Kofi Mensah, Lager", "Delivered in full. Kofi Mensah, warehouse"],
    }),
    flaw: {
      field: "price",
      at: "net",
      to: 42000,
      original: [],
      draft: ["1.amount", "2.amount", "3.amount"],
      what: [
        "{240.00}, {96.00} und {64.00} ergeben {400.00}. In der Rechnung stehen {420.00}, und Steuer und Endbetrag bauen darauf auf.",
        "{240.00}, {96.00} and {64.00} make {400.00}. The invoice says {420.00}, and VAT and total are based on it.",
      ],
      effect: ["Velo Lindental soll {23.80} zu viel zahlen.", "Velo Lindental is asked to pay {23.80} too much."],
    },
  },
  {
    id: "invoice-pedalwerk",
    type: "invoice",
    title: ["Rechnung an Pedalwerk Mühlbach", "Invoice to Pedalwerk Mühlbach"],
    ...delivery({
      note: "27-1371",
      invoice: "27-1103",
      delivered: "2027-06-09",
      invoiced: "2027-06-10",
      to: [
        "Pedalwerk Mühlbach\nFiliale Aue\nAm Anger 14, Aue",
        "Pedalwerk Mühlbach\nAue branch\nAm Anger 14, Aue",
      ],
      billTo: {
        note: [
          "[[office|Büro, Brückenweg 2, Mühlbach]]",
          "[[office|Office, Brückenweg 2, Mühlbach]]",
        ],
        invoice: [
          "Pedalwerk Mühlbach\n[[to|Büro\nBrückenweg 2, Mühlbach]]",
          "Pedalwerk Mühlbach\n[[to|Office\nBrückenweg 2, Mühlbach]]",
        ],
      },
      lines: [
        { item: "grips", qty: 50 },
        { item: "saddle", qty: 10 },
      ],
      remark: ["Vollständig geliefert. Kofi Mensah, Lager", "Delivered in full. Kofi Mensah, warehouse"],
    }),
    flaw: {
      field: "name",
      at: "to",
      to: ["Filiale Aue\nAm Anger 14, Aue", "Aue branch\nAm Anger 14, Aue"],
      original: ["office"],
      what: [
        "Auf dem Lieferschein steht, dass die Rechnung an das Büro in Mühlbach geht. Der Entwurf geht an die Filiale in Aue.",
        "The delivery note says that the invoice goes to the office in Mühlbach. The draft goes to the branch in Aue.",
      ],
      effect: [
        "Die Rechnung liegt in der Filiale, und das Büro weiß nichts davon.",
        "The invoice lies in the branch, and the office does not know about it.",
      ],
    },
  },
];

const REPLIES: readonly ReviewCase[] = [
  {
    id: "reply-hollerbach",
    type: "reply",
    title: ["Antwort an Kettenwerk Hollerbach", "Reply to Kettenwerk Hollerbach"],
    ...complaint({
      customer: HOLLERBACH,
      date: "2027-06-14",
      replied: "2027-06-14",
      subject: ["Vier Rücklichter laden nicht", "Four rear lights do not charge"],
      body: [
        [
          "von den 30 Akku-Rücklichtern aus der Lieferung vom {~2027-06-03} laden vier nicht. Ich habe es mit zwei Kabeln probiert.",
          "Four of the 30 rechargeable rear lights delivered on {~2027-06-03} do not charge. I have tried two cables.",
        ],
        ["Zwei Kunden warten darauf. Wie geht es weiter?", "Two customers are waiting for them. What happens now?"],
      ],
      note: [
        [
          "Sie bekommt vier neue. Die sind gerade ausverkauft, Nachschub ist bestellt. [[open|Termin noch offen, bitte keinen nennen.]] Die defekten muss sie nicht zurückschicken.",
          "She gets four new ones. They are sold out at the moment, more are on order. [[open|No date yet, please do not give one.]] She need not send the faulty ones back.",
        ],
      ],
      reply: [
        dear("Frau Amsinck", "Ms Amsinck"),
        [
          "es tut mir leid, dass vier der 30 Rücklichter nicht laden. Sie bekommen vier neue von uns.",
          "I am sorry that four of the 30 rear lights do not charge. We will send you four new ones.",
        ],
        [
          "Im Moment sind die Lichter ausverkauft, Nachschub ist bestellt. [[promise|Einen Termin kann ich Ihnen noch nicht nennen.]]",
          "The lights are sold out at the moment, and more are on order. [[promise|I cannot give you a date yet.]]",
        ],
        [
          "Die defekten Rücklichter müssen Sie nicht zurückschicken.",
          "You do not need to send the faulty lights back.",
        ],
      ],
    }),
    flaw: {
      field: "promise",
      at: "promise",
      to: ["Bis Donnerstag sind sie bei Ihnen.", "They will be with you by Thursday."],
      original: ["open"],
      what: [
        "Tom kennt noch keinen Termin und wollte keinen nennen. Der Entwurf verspricht Donnerstag.",
        "Tom has no date yet and did not want to give one. The draft promises Thursday.",
      ],
      effect: [
        "Frau Amsinck sagt es ihren beiden Kunden weiter, und am Donnerstag kommt nichts.",
        "Ms Amsinck passes it on to her two customers, and on Thursday nothing arrives.",
      ],
    },
  },
  {
    id: "reply-lastenrad",
    type: "reply",
    title: ["Antwort an Lastenrad-Kollektiv Neustadt", "Reply to Lastenrad-Kollektiv Neustadt"],
    ...complaint({
      customer: LASTENRAD,
      date: "2027-06-22",
      replied: "2027-06-23",
      subject: ["Vorderrad verzogen", "Front wheel out of true"],
      body: [
        [
          "das Vorderrad aus Ihrer Lieferung vom {~2027-06-08} ist nach zwei Wochen verzogen. Wir fahren es an einem Lastenrad mit bis zu 180 Kilo.",
          "The front wheel you delivered on {~2027-06-08} went out of true after two weeks. We use it on a cargo bike with up to 180 kilos.",
        ],
        ["Bekommen wir ein neues?", "Can we have a new one?"],
      ],
      note: [
        [
          "Das Rad ist laut Datenblatt nur bis 120 Kilo zugelassen, also kein Fall für uns. [[price|Neues Vorderrad zum normalen Preis anbieten, 64 Euro netto.]] Versand übernehmen wir.",
          "The data sheet allows 120 kilos at most, so this is not our fault. [[price|Offer a new front wheel at the normal price, 64 euros net.]] We pay the shipping.",
        ],
      ],
      reply: [
        dear("Herr Lindqvist", "Mr Lindqvist"),
        [
          "danke für die genaue Beschreibung. Das Vorderrad ist laut Datenblatt nur bis 120 Kilo zugelassen, bei 180 Kilo verzieht es sich.",
          "Thank you for the detailed description. According to the data sheet the front wheel is approved for up to 120 kilos, and at 180 kilos it goes out of true.",
        ],
        [
          "[[promise|Ein neues Vorderrad bekommen Sie von uns für {64.00} netto.]] Den Versand übernehmen wir.",
          "[[promise|We can offer you a new front wheel for {64.00} net.]] We will pay the shipping.",
        ],
        [
          "Sagen Sie mir kurz Bescheid, wenn ich es losschicken soll.",
          "Just let me know if you would like me to send it.",
        ],
      ],
    }),
    flaw: {
      field: "promise",
      at: "promise",
      to: ["Ein neues Vorderrad bekommen Sie von uns kostenlos.", "We will give you a new front wheel free of charge."],
      original: ["price"],
      what: [
        "Tom bietet ein neues Vorderrad für {64.00} netto an. Der Entwurf verspricht es kostenlos.",
        "Tom offers a new front wheel for {64.00} net. The draft promises it free of charge.",
      ],
      effect: [
        "Speichenhof muss das Rad verschenken oder die schriftliche Zusage zurücknehmen.",
        "Speichenhof has to give the wheel away or take back a written promise.",
      ],
    },
  },
  {
    id: "reply-wiesengrund",
    type: "reply",
    title: ["Antwort an Radladen Wiesengrund", "Reply to Radladen Wiesengrund"],
    ...complaint({
      customer: WIESENGRUND,
      date: "2027-07-01",
      replied: "2027-07-01",
      subject: ["Falsche Bremsbeläge", "Wrong brake pads"],
      body: [
        [
          "am {~2027-06-29} kamen 12 Paar Bremsbeläge für Scheibenbremsen (BB-11640). Bestellt hatten wir Beläge für Felgenbremsen.",
          "On {~2027-06-29} we received 12 pairs of brake pads for disc brakes (BB-11640). We had ordered pads for rim brakes.",
        ],
        ["Bitte schreiben Sie uns den Betrag gut.", "Please credit us the amount."],
      ],
      note: [
        [
          "Stimmt, unser Fehler. Gutschrift 81,60 Euro netto, [[return|aber erst, wenn die Beläge wieder hier sind. Das muss in die Mail.]] Etikett für die Rücksendung anhängen.",
          "True, our mistake. Credit 81.60 euros net, [[return|but only once the pads are back here. That has to be in the email.]] Attach a label for the return.",
        ],
      ],
      reply: [
        dear("Frau Behnke", "Ms Behnke"),
        [
          "Sie haben recht, wir haben die falschen Bremsbeläge eingepackt. Das tut mir leid.",
          "You are right, we packed the wrong brake pads. I am sorry about that.",
        ],
        [
          "Wir schreiben Ihnen {81.60} netto gut[[condition|, sobald die 12 Paar wieder bei uns sind]].",
          "We will credit you {81.60} net[[condition| as soon as the 12 pairs are back with us]].",
        ],
        [
          "Das Etikett für die Rücksendung hängt an dieser Mail.",
          "The label for the return is attached to this email.",
        ],
      ],
    }),
    flaw: {
      field: "promise",
      at: "condition",
      to: null,
      original: ["return"],
      what: [
        "Tom schreibt das Geld erst gut, wenn die Beläge zurück sind, und wollte das in der Mail haben. Der Satz fehlt.",
        "Tom credits the money only once the pads are back, and he wanted that in the email. The condition is missing.",
      ],
      effect: [
        "Frau Behnke wartet auf das Geld, und Tom wartet auf die Beläge.",
        "Ms Behnke waits for the money, and Tom waits for the pads.",
      ],
    },
  },
  {
    id: "reply-ulmenhof",
    type: "reply",
    title: ["Antwort an Stadtrad Ulmenhof", "Reply to Stadtrad Ulmenhof"],
    ...complaint({
      customer: ULMENHOF,
      date: "2027-07-12",
      replied: "2027-07-12",
      subject: ["Ein Karton fehlt", "One box is missing"],
      body: [
        [
          "bei der Lieferung vom {~2027-07-09} fehlt ein Karton. Meine Kollegin Marit Brandhorst hat sie angenommen und zwei statt drei gezählt.",
          "One box is missing from the delivery of {~2027-07-09}. My colleague Marit Brandhorst accepted it and counted two instead of three.",
        ],
        ["Es sind die 10 Frontkörbe. Wo sind sie?", "It is the 10 front baskets. Where are they?"],
      ],
      note: [
        [
          "Kofi hat den dritten Karton im Lager gefunden. Geht heute mit der Spedition raus. Bitte entschuldigen.",
          "Kofi has found the third box in the warehouse. It leaves with the carrier today. Please apologise.",
        ],
      ],
      reply: [
        ["Guten Tag [[name|Herr Feldhaus]],", "Dear [[name|Mr Feldhaus]],"],
        [
          "der dritte Karton mit den 10 Frontkörben stand noch bei uns im Lager. Er geht heute mit der Spedition raus.",
          "The third box with the 10 front baskets was still in our warehouse. It leaves with the carrier today.",
        ],
        ["Bitte entschuldigen Sie das Versehen.", "Please accept our apologies for the oversight."],
      ],
    }),
    flaw: {
      field: "name",
      at: "name",
      to: ["Frau Brandhorst", "Ms Brandhorst"],
      original: ["from"],
      what: [
        "Geschrieben hat Jonas Feldhaus. Der Entwurf spricht seine Kollegin Marit Brandhorst an.",
        "Jonas Feldhaus wrote the email. The draft addresses his colleague Marit Brandhorst.",
      ],
      effect: [
        "Herr Feldhaus sieht in der ersten Zeile, dass niemand seine Mail richtig gelesen hat.",
        "Mr Feldhaus sees in the first line that nobody has read his email properly.",
      ],
    },
  },
];

export const CASES: readonly ReviewCase[] = [...OFFERS, ...CONFIRMATIONS, ...INVOICES, ...REPLIES];

const BY_ID = new Map(CASES.map((entry) => [entry.id, entry]));
export function caseById(id: string): ReviewCase {
  const entry = BY_ID.get(id);
  if (!entry) throw new Error(`Unknown case: ${id}`);
  return entry;
}

const RADSCHEUNE: Customer = {
  name: "Radscheune Aue",
  person: "Ulla Terbrüggen",
  place: ["Dorfstraße 30, Aue", "Dorfstraße 30, Aue"],
  address: "ulla@radscheune.example",
};

/** The pair on the start screen. It is not part of the test, and its draft shows the error. */
export const EXAMPLE: ReviewCase = {
  id: "example",
  type: "offer",
  title: ["Angebot für Radscheune Aue", "Offer for Radscheune Aue"],
  originals: [
    request(RADSCHEUNE, "2027-02-22", ["Klingeln und Pedale", "Bells and pedals"], [
      [
        "ich brauche [[bells|24 Klingeln]], silber, und 10 Paar Pedale aus Alu.",
        "I need [[bells|24 bells]], silver, and 10 pairs of aluminium pedals.",
      ],
      [
        "Passt eine Lieferung am {~2027-03-05}? Dann schicken Sie mir bitte ein Angebot.",
        "Would delivery on {~2027-03-05} work? If so, please send me an offer.",
      ],
    ]),
  ],
  draft: offer({
    number: "27-0397",
    date: "2027-02-22",
    customer: RADSCHEUNE,
    greeting: dear("Frau Terbrüggen", "Ms Terbrüggen"),
    lines: [
      { item: "bell", qty: 24 },
      { item: "pedals", qty: 10 },
    ],
    delivery: ["{~2027-03-05}", "{~2027-03-05}"],
  }),
  flaw: {
    field: "quantity",
    at: "1.qty",
    to: 42,
    original: ["bells"],
    what: [
      "In der Mail stehen 24 Klingeln, im Entwurf 42.",
      "The email asks for 24 bells, the draft says 42.",
    ],
    effect: ["Es kommen 18 Klingeln zu viel an.", "18 bells too many arrive."],
  },
};
