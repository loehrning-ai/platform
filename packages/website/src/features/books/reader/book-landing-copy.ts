import type { Locale } from "@/lib/i18n/locale";

/** Strings of the page about the book. Numbers never appear here: they come from the manifest tokens and the figure JSON. */
export const LANDING_COPY: Record<
  Locale,
  {
    readonly stageAria: string;
    readonly readChapter: (n: number) => string;
    readonly pdf: (pages: number) => string;
    readonly pdfHeading: string;
    readonly pdfUnavailable: string;
    readonly explorer: string;
    readonly unitLine: (n: string) => string;
    readonly posterLabel: (squares: number, share: string) => string;
    readonly chaptersHeading: string;
    readonly factsHeading: string;
    /** Used only while the manifest carries no landing.headlineTail. */
    readonly defaultTail: string;
  }
> = {
  de: {
    stageAria: "Das Buch auf einen Blick",
    readChapter: (n) => `Kapitel ${n} lesen`,
    pdf: (pages) => `PDF laden, ${pages} Seiten`,
    pdfHeading: "PDF",
    pdfUnavailable: "PDF in dieser Version nicht verfügbar",
    explorer: "Wo steht deine Firma?",
    unitLine: (n) => `1 Quadrat = 0,1 % der ${n} Firmen`,
    posterLabel: (squares, share) => `1.000 Quadrate stehen für alle Firmen der Auswertung. ${squares} sind hervorgehoben: ${share}.`,
    chaptersHeading: "Das Wichtigste aus jedem Kapitel",
    factsHeading: "Woher die Zahlen kommen",
    defaultTail: "der Firmen mit auffindbarer Website schreiben das Wort KI auf ihre Startseite.",
  },
  en: {
    stageAria: "The book at a glance",
    readChapter: (n) => `Read chapter ${n}`,
    pdf: (pages) => `Download the German PDF, ${pages} pages`,
    pdfHeading: "PDF",
    pdfUnavailable: "PDF not available in this version",
    explorer: "Where does your company stand?",
    unitLine: (n) => `1 square = 0.1% of the ${n} firms`,
    posterLabel: (squares, share) => `1,000 squares stand for every firm in the analysis. ${squares} are highlighted: ${share}.`,
    chaptersHeading: "The main result of each chapter",
    factsHeading: "Where the numbers come from",
    defaultTail: "of the firms with a findable website write the word AI on their homepage.",
  },
};

/** What a reader finds out in a chapter, for the list on /buecher. No numbers: the chapter has them. */
const CHAPTER_ANSWERS: Readonly<Record<string, Readonly<Record<Locale, string>>>> = {
  "01_zweimal_gemessen": {
    de: "Warum fast jeder zweite KI-Treffer fehlt, wenn man dieselben Websites ein zweites Mal liest.",
    en: "Why almost every second AI hit is missing when the same websites are read a second time.",
  },
  "02_textmenge": {
    de: "Was von den Zusammenhängen übrig bleibt, wenn man nur gleich lange Startseiten vergleicht.",
    en: "What is left of the patterns when only homepages of the same length are compared.",
  },
  "03_schaufenster": {
    de: "Was auf Startseiten steht, die KI erwähnen, und wer dort den EU AI Act nennt.",
    en: "What homepages that mention AI say, and who names the EU AI Act there.",
  },
  "04_stellen_namen": {
    de: "Wie viele Anzeigen zu KI und Daten technische Stellen sind und wer darin ChatGPT oder Claude nennt.",
    en: "How many ads on AI and data are technical jobs, and who names ChatGPT or Claude in them.",
  },
  "05_land": {
    de: "Warum sich Landkreise mit diesen Zahlen nicht ordnen lassen und was im Osten auffällt.",
    en: "Why these numbers cannot rank districts, and what stands out in eastern Germany.",
  },
  "06_stimmen": {
    de: "Ob Firmen im Lobbyregister öfter KI schreiben und wie selten Polizei und Feuerwehr KI erwähnen.",
    en: "Whether firms in the lobby register write AI more often, and how rarely police and fire services mention it.",
  },
  "07_schluessel": {
    de: "Von welchen Anbietern die Zertifikate und Dienste hinter Firmenwebsites kommen.",
    en: "Which providers the certificates and services behind company websites come from.",
  },
  "08_dein_zug": {
    de: "Wie viele von 100 Firmen wie deine KI auf die Startseite schreiben und was Artikel 4 der KI-Verordnung verlangt.",
    en: "How many of 100 firms like yours write AI on their homepage, and what Article 4 of the AI Act requires.",
  },
  "09_quellen": {
    de: "Wie groß jede Stichprobe war, aus welchem Zeitraum sie stammt und was sich damit nicht sagen lässt.",
    en: "How large each sample was, which period it covers and what it cannot tell you.",
  },
};

/** The line for a chapter, or undefined for a chapter without one: the list then prints its claim. */
export function chapterAnswer(slug: string, locale: Locale): string | undefined {
  return CHAPTER_ANSWERS[slug]?.[locale];
}
