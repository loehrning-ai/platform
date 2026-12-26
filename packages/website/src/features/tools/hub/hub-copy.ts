import type { Locale } from "@/lib/i18n/locale";

interface OwnToolCopy {
  readonly open: string;
  /** How long it takes, beside the button. */
  readonly minutes: string;
  readonly paragraphs: readonly string[];
  /** What the picture shows, for people who do not see it. */
  readonly alt: string;
}

interface HubCopy {
  /** Two clauses; from lg each has its own line. */
  readonly title: readonly [string, string];
  readonly lead: string;
  readonly simulator: OwnToolCopy;
  readonly example: {
    readonly title: string;
    readonly today: string;
    readonly planned: string;
    readonly work: string;
    readonly duration: string;
    readonly reason: string;
    readonly invented: string;
  };
  readonly review: OwnToolCopy & {
    /** `noticed` is the share of errors the simulator assumes, 0 to 1. */
    readonly lead: (noticed: number) => string;
  };
  readonly apps: { readonly title: string; readonly lead: string };
  readonly offer: {
    readonly title: string;
    readonly text: string;
    readonly action: string;
  };
}

const DE_NUMBERS = ["null", "einer", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn"];
const EN_NUMBERS = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const outOfTen = (words: readonly string[], share: number) => words[Math.round(share * 10)];

export const HUB_COPY: Readonly<Record<Locale, HubCopy>> = {
  de: {
    title: ["Spiel einen Ablauf mit KI durch,", "bevor ihr ihn umbaut"],
    lead: "Dafür gibt es hier zwei Werkzeuge. Im einen legst du fest, was die KI übernimmt, und siehst dir die Woche danach an. Im anderen testest du, wie gut du die Arbeit einer KI prüfst. Beide laufen im Browser, kostenlos und ohne Konto.",
    simulator: {
      open: "Ablauf durchspielen",
      minutes: "etwa zehn Minuten",
      paragraphs: [
        "Der Simulator ist für den Moment gedacht, in dem du Schritte an die KI übergibst. Du schreibst den Ablauf auf und entscheidest bei jedem Schritt, wer ihn macht und wer das Ergebnis prüft. Dann läuft dieselbe Arbeitswoche zweimal nebeneinander, einmal wie heute und einmal mit KI.",
        "Du siehst, bei wem sich die Fälle stauen und wie viele Fehler durchkommen. Den Plan lädst du am Ende herunter.",
      ],
      alt: "Ablauf-Simulator: dieselbe Arbeitswoche zweimal, einmal wie heute und einmal mit KI",
    },
    example: {
      title: "Angebote schreiben bei der Speichenhof GmbH",
      today: "Heute",
      planned: "Mit KI",
      work: "Stunden Arbeit in der Woche",
      duration: "Stunden, bis ein Angebot fertig ist",
      reason: "Die KI schreibt die Angebote schnell. Danach warten sie alle auf Jana, die am Tag eine Stunde für die Freigabe hat.",
      invented: "Firma und Zahlen sind erfunden. Gezählt ist nur die Arbeitszeit, und die Hälfte der Angebote ist schneller fertig.",
    },
    review: {
      open: "Fehler finden",
      minutes: "etwa acht Minuten",
      lead: (noticed) =>
        `Der Simulator nimmt an, dass beim Prüfen ${outOfTen(DE_NUMBERS, noticed)} von zehn Fehlern auffallen. Hier misst du, wie viele es bei dir sind.`,
      paragraphs: [
        "Du bekommst Entwürfe einer KI und daneben das Original. In einigen steckt ein Fehler. Du entscheidest bei jedem, ob er rausgehen darf, und dabei läuft eine Uhr mit.",
        "Am Ende weißt du, wie viele Fehler dir aufgefallen sind und wie lange eine Prüfung bei dir dauert. Beide Zahlen nimmst du mit in den Simulator, und er rechnet die Woche mit deinen Werten. Mach den Test, bevor ihr festlegt, wer bei euch die KI prüft.",
      ],
      alt: "Fehler finden: links das Original, rechts der Entwurf einer KI, darunter die Entscheidung",
    },
    apps: {
      title: "Zwei Apps mit offenem Quellcode",
      lead: "Diese beiden installierst du auf deinem eigenen Rechner. Dafür brauchst du das Terminal.",
    },
    offer: {
      title: "Ein Werkzeug für eure Arbeit",
      text: "Wenn bei euch jede Woche dieselbe Arbeit anfällt und nichts Fertiges dafür passt, baue ich euch ein Werkzeug. Schreib mir, worum es geht.",
      action: "Schreib mir",
    },
  },
  en: {
    title: ["Try a workflow with AI", "before you rebuild it"],
    lead: "There are two tools for that here. In one you decide what AI takes over and watch the week that follows. In the other you test how well you check the work of an AI. Both run in the browser, free and without an account.",
    simulator: {
      open: "Try a workflow",
      minutes: "about ten minutes",
      paragraphs: [
        "The simulator is meant for the moment when you hand steps over to AI. You write the workflow down and decide for each step who does it and who checks the result. Then the same working week runs twice side by side, once as it is today and once with AI.",
        "You see where the cases pile up and how many errors get through. At the end you download the plan.",
      ],
      alt: "Workflow simulator: the same working week twice, once as it is today and once with AI",
    },
    example: {
      title: "Writing offers at Speichenhof GmbH",
      today: "Today",
      planned: "With AI",
      work: "Hours of work in a week",
      duration: "Hours until an offer is finished",
      reason: "AI writes the offers quickly. After that they all wait for Jana, who has one hour a day to approve them.",
      invented: "The firm and its numbers are invented. Only working hours are counted, and half of the offers are finished sooner.",
    },
    review: {
      open: "Spot the error",
      minutes: "about eight minutes",
      lead: (noticed) =>
        `The simulator assumes that a person who checks notices ${outOfTen(EN_NUMBERS, noticed)} out of ten errors. Here you measure how many you notice.`,
      paragraphs: [
        "You get drafts written by an AI, each next to the original. Some of them contain an error. You decide for each one whether it may go out, and a clock runs while you check.",
        "At the end you know how many errors you noticed and how long one check takes you. You take both numbers into the simulator, and it works out the week with your figures. Take the test before you decide who will check the AI in your company.",
      ],
      alt: "Spot the error: the original on the left, the AI draft on the right, the decision below",
    },
    apps: {
      title: "Two open source apps",
      lead: "You install these two on your own computer. You need the terminal for that.",
    },
    offer: {
      title: "A tool for your own work",
      text: "If the same job comes up every week in your company and nothing ready-made fits, I build you a tool for it. Write to me and tell me what it is about.",
      action: "Write to me",
    },
  },
};
