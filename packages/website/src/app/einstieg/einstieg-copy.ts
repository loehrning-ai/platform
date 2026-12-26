import type { Locale } from "@/lib/i18n/locale";

/** Page metadata stays in ENTRY_COPY (src/lib/i18n/public-info-copy.ts). */
export interface EntryPageCopy {
  readonly title: string;
  /** The lead ends with a link to the explanation further down. */
  readonly lead: string;
  readonly leadLink: string;
  readonly starts: {
    readonly tests: EntryStart;
    readonly learn: EntryStart & {
      readonly course: string;
      readonly courses: (count: string) => string;
    };
    readonly team: EntryStart;
    readonly apps: EntryStart;
    readonly read: EntryStart & { readonly blog: string };
  };
  readonly ai: {
    readonly title: string;
    readonly definition: string;
    readonly source: string;
    readonly limitTitle: string;
    readonly limit: string;
    readonly examples: readonly {
      readonly id: "gesicht" | "route" | "empfehlungen";
      readonly title: string;
      readonly text: string;
    }[];
  };
  readonly author: string;
  readonly authorLink: string;
}

interface EntryStart {
  /** What the visitor can do. */
  readonly title: string;
  readonly text: (count: string) => string;
  readonly action: string;
}

export const ENTRY_PAGE_COPY: Readonly<Record<Locale, EntryPageCopy>> = {
  de: {
    title: "Was ist KI, und wo fängst du an?",
    lead: "Hier sind fünf Möglichkeiten für den Anfang. Wenn du erst wissen willst, was KI ist und wo sie sich irrt, lies die",
    leadLink: "kurze Erklärung",
    starts: {
      tests: {
        title: "Deine KI an Aufgaben testen",
        text: (count) =>
          `Hier liegen ${count} Aufgaben aus dem Alltag, jede mit Bild, Frage und Lösung. Gib eine davon ChatGPT, Gemini oder Copilot und vergleiche die Antwort.`,
        action: "Zu den Aufgaben",
      },
      learn: {
        title: "KI verstehen und sicher benutzen",
        text: (count) =>
          `Der KI-Check stellt dir ${count} Fragen und nennt dir danach passende Übungen und einen Kurs. Deine Antworten bleiben im Browser. Im KI-Führerschein lernst du, welche Daten in ein KI-Tool dürfen und wie du Antworten prüfst.`,
        action: "KI-Check starten",
        course: "KI-Führerschein ansehen",
        courses: (count) => `Alle ${count} Kurse`,
      },
      team: {
        title: "Mit dem Team üben",
        text: (count) =>
          `Es gibt ${count} Workshops, jeder mit dem Fall und den Dateien einer erfundenen Firma. Folien, Übungen und Daten kannst du dir vorher kostenlos ansehen.`,
        action: "Workshops ansehen",
      },
      apps: {
        title: "Eine App benutzen",
        text: () =>
          "CV Engine macht aus einer Textdatei einen Lebenslauf als PDF. reelcode rendert kurze Filme, die du in Claude Code beschreibst. Beide habe ich selbst gebaut, und beide sind Open Source.",
        action: "Apps ansehen",
      },
      read: {
        title: "Etwas lesen",
        text: () =>
          "Das Buch „Von außen gesehen“ zeigt, was 25.581 Firmenwebsites über KI in Deutschland verraten. Im Blog stehen Artikel mit Quellen, zum Beispiel zur KI-Verordnung.",
        action: "Zum Buch",
        blog: "Blog öffnen",
      },
    },
    ai: {
      title: "Was ist Künstliche Intelligenz?",
      definition:
        "Ein KI-System nimmt Eingaben und leitet daraus etwas ab: eine Vorhersage, einen Text, ein Bild, eine Empfehlung oder eine Entscheidung. Was herauskommt, hängt vom Modell ab, von seinen Daten und davon, wofür du es einsetzt.",
      source:
        "Die rechtliche Definition steht in Artikel 3 der EU-KI-Verordnung:",
      limitTitle: "Ein plausibles Ergebnis kann falsch sein",
      limit:
        "Ein Modell gleicht seine Antwort nicht mit der Wirklichkeit ab. Prüfe wichtige Ergebnisse an einer Quelle, und überlass die Entscheidung einem Menschen.",
      examples: [
        {
          id: "gesicht",
          title: "Gesichtserkennung",
          text: "Beim Entsperren vergleicht dein Handy Merkmale deines Gesichts mit einem gespeicherten Muster. Das Ergebnis ist eine Wahrscheinlichkeit.",
        },
        {
          id: "route",
          title: "Routenplanung",
          text: "Die Navi-App schätzt aus Kartendaten, aktuellem Verkehr und gelernten Mustern deine Fahrzeit und schlägt eine Route vor.",
        },
        {
          id: "empfehlungen",
          title: "Filmempfehlungen",
          text: "Der Streamingdienst ordnet Filme nach deinen bisherigen Klicks. So bekommst du mehr von dem, was du ohnehin schon siehst.",
        },
      ],
    },
    author: "Ich heiße Tim Löhr und betreibe loehrning.ai.",
    authorLink: "Mehr über mich",
  },
  en: {
    title: "What is AI, and where do you start?",
    lead: "Here are five ways to begin. If you first want to know what AI is and where it goes wrong, read the",
    leadLink: "short explanation",
    starts: {
      tests: {
        title: "Test your AI on everyday tasks",
        text: (count) =>
          `There are ${count} everyday tasks here, each with a picture, a question and a solution. Give one to ChatGPT, Gemini or Copilot and compare the answer. The tasks are in German.`,
        action: "Go to the tasks",
      },
      learn: {
        title: "Understand AI and use it safely",
        text: (count) =>
          `The AI check asks you ${count} questions, then gives you exercises that fit and one course. Your answers stay in the browser. In Everyday AI Literacy you learn which data may go into an AI tool and how to check answers.`,
        action: "Start the AI check",
        course: "Look at Everyday AI Literacy",
        courses: (count) => `All ${count} courses`,
      },
      team: {
        title: "Practise with your team",
        text: (count) =>
          `There are ${count} workshops, each with a case and the files of an invented company. You can look at the slides, exercises and data for free beforehand.`,
        action: "See the workshops",
      },
      apps: {
        title: "Use an app",
        text: () =>
          "CV Engine turns a text file into a CV as a PDF. reelcode renders short films that you describe in Claude Code. I built both myself, and both are open source.",
        action: "See the apps",
      },
      read: {
        title: "Read something",
        text: () =>
          "The book “Seen from the outside” shows what 25,581 company websites reveal about AI in Germany. The blog has articles with sources, for example on the EU AI Act.",
        action: "Go to the book",
        blog: "Open the blog",
      },
    },
    ai: {
      title: "What is artificial intelligence?",
      definition:
        "An AI system takes inputs and derives something from them: a prediction, a text, a picture, a recommendation or a decision. What comes out depends on the model, on its data and on what you use it for.",
      source: "The legal definition is in Article 3 of the EU AI Act:",
      limitTitle: "A plausible output can still be wrong",
      limit:
        "A model does not check its answer against reality. Check important results against a source, and leave the decision to a person.",
      examples: [
        {
          id: "gesicht",
          title: "Face recognition",
          text: "When you unlock it, your phone compares features of your face with a stored pattern. The result is a probability.",
        },
        {
          id: "route",
          title: "Route planning",
          text: "The navigation app estimates your journey time from map data, current traffic and learned patterns, and suggests a route.",
        },
        {
          id: "empfehlungen",
          title: "Film recommendations",
          text: "The streaming service ranks films by your past clicks. So you get more of what you already watch.",
        },
      ],
    },
    author: "My name is Tim Löhr and I run loehrning.ai.",
    authorLink: "More about me",
  },
};
