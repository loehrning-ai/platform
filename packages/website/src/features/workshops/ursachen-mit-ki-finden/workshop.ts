import type { Locale } from "@/lib/i18n/locale";
import type { Workshop, WorkshopMaterial } from "../catalog/workshops";
import { ROOT_CAUSE_KIT } from "./kit";
import { DECK_KEYS } from "../catalog/deck-keys-copy";

const base = "/workshops/ursachen-mit-ki-finden";

/** One deck in two editions, built from one copy source by workshops/ursachen-mit-ki-finden/deck-src/build.mjs. */
const DECK_FILE: Readonly<Record<Locale, string>> = { de: "slides.html", en: "en/slides.html" };

/** The kit edition in the page's language; both hold the same files and the same data bytes, the prose per language. */
const KIT_FILE: Readonly<Record<Locale, string>> = { de: "sivec-rca-kit-de.zip", en: "sivec-rca-kit.zip" };

/**
 * Workshop 07, "Root cause analysis with AI". The kit's source files and
 * the checks that tie every figure to them are in workshops/ursachen-mit-ki-finden (build-kit.mjs, verify-kit.mjs,
 * oracle/); the demo at /demos/ursachen-mit-ki-finden runs the same tables. Sivec Outdoor and every
 * row are invented; the one real case (slide 3) is a dated public report with its source. The agenda
 * follows the deck's 25 main slides in four parts (the case 10, then and now 19, the search 28, the morning briefing 18)
 * and 21 blocks (the detail page does not show it; tests and machine surfaces read it): 75 minutes of content on the
 * main path plus the live block of questions (15) make the 90 minute slot. The presenter narrates and the audience
 * follows, so every block is "listen". Self-study stays at "about 90" minutes: the same 75 minutes of content at one's
 * own pace, with the notes below each scene and the five short prompts sent by hand (a deck workshop's self-study time is not summed from the agenda). workshops-root-cause.test.ts holds the
 * registry equal to the built kits; workshops-root-cause-deck.test.ts holds the agenda equal to the deck's labels and
 * minutes, so a slide edit fails there until this array is edited too. Registered in
 * WORKSHOPS_BY_LOCALE with the Gezeit (tide) poster palette.
 */

/** Sizes of the two kit zips, rounded to 0.1 MB (1024 x 1024 bytes): measured by the test against the built zips. */
const KIT_SIZE_LABEL: Readonly<Record<Locale, string>> = { de: "1,8 MB", en: "1.8 MB" };

type MaterialFrame = Omit<WorkshopMaterial, "label" | "description" | "sizeLabel">;

/** Both locales list the same materials in the same order; deck and kit are the editions in the page's language. */
function materialFrames(locale: Locale): readonly MaterialFrame[] {
  return [
    { href: `${base}/${DECK_FILE[locale]}`, kind: "html", language: locale, role: "deck", phase: "during", minutes: 75, primary: true },
    { href: `${base}/${KIT_FILE[locale]}`, kind: "zip", language: locale, role: "kit", phase: "after" },
  ];
}

/** Label, description and, where the first sentence runs long on a phone, its short phone wording. */
type MaterialCopy = readonly [label: string, description: string, short?: string];

function materials(locale: Locale, copy: readonly MaterialCopy[]): readonly WorkshopMaterial[] {
  const frames = materialFrames(locale);
  if (copy.length !== frames.length) throw new Error("Workshop 07: material copy does not match the material list");
  return frames.map((frame, index) => {
    const [label, description, short] = copy[index];
    const text = short === undefined ? { label, description } : { label, description, short };
    return frame.kind === "zip" ? { ...frame, ...text, sizeLabel: KIT_SIZE_LABEL[locale] } : { ...frame, ...text };
  });
}

