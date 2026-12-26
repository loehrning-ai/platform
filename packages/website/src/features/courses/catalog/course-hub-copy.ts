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
    metadataTitle: "Kurse: Mach deine Firma AI native",
    metadataDescription:
      "Ein Kurs für die ganze Firma, eine Präsentation für die Leitung und acht Kurse zum Alleinlernen. Alle kostenlos, auf Deutsch und Englisch.",
    metadataImageAlt: "Kurse von loehrning.ai: Mach deine Firma AI native",
    kicker: (count: number) => `Dazu ${count} Kurse zum Alleinlernen · Deutsch und Englisch`,
    heading: "Ein Kurs für die ganze Firma",
    intro: "Acht Lektionen zeigen an einer Firma, wie sie AI native wird. Etwa eine Stunde, kostenlos, ohne Anmeldung.",
    action: "Zum Kurs",
    picture: "Bestellzettel laufen vom Postfach zu Claude und weiter zu Slack. Dort öffnet Mehmet die Schranke, dann gehen sie in die Warenwirtschaft.",
    deckHeading: "20 Minuten für die Leitung",
    deckIntro: "Eine Präsentation zum Vorführen, mit Sprechnotizen.",
    deckAction: "Zur Präsentation",
    deckPicture: "312 Bestellungen, geprüft: 310 richtig, 2 offen, keine falsch.",
    aloneHeading: "Für dich allein",
    aloneIntro: "Vier Kurse für die Arbeit mit KI. Kostenlos, mit Konto, damit dein Fortschritt bleibt.",
    /** In place of the account where this deployment has no sign-in. */
    aloneUnavailable: "Die Anmeldung ist hier nicht verfügbar.",
    technicalHeading: "Vier Kurse zu Daten und Technik, ohne Konto",
  },
  en: {
    metadataTitle: "Courses: make your company AI native",
    metadataDescription:
      "One course for the whole company, one presentation for the leadership team and eight courses to take alone. All free, in English and German.",
    metadataImageAlt: "Courses from loehrning.ai: make your company AI native",
    kicker: (count: number) => `Plus ${count} courses to take alone · English and German`,
    heading: "One course for the whole company",
    intro: "Eight lessons show, with one company, how it becomes AI native. About an hour, free, no sign-in.",
    action: "Go to the course",
    picture: "Order slips move from the inbox to Claude and on to Slack. There Mehmet opens the barrier, and they go into the stock system.",
    deckHeading: "20 minutes for the leadership team",
    deckIntro: "A presentation to show, with speaker notes.",
    deckAction: "Go to the presentation",
    deckPicture: "312 orders, checked: 310 right, 2 left open, none wrong.",
    aloneHeading: "On your own",
    aloneIntro: "Four courses for working with AI. Free, with an account, so your progress stays.",
    aloneUnavailable: "Sign-in isn’t available here.",
    technicalHeading: "Four courses on data and technology, no account",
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
