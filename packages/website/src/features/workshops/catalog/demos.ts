/**
 * Demos catalog: one hands-on demo per workshop, the single source of truth
 * for /demos, /demos/<slug>, the share card, the sitemap and the machine
 * surfaces.
 *
 * A demo's slug is exactly its workshop's slug. The demo page renders the
 * band (name, question), the promise and the synthetic-data line from this
 * registry and mounts the demo component from
 * src/features/workshops/<slug>/demo/index.tsx; each demo has its own route folder
 * src/app/demos/<slug>/ that imports only that component. Pure logic, data
 * and the two-language copy pack of a demo live in src/features/workshops/<slug>/case/;
 * its hub miniature is src/features/workshops/<slug>/demo/tile.tsx (the folder
 * contract is checked by src/features/workshops/demos/components/demo-contract.test.ts).
 *
 * German copy sits on the entry itself; `en` carries the English overlay.
 * Read localized entries through `getDemosForLocale` / `getDemoForLocale`.
 */

import type { CourseSlug } from "@/features/courses/core/types";
import type { Locale } from "@/lib/i18n/locale";
import type { MotifId, PlakatKey } from "@/lib/plakat/palettes";
import type { WorkshopNumber } from "@/features/workshops/catalog/workshops";

export const DEMO_SLUGS = [
  "ki-prognosen-einschaetzen",
  "geschaeftsberichte-mit-ki-lesen",
  "datenbereitschaft-fuer-ki",
  "esg-berichte-mit-ki",
  "audit-vorbereitung-mit-ki",
  "angebote-mit-ki-vergleichen",
  "ursachen-mit-ki-finden",
] as const;

export type DemoSlug = (typeof DEMO_SLUGS)[number];

export type DemoEvidenceMode = "synthetic" | "rule_based" | "live_api" | "recorded_trace";
export type DemoExternalActionMode = "none" | "simulated" | "review_gated" | "real_disabled";

/** The words a demo shows in one locale. */
export interface DemoCopy {
  /** The demo's name. */
  readonly title: string;
  /** The promise, one or two sentences: the meta description and the share card. */
  readonly oneLiner: string;
  /** The one question the demo answers, printed at the top. */
  readonly question: string;
  /** The one honest line about the data, shown once under the band. */
  readonly syntheticDataLabel: string;
  /**
   * The hub's title for the demo, and its link: what you do in it, verb first,
   * at most 56 characters ("Prüf, ob dein Jahreswert zwölf Monate hat.").
   */
  readonly job: string;
  /** The hub tile: one sentence on what happens in the demo, and what the visitor leaves with. */
  readonly tile: {
    readonly hook: string;
    readonly take: string;
    /** Replaces the hub's label before the take line; "" drops the label. */
    readonly takeLabel?: string;
  };
}

export interface Demo extends DemoCopy {
  /** Stable id for machine surfaces; equals the slug. */
  readonly id: DemoSlug;
  readonly slug: DemoSlug;
  /** The workshop this demo belongs to; always equal to `slug`. */
  readonly workshopSlug: DemoSlug;
  readonly workshopNumber: WorkshopNumber;
  /** The workshop's poster palette and motif (workshopPlakat(slug)). */
  readonly plakat: PlakatKey;
  readonly motif: MotifId;
  /** About how long one run takes, in minutes. */
  readonly minutes: number;
  /** Every demo runs on invented data. */
  readonly illustrative: true;
  readonly evidenceMode: DemoEvidenceMode;
  readonly externalActionMode: DemoExternalActionMode;
  /** The course the workshop practises for (the learning graph's mapping). */
  readonly courseSlug: CourseSlug;
  /** ISO date the registry copy was last reviewed. */
  readonly lastReviewed: string;
  readonly en: DemoCopy;
}

/** A demo with its copy resolved for one locale. */
export type LocalizedDemo = Omit<Demo, "en"> & { readonly locale: Locale };

