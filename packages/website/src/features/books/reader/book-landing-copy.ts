import type { Locale } from "@/lib/i18n/locale";

/** Labels of the page about a book, the same for every book. */
export const LANDING_COPY: Record<
  Locale,
  {
    readonly stageAria: string;
    readonly free: (minutes: number) => string;
    readonly readChapter: (n: number) => string;
    readonly pdf: (pages: number) => string;
    readonly explorer: string;
    readonly unitLine: string;
    readonly posterLabel: (squares: number, share: string) => string;
    readonly chaptersHeading: string;
    readonly basisHeading: string;
    readonly reviewed: (date: string) => string;
    readonly limitsHeading: string;
    readonly toCourse: (course: string) => string;
    readonly backToCatalog: string;
  }
> = {
  de: {
    stageAria: "Das Buch auf einen Blick",
    free: (minutes) => `Kostenlos, etwa ${minutes}\u00a0Minuten Lesezeit`,
    readChapter: (n) => `Kapitel ${n} lesen`,
    pdf: (pages) => `PDF laden, ${pages} Seiten`,
    explorer: "Mit deiner Firma vergleichen",
    unitLine: "Jedes der 1.000 Quadrate steht für 0,1\u00a0% der Firmen.",
    posterLabel: (squares, share) => `1.000 Quadrate stehen für alle Firmen der Auswertung. ${squares} sind hervorgehoben: ${share}.`,
    chaptersHeading: "Das Wichtigste aus jedem Kapitel",
    basisHeading: "Woher die Zahlen kommen",
    reviewed: (date) => `Zuletzt geprüft am ${date}.`,
    limitsHeading: "Was die Zahlen nicht zeigen",
    toCourse: (course) => `Zum Kurs ${course}`,
    backToCatalog: "Zur Buchübersicht",
  },
  en: {
    stageAria: "The book at a glance",
    free: (minutes) => `Free, about ${minutes}\u00a0minutes to read`,
    readChapter: (n) => `Read chapter ${n}`,
    pdf: (pages) => `Download the German PDF, ${pages} pages`,
    explorer: "Compare your company",
    unitLine: "Each of the 1,000 squares stands for 0.1% of the firms.",
    posterLabel: (squares, share) => `1,000 squares stand for every firm in the analysis. ${squares} are highlighted: ${share}.`,
    chaptersHeading: "The main result of each chapter",
    basisHeading: "Where the numbers come from",
    reviewed: (date) => `Last reviewed on ${date}.`,
    limitsHeading: "What the numbers do not show",
    toCourse: (course) => `To the ${course} course`,
    backToCatalog: "Back to books",
  },
};

/**
 * The words of one book's page. Every number is a token of the figure JSON
 * (`{{figure.key}}`, resolved by the page), so it reads as it does in the
 * chapters. `**…**` is the part of a finding that stands out in bold.
 */
export interface BookPageText {
  /** Where the numbers hold, under the subtitle. */
  readonly scope: string;
  /** Goes on from the headline share: "3,8 % der Firmen …". */
  readonly headlineTail: string;
  /** How sure the headline share is, right under it. */
  readonly source: string;
  /** Per chapter: its main result in sentences that need no other line. */
  readonly findings: Readonly<Record<string, string>>;
  readonly basis: string;
  readonly privacy: string;
  readonly limits: string;
  readonly method: string;
  readonly course: string;
}

