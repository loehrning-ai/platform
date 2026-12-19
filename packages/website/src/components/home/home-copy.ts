import type { Locale } from "@/lib/i18n/locale";

export const HOME_COPY = {
  de: {
    metadata: {
      title: "KI-Kurse, Workshops und offene Lernmaterialien",
      description:
        "Kostenfreie KI-Kurse auf Deutsch und Englisch, dazu Workshops, Bücher, Demos und Open-Source-Werkzeuge, mit Quellen und klaren Zugangsregeln.",
    },
    hero: {
      kicker: "Kostenlos · ohne Konto · Deutsch und Englisch",
      headline: ["KI", "verstehen.", "Sicher anwenden."],
      // Counts are words from the registries ("Vier Kurse", "sieben ...").
      lead: (courses: string, demos: string) =>
        `${courses} Kurse, ${demos} Praxisbeispiele, Workshops und Bücher. Du brauchst kein Konto.`,
      primaryCta: "Lernroute wählen",
      browseLink: "Lieber stöbern",
      factsLabel: "Die Plattform in Zahlen",
      facts: {
        courses: "Kurse",
        lessons: "Lektionen",
        demos: "Praxisbeispiele",
        price: "Preis, ohne Konto",
        priceValue: "0 €",
      },
    },
    offering: {
      headline: "Vier Kurse in fester Reihenfolge",
      sub: (hours: string) =>
        `Jeder Kurs baut auf dem vorherigen auf. Zusammen ca. ${hours} Std.`,
      // Section caption: facts only, never a restated heading.
      routeSignal: (lessons: number) => `${lessons} Lektionen`,
      routeLabel: "Empfohlener Grundlagenpfad",
      lessonLabel: "Lektionen",
      courseOf: (step: number, total: number) => `Kurs ${step} von ${total}`,
      lessonsMeta: (lessons: number, duration: string) =>
        `${lessons} Lektionen · ${duration}`,
      startBadge: "Hier starten",
      viewAllCourses: "Alle Kurse ansehen",
    },
    more: {
      headline: "Weiter gehen",
      // Section caption: facts only.
      boardLabel: (areas: number) => `${areas} Bereiche · ohne Konto`,
      listLabel: "Weitere Lernangebote",
      kickers: {
        deeper: "Tiefer gehen",
        workshops: "Workshops",
        demos: "Praxisbeispiele",
        books: "Lernbücher",
        openSource: "Open Source",
        blog: "Blog",
      },
      lessonsMeta: (lessons: number, duration: string) =>
        `${lessons} Lektionen · ${duration}`,
      workshopKicker: (number: string) => `Workshop ${number}`,
      workshopMeta: (minutes: number) => `ca. ${minutes} Min.`,
      allWorkshops: "Alle Workshops ansehen",
      allWorkshopsMeta: (count: number) => `${count} Workshops`,
      demosTitle: (count: number) => `${count} Demos`,
      demosMeta: "Alle Praxisbeispiele",
      bookMeta: (chapters: number, pages: number, minutes: number) =>
        `${chapters} Kapitel · ${pages} Seiten · ${minutes} Min.`,
      openSourceTitle: "Code, Version, Lizenz",
      openSourceMeta: "MIT-Lizenz",
      blogMeta: (date: string, minutes: number) => `${date} · ${minutes} Min.`,
    },
    tryIt: {
      kicker: "Probier es jetzt",
      headline: "Erst antworten, dann die Lösung",
      idle: "Wähle eine Antwort.",
      right: "Richtig.",
      wrong: "Nicht ganz.",
      yourChoice: "Deine Wahl",
      correct: "Richtig",
      next: "Weiter mit Lektion 1",
    },
    paths: {
      headline: "Wo fängst du an?",
      listLabel: "Drei Einstiege",
      course: (step: number) => `Kurs ${String(step).padStart(2, "0")}`,
      examplesKicker: "Praxisbeispiele",
      zero: "Ich fange bei null an.",
      law: "Ich muss den EU AI Act kennen.",
      apply: "Ich will sofort anwenden.",
      lessonsMeta: (lessons: number, duration: string) =>
        `${lessons} Lektionen · ${duration}`,
      demosMeta: (count: number) => `${count} Demos`,
    },
    account: {
      body: "Kostenloses Konto: Fortschritt und Arbeitsbelege auf jedem Gerät.",
      cta: "Zum Konto",
      author: "Von Tim Löhr",
    },
  },
  en: {
    metadata: {
      title: "AI courses, workshops and open learning materials",
      description:
        "Free AI courses in German and English, plus workshops, books, demos and open-source tools, with sources and clear access rules.",
    },
    hero: {
      kicker: "Free · no account · German and English",
      headline: ["Understand", "AI.", "Apply it safely."],
      lead: (courses: string, demos: string) =>
        `${courses} courses, ${demos} hands-on examples, workshops and books. No account needed.`,
      primaryCta: "Choose a learning route",
      browseLink: "Just browse",
      factsLabel: "The platform in numbers",
      facts: {
        courses: "Courses",
        lessons: "Lessons",
        demos: "Hands-on examples",
        price: "Price, no account",
        priceValue: "€0",
      },
    },
    offering: {
      headline: "Four courses in a fixed order",
      sub: (hours: string) =>
        `Each course builds on the last. About ${hours} hours in total.`,
      routeSignal: (lessons: number) => `${lessons} lessons`,
      routeLabel: "Recommended foundation path",
      lessonLabel: "lessons",
      courseOf: (step: number, total: number) => `Course ${step} of ${total}`,
      lessonsMeta: (lessons: number, duration: string) =>
        `${lessons} lessons · ${duration}`,
      startBadge: "Start here",
      viewAllCourses: "See all courses",
    },
    more: {
      headline: "Go further",
      boardLabel: (areas: number) => `${areas} areas · no account needed`,
      listLabel: "More ways to learn",
      kickers: {
        deeper: "Go deeper",
        workshops: "Workshops",
        demos: "Hands-on examples",
        books: "Learning books",
        openSource: "Open Source",
        blog: "Blog",
      },
      lessonsMeta: (lessons: number, duration: string) =>
        `${lessons} lessons · ${duration}`,
      workshopKicker: (number: string) => `Workshop ${number}`,
      workshopMeta: (minutes: number) => `about ${minutes} min`,
      allWorkshops: "See all workshops",
      allWorkshopsMeta: (count: number) => `${count} workshops`,
      demosTitle: (count: number) => `${count} demos`,
      demosMeta: "See all examples",
      bookMeta: (chapters: number, pages: number, minutes: number) =>
        `${chapters} chapters · ${pages} pages · ${minutes} min`,
      openSourceTitle: "Code, version, licence",
      openSourceMeta: "MIT licence",
      blogMeta: (date: string, minutes: number) => `${date} · ${minutes} min`,
    },
    tryIt: {
      kicker: "Try it now",
      headline: "Answer first, then the solution",
      idle: "Choose an answer.",
      right: "Correct.",
      wrong: "Not quite.",
      yourChoice: "Your choice",
      correct: "Correct",
      next: "Continue with lesson 1",
    },
    paths: {
      headline: "Where do you start?",
      listLabel: "Three ways in",
      course: (step: number) => `Course ${String(step).padStart(2, "0")}`,
      examplesKicker: "Hands-on examples",
      zero: "I am starting from zero.",
      law: "I need to know the EU AI Act.",
      apply: "I want to apply it right away.",
      lessonsMeta: (lessons: number, duration: string) =>
        `${lessons} lessons · ${duration}`,
      demosMeta: (count: number) => `${count} demos`,
    },
    account: {
      body: "Free account: progress and work artifacts on every device.",
      cta: "Go to account",
      author: "By Tim Löhr",
    },
  },
} as const satisfies Readonly<Record<Locale, object>>;

