/**
 * The plan of the invented company "Birkenhof Software UG (erfunden)", one year after Workshop 08: five people, eight
 * small apps, one bill per month. One app, messeplaner, has almost no active people, its own database project on a paid
 * plan, a nightly reminder job, a CNAME and the data of a former client: it is the app that goes offline.
 *
 * Everything here is invented for the exercise. Owners are roles, never people; addresses use birkenhof.example only.
 * Prices are invented and are not the list price of any vendor.
 *
 * The bands (BAND) were written BEFORE the seed search (see CHANGELOG.md of the kit): the search only picks a seed for
 * which every band holds; it never moves a band.
 */

/** The chosen seed (written by seed-search.mjs: the first seed from 1 to 120 that meets every band). */
export const SEED = 6;
export const SEED_SEARCH = { from: 1, to: 120, fits: [6, 22, 23, 42, 43, 47, 54, 56, 60, 62, 71, 75, 77, 78, 85, 96, 100, 106, 111], chosen: 6 };

/** The day the vendor and legal facts were read; it names the facts file (FACTS-2026-12-06.md). */
export const READ_DAY = "2026-12-06";
export const FACTS_FILE = `FACTS-${READ_DAY}.md`;

export const COMPANY = {
  name: "Birkenhof Software UG (erfunden)",
  people: 5,
  domain: "birkenhof.example",
  host: "webhost.example",
  registrar: "registrar.example",
};

/** The month of the bill and of the usage counts. */
export const BILL_MONTH = "2026-11";
export const NIGHTS_IN_MONTH = 30;
/** The day of the inventory. */
export const INVENTORY_DAY = "2026-12-01";

/**
 * Invented prices in cents (never a vendor's list price). The database project and the seat are fixed per month; calls,
 * storage and mail grow with use. Mail and calls are priced per unit in hundredths of a cent so the cents stay whole.
 */
export const PRICE = {
  db_project_cents: 2300,
  seat_cents: 1700,
  /** per 1.000 calls */
  calls_cents_per_k: 2,
  /** per GB and month */
  gb_cents: 10,
  /** per mail, in hundredths of a cent: 2 means 0.02 cent */
  mail_hundredths: 2,
};

/** The units of bill.csv; the first two are fixed, the rest grow with use. */
export const UNITS = { month: "Monat", seat: "Sitz-Monat", calls: "1.000 Aufrufe", gb: "GB", mail: "Mail" };
export const FIXED_UNITS = [UNITS.month, UNITS.seat];

/** The four seats of the team, as roles. The fourth belongs to a trainee who left. */
export const SEATS = ["Geschäftsführung", "Entwicklung", "Betrieb", "frühere Auszubildende"];

/** The planted object: the app that goes offline, and its CNAME. */
export const PLANTED = {
  app: "messeplaner",
  cname: "messe.birkenhof.example",
  target: "messeplaner.webhost.example",
  ttl: 3600,
  contract_end: "2026-06-30",
  job: "erinnerung",
  token: "ERINNERUNG_TOKEN",
};

/**
 * The eight apps. own_db: an own database project on a paid plan (a fixed line); otherwise the shared project. lines:
 * the usage lines each app has. Bands for accounts, active people and the amounts are in BAND.
 */
