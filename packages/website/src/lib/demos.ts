/**
 * Demos catalog: one hands-on demo per workshop, the single source of truth
 * for /demos, /demos/<slug>, the share card, the sitemap and the machine
 * surfaces.
 *
 * A demo's slug is exactly its workshop's slug. The demo page renders the
 * band (name, question), the promise and the synthetic-data line from this
 * registry and mounts the demo component from
 * src/components/demos/<slug>/index.tsx; each demo has its own route folder
 * src/app/demos/<slug>/ that imports only that component. Pure logic, data
 * and the two-language copy pack of a demo live in src/lib/demo-cases/<slug>/;
 * its hub miniature is src/components/demos/<slug>/tile.tsx (the folder
 * contract is checked by src/components/demos/demo-contract.test.ts).
 *
 * German copy sits on the entry itself; `en` carries the English overlay.
 * Read localized entries through `getDemosForLocale` / `getDemoForLocale`.
 */

import type { CourseSlug } from "@/lib/course/types";
import type { Locale } from "@/lib/i18n/locale";
import type { MotifId, PlakatKey } from "@/lib/plakat/palettes";
import type { WorkshopNumber } from "@/lib/workshops";

export const DEMO_SLUGS = [
  "ki-prognosen-einschaetzen",
  "geschaeftsberichte-mit-ki-lesen",
  "datenbereitschaft-fuer-ki",
  "esg-berichte-mit-ki",
  "audit-vorbereitung-mit-ki",
  "angebote-mit-ki-vergleichen",
  "ursachen-mit-ki-finden",
  "apps-mit-claude-ausliefern",
  "betrieb-kosten-stilllegung",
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
   * The hub's job line, the biggest text on the tile: verb first, about the
   * visitor, at most 56 characters ("Prüf, ob dein Jahreswert zwölf Monate hat.").
   */
  readonly job: string;
  /** The hub tile: the surprise in one sentence, and what the visitor leaves with. */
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
  /** About how long one run takes, in minutes (the detail page, not the hub). */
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
      hook: "Linsensuppe 2025: Die Prognose macht 21 % kleinere Fehler als „wie letzte Woche“. Die Prüfregel hält sie trotzdem 15 Wochen an.",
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
        hook: "Lentil soup 2025: the forecast's errors are 21% smaller than with \"same as last week\". The release rule still stops it for 15 weeks.",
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
      hook: "Dieselbe CSV sagt besser, gleich und schlechter. Je nachdem, was man zählt.",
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
        hook: "The same CSV says better, same and worse. It depends on what you count.",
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
    job: "Füll fünf Kästchen, bevor eine KI-Zahl weitergeht.",
    tile: {
      hook: "Die Datei stimmt, Claudes Tabelle nicht: 75.890 statt 334.675.",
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
      job: "Fill five boxes before an AI number goes out.",
      tile: {
        hook: "The file is right, Claude's table is not: 75,890, not 334,675.",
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
    job: "Leg jede ESG-Antwort neben ihre Datei.",
    tile: {
      hook: "12 von 40 ha, abgelaufen am 31.08.2026. Das Zertifikat liegt bei.",
      take: "Nachweisprobe, Claude-Skill und Nachweisregister für deinen Ordner",
    },
    en: {
      title: "Evidence test",
      oneLiner:
        "One folder, three requests, one late invoice. You link each answer to the line that backs it, and at the end you check your own file.",
      question: "Which answers do our files back, and which document is missing?",
      syntheticDataLabel:
        "Invented winery, files from the workshop kit. No AI runs on this page. The Claude answers are recordings.",
      job: "Put every ESG answer next to its file.",
      tile: {
        hook: "12 of 40 ha, expired 31.08.2026. The certificate is attached.",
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
    job: "Prüf, welche Papiere vor dem Inspektor halten.",
    tile: {
      hook: "Der Ordner sieht voll aus. Von dreizehn Fragen des Inspektors belegen die Papiere nur zwei.",
      take: "eine Tabelle mit dreizehn Fragen und ein Skill, der ohne Zitat nichts zählt",
    },
    en: {
      title: "Folder and register",
      oneLiner:
        "Thirteen questions from the labour inspector, one folder with the papers of an invented firm. Guess the status of the questions, run the checks, build a register of the papers and see what expires. Everything runs in this tab.",
      question: "Which of the thirteen questions on the list does the folder of the invented firm answer on 27 November, and what do you do first?",
      syntheticDataLabel:
        "Invented case from Workshop 05: Gradba-Pro, Bitola, 24 staff and every person are invented. No AI runs on this page. What you enter stays in your browser.",
      job: "Check which papers hold up before the inspector.",
      tile: {
        hook: "The folder looks full. Of the inspector's thirteen questions, the papers prove only two.",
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
    job: "Bring drei Angebote auf eine Basis.",
    tile: {
      hook: "Der billigste Stückpreis ist das teuerste Angebot.",
      take: "eine Vergleichsbasis und ein Skill, der keine fehlende Zeile als 0 zählt",
    },
    en: {
      title: "The comparison basis",
      oneLiner:
        "Three offers, one basis: same quantity, per unit, delivered, with one-off costs and discount. Guess first, then see which line decides.",
      question: "Which offer costs less?",
      syntheticDataLabel:
        "The company, the suppliers and the numbers are invented, and every number is in the kit. No AI runs on this page; the Claude answer is a recording.",
      job: "Bring three offers onto one basis.",
      tile: {
        hook: "The lowest unit price is the most expensive offer.",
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
    job: "Finde die Quelle, in der die Ursache liegt.",
    tile: {
      hook: "Die Ursache steht nicht in der Änderungsliste.",
      take: "eine Vorhersage, die hält, und ein Morgenbriefing",
    },
    en: {
      title: "Layers and boreholes",
      oneLiner:
        "An invented online shop is losing orders from Germany. You pick your suspect first, test five suspects in the layers of its data, link two sources and predict when Austria will drop.",
      question: "Which source holds the cause?",
      syntheticDataLabel:
        "Invented case from Workshop 07: Sivec Outdoor, Skopje, 41 staff and every row are invented. No AI runs on this page; the Claude answer is a recording.",
      job: "Find the source that holds the cause.",
      tile: {
        hook: "The cause is not in the change log.",
        take: "a prediction that holds and a morning briefing",
      },
    },
  },
  {
    id: "apps-mit-claude-ausliefern",
    slug: "apps-mit-claude-ausliefern",
    workshopSlug: "apps-mit-claude-ausliefern",
    workshopNumber: "08",
    plakat: "beacon",
    motif: "gate",
    minutes: 10,
    illustrative: true,
    evidenceMode: "rule_based",
    externalActionMode: "none",
    courseSlug: "ai-native",
    lastReviewed: "2026-12-06",
    title: "Das stille Grün",
    oneLiner:
      "Ein erfundenes Team liefert eine Änderung aus, und alle Prüfungen bleiben grün. Du wählst den Weg, legst die Freigabe fest, bindest die Anmeldung an einen Workflow und findest die Stunde, ab der das Grün nichts mehr zeigt.",
    question: "Ab welcher Stunde zeigt das Grün nur die Anmeldeseite, und was hätte vorher gewarnt?",
    syntheticDataLabel:
      "Erfundener Fall aus Workshop 08: Birkenhof Software UG und jede Zeile sind erfunden. Auf dieser Seite läuft keine KI.",
    job: "Finde die Stunde, ab der Grün nichts mehr zeigt.",
    tile: {
      hook: "Alle Prüfungen sind grün, und die App ist seit Stunden still.",
      take: "ein Blatt für deine Dienste und ein Skill, der vier Fragen vor jeder Auslieferung stellt",
    },
    en: {
      title: "The silent green",
      oneLiner:
        "An invented team ships a change, and every check stays green. You pick the route, set the approval, bind the login to one workflow and find the hour from which green shows nothing.",
      question: "From which hour does the green show only the sign-in page, and what would have warned you before?",
      syntheticDataLabel:
        "Invented case from Workshop 08: Birkenhof Software UG and every row are invented. No AI runs on this page.",
      job: "Find the hour from which green shows nothing.",
      tile: {
        hook: "Every check is green, and the app has been silent for hours.",
        take: "a sheet for your services and a skill that asks four questions before every release",
      },
    },
  },
  {
    id: "betrieb-kosten-stilllegung",
    slug: "betrieb-kosten-stilllegung",
    workshopSlug: "betrieb-kosten-stilllegung",
    workshopNumber: "09",
    plakat: "ash",
    motif: "taper",
    minutes: 10,
    illustrative: true,
    evidenceMode: "rule_based",
    externalActionMode: "none",
    courseSlug: "ai-native",
    lastReviewed: "2026-12-06",
    title: "Was übrig bleibt",
    oneLiner:
      "Eine erfundene Firma zahlt für eine App, die kaum jemand nutzt, fast so viel wie für die meistgenutzte. Du rechnest pro Person, pausierst, ordnest Aktionen nach Schadensradius und legst die Reihenfolge fest, in der die App vom Netz geht.",
    question: "Was kostet messeplaner pro aktiver Person, und was muss vom Netz, bevor es geht?",
    syntheticDataLabel:
      "Erfundener Fall aus Workshop 09: Birkenhof Software UG und jede Zeile sind erfunden. Auf dieser Seite läuft keine KI.",
    job: "Leg eine App still, ohne dass etwas übrig bleibt.",
    tile: {
      hook: "Eine App, die kaum jemand nutzt, kostet fast so viel wie die meistgenutzte.",
      take: "ein Blatt für deine Apps und ein Skill, der vor jeder Stilllegung die Reihenfolge prüft",
    },
    en: {
      title: "What is left behind",
      oneLiner:
        "An invented firm pays almost as much for an app hardly anyone uses as for its busiest one. You count per person, pause, sort actions by damage radius and set the order in which the app goes offline.",
      question: "What does messeplaner cost per active person, and what has to go offline before it goes?",
      syntheticDataLabel:
        "Invented case from Workshop 09: Birkenhof Software UG and every row are invented. No AI runs on this page.",
      job: "Shut an app down with nothing left behind.",
      tile: {
        hook: "An app hardly anyone uses costs almost as much as the busiest one.",
        take: "a sheet for your apps and a skill that checks the order before every decommissioning",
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
