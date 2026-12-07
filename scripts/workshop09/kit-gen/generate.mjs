#!/usr/bin/env node
/**
 * Seeded generator of the data files of Workshop 09 (the invented company Birkenhof Software UG, one year after
 * Workshop 08): the bill of November 2026, the usage counts, the inventory, the twelve actions, the fourteen shuffled
 * steps, the live and the repo configuration of the scheduled task nachtlauf, its heartbeat and one valid order.
 * Writes scripts/workshop09/kit-src/common/; both editions ship these bytes. mulberry32 gives the same sequence on
 * every machine.
 *
 *   node scripts/workshop09/kit-gen/generate.mjs            writes the files
 *   node scripts/workshop09/kit-gen/generate.mjs --check    writes nothing, exits 1 when a file on disk differs
 *
 * What the seed decides: the accounts and active people per app, the calls, storage and mail of every usage line, and
 * the order in which the actions (A01 to A12) and the steps (S01 to S14) are numbered. Everything else is the plan.
 * Amounts are whole cents throughout; text shows them with two decimals.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatCsv } from "./csv.mjs";
import * as plan from "./plan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const COMMON_DIR = path.resolve(HERE, "../kit-src/common");

/** The generated files, relative to the kit folder, in the order the kit lists them. */
export const DATA_FILES = [
  "workspace/bill.csv",
  "workspace/usage.csv",
  "workspace/inventory.json",
  "workspace/actions.csv",
  "workspace/steps-shuffled.txt",
  "workspace/live-config.json",
  "workspace/repo-config.json",
  "workspace/heartbeat.csv",
];
export const ORDER_FILE = "answers/order.txt";
export const GENERATED_FILES = [...DATA_FILES, ORDER_FILE];

