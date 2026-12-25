import type { Locale } from "@/lib/i18n/locale";

/**
 * One real file from each workshop's kit, set as a sheet on the page. Every
 * string below stands in the kit's own file: kit-sheet.test.tsx opens the zip
 * and compares, so a sheet can shorten its file but never say something else.
 */
export type KitSheetBlock =
  | { readonly kind: "title"; readonly text: string }
  | { readonly kind: "text"; readonly text: string }
  | { readonly kind: "facts"; readonly rows: readonly (readonly [string, string])[] }
  | { readonly kind: "pairs"; readonly rows: readonly (readonly [string, string])[] }
  | { readonly kind: "list"; readonly items: readonly string[] }
  | {
      readonly kind: "table";
      readonly head: readonly string[];
      readonly rows: readonly (readonly string[])[];
      /** The row the case is about. */
      readonly strongRow?: number;
      /** The first column holds words, the others numbers; this one waits for more room. */
      readonly wideColumn?: number;
    };

export interface KitSheet {
  /** The path inside the zip, below its top folder. */
  readonly path: string;
  /** Set when the file is in another language than the page. */
  readonly lang?: Locale;
  /** One sentence of the site's own, under the sheet. */
  readonly note?: string;
  readonly blocks: readonly KitSheetBlock[];
}

const FORECAST_ROWS = [
  ["2025-10-27", "557", "622"],
  ["2025-11-03", "673", "710"],
  ["2025-11-10", "695", "676"],
  ["2025-11-17", "699", "707"],
  ["2025-11-24", "720", "729"],
  ["2025-12-01", "714", "740"],
  ["2025-12-08", "778", "729"],
  ["2025-12-15", "749", "751"],
  ["2025-12-22", "733", "776"],
  ["2025-12-29", "", "729"],
] as const;

const OFFER_B: KitSheet = {
  path: "fall/angebot-b-poznan.md",
  lang: "de",
  blocks: [
    { kind: "title", text: "Oferta / Angebot 2026/10/388 · Wartapak Sp. z o.o., Poznań" },
    {
      kind: "facts",
      rows: [
        ["Dla / Für", "Brandtwerk Gerätebau GmbH"],
        ["Data / Datum", "16.10.2026"],
        ["Pozycja / Position", "Karton BW-K12, 2-wellig BC, Kraft braun, Druck 1 Farbe"],
        ["Cena / Preis", "520,00 EUR / 1000 szt. (Stück) ¹"],
        ["Minimum / Mindestabnahme", "20.000 Stück je Auftrag"],
        ["Lieferbedingung", "EXW Poznań (Incoterms® 2020)"],
        ["Zahlung", "2 % Skonto bei Zahlung in 10 Tagen, 30 Tage netto"],
      ],
    },
    {
      kind: "text",
      text: "¹ Für die Stanzform berechnen wir einmalig 1.450,00 EUR netto mit der ersten Lieferung.",
    },
  ],
};

