import type { Locale } from "@/lib/i18n/locale";

/** Page metadata stays in ENTRY_COPY (src/lib/i18n/public-info-copy.ts). */
export interface EntryPageCopy {
  readonly title: string;
  readonly lead: string;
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
  /** What the visitor wants. */
  readonly title: string;
  readonly text: (count: string) => string;
  readonly action: string;
}

export const ENTRY_PAGE_COPY: Readonly<Record<Locale, EntryPageCopy>> = {
  de: {
    title: "Was ist KI, und wo fängst du an?",
    lead: "Such dir aus, was zu dir passt. Weiter unten steht kurz erklärt, was KI ist und wo sie sich irrt.",
    starts: {
      tests: {
        title: "Du willst sehen, was deine KI kann",
        text: (count) =>
          `Hier liegen ${count} Aufgaben aus dem Alltag, jede mit Bild, Frage und Lösung. Gib eine davon ChatGPT, Gemini oder Copilot und vergleiche die Antwort.`,
        action: "Zu den Aufgaben",
      },
      learn: {
        title: "Du willst KI verstehen und sicher benutzen",
        text: (count) =>
          `Der KI-Check stellt dir ${count} Fragen und empfiehlt dir danach einen Kurs. Das Ergebnis bleibt in deinem Browser. Im KI-Führerschein lernst du, welche Daten in ein KI-Tool dürfen und wie du Antworten prüfst.`,
        action: "KI-Check starten",
        course: "KI-Führerschein ansehen",
        courses: (count) => `Alle ${count} Kurse`,
      },
      team: {
        title: "Du suchst etwas für dein Team",
        text: (count) =>
          `Es gibt ${count} Workshops, jeder mit dem Fall und den Dateien einer erfundenen Firma. Folien, Übungen und Daten kannst du dir vorher kostenlos ansehen.`,
        action: "Workshops ansehen",
      },
      apps: {
        title: "Du brauchst ein Werkzeug",
        text: () =>
          "CV Engine macht aus einer Textdatei einen Lebenslauf als PDF. reelcode rendert kurze Filme, die du in Claude Code beschreibst. Beide habe ich selbst gebaut, und beide sind Open Source.",
        action: "Apps ansehen",
      },
      read: {
        title: "Du liest lieber",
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
    author: "Diese Seite schreibt Tim Löhr.",
    authorLink: "Mehr über Tim",
  },
  en: {
    title: "What is AI, and where do you start?",
    lead: "Choose what fits you. Further down there is a short explanation of what AI is and where it goes wrong.",
    starts: {
      tests: {
        title: "You want to see what your AI can do",
        text: (count) =>
          `There are ${count} everyday tasks here, each with a picture, a question and a solution. Give one to ChatGPT, Gemini or Copilot and compare the answer. The tasks are in German.`,
        action: "Go to the tasks",
      },
      learn: {
        title: "You want to understand AI and use it safely",
        text: (count) =>
          `The AI check asks you ${count} questions and then recommends a course. The result stays in your browser. In Everyday AI Literacy you learn which data may go into an AI tool and how to check answers.`,
        action: "Start the AI check",
        course: "Look at Everyday AI Literacy",
        courses: (count) => `All ${count} courses`,
      },
      team: {
        title: "You need something for your team",
        text: (count) =>
          `There are ${count} workshops, each with a case and the files of an invented company. You can look at the slides, exercises and data for free beforehand.`,
        action: "See the workshops",
      },
      apps: {
        title: "You need a tool",
        text: () =>
          "CV Engine turns a text file into a CV as a PDF. reelcode renders short films that you describe in Claude Code. I built both myself, and both are open source.",
        action: "See the apps",
      },
      read: {
        title: "You would rather read",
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
    author: "This page is written by Tim Löhr.",
    authorLink: "More about Tim",
  },
};
