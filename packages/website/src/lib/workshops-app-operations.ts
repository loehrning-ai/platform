import type { Locale } from "./i18n/locale";
import type { Workshop, WorkshopMaterial } from "./workshops";
import { APP_OPERATIONS_KIT } from "./workshops-app-operations-kit";
import { DECK_KEYS } from "./deck-keys-copy";

const base = "/workshops/apps-mit-claude-ausliefern";

/** One deck in two editions, built from one copy source by scripts/workshop08/deck-src/build.mjs. */
const DECK_FILE: Readonly<Record<Locale, string>> = { de: "slides.html", en: "en/slides.html" };

/** The kit edition in the page's language; both hold the same files and the same data bytes, the prose per language. */
const KIT_FILE: Readonly<Record<Locale, string>> = { de: "birkenhof-ship-kit-de.zip", en: "birkenhof-ship-kit.zip" };

/**
 * Workshop 08, "Shipping and running apps with Claude". The kit's source files and the checks that tie every
 * figure to them are in scripts/workshop08 (build-kit.mjs, verify-kit.mjs, kit-check.mjs); the demo at
 * /demos/apps-mit-claude-ausliefern runs the same invented files. Birkenhof Software UG and every row are invented;
 * the one real case (slide 2) is a dated public report with its sources. The agenda follows the deck's 18 main
 * slides in four parts (the case 13, the plan 11, Claude live 28, measured 8 minutes) and one block per slide: exactly
 * 60 minutes in the room. The room writes one line on paper before Claude answers (slides 2, 8, 11 to 15, 16 and 18), so no
 * run of listening is longer than 13 minutes. Self-study stays at "about 90" minutes: 12 minutes per step with the kit,
 * 15 for reading the case and the dated facts, 15 for the take-home sheet (a deck workshop's self-study time is not summed
 * from the agenda). workshops-app-operations.test.ts holds the registry equal to the built kits; the deck test holds the
 * agenda equal to the deck's labels and minutes. Registered in WORKSHOPS_BY_LOCALE with the Leuchtfeuer (beacon) poster palette.
 */

/**
 * Sizes of the two kit zips in whole KB (bytes divided by 1024, rounded), as the kit's take-home block prints them:
 * workshops-app-operations.test.ts measures them against the built zips, so they are never guessed.
 */
const KIT_SIZE_LABEL: Readonly<Record<Locale, string>> = { de: "117 KB", en: "114 KB" };

type MaterialFrame = Omit<WorkshopMaterial, "label" | "description" | "sizeLabel">;

/** Both locales list the same materials in the same order; deck and kit are the editions in the page's language. */
function materialFrames(locale: Locale): readonly MaterialFrame[] {
  return [
    { href: `${base}/${DECK_FILE[locale]}`, kind: "html", language: locale, role: "deck", phase: "during", minutes: 60, primary: true },
    { href: `${base}/${KIT_FILE[locale]}`, kind: "zip", language: locale, role: "kit", phase: "after" },
  ];
}

/** Label, description and, where the first sentence runs long on a phone, its short phone wording. */
type MaterialCopy = readonly [label: string, description: string, short?: string];

function materials(locale: Locale, copy: readonly MaterialCopy[]): readonly WorkshopMaterial[] {
  const frames = materialFrames(locale);
  if (copy.length !== frames.length) throw new Error("Workshop 08: material copy does not match the material list");
  return frames.map((frame, index) => {
    const [label, description, short] = copy[index];
    const text = short === undefined ? { label, description } : { label, description, short };
    return frame.kind === "zip" ? { ...frame, ...text, sizeLabel: KIT_SIZE_LABEL[locale] } : { ...frame, ...text };
  });
}

