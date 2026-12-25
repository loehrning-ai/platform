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
}

/** The numbers of the finding on /buecher, as printed. */
interface FindingFacts {
  readonly pages: string;
  readonly unread: string;
  readonly low: string;
  readonly high: string;
  readonly period: string;
}

interface BookPageCopy {
  readonly metadata: {
    readonly title: string;
    readonly description: (title: string, minutes: number) => string;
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
    readonly readChapter: (chapter: number) => string;
    readonly openBook: string;
    readonly pdfAfterLogin: (pages: number) => string;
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
      title: "Buch über KI auf Firmenwebsites",
      description: (title, minutes) =>
        `„${title}“ zeigt, was Firmen in Deutschland auf ihren Websites und in Stellenanzeigen über KI schreiben. Kostenlos im Browser zu lesen, in etwa ${minutes} Minuten.`,
      detailTitleSuffix: "Buch",
      detailDescription: (book) =>
        `${book.subtitle}. Kostenlos und ohne Konto im Browser zu lesen. Die Zahlen gelten für Firmen mit auffindbarer Website.`,
    },
    schema: {
      home: "Start",
      books: "Bücher",
      collectionName: "Bücher auf loehrning.ai",
      collectionDescription:
        "Bücher über KI, kostenlos im Browser zu lesen, mit Quellen und Grenzen.",
      freeReadingEdition: "Kostenlose HTML-Lesefassung",
    },
    catalog: {
      heading: "Ein Buch über KI auf Firmenwebsites",
      lede: (title, minutes) =>
        `„${title}“ zeigt, was Firmen in Deutschland auf ihren Websites und in Stellenanzeigen über KI schreiben. Du liest es kostenlos im Browser, in etwa ${minutes}\u00a0Minuten.`,
      missing: "Das Buch lässt sich gerade nicht laden. Versuch es später noch einmal.",
      finding: {
        claim: (factor) => `Lange Startseiten erwähnen KI ${factor}-mal so oft wie kurze`,
        reading:
          "Ich habe die Startseiten nach Textlänge in fünf gleich große Gruppen geteilt. Über jedem Balken steht, wie viele das Wort KI schreiben, darunter die mittlere Zahl der Zeichen (Median).",
        bar: (group, length, value) =>
          `Gruppe ${group} von 5, im Median ${length} Zeichen: ${value} mit dem Wort KI`,
        source: ({ pages, unread, low, high, period }) =>
          `Quelle: eigene Auswertung von ${pages} Startseiten, gelesen von ${period}. ${unread} Seiten ohne lesbaren Text sind nicht dabei. Je nach Auswahl der Seiten liegt der Faktor zwischen ${low} und ${high}. Auf einer langen Seite ist mehr Platz für jedes Wort, und woran der Abstand liegt, zeigen die Zahlen nicht.`,
      },
      readChapter: (chapter) => `Kapitel ${chapter} lesen`,
      openBook: "Zum Buch",
      pdfAfterLogin: (pages) => `PDF, ${pages} Seiten, nach Anmeldung`,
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
      title: "A book about AI on company websites",
      description: (title, minutes) =>
        `“${title}” shows what companies in Germany write about AI on their websites and in job ads. Free to read in your browser in about ${minutes} minutes.`,
      detailTitleSuffix: "Book",
      detailDescription: (book) =>
        `${book.subtitle}. Free to read in English in your browser, without an account. The numbers apply to firms with a findable website.`,
    },
    schema: {
      home: "Home",
      books: "Books",
      collectionName: "Books on loehrning.ai",
      collectionDescription:
        "Books about AI, free to read in your browser, with sources and limits.",
      freeReadingEdition: "Free English HTML reading edition",
    },
    catalog: {
      heading: "A book about AI on company websites",
      lede: (title, minutes) =>
        `“${title}” shows what companies in Germany write about AI on their websites and in job ads. You can read it for free in your browser in about ${minutes}\u00a0minutes.`,
      missing: "The book cannot be loaded right now. Please try again later.",
      finding: {
        claim: (factor) => `Long homepages mention AI ${factor} times as often as short ones`,
        reading:
          "I sorted the homepages by the length of their text into five equal groups. Above each bar you see how many of them write the word AI, below it the median number of characters.",
        bar: (group, length, value) =>
          `Group ${group} of 5, a median of ${length} characters: ${value} with the word AI`,
        source: ({ pages, unread, low, high, period }) =>
          `Source: my own analysis of ${pages} homepages, read from ${period}. ${unread} pages without readable text are not included. Depending on which pages are picked, the factor lies between ${low} and ${high}. A long page has more room for any word, and the numbers do not show what causes the gap.`,
      },
      readChapter: (chapter) => `Read chapter ${chapter}`,
      openBook: "Open the book",
      pdfAfterLogin: (pages) => `German PDF, ${pages} pages, after sign-in`,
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
