import type { DemoIntroData, DemoShellVersion } from "@/lib/demo-intro";

/**
 * The intro of this demo (language-standard B.8) on the Glas shell. The case is invented: Birkenhof Software ships a
 * change, every check stays green, and the app has been answering with its sign-in page for hours. The news is the public
 * case of slide 2 of the workshop (26 February 2026), printed with its sources and the day they were read. The footnote
 * says that the firm is invented and that the visitor's choices stay in the tab; "no AI runs here" is said once, under
 * the stage (demos.ts, syntheticDataLabel). While no take exists (SCENE is null) nothing here promises a recording; the
 * sentence returns when a take is accepted.
 */
export const SHELL: DemoShellVersion = "v4";

/**
 * The shell draws the Claude window under the last beat when a take exists; the demo draws its own take-home and, while
 * no take exists, the panel "Noch nicht aufgezeichnet".
 */
export const TAKEHOME_IN_STAGE = false;

export const INTRO: DemoIntroData = {
  de: {
    title: "Finden, ab wann ein grünes Dashboard nichts mehr zeigt",
    news: [
      "Am 26.2.2026 führte Claude Code bei DataTalks.Club einen Löschbefehl aus, der die Produktionsumgebung samt Datenbank entfernte; der Gründer hatte den Plan nicht selbst durchgesehen.",
      "Quelle: Beitrag des Gründers vom 6.3.2026 und Tom's Hardware vom 7.3.2026, gelesen am 6.12.2026.",
    ],
    sentences: [
      "Birkenhof Software ist eine erfundene Firma mit vier Diensten, und seit der letzten Auslieferung zeigen alle Prüfungen Grün.",
      "Du wählst je Dienst den Weg und findest das Grün ohne Aussage.",
      "Am Ende nimmst du ein Blatt für deine eigenen Dienste und den Skill ausliefern-pruefen mit.",
      "Das dauert etwa {minutes} Minuten.",
    ],
    start: "Die Wege wählen",
    footnote: "Die Firma ist erfunden, und deine Eingaben bleiben im Browser.",
  },
  en: {
    title: "Find out from when a green dashboard shows nothing",
    news: [
      "On 26 February 2026 Claude Code deleted the production environment of DataTalks.Club, database included; the founder had not reviewed the plan.",
      "Source: the founder's post of 6 March 2026 and Tom's Hardware of 7 March 2026, read on 6 December 2026.",
    ],
    sentences: [
      "Birkenhof Software is an invented firm with four services, and since the last release every check shows green.",
      "You choose a route per service and find the green that says nothing.",
      "At the end you take home a sheet for your own services and the skill ship-check.",
      "This takes about {minutes} minutes.",
    ],
    start: "Choose the routes",
    footnote: "The firm is invented, and what you type stays in your browser.",
  },
};
