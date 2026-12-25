import type { Book } from "@/features/books/lib/books";
import type { Locale } from "@/lib/i18n/locale";

export interface LocalizedBookDisplay {
  readonly title: string;
  readonly subtitle: string;
  readonly edition: string;
  readonly audience: string;
  readonly resourceType: string;
  readonly accessLabel: string;
  readonly statusLabel: string;
  readonly relatedResourceLabel: string;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly adaptationNote: string;
}

/** The numbers of the finding on /buecher, as printed. */
interface FindingFacts {
  readonly pages: string;
  readonly unread: string;
  readonly range: string;
  readonly period: string;
}

interface BookPageCopy {
  readonly metadata: {
    readonly title: string;
    readonly description: (count: number) => string;
    readonly openGraphTitle: (count: number) => string;
    readonly openGraphDescription: string;
    readonly detailTitleSuffix: string;
    readonly detailDescription: (book: LocalizedBookDisplay) => string;
  };
  readonly schema: {
    readonly home: string;
    readonly books: string;
    readonly collectionName: string;
    readonly collectionDescription: string;
    readonly freeReadingEdition: string;
  };
  readonly catalog: {
    readonly heading: string;
    readonly lede: (title: string, minutes: number) => string;
    /** Shown instead of the lede when the book has no edition in this language. */
    readonly missing: string;
    /** The chart the page leads with (figure h01-bars). Every number is a parameter. */
    readonly finding: {
      readonly claim: (factor: string) => string;
      readonly reading: string;
      readonly bar: (group: number, length: string, value: string) => string;
      readonly source: (facts: FindingFacts) => string;
    };
    readonly chaptersHeading: string;
    readonly readChapter: (chapter: number) => string;
    readonly openBook: string;
    readonly pdfAfterLogin: (pages: number) => string;
    readonly reviewed: (date: string) => string;
    readonly aggregates: (minHits: number) => string;
    readonly companion: (course: string) => string;
  };
  /** The rows below the facts on the page about the book. */
  readonly detail: {
    readonly adaptationLabel: string;
    readonly companionPrefix: string;
    readonly backToCatalog: string;
  };
  readonly error: {
    readonly title: string;
    readonly body: string;
    readonly retry: string;
    readonly home: string;
  };
}

const BOOK_DISPLAY_EN: Readonly<Record<string, LocalizedBookDisplay>> = {
  "ki-landschaft": {
    title: "Seen from the outside",
    subtitle: "What 25,581 company websites reveal about AI in Germany",
    edition: "October 2026 edition",
    audience: "Professionals working with AI",
    resourceType: "HTML reading edition with interactive figures",
    accessLabel: "Free online reader",
    statusLabel: "Reader available",
    relatedResourceLabel: "Open the EU AI Act course",
    description:
      "Findings from company websites, job ads and press releases: why almost every second AI hit is missing the word on the second scan, what text length explains, how many ads with an AI word in the title are technical job ads, why every regional ranking is half chance and who owns the key ring of a website. The statements apply to firms with a findable website, not to Germany.",
    highlights: [
      "Measured twice: why almost every second AI hit is missing the word on the second scan",
      "From text length to the key ring: findings from websites, jobs and press releases",
      "A tool that works out in your browser where you stand, with interval and limit",
    ],
    adaptationNote:
      "The edition shows only aggregates from own analyses of company websites, job ads and press releases: every number rests on at least 5 hits, with no company names, addresses, prices, scores or rankings of individual firms. It applies to firms with a findable website, and the raw data stays private.",
  },
  "ki-arbeitsalltag": {
    title: "AI at Work",
    subtitle: "Companion book for Everyday AI Literacy",
    edition: "Working edition 2026",
    audience: "Employees and teams",
    resourceType: "HTML companion book",
    accessLabel: "Free online reader",
    statusLabel: "Reader available",
    relatedResourceLabel: "Open the Everyday AI Literacy course",
    description:
      "Core terms, common applications, prompting, data protection, and Article 4. Written for people who use AI at work and bring no technical background.",
    highlights: [
      "Core terms without vendor jargon",
      "Prompt examples with an objective, context, and verification step",
      "Workplace guidance on data protection and AI literacy",
    ],
    adaptationNote: "",
  },
  "ki-tools-selbststaendige": {
    title: "AI Tools for Freelancers",
    subtitle: "A reference guide for independent work",
    edition: "Working edition 2026",
    audience: "Freelancers and sole traders",
    resourceType: "HTML reference guide",
    accessLabel: "Free online reader",
    statusLabel: "Reader available",
    relatedResourceLabel: "Open the AI-native work course",
    description:
      "Which task do you hand to AI, and which do you keep? A tool map for small working contexts: sort the tasks, check the output, document the repeatable workflows.",
    highlights: [
      "Tool categories instead of rankings",
      "Selection criteria, risks, and control questions",
      "Example workflows for writing, research, and filing",
    ],
    adaptationNote: "",
  },
};

