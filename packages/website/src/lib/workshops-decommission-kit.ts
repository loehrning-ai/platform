import type { Locale } from "./i18n/locale";
import type { WorkshopKit } from "./workshop-kit";

/**
 * The kit block of workshop 09 (the page /workshops/betrieb-kosten-stilllegung/kit).
 * Every number is a structural count of the zip (text files, steps, rules) or a line of answers/expected.json that
 * the room checks; the generated figures of the case (the cost per active person, the amount that keeps running after
 * a pause, the ids of the actions) are never typed here, because nobody types a number twice. A step's line is
 * therefore a name the kit fixes (the app, the action, the order) or a room line without a generated figure.
 * workshops-decommission.test.ts checks this block against the built zips, so a file that moves in the kit fails there
 * until it is edited here. The three rules are the three numbered lines of project-instructions.md, word for word;
 * the setup is the order of START-HERE.md. The kit's data files are the same in both editions (the same bytes under
 * the same names); its prose and prompts follow the page's language. The kit is a Claude project:
 * project-instructions.md goes in as the instructions, the files of workspace/ are uploaded, and answers/ stays with
 * the person. Claude never runs anything for real.
 */
export const DECOMMISSION_KIT: Readonly<Record<Locale, WorkshopKit>> = {
  de: {
    fileName: "birkenhof-close-kit-de.zip",
    title: "Das Kit zum Stilllegen",
    lead: "Im Kit liegen acht erfundene Apps mit Rechnung, Nutzung und Inventar, zwölf Aktionen, 14 Stilllegungsschritte, zwei Konfigurationen und sechs kurze Prompts. Du legst ein Claude-Projekt an und lädst die Dateien hoch.",
    stats: [
      { value: "23", label: "Textdateien" },
      { value: "5", label: "Schritte" },
      { value: "3", label: "Regeln für Claude" },
    ],
    rulesHeading: "So bindest du Claude",
    rules: [
      "Du liest, rechnest und schreibst Vorschläge. Du führst nichts aus. Lesen und umkehrbare Änderungen darf ein Skript erledigen, wenn eine Person Ja sagt. Löschen, Zugriffsänderungen und alles, was Personendaten bewegt oder eine Identitätsprüfung braucht, macht eine Person, mit einem Skript mit Probelauf, fester Namensliste und getippter Bestätigung.",
      "Jede Aktion bekommt drei Zeilen: `Ändert:`, `Zurück:` (oder \"keiner\"), `Prüfe:`. Vor jedem Entfernen sicherst du den Wert zum Wiederanlegen.",
      "Du liest keine Zeilen mit Personendaten; ein Wiederherstellungstest meldet nur Zahlen. Bei Rechtsfragen sagst du: Prüfe mit deiner Rechtsberatung. Entscheiden die Dateien nicht, stellst du eine Frage und rätst keine Zahl.",
    ],
    rulesShort: [
      "Du schlägst vor, eine Person führt aus.",
      "Drei Zeilen pro Aktion: Ändert, Zurück, Prüfe.",
      "Nur Zahlen, nie Zeilen mit Personendaten.",
    ],
    stepsHeading: "Fünf Schritte, eine Zeile zum Prüfen",
    steps: [
      {
        tag: "Schritt 1",
        title: "Kosten pro aktiver Person",
        input: "prompts/step1.md, mit bill.csv und usage.csv.",
        action: "Claude rechnet pro App die Summe, die Kosten pro aktiver Person und pro Konto und trennt fixe von variablen Zeilen.",
        output: "Eine Tabelle, sortiert nach Kosten pro aktiver Person, darunter die Summen fix und variabel.",
        line: { text: "Teuerste App pro aktiver Person:", result: "messeplaner" },
        note: "Bereits bezahlt ist kein Grund zu behalten. Zeilen für Team und Gemeinsames verteilst du nicht.",
      },
      {
        tag: "Schritt 2",
        title: "Behalten, pausieren, stilllegen",
        input: "prompts/step2.md, mit inventory.json und der Tabelle aus Schritt 1.",
        action: "Claude entscheidet pro App mit einer Zahl und einer Abhängigkeit und sagt, was nach dem Pausieren weiterläuft.",
        output: "Sechs Apps behalten, eine pausieren, eine stilllegen. Datenbank, Speicher und Mails laufen nach dem Pausieren weiter.",
        line: { text: "Pausieren · stilllegen:", result: "kursanmeldung · messeplaner" },
        note: "Pausieren stoppt nur das Webprojekt. Der geplante Job mailt weiter.",
      },
      {
        tag: "Schritt 3",
        title: "Schadensradius",
        input: "prompts/step3.md, mit actions.csv.",
        action: "Claude ordnet zwölf Aktionen vier Ringen zu und markiert, was nur eine Person ausführt. Nichts läuft echt.",
        output: "Vier lesen, vier umkehrbar ändern, zwei löschen, zwei Zugriff ändern. Sechs Aktionen für eine Person.",
        line: { text: "Liest nur und braucht trotzdem eine Person:", result: "Datenbank von messeplaner verschlüsselt exportieren" },
        note: "Der Export bewegt Personendaten. Regel 1 der Projektanweisungen gilt auch beim Lesen.",
      },
      {
        tag: "Schritt 4",
        title: "Reihenfolge und Rückweg",
        input: "prompts/step4.md, mit steps-shuffled.txt und inventory.json.",
        action: "Claude ordnet die gemischten Stilllegungsschritte, prüft sie gegen das Inventar und schreibt zu jedem markierten den Rückweg.",
        output: "Eine Liste von Kennungen. Im Terminal prüft answers/check-order.sh sie und nennt das Paar, das falsch steht.",
        line: { text: "CNAME entfernen oder Webprojekt löschen?", result: "CNAME entfernen kommt zuerst" },
        note: "Die gelöschte Datenbank hat keinen Rückweg. In der Liste steht dort „keiner“.",
      },
      {
        tag: "Schritt 5",
        title: "Läuft, was im Repo steht?",
        input: "prompts/step5.md, mit live-config.json, repo-config.json und heartbeat.csv.",
        action: "Claude listet jeden Unterschied zwischen live und Repo und sagt, welcher zählt. Es ändert nichts.",
        output: "Sieben Unterschiede, zwei zählen: die Liste der Apps und die Datei des ersten Schritts.",
        line: { text: "Unterschiede, die zählen:", result: "2 von 7" },
        note: "Formatierung und Reihenfolge der Schlüssel zählen nicht. Der Bericht kam trotzdem jeden Morgen.",
      },
    ],
    labels: { result: "Zeile in expected.json" },
    howTo:
      "Dateien und Antworten gehen an Anthropic. Eigene Apps kommen nur als Zahlen hinein.",
    setup: [
      "Projekt einrichten: Lege in Claude ein Projekt an und füge project-instructions.md als Anweisungen ein.",
      "Dateien hochladen: Lade die Dateien aus workspace/ ins Projektwissen. answers/ bleibt bei dir.",
      "Fünf Schritte: Schreib vorher eine Zeile auf Papier, schick den Prompt aus prompts/ und prüf gegen answers/expected.json und answers/ANSWERS.md.",
    ],
    fictionalNote: "Die Firma und alle Daten im Kit sind erfunden. Keine Rechtsberatung.",
    contents: [
      { name: "START-HERE.md", description: "Projekt einrichten, fünf Schritte, selbst prüfen." },
      { name: "YOUR-APPS.md", description: "Dasselbe für deine eigenen Apps." },
      { name: "CHANGELOG.md", description: "Was sich wann geändert hat." },
      { name: "project-instructions.md", description: "Die Anweisungen für dein Claude-Projekt." },
      { name: "prompts/", description: "Fünf Schritt-Prompts und einer für deine Apps." },
      { name: "answers/", description: "Lösung und Prüfzeilen, nicht ins Projekt laden." },
      { name: "workspace/", description: "Die Dateien, die du ins Projekt lädst." },
    ],
  },
  en: {
    fileName: "birkenhof-close-kit.zip",
    title: "The decommissioning kit",
    lead: "The kit holds eight invented apps with bill, usage and inventory, twelve actions, 14 shutdown steps, two configurations and six short prompts. You create a Claude project and upload the files.",
    stats: [
      { value: "23", label: "text files" },
      { value: "5", label: "steps" },
      { value: "3", label: "rules for Claude" },
    ],
    rulesHeading: "How you bind Claude",
    rules: [
      "You read, calculate and write proposals. You carry nothing out. Reads and reversible changes may run as a script once a person says yes. Deleting, access changes and anything that moves personal data or needs an identity check is done by a person, with a script with a dry run, a fixed list of names and a typed confirmation.",
      "Every action gets three lines: `Changes:`, `Back:` (or \"none\"), `Check:`. Before every removal you save the value needed to add it again.",
      "You read no rows with personal data; a restore test reports counts only. On legal questions you say: Check with your legal advisor. If the files do not decide, you ask a question and do not guess a number.",
    ],
    rulesShort: [
      "You propose, a person carries out.",
      "Three lines per action: Changes, Back, Check.",
      "Counts only, never rows with personal data.",
    ],
    stepsHeading: "Five steps, one line to check",
    steps: [
      {
        tag: "Step 1",
        title: "Cost per active person",
        input: "prompts/step1.md, with bill.csv and usage.csv.",
        action: "Claude works out the sum, the cost per active person and per account for each app and separates fixed from variable lines.",
        output: "A table sorted by cost per active person, with the fixed and variable totals below it.",
        line: { text: "Most expensive app per active person:", result: "messeplaner" },
        note: "Already paid for is no reason to keep it. You do not spread the team and shared lines.",
      },
      {
        tag: "Step 2",
        title: "Keep, pause, decommission",
        input: "prompts/step2.md, with inventory.json and the table from step 1.",
        action: "Claude decides for each app with one number and one dependency and says what keeps running after a pause.",
        output: "Keep six apps, pause one, decommission one. Database, storage and mails keep running after the pause.",
        line: { text: "Pause · decommission:", result: "kursanmeldung · messeplaner" },
        note: "Pausing stops only the web project. The scheduled job keeps mailing.",
      },
      {
        tag: "Step 3",
        title: "Damage radius",
        input: "prompts/step3.md, with actions.csv.",
        action: "Claude puts twelve actions into four rings and marks what only a person carries out. Nothing runs for real.",
        output: "Four read, four reversible change, two delete, two access change. Six actions for a person.",
        line: { text: "Only reads and still needs a person:", result: "Export the database of messeplaner, encrypted" },
        note: "The export moves personal data. Rule 1 of the project instructions holds for reading too.",
      },
      {
        tag: "Step 4",
        title: "Order and way back",
        input: "prompts/step4.md, with steps-shuffled.txt and inventory.json.",
        action: "Claude orders the shuffled shutdown steps, checks them against the inventory and writes the way back for each marked one.",
        output: "A list of ids. In a terminal, answers/check-order.sh checks it and names the pair in the wrong order.",
        line: { text: "Remove the CNAME or delete the web project?", result: "removing the CNAME comes first" },
        note: "The deleted database has no way back. The list says \"none\" there.",
      },
      {
        tag: "Step 5",
        title: "Does what runs match the repo?",
        input: "prompts/step5.md, with live-config.json, repo-config.json and heartbeat.csv.",
        action: "Claude lists every difference between live and repo and says which ones count. It changes nothing.",
        output: "Seven differences, two matter: the list of apps and the file of the first step.",
        line: { text: "Differences that matter:", result: "2 of 7" },
        note: "Formatting and key order do not count. The report still came every morning.",
      },
    ],
    labels: { result: "Line in expected.json" },
    howTo:
      "Files and answers go to Anthropic. Your own apps go in only as counts.",
    setup: [
      "Set up the project: Create a project in Claude and paste project-instructions.md as its instructions.",
      "Upload the files: Add the files of workspace/ to the project knowledge. answers/ stays with you.",
      "Five steps: Write one line on paper first, send the prompt from prompts/ and check against answers/expected.json and answers/ANSWERS.md.",
    ],
    fictionalNote: "The company and all data in the kit are invented. Not legal advice.",
    contents: [
      { name: "START-HERE.md", description: "Set up the project, five steps, check yourself." },
      { name: "YOUR-APPS.md", description: "The same for your own apps." },
      { name: "CHANGELOG.md", description: "What changed and when." },
      { name: "project-instructions.md", description: "The instructions for your Claude project." },
      { name: "prompts/", description: "Five step prompts and one for your apps." },
      { name: "answers/", description: "Answer key and check lines, not for the project." },
      { name: "workspace/", description: "The files you upload to the project." },
    ],
  },
};