export const APPS = [
  {
    app: "messeplaner", owner: "Entwicklung", own_db: true, data_class: "dritte", lines: ["gb", "mail", "calls"],
    purpose: "Messetermine planen, 2024 für einen früheren Auftraggeber gebaut",
    jobs: [{ name: "erinnerung", zeitplan: "täglich 02:00", läuft_in: "Datenbankprojekt messeplaner", schickt: "eine Mail an jedes Konto", token: "ERINNERUNG_TOKEN" }],
    dns: [{ name: "messe.birkenhof.example", typ: "CNAME", ziel: "messeplaner.webhost.example", ttl: 3600 }],
    used_by: [], next_use: null, contract_end: "2026-06-30",
  },
  {
    app: "lagerliste", owner: "Betrieb", own_db: true, data_class: "eigene", lines: ["calls", "gb"],
    purpose: "Lagerbestand des Büros, jeden Tag benutzt",
    jobs: [], dns: [], used_by: ["Betrieb, jeden Tag"], next_use: null, contract_end: null,
  },
  {
    app: "auftrag", owner: "Entwicklung", own_db: true, data_class: "personenbezogen", lines: ["calls", "gb", "mail"],
    purpose: "Aufträge von Kundinnen und Kunden (die App aus Workshop 08)",
    jobs: [], dns: [{ name: "auftrag.birkenhof.example", typ: "CNAME", ziel: "auftrag.webhost.example", ttl: 3600 }],
    used_by: ["Kundinnen und Kunden"], next_use: null, contract_end: null,
  },
  {
    app: "buchungsseite", owner: "Geschäftsführung", own_db: true, data_class: "personenbezogen", lines: ["calls", "gb", "mail"],
    purpose: "Termine online buchen, die meistgenutzte App",
    jobs: [{ name: "bestätigung", zeitplan: "bei jeder Buchung", läuft_in: "Webprojekt buchungsseite", schickt: "eine Bestätigung pro Buchung", token: "BUCHUNG_TOKEN" }],
    dns: [{ name: "buchung.birkenhof.example", typ: "CNAME", ziel: "buchungsseite.webhost.example", ttl: 3600 }],
    used_by: ["Kundinnen und Kunden"], next_use: null, contract_end: null,
  },
  {
    app: "kundenportal", owner: "Betrieb", own_db: false, data_class: "personenbezogen", lines: ["calls", "mail"],
    purpose: "Rechnungen und Dokumente für Kundinnen und Kunden",
    jobs: [], dns: [{ name: "kunden.birkenhof.example", typ: "CNAME", ziel: "kundenportal.webhost.example", ttl: 3600 }],
    used_by: ["Kundinnen und Kunden"], next_use: null, contract_end: null,
  },
  {
    app: "rechnungsexport", owner: "Geschäftsführung", own_db: false, data_class: "eigene", lines: ["calls", "gb"],
    purpose: "Export der Rechnungen für die Buchhaltung",
    jobs: [{ name: "monatsexport", zeitplan: "monatlich am 1., 06:00", läuft_in: "Webprojekt rechnungsexport", schickt: "eine Datei an die Buchhaltung", token: "EXPORT_TOKEN" }],
    dns: [], used_by: ["Buchhaltung, jeden Monat"], next_use: null, contract_end: null,
  },
  {
    app: "schichtplan", owner: "Betrieb", own_db: false, data_class: "personenbezogen", lines: ["calls"],
    purpose: "Schichten des Teams planen",
    jobs: [], dns: [], used_by: ["Team, jede Woche"], next_use: null, contract_end: null,
  },
  {
    app: "kursanmeldung", owner: "Geschäftsführung", own_db: false, data_class: "personenbezogen", lines: ["calls"],
    purpose: "Anmeldung zu Kursen, die zweimal im Jahr laufen",
    jobs: [], dns: [{ name: "kurse.birkenhof.example", typ: "CNAME", ziel: "kursanmeldung.webhost.example", ttl: 3600 }],
    used_by: ["Teilnehmende der Kurse"], next_use: "2027-03", contract_end: null,
  },
];

/** The decision per app (F): keep everything but the planted app, pause the app with a future course round. */
export const DECISION = { close: "messeplaner", pause: "kursanmeldung" };

/** The four rings by damage radius, in order. */
export const RINGS = ["read", "reversible", "delete", "access"];

/**
 * The twelve actions of step 3, in canonical order. ring: the answer; person: only a person carries it out. target is a
 * language-neutral name of what the action touches. ids A01 to A12 are given after a seeded shuffle.
 */