export const KIT_SHEETS: Readonly<Record<string, Readonly<Record<Locale, KitSheet>>>> = {
  "ki-prognosen-einschaetzen": {
    de: {
      path: "daten/linsensuppe-woechentlich.csv",
      note: "Zu sehen sind die letzten zehn Zeilen. Für die Woche ab dem 29. Dezember fehlt das Ist noch.",
      blocks: [{ kind: "table", head: ["woche", "ist", "prognose"], rows: FORECAST_ROWS, strongRow: 9 }],
    },
    en: {
      path: "data/lentil-soup-weekly.csv",
      note: "These are the last ten rows. The actual for the week of 29 December is still missing.",
      blocks: [{ kind: "table", head: ["week", "actual", "forecast"], rows: FORECAST_ROWS, strongRow: 9 }],
    },
  },
  "geschaeftsberichte-mit-ki-lesen": {
    de: {
      path: "reports/2023-09-monthly-report.md",
      blocks: [
        { kind: "title", text: "2. Umsatz je Linie (zum Listenpreis)" },
        {
          kind: "table",
          head: ["Linie", "Stück", "Umsatz", "Ø Preis"],
          rows: [
            ["AURA", "42.197", "7.962.953 €", "188,71 €"],
            ["CRAFT", "9.162", "4.124.238 €", "450,15 €"],
            ["ECHO", "19.256", "3.162.514 €", "164,24 €"],
            ["NEST", "16.770", "2.212.590 €", "131,94 €"],
            ["BREW", "31.244", "2.068.796 €", "66,21 €"],
            ["PULSE", "15.479", "1.910.901 €", "123,45 €"],
            ["BEAM", "4.948", "245.552 €", "49,63 €"],
          ],
          strongRow: 1,
          wideColumn: 3,
        },
        {
          kind: "text",
          text: "Und die Qualität dreht bereits: Bei CRAFT fielen die Defekte von 3,21 auf 2,51 je 1.000 Stück. Keine andere Linie hat sich verbessert.",
        },
      ],
    },
    en: {
      path: "reports/2023-09-monthly-report.md",
      blocks: [
        { kind: "title", text: "2. Revenue by line (list-price contribution)" },
        {
          kind: "table",
          head: ["Line", "Units", "Revenue", "Avg price"],
          rows: [
            ["AURA", "42,197", "€7,962,953", "€188.71"],
            ["CRAFT", "9,162", "€4,124,238", "€450.15"],
            ["ECHO", "19,256", "€3,162,514", "€164.24"],
            ["NEST", "16,770", "€2,212,590", "€131.94"],
            ["BREW", "31,244", "€2,068,796", "€66.21"],
            ["PULSE", "15,479", "€1,910,901", "€123.45"],
            ["BEAM", "4,948", "€245,552", "€49.63"],
          ],
          strongRow: 1,
          wideColumn: 3,
        },
        {
          kind: "text",
          text: "And quality is already turning: CRAFT's defects fell from 3.21 to 2.51 per 1,000 units. No other line improved.",
        },
      ],
    },
  },
  "datenbereitschaft-fuer-ki": {
    de: {
      path: "FRAGEKARTE.md",
      blocks: [
        { kind: "title", text: "Die Fragekarte" },
        {
          kind: "pairs",
          rows: [
            ["1. Frage", "Ending MRR für jedes Monatsende April bis Juni 2026, in EUR. Stichtag 1. Juli 2026."],
            ["2. Freigegebene Sicht", "analytics.mrr_summary_monthly, Spalte ending_mrr_eur. Sonst nichts."],
            ["3. Art der Zahl und wer zählt", "Stand am Monatsende, eine Zeile je Monat, April bis Juni einzeln."],
            ["4. Grenze", "Claude sieht keine Kontaktdaten."],
            ["5. Test", "April 334.675 €, Mai 344.450 €, Juni 387.015 €. Quelle: Monatsabschluss Finanzen."],
          ],
        },
      ],
    },
    en: {
      path: "QUESTION-CARD.md",
      blocks: [
        { kind: "title", text: "The question card" },
        {
          kind: "pairs",
          rows: [
            ["1. Question", "Ending MRR for each month end, April to June 2026, in EUR. Clock 1 July 2026."],
            ["2. Approved view", "analytics.mrr_summary_monthly, column ending_mrr_eur. Nothing else."],
            ["3. Kind of number and who counts", "Level at month end, one row per month, April to June each on its own."],
            ["4. Boundary", "Claude sees no contact data."],
            ["5. Test", "April €334,675, May €344,450, June €387,015. Source: finance month-end close."],
          ],
        },
      ],
    },
  },
  "esg-berichte-mit-ki": {
    de: {
      path: "anfragen/2-werbeaussagen.md",
      blocks: [
        { kind: "title", text: "Entwurf: Werbeaussagen für den Herbststart" },
        { kind: "text", text: "Von: Marketing, 14.10.2026." },
        {
          kind: "pairs",
          rows: [
            ["„Klimaneutraler Wein“", "Rückenetikett, alle Weine"],
            ["„Umweltfreundliches Weingut“", "Website, Startseite"],
            ["„Zertifizierte Bio-Weinberge“", "Regalkarte, alle Weine"],
            ["„Solarbetriebenes Weingut“", "Website, Über uns"],
            ["„2025 haben wir 12 % weniger Strom verbraucht“", "Website, Neuigkeiten"],
          ],
        },
      ],
      note: "Zu sehen sind fünf der sieben Aussagen.",
    },
    en: {
      path: "requests/2-marketing-claims.md",
      blocks: [
        { kind: "title", text: "Draft: environmental claims for the autumn launch" },
        { kind: "text", text: "From: Marketing, 14.10.2026." },
        {
          kind: "pairs",
          rows: [
            ["\"Climate neutral wine\"", "back label, all wines"],
            ["\"Eco-friendly winery\"", "website, home page"],
            ["\"Certified organic vineyards\"", "shelf card, all wines"],
            ["\"Solar powered winery\"", "website, about us"],
            ["\"In 2025 we used 12 % less electricity\"", "website, news"],
          ],
        },
      ],
      note: "These are five of the seven claims.",
    },
  },
  "audit-vorbereitung-mit-ki": {
    de: {
      path: "mitteilung_DIT_2026-11-23.md",
      blocks: [
        { kind: "title", text: "Mitteilung über eine reguläre Kontrolle" },
        {
          kind: "facts",
          rows: [
            ["Aktenzeichen", "22-0487/1 (erfunden)"],
            ["An", "Gradba-Pro DOOEL, Bitola"],
            ["Von", "dem Arbeitsinspektorat (ein erfundener Brief)"],
            ["Besuch", "27. November 2026, 09:00 Uhr."],
          ],
        },
        {
          kind: "text",
          text: "Die drei Prüflisten liegen dieser Mitteilung bei: Arbeit (ZRO), Arbeitssicherheit (ZBZR) und Unterlagen.",
        },
        { kind: "text", text: "Nenne eine beschäftigte Person, die am Tag des Besuchs anwesend ist." },
      ],
    },
    en: {
      path: "notice_DIT_2026-11-23.md",
      blocks: [
        { kind: "title", text: "Notice of a regular inspection" },
        {
          kind: "facts",
          rows: [
            ["Reference number", "22-0487/1 (invented)"],
            ["To", "Gradba-Pro DOOEL, Bitola"],
            ["From", "the labour inspectorate (an invented letter)"],
            ["Visit", "27 November 2026, 09:00."],
          ],
        },
        {
          kind: "text",
          text: "The three checklists come with this notice: labour (ZRO), safety at work (ZBZR) and records.",
        },
        { kind: "text", text: "Name one employee who will be present on the day of the visit." },
      ],
    },
  },
  "angebote-mit-ki-vergleichen": {
    de: OFFER_B,
    en: { ...OFFER_B, note: "The kit's files are in German." },
  },
  "ursachen-mit-ki-finden": {
    de: {
      path: "examples/briefing-2026-11-04.md",
      blocks: [
        { kind: "title", text: "Morgenbriefing, Stand 4. November 2026" },
        { kind: "text", text: "Datenstand: alle 12 Tabellen da und aktuell." },
        {
          kind: "text",
          text: "Alarm: DE über 2 kg, 12 Bestellungen am 2.11. und 13 am 3.11., üblich etwa 26 und 25.",
        },
        { kind: "text", text: "Geändert in den letzten 14 Tagen (dieses Land oder alle):" },
        {
          kind: "list",
          items: [
            "2.11., Kurier-Tarif DE über 2 kg: Parcel Saver, 7 bis 9 Tage, 8,90 EUR",
            "3.11., Änderungsliste: checkout: new shipping step layout (deploy, all)",
          ],
        },
        { kind: "text", text: "Das ist eine Liste, keine Ursache. Soll ich dem nachgehen?" },
      ],
    },
    en: {
      path: "examples/briefing-2026-11-04.md",
      blocks: [
        { kind: "title", text: "Morning briefing as of 4 November 2026" },
        { kind: "text", text: "Data status: all 12 tables there and current." },
        {
          kind: "text",
          text: "Alert: DE over 2 kg, 12 orders on 2 Nov and 13 on 3 Nov, usual about 26 and 25.",
        },
        { kind: "text", text: "Changed in the last 14 days (this country or all):" },
        {
          kind: "list",
          items: [
            "2 Nov, courier service DE over 2 kg: Parcel Saver, 7 to 9 days, 8.90 EUR",
            "3 Nov, change log: checkout: new shipping step layout (deploy, all)",
          ],
        },
        { kind: "text", text: "A list, not a cause. Want me to dig in?" },
      ],
    },
  },
};
