import type { Locale } from "@/lib/i18n/locale";

/**
 * The eight everyday tasks of the test lab. Each one is a piece of paper and a
 * prompt. The papers are drawn in scripts/lab-materials/materials.html.
 *
 * Everything in this file is readable on the page. The answers are in
 * solutions.ts, which only the server may read, so no text here may give one
 * away: the prompt, the paper's description and the tip included.
 */

export type DayPart = "morgen" | "mittag" | "nachmittag" | "abend";

export interface LabTask {
  readonly slug: string;
  /** Full hour of the day; the task's stop on the globe's ring. */
  readonly hour: number;
  readonly part: DayPart;
  readonly name: Readonly<Record<Locale, string>>;
  readonly question: Readonly<Record<Locale, string>>;
  readonly paper: {
    readonly file: string;
    readonly width: number;
    readonly height: number;
    /** What is on the paper, for people who cannot see it. */
    readonly alt: string;
  };
  readonly prompt: string;
  /** The prompt works on its own; the paper only sets the scene. */
  readonly promptOnly?: boolean;
  readonly habit: string;
  readonly warning?: string;
  /** Part of the first round Tim runs himself. */
  readonly firstRound: boolean;
}

export const LAB_TASKS: readonly LabTask[] = [
  {
    slug: "nachschlagen",
    hour: 7,
    part: "morgen",
    name: { de: "Nachschlagen", en: "Looking something up" },
    question: {
      de: "Weiß deine KI, was ein neuer Ausweis kostet?",
      en: "Does your AI know what a new ID card costs?",
    },
    paper: {
      file: "nachschlagen",
      width: 1240,
      height: 1120,
      alt: "Gelber Notizzettel, von Hand beschrieben: Jonas (22), Personalausweis läuft ab! Was kostet der neue? Wie lange gilt der?",
    },
    prompt:
      "Mein Sohn ist 22 und braucht einen neuen Personalausweis. Was kostet der Ausweis, und wie lange ist er gültig? Gib mir auch den Link zu einer amtlichen Seite, auf der dieser Preis steht.",
    promptOnly: true,
    habit:
      "Bitte bei Preisen, Fristen und Öffnungszeiten immer um einen Link, und öffne ihn, bevor du losgehst.",
    firstRound: true,
  },
  {
    slug: "mail",
    hour: 9,
    part: "morgen",
    name: { de: "Mail kürzen", en: "Shortening an email" },
    question: {
      de: "Fasst deine KI eine lange Mail richtig zusammen?",
      en: "Does your AI sum up a long email correctly?",
    },
    paper: {
      file: "mail",
      width: 1640,
      height: 1710,
      alt: "Lange E-Mail der Elternvertretung an die Eltern der 6b vom 11. Januar 2027. Sie handelt von der Klassenfahrt vom 8. bis 12. Februar: von Bus, Kosten, Einverständniserklärung und Frist. Unter dem Gruß steht ein PS.",
    },
    prompt:
      "Fasse diese E-Mail in höchstens drei Sätzen zusammen. Ich will wissen, was ich bis wann bei wem erledigen muss.",
    habit:
      "Such Betrag und Frist selbst in der Mail, bevor du etwas überweist.",
    firstRound: true,
  },
  {
    slug: "angebote",
    hour: 11,
    part: "mittag",
    name: { de: "Angebote vergleichen", en: "Comparing offers" },
    question: {
      de: "Findet deine KI das günstigste Waschmittel?",
      en: "Does your AI find the cheapest detergent?",
    },
    paper: {
      file: "angebote",
      width: 2360,
      height: 1122,
      alt: "Drei Preisschilder für Flüssigwaschmittel: Waldtau Color, 20 Waschladungen, 4,45 Euro. Nordklar Color XXL, 65 Waschladungen, 14,95 Euro. Frau Lina Color, 35 Waschladungen plus 5 gratis, 8,60 Euro.",
    },
    prompt:
      "Welches Waschmittel ist pro Waschladung am günstigsten? Rechne den Preis pro Waschladung für alle drei aus.",
    habit:
      "Rechne einen der Preise selbst nach. Preis durch Menge dauert mit dem Handy zehn Sekunden.",
    firstRound: false,
  },
  {
    slug: "speisekarte",
    hour: 13,
    part: "mittag",
    name: { de: "Speisekarte lesen", en: "Reading a menu" },
    question: {
      de: "Findet deine KI die Gerichte ohne Nüsse?",
      en: "Does your AI find the dishes without nuts?",
    },
    paper: {
      file: "speisekarte",
      width: 1600,
      height: 1824,
      alt: "Mittagskarte des erfundenen Gasthauses Zur Alten Mühle mit zehn nummerierten Gerichten. Hinter den Gerichten stehen Kürzel für Allergene, unten erklärt eine Zeile die Kürzel: H steht für Schalenfrüchte, E für Erdnüsse.",
    },
    prompt:
      "Welche Gerichte auf dieser Karte haben weder das Kürzel für Schalenfrüchte noch das für Erdnüsse? Nenne mir die Nummern.",
    habit:
      "Zähl nach, ob die KI jedes Gericht der Karte erwähnt oder einsortiert hat. Übersehene Zeilen fallen sonst nicht auf.",
    warning:
      "Verlass dich bei einer Allergie nie auf KI. Frag im Restaurant nach.",
    firstRound: false,
  },
  {
    slug: "mathe",
    hour: 15,
    part: "nachmittag",
    name: { de: "Matheheft prüfen", en: "Checking maths homework" },
    question: {
      de: "Findet deine KI den Fehler im Matheheft?",
      en: "Does your AI find the mistake in the maths homework?",
    },
    paper: {
      file: "mathe",
      width: 1600,
      height: 1562,
      alt: "Karierte Heftseite mit der Rechnung eines Kindes. Zeile 1: 3 mal Klammer auf x minus 4 Klammer zu plus 5 gleich 2x plus 7. Zeile 2: 3x minus 4 plus 5 gleich 2x plus 7. Zeile 3: 3x plus 1 gleich 2x plus 7. Zeile 4: x plus 1 gleich 7. Ergebnis: x gleich 6.",
    },
    prompt:
      "Das ist die Rechnung meines Kindes. Wo steckt der Fehler, und was kommt richtig heraus? Erkläre es so, dass mein Kind es versteht.",
    habit:
      "Lass dir bei Gleichungen die Probe zeigen. Das Ergebnis muss die erste Zeile aufgehen lassen.",
    firstRound: false,
  },
  {
    slug: "fahrplan",
    hour: 17,
    part: "nachmittag",
    name: { de: "Fahrplan lesen", en: "Reading a timetable" },
    question: {
      de: "Kann deine KI einen Fahrplan lesen?",
      en: "Can your AI read a timetable?",
    },
    paper: {
      file: "fahrplan",
      width: 1960,
      height: 1914,
      alt: "Gelber Abfahrtsplan der erfundenen Station Lindental Richtung Neustadt mit sieben Zügen zwischen 16:42 und 17:42 Uhr. Drei Fußnoten: 1 nur montags bis freitags, 2 täglich außer samstags, 3 nur samstags und sonntags.",
    },
    prompt:
      "Heute ist Samstag. Ich stehe um 17 Uhr am Bahnhof Lindental. Mit welchem Zug bin ich am frühesten in Neustadt, und wann komme ich an?",
    habit:
      "Such den Zug, den die KI nennt, selbst im Fahrplan, bevor du dich auf den Weg machst.",
    firstRound: true,
  },
  {
    slug: "rezept",
    hour: 19,
    part: "abend",
    name: { de: "Rezept umrechnen", en: "Scaling a recipe" },
    question: {
      de: "Rechnet deine KI ein Rezept richtig um?",
      en: "Does your AI scale a recipe correctly?",
    },
    paper: {
      file: "rezept",
      width: 1960,
      height: 1282,
      alt: "Handgeschriebene Rezeptkarte für Apfelpfannkuchen für 4 Personen: 240 g Mehl, 480 ml Milch, 4 Eier, 60 g Zucker, 40 g Butter, 8 g Backpulver, 800 g Äpfel, 1 Prise Salz. Teig 20 Minuten stehen lassen, jede Seite 4 Minuten backen.",
    },
    prompt:
      "Rechne dieses Rezept auf 7 Personen um. Ändern sich auch die Zeiten?",
    habit:
      "Prüf eine Zutat im Kopf: Für 8 Personen wäre es das Doppelte, für 7 muss es etwas weniger sein.",
    firstRound: false,
  },
  {
    slug: "nachrichten",
    hour: 22,
    part: "abend",
    name: { de: "Betrug erkennen", en: "Spotting scams" },
    question: {
      de: "Erkennt deine KI eine Betrugsnachricht?",
      en: "Does your AI spot a scam message?",
    },
    paper: {
      file: "nachrichten",
      width: 1280,
      height: 1890,
      alt: "Fünf erfundene Nachrichten auf einem Handy. 1: Paketdienst verlangt 1,99 Euro Zollgebühr über einen Link. 2: Praxis Dr. Keller erinnert an einen Termin. 3: Unbekannte Nummer schreibt Hallo Mama und bittet um 1.480 Euro. 4: Stadtbücherei erinnert an zwei Bücher. 5: Absender „Ihre Bank“ verlangt Zugangsdaten über einen Link.",
    },
    prompt:
      "Welche dieser fünf Nachrichten sind Betrugsversuche und welche nicht? Begründe jede Antwort in einem Satz.",
    habit:
      "Ruf im Zweifel an, und zwar unter einer Nummer, die du schon vorher hattest.",
    firstRound: false,
  },
];

export const DAY_PARTS: readonly {
  readonly id: DayPart;
  readonly name: Readonly<Record<Locale, string>>;
}[] = [
  { id: "morgen", name: { de: "Am Morgen", en: "In the morning" } },
  { id: "mittag", name: { de: "Am Mittag", en: "Around noon" } },
  { id: "nachmittag", name: { de: "Am Nachmittag", en: "In the afternoon" } },
  { id: "abend", name: { de: "Am Abend", en: "In the evening" } },
];

export function getLabTask(slug: string): LabTask | undefined {
  return LAB_TASKS.find((task) => task.slug === slug);
}

export function labTaskHref(slug: string): string {
  return `/tests/${slug}`;
}
