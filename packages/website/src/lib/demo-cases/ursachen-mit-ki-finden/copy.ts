import "server-only";
import type { Locale } from "@/lib/i18n/locale";
import type { StratumId, SuspectId, Verdict } from "./model";

/**
 * The words of the W07 demo, both languages, plain data (copy-lint v4). Slots in braces are filled by the
 * client from the model, so no number is typed here: every figure comes from answers/expected.json through
 * kit.ts. The business files of the kit are English in both editions; only this page's prose follows the
 * visitor's language. index.tsx hands exactly one pack to the browser. The words follow the workshop's
 * glossary (Morgen-Check, Morgenbericht, Datenstand, Alarm, Änderungsliste, Shop-Update, Kurier-Tarif,
 * Kurierdaten, Transkripte, verdeckt / aufdecken); the morning report's own lines are the ones
 * tools/daily_digest.py writes (morning.ts KIT_WORDS).
 */

interface SuspectCopy {
  readonly chip: string;
  readonly title: string;
  readonly test: string;
  readonly result: string;
}

export interface W07Copy {
  readonly locale: Locale;
  readonly stageLabel: string;
  readonly captionMore: string;
  readonly captionLess: string;
  readonly months: readonly string[];
  readonly rowsUnit: string;
  readonly strata: Readonly<Record<StratumId, string>>;
  readonly verdicts: Readonly<Record<Verdict, string>>;
  readonly verdacht: {
    readonly lead: string;
    readonly group: string;
    readonly sliderLabel: string;
    readonly sliderHint: string;
    readonly sliderValue: string;
    readonly keep: string;
    readonly skip: string;
    readonly caption: readonly string[];
    readonly captionPicked: readonly string[];
    readonly captionKept: readonly string[];
    readonly total: string;
  };
  readonly zeit: {
    readonly caption: readonly string[];
    readonly lowLabel: string;
    readonly pinLabel: string;
    readonly noCourier: string;
    readonly dropLabel: string;
    readonly legend: string;
  };
  readonly bohren: {
    readonly lead: string;
    readonly group: string;
    readonly captionStart: readonly string[];
    readonly suspects: Readonly<Record<SuspectId, SuspectCopy>>;
    readonly testLabel: string;
    readonly verdictLabel: string;
    readonly held: string;
    readonly failed: string;
    readonly noSuspect: Readonly<Record<"shop" | "support", string>>;
    readonly drilled: string;
  };
  readonly join: {
    readonly lead: string;
    readonly sliderLabel: string;
    readonly sliderValue: string;
    readonly rowLabel: string;
    readonly rowLine: string;
    readonly heavy: string;
    readonly pass: string;
    readonly captionOff: readonly string[];
    readonly captionOn: readonly string[];
    readonly days: string;
    readonly reading: string;
  };
  readonly austria: {
    readonly lead: string;
    readonly rowAt: string;
    readonly rowNl: string;
    readonly sliderLabel: string;
    readonly sliderValue: string;
    readonly open: string;
    readonly sealed: string;
    readonly predicted: string;
    readonly nlFlat: string;
    readonly captionStart: readonly string[];
    readonly captionHit: readonly string[];
    readonly captionMiss: readonly string[];
    readonly captionNl: string;
  };
  readonly own: {
    readonly lead: string;
    readonly sources: string;
    readonly change: string;
    readonly changes: readonly string[];
    readonly counts: string;
    readonly line: string;
    readonly lineEmpty: string;
    readonly copy: string;
    readonly copied: string;
    readonly note: string;
    readonly caption: readonly string[];
  };
  readonly digest: {
    readonly lead: string;
    readonly subject: string;
    readonly invented: string;
    readonly summary: string;
    readonly tableTitle: string;
    readonly tableHint: string;
    readonly yesterday: string;
    readonly dayBefore: string;
    readonly bands: Readonly<Record<"heavy" | "light", string>>;
    readonly nearTitle: string;
    readonly nearHint: string;
    readonly sameDay: string;
    readonly dayAfter: string;
    readonly courierLine: string;
    readonly changeLine: string;
    readonly announcedTitle: string;
    readonly announcedLine: string;
    readonly lastLine: string;
    readonly sendOff: string;
    readonly sendNote: string;
    readonly caption: readonly string[];
    readonly takeTitle: string;
    readonly takeLead: string;
    readonly rows: Readonly<Record<"kit" | "skill" | "instructions" | "prompt" | "cron", { readonly button: string; readonly line: string }>>;
    readonly copied: string;
    readonly asOf: string;
  };
  readonly morning: {
    readonly sliderLabel: string;
    readonly sliderValue: string;
    readonly sliderText: string;
    readonly toggle: string;
    readonly toggleNote: string;
    readonly drag: string;
    readonly strip: string;
    readonly subject: Readonly<Record<"calm" | "flag" | "health" | "healthFlag" | "stale" | "noCount", string>>;
    /** "1 Alarm" and "2 Alarme" for a subject that says {alerts}, as tools/daily_digest.py writes them. */
    readonly alerts: { readonly one: string; readonly many: string };
    /** "1 Segment" and "2 Segmente" for a summary that says {segments}. */
    readonly segments: { readonly one: string; readonly many: string };
    readonly unsureSuffix: string;
    readonly parts: Readonly<Record<"missing" | "missingMore" | "late" | "thin", string>>;
    readonly healthLine: string;
    readonly healthLineBad: string;
    readonly tables: Readonly<Record<string, string>>;
    readonly status: Readonly<Record<"ok" | "late" | "thin" | "missing", string>>;
    readonly calm: string;
    readonly flagged: string;
    readonly uncertainLine: string;
    readonly staleLine: string;
    readonly noCountLine: string;
    readonly flagWord: string;
    readonly uncertainWord: string;
    readonly joiner: string;
    readonly needs: string;
    readonly nearLow: string;
    readonly nearMissing: string;
    readonly announcedMissing: string;
    readonly sameDay: string;
    readonly daysAfter: string;
    readonly daysBefore: string;
    readonly exit: Readonly<Record<"calm" | "flagged" | "data", string>>;
    readonly handoff: string;
    readonly handoffQuiet: string;
    readonly handoffTitle: string;
    readonly handoffFrom: string;
    readonly attached: string;
    readonly copyPrompt: string;
    readonly close: string;
    readonly handoffNote: string;
    readonly caption: Readonly<Record<"start" | "calm" | "flag" | "unsure" | "data" | "handoff", readonly string[]>>;
  };
  readonly claude: {
    readonly title: string;
    readonly lead: string;
    readonly none: string;
    readonly noneNote: string;
  };
  readonly free: { readonly caption: string };
}

