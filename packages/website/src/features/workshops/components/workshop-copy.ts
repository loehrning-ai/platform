import type { Locale } from "@/lib/i18n/locale";
import type { Workshop, WorkshopMaterialRole } from "@/features/workshops/catalog/workshops";

/** What a workshop works on: papers that must prove something, or figures. */
export type WorkshopGroup = "documents" | "figures";

export interface WorkshopPageCopy {
  readonly metadata: {
    readonly title: string;
    readonly description: (count: number) => string;
    readonly openGraphDescription: string;
    readonly collectionDescription: string;
    readonly imageAlt: string;
    readonly missingTitle: string;
    readonly detailTitleSuffix: string;
  };
  /** Labels the overview and a workshop's page share. */
  readonly labels: {
    readonly who: string;
    readonly time: string;
    readonly needs: string;
    readonly notCovered: string;
    readonly takeaway: string;
  };
  /** One phrase without a full stop: live with a group, and alone. */
  readonly time: (live: number | undefined, self: number) => string;
  readonly hub: {
    readonly title: string;
    readonly lead: string;
    readonly ask: string;
    /** Split around the linked title of the recommended first workshop. */
    readonly start: readonly [before: string, after: string];
    readonly finder: string;
    readonly empty: string;
    readonly isNew: string;
    readonly view: string;
    readonly groups: Readonly<
      Record<WorkshopGroup, { readonly title: string; readonly lead: string }>
    >;
    /** Takes an already formatted date. */
    readonly heldOn: (date: string) => string;
    /** Said when the slides or the lab are not in the page's language. */
    readonly foreignSlides: string;
    readonly foreignLab: string;
    readonly boundary: string;
    readonly team: {
      readonly title: string;
      readonly text: readonly string[];
      readonly portraitAlt: string;
      readonly selfTitle: string;
      /** Takes the numbers of the workshops whose slides have a presenter view, and those of the others. */
      readonly selfText: (
        numbers: readonly string[],
        others: readonly string[],
      ) => string;
    };
  };
  readonly detail: {
    readonly navigation: string;
    readonly backAria: string;
    readonly allWorkshops: string;
    /** The action of the first material (slides or lab) and of the second one (kit or case). */
    readonly stage: {
      readonly slides: string;
      readonly lab: string;
      readonly kit: string;
      readonly case: string;
    };
    readonly demoAction: string;
    readonly minutes: (minutes: number) => string;
    readonly roleLabels: Readonly<Record<WorkshopMaterialRole, string>>;
    readonly realCompanyData: string;
    readonly source: string;
    readonly published: string;
    /** One plain line in the provenance line when the workshop's own note does not say it. */
    readonly inventedNote: string;
    readonly provenanceHeading: string;
  };
}

/** "Workshop 02", "den Workshops 02, 03 und 04" or, when one is missing, "allen Workshops außer 01". */
function workshopList(
  numbers: readonly string[],
  others: readonly string[],
  and: "und" | "and",
): string {
  if (numbers.length === 1) return `Workshop ${numbers[0]}`;
  if (others.length === 1)
    return and === "und"
      ? `allen Workshops außer ${others[0]}`
      : `All workshops except ${others[0]}`;
  const list = `${numbers.slice(0, -1).join(", ")} ${and} ${numbers.at(-1)}`;
  return and === "und" ? `den Workshops ${list}` : `Workshops ${list}`;
}

