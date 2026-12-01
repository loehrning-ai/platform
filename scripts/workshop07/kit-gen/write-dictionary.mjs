#!/usr/bin/env node
/**
 * Writes data/data-dictionary.md and prompts/withheld-data-dictionary.md of both editions from one table spec,
 * so the columns can never drift from the CSV headers (generate.mjs HEADERS). The withheld dictionary is the
 * same text without the two courier tables: a team that never exported courier data would not document it. Both
 * carry the section "Counting rules" ("Zählregeln") that project-instructions.md rule 2 points to; the withheld
 * copy leaves out the courier lines, the database lines and the saving.
 *
 *   node scripts/workshop07/kit-gen/write-dictionary.mjs           writes the four files
 *   node scripts/workshop07/kit-gen/write-dictionary.mjs --check   writes nothing, exits 1 when one differs
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { HEADERS } from "./generate.mjs";
import { SRC } from "./assemble.mjs";

const WITHHELD = ["courier_services", "shipments"];

/** [table, platform, grain, {column: meaning}] per language. */
const SPEC = {
  en: {
    intro: [
      "# Data dictionary",
      "",
      "Invented practice data of Sivec Outdoor d.o.o., a made-up online shop for trail and hiking gear in Skopje that sells to Germany (DE), Austria (AT) and the Netherlands (NL). No row stands for a real person, order or company. Dates are YYYY-MM-DD, times are local, money is in EUR.",
      "",
      "{{kit.table_count}} tables, one CSV file each in `data/`. Each block names the platform the table stands for, what one row is, and the columns.",
      "",
      "An empty cell stays empty in the CSV; `tools/build_db.py` loads it into `sivec.db` as NULL. It also adds two views: `v_order_weight` (the weight of an order: the sum over its lines of qty times the product's weight_g, with its band) and `v_orders_band_daily` (orders per day, country and band).",
      "",
      "Next to the tables, `notes/` holds {{notes.meetings}} invented meeting transcripts as plain text: one line per turn with the time and a role, never a name. They are not tables. Read them as evidence of what was decided, never as proof of what happened.",
    ],
    withheldIntro: [
      "# Data dictionary",
      "",
      "Invented practice data of Sivec Outdoor d.o.o., a made-up online shop for trail and hiking gear in Skopje that sells to Germany (DE), Austria (AT) and the Netherlands (NL). No row stands for a real person, order or company. Dates are YYYY-MM-DD, times are local, money is in EUR.",
      "",
      "Ten tables, one CSV file each. Each block names the platform the table stands for, what one row is, and the columns.",
    ],
    counting: [
      "## Counting rules",
      "",
      "- Load the CSV files into one SQLite database with Python (sqlite3; if it is missing, the csv module). Connected to `sivec.db`, use its tables and views and load nothing.",
      "- The usual of a day: the mean of the same weekday in the {{rules.baseline_weeks}} weeks before it.",
      "- First day of the drop: the first day below {{rules.low_day_pct}} % of its usual.",
      "- In steps 1 to 5, before and after: the days from the first day of the drop to {{data.last_day}}, against the same weekdays of the {{rules.baseline_weeks}} weeks before the first day of the drop. When the Netherlands are the comparison, use the same days as Germany.",
      "- Weight of an order: the sum over its lines of qty times the product's weight_g (`v_order_weight` in `sivec.db`). Weight bands: up_to_2kg and over_2kg, split at {{rules.weight_split_g}} g, as in courier_services.",
      "- courier_services: an empty valid_to (NULL in `sivec.db`) means the service still applies.",
      "- Courier service of an order: the courier_services row of its country and weight band whose valid_from to valid_to holds the order's day.",
      "- Pareto: each segment's share of the orders lost by all segments that lost orders.",
      "- Product group: an order counts once in every group it has a line in. A group falls hard when it falls by more than {{rules.down_pct|abs}} %, and falls little when it falls by at most {{rules.level_pct|abs}} %.",
      "- Verdicts: refuted when the suspect explains none of the lost orders. Small when it really happened and cost orders but explains at most {{rules.small_share_pct}} % of them, even when its ruling-out number shows up; give the largest share it can explain.",
      "- Saving per day: the difference in cost per parcel times the parcels per day after the switch. Lost revenue per day: the orders lost per day times the mean value of such an order in the {{rules.baseline_weeks}} weeks before the first day of the drop.",
    ],
    withheldCounting: [
      "## Counting rules",
      "",
      "- Load the CSV files into one SQLite database with Python (sqlite3; if it is missing, the csv module).",
      "- The usual of a day: the mean of the same weekday in the {{rules.baseline_weeks}} weeks before it.",
      "- First day of the drop: the first day below {{rules.low_day_pct}} % of its usual.",
      "- Before and after: the days from the first day of the drop to {{data.last_day}}, against the same weekdays of the {{rules.baseline_weeks}} weeks before the first day of the drop. When the Netherlands are the comparison, use the same days as Germany.",
      "- Weight of an order: the sum over its lines of qty times the product's weight_g. Weight bands: up_to_2kg and over_2kg, split at {{rules.weight_split_g}} g.",
      "- Pareto: each segment's share of the orders lost by all segments that lost orders.",
      "- Product group: an order counts once in every group it has a line in. A group falls hard when it falls by more than {{rules.down_pct|abs}} %, and falls little when it falls by at most {{rules.level_pct|abs}} %.",
      "- Verdicts: refuted when the suspect explains none of the lost orders. Small when it really happened and cost orders but explains at most {{rules.small_share_pct}} % of them, even when its ruling-out number shows up; give the largest share it can explain.",
    ],
    labels: { platform: "Platform", row: "One row", column: "Column", meaning: "Meaning", invented: "invented" },
    tables: {
      products: ["Shop (product list)", "one product; {{rows.products}} products in six groups", { product_id: "P01 to P24", name: "invented product name", group: "boots, tents, packs, jackets, poles or socks", weight_g: "shipping weight with box, in grams", price_eur: "list price" }],
      orders: ["Shop (orders)", "one order", { order_id: "O-100001 and on", created_at: "date and time of the order", country: "DE, AT or NL", device: "mobile, desktop or tablet", source: "traffic source: meta, google, organic, direct or email", total_eur: "order value", customer_ref: "invented customer number such as C-00001; no names anywhere" }],
      order_lines: ["Shop (order lines)", "one product in one order", { order_id: "the order", product_id: "the product", qty: "pieces", unit_price_eur: "price per piece" }],
      web_funnel_daily: ["Web analytics", "one day, country, device and source; no weight and no product", { date: "day", country: "DE, AT or NL", device: "mobile, desktop or tablet", source: "traffic source", sessions: "visits", carts: "visits with something in the cart", shipping_step: "carts that reached the shipping step", payment_step: "carts that passed the shipping step and reached payment", purchases_tracked: "purchases the analytics tool saw (it loses a few)" }],
      meta_ads_daily: ["Ad platform Meta", "one day, campaign and country", { date: "day", campaign: "invented campaign name", country: "DE, AT or NL", spend_eur: "spend", impressions: "ad views", clicks: "clicks", purchases_reported: "purchases the platform claims" }],
      google_ads_daily: ["Ad platform Google", "one day, campaign and country", { date: "day", campaign: "invented campaign name", country: "DE, AT or NL", spend_eur: "spend", impressions: "ad views", clicks: "clicks", conversions_reported: "purchases the platform claims" }],
      payments_hourly: ["Payment provider", "one hour and country", { date: "day", hour: "hour of the day, 0 to 23", country: "DE, AT or NL", attempts: "payment attempts", failed: "failed attempts" }],
      stock_daily: ["Stock", "one product on one day", { date: "day", product_id: "the product", on_hand: "pieces in the warehouse in Skopje" }],
      courier_services: ["Courier portal", "one service for one country and weight band, valid from a date", { service_id: "CS-01 and on", country: "DE, AT or NL", weight_band: "up_to_2kg or over_2kg (split at {{rules.weight_split_g}} g)", service_name: "invented service name", days_min: "promised days, fastest", days_max: "promised days, slowest", cost_eur: "cost per parcel for the shop", valid_from: "first day the service applies", valid_to: "last day it applied; empty (NULL in sivec.db) while it still applies" }],
      shipments: ["Courier portal (parcels)", "one shipped order", { order_id: "the order", service_id: "the service used", shipped_on: "day the parcel left", delivered_on: "day it arrived; empty (NULL in sivec.db) while it is in transit" }],
      tickets: ["Support desk", "one customer ticket", { ticket_id: "T-0001 and on", created_at: "date and time", country: "DE, AT or NL", category: "invented category, for example delivery_time_question", subject: "subject line", body: "text in the customer's language", body_en: "the same text in English", customer_email: "reserved .example address, never a real one" }],
      change_log: ["Change log (what the team wrote down)", "one change somebody wrote down", { change_id: "CH-01 and on", changed_at: "date and time", source: "deploy, price_list, meta_ads, google_ads or payment; a row you add yourself may name another source, such as courier", scope: "DE, AT, NL or all", text: "what changed" }],
    },
  },
  de: {
    intro: [
      "# Datenwörterbuch",
      "",
      "Erfundene Übungsdaten von Sivec Outdoor d.o.o., einem ausgedachten Onlineshop für Trail- und Wanderausrüstung in Skopje, der nach Deutschland (DE), Österreich (AT) und in die Niederlande (NL) verkauft. Keine Zeile steht für eine echte Person, Bestellung oder Firma. Daten stehen als JJJJ-MM-TT, Uhrzeiten sind Ortszeit, Geld ist in EUR.",
      "",
      "{{kit.table_count}} Tabellen, je eine CSV-Datei in `data/`. Jeder Block nennt die Plattform, für die die Tabelle steht, was eine Zeile ist und die Spalten.",
      "",
      "Eine leere Zelle bleibt in der CSV leer; `tools/build_db.py` lädt sie in `sivec.db` als NULL. Dazu legt es zwei Sichten an: `v_order_weight` (das Gewicht einer Bestellung: die Summe über ihre Zeilen von qty mal weight_g des Produkts, mit ihrer Klasse) und `v_orders_band_daily` (Bestellungen je Tag, Land und Klasse).",
      "",
      "Neben den Tabellen enthält `notes/` {{notes.meetings}} erfundene Besprechungstranskripte als reinen Text: eine Zeile je Wortbeitrag mit Uhrzeit und Rolle, nie mit Namen. Sie sind keine Tabellen. Lies sie als Hinweis darauf, was entschieden wurde, nie als Beweis dafür, was passiert ist.",
    ],
    withheldIntro: [
      "# Datenwörterbuch",
      "",
      "Erfundene Übungsdaten von Sivec Outdoor d.o.o., einem ausgedachten Onlineshop für Trail- und Wanderausrüstung in Skopje, der nach Deutschland (DE), Österreich (AT) und in die Niederlande (NL) verkauft. Keine Zeile steht für eine echte Person, Bestellung oder Firma. Daten stehen als JJJJ-MM-TT, Uhrzeiten sind Ortszeit, Geld ist in EUR.",
      "",
      "Zehn Tabellen, je eine CSV-Datei. Jeder Block nennt die Plattform, für die die Tabelle steht, was eine Zeile ist und die Spalten.",
    ],
    counting: [
      "## Zählregeln",
      "",
      "- Lade die CSV-Dateien mit Python in eine SQLite-Datenbank (sqlite3; fehlt es, das csv-Modul). Bist du mit `sivec.db` verbunden, nimm ihre Tabellen und Sichten und lade nichts.",
      "- Das Übliche eines Tages: das Mittel desselben Wochentags in den {{rules.baseline_weeks}} Wochen davor.",
      "- Erster Tag des Einbruchs: der erste Tag unter {{rules.low_day_pct}} % seines Üblichen.",
      "- In Schritt 1 bis 5, vorher und nachher: die Tage vom ersten Tag des Einbruchs bis {{data.last_day}} gegen dieselben Wochentage der {{rules.baseline_weeks}} Wochen vor dem ersten Tag des Einbruchs. Sind die Niederlande der Vergleich, nimm dieselben Tage wie für Deutschland.",
      "- Gewicht einer Bestellung: die Summe über ihre Zeilen von qty mal weight_g des Produkts (`v_order_weight` in `sivec.db`). Gewichtsklassen: up_to_2kg und over_2kg, getrennt bei {{rules.weight_split_g}} g, wie in courier_services.",
      "- courier_services: Ein leeres valid_to (NULL in `sivec.db`) heißt, der Tarif gilt noch.",
      "- Kurier-Tarif einer Bestellung: die Zeile in courier_services für ihr Land und ihre Gewichtsklasse, deren valid_from bis valid_to ihren Tag enthält.",
      "- Pareto: der Anteil jedes Segments an den Bestellungen, die alle Segmente mit Verlust zusammen verloren haben.",
      "- Produktgruppe: Eine Bestellung zählt einmal in jeder Gruppe, in der sie eine Zeile hat. Eine Gruppe fällt stark, wenn sie um mehr als {{rules.down_pct|abs}} % fällt, und wenig, wenn sie um höchstens {{rules.level_pct|abs}} % fällt.",
      "- Urteile: widerlegt, wenn der Verdacht keine der verlorenen Bestellungen erklärt. Klein, wenn es ihn wirklich gab und er Bestellungen gekostet hat, er aber höchstens {{rules.small_share_pct}} % davon erklärt, auch wenn seine Gegenzahl auftaucht; nenn den größten Anteil, den er erklären kann.",
      "- Ersparnis je Tag: der Unterschied der Kosten je Paket mal die Pakete je Tag nach dem Wechsel. Verlorener Umsatz je Tag: die verlorenen Bestellungen je Tag mal der mittlere Wert einer solchen Bestellung in den {{rules.baseline_weeks}} Wochen vor dem ersten Tag des Einbruchs.",
    ],
    withheldCounting: [
      "## Zählregeln",
      "",
      "- Lade die CSV-Dateien mit Python in eine SQLite-Datenbank (sqlite3; fehlt es, das csv-Modul).",
      "- Das Übliche eines Tages: das Mittel desselben Wochentags in den {{rules.baseline_weeks}} Wochen davor.",
      "- Erster Tag des Einbruchs: der erste Tag unter {{rules.low_day_pct}} % seines Üblichen.",
      "- Vorher und nachher: die Tage vom ersten Tag des Einbruchs bis {{data.last_day}} gegen dieselben Wochentage der {{rules.baseline_weeks}} Wochen vor dem ersten Tag des Einbruchs. Sind die Niederlande der Vergleich, nimm dieselben Tage wie für Deutschland.",
      "- Gewicht einer Bestellung: die Summe über ihre Zeilen von qty mal weight_g des Produkts. Gewichtsklassen: up_to_2kg und over_2kg, getrennt bei {{rules.weight_split_g}} g.",
      "- Pareto: der Anteil jedes Segments an den Bestellungen, die alle Segmente mit Verlust zusammen verloren haben.",
      "- Produktgruppe: Eine Bestellung zählt einmal in jeder Gruppe, in der sie eine Zeile hat. Eine Gruppe fällt stark, wenn sie um mehr als {{rules.down_pct|abs}} % fällt, und wenig, wenn sie um höchstens {{rules.level_pct|abs}} % fällt.",
      "- Urteile: widerlegt, wenn der Verdacht keine der verlorenen Bestellungen erklärt. Klein, wenn es ihn wirklich gab und er Bestellungen gekostet hat, er aber höchstens {{rules.small_share_pct}} % davon erklärt, auch wenn seine Gegenzahl auftaucht; nenn den größten Anteil, den er erklären kann.",
    ],
    labels: { platform: "Plattform", row: "Eine Zeile", column: "Spalte", meaning: "Bedeutung", invented: "erfunden" },
    tables: {
      products: ["Shop (Produktliste)", "ein Produkt; {{rows.products}} Produkte in sechs Gruppen", { product_id: "P01 bis P24", name: "erfundener Produktname", group: "boots, tents, packs, jackets, poles oder socks", weight_g: "Versandgewicht mit Karton, in Gramm", price_eur: "Listenpreis" }],
      orders: ["Shop (Bestellungen)", "eine Bestellung", { order_id: "O-100001 und weiter", created_at: "Datum und Uhrzeit der Bestellung", country: "DE, AT oder NL", device: "mobile, desktop oder tablet", source: "Verkehrsquelle: meta, google, organic, direct oder email", total_eur: "Bestellwert", customer_ref: "erfundene Kundennummer wie C-00001; nirgends ein Name" }],
      order_lines: ["Shop (Bestellzeilen)", "ein Produkt in einer Bestellung", { order_id: "die Bestellung", product_id: "das Produkt", qty: "Stück", unit_price_eur: "Preis je Stück" }],
      web_funnel_daily: ["Webanalyse", "ein Tag, Land, Gerät und Quelle; ohne Gewicht und ohne Produkt", { date: "Tag", country: "DE, AT oder NL", device: "mobile, desktop oder tablet", source: "Verkehrsquelle", sessions: "Besuche", carts: "Besuche mit etwas im Warenkorb", shipping_step: "Warenkörbe, die den Versand-Schritt erreichten", payment_step: "Warenkörbe, die den Versand-Schritt passierten und zur Zahlung kamen", purchases_tracked: "Käufe, die das Analysewerkzeug sah (es verliert ein paar)" }],
      meta_ads_daily: ["Werbeplattform Meta", "ein Tag, eine Kampagne und ein Land", { date: "Tag", campaign: "erfundener Kampagnenname", country: "DE, AT oder NL", spend_eur: "Ausgaben", impressions: "Anzeigenaufrufe", clicks: "Klicks", purchases_reported: "Käufe, die die Plattform für sich beansprucht" }],
      google_ads_daily: ["Werbeplattform Google", "ein Tag, eine Kampagne und ein Land", { date: "Tag", campaign: "erfundener Kampagnenname", country: "DE, AT oder NL", spend_eur: "Ausgaben", impressions: "Anzeigenaufrufe", clicks: "Klicks", conversions_reported: "Käufe, die die Plattform für sich beansprucht" }],
      payments_hourly: ["Zahlungsanbieter", "eine Stunde und ein Land", { date: "Tag", hour: "Stunde des Tages, 0 bis 23", country: "DE, AT oder NL", attempts: "Zahlungsversuche", failed: "gescheiterte Versuche" }],
      stock_daily: ["Lager", "ein Produkt an einem Tag", { date: "Tag", product_id: "das Produkt", on_hand: "Stück im Lager in Skopje" }],
      courier_services: ["Kurierportal", "ein Kurier-Tarif für ein Land und eine Gewichtsklasse, gültig ab einem Datum", { service_id: "CS-01 und weiter", country: "DE, AT oder NL", weight_band: "up_to_2kg oder over_2kg (Grenze bei {{rules.weight_split_g}} g)", service_name: "erfundener Name des Tarifs", days_min: "versprochene Tage, schnellster Fall", days_max: "versprochene Tage, langsamster Fall", cost_eur: "Kosten je Paket für den Shop", valid_from: "erster Tag, an dem der Tarif gilt", valid_to: "letzter Tag, an dem er galt; leer (in sivec.db NULL), solange er gilt" }],
      shipments: ["Kurierportal (Pakete)", "eine versandte Bestellung", { order_id: "die Bestellung", service_id: "der genutzte Tarif", shipped_on: "Tag, an dem das Paket losging", delivered_on: "Tag der Ankunft; leer (in sivec.db NULL), solange es unterwegs ist" }],
      tickets: ["Kundenservice", "ein Kundenticket", { ticket_id: "T-0001 und weiter", created_at: "Datum und Uhrzeit", country: "DE, AT oder NL", category: "erfundene Kategorie, zum Beispiel delivery_time_question", subject: "Betreffzeile", body: "Text in der Sprache der Kundschaft", body_en: "derselbe Text auf Englisch", customer_email: "reservierte .example-Adresse, nie eine echte" }],
      change_log: ["Änderungsliste (was das Team aufgeschrieben hat)", "eine Änderung, die jemand aufgeschrieben hat", { change_id: "CH-01 und weiter", changed_at: "Datum und Uhrzeit", source: "deploy, price_list, meta_ads, google_ads oder payment; eine Zeile, die du selbst ergänzt, darf eine andere Quelle nennen, etwa courier", scope: "DE, AT, NL oder all", text: "was sich änderte" }],
    },
  },
};