export const APP_OPERATIONS_WORKSHOP: Readonly<Record<Locale, Workshop>> = {
  de: {
    slug: "apps-mit-claude-ausliefern",
    number: "08",
    topic: "Auslieferung",
    title: "Apps mit Claude ausliefern und betreiben",
    eyebrow: "Workshop 08 · Auslieferung",
    summary:
      "Du ordnest vier Diensten den Auslieferweg zu, legst fest, was Claude allein tut, und prüfst, ob die Überwachung grün oder nur still ist.",
    lede: "Du legst fest, was Claude allein ausliefert, und prüfst, ob die Überwachung grün oder nur still ist.",
    description:
      "Welche Änderung darf Claude allein ausliefern? Ordne vier Diensten den Weg zu, sortiere zwölf Aktionen, prüfe eine CI-Anmeldung und ein 24-Stunden-Protokoll. Mit Übungskit.",
    format: "Live-Workshop mit Deck",
    duration: "~60 Minuten",
    accessNote:
      "Alles läuft mit erfundenen Dateien, ein Cloud-Konto brauchst du nicht. Du brauchst ein Claude-Konto, einen Texteditor und für einen Schritt ein Terminal mit sh (Stand 6.12.2026).",
    outcome: "Ein Blatt mit vier Diensten, Freigabe, Anmeldung und Alarmregel",
    stageExplainer: {
      heading: "Was ist das Kit?",
      body:
        "Vier erfundene Dienste, zwölf Aktionen, zehn Prüfungen und ein 24-Stunden-Protokoll als Textdateien, dazu sechs kurze Prompts für Claude. Jeden Schritt prüfst du gegen eine Zeile in expected.json.",
      facts: ["24 Textdateien", "5 Schritte", "ca. 90 Min. allein"],
    },
    audience: [
      "Gründerinnen, Gründer, Entwicklerinnen, Entwickler und technisch interessierte Teamleitungen in kleinen und mittleren Firmen (ungefähr 5 bis 200 Beschäftigte, DACH und EU), die kleine Web-Apps mit Claude bauen und selbst betreiben oder den Betrieb an Dienstleister vergeben.",
    ],
    notForYou: "Nicht für dich, wenn du eine formale Zertifizierung, Rechtsberatung oder einen Managed-Service-Vertrag suchst.",
    question: "Welche Änderung darf Claude allein ausliefern, und woran merkst du, wenn sie still ausfällt?",
    outcomes: [
      "Ordne vier erfundenen Diensten den passenden Auslieferweg zu (Frontend, Datenbank, interner Dienst mit Login, geplanter Job) und begründe jede Wahl in einem Satz.",
      "Lege fest, welche Aktionen Claude allein ausführt und welche eine Person freigibt, und schreibe Freigabe und Rückweg als Skript mit Trockenlauf auf.",
      "Prüfe, ob eine CI-Anmeldung schlüssellos ist und nur für einen einzigen Workflow gilt.",
      "Erkenne in einem 24-Stunden-Protokoll ein falsches Grün (ausgefallene Läufe, Weiterleitung auf eine Anmeldeseite) und schreibe die Alarmregel dazu.",
    ],
    agenda: [
      { label: "Überblick", minutes: 2, activity: "listen" },
      { label: "Ein echter Fall", minutes: 4, activity: "write" },
      { label: "Birkenhof und das Auftragsboard", minutes: 3, activity: "listen" },
      { label: "Die Bitte", minutes: 2, activity: "listen" },
      { label: "Wer fragt, wer schreibt", minutes: 2, activity: "listen" },
      { label: "Vier Ziele", minutes: 3, activity: "listen" },
      { label: "Vier Fragen", minutes: 3, activity: "listen" },
      { label: "Zeile auf Papier", minutes: 2, activity: "write" },
      { label: "Fakten mit Datum", minutes: 3, activity: "listen" },
      { label: "Das Projekt, live", minutes: 3, activity: "do" },
      { label: "Schritt 1: Zielkarte", minutes: 4, activity: "write" },
      { label: "Schritt 2: Freigabe", minutes: 6, activity: "write" },
      { label: "Schritt 3: Anmeldung", minutes: 4, activity: "write" },
      { label: "Schritt 4: Tor und Rückweg", minutes: 6, activity: "write" },
      { label: "Schritt 5: Lebt es?", minutes: 5, activity: "write" },
      { label: "Grenzen", minutes: 2, activity: "write" },
      { label: "Gemessen", minutes: 3, activity: "listen" },
      { label: "Deine vier Dienste", minutes: 3, activity: "write" },
    ],
    agendaSource: "deck",
    minutesLive: 60,
    minutesSelfStudy: 90,
    needs: [
      "Ein Claude-Konto und ein Texteditor (Stand 6.12.2026)",
      "Ein Terminal mit sh für Schritt 2 (Mac, Linux; Windows: Git Bash oder WSL, nicht getestet)",
    ],
    notNeeded: ["Ein Cloud-Konto", "Echte Daten", "Programmieren über das Lesen einer Textdatei hinaus"],
    notCovered: [
      "Kosten pro aktiver Person, weite Rechte für Agenten und Stilllegung (Workshop 09)",
      "Rechtsberatung",
      "Verträge mit Dienstleistern (Managed Service)",
      "Zertifizierungen",
    ],
    provenance: {
      author: "Tim Löhr",
      reviewedAt: "2026-12-06",
      data: "synthetic",
      note: "Birkenhof Software UG und alle Daten sind erfunden; der echte Fall auf Folie 2 nennt seine Quellen. Anbieter- und Rechtsangaben im Kit tragen Datum und Quelle. Keine Rechtsberatung.",
    },
    steps: [
      {
        n: "01",
        title: "Zielkarte füllen",
        description:
          "Vier Dienste, vier Ziele: Claude schreibt zu jedem Dienst Ziel, Region und Auslöser mit einem Satz Begründung. Die Region steht immer ausdrücklich da, nie als Standard.",
        tool: "Claude",
      },
      {
        n: "02",
        title: "Freigabe festlegen",
        description:
          "Claude sortiert zwölf Aktionen in „Claude allein“ und „erst fragen“ und sagt, was der zweite Lauf eines Abschnitts von apply.sh ändert. Du führst ihn selbst aus, zweimal.",
        tool: "Claude",
      },
      {
        n: "03",
        title: "Anmeldung prüfen",
        description:
          "Zwei Token der Pipeline sind in fast allen Feldern gleich. Claude findet das Feld, das sie trennt, und bindet das Dienstkonto an genau einen Workflow.",
        tool: "Claude",
      },
      {
        n: "04",
        title: "Tor und Rückweg",
        description:
          "Aus zehn Prüfungen blockiert genau eine den Kopf-Commit. Dann zeigt Claude den Rückweg auf den letzten Stand mit Verkehr, als kurzes Skript, das nur den Digest ausgibt.",
        tool: "Claude",
      },
      {
        n: "05",
        title: "Lebt es?",
        description:
          "Im 24-Stunden-Protokoll steht ein Grün, das nur die Anmeldeseite meldet. Claude nennt die Stunde, zählt die ausgefallenen Läufe und schreibt die Alarmregeln.",
        tool: "Claude",
      },
    ],
    caseStudy: {
      companyName: "Birkenhof Software UG (erfunden)",
      isFictional: true,
      location: "Deutschland",
      sector: "Softwarefirma mit fünf Beschäftigten und sechs kleinen Web-Apps",
      period: "Eine Auslieferung und die 24 Stunden danach",
      narrative:
        "Birkenhof Software UG ist erfunden: fünf Leute, sechs kleine Web-Apps. Ein neuer Stand des internen Auftragsboards soll raus. Du bekommst die vier Dienste der App, zwölf Aktionen, zehn Prüfungen und das Protokoll der 24 Stunden danach.",
      metrics: [
        { label: "Dienste", value: "4" },
        { label: "Aktionen", value: "12" },
        { label: "Prüfungen", value: "10" },
        { label: "Schritte", value: "5" },
      ],
      decisionQuestion: "Welche Änderung darf Claude allein ausliefern, und woran merkst du, wenn sie still ausfällt?",
      limitationsHeading: "Was dieser Fall nicht zeigt",
      dataLimitations: [
        "Die Firma und jede Zeile sind erfunden.",
        "Im Kit liegt alles, was du für die Antwort brauchst. Im Betrieb fehlt oft genau die Zeile, die den Fehler zeigen würde.",
        "Ein Trockenlauf zeigt, was ein Skript täte. Wie sich ein echter Anbieter verhält, zeigt er nicht.",
      ],
    },
    materials: materials("de", [
      ["Deck · 18 Folien", `Für den Beamer. ${DECK_KEYS.de}`],
      [
        "Kit zum Ausliefern · .zip",
        "Vier erfundene Dienste, zwölf Aktionen, zehn Prüfungen, ein 24-Stunden-Protokoll, sechs kurze Prompts, die Lösung und dein Blatt für eigene Dienste. Nur Text.",
      ],
    ]),
    kit: APP_OPERATIONS_KIT.de,
  },
  en: {
    slug: "apps-mit-claude-ausliefern",
    number: "08",
    topic: "Shipping",
    title: "Shipping and Running Apps with Claude",
    eyebrow: "Workshop 08 · Shipping",
    summary:
      "You match four services to their delivery route, set what Claude does alone and check whether monitoring is green or only silent.",
    lede: "You set what Claude ships alone and check whether monitoring is green or only silent.",
    description:
      "Which change may Claude ship on its own? Match four services to a route, sort twelve actions, check a CI login and a 24-hour log. Includes a practice kit.",
    format: "Live workshop with deck",
    duration: "~60 minutes",
    accessNote:
      "Everything runs on invented files, you need no cloud account. You need a Claude account, a text editor and, for one step, a terminal with sh (as of 6 Dec 2026).",
    outcome: "A sheet with four services, approval, login and alert rule",
    stageExplainer: {
      heading: "What is the kit?",
      body:
        "Four invented services, twelve actions, ten checks and a 24-hour log as text files, plus six short prompts for Claude. You check every step against one line in expected.json.",
      facts: ["24 text files", "5 steps", "about 90 min alone"],
    },
    audience: [
      "Founders, developers and technically minded team leads in small and mid-sized firms (roughly 5 to 200 staff, DACH and EU) who build small web apps with Claude and run them themselves or hand the operation to a service provider.",
    ],
    notForYou: "Not for you if you are looking for a formal certification, legal advice or a managed-service contract.",
    question: "Which change may Claude ship on its own, and how do you notice when it fails silently?",
    outcomes: [
      "Match four invented services to the right delivery route (frontend, database, internal service with login, scheduled job) and give a one-sentence reason for each.",
      "Set which actions Claude takes alone and which a person approves, and write the release and rollback as a script with a dry run.",
      "Check whether a CI login is keyless and valid for exactly one workflow.",
      "Spot a false green in a 24-hour log (missing runs, a redirect to a sign-in page) and write the alert rule for it.",
    ],
    agenda: [
      { label: "Overview", minutes: 2, activity: "listen" },
      { label: "A real case", minutes: 4, activity: "write" },
      { label: "Birkenhof and the Auftragsboard", minutes: 3, activity: "listen" },
      { label: "The request", minutes: 2, activity: "listen" },
      { label: "Who asks, who writes", minutes: 2, activity: "listen" },
      { label: "Four targets", minutes: 3, activity: "listen" },
      { label: "Four questions", minutes: 3, activity: "listen" },
      { label: "A line on paper", minutes: 2, activity: "write" },
      { label: "Facts with a date", minutes: 3, activity: "listen" },
      { label: "The project, live", minutes: 3, activity: "do" },
      { label: "Step 1: Target card", minutes: 4, activity: "write" },
      { label: "Step 2: Approval", minutes: 6, activity: "write" },
      { label: "Step 3: Login", minutes: 4, activity: "write" },
      { label: "Step 4: Gate and rollback", minutes: 6, activity: "write" },
      { label: "Step 5: Is it alive?", minutes: 5, activity: "write" },
      { label: "Limits", minutes: 2, activity: "write" },
      { label: "Measured", minutes: 3, activity: "listen" },
      { label: "Your four services", minutes: 3, activity: "write" },
    ],
    agendaSource: "deck",
    minutesLive: 60,
    minutesSelfStudy: 90,
    needs: [
      "A Claude account and a text editor (as of 6 Dec 2026)",
      "A terminal with sh for step 2 (Mac, Linux; Windows: Git Bash or WSL, not tested)",
    ],
    notNeeded: ["A cloud account", "Real data", "Programming beyond reading a text file"],
    notCovered: [
      "Cost per active person, broad rights for agents and decommissioning (Workshop 09)",
      "Legal advice",
      "Contracts with service providers (managed service)",
      "Certifications",
    ],
    provenance: {
      author: "Tim Löhr",
      reviewedAt: "2026-12-06",
      data: "synthetic",
      note: "Birkenhof Software UG and all data are invented; the real case on slide 2 names its sources. Vendor and legal facts in the kit carry a date and a source. Not legal advice.",
    },
    steps: [
      {
        n: "01",
        title: "Fill in the target card",
        description:
          "Four services, four targets: Claude writes target, region and trigger for each service, with one sentence of reason. The region is always named, never left at the default.",
        tool: "Claude",
      },
      {
        n: "02",
        title: "Set the approval",
        description:
          "Claude sorts twelve actions into \"Claude alone\" and \"ask first\" and says what the second run of one section of apply.sh changes. You run it yourself, twice.",
        tool: "Claude",
      },
      {
        n: "03",
        title: "Check the login",
        description:
          "Two pipeline tokens match in almost every field. Claude finds the field that tells them apart and binds the service account to exactly one workflow.",
        tool: "Claude",
      },
      {
        n: "04",
        title: "Gate and rollback",
        description:
          "Of ten checks, exactly one may block the head commit. Then Claude shows the way back to the last revision that held traffic, as a short script that only prints the digest.",
        tool: "Claude",
      },
      {
        n: "05",
        title: "Is it alive?",
        description:
          "The 24-hour log holds a green that only reports the sign-in page. Claude names the hour, counts the missing runs and writes the alert rules.",
        tool: "Claude",
      },
    ],
    caseStudy: {
      companyName: "Birkenhof Software UG (invented)",
      isFictional: true,
      location: "Germany",
      sector: "software firm with five staff and six small web apps",
      period: "One release and the 24 hours after it",
      narrative:
        "Birkenhof Software UG is invented: five people, six small web apps. A new version of the internal Auftragsboard has to go out. You get the four services of the app, twelve actions, ten checks and the log of the 24 hours after it.",
      metrics: [
        { label: "Services", value: "4" },
        { label: "Actions", value: "12" },
        { label: "Checks", value: "10" },
        { label: "Steps", value: "5" },
      ],
      decisionQuestion: "Which change may Claude ship on its own, and how do you notice when it fails silently?",
      limitationsHeading: "What this case does not show",
      dataLimitations: [
        "The firm and every row are invented.",
        "The kit holds everything you need for the answer. In operation, the one line that would show the fault is often the one that is missing.",
        "A dry run shows what a script would do. It does not show how a real provider behaves.",
      ],
    },
    materials: materials("en", [
      ["Deck · 18 slides", `For the projector. ${DECK_KEYS.en}`],
      [
        "Shipping kit · .zip",
        "Four invented services, twelve actions, ten checks, a 24-hour log, six short prompts, the answer key and your sheet for your own services. Text only.",
      ],
    ]),
    kit: APP_OPERATIONS_KIT.en,
  },
};