const BOOK_SOURCE_INPUTS_DE: Readonly<Record<string, string>> = {
  "Public primary sources cited in the book":
    "Im Buch zitierte öffentliche Primärquellen",
  "Qualitative AI-readiness frameworks": "Qualitative Rahmenwerke zur KI-Reife",
  "Editorial review of the learning-platform edition":
    "Redaktionelle Prüfung der Lernplattform-Fassung",
  "KI-Führerschein lesson content": "Lektionsinhalte des KI-Führerscheins",
  "European Commission AI literacy guidance":
    "Leitlinien der Europäischen Kommission zur KI-Kompetenz",
  "AI-Native course content": "Kursinhalte von Mit KI arbeiten",
  "Tool-selection editorial notes": "Redaktionelle Notizen zur Werkzeugauswahl",
  "Own analysis of company websites (aggregates, at least 5 hits per cell)":
    "Eigene Auswertung von Firmenwebsites (Aggregate, mindestens 5 Treffer je Zelle)",
  "Own analysis of job ads and press releases (aggregates, at least 5 hits per cell)":
    "Eigene Auswertung von Stellenanzeigen und Pressemeldungen (Aggregate, mindestens 5 Treffer je Zelle)",
  "Business register 2024 of the Federal Statistical Office (weights by state) and published surveys by KfW and Bitkom":
    "Unternehmensregister 2024 des Statistischen Bundesamts (Gewichte nach Land) und veröffentlichte Umfragen von KfW und Bitkom",
  "Regulation (EU) 2024/1689 and the pages of the European Commission":
    "Verordnung (EU) 2024/1689 und die Seiten der Europäischen Kommission",
};

export const BOOK_PAGE_COPY: Readonly<Record<Locale, BookPageCopy>> = {
  de: {
    metadata: {
      title: "Bücher über KI und Datenreife",
      description: (count) =>
        `${count} ${count === 1 ? "Lernbuch" : "Lernbücher"} zu KI-Reife und Datenfundament, kostenlos online lesbar.`,
      openGraphTitle: (count) =>
        `${count} freie${count === 1 ? " Lesefassung" : " Lesefassungen"} über KI`,
      openGraphDescription:
        "Lernbücher im offenen HTML-Reader, mit Quellen und Grenzen.",
      detailTitleSuffix: "Lernbuch",
      detailDescription: (book) =>
        `${book.subtitle}. Deutsche HTML-Lesefassung, kostenlos und ohne Konto.`,
    },
    schema: {
      home: "Start",
      books: "Bücher",
      collectionName: "Bücher über KI und Datenreife",
      collectionDescription:
        "Deutsche Lernbücher im offenen HTML-Reader, mit Quellen und Grenzen.",
      freeReadingEdition: "Kostenlose HTML-Lesefassung",
    },
    catalog: {
      heading: "Ein Buch über KI auf Firmenwebsites",
      lede: (title, minutes) =>
        `„${title}“ wertet Firmenwebsites, Stellenanzeigen und Pressemeldungen aus. Du liest es kostenlos im Browser und brauchst dafür etwa ${minutes} Minuten.`,
      missing: "Das Buch lässt sich gerade nicht laden. Versuch es später noch einmal.",
      finding: {
        claim: (factor) => `Lange Startseiten erwähnen KI ${factor}\u00a0Mal so oft wie kurze`,
        reading:
          "Die Startseiten sind nach Textlänge in fünf gleich große Gruppen geteilt. Oben steht der Anteil mit dem Wort KI, unten die mittlere Textlänge in Zeichen (Median).",
        bar: (group, length, value) =>
          `Gruppe ${group} von 5, im Median ${length} Zeichen: ${value} mit dem Wort KI`,
        source: ({ pages, unread, range, period }) =>
          `Quelle: eigene Auswertung von ${pages} Startseiten, gelesen von ${period}. Das Intervall des Faktors reicht von ${range}. ${unread} Seiten ohne lesbaren Text fehlen. Die Zahlen zeigen einen Zusammenhang und keine Ursache, denn auf einer langen Seite ist mehr Platz für jedes Wort.`,
      },
      chaptersHeading: "Das findest du in den Kapiteln heraus",
      readChapter: (chapter) => `Kapitel ${chapter} lesen`,
      openBook: "Zum Buch",
      pdfAfterLogin: (pages) => `PDF, ${pages} Seiten, nach Anmeldung`,
      reviewed: (date) => `Zuletzt geprüft am ${date}.`,
      aggregates: (minHits) =>
        `Jede Zahl beruht auf mindestens ${minHits} Treffern.`,
      companion: (course) => `Zum Kurs ${course}`,
    },
    detail: {
      adaptationLabel: "Redaktioneller Hinweis",
      companionPrefix: "Begleitender Kurs",
      backToCatalog: "Zur Buchübersicht",
    },
    error: {
      title: "Die Buchseite konnte nicht geladen werden.",
      body: "Lade die Seite erneut.",
      retry: "Erneut laden",
      home: "Zur Startseite",
    },
  },
  en: {
    metadata: {
      title: "Books on AI and data readiness",
      description: (count) =>
        `${count} English learning book${count === 1 ? "" : "s"} on AI readiness and data foundations, free to read online.`,
      openGraphTitle: (count) =>
        `${count} free English reading edition${count === 1 ? "" : "s"} on AI`,
      openGraphDescription:
        "Learning books in an open HTML reader, with sources and limits.",
      detailTitleSuffix: "Learning book",
      detailDescription: (book) =>
        `${book.subtitle}. English HTML reading edition, free and without an account.`,
    },
    schema: {
      home: "Home",
      books: "Books",
      collectionName: "Books on AI and data readiness",
      collectionDescription:
        "English learning books in an open HTML reader, with sources and limits.",
      freeReadingEdition: "Free English HTML reading edition",
    },
    catalog: {
      heading: "A book about AI on company websites",
      lede: (title, minutes) =>
        `“${title}” looks at company websites, job ads and press releases in Germany. You can read it for free in your browser in about ${minutes} minutes.`,
      missing: "The book cannot be loaded right now. Please try again later.",
      finding: {
        claim: (factor) => `Long homepages mention AI ${factor} times as often as short ones`,
        reading:
          "The homepages are sorted by the length of their text into five equal groups. The share with the word AI is above each bar, the median number of characters below it.",
        bar: (group, length, value) =>
          `Group ${group} of 5, a median of ${length} characters: ${value} with the word AI`,
        source: ({ pages, unread, range, period }) =>
          `Source: my own analysis of ${pages} homepages, read from ${period}. The interval of the factor runs from ${range}. ${unread} pages without readable text are missing. The numbers show a link and no cause, because a long page has more room for any word.`,
      },
      chaptersHeading: "What you find out in the chapters",
      readChapter: (chapter) => `Read chapter ${chapter}`,
      openBook: "Open the book",
      pdfAfterLogin: (pages) => `German PDF, ${pages} pages, after sign-in`,
      reviewed: (date) => `Last reviewed on ${date}.`,
      aggregates: (minHits) =>
        `Every number rests on at least ${minHits} hits.`,
      companion: (course) => `To the ${course} course`,
    },
    detail: {
      adaptationLabel: "Editorial note",
      companionPrefix: "Companion course",
      backToCatalog: "Back to books",
    },
    error: {
      title: "The book page could not be loaded.",
      body: "Reload the page.",
      retry: "Reload",
      home: "Back to home",
    },
  },
};

