import "server-only";
import type { Locale } from "@/lib/i18n/locale";
import type { StratumId, SuspectId, Verdict } from "./model";

/**
 * The words of the W07 demo, both languages, plain data (copy-lint v4). Slots in braces are filled by the
 * client from the model, so no number is typed here: every figure comes from answers/expected.json through
 * kit.ts. The business files of the kit are English in both editions; only this page's prose follows the
 * visitor's language. index.tsx hands exactly one pack to the browser.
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
  stageLabel: "Schnitt durch die acht Datenschichten von Sivec Outdoor, darüber die Linie der Bestellungen aus Deutschland",
  captionMore: "Weiterlesen",
  captionLess: "Weniger",
  months: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"],
  rowsUnit: "Zeilen",
  strata: { ads: "Werbung", web: "Webanalyse", shop: "Bestellungen", stock: "Lager", pay: "Zahlung", courier: "Kurier", support: "Support", log: "Änderungen" },
  verdicts: { supported: "gestützt", refuted: "widerlegt", small: "klein", undecided: "offen" },
  verdacht: {
    lead: "Acht Schichten tragen das Dashboard. Wo sitzt die Ursache?",
    group: "Schicht wählen",
    sliderLabel: "Ich liege falsch, wenn die Schicht weniger erklärt als",
    sliderHint: "Deine Zahl steht fest, bevor du eine Abfrage siehst.",
    sliderValue: "{n} Prozent der verlorenen Bestellungen",
    keep: "Verdacht festhalten",
    skip: "Ohne Verdacht weiter",
    caption: [
      "Das Dashboard zeigt nur die Linie oben: Bestellungen aus Deutschland.",
      "Darunter liegen acht Schichten, jede eine Plattform. Wähle die Schicht, in der du die Ursache vermutest.",
    ],
    captionPicked: ["Du vermutest die Ursache in der Schicht {layer}. Lege jetzt die Zahl fest, die dich widerlegen würde."],
    captionKept: [
      "Festgehalten: {layer}. Du liegst falsch, wenn sie weniger als {n} Prozent der verlorenen Bestellungen erklärt.",
      "Als Nächstes schaust du, wann der Rückgang begann und was in dieser Zeit geändert wurde.",
    ],
    total: "{rows} Zeilen in acht Quellen",
  },
  zeit: {
    caption: [
      "Am {low} begann der Rückgang. Seitdem liegen die deutschen Bestellungen {drop} Prozent unter den vier Wochen davor, {after} statt {base} am Tag.",
      "Das Protokoll hat {entries} Einträge, keiner kommt vom Kurier. Der erste Eintrag nach dem {low} ist der Deploy vom {first}, einen Tag zu spät.",
    ],
    lowLabel: "erster tiefer Tag",
    pinLabel: "Deploy {date}",
    noCourier: "kein Eintrag im Protokoll",
    dropLabel: "{drop} %",
    legend: "Jeder Strich in der untersten Schicht ist ein Eintrag im Protokoll.",
  },
  bohren: {
    lead: "Fünf Verdächtige, fünf Bohrungen. Tippe einen an.",
    group: "Verdächtigen wählen",
    captionStart: [
      "Jede Bohrung prüft einen Verdacht an der Schicht, in der er sich zeigen müsste. Der Kern daneben trägt das Urteil.",
      "Tippe einen Verdächtigen an. Die Bohrung gilt immer dem Tag, an dem sein Eintrag steht.",
    ],
    suspects: {
      deploy: {
        chip: "Deploy {date}",
        title: "Der Checkout-Deploy vom {date}",
        test: "Wenn der Deploy schuld ist, fallen die Niederlande auch, und der Rückgang beginnt nicht vorher.",
        result: "Der Rückgang begann am {low}, einen Tag vor dem Deploy. Die Niederlande ändern sich um {nl} Prozent.",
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
        test: "Wenn die Zahlung schuld ist, hört der Rückgang mit dem Nachmittag auf.",
        result: "Der Ausfall kostete {lost} Bestellungen, {share} Prozent der verlorenen. Der Rückgang dauert danach an.",
      },
      goods_demand: {
        chip: "Ware, Nachfrage",
        title: "Saison, Preise und Lager",
        test: "Wenn die Nachfrage schuld ist, fallen Besuche oder Warenkörbe, oder schwere Artikel fehlen im Lager.",
        result: "Die Warenkörbe ändern sich um {carts} Prozent. An {stockout} Tagen fehlt ein schwerer Artikel.",
      },
      delivery: {
        chip: "Lieferversprechen",
        title: "Das Lieferversprechen (Ticket {ticket})",
        test: "Wenn die Lieferung schuld ist, ändern sich schwere Pakete genau ab dem Tag, an dem die Kurierzeile gilt.",
        result: "Schwere Pakete ändern sich um {heavy} Prozent, leichte um {light}. Im Schritt Versand kommen {pts} Prozentpunkte weniger durch.",
      },
    },
    testLabel: "Das müssen die Daten zeigen",
    verdictLabel: "Urteil",
    held: "Deine Zahl hält: Die Schicht erklärt {share} Prozent, mehr als {n}.",
    failed: "Deine Zahl widerlegt dich: Die Schicht erklärt {share} Prozent, weniger als {n}.",
    noSuspect: {
      shop: "Die Bestellungen sind das Symptom, nicht die Ursache. Sie zeigen nur, wo es wehtut.",
      support: "Tickets kommen zwei Tage nach dem Rückgang. Sie sind ein Hinweis, kein Beweis.",
    },
    drilled: "gebohrt",
  },
  join: {
    lead: "Schiebe die Kurierzeile über die Bestellungen, bis die Linie bricht.",
    sliderLabel: "Tag, ab dem die Kurierzeile gilt",
    sliderValue: "ab {date}",
    rowLabel: "Kurierzeile",
    rowLine: "{service}, {days} Tage",
    heavy: "Schwere Pakete nach Deutschland je Tag",
    pass: "Warenkörbe, die den Schritt Versand schaffen",
    captionOff: [
      "Die Kurierzeile gilt ab dem Tag, an dem du sie hinstellst. Die Schicht Bestellungen zeigt davor und danach die schweren Pakete je Tag.",
      "Je größer der Sprung an deiner Stelle, desto mehr hängen beide Quellen zusammen.",
    ],
    captionOn: [
      "Ab dem {date} bricht die Linie: {before} gegen {after} schwere Pakete je Tag.",
      "Dieselbe Kurierzeile verspricht seit diesem Tag {daysAfter} statt {daysBefore} Tage. Im Shop schaffen {passAfter} statt {passBefore} Prozent den Schritt Versand.",
    ],
    days: "{min} bis {max}",
    reading: "{before} davor, {after} danach",
  },
  austria: {
    lead: "Österreich ist versiegelt. Lies die Kurierzeile und sag den Tag voraus.",
    rowAt: "Österreich, über 2 kg: ab {date} {service}, {days} Tage, {cost} EUR. Davor {oldService}, {oldDays} Tage.",
    rowNl: "Niederlande, über 2 kg: neue Zeile ab {date}, aber weiter {days} Tage.",
    sliderLabel: "Österreich fällt ab",
    sliderValue: "ab {date}",
    open: "Siegel öffnen",
    sealed: "versiegelt",
    predicted: "Vorhersage",
    nlFlat: "Niederlande bleiben flach",
    captionStart: [
      "Die Kurierzeile für Österreich liegt schon in der Tabelle. Die Bestellungen dahinter sind versiegelt.",
      "Lege den Tag fest, ab dem schwere Pakete nach Österreich fallen müssen, dann öffnet sich das Siegel.",
    ],
    captionHit: ["Der Tag stimmt. Ab dem {date} gehen schwere Pakete nach Österreich von {base} auf {after} je Tag zurück ({change} Prozent), leichte ändern sich um {light} Prozent."],
    captionMiss: ["Du lagst {n} Tage daneben. Ab dem {date}, dem Tag der Kurierzeile, gehen schwere Pakete nach Österreich von {base} auf {after} je Tag zurück ({change} Prozent)."],
    captionNl: "Die Niederlande bekamen am {date} eine neue Zeile, aber dasselbe Versprechen. Ihre Linie bleibt flach.",
  },
  own: {
    lead: "Welche zwei Quellen deiner Firma würdest du zuerst verbinden?",
    sources: "Zwei Quellen",
    change: "Eine Änderung, die du ab jetzt einträgst",
    changes: ["Preisliste", "Kurier oder Lieferant", "Deploy", "Werbebudget", "Vertrag", "Sortiment"],
    counts: "{sources} von 2 Quellen, {change} von 1 Änderung",
    line: "Verbinde zuerst {a} und {b}. Trage ab jetzt jede Änderung an {c} ein.",
    lineEmpty: "Wähle zwei Quellen und eine Änderung, dann steht hier deine Zeile.",
    copy: "Zeile kopieren",
    copied: "Kopiert",
    note: "Nichts verlässt diese Seite. Es zählt nur, was du wählst, keine Zeile deiner Firma.",
    caption: [
      "Eine Ursache zeigt sich dort, wo zwei Quellen dasselbe Datum teilen. Wähle die zwei, bei denen das in deiner Firma so wäre.",
      "Die Änderung, die in keinem Protokoll stand, war hier die Ursache. Such dir die aus, die bei dir fehlen würde.",
    ],
  },
  digest: {
    lead: "Der Digest vom {date}",
    subject: "Sivec Digest, Stand {date}",
    invented: "Erfundene Übungsdaten",
    summary: "{n} Segment mit Abweichung: zwei Tage in Folge höchstens {pct} Prozent des Üblichen, zusammen mindestens {short} Bestellungen zu wenig.",
    tableTitle: "Bewegung",
    tableHint: "Bestellungen gestern und vorgestern, je Land und Gewichtsklasse, gegen das Übliche.",
    yesterday: "gestern",
    dayBefore: "vorgestern",
    bands: { heavy: "über 2 kg", light: "bis 2 kg" },
    nearTitle: "In der Nähe",
    nearHint: "Änderungen für dasselbe Land oder alle Länder. Eine Liste, kein Urteil.",
    sameDay: "am selben Tag",
    dayAfter: "1 Tag danach",
    courierLine: "{date}  Kurier: {service}, {days} Tage, {cost} EUR",
    changeLine: "{date}  Änderung: {text}",
    announcedTitle: "Angekündigt",
    announcedLine: "{country} über 2 kg: {service} ab {date}, {days} Tage, {cost} EUR",
    lastLine: "Schreib eine Vorhersage auf, bevor du abfragst.",
    sendOff: "Senden: aus",
    sendNote: "Der Digest liegt als Datei im Ordner outbox. Ein Versand braucht eine eigene Einstellung.",
    caption: [
      "Jeden Morgen zählt das Skript die Bestellungen je Land und Gewichtsklasse. Es flaggt, was zwei Tage in Folge unter 70 Prozent des Üblichen liegt.",
      "Am {date} meldet es deutsche Pakete über 2 kg. Die Kurierzeile steht schon in der Liste, bevor jemand eine Abfrage schreibt.",
    ],
    takeTitle: "Das nimmst du mit",
    takeLead: "Alles läuft mit erfundenen Daten auf deinem Rechner.",
    rows: {
      kit: { button: "Kit laden ({size})", line: "Zwölf Tabellen, fünf Schritte, die Papierbögen, Besprechungsnotizen und die Skripte." },
      skill: { button: "Skill laden", line: "Der Skill lässt Claude jeden Verdacht erst vorhersagen und dann prüfen." },
      instructions: { button: "Anweisungen kopieren", line: "Drei Regeln für dein Projekt in Claude." },
      prompt: { button: "Prompt für Schritt 4 kopieren", line: "Der Text, den du live gesendet hast, Zeichen für Zeichen aus dem Kit." },
      cron: { button: "cron-Zeile kopieren", line: "Eine Zeile für crontab, Stand 29.11.2026. Sie läuft werktags um 07:15, solange der Rechner wach ist; cron überspringt einen verschlafenen Lauf." },
    },
    copied: "Kopiert",
    asOf: "Stand",
  },
  morning: {
    sliderLabel: "Morgen",
    sliderValue: "{date}",
    sliderText: "Morgen des {date}: {subject}",
    toggle: "Kurier-Export fehlt",
    toggleNote: "Ohne {tables}, wie mit build_db.py --skip.",
    drag: "Zieh über die Zeichnung, um den Morgen zu wechseln.",
    strip: "ein Strich je Morgen",
    subject: {
      calm: "Sivec Digest {date}: alles ruhig",
      flag: "Sivec Digest {date}: {n} Segment(e) auffällig",
      health: "Sivec Digest {date}: Datenlage: {parts}",
      healthFlag: "Sivec Digest {date}: Datenlage: {parts}; {n} Segment(e) auffällig{unsure}",
      stale: "Sivec Digest {date}: keine frischen Daten",
      noCount: "Sivec Digest {date}: kein Urteil, {tables} fehlt",
    },
    unsureSuffix: ", unsicher",
    parts: { missing: "{n} fehlt", missingMore: "{n} fehlen", late: "{n} spät", thin: "{n} dünn" },
    healthLine: "Datenlage: {fresh} von {total} Quellen frisch.",
    healthLineBad: "Datenlage: {fresh} von {total} Quellen frisch; {parts}.",
    tables: {
      products: "Shop: Produkte",
      orders: "Shop: Bestellungen",
      order_lines: "Shop: Bestellzeilen",
      web_funnel_daily: "Web: Trichter",
      meta_ads_daily: "Werbung: Meta",
      google_ads_daily: "Werbung: Google",
      payments_hourly: "Zahlungen",
      stock_daily: "Lager",
      courier_services: "Kurier: Dienste",
      shipments: "Kurier: Sendungen",
      tickets: "Support: Tickets",
      change_log: "Änderungsprotokoll",
    },
    status: { ok: "in Ordnung", late: "spät", thin: "dünn", missing: "fehlt" },
    calm: "Alles ruhig: kein Segment liegt zwei Tage in Folge bei höchstens {pct} Prozent seines Üblichen.",
    flagged: "{n} Segment(e) mit Abweichung: zwei Tage in Folge höchstens {pct} Prozent des Üblichen, zusammen mindestens {short} Bestellungen zu wenig.",
    uncertainLine: "Unsicher: Ohne {tables} sieht der Digest nicht, was sich in der Nähe geändert hat. Erst die Datenlage klären, dann nach der Ursache suchen.",
    staleLine: "Keine frischen Daten: {missing} von {total} Tagestabellen haben für gestern keine Zeilen. Heute kein Urteil.",
    noCountLine: "Heute kein Urteil: {tables} fehlt, ohne diese Tabellen zählt der Digest keine Bestellungen.",
    flagWord: "auffällig",
    uncertainWord: "unsicher",
    joiner: " und ",
    needs: "braucht {tables}",
    nearLow: "{segment}, erster tiefer Tag {date}",
    nearMissing: "{table} fehlt: Änderungen aus dieser Tabelle können hier nicht stehen.",
    announcedMissing: "courier_services fehlt: angekündigte Kurierdienste sind nicht zu sehen.",
    sameDay: "am selben Tag",
    daysAfter: "{n} Tag(e) danach",
    daysBefore: "{n} Tag(e) davor",
    exit: { calm: "Exit {code}: ruhig", flagged: "Exit {code}: Segment", data: "Exit {code}: Datenlage" },
    handoff: "An Claude geben",
    handoffQuiet: "Heute kein Alarm, nichts zu übergeben.",
    handoffTitle: "An Claude",
    handoffFrom: "Text aus dem Kit, Zeichen für Zeichen",
    attached: "Angehängt",
    copyPrompt: "Prompt kopieren",
    close: "Schließen",
    handoffNote: "Hier antwortet keine KI. Gib den Text mit dem Digest und den Notizen in dein Claude-Projekt mit sivec.db.",
    caption: {
      start: ["Jeden Morgen schreibt das Skript einen Digest: zuerst die Datenlage, dann die Bewegung je Land und Gewichtsklasse.", "Zieh den Tag nach rechts, bis der Digest anschlägt."],
      calm: ["Am {date} ist alles ruhig. Kein Segment liegt zwei Tage in Folge bei höchstens {pct} Prozent seines Üblichen.", "Zieh weiter, bis ein Strich hochgeht."],
      flag: ["Am {date} meldet der Digest {segments}. Die Datenlage ist in Ordnung, also zählt die Meldung.", "Schalte den Kurier-Export ab oder gib den Alarm an Claude."],
      unsure: ["Ohne Kurier-Export nennt der Digest zuerst die fehlende Quelle. {segments} bleibt gemeldet, aber unsicher.", "Erst die Datenlage klären, dann nach der Ursache suchen."],
      data: ["Ohne Kurier-Export schlägt der Digest auch an einem ruhigen Morgen an: Die Datenlage selbst ist der Alarm.", "Ein Zeitplan wie cron sieht das am Exit-Code {code}."],
      handoff: ["Claude bekommt den Digest vom {date}, die Notizen davor und diesen Text aus dem Kit.", "Claude prüft zuerst die Datenlage, geht dann die Schritte der Methode durch und schlägt keine Maßnahme vor."],
    },
  },
  claude: {
    title: "So sieht es in deinem Claude aus",
    lead: "Schritt 4 als Aufzeichnung: Claude testet die fünf Verdächtigen mit SQL und ordnet die verlorenen Bestellungen.",
    none: "Noch nicht aufgezeichnet",
    noneNote: "Hier erscheint die Antwort von Claude auf Schritt 4, sobald die Aufzeichnung vorliegt. Bis dahin zeigt diese Seite keine Antwort.",
  },
  free: { caption: "Alles ist offen. Schiebe die Kurierzeile, wähle Verdächtige und geh durch die Schichten in beliebiger Reihenfolge." },
};

const EN: W07Copy = {
  locale: "en",
  stageLabel: "Cross-section through the eight data layers of Sivec Outdoor, with the line of German orders above",
  captionMore: "Read more",
  captionLess: "Less",
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  rowsUnit: "rows",
  strata: { ads: "Ads", web: "Web analytics", shop: "Orders", stock: "Stock", pay: "Payments", courier: "Courier", support: "Support", log: "Changes" },
  verdicts: { supported: "supported", refuted: "refuted", small: "small", undecided: "undecided" },
  verdacht: {
    lead: "Eight layers carry the dashboard. Where does the cause sit?",
    group: "Pick a layer",
    sliderLabel: "I am wrong if the layer explains less than",
    sliderHint: "Your number is fixed before you see a query.",
    sliderValue: "{n} percent of the lost orders",
    keep: "Keep my suspect",
    skip: "Go on without one",
    caption: [
      "The dashboard shows only the top line: orders from Germany.",
      "Under it lie eight layers, one platform each. Pick the layer where you expect the cause.",
    ],
    captionPicked: ["You expect the cause in the layer {layer}. Now set the number that would prove you wrong."],
    captionKept: [
      "Kept: {layer}. You are wrong if it explains less than {n} percent of the lost orders.",
      "Next you look at when the drop began and what was changed around that time.",
    ],
    total: "{rows} rows in eight sources",
  },
  zeit: {
    caption: [
      "The drop began on {low}. Since then German orders run {drop} percent under the four weeks before, {after} a day instead of {base}.",
      "The log has {entries} entries and none is from the courier. The first one after {low} is the deploy of {first}, a day too late.",
    ],
    lowLabel: "first low day",
    pinLabel: "deploy {date}",
    noCourier: "no entry in the log",
    dropLabel: "{drop} %",
    legend: "Each stroke in the bottom layer is one entry in the log.",
  },
  bohren: {
    lead: "Five suspects, five boreholes. Tap one.",
    group: "Pick a suspect",
    captionStart: [
      "Each borehole tests one suspect in the layer where it would have to show. The core beside it carries the verdict.",
      "Tap a suspect. The hole always goes down at the day its entry stands.",
    ],
    suspects: {
      deploy: {
        chip: "Deploy {date}",
        title: "The checkout deploy of {date}",
        test: "If the deploy is to blame, the Netherlands fall too, and the drop does not begin before it.",
        result: "The drop began on {low}, a day before the deploy. The Netherlands change by {nl} percent.",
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
        test: "If payments are to blame, the drop ends with that afternoon.",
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
        title: "The delivery promise (ticket {ticket})",
        test: "If delivery is to blame, heavy parcels change exactly from the day the courier row applies.",
        result: "Heavy parcels change by {heavy} percent, light ones by {light}. In the shipping step {pts} percentage points fewer get through.",
      },
    },
    testLabel: "What the data must show",
    verdictLabel: "Verdict",
    held: "Your number holds: the layer explains {share} percent, more than {n}.",
    failed: "Your number refutes you: the layer explains {share} percent, less than {n}.",
    noSuspect: {
      shop: "Orders are the symptom, not the cause. They only show where it hurts.",
      support: "Tickets come two days after the drop. They are a lead, not proof.",
    },
    drilled: "drilled",
  },
  join: {
    lead: "Slide the courier row over the orders until the line breaks.",
    sliderLabel: "Day the courier row applies from",
    sliderValue: "from {date}",
    rowLabel: "Courier row",
    rowLine: "{service}, {days} days",
    heavy: "Heavy parcels to Germany a day",
    pass: "Carts that pass the shipping step",
    captionOff: [
      "The courier row applies from the day you put it down. The orders layer shows the heavy parcels a day before and after.",
      "The bigger the jump at your day, the more the two sources belong together.",
    ],
    captionOn: [
      "From {date} the line breaks: {before} against {after} heavy parcels a day.",
      "The same courier row has promised {daysAfter} days instead of {daysBefore} days since that day. In the shop {passAfter} instead of {passBefore} percent get through the shipping step.",
    ],
    days: "{min} to {max}",
    reading: "{before} before, {after} after",
  },
  austria: {
    lead: "Austria is sealed. Read the courier row and call the day.",
    rowAt: "Austria, over 2 kg: from {date} {service}, {days} days, {cost} EUR. Before that {oldService}, {oldDays} days.",
    rowNl: "Netherlands, over 2 kg: new row from {date}, but still {days} days.",
    sliderLabel: "Austria falls from",
    sliderValue: "from {date}",
    open: "Open the seal",
    sealed: "sealed",
    predicted: "prediction",
    nlFlat: "Netherlands stay flat",
    captionStart: [
      "The courier row for Austria is already in the table. The orders behind it are sealed.",
      "Set the day from which heavy parcels to Austria must fall, then the seal opens.",
    ],
    captionHit: ["The day is right. From {date} heavy parcels to Austria go from {base} to {after} a day ({change} percent), light ones change by {light} percent."],
    captionMiss: ["You were {n} days off. From {date}, the day of the courier row, heavy parcels to Austria go from {base} to {after} a day ({change} percent)."],
    captionNl: "The Netherlands got a new row on {date}, but the same promise. Their line stays flat.",
  },
  own: {
    lead: "Which two sources of your company would you connect first?",
    sources: "Two sources",
    change: "One change you will log from now on",
    changes: ["Price list", "Courier or supplier", "Deploy", "Ad budget", "Contract", "Range of goods"],
    counts: "{sources} of 2 sources, {change} of 1 change",
    line: "Connect {a} and {b} first. From now on, log every change to {c}.",
    lineEmpty: "Pick two sources and one change, and your line appears here.",
    copy: "Copy line",
    copied: "Copied",
    note: "Nothing leaves this page. Only what you pick counts, never a row of your company.",
    caption: [
      "A cause shows where two sources share the same date. Pick the two where that would be true in your company.",
      "The change that sat in no log was the cause here. Pick the one that would be missing at your place.",
    ],
  },
  digest: {
    lead: "The digest of {date}",
    subject: "Sivec digest, as of {date}",
    invented: "Invented practice data",
    summary: "{n} segment out of line: two days in a row at most {pct} percent of usual, together at least {short} orders short.",
    tableTitle: "Movement",
    tableHint: "Orders yesterday and the day before, per country and weight band, against usual.",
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
    lastLine: "Write a prediction down before you query.",
    sendOff: "Send: off",
    sendNote: "The digest lands as a file in the folder outbox. Sending needs a setting of its own.",
    caption: [
      "Every morning the script counts orders per country and weight band. It flags what has been under 70 percent of usual two days in a row.",
      "On {date} it reports German parcels over 2 kg. The courier row is already in the list before anyone writes a query.",
    ],
    takeTitle: "What you take with you",
    takeLead: "Everything runs on invented data on your own computer.",
    rows: {
      kit: { button: "Get the kit ({size})", line: "Twelve tables, five steps, the paper sheets, meeting notes and the scripts." },
      skill: { button: "Get the skill", line: "The skill makes Claude predict each suspect first and then test it." },
      instructions: { button: "Copy the instructions", line: "Three rules for your project in Claude." },
      prompt: { button: "Copy the prompt of step 4", line: "The text you sent live, character for character from the kit." },
      cron: { button: "Copy the cron line", line: "One line for crontab, as of 29 Nov 2026. It runs at 07:15 on weekdays while the computer is awake; cron skips a run the computer sleeps through." },
    },
    copied: "Copied",
    asOf: "As of",
  },
  morning: {
    sliderLabel: "Morning",
    sliderValue: "{date}",
    sliderText: "Morning of {date}: {subject}",
    toggle: "Courier export missing",
    toggleNote: "Without {tables}, as with build_db.py --skip.",
    drag: "Drag across the drawing to change the morning.",
    strip: "one stroke a morning",
    subject: {
      calm: "Sivec Digest {date}: all quiet",
      flag: "Sivec Digest {date}: {n} segment(s) flagged",
      health: "Sivec Digest {date}: data health: {parts}",
      healthFlag: "Sivec Digest {date}: data health: {parts}; {n} segment(s) flagged{unsure}",
      stale: "Sivec Digest {date}: no fresh data",
      noCount: "Sivec Digest {date}: no verdict, {tables} missing",
    },
    unsureSuffix: ", uncertain",
    parts: { missing: "{n} missing", missingMore: "{n} missing", late: "{n} late", thin: "{n} thin" },
    healthLine: "Data health: {fresh} of {total} sources fresh.",
    healthLineBad: "Data health: {fresh} of {total} sources fresh; {parts}.",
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
    status: { ok: "in order", late: "late", thin: "thin", missing: "missing" },
    calm: "All quiet: no segment sits at or below {pct} percent of its usual for two days in a row.",
    flagged: "{n} segment(s) moved: two days in a row at {pct} percent or less of the usual, together at least {short} orders short.",
    uncertainLine: "Uncertain: without {tables} the digest cannot see what changed nearby. Settle the data first, then look for the cause.",
    staleLine: "No fresh data: {missing} of {total} daily tables have no rows for yesterday. No verdict today.",
    noCountLine: "No verdict today: {tables} is missing, and without it the digest counts no orders.",
    flagWord: "flagged",
    uncertainWord: "uncertain",
    joiner: " and ",
    needs: "needs {tables}",
    nearLow: "{segment}, first low day {date}",
    nearMissing: "{table} is missing: changes from this table cannot show here.",
    announcedMissing: "courier_services is missing: announced courier services cannot show.",
    sameDay: "same day",
    daysAfter: "{n} day(s) after",
    daysBefore: "{n} day(s) before",
    exit: { calm: "Exit {code}: quiet", flagged: "Exit {code}: segment", data: "Exit {code}: data health" },
    handoff: "Hand to Claude",
    handoffQuiet: "No alarm today, nothing to hand over.",
    handoffTitle: "To Claude",
    handoffFrom: "Text from the kit, character for character",
    attached: "Attached",
    copyPrompt: "Copy the prompt",
    close: "Close",
    handoffNote: "No AI answers here. Give the text with the digest and the notes to your Claude project with sivec.db.",
    caption: {
      start: ["Every morning the script writes a digest: data health first, then the movement per country and weight band.", "Drag the day to the right until the digest raises an alarm."],
      calm: ["On {date} all is quiet. No segment sits at or below {pct} percent of its usual for two days in a row.", "Keep dragging until a stroke goes up."],
      flag: ["On {date} the digest flags {segments}. The data health is in order, so the flag counts.", "Switch the courier export off, or hand the alarm to Claude."],
      unsure: ["Without the courier export the digest names the missing source first. {segments} stays flagged, but uncertain.", "Settle the data first, then look for the cause."],
      data: ["Without the courier export the digest raises an alarm even on a quiet morning: the data health is the alarm.", "A scheduler such as cron sees it in exit code {code}."],
      handoff: ["Claude gets the digest of {date}, the notes before it and this text from the kit.", "Claude checks the data health first, then walks the steps of the method and proposes no action."],
    },
  },
  claude: {
    title: "This is how it looks in your Claude",
    lead: "Step 4 as a recording: Claude tests the five suspects with SQL and ranks the lost orders.",
    none: "Not recorded yet",
    noneNote: "Claude's answer to step 4 appears here once the recording exists. Until then this page shows no answer.",
  },
  free: { caption: "Everything is open. Slide the courier row, pick suspects and walk through the layers in any order." },
};

export const COPY: Readonly<Record<Locale, W07Copy>> = { de: DE, en: EN };
