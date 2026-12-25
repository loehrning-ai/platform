import type { Locale } from "@/lib/i18n/locale";
import type { DsNumberedChapterId } from "./types";

export interface DataScienceCourseCopy {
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
    readonly outcomesTitle: string;
    readonly outcomes: readonly string[];
    readonly chaptersTitle: string;
    readonly chaptersIntro: string;
    /** What the reader does in each chapter. */
    readonly chapters: Readonly<Record<DsNumberedChapterId, string>>;
  };
  readonly reader: {
    readonly navLabel: string;
    readonly paginationLabel: string;
    readonly previous: string;
    readonly next: string;
    readonly certificate: string;
    readonly notFoundTitle: string;
  };
  readonly breadcrumbs: readonly [string, string, string];
  readonly jsonLdDescription: string;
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
}

export const DATA_SCIENCE_COURSE_COPY = Object.freeze({
  de: {
    landingMetadata: {
      title: "Data Science Fundamentals: interaktiver Kurs",
      description:
        "Zwölf interaktive Kapitel von Exploration über Experimente und Kausalität bis zum Produktionsbetrieb.",
    },
    landing: {
      title: "Mit Daten entscheiden",
      lead: "Data Science Fundamentals hat zwölf Kapitel und 37 Simulationen. Du gehst einmal durch die Arbeit an einem Modell, vom ersten Blick auf die Daten bis zum Betrieb, und stellst in jedem Kapitel selbst etwas ein.",
      facts:
        "Der Kurs dauert knapp zwei Stunden und hat ein mittleres Niveau. Er kostet nichts, und du brauchst kein Konto.",
      finish: "Teilnahmebestätigung öffnen",
      progressLabel: "Kapitelfortschritt",
      unitLabel: "Kapitel",
      figure: {
        title: "Warum steigen Eisverkauf und Ertrinkungsfälle gemeinsam?",
        text: "Beide Werte hängen an der Temperatur. Blende sie mit „Confounder anzeigen“ ein: Innerhalb einer Temperaturgruppe ist der starke Zusammenhang weg. Die Punkte sind erzeugte Beispieldaten.",
        source: "Aus Kapitel 9, Kausalität",
      },
      outcomesTitle: "Das kannst du danach",
      outcomes: [
        "Du prüfst Datensätze und trainierst Modelle ohne verstecktes Leakage.",
        "Du wertest Konfusionsmatrix, Schwellenwerte und Kalibrierung aus.",
        "Du planst A/B-Tests mit Power, MDE und CUPED.",
        "Du unterscheidest Korrelation und Kausalität mit DAGs.",
        "Du überwachst Drift, trainierst neu und bereitest Rollbacks vor.",
      ],
      chaptersTitle: "Die zwölf Kapitel",
      chaptersIntro: "Alle Kapitel sind offen, du kannst mit jedem anfangen.",
      chapters: {
        fund: "Zieh Stichproben und sieh zu, wie ihre Mittelwerte zusammenrücken.",
        explore: "Untersuche Verteilungen, Ausreißer und Korrelationen.",
        clean:
          "Ergänze fehlende Werte und skaliere Daten, ohne Informationen aus der Zukunft einzuschleusen.",
        feature:
          "Kodiere Kategorien, bilde Interaktionen und wähle Merkmale aus.",
        model: "Passe Modelle an und vergleiche Trainings- und Testfehler.",
        eval: "Arbeite mit Konfusionsmatrix, ROC, Kalibrierung und Schwellenwerten.",
        interp:
          "Erkläre einzelne Vorhersagen mit SHAP und LIME und miss, welche Merkmale zählen.",
        exp: "Plane A/B-Tests mit Power und MDE und werte 10.000 Besuche aus.",
        causal: "Lies DAGs und finde Confounder und Backdoor-Pfade.",
        peek: "Führe bis zu 50 Tests parallel aus und zähle die falsch-positiven Ergebnisse.",
        deploy: "Überwache Drift und trainiere neu, wenn ein Signal anschlägt.",
        cap: "Bring einen Betrugsdatensatz vom Audit bis zur Deployment-Prüfung.",
      },
    },
    reader: {
      navLabel: "Kapitelnavigation",
      paginationLabel: "Kapitel wechseln",
      previous: "← Vorheriges Kapitel",
      next: "Nächstes Kapitel →",
      certificate: "Teilnahmebestätigung öffnen →",
      notFoundTitle: "Kapitel nicht gefunden",
    },
    breadcrumbs: ["Start", "Kurse", "Data Science Fundamentals"],
    jsonLdDescription:
      "Zwölf interaktive Kapitel entlang des Data-Science-Zyklus.",
    certificateMetadata: {
      title: "Teilnahmebestätigung: Data Science Fundamentals",
      description:
        "Lokale Teilnahmebestätigung für Data Science Fundamentals herunterladen.",
    },
    verificationMetadata: {
      title: "Zertifikatdaten lesen: Data Science Fundamentals",
      description:
        "Liest die lokal kodierten Daten einer Teilnahmebestätigung. Sie sind nicht servergeprüft und nicht kryptografisch signiert.",
    },
    error: {
      eyebrow: "Data Science / Fehler",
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
  },
  en: {
    landingMetadata: {
      title: "Data Science Fundamentals: interactive course",
      description:
        "Twelve interactive chapters from exploration through experiments and causality to production.",
    },
    landing: {
      title: "Turn data into decisions",
      lead: "Data Science Fundamentals has twelve chapters and 37 simulations. You go through the work on a model once, from the first look at the data to running it, and set something yourself in every chapter.",
      facts:
        "The course takes just under two hours and is at intermediate level. It costs nothing, and you need no account.",
      finish: "Open the certificate of participation",
      progressLabel: "Chapter progress",
      unitLabel: "chapters",
      figure: {
        title: "Why do ice cream sales and drownings rise together?",
        text: "Both depend on the temperature. Bring it in with “Reveal confounder”: within one temperature group, the strong link is gone. The points are generated sample data.",
        source: "From chapter 9, Causal",
      },
      outcomesTitle: "What you can do afterwards",
      outcomes: [
        "You inspect datasets and train models without hidden leakage.",
        "You read confusion matrices, thresholds and calibration.",
        "You plan A/B tests with power, MDE and CUPED.",
        "You separate correlation from causation with DAGs.",
        "You monitor drift, retrain and prepare rollbacks.",
      ],
      chaptersTitle: "The twelve chapters",
      chaptersIntro:
        "Every chapter is open, so you can begin with any of them.",
      chapters: {
        fund: "Draw samples and watch their means move closer together.",
        explore: "Inspect distributions, outliers and correlations.",
        clean:
          "Fill in missing values and scale data without letting in information from the future.",
        feature: "Encode categories, form interactions and select features.",
        model: "Fit models and compare training and test error.",
        eval: "Work with the confusion matrix, ROC, calibration and thresholds.",
        interp:
          "Explain single predictions with SHAP and LIME and measure which features count.",
        exp: "Plan A/B tests with power and MDE and read 10,000 visits.",
        causal: "Read DAGs and find confounders and backdoor paths.",
        peek: "Run up to 50 tests in parallel and count the false positives.",
        deploy: "Monitor drift and retrain when a signal fires.",
        cap: "Take a fraud dataset from the audit to the deployment review.",
      },
    },
    reader: {
      navLabel: "Chapter navigation",
      paginationLabel: "Change chapter",
      previous: "← Previous chapter",
      next: "Next chapter →",
      certificate: "Open completion record →",
      notFoundTitle: "Chapter not found",
    },
    breadcrumbs: ["Home", "Courses", "Data Science Fundamentals"],
    jsonLdDescription:
      "Twelve interactive chapters along the data science loop.",
    certificateMetadata: {
      title: "Certificate of participation: Data Science Fundamentals",
      description:
        "Download the local completion record for Data Science Fundamentals.",
    },
    verificationMetadata: {
      title: "Read completion-record data: Data Science Fundamentals",
      description:
        "Reads the locally encoded data of a completion record. The data is not server-verified or cryptographically signed.",
    },
    error: {
      eyebrow: "Data Science / error",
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
  },
}) satisfies Readonly<Record<Locale, DataScienceCourseCopy>>;

export function getDataScienceCourseCopy(
  locale: Locale,
): DataScienceCourseCopy {
  return DATA_SCIENCE_COURSE_COPY[locale];
}
