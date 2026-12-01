import type { Locale } from "./i18n/locale";
import type { WorkshopKit } from "./workshop-kit";

/**
 * The kit block of workshop 07 (the page /workshops/ursachen-mit-ki-finden/kit).
 * Every date below is a fixed constant of the kit's plan (the first day of the drop, the first change
 * after it, the day Austria must fall); every other figure is a structural count of the zip (tables, steps,
 * rules, files in data/) or a dated fact the zip's START-HERE.md states (projects on Free, files per chat, the
 * DBHub and Node.js versions). workshops-root-cause.test.ts checks this block against the built zips and
 * their answers/expected.json, so a figure that moves in the kit fails there until it is edited here.
 * The rules are the five lines of project-instructions.md, word for word; the setup is the three steps of
 * START-HERE.md in the same order (its "More" lines are the file list below, with YOUR-DATA.md for your own data). The kit's business files are English in both editions; its prose and
 * prompts follow the page's language. Nobody writes on paper: Claude writes each prediction before it queries.
 */
export const ROOT_CAUSE_KIT: Readonly<Record<Locale, WorkshopKit>> = {
  de: {
    fileName: "sivec-rca-kit-de.zip",
    title: "Das Kit zur Ursachenanalyse",
    lead: "Im Kit liegen zwölf erfundene Tabellen, vier Transkripte, sechs kurze Prompts, die Datei der bekannten Ursachen und ein Morgen-Check. Claude nennt vor jeder Abfrage, was die Daten zeigen müssten.",
    stats: [
      { value: "12", label: "Tabellen" },
      { value: "5", label: "Schritte" },
      { value: "5", label: "Regeln für Claude" },
    ],
    rulesHeading: "Fünf Regeln für Claude",
    rules: [
      "Nutze nur die Dateien in diesem Chat und im Projektwissen oder, wenn du mit ihr verbunden bist, `sivec.db` (dann lade nichts). Fehlt eine Datei, sag, welche.",
      "Zähl so, wie es der Abschnitt „Zählregeln“ im Datenwörterbuch dieses Chats sagt.",
      "Vorhersage zuerst: Schreib vor jeder Abfrage, die einen Verdacht prüft, was die Daten zeigen müssen, wenn er stimmt, und eine Zahl, die ihn ausschließen würde.",
      "Gib zu jedem Befund über die Daten Tabelle, Abfrage, Zahl und ein Urteil an: gestützt, widerlegt, klein (echt, aber höchstens 25 % der verlorenen Bestellungen) oder offen. Ein Transkript zeigt eine Entscheidung, keine Ursache.",
      "Im Fall Sivec: Lies courier_services erst ab Schritt 4, lass Österreich bis Schritt 5 verdeckt und nenne vor Schritt 4 keine Ursache.",
    ],
    rulesShort: [
      "Nur die Dateien im Chat, im Projektwissen oder sivec.db.",
      "Zählen nach den Zählregeln im Datenwörterbuch.",
      "Vorher aufschreiben, was die Daten zeigen müssen, und welche Zahl den Verdacht ausschließt.",
      "Jede Aussage mit Tabelle, Abfrage, Zahl und Urteil.",
      "Kurierdaten ab Schritt 4, Österreich ab Schritt 5, vor Schritt 4 keine Ursache.",
    ],
    stepsHeading: "Fünf Schritte und die Besprechungen",
    steps: [
      {
        tag: "Schritt 1",
        title: "Problem beschreiben",
        input: "data/ mit 13 Dateien (12 Tabellen und das Datenwörterbuch) und prompts/step1.md.",
        action: "Claude lädt die Daten und beschreibt, was seit wann wie stark fällt und was nicht.",
        output: "Der erste Tag des Einbruchs und was gleich blieb.",
        line: { text: "Der Einbruch in Deutschland beginnt am", result: "2.11.2026" },
        note: "Österreich bleibt verdeckt, bis Claude in Schritt 5 seine Vorhersage aufgeschrieben hat.",
      },
      {
        tag: "Schritt 2",
        title: "Änderungen prüfen",
        input: "prompts/step2.md (liest change_log).",
        action: "Claude listet jede Änderung aus der Änderungsliste mit Datum, die älteste zuerst.",
        output: "Was vor dem Einbruch kam und was danach.",
        line: { text: "Erste Änderung danach in der Änderungsliste:", result: "3.11.2026" },
        note: "Eine Ursache muss vor dem Einbruch liegen, darum zählt hier nur das Datum.",
      },
      {
        tag: "Schritt 3",
        title: "Verdächtige sammeln",
        input: "prompts/step3.md.",
        action: "Claude ordnet fünf Verdächtige in ein Ishikawa-Diagramm. Es läuft keine Abfrage.",
        output: "Zu jedem Verdächtigen: was die Daten zeigen müssen und eine Zahl, die ihn ausschließt.",
        note: "Claude schreibt die Vorhersage vor jeder Abfrage auf, so steht es in den Regeln.",
      },
      {
        tag: "Schritt 4",
        title: "Verdächtige testen",
        input: "prompts/step4.md.",
        action: "Claude testet jeden Verdächtigen mit SQL und ordnet die verlorenen Bestellungen als Pareto.",
        output: "Zu jedem Verdächtigen ein Urteil, mit Abfrage und Zahl.",
        note: "Dann verknüpft Claude die Bestellungen mit einer zweiten Quelle über Datum, Land und Paketgewicht.",
      },
      {
        tag: "Schritt 5",
        title: "Vorhersage für Österreich",
        input: "prompts/step5.md (liest courier_services).",
        action: "Claude schreibt die Vorhersage für Österreich auf, bevor es die Bestellungen aufdeckt.",
        output: "Du siehst, ob die Vorhersage hält, und was der Wechsel spart, gegen das, was er kostet.",
        line: { text: "Österreich fällt ab dem", result: "9.11.2026" },
        note: "Die Niederlande bleiben gleich. Danach liest Claude die Transkripte und fragt fünfmal Warum.",
      },
    ],
    labels: { result: "Lösung im Kit" },
    howTo:
      "Du brauchst Claude in einem beliebigen Plan, mit Codeausführung (von Free bis Ultra schon an; bei Team und Enterprise entscheidet die Organisation), und Python 3.9 oder neuer für den Morgen-Check. Die Dateien gehen dabei an Anthropic. Eine Datenbankverbindung über MCP und einen Zeitplan brauchst du für die Suche nicht; CONNECT.md und SCHEDULING.md beschreiben beides mit Datum.",
    setup: [
      "Projekt: Leg in claude.ai ein Projekt an (in jedem Plan, im kostenlosen bis 5), füg den Text von project-instructions.md als Anweisungen ein und leg known-causes.md ins Projektwissen. Wenn du willst, schalte den Skill ursachen-pruefen ein (Schritte in METHODS.md); die Prompts funktionieren auch ohne ihn.",
      "Dateien: Öffne einen Chat im Projekt und häng die 13 Dateien aus data/ an: die 12 CSV-Tabellen und data/data-dictionary.md, das Datenwörterbuch mit den Zählregeln.",
      "Prompts: Füg prompts/step1.md ein und lies die Antwort, dann genauso prompts/step2.md bis prompts/step5.md. Zuletzt häng die 4 Transkripte aus notes/ an und füg prompts/meetings.md ein.",
    ],
    fictionalNote:
      "Sivec Outdoor, jede Bestellung, jedes Ticket, jedes Transkript und jede E-Mail-Adresse im Kit sind erfunden. Keine Rechts- und keine Logistikberatung.",
    contents: [
      { name: "START-HERE.md", description: "Drei Schritte, dann Mehr." },
      { name: "YOUR-DATA.md", description: "Deine eigenen Daten, ab Montag: sechs Schritte." },
      { name: "project-instructions.md", description: "Die fünf Regeln für Claude." },
      { name: "known-causes.md", description: "Bestätigte Ursachen, die Claude zuerst liest." },
      { name: "CHANGELOG.md", description: "Was sich wann geändert hat." },
      { name: "METHODS.md", description: "Acht Methoden, ihre Regeln und der Skill." },
      { name: "SCHEDULING.md", description: "Morgen-Check planen, Alarm an Claude geben." },
      { name: "CONNECT.md", description: "Claude Code mit sivec.db; Wege zu deinen Daten." },
      { name: "sources-2026-11-30.md", description: "Jede Quelle mit Datum und Link." },
      { name: "data/", description: "Zwölf Tabellen, das Datenwörterbuch und die Zählregeln." },
      { name: "notes/", description: "Vier erfundene Besprechungstranskripte, Rollen statt Namen." },
      { name: "prompts/", description: "Fünf Schritte, meetings.md, ask.md, on-alert.md, own-morning-check.md und mehr." },
      { name: "answers/", description: "Die Lösung, als Text und als SQL." },
      { name: "tools/", description: "Skripte, dbhub.toml und eine Werbe-API zum Üben." },
      { name: "samples/", description: "Fünf fertige Morgenberichte, zwei mit Datenlücke." },
      { name: "outbox/", description: "Hier legt der Morgen-Check seine E-Mails ab." },
    ],
  },
  en: {
    fileName: "sivec-rca-kit.zip",
    title: "The root cause analysis kit",
    lead: "The kit holds twelve invented tables, four transcripts, six short prompts, a file of known causes and a morning check. Before each query, Claude says what the data must show.",
    stats: [
      { value: "12", label: "tables" },
      { value: "5", label: "steps" },
      { value: "5", label: "rules for Claude" },
    ],
    rulesHeading: "Five rules for Claude",
    rules: [
      "Use only the files in this chat and the project knowledge or, if connected, `sivec.db` (then load nothing). If a file is missing, say which.",
      "Count as the section \"Counting rules\" of the data dictionary in this chat says.",
      "Prediction first: before any query that tests a suspect, write what the data must show if the suspect is right, and one number that would rule it out.",
      "For every finding give the table, query, number and a verdict: supported, refuted, small (real, but at most 25 % of the lost orders) or undecided. A transcript shows a decision, not a cause.",
      "In the Sivec case: read courier_services only from step 4, keep Austria covered until step 5, and name no cause before step 4.",
    ],
    rulesShort: [
      "Only the files in the chat, the project knowledge or sivec.db.",
      "Count by the counting rules in the data dictionary.",
      "Write down what the data must show and which number rules it out.",
      "Every claim with table, query, number and verdict.",
      "Courier data from step 4, Austria from step 5, no cause before step 4.",
    ],
    stepsHeading: "Five steps and the meetings",
    steps: [
      {
        tag: "Step 1",
        title: "Describe the problem",
        input: "data/ with 13 files (12 tables and the data dictionary) and prompts/step1.md.",
        action: "Claude loads the data, then says what dropped, since when and how much.",
        output: "The first day of the drop and what stayed the same.",
        line: { text: "The drop in Germany starts on", result: "2 November 2026" },
        note: "Austria stays covered until Claude has written its prediction in step 5.",
      },
      {
        tag: "Step 2",
        title: "Check the changes",
        input: "prompts/step2.md (reads change_log).",
        action: "Claude lists every change in the change log with its date, oldest first.",
        output: "What came before the drop and what came after.",
        line: { text: "First change in the change log after that:", result: "3 November 2026" },
        note: "A cause must come before the drop, so only the date counts here.",
      },
      {
        tag: "Step 3",
        title: "List the suspects",
        input: "prompts/step3.md.",
        action: "Claude puts five suspects on an Ishikawa diagram. No query runs.",
        output: "For each suspect: what the data must show and one number that rules it out.",
        note: "Claude writes the prediction down before any query, as the rules say.",
      },
      {
        tag: "Step 4",
        title: "Test the suspects",
        input: "prompts/step4.md.",
        action: "Claude tests every suspect with SQL and ranks the lost orders as a Pareto.",
        output: "A verdict for each suspect, with query and number.",
        note: "Then Claude links the orders to a second source by date, country and parcel weight.",
      },
      {
        tag: "Step 5",
        title: "A prediction for Austria",
        input: "prompts/step5.md (reads courier_services).",
        action: "Claude writes the prediction for Austria before it uncovers the orders.",
        output: "You see whether the prediction holds, and what the switch saves against what it costs.",
        line: { text: "Austria drops from", result: "9 November 2026" },
        note: "The Netherlands stays level. Then Claude reads the transcripts and asks why five times.",
      },
    ],
    labels: { result: "In the kit's answer key" },
    howTo:
      "You need Claude on any plan with code execution (already on from Free to Ultra; on Team and Enterprise your organization decides) and Python 3.9 or newer for the morning check. The files go to Anthropic. You need no database connection over MCP and no schedule for the search; CONNECT.md and SCHEDULING.md describe both with their dates.",
    setup: [
      "Project: create a project in claude.ai (every plan, up to 5 on Free), paste the text of project-instructions.md as its instructions and add known-causes.md to the project knowledge. If you like, turn on the skill ursachen-pruefen (steps in METHODS.md); the prompts work without it.",
      "Files: open a chat in the project and attach the 13 files from data/: the 12 CSV tables and data/data-dictionary.md, which holds the counting rules.",
      "Prompts: paste prompts/step1.md and read the answer, then prompts/step2.md to prompts/step5.md the same way. Last, attach the 4 transcripts from notes/ and paste prompts/meetings.md.",
    ],
    fictionalNote:
      "Sivec Outdoor, every order, every ticket, every transcript and every e-mail address in the kit are invented. No legal and no logistics advice.",
    contents: [
      { name: "START-HERE.md", description: "Three steps, then More." },
      { name: "YOUR-DATA.md", description: "Your own data, from Monday: six steps." },
      { name: "project-instructions.md", description: "The five rules for Claude." },
      { name: "known-causes.md", description: "Confirmed causes that Claude reads first." },
      { name: "CHANGELOG.md", description: "What changed and when." },
      { name: "METHODS.md", description: "Eight methods, their rules and the skill." },
      { name: "SCHEDULING.md", description: "Schedule the morning check, hand alerts to Claude." },
      { name: "CONNECT.md", description: "Claude Code with sivec.db; routes to your data." },
      { name: "sources-2026-11-30.md", description: "Every source with date and link." },
      { name: "data/", description: "Twelve tables and the dictionary with counting rules." },
      { name: "notes/", description: "Four invented meeting transcripts, roles instead of names." },
      { name: "prompts/", description: "Five steps, meetings.md, ask.md, on-alert.md, own-morning-check.md and more." },
      { name: "answers/", description: "The answer key, as text and as SQL." },
      { name: "tools/", description: "Scripts, dbhub.toml and a practice ads API." },
      { name: "samples/", description: "Five morning reports, two with a data gap." },
      { name: "outbox/", description: "Where the morning check puts its e-mails." },
    ],
  },
};