export const WORKSHOP_PAGE_COPY: Readonly<Record<Locale, WorkshopPageCopy>> = {
  de: {
    metadata: {
      title: "Workshops für KI im Mittelstand",
      description: (count) =>
        `${count} kostenlose Workshop${count === 1 ? "" : "s"} zu KI bei der Arbeit, mit erfundenem Fall und Material zum Herunterladen.`,
      openGraphDescription:
        "Workshops mit erfundenem Fall und einer Vorlage für deine Arbeit. Material kostenlos, ohne Konto.",
      collectionDescription:
        "Workshops zu KI im Mittelstand mit Folien, Laboren im Browser und Dateien zum Nacharbeiten.",
      imageAlt: "Workshop-Katalog auf loehrning.ai",
      missingTitle: "Workshop nicht gefunden",
      detailTitleSuffix: "Workshop",
    },
    labels: {
      who: "Für wen",
      time: "Dauer",
      needs: "Du brauchst",
      notCovered: "Nicht dabei",
      takeaway: "Du nimmst mit",
    },
    time: (live, self) =>
      live === undefined
        ? `Etwa ${self}\u00a0Minuten allein`
        : `${live}\u00a0Minuten in der Gruppe, etwa ${self} allein`,
    hub: {
      title: "KI-Workshops zum Mitmachen",
      lead: "Du übst an den Dateien einer erfundenen Firma, was KI bei einer Aufgabe im Büro kann und wo sie sich irrt. Folien, Übungen und Dateien sind kostenlos und ohne Anmeldung offen.",
      ask: "Workshop anfragen",
      start: [
        "Zum Einstieg passt ",
        ". Dafür reicht ein Browser.",
      ],
      finder: "Was steht bei dir an?",
      empty: "Derzeit ist kein Workshop veröffentlicht.",
      isNew: "Neu:",
      view: "Workshop ansehen",
      groups: {
        documents: {
          title: "Angebote, Prüfungen und Fragebögen",
          lead: "Du arbeitest mit mehreren Dokumenten und belegst jede Antwort mit der Stelle, an der sie steht.",
        },
        figures: {
          title: "Berichte, Prognosen und Auswertungen",
          lead: "Du prüfst Zahlen aus einer KI oder einem Bericht, bevor jemand danach entscheidet.",
        },
      },
      heldOn: (date) => `Live gehalten am ${date}.`,
      foreignSlides: "Die Folien sind auf Englisch.",
      foreignLab: "Das Labor im Browser ist auf Englisch.",
      boundary:
        "Alle Übungsfirmen sind erfunden, echte Zahlen haben eine Quelle. Die KI-Antworten im Material sind aufgezeichnet oder für die Übung geschrieben.",
      team: {
        title: "Ein Workshop für dein Team",
        text: [
          "Ich halte ihn selbst, zu einem Thema von dieser Seite oder zu einem Ablauf aus eurem Betrieb. Frag mich auch, wenn ihr dabei mit euren eigenen Dateien arbeiten wollt.",
          "Schreib mir, worum es geht, wie viele ihr seid und wann es euch passt.",
        ],
        portraitAlt: "Tim Löhr vor der Golden Gate Bridge",
        selfTitle: "Mit den Folien selbst moderieren",
        selfText: (numbers, others) =>
          `Zu ${workshopList(numbers, others, "und")} gibt es Folien mit einer Moderationsansicht und Notizen. Öffne die Folien am Computer und drück P.`,
      },
    },
    detail: {
      navigation: "Workshopnavigation",
      backAria: "Alle Workshops, zurück zur Übersicht",
      allWorkshops: "Alle Workshops",
      stage: {
        slides: "Folien ansehen",
        lab: "Labor öffnen",
        kit: "Kit herunterladen",
        case: "Fall ansehen",
      },
      demoAction: "Demo öffnen",
      minutes: (minutes) => `${minutes} Min.`,
      roleLabels: {
        deck: "Deck",
        presenter: "Moderation",
        demo: "Demo",
        guide: "Lernbegleiter",
        lab: "Labor",
        case: "Fall",
        card: "Prüfkarte",
        exercise: "Übung",
        kit: "Kit",
        data: "Datensatz",
        hub: "Übersicht",
        builder: "Für Datenteams",
      },
      realCompanyData: "Echte Unternehmensdaten",
      source: "Quelle",
      published: "veröffentlicht",
      inventedNote: "Alle Firmen und Zahlen sind erfunden.",
      provenanceHeading: "Stand und Herkunft",
    },
  },
  en: {
    metadata: {
      title: "Practical AI workshops for business",
      description: (count) =>
        `${count} free workshop${count === 1 ? "" : "s"} on AI at work, with an invented case and materials to download.`,
      openGraphDescription:
        "Workshops with an invented case and a template for your own work. Materials free, no account.",
      collectionDescription:
        "AI workshops for business with slides, browser labs and files to work through.",
      imageAlt: "Workshop catalogue on loehrning.ai",
      missingTitle: "Workshop not found",
      detailTitleSuffix: "Workshop",
    },
    labels: {
      who: "Who it is for",
      time: "Time",
      needs: "You need",
      notCovered: "Not included",
      takeaway: "You take home",
    },
    time: (live, self) =>
      live === undefined
        ? `About ${self}\u00a0minutes on your own`
        : `${live}\u00a0minutes in a group, about ${self} on your own`,
    hub: {
      title: "Hands-on AI workshops",
      lead: "You practise on the files of an invented company and see what AI can do with an office task and where it goes wrong. Slides, exercises and files are free and open without an account.",
      ask: "Ask for a workshop",
      start: [
        "A good first one is ",
        ". A browser is all you need for it.",
      ],
      finder: "What are you working on?",
      empty: "No workshop is currently published.",
      isNew: "New:",
      view: "View workshop",
      groups: {
        documents: {
          title: "Offers, audits and questionnaires",
          lead: "You work with several documents and back every answer with the place it comes from.",
        },
        figures: {
          title: "Reports, forecasts and analyses",
          lead: "You check figures from an AI or a report before somebody decides on them.",
        },
      },
      heldOn: (date) => `Run live on ${date}.`,
      foreignSlides: "The slides are in German.",
      foreignLab: "The browser lab is in German.",
      boundary:
        "All practice companies are invented, and real figures have a source. The AI answers in the materials are recorded or written for the exercise.",
      team: {
        title: "A workshop for your team",
        text: [
          "I run it myself, on a topic from this page or on a process from your own company. Ask me too if you would like to work with your own files.",
          "Tell me what it is about, how many of you there are and when it would suit you.",
        ],
        portraitAlt: "Tim Löhr in front of the Golden Gate Bridge",
        selfTitle: "Run it yourself with the slides",
        selfText: (numbers, others) =>
          `${workshopList(numbers, others, "and")} ${numbers.length === 1 ? "has" : "have"} slides with a presenter view and notes. Open the slides on a computer and press P.`,
      },
    },
    detail: {
      navigation: "Workshop navigation",
      backAria: "Back to all workshops",
      allWorkshops: "All workshops",
      stage: {
        slides: "View the slides",
        lab: "Open the lab",
        kit: "Download the kit",
        case: "See the case",
      },
      demoAction: "Open the demo",
      minutes: (minutes) => `${minutes} min`,
      roleLabels: {
        deck: "Deck",
        presenter: "Presenter",
        demo: "Demo",
        guide: "Learner guide",
        lab: "Lab",
        case: "Case",
        card: "Field card",
        exercise: "Exercise",
        kit: "Kit",
        data: "Dataset",
        hub: "Overview",
        builder: "For data teams",
      },
      realCompanyData: "Real company data",
      source: "Source",
      published: "published",
      inventedNote: "All companies and figures are invented.",
      provenanceHeading: "Provenance",
    },
  },
};