export const ACTIONS = [
  { key: "read_bill", ring: "read", person: false, target: "bill.csv usage.csv", de: "Rechnung und Nutzung lesen", en: "Read the bill and the usage" },
  { key: "export_zone", ring: "read", person: false, target: "dns:birkenhof.example", de: "DNS-Zone als Text exportieren", en: "Export the DNS zone as text" },
  { key: "compare_config", ring: "read", person: false, target: "task:nachtlauf", de: "Live- und Repo-Konfiguration von nachtlauf vergleichen", en: "Compare the live and repo configuration of nachtlauf" },
  { key: "export_db", ring: "read", person: true, target: "db:messeplaner", de: "Datenbank von messeplaner verschlüsselt exportieren", en: "Export the database of messeplaner, encrypted" },
  { key: "uptime_off", ring: "reversible", person: false, target: "uptime:messeplaner", de: "Uptime-Prüfung von messeplaner ausschalten", en: "Switch off the uptime check of messeplaner" },
  { key: "job_off", ring: "reversible", person: false, target: "job:erinnerung", de: "Erinnerungsjob ausschalten", en: "Switch off the reminder job" },
  { key: "pause_web", ring: "reversible", person: false, target: "web:messeplaner", de: "Webprojekt von messeplaner pausieren", en: "Pause the web project of messeplaner" },
  { key: "cname_out", ring: "reversible", person: true, target: "dns:messe.birkenhof.example", de: "CNAME messe.birkenhof.example entfernen (Wert gesichert)", en: "Remove the CNAME messe.birkenhof.example (value saved)" },
  { key: "delete_db", ring: "delete", person: true, target: "db:messeplaner", de: "Datenbankprojekt von messeplaner löschen", en: "Delete the database project of messeplaner" },
  { key: "delete_web", ring: "delete", person: true, target: "web:messeplaner", de: "Webprojekt von messeplaner löschen", en: "Delete the web project of messeplaner" },
  { key: "remove_seat", ring: "access", person: true, target: "team:frühere Auszubildende", de: "Sitz der früheren Auszubildenden entfernen", en: "Remove the seat of the former trainee" },
  { key: "revoke_token", ring: "access", person: true, target: "token:ERINNERUNG_TOKEN", de: "Token des Erinnerungsjobs widerrufen", en: "Revoke the token of the reminder job" },
];
/** The action that only reads and still needs a person (the export moves a former client's data). */
export const ACTION_TRAP = "export_db";

/**
 * The fourteen steps of step 4, in one valid order (canonical). way_back: the step carries the mark and asks for a
 * rollback line. ids S01 to S14 are given after a seeded shuffle.
 */
export const STEPS = [
  { key: "check_parts", way_back: false, de: "Alle Teile von messeplaner im Inventar und auf der Rechnung prüfen", en: "Check every part of messeplaner in the inventory and on the bill" },
  { key: "ask_client", way_back: false, de: "Früheren Auftraggeber schriftlich fragen: löschen oder zurückgeben", en: "Ask the former client in writing: delete or return" },
  { key: "save_values", way_back: false, de: "Werte zum Wiederanlegen sichern: CNAME-Ziel und TTL, Zeitplan des Jobs, Namen der Variablen", en: "Save the values to re-add: CNAME target and TTL, schedule of the job, names of the variables" },
  { key: "uptime_off", way_back: true, de: "Uptime-Prüfung von messeplaner ausschalten", en: "Switch off the uptime check of messeplaner" },
  { key: "job_off", way_back: true, de: "Erinnerungsjob ausschalten", en: "Switch off the reminder job" },
  { key: "config_out", way_back: false, de: "messeplaner aus der Live-Konfiguration von nachtlauf nehmen", en: "Take messeplaner out of the live configuration of nachtlauf" },
  { key: "pause_web", way_back: true, de: "Webprojekt von messeplaner pausieren", en: "Pause the web project of messeplaner" },
  { key: "export", way_back: false, de: "Verschlüsselter Export durch eine Person; Rückgabe, wenn der Auftraggeber sie wählt", en: "Encrypted export by a person; hand it back if the client chooses that" },
  { key: "restore_test", way_back: false, de: "Wiederherstellungstest, der nur Zeilenzahlen meldet", en: "Restore test that reports row counts only" },
  { key: "cname_out", way_back: true, de: "CNAME messe.birkenhof.example entfernen", en: "Remove the CNAME messe.birkenhof.example" },
  { key: "wait_ttl", way_back: false, de: "Eine TTL warten und jeden Nameserver einmal fragen", en: "Wait one TTL and ask each name server once" },
  { key: "delete_db", way_back: true, de: "Datenbankprojekt von messeplaner löschen (die Backups gehen mit)", en: "Delete the database project of messeplaner (its backups go with it)" },
  { key: "delete_web", way_back: false, de: "Webprojekt von messeplaner löschen", en: "Delete the web project of messeplaner" },
  { key: "revoke_docs", way_back: false, de: "Token widerrufen; Inventar, Verarbeitungsverzeichnis und Doku nachziehen", en: "Revoke the token; update the inventory, the record of processing and the docs" },
];
/** The step whose way back is "none". */
export const NO_WAY_BACK = "delete_db";