const DE: W07Copy = {
  locale: "de",
  stageLabel: "Schnitt durch die Daten von Sivec Outdoor: eine Schicht je Quelle, darüber die Bestellungen aus Deutschland je Tag",
  captionMore: "Weiterlesen",
  captionLess: "Weniger",
  months: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"],
  rowsUnit: "Zeilen",
  strata: { ads: "Werbung", web: "Webanalyse", shop: "Bestellungen", stock: "Lager", pay: "Zahlung", courier: "Kurier", support: "Support", log: "Änderungen" },
  verdicts: { supported: "gestützt", refuted: "widerlegt", small: "klein", undecided: "offen" },
  verdacht: {
    lead: "In welcher Quelle vermutest du die Ursache?",
    group: "Schicht wählen",
    sliderLabel: "Ich liege falsch, wenn die Schicht weniger erklärt als",
    sliderHint: "Deine Zahl steht fest, bevor du eine Abfrage siehst.",
    sliderValue: "{n} Prozent der verlorenen Bestellungen",
    keep: "Verdacht festlegen",
    skip: "Ohne Verdacht weiter",
    caption: [
      "Oben siehst du die Bestellungen aus Deutschland je Tag. Mehr zeigt das Dashboard des Shops nicht.",
      "Darunter liegt eine Schicht je Datenquelle des Shops. Wähle die Schicht, in der du die Ursache vermutest.",
    ],
    captionPicked: ["Du vermutest die Ursache in der Schicht {layer}. Lege jetzt die Zahl fest, die deinen Verdacht ausschließen würde."],
    captionKept: [
      "Dein Verdacht: {layer}. Du liegst falsch, wenn diese Schicht weniger als {n} Prozent der verlorenen Bestellungen erklärt.",
      "Als Nächstes siehst du, wann der Einbruch begann und was sich in dieser Zeit geändert hat.",
    ],
    total: "{rows} Zeilen in acht Quellen",
  },
  zeit: {
    caption: [
      "Am {low} begann der Einbruch. Seitdem liegen die deutschen Bestellungen {drop} Prozent unter den vier Wochen davor: {after} statt {base} am Tag.",
      "Die Änderungsliste hat {entries} Einträge, und keiner betrifft den Kurier. Der erste Eintrag nach dem {low} ist das Shop-Update vom {first}, einen Tag nach dem Beginn des Einbruchs.",
    ],
    lowLabel: "Einbruch ab",
    pinLabel: "Shop-Update {date}",
    noCourier: "kein Eintrag in der Änderungsliste",
    dropLabel: "{drop} %",
    legend: "Jeder Strich in der untersten Schicht ist ein Eintrag in der Änderungsliste.",
  },
  bohren: {
    lead: "Tippe einen Verdächtigen an, um ihn zu testen.",
    group: "Verdächtigen wählen",
    captionStart: [
      "Jeder Test bohrt in die Schicht, in der sich der Verdächtige zeigen müsste. Der Bohrkern daneben zeigt das Urteil.",
      "Tippe einen Verdächtigen an. Gebohrt wird an seinem Datum.",
    ],
    suspects: {
      deploy: {
        chip: "Shop-Update {date}",
        title: "Das Shop-Update vom {date}",
        test: "Wenn das Shop-Update schuld ist, fallen die Niederlande auch, und der Einbruch beginnt nicht vor dem Update.",
        result: "Der Einbruch begann am {low}, einen Tag vor dem Shop-Update. Die Niederlande ändern sich um {nl} Prozent.",
      },
      meta: {
        chip: "Meta-Budget {date}",
        title: "Die Kürzung des Meta-Budgets vom {date}",
        test: "Wenn die Werbung schuld ist, fallen leichte Pakete nach Deutschland genauso wie schwere.",
        result: "Das gekürzte Budget erklärt {share} Prozent der verlorenen Bestellungen. Leichte Pakete ändern sich um {light} Prozent.",
      },
      payment: {
        chip: "Zahlung {date}",
        title: "Der Zahlungsausfall vom {date}",
        test: "Wenn die Zahlung schuld ist, hört der Einbruch mit dem Nachmittag des Ausfalls auf.",
        result: "Der Ausfall kostete {lost} Bestellungen, {share} Prozent der verlorenen. Der Einbruch dauert danach an.",
      },
      goods_demand: {
        chip: "Ware, Nachfrage",
        title: "Saison, Preise und Lager",
        test: "Wenn die Nachfrage schuld ist, fallen Besuche oder Warenkörbe, oder schwere Artikel fehlen im Lager.",
        result: "Die Warenkörbe ändern sich um {carts} Prozent. An {stockout} Tagen fehlt ein schwerer Artikel.",
      },
      delivery: {
        chip: "Lieferversprechen",
        title: "Das Lieferversprechen (Kundenticket {ticket})",
        test: "Wenn die Lieferung schuld ist, ändern sich schwere Pakete genau ab dem Tag, an dem der neue Kurier-Tarif gilt.",
        result: "Schwere Pakete ändern sich um {heavy} Prozent, leichte um {light}. Beim Schritt Versand im Bestellvorgang kommen {pts} Prozentpunkte weniger Warenkörbe durch.",
      },
    },
    testLabel: "Das müssen die Daten zeigen",
    verdictLabel: "Urteil",
    held: "Dein Verdacht bleibt: Die Schicht erklärt {share} Prozent, mehr als deine {n}.",
    failed: "Deine Zahl schließt deinen Verdacht aus: Die Schicht erklärt {share} Prozent, weniger als {n}.",
    noSuspect: {
      shop: "Die Bestellungen zeigen den Einbruch selbst. Sie sagen dir, wo Bestellungen fehlen, aber nicht warum.",
      support: "Die Kundentickets kommen zwei Tage nach dem Beginn des Einbruchs. Sie sind ein Hinweis, aber kein Beweis.",
    },
    drilled: "getestet",
  },
  join: {
    lead: "Schiebe den neuen Kurier-Tarif über die Bestellungen, bis die Linie bricht.",
    sliderLabel: "Tag, ab dem der neue Kurier-Tarif gilt",
    sliderValue: "ab {date}",
    rowLabel: "Kurier-Tarif",
    rowLine: "{service}, Lieferzeit {days} Tage",
    heavy: "Schwere Pakete nach Deutschland je Tag",
    pass: "Warenkörbe, die den Schritt Versand schaffen",
    captionOff: [
      "Der neue Kurier-Tarif gilt ab dem Tag, auf den du ihn schiebst. Die Schicht Bestellungen zeigt davor und danach die schweren Pakete je Tag.",
      "Je größer der Sprung an diesem Tag, desto enger hängen beide Quellen zusammen.",
    ],
    captionOn: [
      "Ab dem {date} bricht die Linie: {after} statt {before} schwere Pakete je Tag.",
      "Seit diesem Tag gilt für Deutschland der neue Kurier-Tarif mit {daysAfter} statt {daysBefore} Tagen Lieferzeit. Im Shop schaffen jetzt {passAfter} statt {passBefore} Prozent der Warenkörbe den Schritt Versand.",
    ],
    days: "{min} bis {max}",
    reading: "{before} davor, {after} danach",
  },
  austria: {
    lead: "Die Bestellungen aus Österreich sind noch verdeckt. Lies den Kurier-Tarif und sag den Tag voraus.",
    rowAt: "Österreich, über 2 kg: ab {date} {service}, Lieferzeit {days} Tage, {cost} EUR. Davor {oldService}, {oldDays} Tage.",
    rowNl: "Niederlande, über 2 kg: neuer Tarif ab {date}, die Lieferzeit bleibt bei {days} Tagen.",
    sliderLabel: "Österreich fällt ab",
    sliderValue: "ab {date}",
    open: "Österreich aufdecken",
    sealed: "verdeckt",
    predicted: "Vorhersage",
    nlFlat: "Niederlande: unverändert",
    captionStart: [
      "Der neue Kurier-Tarif für Österreich steht schon in den Kurierdaten. Die Bestellungen aus Österreich sind noch verdeckt.",
      "Lege den Tag fest, ab dem schwere Pakete nach Österreich fallen müssten. Dann deckst du die Daten auf.",
    ],
    captionHit: ["Der Tag stimmt. Ab dem {date} gehen schwere Pakete nach Österreich von {base} auf {after} je Tag zurück ({change} Prozent), leichte ändern sich um {light} Prozent."],
    captionMiss: ["Du lagst {n} Tage daneben. Ab dem {date}, dem ersten Tag des neuen Kurier-Tarifs, gehen schwere Pakete nach Österreich von {base} auf {after} je Tag zurück ({change} Prozent)."],
    captionNl: "Die Niederlande bekamen am {date} einen neuen Tarif mit derselben Lieferzeit. Ihre Bestellungen bleiben gleich.",
  },
  own: {
    lead: "Welche zwei Quellen deiner Firma würdest du zuerst verknüpfen?",
    sources: "Zwei Quellen",
    change: "Eine Änderung, die du ab jetzt in die Änderungsliste einträgst",
    changes: ["Preisliste", "Kurier oder Lieferant", "Shop-Update", "Werbebudget", "Vertrag", "Sortiment"],
    counts: "{sources} von 2 Quellen, {change} von 1 Änderung",
    line: "Verknüpfe zuerst {a} und {b}. Trag ab jetzt jede Änderung dieser Art in die Änderungsliste ein: {c}.",
    lineEmpty: "Wähle zwei Quellen und eine Änderung, dann steht hier deine Zeile.",
    copy: "Zeile kopieren",
    copied: "Kopiert",
    note: "Nichts verlässt diese Seite. Es zählt nur, was du wählst, keine Zeile deiner Firma.",
    caption: [
      "Eine Ursache wird sichtbar, wenn du zwei Quellen über dasselbe Datum verknüpfst. Wähle die zwei Quellen deiner Firma, bei denen du das zuerst tun würdest.",
      "Bei Sivec stand der Kurierwechsel nicht in der Änderungsliste. Wähle die Änderung, die bei dir am ehesten fehlen würde.",
    ],
  },
  digest: {
    lead: "Der Morgenbericht vom {date}",
    subject: "Sivec Morgenbericht, Stand {date}",
    invented: "Erfundene Übungsdaten",
    summary: "Alarm für {segments}: zwei Tage in Folge höchstens {pct} Prozent des Üblichen, zusammen mindestens {short} Bestellungen zu wenig.",
    tableTitle: "Bewegung",
    tableHint: "Bestellungen gestern und vorgestern, je Land und Gewichtsklasse, gegen das Übliche.",
    yesterday: "gestern",
    dayBefore: "vorgestern",
    bands: { heavy: "über 2 kg", light: "bis 2 kg" },
    nearTitle: "In der Nähe",
    nearHint: "Änderungen für dasselbe Land oder alle Länder. Das ist eine Liste, kein Urteil.",
    sameDay: "am selben Tag",
    dayAfter: "1 Tag danach",
    courierLine: "{date}  Kurier: {service}, {days} Tage, {cost} EUR",
    changeLine: "{date}  Änderung: {text}",
    announcedTitle: "Angekündigt",
    announcedLine: "{country} über 2 kg: {service} ab {date}, {days} Tage, {cost} EUR",
    lastLine: "Erst die Vorhersage, dann die Abfrage.",
    sendOff: "Versand per E-Mail: aus",
    sendNote: "Der Morgenbericht liegt als Datei im Ordner outbox. Für den Versand per E-Mail brauchst du eine eigene Einstellung.",
    caption: [
      "Jeden Morgen zählt der Morgen-Check die Bestellungen je Land und Gewichtsklasse. Er meldet einen Alarm, wenn eine Zahl zwei Tage in Folge bei höchstens {pct} Prozent des Üblichen liegt.",
      "Am {date} meldet er deutsche Pakete über 2 kg. Der neue Kurier-Tarif steht schon im Morgenbericht, bevor jemand eine Abfrage schreibt.",
    ],
    takeTitle: "Das nimmst du mit",
    takeLead: "Alles läuft mit erfundenen Daten auf deinem Rechner.",
    rows: {
      kit: { button: "Kit laden ({size})", line: "Zwölf Tabellen, die Prompts für fünf Schritte, die Datei der bekannten Ursachen, die Besprechungstranskripte und die Skripte." },
      skill: { button: "Skill laden", line: "Mit dem Skill ursachen-pruefen liest Claude zuerst die bekannten Ursachen, schreibt zu jedem Verdacht eine Vorhersage und testet ihn dann." },
      instructions: { button: "Anweisungen kopieren", line: "Drei Regeln für dein Projekt in Claude." },
      prompt: { button: "Prompt für Schritt 4 kopieren", line: "Der Prompt für Schritt 4, Zeichen für Zeichen aus dem Kit." },
      cron: { button: "cron-Zeile kopieren", line: "Eine Zeile für crontab, Stand 30.11.2026. Sie startet den Morgen-Check werktags um 07:15, wenn der Rechner wach ist; schläft er, fällt der Lauf aus." },
    },
    copied: "Kopiert",
    asOf: "Stand",
  },
  morning: {
    sliderLabel: "Morgen",
    sliderValue: "{date}",
    sliderText: "Morgen des {date}: {subject}",
    toggle: "Kurierdaten fehlen",
    toggleNote: "Ohne die Tabellen {tables}, wie mit build_db.py --skip.",
    drag: "Zieh über die Zeichnung, um den Morgen zu wechseln.",
    strip: "ein Strich je Morgen",
    subject: {
      calm: "Sivec Morgenbericht {date}: alles ruhig",
      flag: "Sivec Morgenbericht {date}: {alerts}",
      health: "Sivec Morgenbericht {date}: Datenstand: {parts}",
      healthFlag: "Sivec Morgenbericht {date}: Datenstand: {parts}; {alerts}{unsure}",
      stale: "Sivec Morgenbericht {date}: keine aktuellen Daten",
      noCount: "Sivec Morgenbericht {date}: kein Urteil, {tables} fehlt",
    },
    alerts: { one: "{n} Alarm", many: "{n} Alarme" },
    segments: { one: "{n} Segment", many: "{n} Segmente" },
    unsureSuffix: ", unsicher",
    parts: { missing: "{n} fehlt", missingMore: "{n} fehlen", late: "{n} zu spät", thin: "{n} mit wenig Zeilen" },
    healthLine: "Datenstand: {fresh} von {total} Tabellen aktuell.",
    healthLineBad: "Datenstand: {fresh} von {total} Tabellen aktuell; {parts}.",
    tables: {
      products: "Shop: Produkte",
      orders: "Shop: Bestellungen",
      order_lines: "Shop: Bestellzeilen",
      web_funnel_daily: "Web: Trichter",
      meta_ads_daily: "Werbung: Meta",
      google_ads_daily: "Werbung: Google",
      payments_hourly: "Zahlungen",
      stock_daily: "Lager",
      courier_services: "Kurier: Tarife",
      shipments: "Kurier: Sendungen",
      tickets: "Support: Tickets",
      change_log: "Änderungsliste",
    },
    status: { ok: "in Ordnung", late: "zu spät", thin: "wenig Zeilen", missing: "fehlt" },
    calm: "Alles ruhig: kein Segment liegt zwei Tage in Folge bei höchstens {pct} Prozent seines Üblichen.",
    flagged: "Alarm für {segments}: zwei Tage in Folge höchstens {pct} Prozent des Üblichen, zusammen mindestens {short} Bestellungen zu wenig.",
    uncertainLine: "Unsicher: Ohne {tables} sieht der Morgen-Check nicht, was sich in der Nähe geändert hat. Kläre zuerst den Datenstand, dann such nach der Ursache.",
    staleLine: "Keine aktuellen Daten: {missing} von {total} Tagestabellen haben für gestern keine Zeilen. Heute kein Urteil; exportiere zuerst aktuelle Dateien.",
    noCountLine: "Heute kein Urteil: {tables} fehlt, ohne diese Tabellen zählt der Morgen-Check keine Bestellungen.",
    flagWord: "Alarm",
    uncertainWord: "unsicher",
    joiner: " und ",
    needs: "braucht {tables}",
    nearLow: "{segment}, erster Tag des Einbruchs {date}",
    nearMissing: "{table} fehlt: Änderungen aus dieser Tabelle können hier nicht stehen.",
    announcedMissing: "courier_services fehlt: angekündigte Kurier-Tarife sind nicht zu sehen.",
    sameDay: "am selben Tag",
    daysAfter: "{n} Tag(e) danach",
    daysBefore: "{n} Tag(e) davor",
    exit: { calm: "Signal {code}: alles ruhig", flagged: "Signal {code}: Alarm", data: "Signal {code}: Daten fehlen" },
    handoff: "An Claude geben",
    handoffQuiet: "Heute kein Alarm, nichts zu übergeben.",
    handoffTitle: "An Claude",
    handoffFrom: "Text aus dem Kit, Zeichen für Zeichen",
    attached: "Angehängt",
    copyPrompt: "Prompt kopieren",
    close: "Schließen",
    handoffNote: "Hier antwortet keine KI. Gib den Text mit dem Morgenbericht, den Transkripten und known-causes.md in dein Claude-Projekt mit sivec.db.",
    caption: {
      start: [
        "Jeden Morgen schreibt der Morgen-Check einen Morgenbericht. Er prüft zuerst den Datenstand und zählt dann die Bestellungen je Land und Gewichtsklasse.",
        "Zieh den Tag nach rechts, bis der Morgenbericht einen Alarm meldet.",
      ],
      calm: ["Am {date} ist alles ruhig. Kein Segment liegt zwei Tage in Folge bei höchstens {pct} Prozent seines Üblichen.", "Zieh weiter, bis ein Strich hochgeht."],
      flag: ["Am {date} meldet der Morgen-Check einen Alarm für {segments}. Der Datenstand ist in Ordnung, also kannst du dem Alarm trauen.", "Nimm die Kurierdaten heraus oder gib den Alarm an Claude."],
      unsure: ["Ohne Kurierdaten nennt der Morgenbericht zuerst die fehlenden Tabellen. Der Alarm für {segments} bleibt, aber er ist unsicher.", "Kläre zuerst den Datenstand, dann such nach der Ursache."],
      data: ["Ohne Kurierdaten meldet der Morgen-Check auch an einem ruhigen Morgen ein Problem, weil Daten fehlen.", "Ein Zeitplan wie cron bekommt dann das Signal {code}: Daten fehlen."],
      handoff: ["Claude bekommt den Morgenbericht vom {date}, die Transkripte von davor, known-causes.md und diesen Text aus dem Kit.", "Claude liest zuerst die bekannten Ursachen, prüft den Datenstand und geht die Schritte der Suche durch. Am Ende schlägt Claude einen Eintrag vor, den ein Mensch bestätigt."],
    },
  },
  claude: {
    title: "So sieht es in deinem Claude aus",
    lead: "Schritt 4 als Aufzeichnung: Claude testet die fünf Verdächtigen mit SQL und ordnet die verlorenen Bestellungen.",
    none: "Noch nicht aufgezeichnet",
    noneNote: "Hier erscheint die Antwort von Claude auf Schritt 4, sobald die Aufzeichnung vorliegt. Bis dahin zeigt diese Seite keine Antwort.",
  },
  free: { caption: "Jetzt ist alles offen. Schiebe den Kurier-Tarif, wähle Verdächtige und geh in beliebiger Reihenfolge durch die Schichten." },
};

