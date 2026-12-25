import type { Locale } from "@/lib/i18n/locale";

export type LetterKind = "task" | "workshop" | "advice" | "app";

interface HomeCopy {
  readonly metadata: { readonly title: string; readonly description: string };
  readonly hero: {
    readonly title: string;
    readonly lead: string;
    readonly open: string;
    readonly all: string;
    readonly hour: (hour: number) => string;
    readonly sun: string;
    readonly globe: string;
    readonly legendNone: string;
    readonly legendSome: (count: number) => string;
  };
  readonly papers: { readonly title: string; readonly lead: string };
  readonly round: {
    readonly title: string;
    readonly body: readonly string[];
    readonly rules: string;
  };
  readonly workshops: {
    readonly title: string;
    readonly lead: string;
    readonly live: (minutes: number) => string;
    readonly self: string;
    readonly ask: string;
  };
  readonly apps: {
    readonly title: string;
    readonly lead: string;
    readonly code: string;
    readonly items: readonly {
      readonly name: string;
      readonly text: string;
      readonly image: string;
      readonly width: number;
      readonly height: number;
      readonly alt: string;
      readonly href: string;
      readonly action: string;
      readonly code: string;
    }[];
  };
  readonly letter: {
    readonly title: string;
    readonly legend: string;
    readonly greeting: string;
    readonly kinds: readonly {
      readonly id: LetterKind;
      readonly name: string;
      readonly text: string;
      readonly opening: string;
      readonly placeholder: string;
      /** The sign that ends the sentence the visitor completes. */
      readonly end: "." | "?";
      readonly subject: string;
    }[];
    readonly closing: string;
    readonly open: string;
    readonly note: string;
    readonly direct: string;
  };
  readonly about: {
    readonly title: string;
    readonly text: string;
    readonly portraitAlt: string;
    readonly jobs: readonly (readonly [string, string, string])[];
    readonly note: string;
    readonly more: string;
  };
  /** Required by the terrain data; Natural Earth asks for no credit. */
  readonly credit: string;
}

const CV_ENGINE_CODE = "https://github.com/loehrning-ai/cv-engine";
const REELCODE_CODE = "https://github.com/loehrning-ai/reelcode";

