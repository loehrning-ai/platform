import type { Locale } from "./i18n/locale";
import type { WorkshopKit } from "./workshop-kit";

/**
 * The kit block of workshop 07 (the page /workshops/ursachen-mit-ki-finden/kit).
 * Every date below is a fixed constant of the kit's plan (the first day of the drop, the first change
 * after it, the day Austria must fall); every other figure is a structural count of the zip (tables, steps,
 * rules, files in data/) or a dated fact the zip's START-HERE.md states (projects on Free, files per chat, the
 * DBHub and Node.js versions). workshops-root-cause.test.ts checks this block against the built zips and
 * their answers/expected.json, so a figure that moves in the kit fails there until it is edited here.
 * The rules are the three lines of project-instructions.md, word for word; the setup is the seven steps of
 * START-HERE.md in the same order. The kit's business files are English in both editions; its prose and
 * prompts follow the page's language. Nobody writes on paper: Claude writes each prediction before it queries.
 */
export const ROOT_CAUSE_KIT: Readonly<Record<Locale, WorkshopKit>> = {
  de: {
    fileName: "sivec-rca-kit-de.zip",
    title: "Das Kit zur Ursachenanalyse",
    lead: "Im Kit liegen zwölf erfundene Tabellen, vier Transkripte, Prompts für fünf Schritte, die Datei der bekannten Ursachen und ein Morgen-Check. Claude nennt vor jeder Abfrage, was die Daten zeigen müssten.",
    stats: [
      { value: "12", label: "Tabellen" },
      { value: "5", label: "Schritte" },
      { value: "3", label: "Regeln für Claude" },
    ],
    rulesHeading: "Drei Regeln für Claude",
    rules: [
      "Nutze nur die Dateien in diesem Chat und im Projektwissen oder `sivec.db`. Braucht die Antwort eine Datei, die fehlt, sag, welche.",
      "Schreib vor jeder Abfrage auf, was die Daten zeigen müssen, wenn der Verdacht stimmt, und eine Zahl, die ihn ausschließen würde.",
      "Gib zu jeder Aussage Tabelle, Abfrage und Zahl an und ein Urteil: gestützt, widerlegt, klein oder offen.",
    ],
    rulesShort: [
      "Nur die Dateien im Chat, im Projektwissen oder sivec.db.",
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
        note: "Österreich bleibt verdeckt, bis Claude in Schritt 5 seine Vorhersage aufgeschrieben hat.",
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
        input: "prompts/step5.md und data/courier_services.csv.",
        action: "Claude schreibt die Vorhersage für Österreich auf, bevor es die Bestellungen aufdeckt.",
        output: "Du siehst, ob die Vorhersage hält. Dazu fragt Claude fünfmal Warum.",
        line: { text: "Österreich fällt ab dem", result: "9.11.2026" },
        note: "Die Niederlande bleiben gleich. Danach liest Claude die Transkripte, und du startest den Morgen-Check.",
      },
    ],
    labels: { result: "Lösung im Kit" },
    howTo:
      "Du brauchst Claude in einem beliebigen Plan, mit Codeausführung (von Free bis Ultra schon an; bei Team und Enterprise entscheidet die Organisation), und Python 3.9 oder neuer für den Morgen-Check. Die Dateien gehen dabei an Anthropic. Eine Datenbankverbindung über MCP und einen Zeitplan brauchst du für die Suche nicht; CONNECT.md und SCHEDULING.md beschreiben beides mit Datum.",
    setup: [
      "Projekt und Anweisungen: Leg ein Claude-Projekt an (in jedem Plan, im kostenlosen bis 5 Projekte) und füg den Text von project-instructions.md als Anweisungen ein. Leg known-causes.md ins Projektwissen. Die Codeausführung ist von Free bis Ultra schon an; prüf unter Einstellungen, Funktionen, dass sie an ist (Stand 30.11.2026). Alle Daten im Kit sind erfunden; häng nie eigene Kundendaten an.",
      "Der Skill, wenn du willst: Lade ursachen-pruefen.zip von loehrning.ai/skills/ursachen-pruefen.zip und schalte ihn unter claude.ai/customize/skills ein (Schritte in METHODS.md). Die Prompts funktionieren auch ohne ihn.",
      "Die Daten, als CSV oder über MCP: Häng die 13 Dateien aus data/ (12 CSV-Dateien und data/data-dictionary.md) an einen Chat im Projekt, nicht ans Projektwissen (bis zu 20 Dateien je Chat). Oder bau sivec.db mit python3 tools/build_db.py und verbinde sie nur lesend über DBHub 2.1.0 mit tools/dbhub.toml, die readonly = true setzt (CONNECT.md; braucht Node.js 22.5 oder neuer). Nie --dsn allein, diese Verbindung kann schreiben. Dann schick prompts/setup.md.",
      "Die fünf Schritte: Schick prompts/step1.md bis prompts/step5.md, einen nach dem anderen. Vor jeder Abfrage schreibt Claude auf, was die Daten zeigen müssten und welche Zahl einen Verdacht ausschließen würde. Häng danach die 4 Transkripte aus notes/ an und schick prompts/meetings.md.",
      "Mit der Lösung vergleichen: Prüf jede Antwort in answers/expected.json. Lauf ohne Kurierdaten: Häng prompts/withheld-data-dictionary.md und nur die CSV-Dateien an, die es nennt, und schick prompts/withheld.md.",
      "Der Morgen-Check: python3 tools/build_db.py, dann python3 tools/daily_digest.py --as-of 2026-11-04 (Windows: py statt python3, nicht getestet). SCHEDULING.md beschreibt den Zeitplan und den Alarm; bei einem Alarm folgt Claude prompts/on-alert.md und liest dabei zuerst known-causes.md.",
      "Dein eigener Morgen-Check: Öffne einen neuen Chat im Projekt und schick prompts/own-morning-check.md. Beschreib deine Quellen in Worten, nie mit Daten; CONNECT.md zeigt die Wege zu deinen eigenen Daten.",
    ],
    fictionalNote:
      "Sivec Outdoor, jede Bestellung, jedes Ticket, jedes Transkript und jede E-Mail-Adresse im Kit sind erfunden. Keine Rechts- und keine Logistikberatung.",
    contents: [
      { name: "START-HERE.md", description: "Sieben Schritte, in dieser Reihenfolge." },
      { name: "project-instructions.md", description: "Die drei Regeln für Claude." },
      { name: "known-causes.md", description: "Bestätigte Ursachen, die Claude zuerst liest." },
      { name: "CHANGELOG.md", description: "Was sich wann geändert hat." },
      { name: "METHODS.md", description: "Acht Methoden, ihre Regeln und der Skill." },
      { name: "SCHEDULING.md", description: "Morgen-Check planen, Alarm an Claude geben." },
      { name: "CONNECT.md", description: "Zwei Wege, wie Claude an deine Daten kommt." },
      { name: "sources-2026-11-30.md", description: "Jede Quelle mit Datum und Link." },
      { name: "data/", description: "Zwölf Tabellen und das Datenwörterbuch." },
      { name: "notes/", description: "Vier erfundene Besprechungstranskripte, Rollen statt Namen." },
      { name: "prompts/", description: "Start, fünf Schritte, meetings.md, on-alert.md, own-morning-check.md und mehr." },
      { name: "answers/", description: "Die Lösung, als Text und als SQL." },
      { name: "tools/", description: "Skripte, dbhub.toml und eine Werbe-API zum Üben." },
      { name: "samples/", description: "Fünf fertige Morgenberichte, zwei mit Datenlücke." },
      { name: "outbox/", description: "Hier legt der Morgen-Check seine E-Mails ab." },
    ],
  },
  en: {
    fileName: "sivec-rca-kit.zip",
    title: "The root cause analysis kit",
    lead: "The kit holds twelve invented tables, four transcripts, five step prompts, a file of known causes and a morning check. Before each query, Claude says what the data must show.",
    stats: [
      { value: "12", label: "tables" },
      { value: "5", label: "steps" },
      { value: "3", label: "rules for Claude" },
    ],
    rulesHeading: "Three rules for Claude",
    rules: [
      "Use only the files in this chat and in the project knowledge, or `sivec.db`. If the answer needs a file that is missing, say which one.",
      "Before any query, write what the data must show if the suspect is right, and one number that would rule it out.",
      "For every claim give the table, the query and the number, and a verdict: supported, refuted, small or undecided.",
    ],
    rulesShort: [
      "Only the files in the chat, the project knowledge or sivec.db.",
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
        note: "Austria stays covered until Claude has written its prediction in step 5.",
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
        input: "prompts/step5.md and data/courier_services.csv.",
        action: "Claude writes the prediction for Austria before it uncovers the orders.",
        output: "You see whether the prediction holds. Then Claude asks why five times.",
        line: { text: "Austria drops from", result: "9 November 2026" },
        note: "The Netherlands stays level. Then Claude reads the transcripts, and you start the morning check.",
      },
    ],
    labels: { result: "In the kit's answer key" },
    howTo:
      "You need Claude on any plan with code execution (already on from Free to Ultra; on Team and Enterprise your organization decides) and Python 3.9 or newer for the morning check. The files go to Anthropic. You need no database connection over MCP and no schedule for the search; CONNECT.md and SCHEDULING.md describe both with their dates.",
    setup: [
      "Project and instructions: create a Claude project (on every plan, Free up to 5 projects) and paste the text of project-instructions.md as its instructions. Add known-causes.md to the project knowledge. Code execution is already on from Free to Ultra; check that it is on under Settings, Capabilities (as of 30 Nov 2026). All data in the kit is invented; never attach your own customer data.",
      "The skill, if you like: download ursachen-pruefen.zip from loehrning.ai/skills/ursachen-pruefen.zip and turn it on under claude.ai/customize/skills (steps in METHODS.md). The prompts work without it.",
      "The data, as CSV or over MCP: attach the 13 files from data/ (12 CSV files plus data/data-dictionary.md) to a chat in the project, not to the project knowledge (up to 20 files per chat). Or build sivec.db with python3 tools/build_db.py and connect it read only through DBHub 2.1.0 with tools/dbhub.toml, which sets readonly = true (CONNECT.md; needs Node.js 22.5 or later). Never --dsn alone: that connection can write. Then send prompts/setup.md.",
      "The five steps: send prompts/step1.md to prompts/step5.md, one at a time. Before each query Claude writes down what the data must show and which number would rule a suspect out. Then attach the 4 transcripts from notes/ and send prompts/meetings.md.",
      "Compare with the answer key: check each answer in answers/expected.json. Run without courier data: attach prompts/withheld-data-dictionary.md and only the CSV files it names, then send prompts/withheld.md.",
      "The morning check: python3 tools/build_db.py, then python3 tools/daily_digest.py --as-of 2026-11-04 (Windows: py instead of python3, not tested). SCHEDULING.md describes the schedule and the alert; on an alert Claude follows prompts/on-alert.md and reads known-causes.md first.",
      "Your own morning check: open a new chat in the project and send prompts/own-morning-check.md. Describe your sources in words, never with data; CONNECT.md shows the ways to your own data.",
    ],
    fictionalNote:
      "Sivec Outdoor, every order, every ticket, every transcript and every e-mail address in the kit are invented. No legal and no logistics advice.",
    contents: [
      { name: "START-HERE.md", description: "Seven steps, in this order." },
      { name: "project-instructions.md", description: "The three rules for Claude." },
      { name: "known-causes.md", description: "Confirmed causes that Claude reads first." },
      { name: "CHANGELOG.md", description: "What changed and when." },
      { name: "METHODS.md", description: "Eight methods, their rules and the skill." },
      { name: "SCHEDULING.md", description: "Schedule the morning check, hand alerts to Claude." },
      { name: "CONNECT.md", description: "Two ways for Claude to reach your data." },
      { name: "sources-2026-11-30.md", description: "Every source with date and link." },
      { name: "data/", description: "Twelve tables and the data dictionary." },
      { name: "notes/", description: "Four invented meeting transcripts, roles instead of names." },
      { name: "prompts/", description: "Setup, five steps, meetings.md, on-alert.md, own-morning-check.md and more." },
      { name: "answers/", description: "The answer key, as text and as SQL." },
      { name: "tools/", description: "Scripts, dbhub.toml and a practice ads API." },
      { name: "samples/", description: "Five morning reports, two with a data gap." },
      { name: "outbox/", description: "Where the morning check puts its e-mails." },
    ],
  },
};
