import type { Locale } from "./i18n/locale";
import type { WorkshopKit } from "./workshop-kit";

/**
 * The kit block of workshop 08 (the page /workshops/apps-mit-claude-ausliefern/kit).
 * Every number is a structural count of the zip (text files, steps, sections) or a line of answers/expected.json that
 * the room checks; the generated figures of the case (the commit, the hour of the false green, the thresholds) are
 * never typed here, because nobody types a number twice. workshops-app-operations.test.ts checks this block against
 * the built zips, so a file that moves in the kit fails there until it is edited here. The six rules are the six
 * sections of project-instructions.md, each with its first line word for word; the setup is the order of START-HERE.md.
 * The kit's data files are the same in both editions (the same bytes under the same names); its prose and prompts follow
 * the page's language. The kit is a Claude project: project-instructions.md goes in as the instructions, the files of
 * workspace/ are uploaded, and answers/ stays with the person. Claude never runs apply.sh for real.
 */
export const APP_OPERATIONS_KIT: Readonly<Record<Locale, WorkshopKit>> = {
  de: {
    fileName: "birkenhof-ship-kit-de.zip",
    title: "Das Kit zum Ausliefern",
    lead: "Im Kit liegen vier erfundene Dienste, zwölf Aktionen, zehn Prüfungen, ein 24-Stunden-Protokoll, zwei Skripte und sechs kurze Prompts. Du legst ein Claude-Projekt an und lädst die Dateien hoch.",
    stats: [
      { value: "24", label: "Textdateien" },
      { value: "5", label: "Schritte" },
      { value: "6", label: "Regeln für Claude" },
    ],
    rulesHeading: "So bindest du Claude",
    rules: [
      "Wer was tut: Du schreibst: Skripte, Pläne, Alarmregeln und Checklisten. Eine Person wendet sie an.",
      "Die vier Fragen, bevor etwas rausgeht: Welcher genaue Commit geht raus? Nenne die Commit-ID, nie \"main\".",
      "Die eine blockierende Prüfung: Genau eine Prüfung darf eine Freigabe blockieren. Sie läuft auf dem genauen Head-Commit, dauert höchstens 5 Minuten, ist in höchstens 1 Prozent der Läufe unzuverlässig und deckt den Nutzerweg ab. Jede andere Prüfung ist beratend und läuft nachts. Eine Prüfung auf dem Standard-Branch testet nicht den Commit, der ausgeliefert wird.",
      "Stille ist der Alarm: Jeder Herzschlag hat einen Alarm für die fehlende Zeile: Er löst nach dem 1,5-fachen des Abstands aus. Die App schlägt alle 10 Minuten, der Alarm löst also nach 15 Minuten aus. Der Erinnerungsjob läuft alle 30 Minuten, sein Alarm löst nach 45 Minuten aus. Eine Prüfung hinter einem Login endet auf der Anmeldeseite: Vergleiche den End-Pfad, nicht nur den Statuscode.",
      "Orte und Recht: Nenne eine EU-Region mit Ortsnamen, zum Beispiel Frankfurt oder Paris. Schreibe nie \"default\" und nie nur \"Europa\".",
      "Wenn die Dateien nicht entscheiden: Stelle eine Frage. Rate keine Zahl.",
    ],
    rulesShort: [
      "Wer was tut: Du schreibst, eine Person wendet an.",
      "Die vier Fragen, bevor etwas rausgeht: Nenne die Commit-ID, nie \"main\".",
      "Die eine blockierende Prüfung: Genau eine, auf dem genauen Head-Commit.",
      "Stille ist der Alarm: Eine fehlende Zeile löst den Alarm aus.",
      "Orte und Recht: Nenne eine EU-Region mit Ortsnamen.",
      "Wenn die Dateien nicht entscheiden: Stelle eine Frage.",
    ],
    stepsHeading: "Fünf Schritte, eine Zeile zum Prüfen",
    steps: [
      {
        tag: "Schritt 1",
        title: "Zielkarte",
        input: "prompts/step1.md, mit services.csv.",
        action: "Claude nennt zu jedem Dienst Ziel, Region und Auslöser mit einem Satz Begründung.",
        output: "Das Auftragsboard bekommt einen Container-Dienst, eine ausdrücklich gewählte EU-Region und den geprüften Commit als Auslöser.",
        line: { text: "Ziel, Region, Auslöser:", result: "Container-Dienst · EU-Region ausdrücklich · Auslöser: geprüfter Commit" },
        note: "Schreib vorher auf Papier, was du erwartest. Wer „Region: Standard“ schreibt, liegt falsch.",
      },
      {
        tag: "Schritt 2",
        title: "Freigabe",
        input: "prompts/step2.md, mit actions.csv, apply.sh und verify.sh.",
        action: "Claude sortiert zwölf Aktionen und sagt, was der zweite Lauf von Abschnitt 2 ändert. Nichts läuft echt.",
        output: "Sieben Aktionen allein, fünf erst fragen. Du führst den Abschnitt selbst zweimal aus.",
        line: { text: "Verkehr umlegen und zurückrollen:", result: "beide erst fragen (ändern Laufendes)" },
        note: "Zurückrollen fühlt sich sicher an und ändert doch, was läuft.",
      },
      {
        tag: "Schritt 3",
        title: "Anmeldung",
        input: "prompts/step3.md, mit claims-a.json, claims-b.json und bindings.txt.",
        action: "Claude vergleicht zwei erfundene Token und schreibt neue Bedingungen für sa-deploy und sa-check.",
        output: "Welche Felder gleich sind, welche Workflows heute das Konto übernehmen dürfen und die neue Bedingung.",
        line: { text: "Welcher Workflow darf sa-deploy übernehmen?", result: "release.yml" },
        note: "Kit-Muster, abgeleitet aus dokumentierten Feldern, keine Herstellerempfehlung.",
      },
      {
        tag: "Schritt 4",
        title: "Tor und Rückweg",
        input: "prompts/step4.md, mit checks.csv und deployments.jsonl.txt.",
        action: "Claude wählt die eine blockierende Prüfung und zeigt den Rückweg als kurzes Skript, das nur den Digest ausgibt.",
        output: "Eine blockierende Prüfung, neun beratende, und ein Rückweg auf den letzten Stand mit Verkehr.",
        line: { text: "Welche Prüfung blockiert?", result: "smoke-kopf" },
        note: "Der Rückweg ist eine Umleitung und prüft keine Gesundheit.",
      },
      {
        tag: "Schritt 5",
        title: "Lebt es?",
        input: "prompts/step5.md, mit checks-24h.jsonl.txt.",
        action: "Claude liest das Protokoll, nennt die Stunde des falschen Grüns und schreibt die Alarmregeln.",
        output: "Die Stunde, die Zahl der ausgefallenen Läufe und eine Regel je Fund.",
        note: "Eine fehlende Zeile ist der Alarm. Die Stunde steht in expected.json, nicht hier.",
      },
    ],
    labels: { result: "Zeile in expected.json" },
    howTo: "Alles läuft mit erfundenen Dateien. Du brauchst ein Claude-Konto, einen Texteditor und für Schritt 2 ein Terminal mit sh. Dateien und Antworten gehen an Anthropic. Eigene Dienste kommen nur als Namen und erfundene Beispielzeilen hinein, nie mit Schlüsseln oder Kundendaten.",
    setup: [
      "Projekt einrichten: Lege in Claude ein Projekt an, füge project-instructions.md als Anweisungen ein und lade die Dateien aus workspace/ hoch.",
      "Fünf Schritte durcharbeiten: Schreib vor jedem Schritt eine Zeile auf Papier und schick prompts/step1.md bis prompts/step5.md.",
      "Selbst prüfen: Vergleiche mit der Zeile in answers/expected.json und lies die Antwort in answers/ANSWERS.md.",
    ],
    fictionalNote: "Birkenhof Software UG, jeder Dienst, jede Zeile im Protokoll und jede Adresse im Kit sind erfunden. Keine Rechtsberatung.",
    contents: [
      { name: "START-HERE.md", description: "Projekt einrichten, fünf Schritte, selbst prüfen." },
      { name: "YOUR-SERVICES.md", description: "Dasselbe für deine eigenen Dienste." },
      { name: "CHANGELOG.md", description: "Was sich wann geändert hat." },
      { name: "project-instructions.md", description: "Die Anweisungen für dein Claude-Projekt." },
      { name: "prompts/", description: "Fünf Schritt-Prompts und einer für deine App." },
      { name: "answers/", description: "Lösung und Prüfzeilen, nicht ins Projekt laden." },
      { name: "workspace/", description: "Die Dateien, die du ins Projekt lädst." },
    ],
  },
  en: {
    fileName: "birkenhof-ship-kit.zip",
    title: "The shipping kit",
    lead: "The kit holds four invented services, twelve actions, ten checks, a 24-hour log, two scripts and six short prompts. You create a Claude project and upload the files.",
    stats: [
      { value: "24", label: "text files" },
      { value: "5", label: "steps" },
      { value: "6", label: "rules for Claude" },
    ],
    rulesHeading: "How you bind Claude",
    rules: [
      "Who does what: You write: scripts, plans, alert rules and checklists. A person applies them.",
      "The four questions before anything ships: Which exact commit goes out? Name the commit id, never \"main\".",
      "The one blocking check: Exactly one check may block a release. It runs on the exact head commit, takes at most 5 minutes, is flaky in at most 1 percent of runs and covers the user path. Every other check is advisory and runs nightly. A check on the default branch does not test the commit that ships.",
      "Silence is the alert: Every beat has a missing-row alert: it fires after 1.5 times the interval of the beat. The app beats every 10 minutes, so the alert fires after 15 minutes. The reminder job runs every 30 minutes, so it fires after 45 minutes. A check behind a login ends on the sign-in page: compare the final path, not only the status code.",
      "Places and law: Name an EU region by place, for example Frankfurt or Paris. Never write \"default\" and never only \"Europe\".",
      "When the files do not decide: Ask one question. Do not guess a number.",
    ],
    rulesShort: [
      "Who does what: You write, a person applies.",
      "The four questions before anything ships: Name the commit id, never \"main\".",
      "The one blocking check: Exactly one, on the exact head commit.",
      "Silence is the alert: A missing row triggers the alert.",
      "Places and law: Name an EU region by place.",
      "When the files do not decide: Ask one question.",
    ],
    stepsHeading: "Five steps, one line to check",
    steps: [
      {
        tag: "Step 1",
        title: "Target card",
        input: "prompts/step1.md, with services.csv.",
        action: "Claude names target, region and trigger for each service, with one sentence of reason.",
        output: "The Auftragsboard gets a container service, an explicitly chosen EU region and the checked commit as trigger.",
        line: { text: "Target, region, trigger:", result: "container service · EU region chosen explicitly · trigger: checked commit" },
        note: "Write your guess on paper first. Anyone who writes \"region: default\" is wrong.",
      },
      {
        tag: "Step 2",
        title: "Approval",
        input: "prompts/step2.md, with actions.csv, apply.sh and verify.sh.",
        action: "Claude sorts twelve actions and says what the second run of section 2 changes. Nothing runs for real.",
        output: "Seven actions alone, five ask first. You run the section yourself, twice.",
        line: { text: "Move traffic and roll back:", result: "both ask first (they change what runs)" },
        note: "Rolling back feels safe and still changes what runs.",
      },
      {
        tag: "Step 3",
        title: "Login",
        input: "prompts/step3.md, with claims-a.json, claims-b.json and bindings.txt.",
        action: "Claude compares two invented tokens and writes new conditions for sa-deploy and sa-check.",
        output: "Which fields match, which workflows may take the account today, and the new condition.",
        line: { text: "Which workflow may take sa-deploy?", result: "release.yml" },
        note: "A kit pattern derived from documented fields, not a vendor recommendation.",
      },
      {
        tag: "Step 4",
        title: "Gate and rollback",
        input: "prompts/step4.md, with checks.csv and deployments.jsonl.txt.",
        action: "Claude picks the one blocking check and shows the way back as a short script that only prints the digest.",
        output: "One blocking check, nine advisory, and a way back to the last revision that held traffic.",
        line: { text: "Which check blocks?", result: "smoke-kopf" },
        note: "Rollback is a routing change and checks no health.",
      },
      {
        tag: "Step 5",
        title: "Is it alive?",
        input: "prompts/step5.md, with checks-24h.jsonl.txt.",
        action: "Claude reads the log, names the hour of the false green and writes the alert rules.",
        output: "The hour, the number of missing runs and one rule per finding.",
        note: "A missing row is the alert. The hour is in expected.json, not here.",
      },
    ],
    labels: { result: "Line in expected.json" },
    howTo: "Everything runs on invented files. You need a Claude account, a text editor and, for step 2, a terminal with sh. Files and answers go to Anthropic. Your own services go in only as names and invented example rows, never with keys or customer data.",
    setup: [
      "Set up the project: Create a project in Claude, paste project-instructions.md as its instructions and upload the files of workspace/.",
      "Work through five steps: Write one line on paper before each step and send prompts/step1.md to prompts/step5.md.",
      "Check yourself: Compare with the line in answers/expected.json and read the answer in answers/ANSWERS.md.",
    ],
    fictionalNote: "Birkenhof Software UG, every service, every line in the log and every address in the kit are invented. Not legal advice.",
    contents: [
      { name: "START-HERE.md", description: "Set up the project, five steps, check yourself." },
      { name: "YOUR-SERVICES.md", description: "The same for your own services." },
      { name: "CHANGELOG.md", description: "What changed and when." },
      { name: "project-instructions.md", description: "The instructions for your Claude project." },
      { name: "prompts/", description: "Five step prompts and one for your app." },
      { name: "answers/", description: "Answer key and check lines, not for the project." },
      { name: "workspace/", description: "The files you upload to the project." },
    ],
  },
};
