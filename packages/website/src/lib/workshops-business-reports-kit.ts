import type { Locale } from "./i18n/locale";
import type { WorkshopKit } from "./workshop-kit";

/**
 * The kit block of workshop 02 (the page /workshops/geschaeftsberichte-mit-ki-lesen/kit).
 * Both zips (northwind-analyst-kit-de.zip and northwind-analyst-kit.zip) hold the same 15 files; the
 * file names are English in both editions, the text is German in the German one. Every number and
 * every rule below is printed in the zip's START-HERE.md and project-instructions.md, and
 * workshops-business-reports.test.ts holds the block to the zips.
 */
export const BUSINESS_REPORTS_KIT: Readonly<Record<Locale, WorkshopKit>> = {
  de: {
    fileName: "northwind-analyst-kit-de.zip",
    title: "NORTHWIND-Kit",
    lead: "Eine Kennzahl bedeutet nur, was ihr Steckbrief sagt. Du legst sie fest, prüfst eine Zahl bis zur Datenzeile und entscheidest.",
    stats: [
      { value: "15", label: "Dateien" },
      { value: "5", label: "Schritte" },
      { value: "6", label: "Regeln" },
    ],
    rulesHeading: "Die sechs Regeln der Projektanweisung",
    rules: [
      "Zitiere jede Zahl, die du verwendest, mit Fundstelle. Steht sie nirgends, schreib „nicht im Material“ und schätze nicht.",
      "Leg für jede Kennzahl, auf der deine Antwort beruht, fünf Zeilen fest: Zähler, Nenner, Zeitraum, Quelle (Datei und Spalte), Grenze. Steht sie unter „Unsere Steckbriefe“, gilt deren Text wörtlich. Fehlt eine Zeile, frag nach.",
      "Ändert eine naheliegende andere Definition die Richtung (Vorgänge oder Menge, absolut oder je Basis, Monatssumme oder je Woche, berichtet oder bereinigt), rechne beide und stell sie nebeneinander.",
      "Rechne eine tragende Zahl aus den Rohdaten nach: Datei, Spalten, Filter, Zeilen, Summe. Weicht sie ab, nenn die Differenz und stütz dich nicht auf sie. Gibt es keine Rohdaten, prüf die Zahl gegen eine zweite Stelle im Material (Tabelle gegen Text, Summe gegen Teilwerte) und schreib „nicht aus Rohdaten nachgerechnet“.",
      "Die Grenze steht im selben Satz wie die Zahl.",
      "Ist eine Empfehlung gefragt: Entscheidung, Weil, Zahl, Risiko in beide Richtungen, Gegenposition, Auslöser. Lässt sich der Auslöser durch Zusammenfassen oder Umbuchen von Vorgängen erreichen, formulier ihn in Mengen.",
    ],
    rulesShort: [
      "Jede Zahl mit Fundstelle, nichts schätzen.",
      "Fünf Zeilen je Kennzahl, sonst Rückfrage.",
      "Ändert eine andere Definition die Richtung: beide rechnen.",
      "Eine tragende Zahl aus den Rohdaten nachrechnen.",
      "Die Grenze steht im selben Satz wie die Zahl.",
      "Empfehlung mit Weil, Zahl, Risiko, Gegenposition, Auslöser.",
    ],
    stepsHeading: "Fünf Schritte",
    steps: [
      {
        tag: "Schritt 1",
        title: "Das Argument lesen",
        input: "Septemberbericht und Firmenhintergrund.",
        action: "Claude listet die Zahlen des VP Sales.",
        output: "Drei Zahlen, bei keiner steht die Zählweise.",
      },
      {
        tag: "Schritt 2",
        title: "Definitionen festlegen",
        input: "Zwei offene Steckbriefe und die Rohdaten.",
        action: "Claude rechnet jede Zählweise für August und September.",
        output: "Dieselben Daten, je Zählweise eine andere Richtung.",
        line: { text: "Monatssumme gegen je Versandwoche", result: "+22,4 % gegen −2,1 %" },
      },
      {
        tag: "Schritt 3",
        title: "Eine Zahl zurückverfolgen",
        input: "Der CRAFT-Umsatz aus dem Bericht.",
        action: "Claude wendet den Skill an und zeigt die Zeilen.",
        output: "95 Zeilen, drei Modelle, eine Summe.",
        line: { text: "Umsatz aus 95 Zeilen", result: "4.124.238 €" },
      },
      {
        tag: "Schritt 4",
        title: "Dashboard und Entscheidung",
        input: "Die Steckbriefe, die du gewählt hast.",
        action: "Claude schreibt das Dashboard und die Entscheidung.",
        output: "Je nach Zählweise stützen dieselben Daten das Gegenteil.",
        note: "Die Entscheidung nennt den Steckbrief, auf dem sie ruht.",
      },
      {
        tag: "Schritt 5",
        title: "Eine eigene Kennzahl",
        input: "Eine Kennzahl aus deinem Monatsbericht.",
        action: "Claude fragt dich Feld für Feld.",
        output: "Dein Steckbrief, ohne Firmendaten.",
        file: "steckbriefe.md",
      },
    ],
    howTo:
      "Die Schritte 1 bis 5 brauchen Claude Code (in Pro und Max). Nimm nur das erfundene Kit: Claude kann Dateien an Anthropic übertragen.",
    fictionalNote: "NORTHWIND und alle Daten sind erfunden.",
    contents: [
      { name: "START-HERE.md", description: "Einrichten, fünf Schritte, Prompts." },
      { name: "reports/", description: "August- und Septemberbericht." },
      { name: "data/", description: "Meldungen, Versand, Listenpreise." },
      { name: "metric-cards.md", description: "Dein Arbeitsblatt für die Steckbriefe." },
      { name: ".claude/", description: "Der Skill northwind-metrics." },
      { name: "metrics/", description: "Form der Zahlen des Skills." },
      { name: "dashboard/", description: "Leer bis Schritt 4." },
      { name: "claude/", description: "Der Skill für deine Berichte." },
      { name: "project-instructions.md", description: "Dieselbe Methode für Projekte." },
    ],
    labels: {
      stepper: "Die fünf Schritte des Kits",
      result: "Erwartet",
    },
  },
  en: {
    fileName: "northwind-analyst-kit.zip",
    title: "NORTHWIND kit",
    lead: "A metric means only what its card says. You pin it down, trace one figure to its rows and decide.",
    stats: [
      { value: "15", label: "files" },
      { value: "5", label: "steps" },
      { value: "6", label: "rules" },
    ],
    rulesHeading: "The six rules of the Project instructions",
    rules: [
      "Quote every number you use, with where it stands. If it stands nowhere, write \"not in the material\" and do not estimate.",
      "For every metric your answer rests on, pin down five lines: numerator, denominator, period, source (file and column), limit. If it is listed under \"Our metric cards\", its text applies word for word. If a line is missing, ask.",
      "If another plausible definition changes the direction (events or quantities, absolute or per base, month total or per week, reported or adjusted), compute both and put them side by side.",
      "Recompute one figure the answer rests on from the raw data: file, columns, filter, rows, sum. If it does not match, give the difference and do not rely on it. Without raw data, check it against a second place in the material (table against text, total against its parts) and write \"not recomputed from raw data\".",
      "The limit goes in the same sentence as the number.",
      "If a recommendation is asked for: decision, because, number, risk in both directions, counter, trigger. If the trigger could be met by merging or re-dating records, restate it in quantities.",
    ],
    rulesShort: [
      "Every number with its place, no estimates.",
      "Five lines per metric, otherwise ask.",
      "Another definition changes the direction: show both.",
      "Recompute one figure from the raw data.",
      "The limit sits in the same sentence as the number.",
      "A recommendation has because, number, risk, counter, trigger.",
    ],
    stepsHeading: "Five steps",
    steps: [
      {
        tag: "Step 1",
        title: "Read the argument",
        input: "September report and company background.",
        action: "Claude lists the numbers of the VP of Sales.",
        output: "Three numbers, none says how it was counted.",
      },
      {
        tag: "Step 2",
        title: "Pin the definitions down",
        input: "Two open cards and the raw data.",
        action: "Claude computes each option for August and September.",
        output: "Same data, a different direction per option.",
        line: { text: "Month total against per shipping week", result: "+22.4 % against −2.1 %" },
      },
      {
        tag: "Step 3",
        title: "Trace one figure",
        input: "The CRAFT revenue from the report.",
        action: "Claude runs the Skill and shows the rows.",
        output: "95 rows, three models, one sum.",
        line: { text: "Revenue from 95 rows", result: "€4,124,238" },
      },
      {
        tag: "Step 4",
        title: "Dashboard and decision",
        input: "The cards you chose.",
        action: "Claude writes the dashboard and the decision.",
        output: "Depending on the count, the same data backs the opposite.",
        note: "The decision names the card it rests on.",
      },
      {
        tag: "Step 5",
        title: "One metric of your own",
        input: "One metric from your monthly report.",
        action: "Claude asks you one field at a time.",
        output: "Your card, without company data.",
        file: "steckbriefe.md",
      },
    ],
    howTo:
      "Steps 1 to 5 need Claude Code (in Pro and Max). Use only the invented kit: Claude can transfer files to Anthropic.",
    fictionalNote: "NORTHWIND and all its data are invented.",
    contents: [
      { name: "START-HERE.md", description: "Setup, five steps, prompts." },
      { name: "reports/", description: "The August and September reports." },
      { name: "data/", description: "Records, shipments, list prices." },
      { name: "metric-cards.md", description: "Your worksheet for the cards." },
      { name: ".claude/", description: "The northwind-metrics Skill." },
      { name: "metrics/", description: "Shape of the Skill's numbers." },
      { name: "dashboard/", description: "Empty until step 4." },
      { name: "claude/", description: "The Skill for your own reports." },
      { name: "project-instructions.md", description: "The same method for Projects." },
    ],
    labels: {
      stepper: "The five steps of the kit",
      result: "Expected",
    },
  },
};
