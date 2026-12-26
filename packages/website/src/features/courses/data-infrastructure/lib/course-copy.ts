import type { Locale } from "@/lib/i18n/locale";

export interface DataInfraCourseCopy {
  readonly landingMetadata: {
    readonly title: string;
    readonly description: string;
  };
  readonly landing: {
    readonly title: string;
    readonly lead: string;
    readonly facts: string;
    readonly finish: string;
    readonly progressLabel: string;
    readonly unitLabel: string;
    readonly figure: {
      readonly title: string;
      readonly text: string;
      readonly source: string;
    };
    readonly lessonsTitle: string;
    readonly lessonsIntro: string;
    readonly breadcrumbs: readonly [string, string, string];
    readonly jsonLdDescription: string;
  };
  readonly indexMetadata: {
    readonly title: string;
    readonly description: string;
  };
  readonly index: {
    readonly eyebrow: string;
    readonly title: string;
    readonly intro: string;
    readonly trackLabel: (number: number) => string;
    readonly lessonLabel: (number: number) => string;
    readonly duration: (minutes: number) => string;
  };
  readonly reader: {
    readonly navLabel: string;
    readonly progress: (number: number, total: number) => string;
    readonly duration: (minutes: number) => string;
    readonly takeaway: string;
    readonly read: string;
    readonly markRead: string;
    readonly simulatorTitle: (plural: boolean) => string;
    readonly simulatorBody: string;
    readonly complete: string;
    readonly completed: string;
    readonly next: string;
    readonly previous: string;
    readonly notFoundTitle: string;
  };
  readonly progress: {
    readonly overall: string;
    readonly lessons: string;
  };
  readonly certificateMetadata: {
    readonly title: string;
    readonly description: string;
  };
  readonly verificationMetadata: {
    readonly title: string;
    readonly description: string;
  };
  readonly error: {
    readonly title: string;
    readonly body: string;
    readonly retry: string;
    readonly back: string;
  };
  readonly notFound: {
    readonly title: string;
    readonly body: string;
    readonly back: string;
  };
}

