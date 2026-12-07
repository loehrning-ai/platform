import type { Locale } from "./i18n/locale";
import type { Workshop, WorkshopMaterial } from "./workshops";
import { DECOMMISSION_KIT } from "./workshops-decommission-kit";
import { DECK_KEYS } from "./deck-keys-copy";

const base = "/workshops/betrieb-kosten-stilllegung";

/** One deck in two editions, built from one copy source by scripts/workshop09/deck-src/build.mjs. */
const DECK_FILE: Readonly<Record<Locale, string>> = { de: "slides.html", en: "en/slides.html" };

/** The kit edition in the page's language; both hold the same files and the same data bytes, the prose per language. */
const KIT_FILE: Readonly<Record<Locale, string>> = { de: "birkenhof-close-kit-de.zip", en: "birkenhof-close-kit.zip" };

/**
 * Workshop 09, "Shutting down apps: cost, safety and the way back", the second of a pair with Workshop 08: the
 * same invented firm one year later. The kit's source files and the checks that tie every figure to them are in
 * scripts/workshop09 (build-kit.mjs, verify-kit.mjs, kit-check.mjs); the demo at /demos/betrieb-kosten-stilllegung runs
 * the same invented files. Birkenhof Software UG and every row are invented; the one real case (slide 2) is a dated
 * public report with its sources. The agenda follows the deck's 18 main slides in four parts (the case 13, the plan 11,
 * Claude live 28, the close 8 minutes) and one block per slide: exactly 60 minutes in the room. The room writes one line
 * on paper before Claude answers (slides 2, 8, 11 to 15, 16 and 18), so no run of listening is longer than 13 minutes.
 * Self-study stays at "about 90" minutes: 12 minutes per step with the kit, 15 for the case and the dated facts, 15 for
 * the take-home sheet (a deck workshop's self-study time is not summed from the agenda). workshops-decommission.test.ts
 * holds the registry equal to the built kits. The generated figures of the case (the cost per active person, the amount
 * that keeps running after a pause, the ids of the actions) live in the kit's answers/expected.json and are never typed
 * here: nobody types a number twice.
 */

/**
 * Sizes of the two kit zips in whole KB (bytes divided by 1024, rounded), as the kit's take-home block prints them:
 * workshops-decommission.test.ts measures them against the built zips, so they are never guessed.
 */
const KIT_SIZE_LABEL: Readonly<Record<Locale, string>> = { de: "66 KB", en: "65 KB" };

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
  if (copy.length !== frames.length) throw new Error("Workshop 09: material copy does not match the material list");
  return frames.map((frame, index) => {
    const [label, description, short] = copy[index];
    const text = short === undefined ? { label, description } : { label, description, short };
    return frame.kind === "zip" ? { ...frame, ...text, sizeLabel: KIT_SIZE_LABEL[locale] } : { ...frame, ...text };
  });
}

