import type { Locale } from "@/lib/i18n/locale";

/**
 * The words around a workshop page that are the same for every workshop. What
 * belongs to one workshop, and what the overview says too, stands in
 * app/workshops/workshop-copy.ts.
 */
export interface DetailCopy {
  readonly free: string;
  readonly caseHeading: (company: string) => string;
  readonly beforeHeading: string;
  /** True for every workshop. */
  readonly noNeed: string;
  readonly stepsHeading: string;
  readonly sheet: { readonly from: string };
  readonly material: {
    readonly heading: string;
    readonly slides: string;
    readonly slidesText: string;
    readonly lab: string;
    readonly case: string;
    readonly minutes: (minutes: number) => string;
    readonly inBrowser: string;
    readonly files: (count: number) => string;
    readonly language: Readonly<Record<Locale, string>>;
    readonly kitPage: string;
  };
  readonly checked: (author: string, date: string) => string;
  readonly recorded: (date: string) => string;
  readonly newWindow: string;
  readonly team: { readonly heading: string; readonly text: string; readonly action: string };
  readonly more: string;
}

export const DETAIL_COPY: Readonly<Record<Locale, DetailCopy>> = {
  de: {
    free: "Das Material ist kostenlos, ohne Anmeldung.",
    caseHeading: (company) => `Der Übungsfall: ${company}`,
    beforeHeading: "Bevor du anfängst",
    noNeed: "Programmieren und eigene Firmendaten brauchst du nicht.",
    stepsHeading: "Schritt für Schritt",
    sheet: { from: "Aus dem Kit:" },
    material: {
      heading: "Das Material",
      slides: "Folien",
      slidesText:
        "Du blätterst mit den Pfeiltasten. Die Taste P öffnet Notizen für alle, die den Workshop selbst halten.",
      lab: "Labore",
      case: "Der Fall zum Lesen",
      minutes: (minutes) => `${minutes} Minuten`,
      inBrowser: "im Browser",
      files: (count) => `${count} Dateien`,
      language: { de: "auf Deutsch", en: "auf Englisch" },
      kitPage: "So benutzt du das Kit",
    },
    checked: (author, date) => `${author} hat den Workshop zuletzt ${date} geprüft.`,
    recorded: (date) => `Die gezeigten KI-Antworten wurden ${date} aufgezeichnet.`,
    newWindow: "(öffnet neues Fenster)",
    team: {
      heading: "Mit deinem Team",
      text: "Ich halte den Workshop auch bei euch im Betrieb. Schreib mir, wie viele ihr seid und wann es euch passt.",
      action: "Workshop anfragen",
    },
    more: "Weitere Workshops",
  },
  en: {
    free: "The material is free, no sign-up.",
    caseHeading: (company) => `The practice case: ${company}`,
    beforeHeading: "Before you start",
    noNeed: "You need no programming skills and no company data.",
    stepsHeading: "Step by step",
    sheet: { from: "From the kit:" },
    material: {
      heading: "The material",
      slides: "Slides",
      slidesText:
        "The arrow keys move through the slides. P opens notes for anyone who runs the workshop.",
      lab: "Labs",
      case: "The case to read",
      minutes: (minutes) => `${minutes} minutes`,
      inBrowser: "in the browser",
      files: (count) => `${count} files`,
      language: { de: "in German", en: "in English" },
      kitPage: "How to use the kit",
    },
    checked: (author, date) => `${author} last checked the workshop ${date}.`,
    recorded: (date) => `The AI answers shown were recorded ${date}.`,
    newWindow: "(opens in a new window)",
    team: {
      heading: "With your team",
      text: "I also run the workshop at your company. Tell me how many of you there are and when it would suit you.",
      action: "Ask for a workshop",
    },
    more: "More workshops",
  },
};

/** An amount, a percentage and a day with its month stay on one line. */
export function noBreaks(text: string): string {
  return text
    .replace(/(\d) (?=[€%])/g, "$1\u00a0")
    .replace(
      /(\d\.?) (?=(?:Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|January|February|March|May|June|July|October|December)\b)/g,
      "$1\u00a0",
    );
}

/** "am 26. Oktober 2026" or "im August 2026": a provenance date is a day or a month. */
export function onDate(value: string, locale: Locale): string {
  const monthOnly = /^\d{4}-\d{2}$/.test(value);
  const date = formatDate(value, locale);
  if (locale === "de") return `${monthOnly ? "im" : "am"} ${date}`;
  return `${monthOnly ? "in" : "on"} ${date}`;
}

/** The date stays on one line. */
export function formatDate(value: string, locale: Locale): string {
  const monthOnly = /^\d{4}-\d{2}$/.test(value);
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", {
    ...(monthOnly
      ? { month: "long", year: "numeric" }
      : { day: "numeric", month: "long", year: "numeric" }),
    timeZone: "UTC",
  })
    .format(new Date(`${monthOnly ? `${value}-01` : value}T00:00:00Z`))
    .replaceAll(" ", "\u00a0");
}