export interface HomeCourseCopy {
  readonly title: string;
  readonly tagline: string;
  readonly duration: string;
}

export const HOME_COURSE_COPY: Readonly<
  Record<Locale, Readonly<Record<string, HomeCourseCopy>>>
> = {
  de: {
    "ki-fuehrerschein": {
      title: "KI-Führerschein",
      tagline: "Daten einstufen, prüfbar briefen, Fehler finden.",
      duration: "ca. 45 Min.",
    },
    "ki-und-gesellschaft": {
      title: "KI und Gesellschaft",
      tagline: "Jobzahlen lesen, Fakes prüfen, Fairness messen.",
      duration: "ca. 40 Min.",
    },
    "eu-ai-act-kurs": {
      title: "EU AI Act Kurs",
      tagline: "Rolle bestimmen, Risikoklasse einordnen, Pflichten ableiten.",
      duration: "ca. 1 Std.",
    },
    "ai-native": {
      title: "Mit KI arbeiten",
      tagline: "Miss den Nutzen, begrenze die Rechte, teste den Ablauf.",
      duration: "ca. 70 Min.",
    },
  },
  en: {
    "ki-fuehrerschein": {
      title: "Everyday AI Literacy",
      tagline: "Classify data, brief checkably, catch errors.",
      duration: "about 45 min",
    },
    "ki-und-gesellschaft": {
      title: "AI and Society",
      tagline: "Read jobs figures, check fakes, measure fairness.",
      duration: "about 40 min",
    },
    "eu-ai-act-kurs": {
      title: "EU AI Act Course",
      tagline: "Determine your role, classify the use case, derive your duties.",
      duration: "about 1 hr",
    },
    "ai-native": {
      title: "Working with AI",
      tagline: "Measure the benefit, limit permissions, test the workflow.",
      duration: "about 70 min",
    },
  },
};

export function homeCourseCopy(locale: Locale, slug: string): HomeCourseCopy {
  const copy = HOME_COURSE_COPY[locale][slug];
  if (!copy)
    throw new Error(
      `Homepage course copy is missing for "${slug}" in ${locale}.`,
    );
  return copy;
}
