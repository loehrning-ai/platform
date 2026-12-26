import type { Locale } from "@/lib/i18n/locale";
import { CUSTOMERS } from "./speichenhof";
import type { PossibleDuplicate, SheetRow } from "./types";

/**
 * The Excel list Speichenhof started with: 34 customers in 38 rows, typed in
 * by several people over the years. Four customers stand in it twice.
 */

/** Marker colours somebody once gave a row. Nobody remembers what they mean. */
export type SheetMark = "yellow" | "pink" | "blue";

interface Entry extends Partial<Omit<SheetRow, "note">> {
  readonly id: string;
  readonly note?: Readonly<Record<Locale, string>>;
  readonly mark?: SheetMark;
}

const note = (de: string, en: string) => ({ de, en });

const ENTRIES: readonly Entry[] = [
  { id: "K-1006" },
  { id: "K-1005", name: "Speiche + Nabe", city: "Lindental", note: note("Werkstatt Bahnhofstr.", "workshop Bahnhofstr.") },
  { id: "K-1018", name: "FAHRRAD THALHEIMER", note: note("Chef selbst verlangen", "ask for the owner") },
  { id: "K-1034", note: note("ruft lieber an, nie vor 10", "prefers the phone, never before 10") },
  { id: "K-1024", contact: "Fr. Kröger", email: "info@bike-depot-wiesenau.example", note: note("nicht mehr da?", "no longer there?") },
  { id: "K-1002", city: "Hollerbach " },
  { id: "K-1009", mark: "yellow" },
  { id: "K-1020", mark: "yellow", note: note("wichtig!!", "important!!") },
  { id: "K-1017", mark: "blue" },
  { id: "K-1007", name: "Lastenrad-Kollektiv Nord", contact: "Imke F." },
  { id: "K-1015", contact: "Paulina", note: note("Verein, kein Laden", "a club, not a shop") },
  { id: "K-1005", note: note("umgezogen, neue Adresse", "moved, new address") },
  { id: "K-1033", mark: "blue", note: note("Jana fragen", "ask Jana") },
  { id: "K-1023", note: note("Klappräder!", "folding bikes!") },
  { id: "K-1004", name: "Zweirad Lindental (Quandel)", contact: "H. Quandel", mark: "yellow", note: note("bestellt immer Ketten", "always orders chains") },
  { id: "K-1020", name: "E-Rad-Zentrum Marlen GmbH", contact: "Buchhaltung", note: note("Rechnungen hierhin", "send invoices here") },
  { id: "K-1001", note: note("nur per Mail", "email only") },
  { id: "K-1021", contact: "Zofia", note: note("zahlt bar", "pays cash") },
  { id: "K-1011", name: "VELO BIRKENAU", note: note("nur Onlineshop", "online shop only") },
  { id: "K-1003", email: "", note: note("hat keine Mail?", "has no email?") },
  { id: "K-1010", name: "schaltwerk ruppin", contact: "D. Wuttke" },
  { id: "K-1022", mark: "pink", note: note("zahlt spät?", "pays late?") },
  { id: "K-1012", city: "Friedrichskoog Süd", contact: "Onno", email: "", note: note("am besten abends", "best in the evening") },
  { id: "K-1013", contact: "M. Eulenberg" },
  { id: "K-1016", name: "Rückenwind", contact: "Yannick O." },
  { id: "K-1024", name: "Bike-Depot Wiesenau", note: note("neu seit März", "new since March") },
  { id: "K-1008", contact: "Hr. Pfefferkorn", email: "", note: note("ruft lieber an", "prefers the phone") },
  { id: "K-1025", email: "", note: note("schickt noch Faxe", "still sends faxes") },
  { id: "K-1017", name: "Mobile Werkstatt Kranich", contact: "Hatice Yildiz" },
  { id: "K-1014", contact: "Hr. Lüth" },
  { id: "K-1019" },
  { id: "K-1028", contact: "Fr. Aumann", email: "", note: note("ruft selbst an", "calls us") },
  { id: "K-1026", name: "SCHRAUBENZIEHEREI" },
  { id: "K-1031", mark: "pink", note: note("Skonto geklärt 12.3.", "discount settled 12 March") },
  { id: "K-1029", contact: "Uhl" },
  { id: "K-1027", note: note("Saison Apr. bis Okt.", "season Apr to Oct") },
  { id: "K-1030", contact: "Ferdi", note: note("nur kleine Mengen", "small amounts only") },
  { id: "K-1032" },
];

const byId = new Map(CUSTOMERS.map((customer) => [customer.id, customer]));

function rows(locale: Locale): readonly SheetRow[] {
  return ENTRIES.map((entry) => {
    const customer = byId.get(entry.id);
    return {
      name: entry.name ?? customer?.name ?? "",
      city: entry.city ?? customer?.city ?? "",
      contact: entry.contact ?? customer?.contact ?? "",
      email: entry.email ?? customer?.email ?? "",
      note: entry.note?.[locale] ?? "",
    };
  });
}

/** Names, places and mail addresses are the same in both; the notes are translated. */
export const SHEET_ROWS: Readonly<Record<Locale, readonly SheetRow[]>> = { de: rows("de"), en: rows("en") };

/** The customer behind each row, in the same order as the rows. */
export const SHEET_CUSTOMERS: readonly string[] = ENTRIES.map((entry) => entry.id);

export const SHEET_MARKS: readonly (SheetMark | undefined)[] = ENTRIES.map((entry) => entry.mark);

/**
 * Where Claude asks. Its suggestion is always to merge, and once that is
 * wrong. `customerId` is the customer the second row is merged into. In the
 * wrong pair the second row is a customer of its own.
 */
export const DUPLICATES: readonly PossibleDuplicate[] = [
  {
    customerId: "K-1005",
    rows: [11, 1],
    same: true,
    why: {
      de: "Fast derselbe Name, dieselbe E-Mail, ein anderer Ort. In einer Notiz steht, dass die Werkstatt umgezogen ist.",
      en: "Almost the same name, the same email, a different town. A note says the workshop has moved.",
    },
  },
  {
    customerId: "K-1017",
    rows: [8, 28],
    same: true,
    why: {
      de: "Dieselbe E-Mail und derselbe Ort. Der Name ist einmal anders geschrieben.",
      en: "The same email and the same town. The name is written differently once.",
    },
  },
  {
    customerId: "K-1024",
    rows: [25, 4],
    same: true,
    why: {
      de: "Name und Ort sind gleich, beide Mailadressen enden gleich. Nur der Kontakt ist ein anderer.",
      en: "Name and town are the same and both emails end the same way. Only the contact differs.",
    },
  },
  {
    customerId: "K-1034",
    rows: [3, 14],
    same: false,
    why: {
      de: "Beide sitzen in Lindental, und die Namen klingen fast gleich. Kontakt und E-Mail sind verschieden.",
      en: "Both are in Lindental and the names sound almost the same. Contact and email are different.",
    },
  },
  {
    customerId: "K-1020",
    rows: [7, 15],
    same: true,
    why: {
      de: "Ort und E-Mail sind gleich. Einmal steht GmbH dabei und als Kontakt die Buchhaltung.",
      en: "Town and email are the same. One row adds GmbH and names accounts as the contact.",
    },
  },
];
