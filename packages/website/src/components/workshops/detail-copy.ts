import type { Locale } from "@/lib/i18n/locale";

/**
 * The words around a workshop page that are the same for every workshop. What
 * belongs to one workshop comes from the registry (src/lib/workshops.ts);
 * labels shared with the hub stay in app/workshops/workshop-copy.ts.
 */
export interface DetailCopy {
  /** One sentence, for the band and for the row "Zeit". */
  readonly time: (live: number | undefined, self: number) => string;
  readonly free: string;
  readonly caseHeading: (company: string) => string;
  readonly stepsHeading: string;
  readonly practiseHeading: string;
  readonly needsHeading: string;
  readonly timeLabel: string;
  readonly needLabel: string;
  readonly dataLabel: string;
  readonly sheet: { readonly from: string };
  readonly material: {
    readonly heading: string;
    readonly slides: string;
    readonly lab: string;
    readonly case: string;
    readonly kit: string;
    readonly minutes: (minutes: number) => string;
    readonly inBrowser: string;
    readonly files: (count: number) => string;
    readonly language: Readonly<Record<Locale, string>>;
    readonly contents: string;
    readonly kitPage: string;
  };
  readonly checked: (author: string, date: string) => string;
  readonly recorded: (date: string) => string;
  readonly newWindow: string;
  readonly notForYou: string;
  readonly team: { readonly heading: string; readonly text: string; readonly action: string };
  readonly more: string;
}

export const DETAIL_COPY: Readonly<Record<Locale, DetailCopy>> = {
  de: {
    time: (live, self) =>
      live === undefined
        ? `Du brauchst allein etwa ${self} Minuten.`
        : `Der Workshop dauert live ${live} Minuten, allein etwa ${self} Minuten.`,
    free: "Das Material ist kostenlos, ohne Anmeldung.",
    caseHeading: (company) => `Der Fall: ${company}`,
    stepsHeading: "Schritt für Schritt",
    practiseHeading: "Das übst du",
    needsHeading: "Was du brauchst",
    timeLabel: "Zeit",
    needLabel: "Dabeihaben",
    dataLabel: "Konto und Daten",
    sheet: { from: "Aus dem Kit:" },
    material: {
      heading: "Das Material",
      slides: "Folien",
      lab: "Labore",
      case: "Der Fall zum Lesen",
      kit: "Kit",
      minutes: (minutes) => `${minutes} Minuten`,
      inBrowser: "im Browser",
      files: (count) => `${count} Dateien`,
      language: { de: "auf Deutsch", en: "auf Englisch" },
      contents: "Im Kit liegen unter anderem",
      kitPage: "So benutzt du das Kit",
    },
    checked: (author, date) => `${author} hat den Workshop zuletzt ${date} geprüft.`,
    recorded: (date) => `Die gezeigten KI-Antworten wurden ${date} aufgezeichnet.`,
    newWindow: "(öffnet neues Fenster)",
    notForYou: "Wann der Workshop nicht passt",
    team: {
      heading: "Mit deinem Team",
      text: "Ich komme mit diesem Thema auch zu euch in den Betrieb. Schreib mir, wie viele ihr seid und wann es euch passt.",
      action: "Workshop anfragen",
    },
    more: "Weitere Workshops",
  },
  en: {
    time: (live, self) =>
      live === undefined
        ? `It takes about ${self} minutes on your own.`
        : `The workshop takes ${live} minutes live, or about ${self} minutes on your own.`,
    free: "The material is free, no sign-up.",
    caseHeading: (company) => `The case: ${company}`,
    stepsHeading: "Step by step",
    practiseHeading: "What you practise",
    needsHeading: "What you need",
    timeLabel: "Time",
    needLabel: "Bring",
    dataLabel: "Account and data",
    sheet: { from: "From the kit:" },
    material: {
      heading: "The material",
      slides: "Slides",
      lab: "Labs",
      case: "The case to read",
      kit: "Kit",
      minutes: (minutes) => `${minutes} minutes`,
      inBrowser: "in the browser",
      files: (count) => `${count} files`,
      language: { de: "in German", en: "in English" },
      contents: "The kit contains, among other things",
      kitPage: "How to use the kit",
    },
    checked: (author, date) => `${author} last checked the workshop ${date}.`,
    recorded: (date) => `The AI answers shown were recorded ${date}.`,
    newWindow: "(opens in a new window)",
    notForYou: "When this workshop does not fit",
    team: {
      heading: "With your team",
      text: "I also bring this topic to your company. Write to me and tell me how many you are and when it suits you.",
      action: "Ask for a workshop",
    },
    more: "More workshops",
  },
};

/** "am 26. Oktober 2026" or "im August 2026": a provenance date is a day or a month. */
export function onDate(value: string, locale: Locale): string {
  const monthOnly = /^\d{4}-\d{2}$/.test(value);
  const date = formatDate(value, locale);
  if (locale === "de") return `${monthOnly ? "im" : "am"} ${date}`;
  return `${monthOnly ? "in" : "on"} ${date}`;
}

export function formatDate(value: string, locale: Locale): string {
  const monthOnly = /^\d{4}-\d{2}$/.test(value);
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", {
    ...(monthOnly
      ? { month: "long", year: "numeric" }
      : { day: "numeric", month: "long", year: "numeric" }),
    timeZone: "UTC",
  }).format(new Date(`${monthOnly ? `${value}-01` : value}T00:00:00Z`));
}
