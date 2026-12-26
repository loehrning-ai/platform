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
  readonly crm: OwnToolCopy & {
    /** This picture has so much text that each language needs its own. */
    readonly picture: string;
    /** Above the eight wishes; each opens the tool with this wish fulfilled. */
    readonly wishes: string;
    readonly quote: (sentence: string) => string;
  };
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
    title: ["Probier aus, wie eine Firma", "mit KI arbeitet"],
    lead: "Im ersten Werkzeug wird aus einer Excel-Liste ein eigenes CRM. Im zweiten spielst du einen Ablauf durch, bevor ihr ihn umbaut. Im dritten testest du, wie gut du die Arbeit einer KI prüfst. Alle drei laufen im Browser, kostenlos und ohne Konto.",
    crm: {
      open: "CRM ausprobieren",
      minutes: "etwa zehn Minuten",
      paragraphs: [
        "Die erfundene Speichenhof GmbH führt ihre Kunden in einer Excel-Liste. Jana und Mehmet sagen in einfachen Sätzen, was ihnen fehlt, und mit jedem Satz kann die Software mehr. Am Ende sind Slack, Notion, BigQuery, Google Ads und Meta angebunden.",
        "Bei jedem Satz siehst du, was Claude lesen darf, was erst nach Freigabe rausgeht und was ein Mensch entscheidet. Eine kleine Fassung der App kannst du mitnehmen und für eure Firma umbauen.",
      ],
      wishes: "Was Jana und Mehmet sich wünschen",
      quote: (sentence) => `„${sentence}“`,
      picture: "/tools/eigenes-crm.webp",
      alt: "Eigenes CRM: links die Wünsche von Jana und Mehmet, rechts die App, oben die angebundenen Systeme",
    },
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
    title: ["Try out how a company", "works with AI"],
    lead: "In the first tool an Excel list becomes a CRM. In the second you try a workflow before you rebuild it. In the third you test how well you check the work of an AI. All three run in the browser, free and without an account.",
    crm: {
      open: "Try the CRM",
      minutes: "about ten minutes",
      paragraphs: [
        "Speichenhof GmbH, an invented firm, keeps its customers in an Excel list. Jana and Mehmet say in plain sentences what they are missing, and with every sentence the software can do more. In the end it is connected to Slack, Notion, BigQuery, Google Ads and Meta.",
        "For each sentence you see what Claude may read, what only goes out after approval and what a person decides. You can take a small version of the app with you and change it for your own company.",
      ],
      wishes: "What Jana and Mehmet wish for",
      quote: (sentence) => `“${sentence}”`,
      picture: "/tools/eigenes-crm-en.webp",
      alt: "Your own CRM: the wishes of Jana and Mehmet on the left, the app on the right, the connected systems above",
    },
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
