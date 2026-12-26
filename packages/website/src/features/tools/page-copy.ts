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
      title: "Werkzeuge für die Arbeit mit KI im Betrieb",
      description:
        "Zwei kostenlose Werkzeuge im Browser: Spiel einen Ablauf mit KI durch, bevor ihr ihn umbaut, und miss, wie viele Fehler einer KI dir beim Prüfen auffallen.",
    },
    en: {
      title: "Tools for bringing AI into your workflows",
      description:
        "Two free tools in the browser: try a workflow with AI before you rebuild it, and measure how many of an AI's errors you notice when you check its work.",
    },
  },
  simulator: {
    de: {
      title: "Ablauf-Simulator für die Arbeit mit KI",
      description:
        "Schreib deinen Ablauf auf, gib einzelne Schritte an die KI und sieh eine Arbeitswoche lang, wo sich die Fälle stauen und wie viele Fehler durchkommen.",
    },
    en: {
      title: "Workflow simulator for teams that use AI",
      description:
        "Write down your workflow, hand single steps to AI and watch one working week to see where cases pile up and how many errors get through.",
    },
  },
  review: {
    de: {
      title: "Fehler finden in KI-Entwürfen",
      description:
        "Vergleiche Entwürfe einer KI mit dem Original und entscheide, welche rausgehen dürfen. Danach weißt du, wie viele Fehler dir auffallen und wie lange du prüfst.",
    },
    en: {
      title: "Spot the error in AI drafts",
      description:
        "Compare AI drafts with the original and decide which ones may go out. Then you know how many errors you notice and how long a check takes you.",
    },
  },
};
