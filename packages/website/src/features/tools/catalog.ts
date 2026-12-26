/**
 * The tools of /werkzeuge: the one list behind the hub, the homepage, the
 * path of five steps, the sitemap and llms.txt. The most important comes first. CV
 * Engine and reelcode keep their pages under /open-source.
 */
import type { Locale } from "@/lib/i18n/locale";

/** The five steps of the site's path, in order. */
export const PATH_STEPS = ["aufschreiben", "ordnen", "uebergeben", "pruefen", "betreiben"] as const;
export type PathStep = (typeof PATH_STEPS)[number];

export interface ToolText {
  readonly name: string;
  /** One sentence: what you do with it and what you get. */
  readonly text: string;
}

export interface Tool {
  readonly slug: string;
  readonly href: string;
  /** The step of the path it helps with, or null for the open source apps. */
  readonly step: PathStep | null;
  /** A picture under public/, 16:10. */
  readonly picture: string;
  /** True for tools with a page under /werkzeuge. */
  readonly own: boolean;
  readonly copy: Readonly<Record<Locale, ToolText>>;
}

export const TOOLS: readonly Tool[] = [
  {
    slug: "eigenes-crm",
    href: "/werkzeuge/eigenes-crm",
    step: "betreiben",
    picture: "/tools/eigenes-crm.webp",
    own: true,
    copy: {
      de: {
        name: "Eigenes CRM",
        text: "Du erfüllst acht Wünsche einer Firma und siehst zu, wie aus ihrer Excel-Liste ein CRM wird. Eine kleine Fassung davon lädst du herunter.",
      },
      en: {
        name: "Your own CRM",
        text: "You grant eight wishes of a firm and watch its Excel list become a CRM. You can download a small version of it.",
      },
    },
  },
  {
    slug: "ablauf-simulator",
    href: "/werkzeuge/ablauf-simulator",
    step: "uebergeben",
    picture: "/tools/ablauf-simulator.webp",
    own: true,
    copy: {
      de: {
        name: "Ablauf-Simulator",
        text: "Du legst fest, welche Schritte eines Ablaufs die KI übernimmt, und siehst eine Arbeitswoche lang, wo sich die Fälle stauen.",
      },
      en: {
        name: "Workflow simulator",
        text: "You choose which steps of a workflow AI takes over and watch one working week to see where cases pile up.",
      },
    },
  },
  {
    slug: "fehler-finden",
    href: "/werkzeuge/fehler-finden",
    step: "pruefen",
    picture: "/tools/fehler-finden.webp",
    own: true,
    copy: {
      de: {
        name: "Fehler finden",
        text: "Du prüfst Entwürfe einer KI gegen das Original und erfährst, wie viele Fehler du bemerkt hast und wie lange du dafür brauchst.",
      },
      en: {
        name: "Spot the error",
        text: "You check AI drafts against the original and learn how many errors you noticed and how long it took you.",
      },
    },
  },
  {
    slug: "cv-engine",
    href: "/open-source/tools/cv-engine",
    step: null,
    picture: "/artifacts/tools/cv-engine/demo/yaml-view.webp",
    own: false,
    copy: {
      de: {
        name: "CV Engine",
        text: "Du schreibst deinen Lebenslauf in eine Textdatei und bekommst ein PDF.",
      },
      en: {
        name: "CV Engine",
        text: "You write your CV in a text file and get a PDF.",
      },
    },
  },
  {
    slug: "reelcode",
    href: "/open-source/tools/reelcode",
    step: null,
    picture: "/media/tools/reelcode/specimen.jpg",
    own: false,
    copy: {
      de: {
        name: "reelcode",
        text: "Du beschreibst in Claude Code einen kurzen Film, und reelcode rendert ihn mit Musik in vier Formaten.",
      },
      en: {
        name: "reelcode",
        text: "You describe a short film in Claude Code, and reelcode renders it with music in four formats.",
      },
    },
  },
];

/** The tools with a page under /werkzeuge. */
export const OWN_TOOLS = TOOLS.filter((tool) => tool.own);
