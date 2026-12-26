import type { Locale } from "@/lib/i18n/locale";
import type { DefChapterId } from "./types";

export interface DataEngineeringFundamentalsCourseCopy {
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
    readonly chaptersTitle: string;
    readonly chaptersIntro: string;
    /** What the reader does in each chapter. */
    readonly chapters: Readonly<Record<DefChapterId, string>>;
    readonly breadcrumbs: readonly [string, string, string];
    readonly jsonLdDescription: string;
  };
  readonly reader: {
    readonly navLabel: string;
    readonly openNavLabel: string;
    readonly closeNavLabel: string;
    readonly paginationLabel: string;
    readonly previous: string;
    readonly next: string;
    readonly certificate: string;
    readonly notFoundTitle: string;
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
    readonly eyebrow: string;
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
  readonly socialImage: {
    readonly eyebrow: string;
    readonly description: string;
    readonly facts: readonly string[];
    readonly topics: readonly string[];
  };
}

export const DATA_ENGINEERING_FUNDAMENTALS_COURSE_COPY = Object.freeze({
  de: {
    landingMetadata: {
      title:
        "Data Engineering Fundamentals: Datenpipelines von der Quelle bis zur Bereitstellung",
      description:
        "Zwölf Kapitel und 17 Simulationen zu Speicherformaten, Streaming, Orchestrierung, Datenqualität und Governance.",
    },
    landing: {
      title: "Datenpipelines Station für Station",
      lead: "Data Engineering Fundamentals hat zwölf Kapitel und 17 Simulationen. Du folgst den Daten von der Quelle bis zur Bereitstellung und probierst die Entscheidungen an jeder Station selbst aus.",
      facts:
        "Der Kurs dauert etwa 90 Minuten und hat ein mittleres Niveau. Er kostet nichts, und du brauchst kein Konto.",
      finish: "Teilnahmebestätigung öffnen",
      progressLabel: "Kapitelfortschritt",
      unitLabel: "Kapitel",
      figure: {
        title: "Was bricht, wenn eine Schicht ausfällt?",
        text: "Das Modell zeigt einen Daten-Stack mit sieben Schichten. Verfolge eine Abfrage nach unten und wieder zurück. Schalte dann den Fehlermodus ein und wähle eine Schicht aus. Grau wird alles, was von ihr abhängt.",
        source: "Aus dem Kapitel Grundlagen",
      },
      chaptersTitle: "Die zwölf Kapitel",
      chaptersIntro: "Alle Kapitel sind offen, du kannst mit jedem anfangen.",
      chapters: {
        home: "Du siehst die ganze Pipeline vom Anfang bis zum Ende.",
        fund: "Du lernst, wie Speicher, Dateiformat und Engine bestimmen, was eine Abfrage kostet.",
        ingest:
          "Du trennst Ereigniszeit und Verarbeitungszeit und legst fest, was mit Nachzüglern passiert.",
        stream:
          "Du verfolgst Ereignisse durch Kafka und Flink und entfernst Duplikate an der Grenze zum Warehouse.",
        store:
          "Du siehst, wie ein fehlerhafter Tag alle Folgetage verfälscht, und behebst ihn per Backfill.",
        comp: "Du siehst, wie ein Planer die Join-Strategie wählt und was veraltete Statistiken anrichten.",
        orch: "Du lernst, Tasks so zu schreiben, dass ein zweiter Lauf keine Zeilen verdoppelt.",
        qual: "Du ordnest Prüfungen den Fehlern zu, die sie finden, und lässt Verbraucher auf ein Qualitätssignal warten.",
        disc: "Du findest Zuständigkeit, Vertrag und Lineage eines Datensatzes.",
        serve:
          "Du findest heraus, warum zwei Dashboards für dieselbe Metrik zwei Zahlen zeigen.",
        gov: "Du prüfst Spalten, Zugriffsrechte und Transformationen vor dem Deployment.",
        cap: "Du änderst in einer simulierten Pipeline eine von sechs Kontrollen und prüfst das Ergebnis.",
      },
      breadcrumbs: ["Start", "Kurse", "Data Engineering Fundamentals"],
      jsonLdDescription:
        "Zwölf Kapitel zu Entwurf und Betrieb von Datenpipelines, mit 17 Simulationen und Abschlussprojekt.",
    },
    reader: {
      navLabel: "Kapitelnavigation",
      openNavLabel: "Kapitelnavigation öffnen",
      closeNavLabel: "Kapitelnavigation schließen",
      paginationLabel: "Kapitel wechseln",
      previous: "← Vorheriges Kapitel",
      next: "Nächstes Kapitel →",
      certificate: "Teilnahmebestätigung öffnen →",
      notFoundTitle: "Kapitel nicht gefunden",
    },
    certificateMetadata: {
      title: "Teilnahmebestätigung: Data Engineering Fundamentals",
      description:
        "Lokale Teilnahmebestätigung für Data Engineering Fundamentals herunterladen.",
    },
    verificationMetadata: {
      title: "Zertifikatdaten lesen: Data Engineering Fundamentals",
      description:
        "Liest die lokal kodierten Daten einer Teilnahmebestätigung. Sie sind nicht servergeprüft und nicht kryptografisch signiert.",
    },
    error: {
      eyebrow: "Data Engineering / Fehler",
      title: "Das Kapitel konnte nicht geladen werden",
      body: "Die Kursansicht ist fehlgeschlagen. Dein Lernstand ist unverändert.",
      retry: "Erneut laden",
      back: "Zur Kursübersicht",
    },
    notFound: {
      title: "Kapitel nicht gefunden",
      body: "Dieses Kapitel gibt es im Kurs nicht.",
      back: "Alle Kapitel anzeigen",
    },
    socialImage: {
      eyebrow: "Open-Source-Kurs",
      description:
        "Zwölf Kapitel und 17 Simulationen zu Entwurf und Betrieb von Datenpipelines.",
      facts: ["MIT", "kostenlos", "im Browser"],
      topics: ["Speicher", "Streaming", "Orchestrierung", "Datenqualität"],
    },
  },
  en: {
    landingMetadata: {
      title:
        "Data Engineering Fundamentals: data pipelines from source to serving",
      description:
        "Twelve chapters and 17 simulations on storage formats, streaming, orchestration, data quality, and governance.",
    },
    landing: {
      title: "Data pipelines, stage by stage",
      lead: "Data Engineering Fundamentals has twelve chapters and 17 simulations. You follow the data from its source to serving and try the decisions at each stage yourself.",
      facts:
        "The course takes about 90 minutes and is at intermediate level. It costs nothing, and you need no account.",
      finish: "Open the certificate of participation",
      progressLabel: "Chapter progress",
      unitLabel: "chapters",
      figure: {
        title: "What breaks when one layer fails?",
        text: "The model shows a data stack with seven layers. Follow a query down and back up. Then switch on failure mode and pick a layer. Everything that depends on it turns grey.",
        source: "From the chapter Core Fundamentals",
      },
      chaptersTitle: "The twelve chapters",
      chaptersIntro:
        "Every chapter is open, so you can begin with any of them.",
      chapters: {
        home: "You see the whole pipeline from start to end.",
        fund: "You learn how storage, file format and engine decide what a query costs.",
        ingest:
          "You separate event time from processing time and decide what happens to late events.",
        stream:
          "You follow events through Kafka and Flink and remove duplicates at the warehouse boundary.",
        store:
          "You see how one bad day distorts every day after it and repair it with a backfill.",
        comp: "You see how a planner picks the join strategy and what stale statistics do to it.",
        orch: "You learn to write tasks whose second run does not double the rows.",
        qual: "You match checks to the errors they find and make consumers wait for a quality signal.",
        disc: "You find the owner, the contract and the lineage of a dataset.",
        serve:
          "You find out why two dashboards show two numbers for the same metric.",
        gov: "You check columns, access rights and transformations before deployment.",
        cap: "You change one of six controls in a simulated pipeline and check the result.",
      },
      breadcrumbs: ["Home", "Courses", "Data Engineering Fundamentals"],
      jsonLdDescription:
        "Twelve chapters on data-pipeline design and operation, with 17 simulations and a capstone.",
    },
    reader: {
      navLabel: "Chapter navigation",
      openNavLabel: "Open chapter navigation",
      closeNavLabel: "Close chapter navigation",
      paginationLabel: "Change chapter",
      previous: "← Previous chapter",
      next: "Next chapter →",
      certificate: "Open completion record →",
      notFoundTitle: "Chapter not found",
    },
    certificateMetadata: {
      title: "Certificate of participation: Data Engineering Fundamentals",
      description:
        "Download the local completion record for Data Engineering Fundamentals.",
    },
    verificationMetadata: {
      title: "Read completion-record data: Data Engineering Fundamentals",
      description:
        "Reads the locally encoded data of a completion record. The data is not server-verified or cryptographically signed.",
    },
    error: {
      eyebrow: "Data Engineering / error",
      title: "The chapter could not load",
      body: "The course view failed. Your progress is unchanged.",
      retry: "Reload",
      back: "Back to course overview",
    },
    notFound: {
      title: "Chapter not found",
      body: "This course has no such chapter.",
      back: "View all chapters",
    },
    socialImage: {
      eyebrow: "Open-source course",
      description:
        "Twelve chapters and 17 simulations on data-pipeline design and operation.",
      facts: ["MIT", "free", "browser-based"],
      topics: ["storage", "streaming", "orchestration", "data quality"],
    },
  },
}) satisfies Readonly<Record<Locale, DataEngineeringFundamentalsCourseCopy>>;

export function getDataEngineeringFundamentalsCourseCopy(
  locale: Locale,
): DataEngineeringFundamentalsCourseCopy {
  return DATA_ENGINEERING_FUNDAMENTALS_COURSE_COPY[locale];
}