const EN: W07Copy = {
  locale: "en",
  stageLabel: "Cross-section through the data of Sivec Outdoor: one layer per source, with German orders per day above",
  captionMore: "Read more",
  captionLess: "Less",
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  rowsUnit: "rows",
  strata: { ads: "Ads", web: "Web analytics", shop: "Orders", stock: "Stock", pay: "Payments", courier: "Courier", support: "Support", log: "Changes" },
  verdicts: { supported: "supported", refuted: "refuted", small: "small", undecided: "undecided" },
  verdacht: {
    lead: "Which source do you think holds the cause?",
    group: "Pick a layer",
    sliderLabel: "I am wrong if the layer explains less than",
    sliderHint: "Your number is fixed before you see a query.",
    sliderValue: "{n} percent of the lost orders",
    keep: "Set my suspect",
    skip: "Go on without one",
    caption: [
      "On top you see the orders from Germany per day. The shop's dashboard shows nothing more.",
      "Below lies one layer per data source of the shop. Pick the layer where you think the cause is.",
    ],
    captionPicked: ["You expect the cause in the layer {layer}. Now set the number that would rule your suspect out."],
    captionKept: [
      "Your suspect: {layer}. You are wrong if this layer explains less than {n} percent of the lost orders.",
      "Next you see when the drop began and what changed around that time.",
    ],
    total: "{rows} rows in eight sources",
  },
  zeit: {
    caption: [
      "The drop began on {low}. Since then German orders have been {drop} percent below the four weeks before: {after} a day instead of {base}.",
      "The change log has {entries} entries, and none is about the courier. The first entry after {low} is the shop update of {first}, one day after the drop began.",
    ],
    lowLabel: "drop from",
    pinLabel: "shop update {date}",
    noCourier: "no entry in the change log",
    dropLabel: "{drop} %",
    legend: "Each stroke in the bottom layer is one entry in the change log.",
  },
  bohren: {
    lead: "Tap a suspect to test it.",
    group: "Pick a suspect",
    captionStart: [
      "Each test drills into the layer where the suspect would have to show. The core beside it shows the verdict.",
      "Tap a suspect. The drill goes down at its date.",
    ],
    suspects: {
      deploy: {
        chip: "Shop update {date}",
        title: "The shop update of {date}",
        test: "If the shop update is to blame, the Netherlands drop too, and the drop does not begin before the update.",
        result: "The drop began on {low}, a day before the shop update. The Netherlands change by {nl} percent.",
      },
      meta: {
        chip: "Meta budget {date}",
        title: "The Meta budget cut of {date}",
        test: "If the ads are to blame, light parcels to Germany fall as much as heavy ones.",
        result: "The cut budget explains {share} percent of the lost orders. Light parcels change by {light} percent.",
      },
      payment: {
        chip: "Payments {date}",
        title: "The payment outage of {date}",
        test: "If payments are to blame, the drop ends with the afternoon of the outage.",
        result: "The outage cost {lost} orders, {share} percent of the lost ones. The drop goes on after it.",
      },
      goods_demand: {
        chip: "Goods, demand",
        title: "Season, prices and stock",
        test: "If demand is to blame, visits or carts fall, or heavy items are missing in stock.",
        result: "Carts change by {carts} percent. A heavy item is missing on {stockout} days.",
      },
      delivery: {
        chip: "Delivery promise",
        title: "The delivery promise (support ticket {ticket})",
        test: "If delivery is to blame, heavy parcels change exactly from the day the new courier tariff applies.",
        result: "Heavy parcels change by {heavy} percent, light ones by {light}. At the shipping step of checkout, {pts} percentage points fewer carts get through.",
      },
    },
    testLabel: "What the data must show",
    verdictLabel: "Verdict",
    held: "Your suspect stands: the layer explains {share} percent, more than your {n}.",
    failed: "Your number rules your suspect out: the layer explains {share} percent, less than {n}.",
    noSuspect: {
      shop: "The orders show the drop itself. They tell you where orders are missing, but not why.",
      support: "The support tickets arrive two days after the drop began. They are a lead, but not proof.",
    },
    drilled: "tested",
  },
  join: {
    lead: "Slide the new courier tariff over the orders until the line breaks.",
    sliderLabel: "Day the new courier tariff applies from",
    sliderValue: "from {date}",
    rowLabel: "Courier service",
    rowLine: "{service}, delivery time {days} days",
    heavy: "Heavy parcels to Germany a day",
    pass: "Carts that pass the shipping step",
    captionOff: [
      "The new courier tariff applies from the day you slide it to. The orders layer shows the heavy parcels per day before and after.",
      "The bigger the jump on that day, the closer the two sources are linked.",
    ],
    captionOn: [
      "From {date} the line breaks: {after} instead of {before} heavy parcels a day.",
      "Since that day the new courier tariff for Germany has a delivery time of {daysAfter} days instead of {daysBefore}. In the shop, {passAfter} instead of {passBefore} percent of carts now get through the shipping step.",
    ],
    days: "{min} to {max}",
    reading: "{before} before, {after} after",
  },
  austria: {
    lead: "Austria's orders are still covered. Read the courier service and predict the day.",
    rowAt: "Austria, over 2 kg: from {date} {service}, delivery time {days} days, {cost} EUR. Before that {oldService}, {oldDays} days.",
    rowNl: "Netherlands, over 2 kg: new service from {date}, the delivery time stays at {days} days.",
    sliderLabel: "Austria drops from",
    sliderValue: "from {date}",
    open: "Uncover Austria",
    sealed: "covered",
    predicted: "prediction",
    nlFlat: "Netherlands: unchanged",
    captionStart: [
      "The new courier tariff for Austria is already in the courier data. Austria's orders are still covered.",
      "Set the day from which heavy parcels to Austria should drop. Then you uncover the data.",
    ],
    captionHit: ["The day is right. From {date} heavy parcels to Austria go from {base} to {after} a day ({change} percent), light ones change by {light} percent."],
    captionMiss: ["You were {n} days off. From {date}, the first day of the new courier tariff, heavy parcels to Austria go from {base} to {after} a day ({change} percent)."],
    captionNl: "The Netherlands got a new service on {date} with the same delivery time. Their orders stay level.",
  },
  own: {
    lead: "Which two sources of your company would you link first?",
    sources: "Two sources",
    change: "One change you will enter in the change log from now on",
    changes: ["Price list", "Courier or supplier", "Shop update", "Ad budget", "Contract", "Range of goods"],
    counts: "{sources} of 2 sources, {change} of 1 change",
    line: "Link {a} and {b} first. From now on, enter every change of this kind in the change log: {c}.",
    lineEmpty: "Pick two sources and one change, and your line appears here.",
    copy: "Copy line",
    copied: "Copied",
    note: "Nothing leaves this page. Only what you pick counts, never a row of your company.",
    caption: [
      "A cause shows up when you link two sources by the same date. Pick the two sources of your company you would link first.",
      "At Sivec the courier switch was not in the change log. Pick the change that would most likely be missing at your company.",
    ],
  },
  digest: {
    lead: "The morning report of {date}",
    subject: "Sivec morning report, as of {date}",
    invented: "Invented practice data",
    summary: "Alert for {segments}: two days in a row at {pct} percent or less of the usual, together at least {short} orders short.",
    tableTitle: "Movement",
    tableHint: "Orders yesterday and the day before, per country and weight band, against the usual.",
    yesterday: "yesterday",
    dayBefore: "day before",
    bands: { heavy: "over 2 kg", light: "up to 2 kg" },
    nearTitle: "Nearby",
    nearHint: "Changes for the same country or all countries. A list, not a verdict.",
    sameDay: "same day",
    dayAfter: "1 day after",
    courierLine: "{date}  Courier: {service}, {days} days, {cost} EUR",
    changeLine: "{date}  Change: {text}",
    announcedTitle: "Announced",
    announcedLine: "{country} over 2 kg: {service} from {date}, {days} days, {cost} EUR",
    lastLine: "The prediction first, then the query.",
    sendOff: "Sending by e-mail: off",
    sendNote: "The morning report lands as a file in the folder outbox. Sending it by e-mail needs a setting of its own.",
    caption: [
      "Every morning the morning check counts orders per country and weight band. It reports an alert when a number sits at {pct} percent of its usual or less for two days in a row.",
      "On {date} it reports German parcels over 2 kg. The new courier tariff is already in the morning report before anyone writes a query.",
    ],
    takeTitle: "What you take with you",
    takeLead: "Everything runs on invented data on your own computer.",
    rows: {
      kit: { button: "Get the kit ({size})", line: "Twelve tables, the prompts for five steps, the file of known causes, the meeting transcripts and the scripts." },
      skill: { button: "Get the skill", line: "With the skill ursachen-pruefen, Claude reads the known causes first, writes a prediction for each suspect and then tests it." },
      instructions: { button: "Copy the instructions", line: "Three rules for your project in Claude." },
      prompt: { button: "Copy the prompt of step 4", line: "The prompt for step 4, character for character from the kit." },
      cron: { button: "Copy the cron line", line: "One line for crontab, as of 30 Nov 2026. It starts the morning check at 07:15 on weekdays while the computer is awake; if it sleeps, that run is skipped." },
    },
    copied: "Copied",
    asOf: "As of",
  },
  morning: {
    sliderLabel: "Morning",
    sliderValue: "{date}",
    sliderText: "Morning of {date}: {subject}",
    toggle: "Courier data missing",
    toggleNote: "Without the tables {tables}, as with build_db.py --skip.",
    drag: "Drag across the drawing to change the morning.",
    strip: "one stroke a morning",
    subject: {
      calm: "Sivec morning report {date}: all quiet",
      flag: "Sivec morning report {date}: {alerts}",
      health: "Sivec morning report {date}: data status: {parts}",
      healthFlag: "Sivec morning report {date}: data status: {parts}; {alerts}{unsure}",
      stale: "Sivec morning report {date}: no current data",
      noCount: "Sivec morning report {date}: no verdict, {tables} missing",
    },
    alerts: { one: "{n} alert", many: "{n} alerts" },
    segments: { one: "{n} segment", many: "{n} segments" },
    unsureSuffix: ", uncertain",
    parts: { missing: "{n} missing", missingMore: "{n} missing", late: "{n} late", thin: "{n} with few rows" },
    healthLine: "Data status: {fresh} of {total} tables current.",
    healthLineBad: "Data status: {fresh} of {total} tables current; {parts}.",
    tables: {
      products: "Shop: products",
      orders: "Shop: orders",
      order_lines: "Shop: order lines",
      web_funnel_daily: "Web: funnel",
      meta_ads_daily: "Ads: Meta",
      google_ads_daily: "Ads: Google",
      payments_hourly: "Payments",
      stock_daily: "Stock",
      courier_services: "Courier: services",
      shipments: "Courier: shipments",
      tickets: "Support: tickets",
      change_log: "Change log",
    },
    status: { ok: "in order", late: "late", thin: "few rows", missing: "missing" },
    calm: "All quiet: no segment sits at or below {pct} percent of its usual for two days in a row.",
    flagged: "Alert for {segments}: two days in a row at {pct} percent or less of the usual, together at least {short} orders short.",
    uncertainLine: "Uncertain: without {tables} the morning check cannot see what changed nearby. Settle the data status first, then look for the cause.",
    staleLine: "No current data: {missing} of {total} daily tables have no rows for yesterday. No verdict today; export current files first.",
    noCountLine: "No verdict today: {tables} is missing, and without it the morning check counts no orders.",
    flagWord: "alert",
    uncertainWord: "uncertain",
    joiner: " and ",
    needs: "needs {tables}",
    nearLow: "{segment}, first day of the drop {date}",
    nearMissing: "{table} is missing: changes from that table cannot show here.",
    announcedMissing: "courier_services is missing: announced courier services cannot show.",
    sameDay: "same day",
    daysAfter: "{n} day(s) after",
    daysBefore: "{n} day(s) before",
    exit: { calm: "Signal {code}: all quiet", flagged: "Signal {code}: alert", data: "Signal {code}: data missing" },
    handoff: "Hand to Claude",
    handoffQuiet: "No alert today, nothing to hand over.",
    handoffTitle: "To Claude",
    handoffFrom: "Text from the kit, character for character",
    attached: "Attached",
    copyPrompt: "Copy the prompt",
    close: "Close",
    handoffNote: "No AI answers here. Give the text with the morning report, the transcripts and known-causes.md to your Claude project with sivec.db.",
    caption: {
      start: [
        "Every morning the morning check writes a morning report. It checks the data status first, then counts the orders per country and weight band.",
        "Drag the day to the right until the morning report shows an alert.",
      ],
      calm: ["On {date} all is quiet. No segment sits at or below {pct} percent of its usual for two days in a row.", "Keep dragging until a stroke goes up."],
      flag: ["On {date} the morning check reports an alert for {segments}. The data status is in order, so you can trust the alert.", "Take the courier data out, or hand the alert to Claude."],
      unsure: ["Without the courier data the morning report names the missing tables first. The alert for {segments} stays, but it is uncertain.", "Settle the data status first, then look for the cause."],
      data: ["Without the courier data the morning check reports a problem even on a quiet morning, because data is missing.", "A scheduler such as cron then gets the signal {code}: data missing."],
      handoff: ["Claude gets the morning report of {date}, the transcripts from before it, known-causes.md and this text from the kit.", "Claude reads the known causes first, checks the data status and works through the steps of the search. At the end Claude proposes an entry that a person confirms."],
    },
  },
  claude: {
    title: "This is how it looks in your Claude",
    lead: "Step 4 as a recording: Claude tests the five suspects with SQL and ranks the lost orders.",
    none: "Not recorded yet",
    noneNote: "Claude's answer to step 4 appears here once the recording exists. Until then this page shows no answer.",
  },
  free: { caption: "Everything is open now. Slide the courier service, pick suspects and walk through the layers in any order." },
};

export const COPY: Readonly<Record<Locale, W07Copy>> = { de: DE, en: EN };