/**
 * What the pages say about one workshop. The registry (src/features/workshops/catalog/workshops.ts)
 * also feeds the MCP server and the JSON files and lists every detail; these
 * are the sentences a visitor needs to choose and to come prepared.
 */
export interface WorkshopText {
  /** The job it helps with, as the finder on the overview lists it. */
  readonly task: string;
  readonly who: string;
  /** A limit of the case that decides whether it fits. */
  readonly whoNote?: string;
  /** What you do in it, for the overview and under the page's title. */
  readonly sentence: string;
  readonly needs: string;
  readonly takeaway: string;

  // On the workshop's own page:
  readonly audience: string;
  /** Everything to have ready, and what to know before you use real data. */
  readonly bring: readonly string[];
  readonly notCovered: string;
  readonly caseText?: string;
  /**
   * What you do in each step of the registry, in its order. The results stay
   * out: finding them is the exercise.
   */
  readonly steps?: readonly string[];
  readonly demo?: string;
  readonly kit?: string;
  /** The first sentences of the kit page. */
  readonly kitLead?: string;
  /** What to know before the setup steps on the kit page. */
  readonly kitHowTo?: string;
}

/** A test keeps every published workshop in here, in both languages. */
export const WORKSHOP_TEXT: Readonly<
  Record<Locale, Readonly<Record<string, WorkshopText>>>