const BOOK_PAGE_TEXT: Readonly<Record<string, Readonly<Record<Locale, BookPageText>>>> = {
  "ki-landschaft": {
    de: {
      scope: "Die Zahlen gelten für Firmen, deren Website ich finden konnte, und nicht für ganz Deutschland.",
      headlineTail: "der Firmen mit auffindbarer Website schreiben KI auf ihre Startseite",
      source:
        "Je nach Auswahl der Seiten liegt der Wert zwischen {{h05-waterfall.weighted_share.lo}} und {{h05-waterfall.weighted_share.hi}}. Unsicher ist die Zuordnung: Bei {{h05-waterfall.audit_pairs}} geprüften Firmen gehörte die gefundene Website nur in {{h05-waterfall.audit_own}} der Fälle zur Firma.",
      findings: {
        "01_zweimal_gemessen":
          "Ich habe {{h05-dots.pairs}} Websites auf zwei verschiedenen Wegen gelesen. Von den Startseiten, auf denen beim ersten Mal KI stand, fehlte das Wort beim zweiten Mal auf **{{h05-dots.rescan_lost}}**.",
        "02_textmenge":
          "Auf den längsten Startseiten kommt das Wort KI **{{h01-bars.ratio}}-mal so oft** vor wie auf den kürzesten. Das kann einfach daran liegen, dass dort mehr Text Platz hat.",
        "03_schaufenster":
          "Von {{h04-forest.sov_pages}} Firmen, die auf der Startseite Souveränität oder Datenhoheit erwähnen, schreiben **{{h04-forest.sov_ki_pages}} auch KI**. Bei der DSGVO ist kein solcher Zusammenhang zu erkennen.",
        "04_stellen_namen":
          "Von 100 Stellenanzeigen mit KI oder Data Scientist im Titel sind **{{h02-blocks.tech_low}} bis {{h02-blocks.tech_high}} technische Stellen**. Wie viele genau, hängt davon ab, ob man dieselbe Stelle an mehreren Orten einmal oder mehrfach zählt.",
        "05_land":
          "Ich habe die Firmen jedes Kreises zufällig in zwei Hälften geteilt. Die zehn Spitzenkreise der ersten Hälfte schreiben dort {{h06-slope.top_a:1}}-mal so oft KI wie der Durchschnitt, in der zweiten sind sie mit dem **{{h06-slope.top_b}}-Fachen** nur noch Durchschnitt. Eine Rangliste der Kreise wäre also zum großen Teil Zufall.",
        "06_stimmen":
          "Firmen aus dem Lobbyregister des Bundes schreiben **{{h12-null.ki_ratio}}-mal so oft** KI auf ihre Startseite wie vergleichbare Firmen. Polizei und Feuerwehr erwähnen KI in höchstens {{h11-field.ai_hits}} von {{h11-field.releases}} Pressemeldungen.",
        "07_schluessel":
          "Ein Zertifikat sorgt dafür, dass eine Website verschlüsselt lädt. Von {{h09-field.cert_n}} Zertifikaten kommen {{h09-field.cert_us_hq}} von Ausstellern mit Sitz in den USA und nur **{{h09-field.cert_eu_strict}}** von europäisch geführten.",
        "08_dein_zug":
          "Du wählst Branche, Bundesland, Größe und Textmenge und siehst eine Schätzung, wie viele von 100 ähnlichen Firmen KI auf die Startseite schreiben. Außerdem steht hier, was Artikel 4 der KI-Verordnung verlangt.",
        "09_quellen":
          "Hier findest du zu jedem Ergebnis die Größe der Stichprobe, den Zeitraum und das, was sich damit nicht sagen lässt.",
      },
      basis:
        "Ich habe von Februar bis August 2026 {{h05-waterfall.base_sites}} Startseiten von Firmen ausgewertet, dazu {{h02-blocks.raw_ads}} Stellenanzeigen mit KI oder Data Scientist im Titel und {{h11-field.releases}} Pressemeldungen von Polizei und Feuerwehr. Bei den {{h05-waterfall.weighted_share}} zählt jedes Bundesland so viel, wie es Firmen hat.",
      privacy:
        "Jede Zahl beruht auf mindestens 5 Treffern. Namen einzelner Firmen stehen nicht im Buch, und die Rohdaten bleiben privat.",
      limits:
        "Betriebe ohne Website fehlen. Ob eine Firma KI wirklich einsetzt, lässt sich an ihrer Startseite nicht ablesen. Kommen zwei Dinge oft zusammen vor, erklärt das noch nicht, warum.",
      method:
        "Ob eine Website zur Firma gehört und ob das Wort KI richtig erkannt wurde, hat ein KI-Assistent an Stichproben beurteilt. Eine Person hat das nicht gegengeprüft.",
      course: "Kapitel 8 geht kurz auf die KI-Verordnung ein. Der Kurs erklärt sie ausführlich.",
    },
    en: {
      scope: "The numbers apply to firms whose website I was able to find, and not to Germany as a whole.",
      headlineTail: "of the firms with a findable website write AI on their homepage",
      source:
        "Depending on which pages are picked, the value lies between {{h05-waterfall.weighted_share.lo}} and {{h05-waterfall.weighted_share.hi}}. The matching is uncertain: in a check of {{h05-waterfall.audit_pairs}} firms, the website I had found belonged to the firm in only {{h05-waterfall.audit_own}} of the cases.",
      findings: {
        "01_zweimal_gemessen":
          "I read {{h05-dots.pairs}} websites in two different ways. Of the homepages that said AI the first time, **{{h05-dots.rescan_lost}}** no longer had the word the second time.",
        "02_textmenge":
          "The word AI appears **{{h01-bars.ratio}} times as often** on the longest homepages as on the shortest. That may simply be because they have room for more text.",
        "03_schaufenster":
          "Of {{h04-forest.sov_pages}} firms that mention sovereignty or control over their data on the homepage, **{{h04-forest.sov_ki_pages}} also write AI**. No such link can be seen for the GDPR.",
        "04_stellen_namen":
          "Of 100 job ads with AI or Data Scientist in the title, **{{h02-blocks.tech_low}} to {{h02-blocks.tech_high}} are technical jobs**. The exact number depends on whether you count the same job in several places once or several times.",
        "05_land":
          "I split the firms of every district into two halves at random. In the first half, the ten leading districts write AI {{h06-slope.top_a:1}} times as often as the average, in the second they are merely average at **{{h06-slope.top_b}} times**. A ranking of districts would therefore be largely chance.",
        "06_stimmen":
          "Firms in the federal lobby register write AI on their homepage **{{h12-null.ki_ratio}} times as often** as comparable firms. Police and fire services mention AI in at most {{h11-field.ai_hits}} of {{h11-field.releases}} press releases.",
        "07_schluessel":
          "A certificate makes sure that a website loads over an encrypted connection. Of {{h09-field.cert_n}} certificates, {{h09-field.cert_us_hq}} come from issuers based in the USA and only **{{h09-field.cert_eu_strict}}** from European-run ones.",
        "08_dein_zug":
          "You choose industry, federal state, size and amount of text, and see an estimate of how many of 100 similar firms write AI on their homepage. The chapter also says what Article 4 of the AI Act requires.",
        "09_quellen":
          "For every result you find the size of the sample, the period, and what it cannot tell you.",
      },
      basis:
        "From February to August 2026 I analysed {{h05-waterfall.base_sites}} homepages of firms, plus {{h02-blocks.raw_ads}} job ads with AI or Data Scientist in the title and {{h11-field.releases}} press releases from police and fire services. For the {{h05-waterfall.weighted_share}}, each federal state counts for as much as it has firms.",
      privacy:
        "Every number rests on at least 5 hits. The book names no individual firms, and the raw data stays private.",
      limits:
        "Businesses without a website are missing. A homepage does not tell you whether a firm really uses AI. When two things often appear together, that does not yet explain why.",
      method:
        "An AI assistant judged samples to see whether a website belongs to the firm and whether the word AI was recognised correctly. No person checked its judgement.",
      course: "Chapter 8 briefly covers the AI Act. The course explains it in detail.",
    },
  },
};

/** The page text of a book with its number tokens unresolved, or undefined for a book without a page of its own. */
export function bookPageText(bookId: string, locale: Locale): BookPageText | undefined {
  return BOOK_PAGE_TEXT[bookId]?.[locale];
}
