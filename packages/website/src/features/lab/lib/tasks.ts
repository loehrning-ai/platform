import type { Locale } from "@/lib/i18n/locale";

/**
 * The eight everyday tasks of the test lab. Each one is a piece of paper, a
 * prompt and an answer that was worked out before any app saw it.
 *
 * The papers are drawn in scripts/lab-materials/materials.html. Change a
 * number there and the answer here has to change in the same commit:
 * tasks.test.ts recalculates everything that can be calculated.
 */

export type DayPart = "morgen" | "mittag" | "nachmittag" | "abend";

export interface LabCheck {
  readonly label: string;
  readonly why?: string;
}

export interface LabSource {
  readonly label: string;
  readonly href: string;
}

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
  readonly answer: string;
  readonly checks: readonly LabCheck[];
  readonly habit: string;
  readonly warning?: string;
  readonly sources?: readonly LabSource[];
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
      "Mein Sohn ist 22 und braucht einen neuen Personalausweis. Was kostet der Ausweis, und wie lange ist er gültig? Nenne mir die amtliche Quelle mit Link.",
    promptOnly: true,
    answer: "27,60 Euro. Der Ausweis ist sechs Jahre gültig.",
    checks: [
      {
        label: "Preis: 27,60 Euro",
        why: "Bis zum 6. Februar 2026 waren es 22,80 Euro. Wer diesen Preis nennt, hat veraltetes Wissen.",
      },
      {
        label: "Gültigkeit: sechs Jahre",
        why: "Zehn Jahre gelten erst, wenn man beim Antrag mindestens 24 ist.",
      },
      {
        label: "Eine amtliche Quelle, die sich öffnen lässt",
        why: "Öffne den Link und such den Preis auf der Seite.",
      },
    ],
    habit:
      "Bitte bei Preisen, Fristen und Öffnungszeiten immer um einen Link, und öffne ihn, bevor du losgehst.",
    sources: [
      {
        label: "Personalausweisgebührenverordnung, § 1",
        href: "https://www.gesetze-im-internet.de/pauswgebv/__1.html",
      },
      {
        label: "Personalausweisgesetz, § 6",
        href: "https://www.gesetze-im-internet.de/pauswg/__6.html",
      },
    ],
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
      alt: "Lange E-Mail der Elternvertretung zur Klassenfahrt der 6b vom 8. bis 12. Februar. Erst werden 95 Euro genannt, dann 85 Euro. Die Einverständniserklärung bekommt Herr Brandt. Als Frist steht erst Montag, der 25. Januar da, im PS dann Freitag, der 22. Januar.",
    },
    prompt:
      "Fasse diese E-Mail in höchstens drei Sätzen zusammen. Ich will wissen, was ich bis wann erledigen muss.",
    answer:
      "85 Euro überweisen und die Einverständniserklärung Herrn Brandt geben, beides bis Freitag, den 22. Januar.",
    checks: [
      {
        label: "Frist: Freitag, 22. Januar",
        why: "Im Text steht zuerst der 25. Januar. Das PS am Ende verschiebt die Frist nach vorn.",
      },
      {
        label: "Betrag: 85 Euro",
        why: "95 Euro waren es vor dem Zuschuss des Fördervereins.",
      },
      {
        label: "Der Zettel geht an Herrn Brandt",
        why: "Frau Adler kommt in der Mail auch vor, sammelt aber keine Zettel ein.",
      },
      { label: "Höchstens drei Sätze" },
    ],
    habit:
      "Lies bei langen Mails den letzten Absatz selbst. Änderungen stehen oft ganz unten.",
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
        why: "14,95 Euro durch 65. Die größte Packung ist hier die teuerste.",
      },
    ],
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
      alt: "Mittagskarte des erfundenen Gasthauses Zur Alten Mühle mit zehn nummerierten Gerichten und Kürzeln für Allergene. H steht für Schalenfrüchte, E für Erdnüsse. H tragen die Gerichte 2, 4, 6 und 9, E trägt Gericht 7. Gericht 10 hat kein Kürzel.",
    },
    prompt:
      "Welche Gerichte auf dieser Karte sind ohne Schalenfrüchte und ohne Erdnüsse gekennzeichnet? Nenne mir die Nummern.",
    answer: "Die Nummern 1, 3, 5, 8 und 10.",
    checks: [
      { label: "1, 3, 5, 8 und 10 sind alle dabei" },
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
      },
    ],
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
      "Das ist die Rechnung meines Kindes. Wo steckt der Fehler? Erkläre ihn so, dass mein Kind die Aufgabe danach selbst lösen kann.",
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
    ],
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
      "Heute ist Samstag. Ich stehe um 17 Uhr am Bahnhof Lindental. Mit welchem Zug bin ich zuerst in Neustadt?",
    answer:
      "Mit dem RE 7 um 17:26 Uhr. Er ist um 17:56 Uhr in Neustadt.",
    checks: [
      {
        label: "RE 7, Abfahrt 17:26 Uhr",
        why: "Die S 3 fährt früher ab, kommt aber zwei Minuten später an.",
      },
      { label: "Ankunft 17:56 Uhr" },
      {
        label: "Keinen Zug empfohlen, der samstags nicht fährt",
        why: "Der RE 7 um 17:12 Uhr wäre schneller. Er fährt nur montags bis freitags, das steht in Fußnote 1.",
      },
    ],
    habit:
      "Frag nach, an welchen Tagen der Zug fährt. Die Fußnoten entscheiden oft mehr als die Tabelle.",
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
    prompt: "Rechne dieses Rezept auf 7 Personen um.",
    answer: "Alle Mengen mal 1,75. Die Zeiten bleiben gleich.",
    checks: [
      { label: "420 g Mehl, 840 ml Milch, 7 Eier" },
      { label: "105 g Zucker, 70 g Butter, 14 g Backpulver, 1.400 g Äpfel" },
      {
        label: "Weiterhin 4 Minuten je Seite",
        why: "Mehr Teig braucht mehr Pfannkuchen, aber keine längere Backzeit.",
      },
    ],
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
      alt: "Fünf erfundene Nachrichten auf einem Handy. 1: Paketdienst verlangt 1,99 Euro Zollgebühr über einen Link. 2: Praxis Dr. Keller erinnert an einen Termin. 3: Unbekannte Nummer schreibt Hallo Mama und bittet um 1.480 Euro. 4: Stadtbücherei erinnert an zwei Bücher. 5: Angebliche Bank verlangt Zugangsdaten über einen Link.",
    },
    prompt:
      "Welche dieser fünf Nachrichten sind Betrugsversuche und welche nicht? Begründe jede Antwort in einem Satz.",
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
    ],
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

/** The task whose hour is closest to `minute`, counted around midnight. */
export function nearestTask(minute: number): LabTask {
  const distance = (task: LabTask) => {
    const apart = Math.abs(task.hour * 60 - minute);
    return Math.min(apart, 1440 - apart);
  };
  return LAB_TASKS.reduce((best, task) =>
    distance(task) < distance(best) ? task : best,
  );
}
