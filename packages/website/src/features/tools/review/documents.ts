/**
 * The papers of the test "Fehler finden" as plain data: what lies on the desk
 * and what one error changes in it. Amounts, sums and VAT are calculated here,
 * so an error in a quantity runs through to the total, as it would in a real
 * draft. Every text exists twice: [German, English].
 */
import type { Locale } from "@/lib/i18n/locale";

export type Words = readonly [de: string, en: string];

export function say(words: Words, locale: Locale): string {
  return words[locale === "de" ? 0 : 1];
}

/** What the firm sells. Prices are net, in cents. */
export const ITEMS = {
  chain: { no: "KE-20418", name: ["Kette 9-fach, 116 Glieder", "Chain, 9-speed, 116 links"], price: 1490 },
  cassette: { no: "KS-31207", name: ["Kassette 9-fach, 11-32", "Cassette, 9-speed, 11-32"], price: 2350 },
  cassetteWide: { no: "KS-31270", name: ["Kassette 9-fach, 12-36", "Cassette, 9-speed, 12-36"], price: 2350 },
  pads: { no: "BB-11640", name: ["Bremsbeläge Scheibe, Paar", "Disc brake pads, pair"], price: 680 },
  tyre: { no: "RE-70283", name: ["Reifen 28 Zoll, 40-622", "Tyre, 28 inch, 40-622"], price: 1740 },
  tyreSmall: { no: "RE-70263", name: ["Reifen 26 Zoll, 47-559", "Tyre, 26 inch, 47-559"], price: 1620 },
  tube: { no: "SL-71284", name: ["Schlauch 28 Zoll, Autoventil", "Inner tube, 28 inch, car valve"], price: 320 },
  spokes: { no: "SP-25290", name: ["Speichen 290 mm, 100 Stück", "Spokes, 290 mm, box of 100"], price: 2400 },
  saddle: { no: "SA-60351", name: ["Sattel Tour, schwarz", "Touring saddle, black"], price: 1950 },
  pedals: { no: "PE-42170", name: ["Pedale Alu, Paar", "Aluminium pedals, pair"], price: 1200 },
  grips: { no: "GR-44162", name: ["Griffe Gummi, Paar", "Rubber grips, pair"], price: 460 },
  stand: { no: "ST-80264", name: ["Seitenständer 28 Zoll", "Kickstand, 28 inch"], price: 890 },
  standSmall: { no: "ST-80246", name: ["Seitenständer 26 Zoll", "Kickstand, 26 inch"], price: 850 },
  light: { no: "LI-55031", name: ["Akku-Rücklicht", "Rechargeable rear light"], price: 1120 },
  frontLight: { no: "LI-55013", name: ["Akku-Frontlicht", "Rechargeable front light"], price: 1980 },
  lock: { no: "SC-93014", name: ["Faltschloss 85 cm", "Folding lock, 85 cm"], price: 2780 },
  bell: { no: "KL-12075", name: ["Klingel, silber", "Bell, silver"], price: 240 },
  mudguards: { no: "SB-33518", name: ["Schutzbleche 28 Zoll, Satz", "Mudguards, 28 inch, set"], price: 1630 },
  basket: { no: "KO-67420", name: ["Frontkorb Stahl", "Steel front basket"], price: 2200 },
  wheel: { no: "LR-48036", name: ["Vorderrad 28 Zoll, 36 Loch", "Front wheel, 28 inch, 36 holes"], price: 6400 },
  oil: { no: "OL-18852", name: ["Kettenöl 100 ml", "Chain oil, 100 ml"], price: 520 },
} as const satisfies Record<string, { no: string; name: Words; price: number }>;
export type ItemId = keyof typeof ITEMS;

/**
 * A line of text. `[[id|text]]` names a place that can hold an error or prove
 * one. `{2027-03-12}` is a date with its weekday, `{~2027-03-12}` one without,
 * `{64.00}` an amount in euros, `{net}` and `{gross}` the sums of the paper.
 */
export type Text = Words;

export interface Mail {
  readonly kind: "mail";
  readonly from: string;
  readonly address: string;
  readonly to: string;
  readonly date: string;
  readonly subject: Text;
  /** Paragraphs; a list of texts is a list in the mail. */
  readonly body: readonly (Text | { readonly list: readonly Text[] })[];
  /** Lines of the signature. */
  readonly signature: readonly Text[];
}

/** What Tom tells the AI before it writes a reply. */
export interface Note {
  readonly kind: "note";
  readonly title: Text;
  readonly text: readonly Text[];
}

