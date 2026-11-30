import type { Locale } from "./i18n/locale";
import type { WorkshopKit } from "./workshop-kit";

/**
 * The kit block of workshop 07 (the page /workshops/ursachen-mit-ki-finden/kit).
 * Every date below is a fixed constant of the kit's plan (the first low day, the first change after
 * it, the day Austria must fall); every other figure is a structural count of the zip (tables, steps,
 * rules, files in data/). workshops-root-cause.test.ts checks this block against the built zips and
 * their answers/expected.json, so a figure that moves in the kit fails there until it is edited here.
 * The rules are the three lines of project-instructions.md, word for word. The kit's business files
 * are English in both editions; its prose, prompts and paper sheets follow the page's language.
 */
export const ROOT_CAUSE_KIT: Readonly<Record<Locale, WorkshopKit>> = {
  de: {
    fileName: "sivec-rca-kit-de.zip",
    title: "Das Kit zur Ursachenanalyse",
    lead: "Zwölf erfundene Tabellen, vier Besprechungstranskripte, fünf Schritte und ein Digest, der jeden Morgen zuerst die Datenlage meldet. Du schreibst jede Vorhersage auf, bevor Claude abfragt.",
    stats: [
      { value: "12", label: "Tabellen" },
      { value: "5", label: "Schritte" },
      { value: "3", label: "Regeln für Claude" },
    ],
    rulesHeading: "Drei Regeln für Claude",
    rules: [
      "Nutze nur die Dateien in diesem Chat. Braucht die Antwort eine Datei, die fehlt, sag, welche.",
      "Schreib vor jeder Abfrage auf, was die Daten zeigen müssen, wenn der Verdacht stimmt, und eine Zahl, die ihn widerlegen würde.",
      "Gib zu jeder Aussage Tabelle, Abfrage und Zahl an und ein Urteil: gestützt, widerlegt, klein oder offen.",
    ],
    rulesShort: [
      "Nur die Dateien im Chat. Fehlt eine, sag welche.",
      "Erst aufschreiben, was die Daten zeigen müssen, und eine Zahl, die widerlegt.",
      "Jede Aussage mit Tabelle, Abfrage, Zahl und Urteil.",
    ],
    stepsHeading: "Fünf Schritte, ein Beweis",
    steps: [
      {
        tag: "Schritt 1",
        title: "Rahmen setzen",
        input: "data/ mit 13 Dateien und prompts/step1.md.",
        action: "Claude schreibt das Problem in vier Angaben und eine Ist-/Ist-nicht-Tabelle.",
        output: "Der erste tiefe Tag und was gleich blieb.",
        line: { text: "Deutschland fällt ab dem", result: "2.11.2026" },
        note: "Österreich bleibt versiegelt, bis du deine Vorhersage aufgeschrieben hast.",
      },
      {
        tag: "Schritt 2",
        title: "Zeitachse bauen",
        input: "data/change_log.csv und prompts/step2.md.",
        action: "Claude listet jede Änderung mit Datum, die älteste zuerst.",
        output: "Was vor dem tiefen Tag kam und was danach.",
        line: { text: "Erste Änderung nach dem tiefen Tag:", result: "3.11.2026" },
        note: "Nur diese Tabelle, noch keine Ursache. Das Datum zählt.",
      },
      {
        tag: "Schritt 3",
        title: "Verdächtige aufschreiben",
        input: "prompts/step3.md und paper/rca-sheet.md.",
        action: "Claude ordnet fünf Verdächtige in ein Ishikawa-Diagramm. Es läuft keine Abfrage.",
        output: "Je Verdacht: was die Daten zeigen müssen und eine Zahl, die ihn widerlegt.",
        note: "Deine eigene Vorhersage steht vorher auf dem Bogen.",
      },
      {
        tag: "Schritt 4",
        title: "Testen und verbinden",
        input: "prompts/step4.md.",
        action: "Claude fragt jeden Verdacht mit SQL ab und ordnet die verlorenen Bestellungen als Pareto.",
        output: "Ein Urteil je Verdacht, mit Abfrage und Zahl.",
        note: "Zwei Quellen zusammen zeigen, was keine allein zeigt.",
      },
      {
        tag: "Schritt 5",
        title: "Vorhersage prüfen",
        input: "prompts/step5.md und data/courier_services.csv.",
        action: "Claude schreibt die Vorhersage für Österreich, bevor es die Bestellungen öffnet.",
        output: "Die Vorhersage hält oder nicht, dazu fünf Warum.",
        line: { text: "Österreich fällt ab dem", result: "9.11.2026" },
        note: "Die Niederlande bleiben gleich. Danach: Transkripte lesen, Digest starten.",
      },
    ],
    labels: { result: "Lösung im Kit" },
    howTo:
      "Du brauchst Claude in jedem Tarif mit eingeschalteter Codeausführung (bei Team und Enterprise schaltet die Organisation sie ein) und Python 3.9 oder neuer für den Digest. Die Dateien gehen dabei an Anthropic. Einen Datenbank-Connector und einen Zeitplan brauchst du dafür nicht; CONNECT.md nennt beide Wege mit Datum.",
    setup: [
      "Schalte in Claude die Codeausführung ein (Einstellungen, Funktionen; Stand 29.11.2026) und öffne einen neuen Chat. Füg den Text von project-instructions.md als erste Nachricht ein.",
      "Häng die 13 Dateien aus data/ an (12 CSV-Dateien und data/data-dictionary.md) und schick prompts/setup.md.",
      "Schick dann prompts/step1.md bis prompts/step5.md. Schreib vor jedem Schritt deine Vorhersage auf paper/rca-sheet.md. Öffne paper/transfer-sheet.md und samples/ erst nach Schritt 5; dann häng die 4 Transkripte aus notes/ an und schick prompts/meetings.md.",
      "Prüf jede Antwort an der Zeile in answers/expected.json, die der Bogen nennt.",
      "Danach: python3 tools/build_db.py, dann python3 tools/daily_digest.py --as-of 2026-11-04. Planen und Alarm stehen in SCHEDULING.md, der Weg zu deinen Daten in CONNECT.md, dein Bogen dafür ist paper/strata-plan.md.",
    ],
    fictionalNote:
      "Sivec Outdoor, jede Bestellung, jedes Ticket, jedes Transkript und jede E-Mail-Adresse im Kit sind erfunden. Keine Rechts- und keine Logistikberatung.",
    contents: [
      { name: "START-HERE.md", description: "Fünf Zeilen, in dieser Reihenfolge." },
      { name: "project-instructions.md", description: "Die drei Regeln für Claude." },
      { name: "CHANGELOG.md", description: "Was sich wann geändert hat." },
      { name: "METHODS.md", description: "Acht Werkzeuge, ihre Regeln und der Skill." },
      { name: "SCHEDULING.md", description: "Digest planen, Alarm an Claude geben." },
      { name: "CONNECT.md", description: "Claude anschließen: Dateien, Connector, Zeitplan." },
      { name: "sources-2026-11-29.md", description: "Jede Quelle mit Datum und Link." },
      { name: "data/", description: "Zwölf Tabellen und das Datenwörterbuch." },
      { name: "notes/", description: "Vier erfundene Besprechungstranskripte, Rollen statt Namen." },
      { name: "prompts/", description: "Setup, fünf Schritte, meetings.md, on-alert.md, Zusatzaufgaben." },
      { name: "paper/", description: "Vier Bögen, darunter strata-plan.md für deine Firma." },
      { name: "answers/", description: "Lösungsschlüssel, Prosa und SQL." },
      { name: "tools/", description: "Datenbank bauen, Digest schreiben, Mock-API." },
      { name: "samples/", description: "Fünf fertige Digests, zwei mit Datenlücke." },
      { name: "outbox/", description: "Hier legt der Digest seine Mails ab." },
    ],
  },
  en: {
    fileName: "sivec-rca-kit.zip",
    title: "The root cause kit",
    lead: "Twelve invented tables, four meeting transcripts, five steps and a digest that reports data health first, every morning. You write down each prediction before Claude queries.",
    stats: [
      { value: "12", label: "tables" },
      { value: "5", label: "steps" },
      { value: "3", label: "rules for Claude" },
    ],
    rulesHeading: "Three rules for Claude",
    rules: [
      "Use only the files in this chat. If the answer needs a file that is missing, say which one.",
      "Before any query, write what the data must show if the suspect is right, and one number that would prove it wrong.",
      "For every claim give the table, the query and the number, and a verdict: supported, refuted, small or undecided.",
    ],
    rulesShort: [
      "Only the files in the chat. If one is missing, say which.",
      "Write down what the data must show, and one number that refutes it.",
      "Every claim with table, query, number and verdict.",
    ],
    stepsHeading: "Five steps, one proof",
    steps: [
      {
        tag: "Step 1",
        title: "Set the frame",
        input: "data/ with 13 files and prompts/step1.md.",
        action: "Claude writes the problem in four facts and an is/is-not table.",
        output: "The first low day and what stayed the same.",
        line: { text: "Germany falls from", result: "2 November 2026" },
        note: "Austria stays sealed until you have written down your prediction.",
      },
      {
        tag: "Step 2",
        title: "Build the timeline",
        input: "data/change_log.csv and prompts/step2.md.",
        action: "Claude lists every change with its date, oldest first.",
        output: "What came before the low day and what came after.",
        line: { text: "First change after the low day:", result: "3 November 2026" },
        note: "This table only, no cause yet. The date counts.",
      },
      {
        tag: "Step 3",
        title: "Write down the suspects",
        input: "prompts/step3.md and paper/rca-sheet.md.",
        action: "Claude puts five suspects on an Ishikawa diagram. No query runs.",
        output: "Per suspect: what the data must show and one number that refutes it.",
        note: "Your own prediction goes on the sheet first.",
      },
      {
        tag: "Step 4",
        title: "Test and join",
        input: "prompts/step4.md.",
        action: "Claude queries every suspect with SQL and ranks the lost orders as a Pareto.",
        output: "One verdict per suspect, with query and number.",
        note: "Two sources together show what neither shows alone.",
      },
      {
        tag: "Step 5",
        title: "Check the prediction",
        input: "prompts/step5.md and data/courier_services.csv.",
        action: "Claude writes the prediction for Austria before it opens the orders.",
        output: "The prediction holds or not, plus five whys.",
        line: { text: "Austria falls from", result: "9 November 2026" },
        note: "The Netherlands stays level. Then: read the transcripts, start the digest.",
      },
    ],
    labels: { result: "Answer in the kit" },
    howTo:
      "You need Claude on any plan with code execution switched on (on Team and Enterprise your organization's owner switches it on), and Python 3.9 or newer for the digest. The files go to Anthropic. You need no database connector and no schedule for this; CONNECT.md names both ways with their dates.",
    setup: [
      "Switch on code execution in Claude (Settings, Capabilities; as of 29 Nov 2026) and open a new chat. Paste the text of project-instructions.md as your first message.",
      "Attach the 13 files from data/ (12 CSV files plus data/data-dictionary.md) and send prompts/setup.md.",
      "Then send prompts/step1.md to prompts/step5.md. Before each step, write your prediction on paper/rca-sheet.md. Open paper/transfer-sheet.md and samples/ only after step 5; then attach the 4 transcripts from notes/ and send prompts/meetings.md.",
      "Check every answer against the line in answers/expected.json that the sheet names.",
      "Then: python3 tools/build_db.py, then python3 tools/daily_digest.py --as-of 2026-11-04. Scheduling and the alarm are in SCHEDULING.md, the way to your own data in CONNECT.md, and your sheet for it is paper/strata-plan.md.",
    ],
    fictionalNote:
      "Sivec Outdoor, every order, every ticket, every transcript and every e-mail address in the kit are invented. No legal and no logistics advice.",
    contents: [
      { name: "START-HERE.md", description: "Five lines, in this order." },
      { name: "project-instructions.md", description: "The three rules for Claude." },
      { name: "CHANGELOG.md", description: "What changed and when." },
      { name: "METHODS.md", description: "Eight tools, their rules and the skill." },
      { name: "SCHEDULING.md", description: "Schedule the digest, hand alarms to Claude." },
      { name: "CONNECT.md", description: "Connect Claude: files, connector, schedule." },
      { name: "sources-2026-11-29.md", description: "Every source with date and link." },
      { name: "data/", description: "Twelve tables and the data dictionary." },
      { name: "notes/", description: "Four invented meeting transcripts, roles instead of names." },
      { name: "prompts/", description: "Setup, five steps, meetings.md, on-alert.md, extra tasks." },
      { name: "paper/", description: "Four sheets, including strata-plan.md for your firm." },
      { name: "answers/", description: "Answer key, prose and SQL." },
      { name: "tools/", description: "Build the database, write the digest, mock API." },
      { name: "samples/", description: "Five digests, two with a data gap." },
      { name: "outbox/", description: "Where the digest puts its mails." },
    ],
  },
};
