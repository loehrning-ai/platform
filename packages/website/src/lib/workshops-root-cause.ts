import type { Locale } from "./i18n/locale";
import type { Workshop, WorkshopMaterial } from "./workshops";
import { ROOT_CAUSE_KIT } from "./workshops-root-cause-kit";
import { DECK_KEYS } from "./deck-keys-copy";

const base = "/workshops/ursachen-mit-ki-finden";

/** One deck in two editions, built from one copy source by scripts/workshop07/deck-src/build.mjs. */
const DECK_FILE: Readonly<Record<Locale, string>> = { de: "slides.html", en: "en/slides.html" };

/** The kit edition in the page's language; both hold the same files and the same data bytes, prose and paper per language. */
const KIT_FILE: Readonly<Record<Locale, string>> = { de: "sivec-rca-kit-de.zip", en: "sivec-rca-kit.zip" };

/**
 * Workshop 07, "Root cause analysis with AI". The kit's source files and
 * the checks that tie every figure to them are in scripts/workshop07 (build-kit.mjs, verify-kit.mjs,
 * oracle/); the demo at /demos/ursachen-mit-ki-finden runs the same tables. Sivec Outdoor and every
 * row are invented; the one real case (slide 2) is a dated public report with its source. The agenda
 * follows the deck's 24 main slides in four acts and 22 blocks (the detail page does not show it; tests and machine
 * surfaces read it): 75 minutes of content on the main path plus the live block of questions (15) make the 90 minute
 * slot. The old live-only row for scheduling the digest is act 4 on the main path now. Self-study stays at "about 90"
 * minutes: the same 75 minutes of content at one's own pace, with the notes below each scene and the five steps typed by
 * hand (a deck workshop's self-study time is not summed from the agenda). workshops-root-cause.test.ts holds the
 * registry equal to the built kits; workshops-root-cause-deck.test.ts holds the agenda equal to the deck's labels and
 * minutes, so a slide edit fails there until this array is edited too. Registered in
 * WORKSHOPS_BY_LOCALE with the Gezeit (tide) poster palette.
 */

