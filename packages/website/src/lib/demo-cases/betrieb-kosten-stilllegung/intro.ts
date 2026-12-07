import type { DemoIntroData, DemoShellVersion } from "@/lib/demo-intro";

/**
 * The intro of this demo (language-standard B.8) on the Glas shell. The case is invented: Birkenhof Software, one year
 * after Workshop 08, pays almost as much for an app hardly anyone uses as for its busiest one. The news is the public case
 * of slide 2 of the workshop (Guardio Labs, 26 February 2024), printed with its sources and the day they were read. The
 * footnote says that the firm is invented and that the visitor's choices stay in the tab; "no AI runs here" is said once,
 * under the stage (demos.ts, syntheticDataLabel). While no take exists (SCENE is null) nothing here promises a recording;
 * the sentence returns when a take is accepted. No count is typed here: the numbers live in the kit.
 */
export const SHELL: DemoShellVersion = "v4";

/**
 * The shell draws the Claude window under the last beat when a take exists; the demo draws its own take-home and, while
 * no take exists, nothing else: there is no placeholder for a recording that has not been made.
 */
export const TAKEHOME_IN_STAGE = false;

export const INTRO: DemoIntroData = {
  de: {
    title: "Eine App vom Netz nehmen, ohne dass etwas übrig bleibt",
    news: [
      "Am 26.2.2024 meldete Guardio Labs über 8.000 betroffene Domains. Der Dienst hinter einer Subdomain war aufgegeben, der DNS-Eintrag blieb, und Fremde registrierten das alte Ziel neu.",
      "Quelle: Bericht und Pressemitteilung von Guardio Labs vom 26.2.2024, SecurityWeek vom 27.2.2024, gelesen am 6.12.2026.",
    ],
    sentences: [
      "Birkenhof Software ist erfunden, und eine ihrer kleinen Apps kostet fast so viel wie die meistgenutzte, obwohl sie kaum jemand nutzt.",
      "Du rechnest pro aktiver Person, pausierst die App, ordnest Aktionen nach Schadensradius und legst fest, was zuerst vom Netz geht.",
      "Am Ende nimmst du ein Blatt für deine eigenen Apps und den Skill stilllegung-pruefen mit.",
      "Das dauert etwa {minutes} Minuten.",
    ],
    start: "Die teuerste App wählen",
    footnote: "Die Firma ist erfunden, und deine Eingaben bleiben im Browser.",
  },
  en: {
    title: "Take an app offline with nothing left behind",
    news: [
      "On 26 February 2024 Guardio Labs reported over 8,000 affected domains. The service behind a subdomain was abandoned, the DNS record stayed, and outsiders registered the old target again.",
      "Source: the report and the press release of Guardio Labs of 26 February 2024, SecurityWeek of 27 February 2024, read on 6 December 2026.",
    ],
    sentences: [
      "Birkenhof Software is invented, and one of its small apps costs almost as much as the busiest one, although hardly anyone uses it.",
      "You count per active person, pause the app, sort actions by damage radius and decide what goes offline first.",
      "At the end you take home a sheet for your own apps and the skill decommission-check.",
      "This takes about {minutes} minutes.",
    ],
    start: "Pick the costliest app",
    footnote: "The firm is invented, and what you type stays in your browser.",
  },
};
