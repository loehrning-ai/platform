import type { Locale } from "./i18n/locale";
import type { WorkshopKit } from "./workshop-kit";

/**
 * The kit block of workshop 07 (the page /workshops/ursachen-mit-ki-finden/kit).
 * Every date below is a fixed constant of the kit's plan (the first day of the drop, the first change
 * after it, the day Austria must fall); every other figure is a structural count of the zip (tables, steps,
 * rules, files in data/). workshops-root-cause.test.ts checks this block against the built zips and
 * their answers/expected.json, so a figure that moves in the kit fails there until it is edited here.
 * The rules are the three lines of project-instructions.md, word for word. The kit's business files
 * are English in both editions; its prose, prompts and paper sheets follow the page's language.
 */
export const ROOT_CAUSE_KIT: Readonly<Record<Locale, WorkshopKit>> = {
  de: {
    fileName: "sivec-rca-kit-de.zip",
    title: "Das Kit zur Ursachenanalyse",
    lead: "Im Kit liegen zwölf erfundene Tabellen, vier Besprechungstranskripte, die Prompts für fünf Schritte und ein Morgen-Check, der zuerst den Datenstand prüft. Du schreibst jede Antwort zuerst auf Papier.",
    stats: [
      { value: "12", label: "Tabellen" },
      { value: "5", label: "Schritte" },
      { value: "3", label: "Regeln für Claude" },
    ],
    rulesHeading: "Drei Regeln für Claude",
    rules: [
      "Nutze nur die Dateien in diesem Chat. Braucht die Antwort eine Datei, die fehlt, sag, welche.",
      "Schreib vor jeder Abfrage auf, was die Daten zeigen müssen, wenn der Verdacht stimmt, und eine Zahl, die ihn ausschließen würde.",
      "Gib zu jeder Aussage Tabelle, Abfrage und Zahl an und ein Urteil: gestützt, widerlegt, klein oder offen.",
    ],
    rulesShort: [
      "Nur die Dateien im Chat. Fehlt eine, sag welche.",
      "Vorher aufschreiben, was die Daten zeigen müssen, und welche Zahl den Verdacht ausschließt.",
      "Jede Aussage mit Tabelle, Abfrage, Zahl und Urteil.",
    ],
    stepsHeading: "Fünf Schritte bis zur belegten Ursache",
    steps: [
      {
        tag: "Schritt 1",
        title: "Problem beschreiben",
        input: "data/ mit 13 Dateien und prompts/step1.md.",
        action: "Claude beschreibt, was fällt, wo, seit wann und wie stark, und was nicht betroffen ist.",
        output: "Der erste Tag des Einbruchs und was gleich blieb.",
        line: { text: "Der Einbruch in Deutschland beginnt am", result: "2.11.2026" },
        note: "Österreich bleibt verdeckt, bis du deine Vorhersage in Schritt 5 aufgeschrieben hast.",
      },
      {
        tag: "Schritt 2",
        title: "Änderungen prüfen",
        input: "data/change_log.csv und prompts/step2.md.",
        action: "Claude listet jede Änderung aus der Änderungsliste mit Datum, die älteste zuerst.",
        output: "Was vor dem Einbruch kam und was danach.",
        line: { text: "Erste Änderung danach in der Änderungsliste:", result: "3.11.2026" },
        note: "Eine Ursache muss vor dem Einbruch liegen, darum zählt hier nur das Datum.",
      },
      {
        tag: "Schritt 3",
        title: "Verdächtige sammeln",
        input: "prompts/step3.md und paper/rca-sheet.md.",
        action: "Claude ordnet fünf Verdächtige in ein Ishikawa-Diagramm. Es läuft keine Abfrage.",
        output: "Zu jedem Verdächtigen: was die Daten zeigen müssen und eine Zahl, die ihn ausschließt.",
        note: "Deinen eigenen Verdächtigen schreibst du vorher auf den Ursachenbogen.",
      },
      {
        tag: "Schritt 4",
        title: "Verdächtige testen",
        input: "prompts/step4.md.",
        action: "Claude testet jeden Verdächtigen mit SQL und ordnet die verlorenen Bestellungen als Pareto.",
        output: "Zu jedem Verdächtigen ein Urteil, mit Abfrage und Zahl.",
        note: "Dann verknüpfst du die Bestellungen mit einer zweiten Quelle über Datum, Land und Paketgewicht.",
      },
      {
        tag: "Schritt 5",
        title: "Vorhersage für Österreich",
        input: "prompts/step5.md und data/courier_services.csv.",
        action: "Claude schreibt die Vorhersage für Österreich auf, bevor es die Bestellungen aufdeckt.",
        output: "Du siehst, ob die Vorhersage hält. Dazu fragt Claude fünfmal Warum.",
        line: { text: "Österreich fällt ab dem", result: "9.11.2026" },
        note: "Die Niederlande bleiben gleich. Danach liest Claude die Transkripte, und du startest den Morgen-Check.",
      },
    ],
    labels: { result: "Lösung im Kit" },
    howTo:
      "Du brauchst Claude mit eingeschalteter Codeausführung, in jedem Claude-Plan (bei Team und Enterprise schaltet die Organisation sie ein), und Python 3.9 oder neuer für den Morgen-Check. Die Dateien gehen dabei an Anthropic. Eine direkte Verbindung zur Datenbank und einen Zeitplan brauchst du dafür nicht. CONNECT.md beschreibt beide Wege mit Datum.",
    setup: [
      "Schalte in Claude die Codeausführung ein (Einstellungen, Funktionen; Stand 29.11.2026) und öffne einen neuen Chat. Füg den Text von project-instructions.md als erste Nachricht ein. Alle Daten im Kit sind erfunden; häng nie eigene Kundendaten an.",
      "Häng die 13 Dateien aus data/ an (12 CSV-Dateien und data/data-dictionary.md) und schick prompts/setup.md.",
      "Schick dann prompts/step1.md bis prompts/step5.md. Schreib vor jedem Schritt deine Antwort auf den Ursachenbogen (paper/rca-sheet.md). Öffne paper/transfer-sheet.md und samples/ erst nach Schritt 5; dann häng die 4 Transkripte aus notes/ an und schick prompts/meetings.md.",
      "Vergleich jede Antwort mit der Lösung: Der Ursachenbogen nennt dir die Zeile in answers/expected.json.",
      "Danach: python3 tools/build_db.py, dann der Morgen-Check mit python3 tools/daily_digest.py --as-of 2026-11-04. Den Zeitplan und den Alarm beschreibt SCHEDULING.md, den Weg zu deinen eigenen Daten CONNECT.md, und dein Quellenplan dafür ist paper/strata-plan.md.",
    ],
    fictionalNote:
      "Sivec Outdoor, jede Bestellung, jedes Ticket, jedes Transkript und jede E-Mail-Adresse im Kit sind erfunden. Keine Rechts- und keine Logistikberatung.",
    contents: [
      { name: "START-HERE.md", description: "Fünf Zeilen, in dieser Reihenfolge." },
      { name: "project-instructions.md", description: "Die drei Regeln für Claude." },
      { name: "CHANGELOG.md", description: "Was sich wann geändert hat." },
      { name: "METHODS.md", description: "Acht Methoden, ihre Regeln und der Skill." },
      { name: "SCHEDULING.md", description: "Morgen-Check planen, Alarm an Claude geben." },
      { name: "CONNECT.md", description: "Drei Wege, wie Claude an deine Daten kommt." },
      { name: "sources-2026-11-29.md", description: "Jede Quelle mit Datum und Link." },
      { name: "data/", description: "Zwölf Tabellen und das Datenwörterbuch." },
      { name: "notes/", description: "Vier erfundene Besprechungstranskripte, Rollen statt Namen." },
      { name: "prompts/", description: "Start, fünf Schritte, meetings.md, on-alert.md und mehr." },
      { name: "paper/", description: "Vier Blätter, darunter dein Quellenplan (strata-plan.md)." },
      { name: "answers/", description: "Die Lösung, als Text und als SQL." },
      { name: "tools/", description: "Skripte: Datenbank, Morgen-Check, Werbe-API zum Üben." },
      { name: "samples/", description: "Fünf fertige Morgenberichte, zwei mit Datenlücke." },
      { name: "outbox/", description: "Hier legt der Morgen-Check seine E-Mails ab." },
    ],
  },
  en: {
    fileName: "sivec-rca-kit.zip",
    title: "The root cause analysis kit",
    lead: "The kit holds twelve invented tables, four meeting transcripts, five step prompts and a morning check that looks at the data status first. You write each answer on paper first.",
    stats: [
      { value: "12", label: "tables" },
      { value: "5", label: "steps" },
      { value: "3", label: "rules for Claude" },
    ],
    rulesHeading: "Three rules for Claude",
    rules: [
      "Use only the files in this chat. If the answer needs a file that is missing, say which one.",
      "Before any query, write what the data must show if the suspect is right, and one number that would rule it out.",
      "For every claim give the table, the query and the number, and a verdict: supported, refuted, small or undecided.",
    ],
    rulesShort: [
      "Only the files in the chat. If one is missing, say which.",
      "Write down what the data must show and which number rules it out.",
      "Every claim with table, query, number and verdict.",
    ],
    stepsHeading: "Five steps to a proven cause",
    steps: [
      {
        tag: "Step 1",
        title: "Describe the problem",
        input: "data/ with 13 files and prompts/step1.md.",
        action: "Claude describes what dropped, where, since when and by how much, and what is not affected.",
        output: "The first day of the drop and what stayed the same.",
        line: { text: "The drop in Germany starts on", result: "2 November 2026" },
        note: "Austria stays covered until you have written your prediction in step 5.",
      },
      {
        tag: "Step 2",
        title: "Check the changes",
        input: "data/change_log.csv and prompts/step2.md.",
        action: "Claude lists every change in the change log with its date, oldest first.",
        output: "What came before the drop and what came after.",
        line: { text: "First change in the change log after that:", result: "3 November 2026" },
        note: "A cause must come before the drop, so only the date counts here.",
      },
      {
        tag: "Step 3",
        title: "List the suspects",
        input: "prompts/step3.md and paper/rca-sheet.md.",
        action: "Claude puts five suspects on an Ishikawa diagram. No query runs.",
        output: "For each suspect: what the data must show and one number that rules it out.",
        note: "You write your own suspect on the root cause sheet first.",
      },
      {
        tag: "Step 4",
        title: "Test the suspects",
        input: "prompts/step4.md.",
        action: "Claude tests every suspect with SQL and ranks the lost orders as a Pareto.",
        output: "A verdict for each suspect, with query and number.",
        note: "Then you link the orders to a second source by date, country and parcel weight.",
      },
      {
        tag: "Step 5",
        title: "A prediction for Austria",
        input: "prompts/step5.md and data/courier_services.csv.",
        action: "Claude writes the prediction for Austria before it uncovers the orders.",
        output: "You see whether the prediction holds. Then Claude asks why five times.",
        line: { text: "Austria drops from", result: "9 November 2026" },
        note: "The Netherlands stays level. Then Claude reads the transcripts, and you start the morning check.",
      },
    ],
    labels: { result: "In the kit's answer key" },
    howTo:
      "You need Claude with code execution switched on, on any plan (on Team and Enterprise your organization's owner switches it on), and Python 3.9 or newer for the morning check. The files go to Anthropic. You need no direct database connection and no schedule for this. CONNECT.md describes both with their dates.",
    setup: [
      "Switch on code execution in Claude (Settings, Capabilities; as of 29 Nov 2026) and open a new chat. Paste the text of project-instructions.md as your first message. All data in the kit is invented; never attach your own customer data.",
      "Attach the 13 files from data/ (12 CSV files plus data/data-dictionary.md) and send prompts/setup.md.",
      "Then send prompts/step1.md to prompts/step5.md. Before each step, write your answer on the root cause sheet (paper/rca-sheet.md). Open paper/transfer-sheet.md and samples/ only after step 5; then attach the 4 transcripts from notes/ and send prompts/meetings.md.",
      "Check each answer in the answer key: the root cause sheet gives you its line in answers/expected.json.",
      "After that: python3 tools/build_db.py, then the morning check with python3 tools/daily_digest.py --as-of 2026-11-04. SCHEDULING.md describes the schedule and the alert, CONNECT.md the way to your own data, and your source plan for it is paper/strata-plan.md.",
    ],
    fictionalNote:
      "Sivec Outdoor, every order, every ticket, every transcript and every e-mail address in the kit are invented. No legal and no logistics advice.",
    contents: [
      { name: "START-HERE.md", description: "Five lines, in this order." },
      { name: "project-instructions.md", description: "The three rules for Claude." },
      { name: "CHANGELOG.md", description: "What changed and when." },
      { name: "METHODS.md", description: "Eight methods, their rules and the skill." },
      { name: "SCHEDULING.md", description: "Schedule the morning check, hand alerts to Claude." },
      { name: "CONNECT.md", description: "Three ways for Claude to reach your data." },
      { name: "sources-2026-11-29.md", description: "Every source with date and link." },
      { name: "data/", description: "Twelve tables and the data dictionary." },
      { name: "notes/", description: "Four invented meeting transcripts, roles instead of names." },
      { name: "prompts/", description: "Setup, five steps, meetings.md, on-alert.md and more." },
      { name: "paper/", description: "Four sheets, including your source plan (strata-plan.md)." },
      { name: "answers/", description: "The answer key, as text and as SQL." },
      { name: "tools/", description: "Scripts: database, morning check, a practice ads API." },
      { name: "samples/", description: "Five morning reports, two with a data gap." },
      { name: "outbox/", description: "Where the morning check puts its e-mails." },
    ],
  },
};
