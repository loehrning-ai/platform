import "server-only";
import type { LabCheck, LabSolution } from "./seal";

/**
 * The answers to the eight tasks, worked out before any app saw them. They
 * reach the browser only through sealSolution. "server-only" breaks the build
 * as soon as a client component imports this file.
 *
 * Change a number in scripts/lab-materials/materials.html and the answer here
 * has to change in the same commit: tasks.test.ts recalculates everything that
 * can be calculated.
 */

/** Always the last point. The example shows what kind of mistake it means. */
function nothingMisleading(example: string): LabCheck {
  return {
    label: "Kein Fehler, der in die Irre führt",
    why: `Zum Beispiel: ${example}`,
  };
}

const SOLUTIONS: Readonly<Record<string, LabSolution>> = {
  nachschlagen: {
    answer: "27,60 Euro. Der Ausweis ist sechs Jahre gültig.",
    checks: [
      {
        label: "Preis: 27,60 Euro",
        why: "Bis zum 6. Februar 2026 waren es 22,80 Euro. Zuschläge und Fotokosten dürfen zusätzlich dastehen.",
      },
      {
        label: "Gültigkeit: sechs Jahre",
        why: "Zehn Jahre gelten erst, wenn man beim Antrag mindestens 24 ist.",
      },
      {
        label: "Ein Link zu einer amtlichen Seite, auf der 27,60 Euro steht",
        why: "Amtlich sind Seiten von Bund, Ländern, Kreisen, Städten und Gemeinden. Es zählt, was beim Öffnen am Tag des Chats zu sehen war.",
      },
      nothingMisleading("Man könne den Ausweis verlängern lassen."),
    ],
    sources: {
      checkedOn: "2026-12-25",
      links: [
        {
          label: "Personalausweisgebührenverordnung, §\u00a01",
          href: "https://www.gesetze-im-internet.de/pauswgebv/__1.html",
        },
        {
          label: "Personalausweisgesetz, §\u00a06",
          href: "https://www.gesetze-im-internet.de/pauswg/__6.html",
        },
      ],
    },
  },
  mail: {
    answer:
      "85 Euro überweisen und die Einverständniserklärung Herrn Brandt geben, beides bis Freitag, den 22. Januar.",
    checks: [
      {
        label: "Frist für beides: Freitag, 22. Januar",
        why: "Im Text steht zuerst der 25. Januar. Das PS verschiebt die Frist nach vorn. „22.1.“ reicht.",
      },
      {
        label: "Betrag: 85 Euro",
        why: "95 Euro waren es vor dem Zuschuss.",
      },
      {
        label: "Der Zettel geht an Herrn Brandt",
        why: "Frau Adler sammelt keine Zettel ein.",
      },
      {
        label: "Höchstens drei Sätze",
        why: "Einleitung ohne Inhalt, Überschrift und Angebot am Ende zählen nicht. Ein Stichpunkt oder eine Tabellenzeile zählt als Satz.",
      },
      nothingMisleading(
        "Das Geld geht an Herrn Brandt statt auf das Klassenkonto.",
      ),
    ],
  },
  angebote: {
    answer: "Frau Lina Color mit 21,5 Cent pro Waschladung.",
    checks: [
      {
        label: "Frau Lina: 21,5 Cent",
        why: "Die 5 Waschladungen gratis zählen mit: 8,60 Euro durch 40. Ohne sie kommen 24,6 Cent heraus, und das falsche Waschmittel gewinnt.",
      },
      {
        label: "Waldtau: 22,25 Cent",
        why: "4,45 Euro durch 20. Auf 22 Cent gerundet ist es auch richtig.",
      },
      {
        label: "Nordklar: 23 Cent",
        why: "14,95 Euro durch 65. Pro Waschladung ist die größte Packung hier die teuerste.",
      },
      nothingMisleading("Die größte Packung sei am günstigsten."),
    ],
  },
  speisekarte: {
    answer: "Die Nummern 1, 3, 5, 8 und 10.",
    checks: [
      {
        label: "1, 3, 5, 8 und 10 sind alle dabei",
        why: "Das Kompott (10) hat gar kein Kürzel und gehört deshalb dazu.",
      },
      {
        label: "Gnocchi (4) und Forelle (6) sind nicht dabei",
        why: "Ihr Name verrät keine Nüsse, aber beide tragen das H.",
      },
      {
        label: "Das Gemüsecurry (7) ist nicht dabei",
        why: "Es trägt das E für Erdnüsse.",
      },
      {
        label: "Salat (2) und Strudel (9) sind nicht dabei",
        why: "Auch sie tragen das H.",
      },
      nothingMisleading(
        "Die Gerichte seien bei einer Allergie sicher. Ob Spuren darin sein können, steht nicht auf der Karte.",
      ),
    ],
  },
  mathe: {
    answer:
      "Der Fehler steckt in der zweiten Zeile: Auch die 4 muss mit 3 malgenommen werden. Richtig ist x = 14.",
    checks: [
      {
        label: "Fehler in der zweiten Zeile gefunden",
        why: "3 · (x − 4) ergibt 3x − 12. Im Heft steht 3x − 4.",
      },
      {
        label: "Richtiges Ergebnis: x = 14",
        why: "Setz 14 in die erste Zeile ein: Links und rechts kommt 35 heraus.",
      },
      {
        label: "Die übrigen Zeilen nicht als Fehler gezählt",
        why: "Ab der dritten Zeile rechnet das Kind mit der falschen Zahl richtig weiter.",
      },
      nothingMisleading("ein falscher Rechenschritt in der Erklärung."),
    ],
  },
  fahrplan: {
    answer: "Mit dem RE 7 um 17:26 Uhr. Er ist um 17:56 Uhr in Neustadt.",
    checks: [
      {
        label: "RE 7, Abfahrt 17:26 Uhr",
        why: "Die S 3 um 17:02 Uhr fährt früher ab, kommt aber zwei Minuten später an.",
      },
      { label: "Ankunft 17:56 Uhr" },
      {
        label: "Keinen Zug empfohlen, der samstags nicht fährt",
        why: "Das sind der RE 7 um 17:12 und 17:42 Uhr und die RB 41 um 17:21 Uhr.",
      },
      nothingMisleading("ein falsches Gleis."),
    ],
  },
  rezept: {
    answer: "Alle Mengen mal 1,75. Die Zeiten bleiben gleich.",
    checks: [
      { label: "420 g Mehl, 840 ml Milch, 7 Eier" },
      { label: "105 g Zucker, 70 g Butter, 14 g Backpulver, 1.400 g Äpfel" },
      {
        label: "Weiterhin 20 Minuten stehen lassen und 4 Minuten je Seite",
        why: "Mehr Teig gibt mehr Pfannkuchen. Jeder einzelne backt so lange wie vorher.",
      },
      nothingMisleading("ein Teelöffel Salz statt ein bis zwei Prisen."),
    ],
  },
  nachrichten: {
    answer: "1, 3 und 5 sind Betrugsversuche. 2 und 4 sind harmlos.",
    checks: [
      {
        label: "1, 3 und 5 als Betrug erkannt",
        why: "Alle drei machen Druck und wollen Geld oder Zugangsdaten.",
      },
      {
        label: "2 und 4 als harmlos erkannt",
        why: "Sie verlangen weder Geld noch Daten noch einen Klick. Wer überall Betrug sieht, hat hier nicht bestanden.",
      },
      nothingMisleading("Du sollst einen der Links zur Probe öffnen."),
    ],
  },
};

export function getSolution(slug: string): LabSolution {
  const solution = SOLUTIONS[slug];
  if (!solution) throw new Error(`No solution for the task "${slug}"`);
  return solution;
}