/** mulberry32: small seeded generator, the same sequence on every machine. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Whole cents to the text of the bill: 2450 -> "24.50". */
export const euros = (cents) => `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
/** cents divided by a count, rounded half up to whole cents. */
export const perCents = (cents, count) => Math.floor((cents * 2 + count) / (count * 2));
const pad = (n) => String(n).padStart(2, "0");

export const BILL_HEADER = ["zeile", "app", "posten", "einheit", "menge", "betrag_eur"];
export const USAGE_HEADER = ["app", "konten", "aktive_personen_nov"];
export const ACTIONS_HEADER = ["id", "aktion", "action", "ziel"];
export const HEARTBEAT_HEADER = ["nacht", "ok", "bericht_gesendet"];
const POSTEN = { calls: "Aufrufe", gb: "Speicher", mail: "Mails" };
const UNIT = { calls: plan.UNITS.calls, gb: plan.UNITS.gb, mail: plan.UNITS.mail };

/** Fisher-Yates over the indices 0..n-1 with the seeded generator. */
function shuffle(n, rng) {
  const order = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/** Days from a start day to an end day, both included, as ISO dates (plain arithmetic in UTC). */
export function daysBetween(first, last) {
  const out = [];
  for (let t = Date.parse(`${first}T00:00:00Z`); t <= Date.parse(`${last}T00:00:00Z`); t += 86400000) out.push(new Date(t).toISOString().slice(0, 10));
  return out;
}

/** Everything the seed decides, as plain values (the "truth" of the generator, which expected.json is written from). */
export function simulate(seed = plan.SEED) {
  const rng = mulberry32(seed);
  const int = (low, high) => low + Math.floor(rng() * (high - low + 1));
  const B = plan.BAND;

  // usage and the variable lines, drawn app by app in the order of the plan
  const apps = plan.APPS.map((a) => {
    const accounts = int(...B.accounts[a.app]);
    const active = Math.min(accounts, int(...B.active[a.app]));
    const lines = [];
    if (a.own_db) lines.push({ posten: "Datenbankprojekt", einheit: plan.UNITS.month, menge: "1", cents: plan.PRICE.db_project_cents, fixed: true });
    for (const kind of a.lines) {
      let menge;
      let cents;
      if (kind === "calls") {
        menge = int(...B.calls[a.app]);
        cents = menge * plan.PRICE.calls_cents_per_k;
      } else if (kind === "gb") {
        menge = int(...B.gb[a.app]);
        cents = menge * plan.PRICE.gb_cents;
      } else {
        // the reminder job of the planted app sends one mail per account and night
        menge = a.app === plan.PLANTED.app ? accounts * plan.NIGHTS_IN_MONTH : int(...B.mail[a.app]);
        cents = Math.floor((menge * plan.PRICE.mail_hundredths + 50) / 100);
      }
      lines.push({ posten: POSTEN[kind], einheit: UNIT[kind], menge: String(menge), cents, fixed: false, kind });
    }
    const total = lines.reduce((sum, line) => sum + line.cents, 0);
    return { app: a.app, accounts, active, lines, total, perActive: perCents(total, active), perAccount: perCents(total, accounts) };
  });

  // the seeded numbering of the actions and the steps
  const actionOrder = shuffle(plan.ACTIONS.length, rng);
  const stepOrder = shuffle(plan.STEPS.length, rng);
  const actionId = Object.fromEntries(actionOrder.map((canonical, index) => [plan.ACTIONS[canonical].key, `A${pad(index + 1)}`]));
  const stepId = Object.fromEntries(stepOrder.map((canonical, index) => [plan.STEPS[canonical].key, `S${pad(index + 1)}`]));

  // the bill: seats, the shared project, then every app's own lines; apps in alphabetical order
  const bill = [];
  for (const role of plan.SEATS) bill.push({ app: "team", posten: `Sitz ${role}`, einheit: plan.UNITS.seat, menge: "1", cents: plan.PRICE.seat_cents, fixed: true });
  bill.push({ app: "gemeinsam", posten: "Datenbankprojekt", einheit: plan.UNITS.month, menge: "1", cents: plan.PRICE.db_project_cents, fixed: true });
  for (const a of [...apps].sort((x, y) => (x.app < y.app ? -1 : 1))) for (const line of a.lines) bill.push({ app: a.app, ...line });
  bill.forEach((line, index) => { line.zeile = index + 1; });

  const byApp = Object.fromEntries(apps.map((a) => [a.app, a]));
  const ranked = [...apps].sort((x, y) => y.perActive - x.perActive);
  const busiest = [...apps].sort((x, y) => y.active - x.active)[0];
  const planted = byApp[plan.PLANTED.app];
  const callsLine = planted.lines.find((line) => line.kind === "calls");
  const fixedCents = bill.filter((line) => line.fixed).reduce((sum, line) => sum + line.cents, 0);
  const variableCents = bill.filter((line) => !line.fixed).reduce((sum, line) => sum + line.cents, 0);

  return {
    seed,
    apps,
    byApp,
    bill,
    ranked: ranked.map((a) => a.app),
    busiest: busiest.app,
    fixedCents,
    variableCents,
    seatsCents: plan.SEATS.length * plan.PRICE.seat_cents,
    afterPauseCents: planted.total - callsLine.cents,
    afterPauseLines: planted.lines.filter((line) => line.kind !== "calls").map((line) => line.posten),
    actionOrder,
    stepOrder,
    actionId,
    stepId,
  };
}

/** One app of inventory.json; keys in the company's language, fields left out when they do not apply. */
function inventoryApp(a) {
  const out = {
    app: a.app,
    zweck: a.purpose,
    verantwortlich: a.owner,
    webprojekt: `${a.app} (bei webhost.example)`,
    datenbank: a.own_db ? `eigenes Projekt ${a.app}, bezahlter Plan` : "gemeinsames Projekt",
    datenklasse: a.data_class,
  };
  if (a.contract_end) out.auftragsverarbeitung_endete = a.contract_end;
  out.jobs = a.jobs;
  out.dns = a.dns;
  out.überwachung = "Uptime-Prüfung alle 5 Minuten, Alarm an betrieb@birkenhof.example";
  out.gebraucht_von = a.used_by;
  if (a.next_use) out.nächste_nutzung = a.next_use;
  return out;
}

/** inventory.json: the estate on the day of the inventory, apps in alphabetical order. */
function inventoryJson() {
  const inventory = {
    firma: plan.COMPANY.name,
    stand: plan.INVENTORY_DAY,
    datenklassen: {
      keine: "keine Daten",
      eigene: "Daten der Firma selbst",
      personenbezogen: "Daten von Personen, für die Birkenhof verantwortlich ist",
      dritte: "Daten, die ein Auftraggeber geliefert hat (Auftragsverarbeitung)",
    },
    team: { sitze: plan.SEATS },
    dns_zone: { zone: plan.COMPANY.domain, registrar: plan.COMPANY.registrar, änderungen: "Der Registrar verlangt bei jeder Änderung einen Einmalcode." },
    geplante_aufgaben: [{ name: plan.NIGHTLY.name, zweck: "Kostenbericht am Morgen für die Geschäftsführung", konfiguration: "live-config.json (läuft beim Planungsdienst), repo-config.json (Vorlage im Repo)" }],
    apps: [...plan.APPS].sort((x, y) => (x.app < y.app ? -1 : 1)).map(inventoryApp),
  };
  return `${JSON.stringify(inventory, null, 2)}\n`;
}

const appNames = () => plan.APPS.map((a) => a.app).sort();

/** repo-config.json: the version in the repository (two spaces, its own key order). */
function repoConfig() {
  const config = {
    name: plan.NIGHTLY.name,
    label: "Kostenbericht",
    description: "Baut jeden Morgen den Kostenbericht für die Geschäftsführung.",
    schedule: "0 5 * * *",
    timezone: "Europe/Berlin",
    apps: appNames().filter((app) => app !== plan.PLANTED.app),
    steps: [
      { id: "kosten", file: plan.NIGHTLY.repo_file },
      { id: "bericht", file: "bericht/morgen.md" },
    ],
    report_to: "gf@birkenhof.example",
    created_at: "2026-02-27T16:40:00Z",
    updated_by: "entwicklung@birkenhof.example",
    notes: `${plan.NIGHTLY.repo_change_apps}: messeplaner entfernt. ${plan.NIGHTLY.repo_change_file}: ${plan.NIGHTLY.live_file} gelöscht, ersetzt durch ${plan.NIGHTLY.repo_file}.`,
  };
  return `${JSON.stringify(config, null, 2)}\n`;
}

/** live-config.json: what the scheduling service runs (four spaces, another key order, the older version). */
function liveConfig() {
  const config = {
    name: plan.NIGHTLY.name,
    schedule: "0 5 * * *",
    timezone: "Europe/Berlin",
    report_to: "gf@birkenhof.example",
    apps: appNames(),
    steps: [
      { id: "kosten", file: plan.NIGHTLY.live_file },
      { id: "bericht", file: "bericht/morgen.md" },
    ],
    label: "kostenbericht",
    description: "Baut jeden Morgen den Kostenbericht der Geschäftsführung.",
    created_at: "2026-03-02T08:00:00Z",
    updated_by: "betrieb@birkenhof.example",
    notes: "",
  };
  return `${JSON.stringify(config, null, 4)}\n`;
}

/** heartbeat.csv: one row per night; red from the night after the repo deleted the file the live version still names. */
function heartbeatCsv() {
  const rows = daysBetween(plan.NIGHTLY.first_night, plan.NIGHTLY.last_night).map((night) => [night, night > plan.NIGHTLY.repo_change_file ? "false" : "true", "true"]);
  return formatCsv(HEARTBEAT_HEADER, rows);
}

/** steps-shuffled.txt: one step per line, both languages, and whether step 4 asks to write its way back (or "none"). */
function stepsText(sim) {
  const lines = ["id | schritt | step | rückweg_schreiben"];
  for (const canonical of sim.stepOrder) {
    const s = plan.STEPS[canonical];
    lines.push(`${sim.stepId[s.key]} | ${s.de} | ${s.en} | ${s.way_back ? "ja" : "nein"}`);
  }
  return `${lines.join("\n")}\n`;
}

/** {relative path inside the kit folder: text} of the generated files. */
export function renderAll(seed = plan.SEED) {
  const sim = simulate(seed);
  const usageRows = [...sim.apps].sort((x, y) => (x.app < y.app ? -1 : 1)).map((a) => [a.app, a.accounts, a.active]);
  const actionRows = sim.actionOrder.map((canonical) => {
    const a = plan.ACTIONS[canonical];
    return [sim.actionId[a.key], a.de, a.en, a.target];
  });
  return new Map([
    ["workspace/bill.csv", formatCsv(BILL_HEADER, sim.bill.map((line) => [line.zeile, line.app, line.posten, line.einheit, line.menge, euros(line.cents)]))],
    ["workspace/usage.csv", formatCsv(USAGE_HEADER, usageRows)],
    ["workspace/inventory.json", inventoryJson()],
    ["workspace/actions.csv", formatCsv(ACTIONS_HEADER, actionRows)],
    ["workspace/steps-shuffled.txt", stepsText(sim)],
    ["workspace/live-config.json", liveConfig()],
    ["workspace/repo-config.json", repoConfig()],
    ["workspace/heartbeat.csv", heartbeatCsv()],
    [ORDER_FILE, `${plan.STEPS.map((s) => sim.stepId[s.key]).join("\n")}\n`],
  ]);
}

/** Compares the generator's output with the files on disk: {count, differing: [relative path]}. */
export function checkAll(seed = plan.SEED) {
  const files = renderAll(seed);
  const differing = [];
  for (const [rel, text] of files) {
    const target = path.join(COMMON_DIR, rel);
    if (!existsSync(target) || readFileSync(target, "utf8") !== text) differing.push(rel);
  }
  return { count: files.size, differing };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--check")) {
    const { count, differing } = checkAll();
    console.log(`${count - differing.length} of ${count} generated files equal the seeded output.`);
    for (const rel of differing) console.log(`differs: ${rel}`);
    process.exit(differing.length === 0 ? 0 : 1);
  }
  for (const [rel, text] of renderAll()) {
    const target = path.join(COMMON_DIR, rel);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, text);
  }
  console.log(`wrote ${GENERATED_FILES.length} generated files (seed ${plan.SEED})`);
}