export const DECOMMISSION_WORKSHOP: Readonly<Record<Locale, Workshop>> = {
  de: {
    slug: "betrieb-kosten-stilllegung",
    number: "09",
    topic: "Stilllegung",
    title: "Apps stilllegen: Kosten, Sicherheit und Rückweg",
    eyebrow: "Workshop 09 · Stilllegung",
    summary:
      "Du rechnest Kosten pro aktiver Person, ordnest Claudes Aktionen nach Schadensradius und legst eine App in der richtigen Reihenfolge still.",
    lede: "Du rechnest Kosten pro aktiver Person und legst eine App still, ohne dass etwas übrig bleibt.",
    description:
      "Was kostet eine App pro aktiver Person, und wie geht sie vom Netz, ohne dass etwas übrig bleibt? Acht Apps, zwölf Aktionen, 14 Stilllegungsschritte. Mit Übungskit.",
    format: "Live-Workshop mit Deck",
    duration: "~60 Minuten",
    accessNote:
      "Alles läuft mit erfundenen Dateien, ein Cloud-Konto brauchst du nicht. Du brauchst ein Claude-Konto und einen Texteditor, ein Terminal nur für die freiwillige Prüfung in Schritt 4 (Stand 6.12.2026).",
    outcome: "Ein Blatt mit deinen Apps: aktive Personen, fixe Kosten, Entscheidung, Rückweg",
    stageExplainer: {
      heading: "Was ist das Kit?",
      body:
        "Eine erfundene Firma mit acht Apps als Textdateien: Rechnung, Nutzung, Inventar, zwölf Aktionen, eine Liste mit 14 Stilllegungsschritten und zwei Konfigurationen, dazu sechs Prompts. Jede Antwort prüfst du gegen eine Zeile in expected.json.",
      facts: ["23 Textdateien", "5 Schritte", "ca. 90 Min. allein"],
    },
    audience: [
      "Gründerinnen, Gründer, Entwicklerinnen, Entwickler und technisch interessierte Teamleitungen in kleinen und mittleren Firmen (ungefähr 5 bis 200 Beschäftigte, DACH und EU), die mehrere kleine Apps mit Claude betreiben und merken, dass Kosten, Rechte und Altlasten wachsen.",
    ],
    notForYou: "Nicht für dich, wenn du Rechtsberatung, Steuerberatung oder eine FinOps-Zertifizierung suchst.",
    question: "Was geht zuerst vom Netz: der DNS-Eintrag oder der Dienst dahinter?",
    outcomes: [
      "Rechne aus einer Monatsrechnung die Kosten pro aktiver Person je App aus und trenne fixe von nutzungsabhängigen Posten.",
      "Entscheide für acht Apps behalten, pausieren oder stilllegen und begründe jede Wahl mit einer Zahl und einer Abhängigkeit.",
      "Lege für zwölf Aktionen den Schadensradius fest und nenne die, die nur eine Person ausführt.",
      "Schreibe eine Stilllegungs-Reihenfolge mit Rückweg auf und prüfe, ob ein Live-Job dem Repo entspricht.",
    ],
    agenda: [
      { label: "Überblick", minutes: 2, activity: "listen" },
      { label: "Ein echter Fall", minutes: 4, activity: "write" },
      { label: "Birkenhof und messeplaner", minutes: 3, activity: "listen" },
      { label: "Die Bitte", minutes: 2, activity: "listen" },
      { label: "Wer tippt, wer schreibt", minutes: 2, activity: "listen" },
      { label: "Fünf Fragen", minutes: 3, activity: "listen" },
      { label: "Vier Ringe", minutes: 3, activity: "listen" },
      { label: "Zeile auf Papier", minutes: 2, activity: "write" },
      { label: "Fakten mit Datum", minutes: 3, activity: "listen" },
      { label: "Das Projekt, live", minutes: 3, activity: "do" },
      { label: "Schritt 1: Kosten pro Person", minutes: 5, activity: "write" },
      { label: "Schritt 2: Pausieren oder stilllegen", minutes: 5, activity: "write" },
      { label: "Schritt 3: Schadensradius", minutes: 4, activity: "write" },
      { label: "Schritt 4: Reihenfolge und Rückweg", minutes: 6, activity: "write" },
      { label: "Schritt 5: Live und Repo", minutes: 5, activity: "write" },
      { label: "Grenzen", minutes: 2, activity: "write" },
      { label: "Gemessen", minutes: 3, activity: "listen" },
      { label: "Deine Apps", minutes: 3, activity: "write" },
    ],
    agendaSource: "deck",
    minutesLive: 60,
    minutesSelfStudy: 90,
    needs: [
      "Claude Desktop (macOS 13 oder neuer, Windows 10 oder neuer, Linux als Beta) oder claude.ai im Browser, mit einem Claude-Konto; Projekte gibt es auch auf Free, dort höchstens fünf (Stand 6.12.2026)",
      "Ein Texteditor und Papier",
      "Für die freiwillige Prüfung in Schritt 4 ein Terminal mit sh (Mac, Linux; Windows: Git Bash oder WSL, nicht getestet)",
    ],
    notNeeded: ["Ein Cloud-Konto", "Echte Daten", "Programmieren über das Lesen einer Textdatei hinaus"],
    notCovered: [
      "Ausliefern, Anmelden ohne Schlüssel und Überwachen (Workshop 08)",
      "Rechts- und Steuerberatung",
      "FinOps-Methoden für Konzerne (Budgets, interne Verrechnung)",
      "Echte Änderungen bei Hoster oder Registrar während der Sitzung",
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
        title: "Kosten pro aktiver Person",
        description:
          "Claude rechnet aus Rechnung und Nutzung die Kosten jeder App pro aktiver Person und pro Konto. Fixe und nutzungsabhängige Posten stehen getrennt, Sitze und das gemeinsame Datenbankprojekt verteilt es nicht.",
        tool: "Claude",
      },
      {
        n: "02",
        title: "Behalten, pausieren, stilllegen",
        description:
          "Für acht Apps schreibt Claude je einen Satz mit einer Zahl und einer Abhängigkeit. Zu jeder App, die es pausiert oder stilllegt, nennt es die Rechnungszeilen, die nach dem Pausieren weiterlaufen.",
        tool: "Claude",
      },
      {
        n: "03",
        title: "Schadensradius",
        description:
          "Claude ordnet zwölf Aktionen vier Ringen zu: lesen, umkehrbar ändern, unumkehrbar löschen, Zugriff ändern. Dann markiert es jede Aktion, die nur eine Person ausführt, und führt nichts aus.",
        tool: "Claude",
      },
      {
        n: "04",
        title: "Reihenfolge und Rückweg",
        description:
          "Claude bringt 14 gemischte Stilllegungsschritte in eine Reihenfolge und prüft sie gegen das Inventar. Für fünf davon schreibt es den Rückweg auf, für das Löschen der Datenbank „keiner“.",
        tool: "Claude",
      },
      {
        n: "05",
        title: "Live und Repo",
        description:
          "Claude vergleicht die Live- und die Repo-Konfiguration eines nächtlichen Jobs und sagt, welche Unterschiede zählen. Es nennt die erste rote Nacht im Herzschlag und ändert nichts.",
        tool: "Claude",
      },
    ],
    caseStudy: {
      companyName: "Birkenhof Software UG (erfunden)",
      isFictional: true,
      location: "Deutschland",
      sector: "Softwarefirma mit fünf Beschäftigten und acht kleinen Apps",
      period: "Die Rechnung für November 2026 und eine Stilllegung",
      narrative:
        "Birkenhof Software UG ist erfunden: fünf Leute, acht kleine Apps, eine Rechnung im Monat. Ein Jahr nach Workshop 08 soll eine App vom Netz. Du bekommst Rechnung, Nutzung und Inventar, zwölf Aktionen, 14 Stilllegungsschritte und zwei Konfigurationen eines nächtlichen Jobs.",
      metrics: [
        { label: "Apps", value: "8" },
        { label: "Aktionen", value: "12" },
        { label: "Stilllegungsschritte", value: "14" },
        { label: "Unterschiede", value: "7" },
      ],
      decisionQuestion: "Was geht zuerst vom Netz: der DNS-Eintrag oder der Dienst dahinter?",
      limitationsHeading: "Was dieser Fall nicht zeigt",
      dataLimitations: [
        "Die Firma und jede Zeile sind erfunden.",
        "Die Rechnung zeigt Kosten, nicht den Nutzen einer App.",
        "Claude sieht deine echte DNS-Zone nicht; ein sauberes Ergebnis heute ist keine Garantie für morgen.",
      ],
    },
    materials: materials("de", [
      ["Deck · 18 Folien", `Für den Beamer. ${DECK_KEYS.de}`],
      [
        "Kit zum Stilllegen · .zip",
        "Acht erfundene Apps mit Rechnung, Nutzung und Inventar, zwölf Aktionen, 14 Stilllegungsschritte, zwei Konfigurationen, sechs kurze Prompts, die Lösung und dein Blatt für eigene Apps. Nur Text.",
      ],
    ]),
    kit: DECOMMISSION_KIT.de,
  },
  en: {
    slug: "betrieb-kosten-stilllegung",
    number: "09",
    topic: "Decommissioning",
    title: "Shutting down apps: cost, safety and the way back",
    eyebrow: "Workshop 09 · Decommissioning",
    summary:
      "You work out cost per active person, sort Claude's actions by damage radius and shut an app down in the right order.",
    lede: "You work out cost per active person and shut an app down with nothing left behind.",
    description:
      "What does an app cost per active person, and how does it go offline with nothing left behind? Eight apps, twelve actions, 14 shutdown steps. Includes a practice kit.",
    format: "Live workshop with deck",
    duration: "~60 minutes",
    accessNote:
      "Everything runs on invented files, you need no cloud account. You need a Claude account and a text editor, a terminal only for the optional check in step 4 (as of 6 Dec 2026).",
    outcome: "A sheet with your apps: active people, fixed cost, decision, way back",
    stageExplainer: {
      heading: "What is the kit?",
      body:
        "An invented company with eight apps as text files: bill, usage, inventory, twelve actions, a list of 14 shutdown steps and two configurations, plus six prompts. You check every answer against one line in expected.json.",
      facts: ["23 text files", "5 steps", "about 90 min alone"],
    },
    audience: [
      "Founders, developers and technically minded team leads in small and mid-sized firms (roughly 5 to 200 staff, DACH and EU) who run several small apps with Claude and notice cost, rights and leftovers growing.",
    ],
    notForYou: "Not for you if you are looking for legal advice, tax advice or a FinOps certification.",
    question: "What goes offline first: the DNS record or the service behind it?",
    outcomes: [
      "Work out the cost per active person for each app from a monthly bill and separate fixed from usage-based lines.",
      "Decide keep, pause or decommission for eight apps and argue each choice with one number and one dependency.",
      "Set the damage radius of twelve actions and name the ones only a person carries out.",
      "Write down a decommission order with a way back and check whether a live job matches the repo.",
    ],
    agenda: [
      { label: "Overview", minutes: 2, activity: "listen" },
      { label: "A real case", minutes: 4, activity: "write" },
      { label: "Birkenhof and messeplaner", minutes: 3, activity: "listen" },
      { label: "The request", minutes: 2, activity: "listen" },
      { label: "Who types, who writes", minutes: 2, activity: "listen" },
      { label: "Five questions", minutes: 3, activity: "listen" },
      { label: "Four rings", minutes: 3, activity: "listen" },
      { label: "A line on paper", minutes: 2, activity: "write" },
      { label: "Facts with a date", minutes: 3, activity: "listen" },
      { label: "The project, live", minutes: 3, activity: "do" },
      { label: "Step 1: Cost per person", minutes: 5, activity: "write" },
      { label: "Step 2: Pause or decommission", minutes: 5, activity: "write" },
      { label: "Step 3: Damage radius", minutes: 4, activity: "write" },
      { label: "Step 4: Order and way back", minutes: 6, activity: "write" },
      { label: "Step 5: Live and repo", minutes: 5, activity: "write" },
      { label: "Limits", minutes: 2, activity: "write" },
      { label: "Measured", minutes: 3, activity: "listen" },
      { label: "Your apps", minutes: 3, activity: "write" },
    ],
    agendaSource: "deck",
    minutesLive: 60,
    minutesSelfStudy: 90,
    needs: [
      "Claude Desktop (macOS 13 or later, Windows 10 or later, Linux in beta) or claude.ai in a browser, with a Claude account; Projects exist on Free too, at most five there (as of 6 Dec 2026)",
      "A text editor and paper",
      "For the optional check in step 4, a terminal with sh (Mac, Linux; Windows: Git Bash or WSL, not tested)",
    ],
    notNeeded: ["A cloud account", "Real data", "Programming beyond reading a text file"],
    notCovered: [
      "Shipping, keyless sign-in and monitoring (Workshop 08)",
      "Legal and tax advice",
      "FinOps methods for large groups (budgets, chargeback)",
      "Real changes at a host or registrar during the session",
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
        title: "Cost per active person",
        description:
          "Claude works out from the bill and the usage what each app costs per active person and per account. Fixed and usage-based lines stay apart, and the seats and the shared database project are not spread.",
        tool: "Claude",
      },
      {
        n: "02",
        title: "Keep, pause, decommission",
        description:
          "For eight apps Claude writes one sentence each with one number and one dependency. For every app it pauses or decommissions, it names the bill lines that keep running after the pause.",
        tool: "Claude",
      },
      {
        n: "03",
        title: "Damage radius",
        description:
          "Claude puts twelve actions into four rings: read, reversible change, irreversible delete, access change. Then it marks every action only a person carries out, and carries nothing out.",
        tool: "Claude",
      },
      {
        n: "04",
        title: "Order and way back",
        description:
          "Claude puts 14 shuffled shutdown steps in order and checks them against the inventory. For five of them it writes the way back, and \"none\" for deleting the database.",
        tool: "Claude",
      },
      {
        n: "05",
        title: "Live and repo",
        description:
          "Claude compares the live and the repo configuration of a nightly job and says which differences matter. It names the first red night in the heartbeat and changes nothing.",
        tool: "Claude",
      },
    ],
    caseStudy: {
      companyName: "Birkenhof Software UG (invented)",
      isFictional: true,
      location: "Germany",
      sector: "software firm with five staff and eight small apps",
      period: "The bill for November 2026 and one decommissioning",
      narrative:
        "Birkenhof Software UG is invented: five people, eight small apps, one bill a month. One year after Workshop 08, one app has to go offline. You get the bill, the usage and the inventory, twelve actions, 14 shutdown steps and two configurations of a nightly job.",
      metrics: [
        { label: "Apps", value: "8" },
        { label: "Actions", value: "12" },
        { label: "Shutdown steps", value: "14" },
        { label: "Differences", value: "7" },
      ],
      decisionQuestion: "What goes offline first: the DNS record or the service behind it?",
      limitationsHeading: "What this case does not show",
      dataLimitations: [
        "The firm and every row are invented.",
        "The bill shows cost, not the value of an app.",
        "Claude does not see your real DNS zone; a clean result today is no guarantee for tomorrow.",
      ],
    },
    materials: materials("en", [
      ["Deck · 18 slides", `For the projector. ${DECK_KEYS.en}`],
      [
        "Decommissioning kit · .zip",
        "Eight invented apps with bill, usage and inventory, twelve actions, 14 shutdown steps, two configurations, six short prompts, the answer key and your sheet for your own apps. Text only.",
      ],
    ]),
    kit: DECOMMISSION_KIT.en,
  },
};