export const demos: readonly Demo[] = [
  {
    id: "ki-prognosen-einschaetzen",
    slug: "ki-prognosen-einschaetzen",
    workshopSlug: "ki-prognosen-einschaetzen",
    workshopNumber: "01",
    plakat: "lemons",
    motif: "fan",
    minutes: 10,
    illustrative: true,
    evidenceMode: "rule_based",
    externalActionMode: "none",
    courseSlug: "data-science",
    lastReviewed: "2026-10-25",
    title: "Die Fehlerliste",
    oneLiner:
      "Du prüfst die Prognose deines Tools an ihren eigenen alten Fehlern und legst fest, wann sie ohne Freigabe in die Planung darf.",
    question:
      "Darf die Prognose deines Tools ohne Freigabe in die Planung, und welche Menge planst du?",
    syntheticDataLabel:
      "Firma und Zahlen sind erfunden. Die Demo rechnet in deinem Browser und sendet nichts. Die Antworten von Claude am Ende der Demo sind aufgezeichnete Läufe.",
    job: "Prüf die Prognose deines Tools an ihren alten Fehlern.",
    tile: {
      hook: "Du vergleichst die Prognose eines Tools mit der einfachsten Regel, „wie letzte Woche“, und entscheidest, wann sie ohne Freigabe in die Planung darf.",
      take: "Eine Prüfregel und ein Skill für deinen Claude",
    },
    en: {
      title: "The Error List",
      oneLiner:
        "You check your tool's forecast against its own past errors and decide when it may go into planning without sign-off.",
      question:
        "May your tool's forecast go into planning without sign-off, and what quantity do you plan?",
      syntheticDataLabel:
        "The company and its numbers are invented. The demo runs in your browser and sends nothing. The Claude answers at the end of the demo are recorded runs.",
      job: "Check your tool's forecast against its past errors.",
      tile: {
        hook: "You compare a tool's forecast with the simplest rule, \"same as last week\", and decide when it may go into planning without sign-off.",
        take: "A release rule and a skill for your Claude",
      },
    },
  },
  {
    id: "geschaeftsberichte-mit-ki-lesen",
    slug: "geschaeftsberichte-mit-ki-lesen",
    workshopSlug: "geschaeftsberichte-mit-ki-lesen",
    workshopNumber: "02",
    plakat: "idea",
    motif: "pie",
    minutes: 4,
    illustrative: true,
    evidenceMode: "rule_based",
    externalActionMode: "none",
    courseSlug: "ai-native",
    lastReviewed: "2026-10-25",
    title: "Eine Datei, drei Antworten",
    oneLiner:
      "Eine Datei aus dem Workshop-Kit, eine Frage, drei richtig gerechnete Antworten. Danach legst du eine eigene Kennzahl fest und nimmst einen Skill für Claude mit. Alles im Browser.",
    question: "Ist die Qualität von CRAFT im September besser geworden?",
    syntheticDataLabel:
      "NORTHWIND ist erfunden, die Zahlen stammen aus dem Workshop-Kit und werden in deinem Browser gerechnet. Keine KI, nichts wird gesendet.",
    job: "Leg fest, was deine Kennzahl zählt.",
    tile: {
      hook: "Aus derselben Datei kommt heraus, dass die Qualität gestiegen, gleich geblieben und gesunken ist, je nachdem, was man zählt.",
      take: "Kennzahlen-Steckbrief als Skill",
    },
    en: {
      title: "One file, three answers",
      oneLiner:
        "One file from the workshop kit, one question, three correctly computed answers. Then you pin down one of your own metrics and take a Claude skill home. All in your browser.",
      question: "Did CRAFT's quality get better in September?",
      syntheticDataLabel:
        "NORTHWIND is invented, the figures come from the workshop kit and are worked out in your browser. No AI, nothing is sent.",
      job: "Pin down what your metric counts.",
      tile: {
        hook: "The same file shows that quality went up, stayed the same and went down, depending on what you count.",
        take: "metric cards as a skill",
      },
    },
  },
  {
    id: "datenbereitschaft-fuer-ki",
    slug: "datenbereitschaft-fuer-ki",
    workshopSlug: "datenbereitschaft-fuer-ki",
    workshopNumber: "03",
    plakat: "bloom",
    motif: "dome",
    minutes: 4,
    illustrative: true,
    evidenceMode: "rule_based",
    externalActionMode: "none",
    courseSlug: "data-engineering-fundamentals",
    lastReviewed: "2026-10-25",
    title: "Die Fragekarte",
    oneLiner:
      "Eine richtige Datei, eine falsche Tabelle: Fünf Kästchen fangen den Fehler, bevor die Zahl weitergeht. Am Ende füllst du deine eigene Karte.",
    question: "Zeig Ending MRR je Monat für das letzte abgeschlossene Quartal. Stichtag: 1. Juli 2026.",
    syntheticDataLabel:
      "FOLDLINE ist erfunden, die Zahlen stammen aus dem Workshop-Kit und werden in deinem Browser gerechnet. Claudes Antwort ist aus einem Probelauf beim Bau des Kurses aufgezeichnet. Keine KI läuft hier, nichts wird gesendet.",
    job: "Prüf eine KI-Zahl, bevor du sie weitergibst.",
    tile: {
      hook: "Claude liest die richtige Datei und rechnet trotzdem die falsche Zahl aus. Du füllst eine Karte mit fünf Kästchen aus, die den Fehler findet.",
      take: "Fünf Kästchen und die Dateien für deinen Claude.",
      takeLabel: "",
    },
    en: {
      title: "The question card",
      oneLiner:
        "One correct file, one wrong table: five boxes catch the mistake before the number goes out. At the end you fill in your own card.",
      question: "Show ending MRR by month for the last complete quarter. Clock: 1 July 2026.",
      syntheticDataLabel:
        "FOLDLINE is invented, the numbers come from the workshop kit and are worked out in your browser. Claude's answer was recorded in a rehearsal while building the course. No AI runs here, nothing is sent.",
      job: "Check an AI number before you pass it on.",
      tile: {
        hook: "Claude reads the right file and still works out the wrong number. You fill in a card with five boxes that catches the mistake.",
        take: "Five boxes and three files for your Claude.",
        takeLabel: "",
      },
    },
  },
  {
    id: "esg-berichte-mit-ki",
    slug: "esg-berichte-mit-ki",
    workshopSlug: "esg-berichte-mit-ki",
    workshopNumber: "04",
    plakat: "autumn",
    motif: "leaves",
    minutes: 10,
    illustrative: true,
    evidenceMode: "rule_based",
    externalActionMode: "none",
    courseSlug: "ai-native",
    lastReviewed: "2026-10-25",
    title: "Nachweisprobe",
    oneLiner:
      "Ein Ordner, drei Anfragen, eine nachgereichte Rechnung. Du verbindest jede Antwort mit der Zeile, die sie belegt, und prüfst am Ende deine eigene Datei.",
    question: "Welche Antworten belegen unsere Dateien, und welches Dokument fehlt?",
    syntheticDataLabel:
      "Erfundenes Weingut, Dateien aus dem Workshop-Kit. Auf dieser Seite läuft keine KI. Die Claude-Antworten sind Aufzeichnungen.",
    job: "Finde den Beleg zu jeder ESG-Antwort.",
    tile: {
      hook: "Du suchst in den Dateien eines Weinguts die Zeile, die eine Antwort belegt, und merkst, dass ein Zertifikat abgelaufen ist.",
      take: "Nachweisprobe, Claude-Skill und Nachweisregister für deinen Ordner",
    },
    en: {
      title: "Evidence test",
      oneLiner:
        "One folder, three requests, one late invoice. You link each answer to the line that backs it, and at the end you check your own file.",
      question: "Which answers do our files back, and which document is missing?",
      syntheticDataLabel:
        "Invented winery, files from the workshop kit. No AI runs on this page. The Claude answers are recordings.",
      job: "Find the evidence for every ESG answer.",
      tile: {
        hook: "You look through a winery's files for the line that backs an answer, and notice that a certificate has expired.",
        take: "evidence check, Claude skill and evidence register for your folder",
      },
    },
  },
  {
    id: "audit-vorbereitung-mit-ki",
    slug: "audit-vorbereitung-mit-ki",
    workshopSlug: "audit-vorbereitung-mit-ki",
    workshopNumber: "05",
    plakat: "sage",
    motif: "ledger",
    minutes: 8,
    illustrative: true,
    evidenceMode: "rule_based",
    externalActionMode: "none",
    courseSlug: "ai-native",
    lastReviewed: "2026-11-07",
    title: "Ordner und Register",
    oneLiner:
      "Dreizehn Fragen des Arbeitsinspektors, ein Ordner mit den Papieren einer erfundenen Firma. Rate den Status der Fragen, lass die Prüfungen laufen, baue ein Register der Papiere und sieh, was abläuft. Alles läuft in diesem Tab.",
    question: "Welche der dreizehn Fragen der Liste beantwortet der Ordner der erfundenen Firma am 27. November, und was tust du zuerst?",
    syntheticDataLabel:
      "Erfundener Fall aus Workshop 05: Gradba-Pro, Bitola, 24 Beschäftigte und alle Personen sind erfunden. Auf dieser Seite läuft keine KI. Was du eingibst, bleibt in deinem Browser.",
    job: "Prüf, ob die Papiere für den Inspektor reichen.",
    tile: {
      hook: "Der Ordner sieht voll aus, aber seine Papiere belegen nur zwei von dreizehn Fragen des Arbeitsinspektors.",
      take: "eine Tabelle mit dreizehn Fragen und ein Skill, der ohne Zitat nichts zählt",
    },
    en: {
      title: "Folder and register",
      oneLiner:
        "Thirteen questions from the labour inspector, one folder with the papers of an invented firm. Guess the status of the questions, run the checks, build a register of the papers and see what expires. Everything runs in this tab.",
      question: "Which of the thirteen questions on the list does the folder of the invented firm answer on 27 November, and what do you do first?",
      syntheticDataLabel:
        "Invented case from Workshop 05: Gradba-Pro, Bitola, 24 staff and every person are invented. No AI runs on this page. What you enter stays in your browser.",
      job: "Check whether the papers satisfy the inspector.",
      tile: {
        hook: "The folder looks full, but its papers prove only two of the labour inspector's thirteen questions.",
        take: "a table of thirteen questions and a skill that counts nothing without a quote",
      },
    },
  },
  {
    id: "angebote-mit-ki-vergleichen",
    slug: "angebote-mit-ki-vergleichen",
    workshopSlug: "angebote-mit-ki-vergleichen",
    workshopNumber: "06",
    plakat: "kraft",
    motif: "converge",
    minutes: 8,
    illustrative: true,
    evidenceMode: "rule_based",
    externalActionMode: "none",
    courseSlug: "ai-native",
    lastReviewed: "2026-10-27",
    title: "Die Vergleichsbasis",
    oneLiner:
      "Drei Angebote, eine Basis: gleiche Menge, je Stück, bis ins Werk, mit Einmalkosten und Skonto. Schätz zuerst, dann siehst du, welche Zeile entscheidet.",
    question: "Welches Angebot ist günstiger?",
    syntheticDataLabel:
      "Firma, Lieferanten und Zahlen sind erfunden, und jede Zahl steht im Kit. Auf dieser Seite läuft keine KI; die Claude-Antwort ist eine Aufzeichnung.",
    job: "Rechne drei Angebote auf dieselbe Basis um.",
    tile: {
      hook: "Der niedrigste Stückpreis gehört zum teuersten Angebot, sobald Fracht, Lager und Einmalkosten dazukommen.",
      take: "eine Vergleichsbasis und ein Skill, der keine fehlende Zeile als 0 zählt",
    },
    en: {
      title: "The comparison basis",
      oneLiner:
        "Three offers, one basis: same quantity, per unit, delivered, with one-off costs and discount. Guess first, then see which line decides.",
      question: "Which offer costs less?",
      syntheticDataLabel:
        "The company, the suppliers and the numbers are invented, and every number is in the kit. No AI runs on this page; the Claude answer is a recording.",
      job: "Put three offers on the same basis.",
      tile: {
        hook: "The lowest unit price belongs to the most expensive offer once freight, storage and one-off costs are added.",
        take: "a comparison basis and a skill that never counts a missing line as 0",
      },
    },
  },
  {
    id: "ursachen-mit-ki-finden",
    slug: "ursachen-mit-ki-finden",
    workshopSlug: "ursachen-mit-ki-finden",
    workshopNumber: "07",
    plakat: "tide",
    motif: "roots",
    minutes: 9,
    illustrative: true,
    evidenceMode: "rule_based",
    externalActionMode: "none",
    courseSlug: "ai-native",
    lastReviewed: "2026-12-02",
    title: "Schichten und Bohrung",
    oneLiner:
      "Ein erfundener Onlineshop verliert Bestellungen aus Deutschland. Du wählst zuerst deinen Verdacht, testest fünf Verdächtige in den Schichten seiner Daten, verknüpfst zwei Quellen und sagst voraus, wann Österreich fällt.",
    question: "In welcher Quelle liegt die Ursache?",
    syntheticDataLabel:
      "Erfundener Fall aus Workshop 07: Sivec Outdoor, Skopje, 41 Beschäftigte und jede Zeile sind erfunden. Auf dieser Seite läuft keine KI; die Claude-Antwort ist eine Aufzeichnung.",
    job: "Finde heraus, warum ein Shop Bestellungen verliert.",
    tile: {
      hook: "Ein Onlineshop verliert Bestellungen aus Deutschland. Du testest fünf Verdächtige an seinen Daten, bis die Ursache feststeht.",
      take: "eine Vorhersage, die hält, und ein Morgenbriefing",
    },
    en: {
      title: "Layers and boreholes",
      oneLiner:
        "An invented online shop is losing orders from Germany. You pick your suspect first, test five suspects in the layers of its data, link two sources and predict when Austria will drop.",
      question: "Which source holds the cause?",
      syntheticDataLabel:
        "Invented case from Workshop 07: Sivec Outdoor, Skopje, 41 staff and every row are invented. No AI runs on this page; the Claude answer is a recording.",
      job: "Find out why a shop is losing orders.",
      tile: {
        hook: "An online shop is losing orders from Germany. You test five suspects against its data until you know the cause.",
        take: "a prediction that holds and a morning briefing",
      },
    },
  },
];