export const DATA_INFRA_COURSE_COPY = Object.freeze({
  de: {
    landingMetadata: {
      title: "Data Infrastructure: Systemdesign für Datenplattformen",
      description:
        "Zwölf Lektionen zu Datenmodellen, Speicherformaten, Batch, Streaming, CDC und Datenqualität.",
    },
    landing: {
      title: "Datenplattformen entwerfen",
      lead: "Data Infrastructure hat zwölf Lektionen und 14 interaktive Modelle. In jeder Lektion triffst du eine Entwurfsentscheidung und prüfst, wie sie ausfallen kann und woran du das im Betrieb erkennst.",
      facts:
        "Der Kurs dauert knapp drei Stunden und richtet sich an Fortgeschrittene. Er kostet nichts, und du brauchst kein Konto.",
      finish: "Teilnahmebestätigung öffnen",
      progressLabel: "Lektionsfortschritt",
      unitLabel: "Lektionen",
      figure: {
        title: "Was passiert, wenn ein Consumer ausfällt?",
        text: "Ein Producer verteilt Nachrichten auf vier Partitionen, drei Consumer lesen sie. Sende 40 Nachrichten und lass c1 ausfallen. Dann übernimmt c0 dessen Partitionen, und der Lag wächst. So heißt die Zahl der Nachrichten, die noch niemand gelesen hat.",
        source: "Aus Lektion 8, Streaming",
      },
      lessonsTitle: "Die zwölf Lektionen",
      lessonsIntro:
        "Alle Lektionen sind offen, am besten gehst du der Reihe nach. In der letzten arbeitest du eine offene Aufgabe als Systementwurf aus.",
      breadcrumbs: ["Start", "Kurse", "Data Infrastructure"],
      jsonLdDescription:
        "Zwölf Lektionen zum Systemdesign von Datenplattformen.",
    },
    indexMetadata: {
      title: "Lektionen: Data Infrastructure",
      description:
        "Zwölf Lektionen zu Speicherung, Datentransport und Betrieb von Datenplattformen.",
    },
    index: {
      eyebrow: "Kursübersicht",
      title: "Zwölf Lektionen in vier Tracks.",
      intro: "Arbeite der Reihe nach. Lektion 12 ist der Systemdesign-Fall.",
      trackLabel: (number) => `Track ${String(number).padStart(2, "0")}`,
      lessonLabel: (number) => `Lektion ${String(number).padStart(2, "0")}`,
      duration: (minutes) => `geschätzt ${minutes} Min.`,
    },
    reader: {
      navLabel: "Lektionsnavigation",
      progress: (number, total) => `Lektion ${number} von ${total}`,
      duration: (minutes) => `geschätzt ${minutes} Min.`,
      takeaway: "Kernaussage",
      read: "Gelesen",
      markRead: "Als gelesen markieren",
      simulatorTitle: (plural) =>
        plural ? "Interaktive Modelle" : "Interaktives Modell",
      simulatorBody:
        "Die Modelle nutzen feste Beispieldaten und vereinfachte Regeln; sie messen weder Produktleistung noch reale Latenz oder Kapazität.",
      complete: "Lektion abschließen",
      completed: "Lektion abgeschlossen",
      next: "Nächste Lektion →",
      previous: "← Vorherige Lektion",
      notFoundTitle: "Lektion nicht gefunden",
    },
    progress: { overall: "Gesamtfortschritt", lessons: "Lektionen" },
    certificateMetadata: {
      title: "Teilnahmebestätigung: Data Infrastructure",
      description:
        "Lokale Teilnahmebestätigung für Data Infrastructure herunterladen.",
    },
    verificationMetadata: {
      title: "Zertifikatdaten lesen: Data Infrastructure",
      description:
        "Liest die lokal kodierten Daten einer Teilnahmebestätigung. Sie sind nicht servergeprüft und nicht kryptografisch signiert.",
    },
    error: {
      title: "Data Infrastructure konnte nicht geladen werden",
      body: "Die Kursansicht ist fehlgeschlagen. Dein Lernstand ist unverändert.",
      retry: "Erneut laden",
      back: "Zur Kursübersicht",
    },
    notFound: {
      title: "Lektion nicht gefunden",
      body: "Diese Lektion gibt es in Data Infrastructure nicht.",
      back: "Alle Lektionen anzeigen",
    },
  },
  en: {
    landingMetadata: {
      title: "Data Infrastructure: system design for data platforms",
      description:
        "Twelve lessons on data models, storage formats, batch, streaming, CDC, and data quality.",
    },
    landing: {
      title: "Design data platforms",
      lead: "Data Infrastructure has twelve lessons and 14 interactive models. In each lesson you make one design decision and check how it can fail and how you would see that in production.",
      facts:
        "The course takes just under three hours and is at advanced level. It costs nothing, and you need no account.",
      finish: "Open the certificate of participation",
      progressLabel: "Lesson progress",
      unitLabel: "lessons",
      figure: {
        title: "What happens when a consumer fails?",
        text: "A producer spreads messages over four partitions, and three consumers read them. Press “storm” to send 40 messages, then kill c1. c0 takes over its partitions, and the lag grows. Lag is the number of messages nobody has read yet.",
        source: "From lesson 8, Streaming",
      },
      lessonsTitle: "The twelve lessons",
      lessonsIntro:
        "Every lesson is open, and it is best to take them in order. In the last one you turn an open task into a system design.",
      breadcrumbs: ["Home", "Courses", "Data Infrastructure"],
      jsonLdDescription:
        "Twelve lessons on data-platform system design.",
    },
    indexMetadata: {
      title: "Lessons: Data Infrastructure",
      description:
        "Twelve lessons on storage, data movement, and operating data platforms.",
    },
    index: {
      eyebrow: "Course map",
      title: "Twelve lessons in four tracks.",
      intro: "Work in order. Lesson 12 is the system-design case.",
      trackLabel: (number) => `Track ${String(number).padStart(2, "0")}`,
      lessonLabel: (number) => `Lesson ${String(number).padStart(2, "0")}`,
      duration: (minutes) => `estimated ${minutes} min`,
    },
    reader: {
      navLabel: "Lesson navigation",
      progress: (number, total) => `Lesson ${number} of ${total}`,
      duration: (minutes) => `estimated ${minutes} min`,
      takeaway: "Key takeaway",
      read: "Read",
      markRead: "Mark as read",
      simulatorTitle: (plural) =>
        plural ? "Interactive models" : "Interactive model",
      simulatorBody:
        "These models use fixed sample data and simplified rules; they do not benchmark product latency, throughput, or capacity.",
      complete: "Complete lesson",
      completed: "Lesson complete",
      next: "Next lesson →",
      previous: "← Previous lesson",
      notFoundTitle: "Lesson not found",
    },
    progress: { overall: "Overall progress", lessons: "lessons" },
    certificateMetadata: {
      title: "Certificate of participation: Data Infrastructure",
      description:
        "Download the local completion record for Data Infrastructure.",
    },
    verificationMetadata: {
      title: "Read completion-record data: Data Infrastructure",
      description:
        "Reads the locally encoded data of a completion record. The data is not server-verified or cryptographically signed.",
    },
    error: {
      title: "Data Infrastructure could not load",
      body: "The course view failed. Your progress is unchanged.",
      retry: "Reload",
      back: "Back to course map",
    },
    notFound: {
      title: "Lesson not found",
      body: "Data Infrastructure has no such lesson.",
      back: "View all lessons",
    },
  },
}) satisfies Readonly<Record<Locale, DataInfraCourseCopy>>;

export function getDataInfraCourseCopy(locale: Locale): DataInfraCourseCopy {
  return DATA_INFRA_COURSE_COPY[locale];
}