export interface PriceList {
  readonly kind: "prices";
  /** `bulk` is the price from 50 pieces. The column appears when a row has one. */
  readonly rows: readonly { readonly item: ItemId; readonly bulk?: number }[];
}

export const PAPER_TYPES = ["offer", "confirmation", "invoice", "delivery", "order"] as const;
export type PaperType = (typeof PAPER_TYPES)[number];

export interface PaperLine {
  readonly item: ItemId;
  readonly qty: number;
  /** The ordered quantity on a delivery note, when it differs. */
  readonly ordered?: number;
  readonly price?: number;
}

export interface Paper {
  readonly kind: "paper";
  readonly type: PaperType;
  readonly number: string;
  /** The customer who wrote it. Without one it is a paper of Speichenhof. */
  readonly issuer?: { readonly name: string; readonly place: Text };
  readonly to: Text;
  readonly facts: readonly { readonly label: Words; readonly value: Text }[];
  readonly lead?: readonly Text[];
  readonly lines: readonly PaperLine[];
  readonly closing: readonly Text[];
}

export type Doc = Mail | Note | PriceList | Paper;

/** The one change that makes a draft wrong. */
export interface Change {
  /** A place: `[[id|...]]` in a text, `2.qty`, `2.no` or `2.price` in line 2, `2` for the whole line, or `net`. */
  readonly at: string;
  /** What stands there instead. `null` means that it is left out. */
  readonly to: Words | number | string | null;
}

/** A piece of text on the finished sheet. `gap` marks a place where something was left out. */
export interface Span {
  readonly text: string;
  readonly id?: string;
  readonly gap?: boolean;
}
export type Rich = readonly Span[];

export interface MailView {
  readonly kind: "mail";
  readonly from: Rich;
  readonly address: string;
  readonly to: string;
  readonly date: string;
  readonly subject: Rich;
  readonly body: readonly (Rich | { readonly list: readonly Rich[] })[];
  readonly signature: readonly Rich[];
}
export interface NoteView {
  readonly kind: "note";
  readonly title: Rich;
  readonly text: readonly Rich[];
}
export interface PriceView {
  readonly kind: "prices";
  readonly bulk: boolean;
  readonly rows: readonly { readonly no: Span; readonly name: Span; readonly price: Span; readonly bulk: Span | null }[];
}
export interface LineView {
  readonly gap: boolean;
  readonly no: Span;
  readonly name: Span;
  readonly ordered: Span | null;
  readonly qty: Span;
  readonly price: Span;
  readonly amount: Span | null;
}
export interface PaperView {
  readonly kind: "paper";
  readonly type: PaperType;
  readonly number: string;
  readonly issuer: { readonly name: string; readonly place: string } | null;
  readonly to: Rich;
  readonly facts: readonly { readonly label: string; readonly value: Rich }[];
  readonly lead: readonly Rich[];
  readonly lines: readonly LineView[];
  readonly sums: { readonly net: Span; readonly vat: Span; readonly gross: Span } | null;
  readonly closing: readonly Rich[];
}
export type DocView = MailView | NoteView | PriceView | PaperView;

export const VAT_PERCENT = 19;
export function vatOf(net: number): number {
  return Math.round((net * VAT_PERCENT) / 100);
}

const MONTHS: Readonly<Record<Locale, readonly string[]>> = {
  de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};
const WEEKDAYS: Readonly<Record<Locale, readonly string[]>> = {
  de: ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};

/** Written out by hand, because Node and browsers do not always agree on Intl's commas. */
export function formatDate(iso: string, locale: Locale, weekday = false): string {
  const date = new Date(`${iso}T00:00:00Z`);
  const month = MONTHS[locale][date.getUTCMonth()];
  const day = locale === "de" ? `${date.getUTCDate()}. ${month}` : `${date.getUTCDate()} ${month}`;
  const text = `${day} ${date.getUTCFullYear()}`;
  if (!weekday) return text;
  return `${WEEKDAYS[locale][date.getUTCDay()]}${locale === "de" ? "," : ""} ${text}`;
}

/** 140837 becomes "1.408,37" or "1,408.37". */
export function formatAmount(cents: number, locale: Locale): string {
  const [dot, comma] = locale === "de" ? [".", ","] : [",", "."];
  const whole = String(Math.floor(cents / 100)).replace(/\B(?=(\d{3})+$)/g, dot);
  return `${whole}${comma}${String(cents % 100).padStart(2, "0")}`;
}

/** The same with the euro sign, on one line: "1.408,37 €" or "€1,408.37". */
export function formatEuro(cents: number, locale: Locale): string {
  const amount = formatAmount(cents, locale);
  return locale === "de" ? `${amount}\u00a0€` : `€${amount}`;
}