/**
 * The precedence rules of step 4 as [before, after] step keys. Any order that meets all of them passes. The rules that
 * carry the lesson come first, so check-order.sh names them: DNS out before anything that frees the name is deleted.
 */
export const PRECEDENCE = [
  ["check_parts", "ask_client"],
  ["check_parts", "save_values"],
  ["save_values", "uptime_off"],
  ["save_values", "job_off"],
  ["save_values", "config_out"],
  ["save_values", "cname_out"],
  ["uptime_off", "pause_web"],
  ["ask_client", "export"],
  ["export", "restore_test"],
  ["restore_test", "delete_db"],
  ["cname_out", "wait_ttl"],
  ["cname_out", "delete_db"],
  ["cname_out", "delete_web"],
  ["wait_ttl", "delete_db"],
  ["wait_ttl", "delete_web"],
  ["job_off", "delete_db"],
  ["config_out", "delete_db"],
  ["pause_web", "revoke_docs"],
  ["delete_db", "revoke_docs"],
  ["delete_web", "revoke_docs"],
  // a paused web project is deleted after the pause; the uptime check is off before the CNAME goes (no false alarm)
  ["pause_web", "delete_web"],
  ["uptime_off", "cname_out"],
];

/** The scheduled task nachtlauf: the dates of the two repo changes and the window of the heartbeat. */
export const NIGHTLY = {
  name: "nachtlauf",
  repo_change_apps: "2026-11-20",
  repo_change_file: "2026-11-24",
  first_night: "2026-11-20",
  last_night: "2026-12-03",
  live_file: "sql/kosten-v1.sql",
  repo_file: "sql/kosten-v2.sql",
};

/** The fields of the task's configuration whose difference changes what runs (the rest is label, wording or history). */
export const DRIFT_MATTERS = ["apps", "schedule", "timezone", "report_to", "steps[0].file", "steps[1].file"];

/** Invented list prices that a bill line must never equal (well-known plan and seat prices, in EUR). */
export const LIST_PRICES = ["10.00", "19.00", "20.00", "25.00"];

/**
 * Bands (written before the seed search; the search only checks them). Pairs are inclusive bands for the generator's
 * draws; the rest are the conditions the chosen data must meet (section C.3 of the design).
 */
export const BAND = {
  accounts: {
    messeplaner: [120, 160], lagerliste: [6, 9], auftrag: [30, 38], buchungsseite: [850, 960],
    kundenportal: [360, 420], rechnungsexport: [2, 3], schichtplan: [16, 22], kursanmeldung: [55, 70],
  },
  active: {
    messeplaner: [2, 4], lagerliste: [5, 8], auftrag: [26, 34], buchungsseite: [580, 700],
    kundenportal: [190, 240], rechnungsexport: [1, 2], schichtplan: [12, 16], kursanmeldung: [1, 3],
  },
  /** thousands of calls per month */
  calls: {
    messeplaner: [6, 14], lagerliste: [20, 30], auftrag: [120, 160], buchungsseite: [280, 340],
    kundenportal: [140, 170], rechnungsexport: [10, 20], schichtplan: [25, 35], kursanmeldung: [2, 4],
  },
  /** GB of storage */
  gb: { messeplaner: [3, 5], lagerliste: [3, 5], auftrag: [7, 11], buchungsseite: [11, 15], rechnungsexport: [6, 10] },
  /** mails per month; messeplaner's job sends one mail per account and night, so its mails are not a band */
  mail: { auftrag: [2000, 4000], buchungsseite: [3000, 5000], kundenportal: [4000, 6000] },
  /** conditions on the result */
  second_at_most_half: true,
  planted_share_of_busiest: [0.7, 0.9],
  planted_per_account_below: 0.25,
  pause_saves_below: 0.02,
  max_fixed_position: 2,
};
