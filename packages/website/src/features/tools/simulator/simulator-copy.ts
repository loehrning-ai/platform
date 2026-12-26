import type { Locale } from "@/lib/i18n/locale";
import type { StepMode } from "./model";
import type { NoteKind } from "./parse";
import type { PresetId } from "./presets";
import type { AdviceReason, Question } from "./suggest";

/** The words for one case of a workflow. */
export interface CaseWords {
  /** "Ein Angebot" */
  readonly one: string;
  /** "Angebote" */
  readonly many: string;
  /** "Angeboten", after "von". */
  readonly ofMany: string;
}

interface SimulatorCopy {
  readonly head: {
    readonly title: string;
    readonly lead: string;
    readonly choice: string;
    readonly own: string;
    /** The heading of the stage, for screen readers. */
    readonly week: string;
    readonly fromTest: (percent: string) => string;
    readonly brokenLink: string;
  };
  readonly cases: Readonly<Record<PresetId | "other", CaseWords>>;
  readonly result: {
    readonly today: string;
    readonly planned: string;
    readonly tableCaption: string;
    readonly rows: {
      readonly hours: string;
      readonly median: string;
      readonly slow: string;
      readonly wrong: string;
      readonly load: string;
    };
    readonly hours: (value: string) => string;
    readonly perWeek: (value: string) => string;
    readonly load: (name: string, percent: string) => string;
    readonly nobody: string;
    readonly noDuration: string;
    readonly note: string;
    readonly show: string;
    readonly edit: string;
  };
  readonly help: {
    readonly title: string;
    readonly lead: string;
    readonly none: string;
    readonly apply: string;
    readonly applied: (change: string) => string;
    readonly undo: string;
    readonly undone: string;
    readonly ask: (step: string) => string;
    readonly askAction: string;
    readonly advised: string;
  };
  readonly modes: Readonly<Record<StepMode, { readonly name: string; readonly effect: string }>>;
  /** What the chosen mode means for this step, in the cell itself. */
  readonly modeCost: {
    readonly work: (name: string, minutes: string) => string;
    readonly check: (name: string, minutes: string) => string;
    readonly sample: (name: string, percent: string) => string;
    readonly alone: string;
    readonly rule: string;
  };
  readonly editor: {
    readonly title: string;
    readonly lead: string;
    readonly ownTitle: string;
    readonly ownLead: string;
    readonly lines: string;
    readonly linesHint: string;
    readonly placeholder: string;
    readonly somebody: string;
    readonly newStep: string;
    readonly ownName: string;
    readonly line: (n: number) => string;
    readonly notes: Readonly<Record<NoteKind, (value: string) => string>>;
    readonly emptyText: string;
    readonly name: string;
    readonly cases: string;
    readonly casesUnit: string;
    readonly people: string;
    readonly peopleHint: string;
    readonly hoursUnit: string;
    readonly hoursFor: (name: string) => string;
    readonly busy: (minutes: string) => string;
    readonly busyTooMuch: (minutes: string) => string;
    readonly notNeeded: string;
    readonly addPerson: string;
    readonly newPerson: string;
    readonly add: string;
    readonly remove: (name: string) => string;
    readonly removeShort: string;
    readonly modesTitle: string;
    readonly modesLead: string;
    readonly step: string;
    readonly stepName: string;
    readonly who: string;
    readonly minutes: string;
    readonly minutesUnit: string;
    readonly modeOf: (step: string) => string;
    readonly more: string;
    readonly less: string;
    /** Opens a step on a phone, where its fields are folded away. */
    readonly change: string;
    readonly moreOf: (step: string) => string;
    readonly checker: string;
    readonly checkMinutes: string;
    readonly aiErrors: string;
    readonly percentUnit: string;
    readonly good: string;
    readonly goodHint: string;
    readonly addStep: string;
    readonly up: string;
    readonly down: string;
    readonly removeStep: string;
    readonly reset: string;
    readonly start: string;
    readonly startHint: string;
  };
  readonly field: {
    readonly invalid: string;
    readonly range: (min: string, max: string) => string;
  };
  readonly advice: {
    readonly title: string;
    readonly lead: string;
    readonly questions: Readonly<Record<Question, string>>;
    readonly yes: string;
    readonly no: string;
    readonly answered: string;
    readonly result: (mode: string) => string;
    readonly reasons: Readonly<Record<AdviceReason, string>>;
    readonly already: string;
    readonly apply: string;
    readonly again: string;
  };
  readonly interview: {
    readonly title: string;
    readonly lead: string;
    readonly prompt: string;
    readonly copy: string;
    readonly copied: string;
    readonly failed: string;
  };
  readonly assumptions: {
    readonly title: string;
    readonly lead: string;
    readonly personErrors: string;
    readonly personErrorsHint: string;
    readonly caught: string;
    readonly caughtHint: string;
    readonly measure: string;
    readonly samples: string;
    readonly samplesHint: string;
  };
  readonly share: {
    readonly text: string;
    readonly copy: string;
    readonly copied: string;
    readonly failed: string;
  };
  readonly limits: {
    readonly title: string;
    readonly lead: string;
    readonly modelTitle: string;
    readonly model: readonly string[];
    readonly missing: string;
    readonly sourcesTitle: string;
    readonly sources: readonly {
      readonly title: string;
      readonly text: string;
      readonly link: string;
      readonly href: string;
    }[];
    readonly testLink: string;
  };
}

