import type { Locale } from "@/lib/i18n/locale";

interface PageCopy {
  readonly title: string;
  readonly description: string;
}

/** Titles and descriptions of the pages under /werkzeuge, for search results and shared links. */
export const TOOLS_PAGE_COPY: Readonly<
  Record<"hub" | "simulator" | "review", Readonly<Record<Locale, PageCopy>>>
> = {
  hub: {
    de: {
      title: "Werkzeuge für Firmen, die mit KI arbeiten",
      description:
        "Kostenlose Werkzeuge im Browser: einen Ablauf mit KI durchspielen, bevor du ihn umbaust, und messen, wie viele Fehler du in Entwürfen einer KI bemerkst.",
    },
    en: {
      title: "Tools for companies that work with AI",
      description:
        "Free tools in the browser: play a workflow through with AI before you rebuild it, and measure how many errors you notice in AI drafts.",
    },
  },
  simulator: {
    de: {
      title: "Ablauf-Simulator: Wo staut es sich, wenn die KI mitarbeitet?",
      description:
        "Schreib deinen Ablauf auf, gib einzelne Schritte an die KI und sieh eine Arbeitswoche lang, wo sich die Fälle stauen und wie viele Fehler durchkommen.",
    },
    en: {
      title: "Workflow simulator: where does work pile up once AI joins in?",
      description:
        "Write down your workflow, hand single steps to AI and watch one working week to see where cases pile up and how many errors get through.",
    },
  },
  review: {
    de: {
      title: "Fehler finden: Wie gut prüfst du die Arbeit einer KI?",
      description:
        "Vergleiche Entwürfe einer KI mit dem Original und entscheide, welche rausgehen dürfen. Danach weißt du, wie viele Fehler du bemerkst und wie lange du brauchst.",
    },
    en: {
      title: "Spot the error: how well do you check the work of an AI?",
      description:
        "Compare AI drafts with the original and decide which ones may go out. Then you know how many errors you notice and how long it takes you.",
    },
  },
};