export function isDemoSlug(slug: string): slug is DemoSlug {
  return (DEMO_SLUGS as readonly string[]).includes(slug);
}

export function getDemoBySlug(slug: string): Demo | undefined {
  return demos.find((demo) => demo.slug === slug);
}

function localize(demo: Demo, locale: Locale): LocalizedDemo {
  const { en, ...base } = demo;
  return locale === "en" ? { ...base, ...en, locale } : { ...base, locale };
}

/** All demos in workshop order, with copy in the given locale. */
export function getDemosForLocale(locale: Locale): readonly LocalizedDemo[] {
  return demos.map((demo) => localize(demo, locale));
}

export function getDemoForLocale(
  slug: string,
  locale: Locale,
): LocalizedDemo | undefined {
  const demo = getDemoBySlug(slug);
  return demo ? localize(demo, locale) : undefined;
}

/** The demo of a workshop, or undefined for a workshop without one. */
export function demoForWorkshop(workshopSlug: string): Demo | undefined {
  return demos.find((demo) => demo.workshopSlug === workshopSlug);
}

/**
 * The line a surface prints under the title: the question, or the one-liner
 * where the question is the title itself (Workshop 05), so a band or a row
 * never says the same sentence twice.
 */
export function demoLede(demo: Pick<DemoCopy, "title" | "question" | "oneLiner">): string {
  return demo.question === demo.title ? demo.oneLiner : demo.question;
}

/**
 * Demos bound to a course, in workshop order. Empty for courses no workshop
 * practises for; callers render nothing then.
 */
export function demosForCourse(courseSlug: CourseSlug): readonly Demo[] {
  return demos.filter((demo) => demo.courseSlug === courseSlug);
}