/** Sizes of the two kit zips, rounded to 0.1 MB (1024 x 1024 bytes): measured by the test against the built zips. */
const KIT_SIZE_LABEL: Readonly<Record<Locale, string>> = { de: "2,1 MB", en: "2.1 MB" };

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
      "Du findest mit Claude, warum ein erfundener Shop Bestellungen verlor: eine Datenbank, Besprechungstranskripte, ein Morgen-Check mit Alarm.",
    lede:
      "Drei Wochen lang fehlen Bestellungen aus Deutschland, und jeder hat einen anderen Verdacht. Claude liest Tabellen und Besprechungstranskripte zusammen; du schreibst vorher auf, was die Daten zeigen müssen.",
    description:
      "Ursachenanalyse an einem erfundenen Onlineshop: das Prinzip, früher und heute, acht Quellen in einer Datenbank, Besprechungstranskripte, ein Morgen-Check mit Alarm. Kostenlos, mit Kit.",
    format: "Live-Workshop mit Deck",
    duration: "~90 Minuten",
    accessNote:
      "Alles läuft mit erfundenen Daten, echte Kundendaten sind nicht nötig. Du brauchst Claude in jedem Tarif mit eingeschalteter Codeausführung und Python 3.9 oder neuer; die Kit-Seite zeigt jeden Klick.",
    outcome: "Eine bewiesene Ursache und ein Morgen-Check mit Alarm",
    stageExplainer: {
      heading: "Was ist das Kit?",
      body:
        "Zwölf erfundene Exporte eines Onlineshops und vier Besprechungstranskripte. Du prüfst mit Claude fünf Verdächtige, liest die Transkripte und baust eine Datenbank. Du gehst mit einer bewiesenen Ursache und einem Morgen-Check, der zuerst die Datenlage meldet.",
      facts: ["12 Tabellen", "4 Transkripte", "ca. 90 Min. allein"],
    },
    audience: [
      "Studierende und Berufstätige, vor allem in Nordmazedonien, die in oder für Firmen mit Kundschaft in Deutschland und der EU arbeiten und wissen wollen, warum eine Zahl gefallen ist und wie sie das jeden Morgen prüfen.",
    ],
    notForYou: "Du willst echte Kundendaten in Claude laden, oder ein Werkzeug, das Ursachen ohne Prüfung meldet.",
    question: "Was hat die deutschen Bestellungen sinken lassen, und woran hättest du es nach zwei Tagen gemerkt?",
    outcomes: [
      "Schreib das Symptom in vier Angaben auf (was, wo, seit wann, wie viel) und grenze es mit einer Ist-/Ist-nicht-Tabelle von der Ursache ab.",
      "Prüfe jeden Verdacht mit einer vorher aufgeschriebenen Vorhersage, vergleiche zwei Quellen, bis eine Ursache bleibt, und bestätige sie an zurückgehaltenen Daten.",
      "Finde in Besprechungstranskripten die Entscheidung hinter der Ursache und nenne, was ein Modell je Kennzahl früher nicht zeigen konnte: das Warum.",
      "Setz einen Morgen-Check mit Datenlage auf, lege fest, welcher Alarm die Suche startet, und trag deine Quellen in den Schichtenplan ein.",
    ],
    agenda: [
      { label: "Titel und ein echter Fall", minutes: 4, activity: "listen" },
      { label: "Sivec und die Frage", minutes: 5, activity: "write" },
      { label: "Live mit Claude", minutes: 2, activity: "listen" },
      { label: "Acht Systeme, acht Dashboards", minutes: 3, activity: "listen" },
      { label: "Früher und heute", minutes: 4, activity: "write" },
      { label: "Jede Quelle in eine Datenbank", minutes: 3, activity: "listen" },
      { label: "Der tägliche Kreislauf", minutes: 2, activity: "listen" },
      { label: "Acht Werkzeuge", minutes: 3, activity: "listen" },
      { label: "Auf Papier", minutes: 2, activity: "write" },
      { label: "Die Datenbank laden", minutes: 3, activity: "do" },
      { label: "Schritt 1: Rahmen", minutes: 4, activity: "do" },
      { label: "Schritt 2: Zeitachse", minutes: 3, activity: "do" },
      { label: "Schritt 3: Verdächtige", minutes: 4, activity: "write" },
      { label: "Schritt 4: Test", minutes: 5, activity: "do" },
      { label: "Schritt 5: Vorhersage", minutes: 4, activity: "write" },
      { label: "Die Notizen lesen", minutes: 3, activity: "do" },
      { label: "Grenzen", minutes: 2, activity: "listen" },
      { label: "Der Digest", minutes: 4, activity: "write" },
      { label: "Datenlage zuerst", minutes: 3, activity: "listen" },
      { label: "Drei Wege zu Claude", minutes: 3, activity: "listen" },
      { label: "Ein Morgen, Ende zu Ende", minutes: 3, activity: "listen" },
      { label: "Dein Schichtenplan", minutes: 6, activity: "write" },
      { label: "Fragen", minutes: 15, mode: "live", activity: "listen" },
    ],
    agendaSource: "deck",
    minutesLive: 90,
    minutesSelfStudy: 90,
    needs: [
      "Claude in jedem Tarif mit eingeschalteter Codeausführung (Einstellungen, Funktionen; bei Team und Enterprise schaltet die Organisation sie ein; Stand 29.11.2026)",
      "Python 3.9 oder neuer, nur Standardbibliothek (3.9 bringt macOS mit; seit 31.10.2025 ohne Updates, eine neuere ist besser); Windows nicht getestet",
      "Stift und Papier",
    ],
    notNeeded: ["Programmierkenntnisse", "Echte Firmendaten", "Ein Data Warehouse"],
    notCovered: [
      "Statistische Tests und A/B-Versuche",
      "Störungsanalyse für Software im Betrieb",
      "Auswahl und Betrieb eines Data Warehouse",
      "Rechts- und Logistikberatung",
    ],
    provenance: {
      author: "Tim Löhr",
      reviewedAt: "2026-11-29",
      data: "synthetic",
      note: "Stand 29. November 2026: Anbieter-, Hilfe- und Rechtsseiten mit Datum und Quelle. Sivec Outdoor und alle Daten sind erfunden; der echte Fall (Cloudflare, 18.11.2025) hat seine Quelle. Keine Rechts- und keine Logistikberatung.",
    },
    steps: [
      {
        n: "01",
        title: "Rahmen setzen",
        description:
          "Das Problem in vier Angaben: was, wo, seit wann, wie viel. Dazu eine Ist-/Ist-nicht-Tabelle, Deutschland gegen die Niederlande. Österreich bleibt versiegelt.",
        tool: "Claude Desktop",
      },
      {
        n: "02",
        title: "Zeitachse bauen",
        description:
          "Jede Änderung mit Datum, aus dem Änderungsprotokoll. Was kam vor dem ersten tiefen Tag, was kam danach?",
        tool: "Claude Desktop",
      },
      {
        n: "03",
        title: "Verdächtige aufschreiben",
        description:
          "Fünf Verdächtige in einem Ishikawa-Diagramm. Zu jedem steht, was die Daten zeigen müssen und welche Zahl ihn widerlegen würde. Noch keine Abfrage.",
        tool: "Claude Desktop",
      },
      {
        n: "04",
        title: "Testen und verbinden",
        description:
          "Claude schreibt die Abfragen. Du liest je Verdacht Urteil, Abfrage und Zahl. Ein Pareto zeigt, wo die Bestellungen fehlen, und die Verbindung zweier Quellen zeigt, was keine allein zeigt.",
        tool: "Claude Desktop",
      },
      {
        n: "05",
        title: "Vorhersage prüfen",
        description:
          "Erst die Vorhersage für Österreich aufschreiben, dann die versiegelten Daten öffnen. Dazu fünf Warum, die Besprechungstranskripte und ein Digest, der jeden Morgen zuerst die Datenlage meldet.",
        tool: "Claude Desktop",
      },
    ],
    caseStudy: {
      companyName: "Sivec Outdoor d.o.o.",
      isFictional: true,
      location: "Skopje, Nordmazedonien",
      sector: "Onlineshop für Wander- und Trailausrüstung mit 41 Beschäftigten",
      period: "November 2026",
      narrative:
        "Sivec Outdoor verkauft Wander- und Trailausrüstung aus Skopje, vor allem nach Deutschland, Österreich und in die Niederlande. Seit dem 2. November sinken die Bestellungen aus Deutschland, und jeder im Büro hat einen anderen Verdacht. Die Inhaberin hat zwölf Tabellen aus acht Quellen, vier Besprechungstranskripte und eine Frage.",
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
        "Ein Transkript zeigt, was jemand entschied, nicht, ob es stimmte. Das zeigen erst die Tabellen.",
      ],
    },
    materials: materials("de", [
      ["Deck · 24 Folien", `Für den Beamer. ${DECK_KEYS.de}`],
      ["Sivec-RCA-Kit · .zip", "Zwölf erfundene Tabellen, vier Transkripte, die Prompts, vier Bögen für Papier, Digest-Skript, Anschluss-Anleitung und Lösungsschlüssel. Nur Text, Material teils auf Englisch."],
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
      "You find out with Claude why an invented shop lost orders: one database, meeting transcripts, a morning check with an alarm.",
    lede:
      "For three weeks orders from Germany have been missing, and everyone suspects something else. Claude reads tables and meeting transcripts together; you write down first what the data must show.",
    description:
      "Root cause analysis on an invented online shop: the principle, then and now, eight sources in one database, meeting transcripts, a morning check with an alarm. Free, with kit.",
    format: "Live workshop with deck",
    duration: "~90 minutes",
    accessNote:
      "Everything runs on invented data, no real customer data needed. You need Claude on any plan with code execution switched on and Python 3.9 or newer; the kit page shows every click.",
    outcome: "A proven cause and a morning check with an alarm",
    stageExplainer: {
      heading: "What is the kit?",
      body:
        "Twelve invented exports of an online shop and four meeting transcripts. You test five suspects with Claude, read the transcripts and build a database. You leave with a proven cause and a morning check that reports data health first.",
      facts: ["12 tables", "4 transcripts", "about 90 min alone"],
    },
    audience: [
      "Students and professionals, mostly in North Macedonia, who work in or for firms with customers in Germany and the EU and want to know why a number fell and how to check it every morning.",
    ],
    notForYou: "You want to load real customer data into Claude, or a tool that reports causes without a check.",
    question: "What made German orders fall, and how would you have seen it after two days?",
    outcomes: [
      "Write the symptom in four facts (what, where, since when, how much) and separate it from the cause with an is/is-not table.",
      "Check every suspect with a prediction written beforehand, compare two sources until one cause is left, and confirm it on held-back data.",
      "Find the decision behind the cause in meeting transcripts and name what a model per metric could not show before: the why.",
      "Set up a morning check with a data-health section, set which alarm starts the search, and enter your own sources in the strata plan.",
    ],
    agenda: [
      { label: "Title and a real case", minutes: 4, activity: "listen" },
      { label: "Sivec and the question", minutes: 5, activity: "write" },
      { label: "Live with Claude", minutes: 2, activity: "listen" },
      { label: "Eight systems, eight dashboards", minutes: 3, activity: "listen" },
      { label: "Then and now", minutes: 4, activity: "write" },
      { label: "Every source into one database", minutes: 3, activity: "listen" },
      { label: "The daily loop", minutes: 2, activity: "listen" },
      { label: "Eight tools", minutes: 3, activity: "listen" },
      { label: "On paper", minutes: 2, activity: "write" },
      { label: "Load the database", minutes: 3, activity: "do" },
      { label: "Step 1: Frame", minutes: 4, activity: "do" },
      { label: "Step 2: Timeline", minutes: 3, activity: "do" },
      { label: "Step 3: Suspects", minutes: 4, activity: "write" },
      { label: "Step 4: Test", minutes: 5, activity: "do" },
      { label: "Step 5: Prediction", minutes: 4, activity: "write" },
      { label: "Read the meeting notes", minutes: 3, activity: "do" },
      { label: "Limits", minutes: 2, activity: "listen" },
      { label: "The digest", minutes: 4, activity: "write" },
      { label: "Data health first", minutes: 3, activity: "listen" },
      { label: "Three ways to Claude", minutes: 3, activity: "listen" },
      { label: "One morning, end to end", minutes: 3, activity: "listen" },
      { label: "Your strata plan", minutes: 6, activity: "write" },
      { label: "Questions", minutes: 15, mode: "live", activity: "listen" },
    ],
    agendaSource: "deck",
    minutesLive: 90,
    minutesSelfStudy: 90,
    needs: [
      "Claude on any plan with code execution switched on (Settings, Capabilities; on Team and Enterprise your organization's owner switches it on; as of 29 Nov 2026)",
      "Python 3.9 or newer, standard library only (3.9 is the version macOS ships; it reached end-of-life on 31 Oct 2025, so a newer one is better); Windows not tested",
      "Pen and paper",
    ],
    notNeeded: ["Programming skills", "Real company data", "A data warehouse"],
    notCovered: [
      "Statistical tests and A/B experiments",
      "Incident analysis for running software",
      "Choosing and running a data warehouse",
      "Legal and logistics advice",
    ],
    provenance: {
      author: "Tim Löhr",
      reviewedAt: "2026-11-29",
      data: "synthetic",
      note: "As of 29 November 2026: vendor, help and legal pages with date and source. Sivec Outdoor and all data are invented; the real case (Cloudflare, 18 November 2025) has its source. Not legal and not logistics advice.",
    },
    steps: [
      {
        n: "01",
        title: "Set the frame",
        description:
          "The problem in four facts: what, where, since when, how much. Plus an is/is-not table, Germany against the Netherlands. Austria stays sealed.",
        tool: "Claude Desktop",
      },
      {
        n: "02",
        title: "Build the timeline",
        description:
          "Every change with its date, from the change log. What came before the first low day, and what came after?",
        tool: "Claude Desktop",
      },
      {
        n: "03",
        title: "Write down the suspects",
        description:
          "Five suspects on an Ishikawa diagram. Each says what the data must show and which number would prove it wrong. No query yet.",
        tool: "Claude Desktop",
      },
      {
        n: "04",
        title: "Test and join",
        description:
          "Claude writes the queries. For each suspect you read the verdict, the query and the number. A Pareto shows where the orders are missing, and joining two sources shows what neither shows alone.",
        tool: "Claude Desktop",
      },
      {
        n: "05",
        title: "Check the prediction",
        description:
          "Write the prediction for Austria first, then open the sealed data. Plus five whys, the meeting transcripts and a digest that reports data health first every morning.",
        tool: "Claude Desktop",
      },
    ],
    caseStudy: {
      companyName: "Sivec Outdoor d.o.o.",
      isFictional: true,
      location: "Skopje, North Macedonia",
      sector: "online shop for hiking and trail gear with 41 staff",
      period: "November 2026",
      narrative:
        "Sivec Outdoor sells hiking and trail gear from Skopje, mostly to Germany, Austria and the Netherlands. Since 2 November orders from Germany have been falling, and everyone in the office suspects something else. The owner has twelve tables from eight sources, four meeting transcripts and one question.",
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
        "A transcript shows what someone decided, not whether it was right. Only the tables show that.",
      ],
    },
    materials: materials("en", [
      ["Deck · 24 slides", `For the projector. ${DECK_KEYS.en}`],
      ["Sivec RCA kit · .zip", "Twelve invented tables, four transcripts, the prompts, four sheets for paper, the digest script, the connection guide and the answer key. Text only."],
    ]),
    kit: ROOT_CAUSE_KIT.en,
  },
};