export const ROOT_CAUSE_WORKSHOP: Readonly<Record<Locale, Workshop>> = {
  de: {
    slug: "ursachen-mit-ki-finden",
    number: "07",
    topic: "Ursachenanalyse",
    title: "Ursachen mit KI finden",
    eyebrow: "Workshop 07 · Ursachenanalyse",
    summary:
      "Weniger Bestellungen, fünf Verdächtige. Mit einer Datenbank und kurzen Fragen an Claude prüfst du die Ursache und holst ein Morgenbriefing.",
    lede:
      "Die Bestellungen aus Deutschland brechen ein, und das Team verdächtigt das Shop-Update. Du gibst Claude einmal die Geschäftsregeln und verbindest die Datenbank mit Lesezugriff. Dann fragst du, was passiert ist, prüfst den Verdacht und siehst, was ein Morgenbriefing gemeldet hätte.",
    description:
      "Warum fehlen bei Sivec Bestellungen? Richte Claude mit Geschäftsregeln und Lesezugriff ein, prüfe den Verdacht und hol ein Morgenbriefing. Mit Übungskit.",
    format: "Live-Workshop mit Deck",
    duration: "~90 Minuten",
    accessNote:
      "Alles läuft mit erfundenen Daten, echte Kundendaten brauchst du nicht. Zum Nachmachen brauchst du Claude Desktop, Node.js 22.5 oder neuer und einmal Python; das geplante Briefing gibt es ab Pro.",
    outcome: "Eine belegte Ursache und ein Morgenbriefing aus deiner Datenbank",
    stageExplainer: {
      heading: "Was ist das Kit?",
      body:
        "Zwölf erfundene Tabellen für die Datenbank, vier Besprechungstranskripte und die Projektanweisungen für Claude. Nach der Einrichtung reicht „Was hat sich da geändert?“ Beim Morgenbriefing kommt zuerst der Datenstand.",
      facts: ["12 Tabellen", "4 Transkripte", "ca. 90 Min. allein"],
    },
    audience: [
      "Studierende und Berufstätige, vor allem in Nordmazedonien, die in oder für Firmen mit Kundschaft in Deutschland und der EU arbeiten und wissen wollen, warum eine Zahl gefallen ist und wie sie das am nächsten Morgen sehen.",
    ],
    notForYou: "Du willst echte Kundendaten in Claude laden, oder ein Werkzeug, das Ursachen ohne Prüfung meldet.",
    question: "Was hat die deutschen Bestellungen sinken lassen, und woran hättest du es nach zwei Tagen gemerkt?",
    outcomes: [
      "Unterscheide, was Modelle zur Anomalie-Erkennung melden, von dem, was du als Ursache belegen kannst.",
      "Verbinde Claude mit einer Datenbank, die es nur lesen darf, und erklär ihm einmal dein Geschäft.",
      "Lass Claude vor der Abfrage eine Vorhersage notieren. Prüfe den Verdacht mit Zahlen und nutze die Besprechungstranskripte für die Entscheidung dahinter.",
      "Frag im Projekt nach dem Morgenbriefing. Claude liest den aktuellen Datenstand und prüft bei Alarm bekannte Ursachen aus known-causes.md.",
    ],
    agenda: [
      { label: "Überblick und ein echter Fall", minutes: 5, activity: "listen" },
      { label: "Sivec und die Frage", minutes: 5, activity: "listen" },
      { label: "Jedes System für sich", minutes: 3, activity: "listen" },
      { label: "Früher: ein Datenteam", minutes: 4, activity: "listen" },
      { label: "Heute: Claude mit allen Quellen", minutes: 4, activity: "listen" },
      { label: "Alle Quellen in eine Datenbank", minutes: 3, activity: "listen" },
      { label: "Die Methoden im Skill", minutes: 3, activity: "listen" },
      { label: "Briefing und Suche", minutes: 2, activity: "listen" },
      { label: "Projekt und Datenbank", minutes: 3, activity: "listen" },
      { label: "Schritt 1: Problem beschreiben", minutes: 4, activity: "listen" },
      { label: "Schritt 2: Änderungen prüfen", minutes: 3, activity: "listen" },
      { label: "Schritt 3: Verdächtige sammeln", minutes: 4, activity: "listen" },
      { label: "Schritt 4: Verdächtige testen", minutes: 5, activity: "listen" },
      { label: "Schritt 5: Vorhersage für Österreich", minutes: 4, activity: "listen" },
      { label: "Die Besprechungstranskripte", minutes: 3, activity: "listen" },
      { label: "Grenzen", minutes: 2, activity: "listen" },
      { label: "Was das Briefing gemeldet hätte", minutes: 4, activity: "listen" },
      { label: "Datenstand zuerst", minutes: 3, activity: "listen" },
      { label: "Jeden Morgen nach Zeitplan", minutes: 3, activity: "listen" },
      { label: "Bekannte Ursachen für den nächsten Alarm", minutes: 3, activity: "listen" },
      { label: "Dein Briefing ab Montag", minutes: 5, activity: "listen" },
      { label: "Fragen", minutes: 15, mode: "live", activity: "listen" },
    ],
    agendaSource: "deck",
    minutesLive: 90,
    minutesSelfStudy: 90,
    needs: [
      "Ein Claude-Konto; das geplante Briefing gibt es in den bezahlten Plänen, ab Pro (Stand 2.12.2026)",
      "Claude Desktop und Node.js 22.5 oder neuer, damit Claude die Datenbank nur lesend erreicht (Windows nicht getestet)",
      "Python 3.9 oder neuer, ohne Zusatzpakete, nur um die Datenbank einmal zu bauen (3.9 bringt macOS mit; seit 31.10.2025 ohne Updates, eine neuere ist besser)",
    ],
    notNeeded: ["Programmierkenntnisse", "Data-Science-Wissen", "Echte Firmendaten", "Ein Data Warehouse"],
    notCovered: [
      "Statistische Tests und A/B-Versuche",
      "Störungsanalyse für Software im Betrieb",
      "Auswahl und Betrieb eines Data Warehouse",
      "Rechts- und Logistikberatung",
    ],
    provenance: {
      author: "Tim Löhr",
      reviewedAt: "2026-12-02",
      data: "synthetic",
      note: "Stand 2. Dezember 2026: Anbieter-, Hilfe- und Rechtsseiten mit Datum und Quelle. Sivec Outdoor und alle Daten sind erfunden; der echte Fall (Cloudflare, 18.11.2025) hat seine Quelle. Keine Rechts- und keine Logistikberatung.",
    },
    steps: [
      {
        n: "01",
        title: "Problem beschreiben",
        description:
          "Du beschreibst mit Claude genau, was fällt, wo, seit wann und wie stark. Dann vergleichst du Deutschland, das betroffen ist, mit den Niederlanden, die es nicht sind. Österreich bleibt verdeckt bis Schritt 5.",
        tool: "Claude Desktop",
      },
      {
        n: "02",
        title: "Änderungen prüfen",
        description:
          "Claude listet jede Änderung aus der Änderungsliste mit ihrem Datum. Eine Ursache muss vor dem ersten Tag des Einbruchs liegen.",
        tool: "Claude Desktop",
      },
      {
        n: "03",
        title: "Verdächtige sammeln",
        description:
          "Claude ordnet fünf Verdächtige in ein Ishikawa-Diagramm (Fischgräte) und nennt zu jedem vorher die Zahl, die ihn ausschließen würde. Es läuft noch keine Abfrage.",
        tool: "Claude Desktop",
      },
      {
        n: "04",
        title: "Verdächtige testen",
        description:
          "Claude schreibt die Abfragen, und du liest zu jedem Verdächtigen Urteil, Abfrage und Zahl. Ein Pareto zeigt, wo die meisten Bestellungen fehlen. Dann verknüpfst du zwei Quellen über Datum, Land und Paketgewicht.",
        tool: "Claude Desktop",
      },
      {
        n: "05",
        title: "Vorhersage für Österreich",
        description:
          "Claude sagt vorher, ab welchem Tag Österreich fallen müsste, und erst dann deckst du die Daten auf. Danach liest Claude die Besprechungstranskripte, und du siehst ein Morgenbriefing, das zuerst den Datenstand prüft.",
        tool: "Claude Desktop",
      },
    ],
    caseStudy: {
      companyName: "Sivec Outdoor d.o.o.",
      isFictional: true,
      location: "Skopje, Nordmazedonien",
      sector: "Onlineshop für Wander- und Outdoor-Ausrüstung mit 41 Beschäftigten",
      period: "November 2026",
      narrative:
        "Sivec Outdoor ist ein erfundener Onlineshop für Wander- und Outdoor-Ausrüstung. Er liefert aus seinem Lager in Skopje vor allem nach Deutschland, Österreich und in die Niederlande. Seit dem 2. November sinken die Bestellungen aus Deutschland, und jeder im Büro hat einen anderen Verdacht. Die Inhaberin gibt dir zwölf Tabellen aus acht Quellen und vier Besprechungstranskripte.",
      metrics: [
        { label: "Quellen", value: "8" },
        { label: "Tabellen", value: "12" },
        { label: "Verdächtige", value: "5" },
        { label: "Schritte", value: "5" },
      ],
      decisionQuestion: "Was hat die deutschen Bestellungen sinken lassen, und woran hättest du es nach zwei Tagen gemerkt?",
      limitationsHeading: "Was dieser Fall nicht zeigt",
      dataLimitations: [
        "Die Firma und jede Zeile sind erfunden.",
        "Im Kit steht die Ursache in den Daten. Echte Fälle brauchen oft Daten, die niemand erfasst hat.",
        "Ein Transkript zeigt, was jemand entschieden hat. Ob diese Entscheidung den Einbruch ausgelöst hat, zeigen erst die Tabellen.",
      ],
    },
    materials: materials("de", [
      ["Deck · 25 Folien", `Für den Beamer. ${DECK_KEYS.de}`],
      ["Kit zur Ursachenanalyse · .zip", "Zwölf erfundene Tabellen, vier Transkripte, Projektanweisungen, kurze Prompts, bekannte Ursachen, Beispiel-Briefings, eine Anleitung für deine Daten und die Lösung. Nur Text, die Geschäftsdateien auf Englisch."],
    ]),
    kit: ROOT_CAUSE_KIT.de,
  },
  en: {
    slug: "ursachen-mit-ki-finden",
    number: "07",
    topic: "Root cause analysis",
    title: "Root cause analysis with AI",
    eyebrow: "Workshop 07 · Root cause analysis",
    summary:
      "Fewer orders, five suspects. Connect a database, ask Claude short questions to test the cause, and get a morning briefing.",
    lede:
      "Orders from Germany are down, and the team blames the shop update. Give Claude the business rules once and connect it to the read-only database. Then ask what happened, test the suspect and see what a morning briefing would have caught.",
    description:
      "Find out why Sivec lost orders. Give a Claude Project your business rules and read-only database access, then ask short questions and get a morning briefing. Includes a practice kit.",
    format: "Live workshop with deck",
    duration: "~90 minutes",
    accessNote:
      "Everything runs on invented data, no real customer data needed. To replay it you need Claude Desktop, Node.js 22.5 or newer and Python once; the scheduled briefing needs Pro.",
    outcome: "A proven cause and a morning briefing from your database",
    stageExplainer: {
      heading: "What is the kit?",
      body:
        "Twelve invented tables for the database, four meeting transcripts and project instructions for Claude. Once they're in place, you can ask things like ‘What changed around then?’ The morning briefing checks the data status first.",
      facts: ["12 tables", "4 transcripts", "about 90 min alone"],
    },
    audience: [
      "Students and professionals, mostly in North Macedonia, who work in or for firms with customers in Germany and the EU and want to know why a number fell and how to see it the next morning.",
    ],
    notForYou: "You want to load real customer data into Claude, or a tool that reports causes without a check.",
    question: "What made German orders fall, and how would you have seen it after two days?",
    outcomes: [
      "Distinguish what anomaly detection models report from what the evidence lets you call a cause.",
      "Connect Claude to a database it may only read, and explain your business to it once.",
      "Have Claude state a prediction before it queries. Test the suspect with numbers and use meeting transcripts to trace the decision behind it.",
      "Ask for the morning briefing in the project. Claude checks the data status and reads known causes from known-causes.md when there is an alert.",
    ],
    agenda: [
      { label: "Overview and a real case", minutes: 5, activity: "listen" },
      { label: "Sivec and the question", minutes: 5, activity: "listen" },
      { label: "Each system on its own", minutes: 3, activity: "listen" },
      { label: "Then: a data team", minutes: 4, activity: "listen" },
      { label: "Now: Claude with all sources", minutes: 4, activity: "listen" },
      { label: "Every source into one database", minutes: 3, activity: "listen" },
      { label: "The methods in the skill", minutes: 3, activity: "listen" },
      { label: "Briefing and search", minutes: 2, activity: "listen" },
      { label: "Project and database", minutes: 3, activity: "listen" },
      { label: "Step 1: Describe the problem", minutes: 4, activity: "listen" },
      { label: "Step 2: Check the changes", minutes: 3, activity: "listen" },
      { label: "Step 3: List the suspects", minutes: 4, activity: "listen" },
      { label: "Step 4: Test the suspects", minutes: 5, activity: "listen" },
      { label: "Step 5: A prediction for Austria", minutes: 4, activity: "listen" },
      { label: "The meeting transcripts", minutes: 3, activity: "listen" },
      { label: "Limits", minutes: 2, activity: "listen" },
      { label: "What the briefing would have reported", minutes: 4, activity: "listen" },
      { label: "Data status first", minutes: 3, activity: "listen" },
      { label: "Every morning on a schedule", minutes: 3, activity: "listen" },
      { label: "Known causes for the next alert", minutes: 3, activity: "listen" },
      { label: "Your briefing from Monday", minutes: 5, activity: "listen" },
      { label: "Questions", minutes: 15, mode: "live", activity: "listen" },
    ],
    agendaSource: "deck",
    minutesLive: 90,
    minutesSelfStudy: 90,
    needs: [
      "A Claude account; the scheduled briefing comes with paid plans, from Pro (as of 2 Dec 2026)",
      "Claude Desktop and Node.js 22.5 or newer, so Claude can reach the database read only (Windows not tested)",
      "Python 3.9 or newer, no extra packages, only to build the database once (3.9 is the version macOS ships; it reached end-of-life on 31 Oct 2025, so a newer one is better)",
    ],
    notNeeded: ["Programming skills", "Data science skills", "Real company data", "A data warehouse"],
    notCovered: [
      "Statistical tests and A/B experiments",
      "Incident analysis for running software",
      "Choosing and running a data warehouse",
      "Legal and logistics advice",
    ],
    provenance: {
      author: "Tim Löhr",
      reviewedAt: "2026-12-02",
      data: "synthetic",
      note: "As of 2 December 2026: vendor, help and legal pages with date and source. Sivec Outdoor and all data are invented; the real case (Cloudflare, 18 November 2025) has its source. Not legal and not logistics advice.",
    },
    steps: [
      {
        n: "01",
        title: "Describe the problem",
        description:
          "With Claude you describe exactly what dropped, where, since when and by how much. Then you compare Germany, which is affected, with the Netherlands, which is not. Austria stays covered until step 5.",
        tool: "Claude Desktop",
      },
      {
        n: "02",
        title: "Check the changes",
        description:
          "Claude lists every change in the change log with its date. A cause has to come before the first day of the drop.",
        tool: "Claude Desktop",
      },
      {
        n: "03",
        title: "List the suspects",
        description:
          "Claude sorts five suspects onto an Ishikawa (fishbone) diagram and first names, for each one, the number that would rule it out. No query runs yet.",
        tool: "Claude Desktop",
      },
      {
        n: "04",
        title: "Test the suspects",
        description:
          "Claude writes the queries, and for each suspect you read the verdict, the query and the number. A Pareto shows where most orders are missing. Then you link two sources by date, country and parcel weight.",
        tool: "Claude Desktop",
      },
      {
        n: "05",
        title: "A prediction for Austria",
        description:
          "Claude states the day Austria should start to drop, and only then do you uncover its data. Then Claude reads the meeting transcripts, and you see a morning briefing that checks the data status first.",
        tool: "Claude Desktop",
      },
    ],
    caseStudy: {
      companyName: "Sivec Outdoor d.o.o.",
      isFictional: true,
      location: "Skopje, North Macedonia",
      sector: "online shop for hiking and outdoor gear with 41 staff",
      period: "November 2026",
      narrative:
        "Sivec Outdoor is an invented online shop for hiking and outdoor gear. It ships from its warehouse in Skopje, mostly to Germany, Austria and the Netherlands. Since 2 November orders from Germany have been falling, and everyone in the office suspects something else. The owner gives you twelve tables from eight sources and four meeting transcripts.",
      metrics: [
        { label: "Sources", value: "8" },
        { label: "Tables", value: "12" },
        { label: "Suspects", value: "5" },
        { label: "Steps", value: "5" },
      ],
      decisionQuestion: "What made German orders fall, and how would you have seen it after two days?",
      limitationsHeading: "What this case does not show",
      dataLimitations: [
        "The firm and every row are invented.",
        "In the kit the cause sits in the data. Real cases often need data that nobody recorded.",
        "A transcript shows what someone decided. Only the tables show whether that decision caused the drop.",
      ],
    },
    materials: materials("en", [
      ["Deck · 25 slides", `For the projector. ${DECK_KEYS.en}`],
      ["Root cause analysis kit · .zip", "Twelve invented tables, four transcripts, project instructions, short prompts, known causes, example briefings, a guide for your own data and the answer key. Text only."],
    ]),
    kit: ROOT_CAUSE_KIT.en,
  },
};