function block(language, table) {
  const labels = SPEC[language].labels;
  const [platform, row, columns] = SPEC[language].tables[table];
  const header = HEADERS[table];
  const names = Object.keys(columns);
  if (JSON.stringify(names) !== JSON.stringify(header)) throw new Error(`${table}: dictionary columns differ from the CSV header`);
  return [
    `## ${table}`,
    "",
    `${labels.platform}: ${platform} (${labels.invented}). ${labels.row}: ${row}.`,
    "",
    `| ${labels.column} | ${labels.meaning} |`,
    "| --- | --- |",
    ...header.map((name) => `| ${name} | ${columns[name]} |`),
    "",
  ];
}

export function renderDictionaries() {
  const out = {};
  for (const language of ["en", "de"]) {
    const tables = Object.keys(SPEC[language].tables);
    if (JSON.stringify(tables) !== JSON.stringify(Object.keys(HEADERS))) throw new Error("dictionary tables differ from the CSV tables");
    const full = [...SPEC[language].intro, "", ...SPEC[language].counting, "", ...tables.flatMap((table) => block(language, table))];
    const withheld = [...SPEC[language].withheldIntro, "", ...SPEC[language].withheldCounting, "", ...tables.filter((table) => !WITHHELD.includes(table)).flatMap((table) => block(language, table))];
    out[language] = { dictionary: `${full.join("\n").trimEnd()}\n`, withheld: `${withheld.join("\n").trimEnd()}\n` };
  }
  return out;
}

export function dictionaryTargets() {
  const rendered = renderDictionaries();
  return new Map([
    [path.join(SRC, "kit/data/data-dictionary.md"), rendered.en.dictionary],
    [path.join(SRC, "kit/prompts/withheld-data-dictionary.md"), rendered.en.withheld],
    [path.join(SRC, "kit-de/data/data-dictionary.md"), rendered.de.dictionary],
    [path.join(SRC, "kit-de/prompts/withheld-data-dictionary.md"), rendered.de.withheld],
  ]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const targets = dictionaryTargets();
  if (process.argv.includes("--check")) {
    const differing = [...targets].filter(([file, text]) => !existsSync(file) || readFileSync(file, "utf8") !== text).map(([file]) => path.relative(SRC, file));
    console.log(`${targets.size - differing.length} of ${targets.size} dictionary files are up to date.`);
    for (const file of differing) console.log(`differs: ${file}`);
    process.exit(differing.length === 0 ? 0 : 1);
  }
  for (const [file, text] of targets) writeFileSync(file, text);
  console.log(`wrote ${targets.size} dictionary files`);
}