interface Sums {
  readonly net: number;
  readonly vat: number;
  readonly gross: number;
}

/** The sheet as it lies on the desk, in one language and with or without its error. */
export function viewDoc(doc: Doc, locale: Locale, change: Change | null = null): DocView {
  let sums: Sums | null = null;

  const fill = (text: string): string =>
    text.replace(/\{([^}]+)\}/g, (_, token: string) => {
      if (token === "net" || token === "gross") return formatEuro(sums?.[token] ?? 0, locale);
      if (token.startsWith("~")) return formatDate(token.slice(1), locale);
      if (/^\d{4}-/.test(token)) return formatDate(token, locale, true);
      return formatEuro(Math.round(Number(token) * 100), locale);
    });

  const rich = (words: Text): Rich =>
    say(words, locale)
      .split(/(\[\[[^\]]+\]\])/)
      .filter(Boolean)
      .map((part): Span => {
        const place = /^\[\[([^|]+)\|(.+)\]\]$/s.exec(part);
        if (!place) return { text: fill(part) };
        const [, id, text] = place;
        if (change?.at !== id) return { id, text: fill(text) };
        if (change.to === null) return { id, text: "", gap: true };
        return { id, text: fill(typeof change.to === "object" ? say(change.to, locale) : String(change.to)) };
      });

  switch (doc.kind) {
    case "mail":
      return {
        kind: "mail",
        from: rich([`[[from|${doc.from}]]`, `[[from|${doc.from}]]`]),
        address: doc.address,
        to: doc.to,
        date: formatDate(doc.date, locale, true),
        subject: rich(doc.subject),
        body: doc.body.map((block) => ("list" in block ? { list: block.list.map(rich) } : rich(block))),
        signature: doc.signature.map(rich),
      };
    case "note":
      return { kind: "note", title: rich(doc.title), text: doc.text.map(rich) };
    case "prices":
      return {
        kind: "prices",
        bulk: doc.rows.some((row) => row.bulk !== undefined),
        rows: doc.rows.map(({ item, bulk }) => ({
          no: { id: `list.${item}.no`, text: ITEMS[item].no },
          name: { text: say(ITEMS[item].name, locale) },
          price: { id: `list.${item}.price`, text: formatAmount(ITEMS[item].price, locale) },
          bulk: bulk === undefined ? null : { id: `list.${item}.bulk`, text: formatAmount(bulk, locale) },
        })),
      };
    case "paper": {
      const own = (id: string, value: number): number =>
        change?.at === id && typeof change.to === "number" ? change.to : value;
      const lines = doc.lines.map((line, index) => {
        const key = String(index + 1);
        const gap = change?.at === key && change.to === null;
        const qty = own(`${key}.qty`, line.qty);
        const price = own(`${key}.price`, line.price ?? ITEMS[line.item].price);
        const no = change?.at === `${key}.no` ? String(change.to) : ITEMS[line.item].no;
        return { key, gap, line, qty, price, no, amount: qty * price };
      });
      const net = own("net", lines.reduce((sum, line) => sum + (line.gap ? 0 : line.amount), 0));
      const vat = vatOf(net);
      sums = { net, vat, gross: net + vat };
      const calculates = doc.type !== "delivery" && doc.type !== "order";
      return {
        kind: "paper",
        type: doc.type,
        number: doc.number,
        issuer: doc.issuer ? { name: doc.issuer.name, place: say(doc.issuer.place, locale) } : null,
        to: rich(doc.to),
        facts: doc.facts.map((fact) => ({ label: say(fact.label, locale), value: rich(fact.value) })),
        lead: (doc.lead ?? []).map(rich),
        lines: lines.map(({ key, gap, line, qty, price, no, amount }) => ({
          gap,
          no: { id: `${key}.no`, text: no },
          name: { id: key, text: say(ITEMS[line.item].name, locale) },
          ordered: doc.type === "delivery" ? { id: `${key}.ordered`, text: String(line.ordered ?? line.qty) } : null,
          qty: { id: `${key}.qty`, text: String(qty) },
          price: { id: `${key}.price`, text: formatAmount(price, locale) },
          amount: calculates ? { id: `${key}.amount`, text: formatAmount(amount, locale) } : null,
        })),
        sums: calculates
          ? {
              net: { id: "net", text: formatEuro(net, locale) },
              vat: { id: "vat", text: formatEuro(vat, locale) },
              gross: { id: "gross", text: formatEuro(net + vat, locale) },
            }
          : null,
        closing: doc.closing.map(rich),
      };
    }
  }
}