const STUDY = "https://pmc.ncbi.nlm.nih.gov/articles/PMC12022076";
const INVOICES = "https://arxiv.org/html/2509.04469";
const QUEUES = "https://en.wikipedia.org/wiki/Kingman%27s_formula";

export const SIMULATOR_COPY: Readonly<Record<Locale, SimulatorCopy>> = {
  de: {
    head: {
      title: "Wo staut es sich, wenn die KI mitarbeitet?",
      lead: "Du siehst dieselbe Arbeitswoche zweimal, einmal wie heute und einmal mit KI. Nimm ein Beispiel aus der erfundenen Speichenhof GmbH oder schreib deinen eigenen Ablauf auf.",
      choice: "Ablauf wählen",
      own: "Eigener Ablauf",
      week: "Die Arbeitswoche, heute und mit KI",
      fromTest: (percent) => `Aus deinem Test übernommen: Beim Prüfen fallen dir ${percent} Prozent der Fehler auf.`,
      brokenLink: "Dieser Link ist unvollständig, deshalb siehst du ein Beispiel. Lass dir den Link noch einmal schicken.",
    },
    cases: {
      angebot: { one: "Ein Angebot", many: "Angebote", ofMany: "Angeboten" },
      rechnung: { one: "Eine Rechnung", many: "Rechnungen", ofMany: "Rechnungen" },
      reklamation: { one: "Eine Reklamation", many: "Reklamationen", ofMany: "Reklamationen" },
      posteingang: { one: "Eine Mail", many: "Mails", ofMany: "Mails" },
      other: { one: "Ein Fall", many: "Fälle", ofMany: "Fällen" },
    },
    result: {
      today: "Heute",
      planned: "Mit KI",
      tableCaption: "Der Ablauf heute und mit dem Plan, in Zahlen",
      rows: {
        hours: "Arbeitszeit pro Woche",
        median: "Die Hälfte ist fertig nach",
        slow: "Neun von zehn sind fertig nach",
        wrong: "Mit unbemerktem Fehler pro Woche",
        load: "Am stärksten ausgelastet",
      },
      hours: (value) => `${value} Stunden`,
      perWeek: (value) => value,
      load: (name, percent) => `${name}, ${percent}\u00a0%`,
      nobody: "niemand",
      noDuration: "keine feste Dauer",
      note: "Die Dauer zählt nur Arbeitszeit. Ein Arbeitstag hat 8 Stunden.",
      show: "Woche ansehen",
      edit: "Ablauf ändern",
    },
    help: {
      title: "Das hilft hier",
      lead: "Jeden Vorschlag hat das Werkzeug einzeln mit deinen Zahlen durchgespielt.",
      none: "Keine einzelne Änderung bringt hier noch viel.",
      apply: "Übernehmen",
      applied: (change) => `Übernommen: ${change}`,
      undo: "Rückgängig machen",
      undone: "Die Änderung ist zurückgenommen.",
      ask: (step) =>
        `Die meiste Arbeitszeit steckt jetzt in „${step}“. Ob die KI dort mehr übernehmen darf, klären ein paar Fragen mit Ja oder Nein.`,
      askAction: "Fragen beantworten",
      advised: "Das folgt aus deinen Antworten zu diesem Schritt.",
    },
    modes: {
      person: { name: "Ein Mensch", effect: "macht den Schritt von Hand" },
      approve: { name: "KI mit Freigabe", effect: "Ein Mensch prüft jeden Fall" },
      sample: { name: "KI mit Stichproben", effect: "Ein Mensch prüft einen Teil" },
      alone: { name: "KI allein", effect: "Niemand prüft das Ergebnis" },
      rule: { name: "Feste Regel", effect: "Ein Programm rechnet, ohne KI" },
    },
    modeCost: {
      work: (name, minutes) => `${name}, ${minutes} Min`,
      check: (name, minutes) => `${name} prüft, ${minutes} Min`,
      sample: (name, percent) => `${name} prüft ${percent}\u00a0%`,
      alone: "Fehler bleiben drin",
      rule: "keine Arbeitszeit",
    },
    editor: {
      title: "Ändere den Ablauf",
      lead: "Jede Änderung wirkt sofort auf die Woche und auf das Ergebnis.",
      ownTitle: "Schreib deinen Ablauf auf",
      ownLead: "Schätz die Minuten grob. Du kannst alles später ändern.",
      lines: "Die Schritte, einer pro Zeile",
      linesHint: "Was passiert, wer es macht, wie viele Minuten ein Fall dauert. Höchstens acht Schritte.",
      placeholder: "Anfrage lesen, Mehmet, 6 Min\nArtikel suchen, Mehmet, 12 Min\nAngebot freigeben, Jana, 5 Min",
      somebody: "Person A",
      newStep: "Neuer Schritt",
      ownName: "Mein Ablauf",
      line: (n) => `Zeile ${n}`,
      notes: {
        noPerson: (who) => `Hier fehlt, wer es macht. Eingetragen ist ${who}.`,
        noMinutes: (minutes) => `Hier fehlen die Minuten. Gerechnet wird mit ${minutes}.`,
        minutesRaised: (minutes) => `Kürzer als ${minutes} Minuten geht hier nicht.`,
        minutesLowered: (minutes) => `Länger als ${minutes} Minuten geht hier nicht. Teil den Schritt auf.`,
        nameCut: () => "Der Name war zu lang und ist gekürzt.",
        pronoun: (who) => `Schreib statt „${who}“ einen Vornamen, dann lesen sich die Sätze oben richtig.`,
        tooMany: () => "Mehr als acht Schritte passen nicht hinein. Fass kleine Schritte zusammen.",
      },
      emptyText: "Schreib mindestens einen Schritt auf. Bis dahin bleibt der letzte Stand stehen.",
      name: "Name des Ablaufs",
      cases: "Fälle pro Woche",
      casesUnit: "Fälle",
      people: "Wie viel Zeit haben die Leute dafür?",
      peopleHint: "Zähl nur die Stunden am Tag, die für diesen Ablauf wirklich frei sind.",
      hoursUnit: "Std. am Tag",
      hoursFor: (name) => `Stunden am Tag für ${name}`,
      busy: (percent) => `mit KI zu ${percent}\u00a0% ausgelastet`,
      busyTooMuch: (percent) => `mit KI zu ${percent}\u00a0% ausgelastet, das geht nicht auf`,
      notNeeded: "wird mit KI nicht gebraucht",
      addPerson: "Person hinzufügen",
      newPerson: "Vorname",
      add: "Hinzufügen",
      remove: (name) => `${name} entfernen`,
      removeShort: "Entfernen",
      modesTitle: "Wer macht welchen Schritt?",
      modesLead: "Leg für jeden Schritt fest, wie viel die KI übernimmt.",
      step: "Schritt",
      stepName: "Name des Schritts",
      who: "Wer macht es heute?",
      minutes: "Minuten pro Fall",
      minutesUnit: "Min",
      modeOf: (step) => `Wer macht „${step}“?`,
      more: "Details",
      less: "Schließen",
      change: "Ändern",
      moreOf: (step) => `Genaue Angaben zu „${step}“`,
      checker: "Wer prüft?",
      checkMinutes: "Minuten pro Prüfung",
      aiErrors: "Ergebnisse der KI mit Fehler",
      percentUnit: "Prozent",
      good: "Woran siehst du, dass es stimmt?",
      goodHint: "Der Satz kommt in die Prüfliste zum Herunterladen.",
      addStep: "Schritt hinzufügen",
      up: "Nach oben",
      down: "Nach unten",
      removeStep: "Schritt entfernen",
      reset: "Beispiel zurücksetzen",
      start: "Woche ansehen",
      startHint: "Schreib zuerst mindestens einen Schritt auf.",
    },
    field: {
      invalid: "Bitte eine Zahl eingeben.",
      range: (min, max) => `Möglich sind ${min} bis ${max}.`,
    },
    advice: {
      title: "Wer sollte das machen?",
      lead: "Beantworte die Fragen für diesen Schritt, dann bekommst du eine Empfehlung.",
      questions: {
        rule: "Gibt es dafür eine genaue Regel, und sind die Daten immer sauber?",
        judge: "Kann jemand bei euch am Ergebnis erkennen, ob es stimmt?",
        severe: "Würde ein Fehler großen Schaden anrichten, den ihr kaum rückgängig machen könnt?",
        acts: "Wird dabei etwas verschickt, bezahlt, unterschrieben oder gelöscht?",
        tested: "Wäre ein Fehler harmlos, und habt ihr die KI hier schon an eigenen Fällen getestet?",
      },
      yes: "Ja",
      no: "Nein",
      answered: "Deine Antworten",
      result: (mode) => `Hier passt „${mode}“ am besten.`,
      reasons: {
        rule: "Eine genaue Regel rechnet ein gewöhnliches Programm jedes Mal gleich aus. Dafür braucht ihr keine KI.",
        nobodyJudges: "Wenn niemand erkennt, ob das Ergebnis stimmt, kann auch niemand die KI prüfen.",
        severe: "Bei großem Schaden, der bleibt, entscheidet ein Mensch. Die KI kann höchstens die Unterlagen dafür zusammenstellen.",
        acts: "Was verschickt, bezahlt, unterschrieben oder gelöscht ist, holt ihr schwer zurück. Die KI bereitet es vor, und ein Mensch gibt jeden Fall frei.",
        slowCheck: "Einen Fehler könnt ihr hier berichtigen. Das Prüfen dauert aber mehr als halb so lange wie die Arbeit selbst. Macht es zuerst schneller, etwa mit einer Checkliste, und seht euch bis dahin jeden Fall an.",
        fewCases: "Einen Fehler könnt ihr hier berichtigen. Bei weniger als 20 Fällen in der Woche sagen Stichproben aber wenig, deshalb prüft ihr besser jeden Fall.",
        undo: "Einen Fehler könnt ihr hier berichtigen, und das Prüfen geht schnell. Stichproben zeigen euch, ob die Ergebnisse gut bleiben.",
        tested: "Ein Fehler wäre harmlos, und ihr habt getestet. Seht euch trotzdem jede Woche ein paar Fälle an, denn die Ergebnisse können schlechter werden.",
      },
      already: "So habt ihr es schon geplant.",
      apply: "Empfehlung übernehmen",
      again: "Neu beantworten",
    },
    interview: {
      title: "Lass dich von deiner KI befragen",
      lead: "Kopier diesen Text in ChatGPT, Copilot oder eine andere KI. Sie stellt dir Fragen und schreibt am Ende die Zeilen für das Feld oben.",
      prompt: `Hilf mir, einen Ablauf aus meinem Betrieb aufzuschreiben.

Stell mir immer nur eine Frage und warte auf meine Antwort. Finde heraus:
- womit der Ablauf beginnt und woran man merkt, dass er fertig ist
- welche Schritte dazwischen liegen
- wer jeden Schritt macht (nur der Vorname)
- wie viele Minuten der Schritt für einen einzelnen Fall dauert, ohne Wartezeit

Frag nach, wenn in einem Schritt mehrere Arbeiten stecken. Wenn ich eine Zeit nicht kenne, hilf mir beim Schätzen. Denk dir nichts aus. Frag nicht nach Namen von Kunden.

Fass den Ablauf am Ende in höchstens acht Schritten zusammen. Schreib dann nur diese Zeilen und nichts davor oder danach, jede genau in dieser Form:
Schritt, Vorname, Minuten Min

Ein Beispiel:
Anfrage lesen, Mehmet, 6 Min
Artikel suchen, Mehmet, 12 Min`,
      copy: "Text kopieren",
      copied: "Kopiert",
      failed: "Bitte von Hand markieren",
    },
    assumptions: {
      title: "Drei Annahmen, die du ändern kannst",
      lead: "Diese Zahlen sind geschätzt. Miss sie in deiner Firma, bevor du dich darauf verlässt.",
      personErrors: "Fehler bei Arbeit von Hand",
      personErrorsHint: "So oft geht ein Schritt schief, wenn ein Mensch ihn macht.",
      caught: "Fehler, die beim Prüfen auffallen",
      caughtHint: "Der Rest geht durch, auch wenn jemand jeden Fall ansieht.",
      measure: "Mit einem Test selbst messen",
      samples: "Fälle in der Stichprobe",
      samplesHint: "Gilt für alle Schritte, die du auf Stichproben stellst.",
    },
    share: {
      text: "Dein Ablauf steht nur in der Adresse dieser Seite. Er wird nicht gespeichert und nicht verschickt. Mit dem Link kann ihn jemand anderes öffnen.",
      copy: "Link kopieren",
      copied: "Link kopiert",
      failed: "Bitte aus der Adresszeile kopieren",
    },
    limits: {
      title: "Wie das Werkzeug rechnet",
      lead: "Es zeigt, wohin sich die Arbeit verschiebt. Wie lange etwas in deiner Firma wirklich dauert, weißt du erst, wenn du eine Woche lang mitschreibst.",
      modelTitle: "Was in der Woche passiert",
      model: [
        "Jede Woche kommen gleich viele Fälle an, zu zufälligen Zeiten.",
        "Jede Person arbeitet am Tag in zwei Blöcken an dem Ablauf, ab 9 Uhr und ab 13 Uhr. Sie nimmt immer den ältesten Fall und macht eine Sache nach der anderen.",
        "Ein Fall dauert mal kürzer und mal länger, zwischen 40 und 160 Prozent der Minuten, die du einträgst.",
        "Die KI braucht zwei Minuten, egal wie viele Fälle gerade da sind. Eine feste Regel braucht keine Zeit und macht keine Fehler.",
        "Wer einen Fehler der KI bemerkt, macht den Schritt noch einmal von Hand. Was niemand bemerkt, bleibt im Fall.",
        "Die Dauer eines Falls stammt aus 25 Durchläufen von je vier Wochen.",
      ],
      missing: "Nicht mitgerechnet sind Urlaub, Rückfragen bei Kunden, die Kosten der KI und die Zeit, sie einzurichten.",
      sourcesTitle: "Woher die Annahmen kommen",
      sources: [
        {
          title: "Beim Prüfen fallen 40 Prozent der Fehler auf",
          text: "Das ist eine Annahme und bewusst niedrig. In einer kleinen Studie prüften 20 Ärztinnen und Ärzte Nachrichten, die eine KI entworfen hatte. Jeden der eingebauten Fehler übersahen 65 bis 75 Prozent von ihnen.",
          link: "Zur Studie",
          href: STUDY,
        },
        {
          title: "Wie oft sich die KI irrt",
          text: "Das hängt stark von der Aufgabe ab. Beim Auslesen von Rechnungen liegen die Fehlerquoten je nach Modell und Qualität des Scans weit auseinander.",
          link: "Zum Vergleich mit Rechnungen",
          href: INVOICES,
        },
        {
          title: "Warum volle Tage den Stau machen",
          text: "Wer zu 90 Prozent ausgelastet ist, lässt Fälle viel länger warten als jemand mit 60 Prozent. Das gilt für jede Warteschlange, auch ohne KI.",
          link: "Zur Formel, auf Englisch",
          href: QUEUES,
        },
      ],
      testLink: "Miss, wie viele Fehler du selbst bemerkst",
    },
  },
  en: {
    head: {
      title: "Where does work pile up once AI joins in?",
      lead: "You see the same working week twice, once as it is today and once with AI. Take an example from Speichenhof GmbH, an invented firm, or write down your own workflow.",
      choice: "Choose a workflow",
      own: "Your own workflow",
      week: "The working week, today and with AI",
      fromTest: (percent) => `Taken from your test: you notice ${percent} percent of the errors when you check.`,
      brokenLink: "This link is incomplete, so you see an example instead. Ask for the link again.",
    },
    cases: {
      angebot: { one: "An offer", many: "offers", ofMany: "offers" },
      rechnung: { one: "An invoice", many: "invoices", ofMany: "invoices" },
      reklamation: { one: "A complaint", many: "complaints", ofMany: "complaints" },
      posteingang: { one: "An email", many: "emails", ofMany: "emails" },
      other: { one: "A case", many: "cases", ofMany: "cases" },
    },
    result: {
      today: "Today",
      planned: "With AI",
      tableCaption: "The workflow today and with the plan, in numbers",
      rows: {
        hours: "Working time a week",
        median: "Half are done within",
        slow: "Nine out of ten are done within",
        wrong: "With an unnoticed error a week",
        load: "Busiest person",
      },
      hours: (value) => (value === "1" ? "1 hour" : `${value} hours`),
      perWeek: (value) => value,
      load: (name, percent) => `${name}, ${percent}%`,
      nobody: "nobody",
      noDuration: "no stable time",
      note: "Durations count working time only. A working day has 8 hours.",
      show: "Watch the week",
      edit: "Change the workflow",
    },
    help: {
      title: "What helps here",
      lead: "The tool has played through every suggestion on its own, with your numbers.",
      none: "No single change makes much of a difference here.",
      apply: "Apply",
      applied: (change) => `Applied: ${change}`,
      undo: "Undo",
      undone: "The change has been undone.",
      ask: (step) =>
        `Most of the working time now sits in “${step}”. A few yes or no questions settle whether AI may take over more of it.`,
      askAction: "Answer the questions",
      advised: "This follows from your answers about this step.",
    },
    modes: {
      person: { name: "A person", effect: "does the step by hand" },
      approve: { name: "AI with approval", effect: "A person checks every case" },
      sample: { name: "AI with samples", effect: "A person checks some cases" },
      alone: { name: "AI alone", effect: "Nobody checks the result" },
      rule: { name: "Fixed rule", effect: "Software calculates, no AI" },
    },
    modeCost: {
      work: (name, minutes) => `${name}, ${minutes} min`,
      check: (name, minutes) => `${name} checks, ${minutes} min`,
      sample: (name, percent) => `${name} checks ${percent}%`,
      alone: "errors stay in",
      rule: "no working time",
    },
    editor: {
      title: "Change the workflow",
      lead: "Every change shows at once in the week and in the result.",
      ownTitle: "Write down your workflow",
      ownLead: "A rough guess of the minutes is enough. You can change everything later.",
      lines: "The steps, one per line",
      linesHint: "What happens, who does it, how many minutes one case takes. Eight steps at most.",
      placeholder: "Read the request, Mehmet, 6 min\nFind the items, Mehmet, 12 min\nApprove the offer, Jana, 5 min",
      somebody: "Person A",
      newStep: "New step",
      ownName: "My workflow",
      line: (n) => `Line ${n}`,
      notes: {
        noPerson: (who) => `Nobody is named here, so ${who} is filled in.`,
        noMinutes: (minutes) => `The minutes are missing here, so ${minutes} are assumed.`,
        minutesRaised: (minutes) => `Less than ${minutes} minutes is not possible here.`,
        minutesLowered: (minutes) => `More than ${minutes} minutes is not possible here. Split the step.`,
        nameCut: () => "The name was too long and has been cut.",
        pronoun: (who) => `Write a first name instead of “${who}”, then the sentences above read properly.`,
        tooMany: () => "More than eight steps do not fit. Combine small ones.",
      },
      emptyText: "Write down at least one step. Until then the last version stays in place.",
      name: "Name of the workflow",
      cases: "Cases a week",
      casesUnit: "cases",
      people: "How much time do people have for it?",
      peopleHint: "Count only the hours a day that are really free for this workflow.",
      hoursUnit: "hours a day",
      hoursFor: (name) => `Hours a day for ${name}`,
      busy: (percent) => `${percent}% busy with AI`,
      busyTooMuch: (percent) => `${percent}% busy with AI, which cannot work`,
      notNeeded: "not needed with AI",
      addPerson: "Add a person",
      newPerson: "First name",
      add: "Add",
      remove: (name) => `Remove ${name}`,
      removeShort: "Remove",
      modesTitle: "Who does which step?",
      modesLead: "Decide for every step how much AI takes over.",
      step: "Step",
      stepName: "Name of the step",
      who: "Who does it today?",
      minutes: "Minutes per case",
      minutesUnit: "min",
      modeOf: (step) => `Who does “${step}”?`,
      more: "Details",
      less: "Close",
      change: "Change",
      moreOf: (step) => `Details of “${step}”`,
      checker: "Who checks?",
      checkMinutes: "Minutes per check",
      aiErrors: "AI results with an error",
      percentUnit: "percent",
      good: "How can you tell that it is right?",
      goodHint: "This sentence goes into the checklist you can download.",
      addStep: "Add a step",
      up: "Move up",
      down: "Move down",
      removeStep: "Remove step",
      reset: "Reset the example",
      start: "Watch the week",
      startHint: "Write down at least one step first.",
    },
    field: {
      invalid: "Please enter a number.",
      range: (min, max) => `Between ${min} and ${max}, please.`,
    },
    advice: {
      title: "Who should do this?",
      lead: "Answer the questions for this step to get a recommendation.",
      questions: {
        rule: "Is there an exact rule for it, and is the data always clean?",
        judge: "Can somebody in your firm tell from the result whether it is right?",
        severe: "Would an error do serious damage that you could hardly undo?",
        acts: "Does the step send, pay, sign or delete anything?",
        tested: "Would an error be harmless, and have you tested AI here on cases of your own?",
      },
      yes: "Yes",
      no: "No",
      answered: "Your answers",
      result: (mode) => `“${mode}” fits best here.`,
      reasons: {
        rule: "Ordinary software works out an exact rule the same way every time. You need no AI for it.",
        nobodyJudges: "If nobody can tell whether the result is right, nobody can check the AI either.",
        severe: "Where the damage is serious and lasting, a person decides. AI can at most put the papers together.",
        acts: "What has been sent, paid, signed or deleted is hard to take back. AI prepares it, and a person approves every case.",
        slowCheck: "You can correct an error here. Checking takes more than half as long as the work itself, though. Make it quicker first, for example with a checklist, and look at every case until then.",
        fewCases: "You can correct an error here. With fewer than 20 cases a week samples say little, though, so it is better to check every case.",
        undo: "You can correct an error here, and checking is quick. Samples show you whether the results stay good.",
        tested: "An error would be harmless, and you have tested it. Still look at a few cases every week, because results can get worse.",
      },
      already: "That is what you have planned already.",
      apply: "Apply the recommendation",
      again: "Answer again",
    },
    interview: {
      title: "Let your AI interview you",
      lead: "Copy this text into ChatGPT, Copilot or another AI. It asks you questions and writes the lines for the field above at the end.",
      prompt: `Help me write down a workflow from my firm.

Ask me only one question at a time and wait for my answer. Find out:
- what starts the workflow and how people can tell that it is finished
- which steps lie in between
- who does each step (first name only)
- how many minutes the step takes for one single case, without waiting time

Ask again when one step contains several kinds of work. If I do not know a time, help me estimate it. Do not make anything up. Do not ask for names of customers.

At the end, sum the workflow up in eight steps at most. Then write only these lines, with nothing before or after them, each in exactly this form:
Step, first name, minutes min

An example:
Read the request, Mehmet, 6 min
Find the items, Mehmet, 12 min`,
      copy: "Copy the text",
      copied: "Copied",
      failed: "Please select it by hand",
    },
    assumptions: {
      title: "Three assumptions you can change",
      lead: "These numbers are estimates. Measure them in your firm before you rely on them.",
      personErrors: "Errors in work by hand",
      personErrorsHint: "How often a step goes wrong when a person does it.",
      caught: "Errors noticed when checking",
      caughtHint: "The rest gets through, even if somebody looks at every case.",
      measure: "Measure it yourself with a test",
      samples: "Cases in the sample",
      samplesHint: "Applies to every step you set to samples.",
    },
    share: {
      text: "Your workflow exists only in the address of this page. It is neither stored nor sent anywhere. With the link somebody else can open it.",
      copy: "Copy the link",
      copied: "Link copied",
      failed: "Please copy it from the address bar",
    },
    limits: {
      title: "How the tool calculates",
      lead: "It shows where the work moves to. How long things really take in your firm you will only know after noting it down for a week.",
      modelTitle: "What happens in the week",
      model: [
        "The same number of cases arrives every week, at random times.",
        "Each person works on the workflow in two blocks a day, from 9:00 and from 13:00, always takes the oldest case and does one thing at a time.",
        "A case takes a little less or a little more, between 40 and 160 percent of the minutes you enter.",
        "AI needs two minutes, however many cases there are. A fixed rule takes no time and makes no errors.",
        "Whoever notices an AI error does the step again by hand. What nobody notices stays in the case.",
        "How long a case takes comes from 25 runs of four weeks each.",
      ],
      missing: "Holidays, questions to customers, the cost of the AI and the time to set it up are not included.",
      sourcesTitle: "Where the assumptions come from",
      sources: [
        {
          title: "Checking finds 40 percent of the errors",
          text: "This is an assumption and deliberately low. In a small study, 20 doctors checked messages drafted by AI. Each planted error was missed by 65 to 75 percent of them.",
          link: "Read the study",
          href: STUDY,
        },
        {
          title: "How often AI gets it wrong",
          text: "That depends heavily on the task. For reading invoices, error rates differ widely by model and by the quality of the scan.",
          link: "See the comparison with invoices",
          href: INVOICES,
        },
        {
          title: "Why full days cause the pile",
          text: "Somebody who is 90 percent busy lets cases wait far longer than somebody at 60 percent. That is true of every queue, with or without AI.",
          link: "See the formula",
          href: QUEUES,
        },
      ],
      testLink: "Measure how many errors you notice yourself",
    },
  },
};