export const HOME_COPY: Readonly<Record<Locale, HomeCopy>> = {
  de: {
    metadata: {
      title: "Prüf deine KI an acht Alltagsaufgaben",
      description:
        "Acht Aufgaben aus einem normalen Tag, jede mit Bild, Frage und richtiger Antwort. Gib sie ChatGPT, Gemini oder Copilot und vergleiche.",
    },
    hero: {
      title: "Prüf deine KI an einem ganz normalen Tag",
      lead: "Hier liegen acht Aufgaben aus dem Alltag. Zu jeder gibt es ein Bild, eine Frage und die richtige Antwort. Gib sie ChatGPT, Gemini oder Copilot und vergleiche.",
      open: "Aufgabe ausprobieren",
      all: "Alle acht Aufgaben",
      hour: (hour) => `${hour} Uhr`,
      sun: "Uhrzeit wählen: Sonne verschieben",
      globe:
        "Globus mit Tag- und Nachtseite zur gewählten Uhrzeit, Deutschland ist rot umrandet",
      legendNone:
        "Zieh die Sonne auf eine andere Uhrzeit. Ein gefüllter Punkt heißt, dass ich die Aufgabe selbst getestet habe. Bisher ist keiner gefüllt.",
      legendSome: (count) =>
        `Zieh die Sonne auf eine andere Uhrzeit. Die ${count} gefüllten Punkte habe ich selbst getestet.`,
    },
    papers: {
      title: "Acht Aufgaben von früh bis spät",
      lead: "Alle Namen und Preise auf den Blättern sind erfunden. Zu jedem Blatt gibt es eine Lösung, mit der du die Antwort deiner KI vergleichst.",
    },
    round: {
      title: "Meine erste Runde steht noch aus",
      body: [
        "Ich fange mit drei Aufgaben an: Nachschlagen, Mail kürzen und Fahrplan lesen. ChatGPT, Gemini und Copilot bekommen jede davon dreimal, in der kostenlosen Version und jedes Mal in einem neuen Chat.",
        "Danach stehen hier alle 27 Antworten im Wortlaut, auch die falschen. Geld von den Anbietern nehme ich nicht an.",
      ],
      rules: "So teste ich",
    },
    workshops: {
      title: "Workshops für Teams",
      lead: "Jeder Workshop dreht sich um einen Fall mit den Dateien einer erfundenen Firma. Folien, Übungen und Daten kannst du dir vorher kostenlos ansehen.",
      live: (minutes) => `${minutes} Minuten live`,
      self: "zum Selbstlernen",
      ask: "Workshop anfragen",
    },
    apps: {
      title: "Apps, die ich gebaut habe",
      lead: "Beide sind Open Source. Du kannst sie benutzen, umbauen und weitergeben.",
      code: "Code auf GitHub",
      items: [
        {
          name: "CV Engine",
          text: "Du schreibst deinen Lebenslauf in eine Textdatei und bekommst ein PDF. Passt er nicht auf eine Seite, bricht die App ab und sagt dir das.",
          image: "/artifacts/tools/cv-engine/demo/yaml-view.webp",
          width: 1440,
          height: 900,
          alt: "CV Engine im Browser: links die Textdatei mit dem Lebenslauf, rechts die fertige Seite",
          href: "/open-source/tools/cv-engine/live",
          action: "Im Browser ausprobieren",
          code: CV_ENGINE_CODE,
        },
        {
          name: "reelcode",
          text: "Du beschreibst in Claude Code einen kurzen Film. reelcode rendert ihn mit Musik in vier Formaten.",
          image: "/media/tools/reelcode/specimen.jpg",
          width: 720,
          height: 720,
          alt: "Standbild aus einem Film von reelcode mit dem Text: Brand motion, every format, on the beat",
          href: "/open-source/tools/reelcode",
          action: "Filme ansehen",
          code: REELCODE_CODE,
        },
      ],
    },
    letter: {
      title: "Schreib mir",
      legend: "Worum geht es?",
      greeting: "Hallo Tim,",
      kinds: [
        {
          id: "task",
          name: "Eine Aufgabe für den Test",
          text: "Du willst wissen, ob KI etwas Bestimmtes kann. Aus den Vorschlägen suche ich Aufgaben für die nächsten Runden aus.",
          opening: "teste doch bitte, ob KI",
          placeholder: "meinen Stundenplan von einem Foto abtippen kann",
          end: ".",
          subject: "Aufgabe für den Test",
        },
        {
          id: "workshop",
          name: "Ein Workshop",
          text: "Ich komme zu einem Thema aus der Liste oder zu einem Ablauf aus eurem Betrieb.",
          opening: "wir hätten gern einen Workshop zu",
          placeholder: "Angeboten im Einkauf, für zwölf Leute, im März",
          end: ".",
          subject: "Workshop",
        },
        {
          id: "advice",
          name: "Beratung",
          text: "Ihr zeigt mir eine Aufgabe, die ihr einer KI geben wollt. Ich teste sie mit euren Beispielen und schreibe auf, was schiefgeht.",
          opening: "wir überlegen, KI einzusetzen für",
          placeholder: "die Antworten auf Kundenanfragen",
          end: ".",
          subject: "Beratung",
        },
        {
          id: "app",
          name: "Eine kleine App",
          text: "Ich baue ein Werkzeug für eine Arbeit, die bei euch jede Woche anfällt.",
          opening: "kannst du uns etwas bauen, das",
          placeholder: "Lieferscheine mit Rechnungen abgleicht",
          end: "?",
          subject: "App",
        },
      ],
      closing: "Viele Grüße",
      open: "Als E-Mail öffnen",
      note: "Der Brief öffnet sich in deinem Mailprogramm. Abschicken musst du ihn selbst, die Seite speichert nichts.",
      direct: "Du kannst mir auch direkt schreiben:",
    },
    about: {
      title: "Wer hier testet",
      text: "Ich bin Tim Löhr. Ich habe in Erlangen Informatik studiert und danach als Data Scientist und Data Engineer gearbeitet. Seit 2026 baue ich loehrning.ai.",
      portraitAlt: "Tim Löhr vor der Golden Gate Bridge",
      jobs: [
        ["2025 bis 2026", "Meta", "Data Engineer"],
        ["2024 bis 2025", "Red Bull", "Data Scientist"],
        ["2022 bis 2024", "Apple", "Data Scientist"],
        ["2021", "Amazon", "Werkstudent"],
      ],
      note: "Das sind frühere Arbeitgeber. Mit dieser Seite haben sie nichts zu tun.",
      more: "Ganzer Lebenslauf",
    },
    credit:
      "Der Globus ist aus offenen Daten gezeichnet: Gelände aus den Terrain Tiles von Mapzen mit Daten von NOAA (ETOPO1) und USGS (GMTED2010), Städte und Grenzen von Natural Earth.",
  },
  en: {
    metadata: {
      title: "Test your AI on eight everyday tasks",
      description:
        "Eight tasks from an ordinary day, each with a picture, a question and the right answer. Give them to ChatGPT, Gemini or Copilot and compare.",
    },
    hero: {
      title: "Test your AI on an ordinary day",
      lead: "Here are eight everyday tasks from Germany. Each one has a picture, a question and the right answer. Give them to ChatGPT, Gemini or Copilot and compare. The task pages are in German.",
      open: "Try this task",
      all: "All eight tasks",
      hour: (hour) => `${String(hour).padStart(2, "0")}:00`,
      sun: "Choose the time of day: move the sun",
      globe:
        "Globe with its day and night side at the chosen time, Germany outlined in red",
      legendNone:
        "Drag the sun to another time of day. A filled dot means that I have tested the task myself. None is filled yet.",
      legendSome: (count) =>
        `Drag the sun to another time of day. I have tested the ${count} filled dots myself.`,
    },
    papers: {
      title: "Eight tasks from morning to night",
      lead: "Every name and price on the papers is invented. Each paper has a solution that you can hold against your AI's answer.",
    },
    round: {
      title: "My first round is still to come",
      body: [
        "I start with three tasks: looking something up, shortening an email and reading a timetable. ChatGPT, Gemini and Copilot get each of them three times, in the free version and in a new chat every time.",
        "After that, all 27 answers will be here word for word, the wrong ones included. I take no money from the providers.",
      ],
      rules: "How I test (in German)",
    },
    workshops: {
      title: "Workshops for teams",
      lead: "Each workshop follows one case, with working files from an invented company. You can look at the slides, exercises and data for free beforehand.",
      live: (minutes) => `${minutes} minutes live`,
      self: "self-study",
      ask: "Ask for a workshop",
    },
    apps: {
      title: "Apps I have built",
      lead: "Both are open source. You can use them, change them and pass them on.",
      code: "Code on GitHub",
      items: [
        {
          name: "CV Engine",
          text: "You write your CV in a text file and get a PDF. If it does not fit on one page, the app stops and tells you.",
          image: "/artifacts/tools/cv-engine/demo/yaml-view.webp",
          width: 1440,
          height: 900,
          alt: "CV Engine in the browser: the text file with the CV on the left, the finished page on the right",
          href: "/open-source/tools/cv-engine/live",
          action: "Try it in the browser",
          code: CV_ENGINE_CODE,
        },
        {
          name: "reelcode",
          text: "You describe a short film in Claude Code. reelcode renders it with music in four formats.",
          image: "/media/tools/reelcode/specimen.jpg",
          width: 720,
          height: 720,
          alt: "Still from a reelcode film with the text: Brand motion, every format, on the beat",
          href: "/open-source/tools/reelcode",
          action: "Watch the films",
          code: REELCODE_CODE,
        },
      ],
    },
    letter: {
      title: "Write to me",
      legend: "What is it about?",
      greeting: "Hi Tim,",
      kinds: [
        {
          id: "task",
          name: "A task for the test",
          text: "You want to know whether AI can do one particular thing. I pick tasks for the next rounds from these suggestions.",
          opening: "please test whether AI can",
          placeholder: "type up my school timetable from a photo",
          end: ".",
          subject: "Task for the test",
        },
        {
          id: "workshop",
          name: "A workshop",
          text: "I come to you with a topic from the list, or with a process from your own company.",
          opening: "we would like a workshop on",
          placeholder: "comparing supplier offers, for twelve people, in March",
          end: ".",
          subject: "Workshop",
        },
        {
          id: "advice",
          name: "Consulting",
          text: "You show me a task you want to give to an AI. I test it with your examples and write down what goes wrong.",
          opening: "we are thinking about using AI for",
          placeholder: "answering customer requests",
          end: ".",
          subject: "Consulting",
        },
        {
          id: "app",
          name: "A small app",
          text: "I build a tool for work that comes up every week.",
          opening: "could you build us something that",
          placeholder: "matches delivery notes with invoices",
          end: "?",
          subject: "App",
        },
      ],
      closing: "Best wishes",
      open: "Open as an email",
      note: "The letter opens in your mail program. You send it yourself, and this page stores nothing.",
      direct: "You can also write to me directly:",
    },
    about: {
      title: "Who does the testing",
      text: "I am Tim Löhr. I studied computer science in Erlangen and then worked as a data scientist and data engineer. I have been building loehrning.ai since 2026.",
      portraitAlt: "Tim Löhr in front of the Golden Gate Bridge",
      jobs: [
        ["2025 to 2026", "Meta", "Data Engineer"],
        ["2024 to 2025", "Red Bull", "Data Scientist"],
        ["2022 to 2024", "Apple", "Data Scientist"],
        ["2021", "Amazon", "Working student"],
      ],
      note: "These are former employers. They have nothing to do with this site.",
      more: "Full CV",
    },
    credit:
      "The globe is drawn from open data: terrain from Mapzen's Terrain Tiles with data from NOAA (ETOPO1) and USGS (GMTED2010), cities and borders from Natural Earth.",
  },
};
