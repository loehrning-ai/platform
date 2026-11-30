import type { DemoIntroData, DemoShellVersion } from "@/lib/demo-intro";

/**
 * The intro of this demo (language-standard B.8) on the Glas shell. The case is invented: an online
 * shop in Skopje loses orders from Germany from 2 November, and the cause sits in no change log. The
 * news is the real case of slide 2 of the workshop (Cloudflare, 18 November 2025), printed with its
 * source and the day it was read. The footnote says that no AI runs here, that the firm is invented,
 * that the visitor's choices stay in the tab and that the Claude answer is a recording.
 */
export const SHELL: DemoShellVersion = "v4";

/** The last beat draws the digest, the take-home and the Claude window in the stage. */
export const TAKEHOME_IN_STAGE = true;

export const INTRO: DemoIntroData = {
  de: {
    title: "Ursachen finden: Daten verbinden, jeden Verdacht prüfen",
    news: [
      "Am 18.11.2025 fielen viele Webseiten aus. Cloudflare nannte als Auslöser eine Rechteänderung in einer Datenbank um 11:05 UTC, keinen Angriff.",
      "Quelle: Cloudflare, Beitrag vom 18.11.2025, abgerufen am 29.11.2026.",
    ],
    sentences: [
      "Der erfundene Onlineshop Sivec Outdoor aus Skopje verliert seit dem 2.11. Bestellungen aus Deutschland.",
      "Du setzt zuerst einen Verdacht, bohrst durch acht Datenquellen und verbindest zwei davon, bis eine Ursache übrig bleibt.",
      "Dann sagst du voraus, wann Österreich fällt, lässt den Morgen-Check durch die Wochen laufen und nimmst Kit und Skill mit.",
      "Das dauert etwa {minutes} Minuten.",
    ],
    start: "Mit dem Verdacht starten",
    footnote: "Auf dieser Seite läuft keine KI. Die Firma ist erfunden, deine Eingaben bleiben im Browser, und die Claude-Antwort ist eine Aufzeichnung.",
  },
  en: {
    title: "Find the cause: join the data, test every suspect",
    news: [
      "On 18 November 2025 many websites went down. Cloudflare named a database permissions change at 11:05 UTC as the trigger, not an attack.",
      "Source: Cloudflare, post of 18 November 2025, read on 29 November 2026.",
    ],
    sentences: [
      "The invented online shop Sivec Outdoor in Skopje has been losing orders from Germany since 2 November.",
      "You first set a suspect, drill through eight data sources and join two of them until one cause is left.",
      "Then you call the day Austria must fall, run the morning check through the weeks, and take the kit and the skill home.",
      "This takes about {minutes} minutes.",
    ],
    start: "Start with your suspect",
    footnote: "No AI runs on this page. The firm is invented, what you choose stays in your browser, and the Claude answer is a recording.",
  },
};
