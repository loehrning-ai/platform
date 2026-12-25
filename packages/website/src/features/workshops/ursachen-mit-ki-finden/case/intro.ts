import type { DemoIntroData, DemoShellVersion } from "@/features/workshops/demos/lib/demo-intro";

/**
 * The intro of this demo (language-standard B.8) on the Glas shell. The case is invented: an online
 * shop in Skopje loses orders from Germany from 2 November, and the cause is in no change log. The
 * news is the real case of slide 3 of the workshop (Cloudflare, 18 November 2025), printed with its
 * source and the day it was read. The footnote says that no AI runs here, that the firm is invented,
 * that the visitor's choices stay in the tab and that the Claude answer is a recording.
 */
export const SHELL: DemoShellVersion = "v4";

/** The last beat draws the example briefing, the take-home and the Claude window in the stage. */
export const TAKEHOME_IN_STAGE = true;

export const INTRO: DemoIntroData = {
  de: {
    title: "Herausfinden, warum ein Onlineshop Bestellungen verliert",
    news: [
      "Am 18.11.2025 waren viele Webseiten nicht erreichbar; laut Cloudflare löste eine Rechteänderung in einer Datenbank um 11:05 UTC den Ausfall aus.",
      "Quelle: Cloudflare, Beitrag vom 18.11.2025, abgerufen am 29.11.2026.",
    ],
    sentences: [
      "Sivec Outdoor ist ein erfundener Onlineshop für Wander- und Outdoor-Ausrüstung, und seit dem 2.11. kommen weniger Bestellungen aus Deutschland.",
      "Du wählst zuerst deinen eigenen Verdacht, testest dann fünf Verdächtige in acht Datenquellen und verknüpfst zwei Quellen, bis eine Ursache bleibt.",
      "Danach sagst du voraus, ab wann Österreich fällt, siehst, was ein Morgenbriefing gemeldet hätte und nimmst das Kit und Skill ursachen-pruefen mit.",
      "Das dauert etwa {minutes} Minuten.",
    ],
    start: "Deinen Verdacht wählen",
    footnote: "Auf dieser Seite läuft keine KI. Die Firma ist erfunden, deine Eingaben bleiben im Browser, und die Claude-Antwort ist eine Aufzeichnung.",
  },
  en: {
    title: "Find out why an online shop is losing orders",
    news: [
      "On 18 November 2025 many websites could not be reached; according to Cloudflare, a permissions change in a database at 11:05 UTC triggered the outage.",
      "Source: Cloudflare, post of 18 November 2025, read on 29 November 2026.",
    ],
    sentences: [
      "Sivec Outdoor is an invented online shop for hiking and outdoor gear, and since 2 November fewer orders have been coming from Germany.",
      "You pick your own suspect first, then test five suspects across eight data sources and link two sources until one cause is left.",
      "Then you predict when Austria will drop, see what a morning briefing would have reported and take home the kit and Root Cause Check.",
      "This takes about {minutes} minutes.",
    ],
    start: "Pick your suspect",
    footnote: "No AI runs on this page. The firm is invented, what you choose stays in your browser, and the Claude answer is a recording.",
  },
};