export function getBookDisplay(
  book: Book,
  locale: Locale,
): LocalizedBookDisplay {
  if (locale === "en") {
    const translated = BOOK_DISPLAY_EN[book.id];
    if (translated) return translated;
  }

  return {
    title: book.title,
    subtitle: book.subtitle,
    edition: book.edition,
    audience: book.audience,
    resourceType: book.resourceType,
    accessLabel: book.accessLabel,
    statusLabel: book.statusLabel,
    relatedResourceLabel: book.relatedResourceLabel,
    description: book.description,
    highlights: book.highlights,
    adaptationNote:
      book.id === "ki-landschaft"
        ? "Die Ausgabe zeigt nur Aggregate aus eigenen Auswertungen von Firmenwebsites, Stellenanzeigen und Pressemeldungen: jede Zahl mit mindestens 5 Treffern, ohne Firmennamen, Adressen, Preise, Scores und Ranglisten einzelner Firmen. Sie gilt für Firmen mit auffindbarer Website, die Rohdaten bleiben privat."
        : "",
  };
}

export function getBookSourceInputs(
  book: Book,
  locale: Locale,
): readonly string[] {
  if (locale === "en") return book.sourceInputs;
  return book.sourceInputs.map(
    (source) => BOOK_SOURCE_INPUTS_DE[source] ?? source,
  );
}

/** The short name of a book's companion course, for the link on /buecher. */
const COMPANION_COURSE: Readonly<Record<string, Readonly<Record<Locale, string>>>> = {
  "ki-landschaft": { de: "EU AI Act", en: "EU AI Act" },
  "ki-arbeitsalltag": { de: "KI-Führerschein", en: "Everyday AI Literacy" },
  "ki-tools-selbststaendige": { de: "Mit KI arbeiten", en: "AI-native work" },
};

export function getCompanionCourse(book: Book, locale: Locale): string {
  return (
    COMPANION_COURSE[book.id]?.[locale] ??
    getBookDisplay(book, locale).relatedResourceLabel
  );
}