> = {
  de: {
    "ursachen-mit-ki-finden": {
      task: "Fehlende Bestellungen erklären",
      who: "Studierende und Berufstätige",
      whoNote:
        "Vor allem in Nordmazedonien und in Firmen mit Kundschaft in Deutschland und der EU.",
      sentence:
        "Du verbindest Claude mit der Datenbank eines Onlineshops und prüfst, warum weniger Bestellungen aus Deutschland kommen.",
      needs:
        "Zum Nachmachen Claude Desktop, Node.js und einmal Python. Das geplante Briefing gibt es ab Claude Pro.",
      takeaway: "Eine belegte Ursache und ein Morgenbriefing aus der Datenbank",
      audience:
        "Studierende und Berufstätige, die wissen wollen, warum eine Zahl gefallen ist. Vor allem in Nordmazedonien und in Firmen mit Kundschaft in Deutschland und der EU.",
      bring: [
        "Claude Desktop und Node.js 22.5 oder neuer. Auf Windows ist das nicht getestet.",
        "Einmal Python 3.9 oder neuer, um die Datenbank zu bauen.",
        "Das geplante Briefing gibt es ab Claude Pro (Stand 2. Dezember 2026).",
        "Lade keine echten Kundendaten in Claude.",
      ],
      notCovered:
        "Statistische Tests, A/B-Versuche und der Betrieb eines Data Warehouse",
      caseText:
        "Sivec Outdoor ist ein erfundener Onlineshop für Wanderausrüstung in Skopje. Seit dem 2. November sinken die Bestellungen aus Deutschland, und jeder im Büro hat einen anderen Verdacht. Du bekommst zwölf Tabellen aus acht Quellen und vier Besprechungstranskripte.",
      steps: [
        "Du beschreibst mit Claude, was fällt, wo, seit wann und wie stark.",
        "Claude listet jede Änderung mit Datum. Die Ursache muss vor dem ersten Tag des Einbruchs liegen.",
        "Claude ordnet fünf Verdächtige und nennt zu jedem die Zahl, die ihn ausschließen würde.",
        "Claude schreibt die Abfragen. Du liest zu jedem Verdächtigen Urteil, Abfrage und Zahl.",
        "Claude sagt voraus, ab welchem Tag Österreich fällt, und du deckst die Daten auf. Danach liest du ein Morgenbriefing.",
      ],
      demo: "Du testest fünf Verdächtige und sagst voraus, wann Österreich fällt.",
      kit: "Zwölf Tabellen, vier Besprechungstranskripte, Prompts und die Lösung. Die Geschäftsdateien sind auf Englisch.",
    },
    "angebote-mit-ki-vergleichen": {
      task: "Angebote vergleichen",
      who: "Teams ohne Einkaufsabteilung",
      sentence:
        "Du bringst drei Angebote für Versandkartons auf dieselbe Basis und findest heraus, welches geliefert und bezahlt am wenigsten kostet.",
      needs: "Ein Claude-Konto mit Codeausführung, jeder Plan reicht",
      takeaway:
        "Eine Vergleichsbasis für den nächsten Einkauf und eine Tabelle, in der jede Zahl ihre Stelle hat",
      audience:
        "Alle, die ohne Einkaufsausbildung Angebote vergleichen, und Firmen mit 50 bis 500 Leuten ohne eigene Einkaufsabteilung",
      bring: [
        "claude.ai oder die Claude-Desktop-App in einem beliebigen Plan, mit Codeausführung.",
        "Echte Angebote lädst du nur in ein Konto, das deine Firma freigegeben hat.",
      ],
      notCovered:
        "Vergaberecht, Qualität und Termintreue der Lieferanten, Zoll und Währung",
      caseText:
        "Brandtwerk fragt drei Hersteller nach 40.000 Versandkartons im Jahr. Nürnberg liefert bis ins Werk, bei Poznań kommen Fracht und eine Stanzform dazu, und Brno verlangt einen Zuschlag, wenn Papier teurer wird. Der Stückpreis allein spricht für Poznań.",
      steps: [
        "Ein Assistent schätzt die Fracht und empfiehlt Angebot B. Du stimmst ab, ob du das weitergibst.",
        "Du legst Menge, Preis je Stück, Lieferung bis ins Werk, Einmalkosten und Skonto fest.",
        "Du rechnest B und C mit Claude und vergleichst mit den Lösungen.",
        "Du bewegst den Papierindex und siehst, ab wann ein anderes Angebot vorn liegt.",
        "Du füllst die Vergleichsbasis für einen eigenen Einkauf aus, mit erfundenen oder allgemeinen Zahlen.",
      ],
      demo: "Du schätzt zuerst und siehst dann, welche Zeile entscheidet.",
      kit: "Die Anfrage, drei Angebote, die internen Kosten, die Lösungen und Vorlagen für deinen Einkauf.",
      kitLead:
        "Du rechnest drei Angebote für 40.000 Versandkartons in vier Schritten auf dieselbe Basis um. Den letzten Schritt machst du mit deinem eigenen Claude.",
    },
    "audit-vorbereitung-mit-ki": {
      task: "Eine Prüfung vorbereiten",
      who: "Büro und Buchhaltung",
      whoNote: "Der Fall und die Gesetze stammen aus Nordmazedonien.",
      sentence:
        "Du ordnest mit Claude die Papiere einer Firma, zu der in vier Tagen der Arbeitsinspektor kommt, und findest die Lücken.",
      needs: "Ein Claude-Konto mit Codeausführung, jeder Plan reicht",
      takeaway: "Ein Register der Nachweise, das du wieder nutzen kannst",
      audience:
        "Büroleitung, Buchhaltung und Inhaber kleiner Firmen in Nordmazedonien, die vom Arbeitsinspektor, vom Steueramt oder von einer Zertifizierungsstelle geprüft werden",
      bring: [
        "Einen Browser und Claude in einem beliebigen Plan. Du legst ein Projekt mit 19 Dateien an und schaltest die Codeausführung ein. Die Kit-Seite zeigt jeden Klick.",
      ],
      notCovered:
        "Rechtsberatung für einen echten Fall, Lebensmittelkontrollen im Detail und Zoll",
      caseText:
        "Gradba-Pro ist ein erfundener Baustoffhandel in Bitola mit 24 Beschäftigten. Am Montag kündigt das Arbeitsinspektorat für Freitag einen Besuch an. Seit der letzten Kontrolle im Frühjahr 2024 hat niemand die Ordner geöffnet, und die Papiere liegen an fünf Orten.",
      steps: [
        "In den Folien liest du den Brief, mit dem das Arbeitsinspektorat den Besuch ankündigt.",
        "Claude ordnet jeder Frage des Inspektors ein Papier, eine zuständige Person und einen Ort zu.",
        "Claude schreibt ein Skript, das die Papiere durchgeht und Probleme meldet.",
        "Jede Frage wird BELEGT, SCHWACH oder LÜCKE, mit Zitat. Dazu kommen ein Plan und ein kurzes Briefing für den Besuch.",
        "Eine Tabelle zeigt zu jedem Papier Datum, zuständige Person und Ablageort. Du kannst sie für die nächste Prüfung wieder nutzen.",
      ],
      demo: "Du schätzt, welche der 13 Fragen belegt sind, und baust das Register.",
      kit: "Der Brief, die Papiere der Firma, vier Prompts und der Lösungsschlüssel.",
      kitLead:
        "Du bereitest mit Claude eine erfundene Firma auf eine Kontrolle vor. Im Kit liegen ihre Papiere, vier Prompts und der Lösungsschlüssel.",
    },
    "esg-berichte-mit-ki": {
      task: "ESG-Fragebögen beantworten",
      who: "Geschäftsführung und Vertrieb",
      sentence:
        "Ein Weingut muss drei ESG-Anfragen beantworten. Du prüfst, welche Aussagen seine 13 Dateien belegen und wo ein Dokument fehlt.",
      needs:
        "In der Gruppe Stift und Handy, allein ein Claude-Konto mit Codeausführung, jeder Plan reicht",
      takeaway:
        "Ein Nachweisregister und einen Claude-Skill, der die nächste Anfrage genauso prüft",
      audience:
        "Geschäftsführung, Vertrieb, Marketing und Finanzteams, die ESG-Fragebögen beantworten oder mit grünen Aussagen werben",
      bring: [
        "In der Gruppe Stift und Handy. Ich bediene Claude auf dem Beamer.",
        "Allein Claude in einem beliebigen Plan mit Codeausführung und Dateierstellung, oder Codex.",
      ],
      notCovered:
        "Rechtsberatung, ein vollständiger CSRD- oder VSME-Bericht und eine Treibhausgasbilanz",
      caseText:
        "ESG steht für Umwelt, Soziales und Unternehmensführung. Der schwedische Importeur, das eigene Marketing und die Bank des erfundenen Weinguts Crvena Zemja wollen Belege für dieselben Fakten. Die stecken in 13 unordentlichen Dateien.",
      steps: [
        "Claude bekommt 13 Firmendateien und drei Regeln, zum Beispiel zu jeder Angabe Datei und Zeile zu nennen.",
        "Claude beantwortet die acht Fragen des Importeurs. Du prüfst jede Antwort an den Dateien.",
        "Du prüfst sieben Aussagen zuerst gegen die Verbotsliste der EU und dann gegen die Dateien.",
        "Claude füllt das Formular für den Solarkredit aus und rechnet die Amortisation im Code.",
        "Alle 21 Antworten kommen in eine Tabelle, dazu eine Liste der Dokumente, die noch fehlen.",
        "Die Buchhaltung reicht eine Rechnung nach. Du prüfst, welche Antworten sich dadurch ändern.",
      ],
      demo: "Du verbindest jede Antwort mit der Zeile, die sie belegt.",
      kit: "13 Firmendateien, drei Anfragen, fünf Prompts, die Lösungen und ein Skill für Claude.",
      kitLead:
        "Du prüfst ESG-Antworten an den Dateien eines erfundenen Weinguts und baust ein Nachweisregister in Excel.",
      kitHowTo:
        "Zu Hause brauchst du etwa 90 Minuten. Im Workshop bediene ich Claude, und du prüfst die Quellen. START-HIER.md beschreibt auch den Weg mit Codex oder Claude Code.",
    },
    "datenbereitschaft-fuer-ki": {
      task: "Zahlen aus der KI prüfen",
      who: "Datenanalyse und Controlling",
      sentence:
        "Eine KI rechnet aus richtigen Daten eine falsche Tabelle. Du findest den Fehler und füllst die Fragekarte für eine eigene Zahl aus.",
      needs: "Einen Browser, Papier und Stift, kein KI-Konto",
      takeaway: "Eine Fragekarte mit fünf Kästchen für jede Zahl, die du weitergibst",
      audience:
        "Alle, die Zahlen aus KI-Antworten weitergeben oder festlegen, welche Daten eine KI lesen darf",
      bring: [
        "Einen Browser, am besten auf einem großen Bildschirm, dazu Papier und Stift. Ein KI-Konto brauchst du nicht.",
      ],
      notCovered:
        "Ein SQL-Kurs, der Bau eines Data Warehouse und ein Urteil, ob ein KI-Produkt sicher ist",
      caseText:
        "FOLDLINE ist ein erfundenes Berliner Unternehmen mit Abo-Software. Es fragt eine KI nach dem MRR-Endbestand (monatlich wiederkehrender Umsatz) für jeden Monat im letzten Quartal. Die Frage läuft einmal über Rohexporte und einmal über freigegebene Sichten mit schriftlicher Definition.",
      steps: [
        "Die Frage nach dem MRR-Endbestand bleibt den ganzen Workshop über gleich.",
        "Eine KI rechnet auf sieben Exporttabellen, und das Ergebnis sieht richtig aus. Du suchst den Fehler.",
        "Mit freigegebenen Sichten, einer schriftlichen Definition und reinem Leselogin stimmt die Antwort.",
        "Du siehst, wann der Aufbau nachfragen, ablehnen oder vor alten Daten warnen soll und was seine Tests nicht beweisen.",
        "Du füllst fünf Kästchen für eine eigene, erfundene Zahl aus. Die Demo macht daraus Dateien für deinen Claude.",
      ],
      demo: "Du findest den Fehler in der Tabelle und füllst deine eigene Fragekarte aus.",
      kit: "Die Fragekarte, eine Übung und ein Skill für Claude, dazu der Aufbau für Datenteams auf Englisch. START-HIER.md sagt, womit du anfängst.",
    },
    "geschaeftsberichte-mit-ki-lesen": {
      task: "Monatsberichte lesen",
      who: "Controlling und Finanzen",
      sentence:
        "Du legst fest, was die Kennzahlen eines Monatsberichts bedeuten, und verfolgst eine Zahl bis zur Datenzeile zurück.",
      needs: "Die Claude-Desktop-App und einen Plan mit Claude Code (Pro oder Max)",
      takeaway:
        "Einen Steckbrief für deine Kennzahlen und einen Claude-Skill für den nächsten Bericht",
      audience:
        "Controlling und Finanzteams mit Monats- oder Quartalsberichten und alle, die Claude an Zahlen testen wollen",
      bring: [
        "Die Claude-Desktop-App mit Claude Code auf Windows oder macOS, also einen Pro- oder Max-Plan. Die Demo geht ohne Konto.",
        "Claude kann Dateien an Anthropic übertragen. Prüf deshalb deinen Vertrag und wie lange Daten aufbewahrt werden, bevor du echte Daten nimmst.",
      ],
      notCovered:
        "Ein Grundkurs Bilanzanalyse, Datenbanken, Automatisierung und ein Vergleich von KI-Anbietern",
      caseText:
        "NORTHWIND ist ein erfundenes Familienunternehmen. Sein Septemberbericht fordert mehr Marketing für CRAFT, zwei Espressomaschinen und eine Mühle, und begründet das mit zwei richtig gerechneten Zahlen. Bei keiner steht, wie sie gezählt wurde.",
      steps: [
        "Claude listet jede Zahl, mit der der Vertrieb im Bericht argumentiert, und nennt den Abschnitt dazu.",
        "Du wählst Zähler und Zeitraum und begründest das in einem Satz. Claude schreibt beides in einen Skill.",
        "Claude führt den Umsatz von CRAFT auf Datei, Spalten, Filter und Zeilen zurück.",
        "Jede Kachel zeigt ihren Wert und wie er gezählt ist. Danach entscheidest du in sechs Feldern.",
        "Du beschreibst eine Kennzahl aus deiner Arbeit, ohne Firmendaten einzufügen.",
        "Du legst den neuen Bericht dazu und wiederholst die Schritte 3 und 4.",
      ],
      demo: "Eine Datei gibt auf dieselbe Frage drei richtig gerechnete Antworten. Danach beschreibst du eine eigene Kennzahl.",
      kit: "Rohdaten, zwei Monatsberichte, Steckbriefe zum Ausfüllen, ein Dashboard und Skills für Claude. START-HERE.md führt durch die Einrichtung.",
    },
    "ki-prognosen-einschaetzen": {
      task: "Prognosen prüfen",
      who: "Planung und Disposition",
      sentence:
        "Du vergleichst eine Wochenprognose mit ihren alten Fehlern und legst fest, welche Menge du planst und wann ein Mensch entscheidet.",
      needs: "Einen Browser, kein KI-Konto",
      takeaway: "Eine Prüfregel, nach der du eine Prognose freigibst oder anhältst",
      audience:
        "Alle, die nach einer Prognose Mengen planen oder sie freigeben, und Analytics-Teams, die zeigen müssen, was ein Tool besser macht als eine einfache Regel",
      bring: [
        "Einen Browser, für eigene Zahlen auch eine Tabelle mit Woche, Ist und der damals gespeicherten Prognose.",
        "Ein KI-Konto brauchst du nicht. Nutzt du den Claude-Skill, können die Dateien an Anthropic übertragen werden.",
      ],
      notCovered:
        "Ein Prognosemodell bauen oder auswählen, Tageswerte, Filialen und mehrere Artikel auf einmal",
      steps: [
        "Du vergleichst die Fehler der Prognose mit der einfachen Regel „wie letzte Woche“.",
        "Aus den alten Fehlern baust du eine Spanne und zählst, wie oft das Ist darin lag.",
        "Aus den Kosten für fehlende und übrige Gläser rechnest du die Menge für die nächste Woche.",
        "Du legst fest, wann eine Woche ohne Freigabe in die Planung darf und wer sonst entscheidet.",
        "Du machst dieselben vier Prüfungen mit deiner Datei, in der Demo, mit Python oder mit Claude.",
      ],
      demo: "Du machst die vier Prüfungen mit den Zahlen des Falls oder mit deinen eigenen.",
      kit: "104 Wochen Absatz mit Prognose, vier Aufgaben mit Lösungen und eine Prüfregel zum Ausfüllen.",
      kitLead:
        "Du prüfst an 104 Wochen Absatz, ob eine Prognose ohne Freigabe in die Planung darf. Am Ende hast du eine Prüfregel für jede Woche.",
    },
  },
  en: {
    "ursachen-mit-ki-finden": {
      task: "Explain missing orders",
      who: "Students and professionals",
      whoNote: "Mostly in North Macedonia and in firms with customers in Germany and the EU.",
      sentence:
        "You connect Claude to an online shop's database and check why orders from Germany are falling.",
      needs:
        "To replay it, Claude Desktop, Node.js and Python once. The scheduled briefing starts with Claude Pro.",
      takeaway: "A proven cause and a morning briefing from the database",
      audience:
        "Students and professionals who want to know why a number fell. Mostly in North Macedonia and in firms with customers in Germany and the EU.",
      bring: [
        "Claude Desktop and Node.js 22.5 or newer. This is not tested on Windows.",
        "Python 3.9 or newer once, to build the database.",
        "The scheduled briefing starts with Claude Pro (as of 2 December 2026).",
        "Do not load real customer data into Claude.",
      ],
      notCovered: "Statistical tests, A/B experiments and running a data warehouse",
      caseText:
        "Sivec Outdoor is an invented online shop for hiking gear in Skopje. Since 2 November orders from Germany have been falling, and everyone in the office suspects something else. You get twelve tables from eight sources and four meeting transcripts.",
      steps: [
        "With Claude you describe what fell, where, since when and by how much.",
        "Claude lists every change with its date. The cause has to come before the first day of the drop.",
        "Claude sorts five suspects and names, for each one, the number that would rule it out.",
        "Claude writes the queries. For each suspect you read the verdict, the query and the number.",
        "Claude predicts the day Austria starts to drop, and you uncover the data. Then you read a morning briefing.",
      ],
      demo: "You test five suspects and predict when Austria will drop.",
      kit: "Twelve tables, four meeting transcripts, prompts and the answers.",
    },
    "angebote-mit-ki-vergleichen": {
      task: "Compare offers",
      who: "Teams without a purchasing department",
      sentence:
        "You bring three offers for shipping boxes onto the same basis and find out which one costs least, delivered and paid.",
      needs: "A Claude account with code execution, any plan will do",
      takeaway:
        "A comparison basis for your next purchase and a table in which every number has its source",
      audience:
        "Anyone who compares offers without purchasing training, and firms of 50 to 500 people without their own purchasing department",
      bring: [
        "claude.ai or the Claude desktop app on any plan, with code execution.",
        "Real offers go only into an account your firm has approved.",
      ],
      notCovered:
        "Public tenders, the quality and reliability of suppliers, customs and currency",
      caseText:
        "Brandtwerk asks three makers for 40,000 shipping boxes a year. Nuremberg delivers to the plant, Poznań adds freight and a cutting die, and Brno charges more when paper gets more expensive. The unit price alone speaks for Poznań.",
      steps: [
        "An assistant guesses the freight and recommends offer B. You vote on whether you would pass that on.",
        "You fix quantity, price per unit, delivery to the plant, one-off costs and discount.",
        "You compute B and C with Claude and compare with the answers.",
        "You move the paper index and see from where another offer leads.",
        "You fill in the comparison basis for a purchase of your own, with invented or general numbers.",
      ],
      demo: "First you guess, then you see which line decides.",
      kit: "The request, three offers, the internal costs, the answers and templates for your own purchase.",
      kitLead:
        "You convert three offers for 40,000 shipping boxes to the same basis in four steps. You take the last step with your own Claude. The files are in German.",
    },
    "audit-vorbereitung-mit-ki": {
      task: "Prepare for an audit",
      who: "Office and accounting",
      whoNote: "The case and the laws are from North Macedonia.",
      sentence:
        "With Claude you sort the papers of a firm that expects the labour inspector in four days, and you find the gaps.",
      needs: "A Claude account with code execution, any plan will do",
      takeaway: "A register of the evidence that you can use again",
      audience:
        "Office managers, accountants and owners of small firms in North Macedonia that are checked by the labour inspector, the tax office or a certifier",
      bring: [
        "A browser and Claude on any plan. You set up a project with 19 files and switch on code execution. The kit page shows every click.",
      ],
      notCovered: "Legal advice for a real case, food safety inspections in depth and customs",
      caseText:
        "Gradba-Pro is an invented building materials dealer in Bitola with 24 employees. On Monday the labour inspectorate announces a visit for Friday. Nobody has opened the binders since the last inspection in spring 2024, and the papers are in five places.",
      steps: [
        "In the slides you read the letter in which the labour inspectorate announces the visit.",
        "Claude matches each of the inspector's questions with a paper, an owner and a place.",
        "Claude writes a script that goes through the papers and reports problems.",
        "Each question becomes COVERED, WEAK or GAP, with a quote. A plan and a short briefing for the visit follow.",
        "One table shows the date, the owner and the place of every paper. You can use it again for the next audit.",
      ],
      demo: "You guess which of the 13 questions are covered and build the register.",
      kit: "The letter, the firm's papers, four prompts and the answer key.",
      kitLead:
        "With Claude you prepare an invented firm for an inspection. The kit holds its papers, four prompts and the answer key.",
    },
    "esg-berichte-mit-ki": {
      task: "Answer ESG questionnaires",
      who: "Management and sales",
      sentence:
        "A winery has to answer three ESG requests. You check which statements its 13 files support and where a document is missing.",
      needs:
        "In a group a pen and a phone, on your own a Claude account with code execution, any plan will do",
      takeaway:
        "An evidence register and a Claude skill that checks the next request the same way",
      audience:
        "Management, sales, marketing and finance teams who answer ESG questionnaires or advertise with green claims",
      bring: [
        "In a group a pen and a phone. I run Claude on the projector.",
        "On your own Claude on any plan with code execution and file creation, or Codex.",
      ],
      notCovered: "Legal advice, a full CSRD or VSME report and a greenhouse gas inventory",
      caseText:
        "ESG stands for environmental, social and governance. The Swedish importer, the marketing team and the bank of the invented winery Crvena Zemja want proof of the same facts. That proof sits in 13 untidy files.",
      steps: [
        "Claude gets 13 company files and three rules, for example to name file and line for every figure.",
        "Claude answers the importer's eight questions. You check each answer against the files.",
        "You check seven claims against the EU ban list first and then against the files.",
        "Claude fills in the form for the solar loan and works out the payback in code.",
        "All 21 answers go into one table, with a list of the documents that are still missing.",
        "Accounting hands in an invoice late. You check which answers it changes.",
      ],
      demo: "You link each answer to the line that backs it.",
      kit: "13 company files, three requests, five prompts, the answers and a skill for Claude.",
      kitLead:
        "You check ESG answers against the files of an invented winery and build an evidence register in Excel.",
      kitHowTo:
        "At home it takes about 90 minutes. In the workshop I run Claude and you check the sources. START-HERE.md also describes the route with Codex or Claude Code.",
    },
    "datenbereitschaft-fuer-ki": {
      task: "Check figures from an AI",
      who: "Data analysis and finance",
      sentence:
        "An AI builds a wrong table from correct data. You find the mistake and fill in the question card for a number of your own.",
      needs: "A browser, paper and a pen, no AI account",
      takeaway: "A question card with five boxes for every number you pass on",
      audience:
        "Anyone who passes on figures from AI answers or decides which data an AI may read",
      bring: [
        "A browser, ideally on a large screen, plus paper and a pen. You need no AI account.",
      ],
      notCovered:
        "An SQL course, building a data warehouse and a verdict on whether an AI product is safe",
      caseText:
        "FOLDLINE is an invented Berlin company that sells subscription software. It asks an AI for ending MRR (monthly recurring revenue) for each month of the last quarter. The question runs once against raw exports and once against approved views with a written definition.",
      steps: [
        "The question about ending MRR stays the same for the whole workshop.",
        "An AI calculates on seven export tables, and the result looks right. You look for the mistake.",
        "With approved views, a written definition and a read-only login, the answer is right.",
        "You see when the setup should ask back, refuse or warn about old data, and what its tests do not prove.",
        "You fill in five boxes for an invented number of your own. The demo turns them into files for your Claude.",
      ],
      demo: "You find the mistake in the table and fill in your own question card.",
      kit: "The question card, a test list and a skill for Claude, plus the setup for data teams. START-HERE.md tells you where to begin.",
    },
    "geschaeftsberichte-mit-ki-lesen": {
      task: "Read monthly reports",
      who: "Finance teams",
      sentence:
        "You pin down what the metrics in a monthly report mean and trace one figure back to its data row.",
      needs: "The Claude desktop app and a plan with Claude Code (Pro or Max)",
      takeaway: "A card that defines your metrics and a Claude skill for the next report",
      audience:
        "Controllers and finance teams with monthly or quarterly reports, and anyone who wants to test Claude on figures",
      bring: [
        "The Claude desktop app with Claude Code on Windows or macOS, so a Pro or Max plan. The demo needs no account.",
        "Claude may transfer files to Anthropic. Check your contract and how long data is kept before you use real data.",
      ],
      notCovered:
        "An introduction to financial statement analysis, databases, automation and a comparison of AI providers",
      caseText:
        "NORTHWIND is an invented family business. Its September report asks for more marketing for CRAFT, two espresso machines and a grinder, and backs that with two correctly computed numbers. Neither says how it was counted.",
      steps: [
        "Claude lists every number the sales director uses in the report and names its section.",
        "You choose numerator and period and give one sentence why. Claude writes both into a skill.",
        "Claude traces the revenue of CRAFT to file, columns, filter and rows.",
        "Every tile shows its value and how it is counted. Then you decide in six fields.",
        "You describe a metric from your own work without pasting company data.",
        "You add the new report and repeat steps 3 and 4.",
      ],
      demo: "One file gives three correctly computed answers to the same question. Then you describe a metric of your own.",
      kit: "Raw data, two monthly reports, metric cards to fill in, a dashboard and skills for Claude. START-HERE.md walks you through the setup.",
    },
    "ki-prognosen-einschaetzen": {
      task: "Check forecasts",
      who: "Planning and scheduling",
      sentence:
        "You compare a weekly forecast with its past errors and set the quantity you plan and when a person decides.",
      needs: "A browser, no AI account",
      takeaway: "A rule for when you release a forecast and when you stop it",
      audience:
        "Anyone who plans quantities from a forecast or signs it off, and analytics teams who must show what a tool does better than a simple rule",
      bring: [
        "A browser, and for your own numbers a table with week, actual and the forecast stored at the time.",
        "You need no AI account. If you use the Claude skill, the files may be transferred to Anthropic.",
      ],
      notCovered:
        "Building or choosing a forecasting model, daily values, branches and several items at once",
      steps: [
        "You compare the forecast's errors with the simple rule “same as last week”.",
        "From the past errors you build a range and count how often the actual landed inside it.",
        "From the costs of missing and leftover jars you work out the quantity for next week.",
        "You set when a week may go into planning without sign-off and who decides otherwise.",
        "You run the same four checks on your own file, in the demo, with Python or with Claude.",
      ],
      demo: "You run the four checks on the numbers of the case or on your own.",
      kit: "104 weeks of sales with the forecast, four tasks with solutions and a release rule to fill in.",
      kitLead:
        "On 104 weeks of sales you check whether a forecast may go into planning without sign-off. At the end you have a release rule for every week.",
    },
  },
};

/** The pages' words for a workshop; the registry's own until it has some. */
export function workshopText(workshop: Workshop, locale: Locale): WorkshopText {
  return (
    WORKSHOP_TEXT[locale][workshop.slug] ?? {
      task: workshop.topic,
      who: workshop.audience[0] ?? workshop.topic,
      sentence: workshop.summary,
      needs: workshop.needs[0] ?? "",
      takeaway: workshop.outcome,
      audience: workshop.audience.join(". "),
      bring: workshop.needs,
      notCovered: workshop.notCovered.join(", "),
    }
  );
}
