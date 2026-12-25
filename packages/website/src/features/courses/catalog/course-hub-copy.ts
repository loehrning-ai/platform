import type { Locale } from "@/lib/i18n/locale";

const NUMBER_WORDS: Readonly<Record<Locale, readonly string[]>> = {
  de: ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"],
  en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"],
};

/**
 * Spells a count from 2 to 12 as a word, so running text reads "drei
 * Workshops" instead of a template numeral. Larger counts stay digits.
 */
export function numberWord(locale: Locale, count: number): string {
  return count >= 2 && count <= 12
    ? (NUMBER_WORDS[locale][count] ?? String(count))
    : String(count);
}

export const COURSE_HUB_COPY = {
  de: {
    metadataTitle: "KI-Kurse: Grundlagen, visuelles Lernen und Workshops",
    metadataDescription:
      "Acht Kurse auf Deutsch und Englisch, alle kostenlos, dazu Workshops und Lernbücher. Jeder Kurs nennt Dauer, Stufe und Kontopflicht, die Kurse zum visuellen Lernen ihren Quellstand auf GitHub.",
    metadataImageAlt:
      "loehrning.ai Kursübersicht mit Grundlagenpfad und visuellem Lernen",
    kicker: (count: number) => `${count} Kurse · Deutsch und Englisch`,
    heading: "Kostenlose KI-Kurse für den Arbeitsalltag",
    intro:
      "Vier Grundlagenkurse helfen dir bei der Arbeit mit KI. Vier weitere behandeln Daten und KI-Betrieb mit vielen Übungen.",
    firstStep: "Unsicher, wo du stehst?",
    /** The same question on a phone under 430px, so it and the link share one line. */
    firstStepShort: "Unsicher?",
    checkLabel: (count: number) =>
      `Zum KI-Check mit ${numberWord("de", count)} Fragen`,
    workshopsHeading: "Lieber an einem Fall arbeiten?",
    workshopsBody: (count: number) =>
      `In jedem der ${numberWord("de", count)} Workshops arbeitest du mit einer erfundenen Firma, ihren Zahlen und Dateien zum Herunterladen.`,
    workshopsAction: "Workshops ansehen",
    accessHeading: "Kosten und Konto",
    /** One cost note at every width: price, the two reasons for an account, the certificate status. */
    accessBody:
      "Alle Kurse sind kostenlos, ihre Bestätigungen sind nicht akkreditiert. Ein Konto brauchst du nur für die vier Grundlagenkurse, damit dein Fortschritt bleibt, und für das Buch-PDF.",
    accessAction: "Lernkonto anlegen",
    /** In place of the action where this deployment has no sign-in. */
    accessUnavailable:
      "Die Anmeldung ist hier nicht verfügbar. Alles andere kannst du ohne Konto nutzen.",
  },
  en: {
    metadataTitle: "AI courses: foundations, visual learning, and workshops",
    metadataDescription:
      "Eight free AI courses in English and German, plus workshops and learning books. Each course lists duration, level and whether you need an account.",
    metadataImageAlt:
      "loehrning.ai course catalogue with a foundation path and visual learning",
    kicker: (count: number) => `${count} courses · English and German`,
    heading: "Free AI courses for everyday work",
    intro:
      "Four foundation courses help you work with AI. Four more cover data and AI operations with plenty of exercises.",
    firstStep: "Unsure where you stand?",
    firstStepShort: "Unsure?",
    checkLabel: (count: number) =>
      `Take the AI check, ${numberWord("en", count)} questions`,
    workshopsHeading: "Rather work through a case?",
    workshopsBody: (count: number) =>
      `Each of the ${numberWord("en", count)} workshops gives you a made-up company, its numbers and files to download.`,
    workshopsAction: "See the workshops",
    accessHeading: "Cost and account",
    accessBody:
      "All courses are free, and their certificates are not accredited. You need an account only for the four foundation courses, to keep your progress, and the book PDF.",
    accessAction: "Create a learning account",
    accessUnavailable:
      "Sign-in isn't available here. Everything else works without an account.",
  },
} as const satisfies Readonly<
  Record<Locale, Record<string, string | ((count: number) => string)>>
>;

export type CourseHubCopy = (typeof COURSE_HUB_COPY)[Locale];

/**
 * One promise per course for the /kurse hub, at most 12 words: what you can
 * do after the course, opening with the concrete action. The catalog tagline
 * stays the short card label used by other surfaces; the hub shows this line.
 */
export const COURSE_PROMISES: Readonly<
  Record<Locale, Readonly<Record<string, string>>>
> = {
  de: {
    "ki-fuehrerschein":
      "Du weißt, welche Daten ins KI-Tool dürfen, und prüfst Antworten, bevor du sie weitergibst.",
    "ki-und-gesellschaft":
      "Du entschlüsselst Jobschlagzeilen, prüfst ein virales Video und rechnest nach, was ein Detektoralarm wert ist.",
    "eu-ai-act-kurs":
      "Du bestimmst für ein KI-Tool Risikoklasse, Rolle, Pflichten und Fristen.",
    "ai-native":
      "Du misst, ob KI sich lohnt, und testest einen Ablauf mit Freigabe.",
    "data-infrastructure":
      "Du begründest Tabellenformat, Partitionierung und Streaming-Garantien im Design-Review.",
    "data-engineering-fundamentals":
      "Du zeichnest eine Pipeline von der Quelle bis zum Dashboard samt Bruchstellen.",
    "data-science":
      "Du prüfst Kennzahlen wie „92 % Accuracy“ und zu früh gestoppte A/B-Tests.",
    "ai-native-operator":
      "Du legst KI-Aufgaben und Freigaben fest und misst den Nutzen.",
  },
  en: {
    "ki-fuehrerschein":
      "You know which data may go into an AI tool, and you check answers before passing them on.",
    "ki-und-gesellschaft":
      "You decode jobs headlines, verify a viral video and work out what a detector alert is worth.",
    "eu-ai-act-kurs":
      "You determine the risk class, role, duties and deadlines for an AI tool.",
    "ai-native":
      "You measure whether AI pays off and test a workflow with sign-off.",
    "data-infrastructure":
      "You justify table format, partitioning and streaming guarantees in a design review.",
    "data-engineering-fundamentals":
      "You sketch a pipeline from source to dashboard, including where it breaks.",
    "data-science":
      "You question metrics like '92% accuracy' and A/B tests stopped early.",
    "ai-native-operator":
      "You set your team's AI tasks and sign-offs and measure the payoff.",
  },
};

export function coursePromise(
  slug: string,
  locale: Locale,
): string | undefined {
  return COURSE_PROMISES[locale][slug];
}
