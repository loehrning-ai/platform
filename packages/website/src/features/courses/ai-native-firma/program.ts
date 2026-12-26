import type { SiteBand } from "@/components/site/page-head";
import type { Locale } from "@/lib/i18n/locale";

/**
 * The course "Firma AI native machen": five steps with eight lessons. This list
 * is the only place for order, names and lengths. The lessons themselves are
 * in ./lessons.
 */

export type Text = Readonly<Record<Locale, string>>;

export const COURSE_PATH = "/kurse/ai-native-firma";

export type StepId = "aufschreiben" | "ordnen" | "uebergeben" | "pruefen" | "betreiben";

export interface CourseStep {
  readonly id: StepId;
  readonly band: SiteBand;
  readonly title: Text;
  /** What is done when the step is done. */
  readonly result: Text;
}

export const STEPS: readonly CourseStep[] = [
  {
    id: "aufschreiben",
    band: "apricot",
    title: { de: "Aufschreiben", en: "Write it down" },
    result: {
      de: "Ihr kennt einen Ablauf in Zahlen.",
      en: "You know one workflow in numbers.",
    },
  },
  {
    id: "ordnen",
    band: "sky",
    title: { de: "Ordnen", en: "Put in order" },
    result: {
      de: "Wissen steht in Notion, Zahlen liegen in BigQuery.",
      en: "Knowledge is in Notion, figures are in BigQuery.",
    },
  },
  {
    id: "uebergeben",
    band: "pink",
    title: { de: "Übergeben", en: "Hand over" },
    result: {
      de: "Claude bereitet vor, ein Mensch gibt frei.",
      en: "Claude prepares, a person approves.",
    },
  },
  {
    id: "pruefen",
    band: "acid",
    title: { de: "Prüfen", en: "Check" },
    result: {
      de: "Ihr wisst, was Claude falsch macht und ob es sich lohnt.",
      en: "You know what Claude gets wrong and whether it pays.",
    },
  },
  {
    id: "betreiben",
    band: "blue",
    title: { de: "Betreiben", en: "Run it" },
    result: {
      de: "Der Ablauf gehört jemandem und hat einen Aus-Schalter.",
      en: "The workflow has an owner and an off switch.",
    },
  },
];

export interface LessonEntry {
  readonly slug: string;
  readonly step: StepId;
  readonly minutes: number;
  readonly title: Text;
  /** One sentence for lists. */
  readonly summary: Text;
}

export const LESSONS: readonly LessonEntry[] = [
  {
    slug: "eine-woche-bestellungen",
    step: "aufschreiben",
    minutes: 8,
    title: { de: "312 Bestellungen, eine Woche", en: "312 orders, one week" },
    summary: { de: "Wo die Zeit wirklich bleibt.", en: "Where the time really goes." },
  },
  {
    slug: "wissen-in-notion",
    step: "ordnen",
    minutes: 8,
    title: { de: "Was Claude wissen muss", en: "What Claude needs to know" },
    summary: { de: "Eine Seite Wissen schlägt das große Modell.", en: "One page of knowledge beats the big model." },
  },
  {
    slug: "zahlen-in-bigquery",
    step: "ordnen",
    minutes: 8,
    title: { de: "Alle Zahlen an einem Ort", en: "All figures in one place" },
    summary: { de: "BigQuery, ein eigener Bericht und Fragen in normalem Deutsch.", en: "BigQuery, a report of your own and questions in plain English." },
  },
  {
    slug: "freigabe-in-slack",
    step: "uebergeben",
    minutes: 8,
    title: { de: "Claude bereitet vor, Mehmet gibt frei", en: "Claude prepares, Mehmet approves" },
    summary: { de: "Eine Freigabe in Slack, bei der noch jemand hinschaut.", en: "An approval in Slack where somebody still looks." },
  },
  {
    slug: "eigenes-crm",
    step: "uebergeben",
    minutes: 7,
    title: { de: "Ein CRM, das zu euch passt", en: "A CRM that fits your firm" },
    summary: { de: "Wann es sich lohnt, selbst zu bauen.", en: "When it pays to build your own." },
  },
  {
    slug: "google-ads-und-meta",
    step: "uebergeben",
    minutes: 7,
    title: { de: "Werbung nach dem, was übrig bleibt", en: "Ads by what is left over" },
    summary: { de: "Google Ads und Meta, gemessen an der eigenen Marge.", en: "Google Ads and Meta, measured by your own margin." },
  },
  {
    slug: "testfaelle",
    step: "pruefen",
    minutes: 8,
    title: { de: "Der Test, bevor es losgeht", en: "The test before you start" },
    summary: { de: "Wie viele Fehler findet deiner? Und lohnt es sich?", en: "How many errors does yours find? And does it pay?" },
  },
  {
    slug: "betrieb",
    step: "betreiben",
    minutes: 6,
    title: { de: "Wer sich kümmert", en: "Who takes care" },
    summary: { de: "Rechte, Kosten, Aus-Schalter. Dein Plan auf einer Seite.", en: "Rights, costs, off switch. Your plan on one page." },
  },
];

export const lessonPath = (slug: string) => `${COURSE_PATH}/${slug}`;
export const stepOf = (id: StepId) => STEPS.find((step) => step.id === id)!;

const minutes = LESSONS.reduce((sum, lesson) => sum + lesson.minutes, 0);

/** For lists on other pages. */
export const COURSE = {
  href: COURSE_PATH,
  minutes,
  title: { de: "Mach deine Firma AI native", en: "Make your company AI native" } satisfies Text,
  summary: {
    de: "Eine Firma, 312 Bestellungen, acht Lektionen. Am Ende steht dein eigener Plan.",
    en: "One company, 312 orders, eight lessons. At the end you have a plan of your own.",
  } satisfies Text,
  /** For search results. */
  description: {
    de: "Kostenloser Kurs in acht Lektionen: So wird eine Firma mit Claude, Slack, Notion, BigQuery, eigenem CRM, Google Ads und Meta Schritt für Schritt AI native.",
    en: "Free course in eight lessons: how a company becomes AI native step by step with Claude, Slack, Notion, BigQuery, its own CRM, Google Ads and Meta.",
  } satisfies Text,
} as const;

/** The same story for a leadership team, as slides. */
export const DECK = {
  href: "/praesentationen/ai-native-firma",
  title: { de: "Was es heißt, AI\u00a0native zu werden", en: "What it means to become AI\u00a0native" } satisfies Text,
  summary: { de: "Eine Präsentation, 20 Minuten, mit Sprechnotizen.", en: "One presentation, 20 minutes, with speaker notes." } satisfies Text,
  description: {
    de: "Kostenlose Präsentation für die Leitung: 19 Folien mit Sprechnotizen, vom ersten Ablauf bis zu Kosten und Entscheidung. Zum Vorführen und Ausdrucken.",
    en: "Free presentation for a leadership team: 19 slides with speaker notes, from the first workflow to costs and a decision. To show and to print.",
  } satisfies Text,
} as const;
