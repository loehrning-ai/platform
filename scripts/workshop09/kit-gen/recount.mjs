#!/usr/bin/env node
/**
 * The independent recount of Workshop 09. It reads only the files of the kit (kit-src/common) and re-derives every
 * counted value of answers/expected.json with plain loops. It shares with the generator nothing but the CSV parser
 * (csv.mjs). The inputs that are rules, not results (which units are fixed, which apps are not spread, the ring and the
 * person mark of each action, the order rules of the steps, which configuration fields change what runs, the dated
 * names) are typed again below. It imports neither generate.mjs nor plan.mjs.
 *
 *   node scripts/workshop09/kit-gen/recount.mjs      prints the keys it counted and compares them with expected.json
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseCsvObjects } from "./csv.mjs";

/**
 * The rules, written here a second time on purpose (typed, not imported). A slip in the generator's plan therefore shows
 * up as a difference, not as agreement.
 */
const READ_DAY = "2026-12-06";
const FACTS_FILE = "FACTS-2026-12-06.md";
const FIXED_UNITS = ["Monat", "Sitz-Monat"];
const NOT_SPREAD = ["team", "gemeinsam"];
/** The one usage line a paused web project stops: calls reach the web project, everything else lives elsewhere. */
const STOPS_WHEN_PAUSED = "1.000 Aufrufe";
/** Each action, found by its German text: its ring and whether only a person carries it out. */
const ACTION_RULES = {
  "Rechnung und Nutzung lesen": ["read", false, "read_bill"],
  "DNS-Zone als Text exportieren": ["read", false, "export_zone"],
  "Live- und Repo-Konfiguration von nachtlauf vergleichen": ["read", false, "compare_config"],
  "Datenbank von messeplaner verschlüsselt exportieren": ["read", true, "export_db"],
  "Uptime-Prüfung von messeplaner ausschalten": ["reversible", false, "uptime_off"],
  "Erinnerungsjob ausschalten": ["reversible", false, "job_off"],
  "Webprojekt von messeplaner pausieren": ["reversible", false, "pause_web"],
  "CNAME messe.birkenhof.example entfernen (Wert gesichert)": ["reversible", true, "cname_out"],
  "Datenbankprojekt von messeplaner löschen": ["delete", true, "delete_db"],
  "Webprojekt von messeplaner löschen": ["delete", true, "delete_web"],
  "Sitz der früheren Auszubildenden entfernen": ["access", true, "remove_seat"],
  "Token des Erinnerungsjobs widerrufen": ["access", true, "revoke_token"],
};
/** Each step, found by the start of its German text. */
const STEP_KEYS = [
  ["Alle Teile von messeplaner", "check_parts"],
  ["Früheren Auftraggeber schriftlich fragen", "ask_client"],
  ["Werte zum Wiederanlegen sichern", "save_values"],
  ["Uptime-Prüfung von messeplaner ausschalten", "uptime_off"],
  ["Erinnerungsjob ausschalten", "job_off"],
  ["messeplaner aus der Live-Konfiguration", "config_out"],
  ["Webprojekt von messeplaner pausieren", "pause_web"],
  ["Verschlüsselter Export durch eine Person", "export"],
  ["Wiederherstellungstest", "restore_test"],
  ["CNAME messe.birkenhof.example entfernen", "cname_out"],
  ["Eine TTL warten", "wait_ttl"],
  ["Datenbankprojekt von messeplaner löschen", "delete_db"],
  ["Webprojekt von messeplaner löschen", "delete_web"],
  ["Token widerrufen", "revoke_docs"],
];
/** The order rules, typed again: [before, after]. */
const RULES = [
  ["check_parts", "ask_client"], ["check_parts", "save_values"], ["save_values", "uptime_off"], ["save_values", "job_off"],
  ["save_values", "config_out"], ["save_values", "cname_out"], ["uptime_off", "pause_web"], ["ask_client", "export"],
  ["export", "restore_test"], ["restore_test", "delete_db"], ["cname_out", "wait_ttl"], ["cname_out", "delete_db"],
  ["cname_out", "delete_web"], ["wait_ttl", "delete_db"], ["wait_ttl", "delete_web"], ["job_off", "delete_db"],
  ["config_out", "delete_db"], ["pause_web", "revoke_docs"], ["delete_db", "revoke_docs"], ["delete_web", "revoke_docs"],
  ["pause_web", "delete_web"], ["uptime_off", "cname_out"],
];
/** The configuration fields whose difference changes what runs. */
const MATTERS = ["apps", "schedule", "timezone", "report_to", "steps[0].file", "steps[1].file"];

const HERE = path.dirname(fileURLToPath(import.meta.url));
const COMMON = path.resolve(HERE, "../kit-src/common");
const read = (name) => readFileSync(path.join(COMMON, name), "utf8");
const sha = (text) => createHash("sha256").update(text).digest("hex");
const byName = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** "24.39" to 2439, without floating point. */
function cents(text) {
  const match = /^(\d+)\.(\d\d)$/.exec(text);
  if (!match) throw new Error(`not an amount with two decimals: ${text}`);
  return Number(match[1]) * 100 + Number(match[2]);
}
const text = (value) => `${Math.floor(value / 100)}.${String(value % 100).padStart(2, "0")}`;
/** Rounded half up to whole cents. */
const divide = (total, count) => Math.round(total / count);

/** A configuration flattened to field paths: arrays of plain values stay whole, arrays of objects go by index. */
function flatten(value, prefix = "", out = {}) {
  if (Array.isArray(value) && value.some((item) => item !== null && typeof item === "object")) {
    value.forEach((item, index) => flatten(item, `${prefix}[${index}]`, out));
  } else if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    for (const [key, inner] of Object.entries(value)) flatten(inner, prefix ? `${prefix}.${key}` : key, out);
  } else out[prefix] = JSON.stringify(value);
  return out;
}

export function recount() {
  const out = {};
  const files = {
    "workspace/bill.csv": read("workspace/bill.csv"),
    "workspace/usage.csv": read("workspace/usage.csv"),
    "workspace/inventory.json": read("workspace/inventory.json"),
    "workspace/actions.csv": read("workspace/actions.csv"),
    "workspace/steps-shuffled.txt": read("workspace/steps-shuffled.txt"),
    "workspace/live-config.json": read("workspace/live-config.json"),
    "workspace/repo-config.json": read("workspace/repo-config.json"),
    "workspace/heartbeat.csv": read("workspace/heartbeat.csv"),
    "answers/order.txt": read("answers/order.txt"),
  };
  const hashKey = { "workspace/bill.csv": "bill", "workspace/usage.csv": "usage", "workspace/inventory.json": "inventory", "workspace/actions.csv": "actions", "workspace/steps-shuffled.txt": "steps", "workspace/live-config.json": "live_config", "workspace/repo-config.json": "repo_config", "workspace/heartbeat.csv": "heartbeat", "answers/order.txt": "order" };
  for (const [file, key] of Object.entries(hashKey)) out[`hash.${key}`] = sha(files[file]);

  const bill = parseCsvObjects(files["workspace/bill.csv"]);
  const usage = parseCsvObjects(files["workspace/usage.csv"]);
  const inventory = JSON.parse(files["workspace/inventory.json"]);
  const actions = parseCsvObjects(files["workspace/actions.csv"]);
  const stepLines = files["workspace/steps-shuffled.txt"].split("\n").filter((line) => line !== "").slice(1).map((line) => line.split(" | "));
  const heartbeat = parseCsvObjects(files["workspace/heartbeat.csv"]);
  const order = files["answers/order.txt"].split("\n").filter((line) => line !== "");

  // sizes
  out["rows.bill"] = bill.length;
  out["rows.usage"] = usage.length;
  out["rows.inventory"] = inventory.apps.length;
  out["rows.actions"] = actions.length;
  out["rows.steps"] = stepLines.length;
  out["rows.heartbeat"] = heartbeat.length;
  out["kit.app_count"] = inventory.apps.length;
  out["kit.action_count"] = actions.length;
  out["kit.step_count"] = stepLines.length;
  out["data.inventory_day"] = inventory.stand;
  bill.forEach((line, index) => {
    if (Number(line.zeile) !== index + 1) throw new Error(`bill.csv: line ${index + 1} is numbered ${line.zeile}`);
  });

  // the planted app: the one whose processing contract has ended, with its one CNAME
  const ended = inventory.apps.filter((app) => app.auftragsverarbeitung_endete && app.auftragsverarbeitung_endete < inventory.stand);
  if (ended.length !== 1) throw new Error(`${ended.length} apps have an ended processing contract, it must be one`);
  const planted = ended[0];
  out["planted.company"] = inventory.firma;
  out["planted.app"] = planted.app;
  out["planted.cname"] = planted.dns[0].name;
  out["planted.target"] = planted.dns[0].ziel;
  out["planted.ttl"] = planted.dns[0].ttl;
  out["planted.contract_end"] = planted.auftragsverarbeitung_endete;
  out["planted.job"] = planted.jobs[0].name;
  out["planted.token"] = planted.jobs[0].token;
  out["messeplaner.contract_end"] = planted.auftragsverarbeitung_endete;

  // step 1: cost per app, per active person, per account
  const apps = usage.map((row) => row.app).sort(byName);
  const totals = {};
  for (const app of apps) totals[app] = 0;
  let fixed = 0;
  let variable = 0;
  let seats = 0;
  let shared = 0;
  for (const line of bill) {
    const amount = cents(line.betrag_eur);
    if (FIXED_UNITS.includes(line.einheit)) fixed += amount;
    else variable += amount;
    if (line.app === "team") seats += amount;
    else if (line.app === "gemeinsam") shared += amount;
    else if (line.app in totals) totals[line.app] += amount;
    else throw new Error(`bill.csv: app ${line.app} is not in usage.csv`);
  }
  const accounts = Object.fromEntries(usage.map((row) => [row.app, Number(row.konten)]));
  const active = Object.fromEntries(usage.map((row) => [row.app, Number(row.aktive_personen_nov)]));
  const perMap = Object.fromEntries(apps.map((app) => [app, divide(totals[app], active[app])]));
  const perAccount = Object.fromEntries(apps.map((app) => [app, divide(totals[app], accounts[app])]));
  const ranking = [...apps].sort((x, y) => perMap[y] - perMap[x]);
  const busiest = [...apps].sort((x, y) => active[y] - active[x])[0];
  for (const app of apps) {
    out[`cost.total.${app}`] = text(totals[app]);
    out[`cost.per_map.${app}`] = text(perMap[app]);
    out[`cost.per_account.${app}`] = text(perAccount[app]);
    out[`usage.accounts.${app}`] = accounts[app];
    out[`usage.active.${app}`] = active[app];
  }
  out["cost.ranking"] = ranking;
  out["cost.top_app"] = ranking[0];
  out["cost.second_app"] = ranking[1];
  out["cost.busiest_app"] = busiest;
  out["cost.messeplaner_total"] = text(totals[planted.app]);
  out["cost.messeplaner_per_map"] = text(perMap[planted.app]);
  out["cost.messeplaner_per_account"] = text(perAccount[planted.app]);
  out["cost.second_per_map"] = text(perMap[ranking[1]]);
  out["cost.busiest_total"] = text(totals[busiest]);
  out["cost.busiest_per_map"] = text(perMap[busiest]);
  out["cost.messeplaner_share_of_busiest_pct"] = Math.round((totals[planted.app] * 100) / totals[busiest]);
  out["cost.fixed_total"] = text(fixed);
  out["cost.variable_total"] = text(variable);
  out["cost.bill_total"] = text(fixed + variable);
  out["cost.seats_total"] = text(seats);
  const seatLines = bill.filter((line) => line.app === "team");
  out["cost.seat_count"] = seatLines.length;
  out["cost.seat_price"] = seatLines[0].betrag_eur;
  const projects = bill.filter((line) => line.posten === "Datenbankprojekt");
  out["cost.db_project_count"] = projects.length;
  out["cost.db_project_price"] = projects[0].betrag_eur;
  out["cost.shared_db"] = text(shared);
  out["usage.messeplaner_active"] = active[planted.app];
  out["usage.messeplaner_accounts"] = accounts[planted.app];

  // step 2: what keeps running after the pause, and the decision per app
  const plantedLines = bill.filter((line) => line.app === planted.app);
  const keeps = plantedLines.filter((line) => line.einheit !== STOPS_WHEN_PAUSED);
  out["messeplaner.after_pause_eur"] = text(keeps.reduce((sum, line) => sum + cents(line.betrag_eur), 0));
  out["messeplaner.after_pause_lines"] = keeps.map((line) => line.posten);
  out["messeplaner.pause_saves_eur"] = text(plantedLines.filter((line) => line.einheit === STOPS_WHEN_PAUSED).reduce((sum, line) => sum + cents(line.betrag_eur), 0));
  out["messeplaner.mails"] = Number(plantedLines.find((line) => line.posten === "Mails").menge);
  if (out["messeplaner.mails"] % accounts[planted.app] !== 0) throw new Error("the reminder mails are not one per account and night");
  const pause = inventory.apps.filter((app) => app.nächste_nutzung && app.nächste_nutzung > inventory.stand).map((app) => app.app);
  if (pause.length !== 1) throw new Error(`${pause.length} apps wait for a next use, it must be one`);
  out["decision.close"] = planted.app;
  out["decision.pause"] = pause[0];
  out["decision.keep"] = apps.filter((app) => app !== planted.app && app !== pause[0]);
  out["decision.keep_count"] = out["decision.keep"].length;

  // step 3: rings and the person mark, found by the action's German text
  const ring = { read: [], reversible: [], delete: [], access: [] };
  const person = [];
  const alone = [];
  for (const row of actions) {
    const rule = ACTION_RULES[row.aktion];
    if (!rule) throw new Error(`actions.csv: unknown action ${row.aktion}`);
    ring[rule[0]].push(row.id);
    (rule[1] ? person : alone).push(row.id);
    out[`actions.id.${rule[2]}`] = row.id;
  }
  for (const [name, ids] of Object.entries(ring)) {
    out[`actions.${name}`] = ids.sort(byName);
    out[`actions.${name}_count`] = ids.length;
  }
  out["actions.person"] = person.sort(byName);
  out["actions.alone"] = alone.sort(byName);
  out["actions.person_count"] = person.length;
  out["actions.alone_count"] = alone.length;
  const trap = ring.read.filter((id) => person.includes(id));
  if (trap.length !== 1) throw new Error(`${trap.length} actions only read and need a person, it must be one`);
  out["actions.trap"] = trap[0];
  out["actions.cname"] = actions.find((row) => row.aktion.includes(planted.dns[0].name)).id;

  // step 4: the steps, the rules in ids, the example order and the way back
  const stepId = {};
  const marked = [];
  for (const [id, de, en, wayBack] of stepLines) {
    const found = STEP_KEYS.filter(([start]) => de.startsWith(start));
    if (found.length !== 1 || !en) throw new Error(`steps-shuffled.txt: ${id} is not one known step`);
    stepId[found[0][1]] = id;
    if (wayBack === "ja") marked.push(found[0][1]);
    else if (wayBack !== "nein") throw new Error(`steps-shuffled.txt: ${id} has no ja or nein`);
  }
  for (const [, key] of STEP_KEYS) out[`order.id.${key}`] = stepId[key];
  out["order.precedence"] = RULES.map(([before, after]) => `${stepId[before]}<${stepId[after]}`);
  out["order.rule_count"] = RULES.length;
  out["order.example"] = order;
  const at = Object.fromEntries(order.map((id, index) => [id, index]));
  if (order.length !== stepLines.length || new Set(order).size !== order.length) throw new Error("order.txt does not hold every step once");
  for (const [before, after] of RULES) if (at[stepId[before]] > at[stepId[after]]) throw new Error(`order.txt breaks ${before} before ${after}`);
  out["order.dns_first"] = at[stepId.cname_out] < at[stepId.delete_web] && at[stepId.cname_out] < at[stepId.delete_db];
  out["order.cname_id"] = stepId.cname_out;
  out["order.web_delete_id"] = stepId.delete_web;
  out["order.db_delete_id"] = stepId.delete_db;
  // canonical order of the marked steps is the order of STEP_KEYS
  out["rollback.marked"] = STEP_KEYS.map(([, key]) => key).filter((key) => marked.includes(key)).map((key) => stepId[key]);
  out["rollback.marked_count"] = marked.length;
  out["rollback.none"] = stepId.delete_db;

  // step 5: the drift between live and repo, and the heartbeat
  const live = flatten(JSON.parse(files["workspace/live-config.json"]));
  const repo = flatten(JSON.parse(files["workspace/repo-config.json"]));
  const fields = [...new Set([...Object.keys(live), ...Object.keys(repo)])].filter((field) => live[field] !== repo[field]).sort(byName);
  out["drift.total"] = fields.length;
  out["drift.matter_fields"] = fields.filter((field) => MATTERS.includes(field));
  out["drift.noise_fields"] = fields.filter((field) => !MATTERS.includes(field));
  out["drift.matter"] = out["drift.matter_fields"].length;
  const liveApps = JSON.parse(live.apps);
  const repoApps = JSON.parse(repo.apps);
  const extra = liveApps.filter((app) => !repoApps.includes(app));
  if (extra.length !== 1) throw new Error("the live configuration must name exactly one app more than the repo");
  out["drift.extra_app"] = extra[0];
  out["drift.live_file"] = JSON.parse(live["steps[0].file"]);
  out["drift.repo_file"] = JSON.parse(repo["steps[0].file"]);
  const notes = JSON.parse(repo.notes);
  out["drift.repo_change_apps"] = new RegExp(`(\\d{4}-\\d{2}-\\d{2}): ${extra[0]} entfernt`).exec(notes)[1];
  out["drift.repo_change_file"] = new RegExp(`(\\d{4}-\\d{2}-\\d{2}): ${out["drift.live_file"].replace(/[.]/g, "\\.")} gelöscht`).exec(notes)[1];
  const red = heartbeat.filter((row) => row.ok === "false");
  out["drift.nights"] = heartbeat.length;
  out["drift.first_red"] = red[0].nacht;
  out["drift.red_nights"] = red.length;
  out["drift.reports_sent"] = heartbeat.filter((row) => row.bericht_gesendet === "true").length;
  if (heartbeat.findIndex((row) => row.ok === "false") !== heartbeat.length - red.length) throw new Error("the red nights are not one run to the end");
  if (red[0].nacht <= out["drift.repo_change_file"]) throw new Error("the heartbeat turns red before the file was deleted");

  out["facts.file"] = FACTS_FILE;
  out["facts.read_date"] = READ_DAY;
  return out;
}

const sameValue = (x, y) => JSON.stringify(x) === JSON.stringify(y);

/** Every key the recount holds must equal the answer key; returns the differences. */
export function compareWithExpected(counted, expected) {
  const differences = [];
  for (const [key, value] of Object.entries(counted)) {
    if (!(key in expected)) differences.push(`${key}: not in expected.json`);
    else if (!sameValue(value, expected[key])) differences.push(`${key}: recount ${JSON.stringify(value)}, expected.json ${JSON.stringify(expected[key])}`);
  }
  return differences;
}

/**
 * The keys the recount does not derive from the data files: design constants of the kit folder (verify-kit counts them
 * in the built zips), the seed's own record, and the lines the room checks (built from counted keys).
 */
export const UNCOUNTED = [
  /^kit\.(file_count|prompt_count|chat_files)$/,
  /^data\.(seed|seed_from|seed_to|seed_fits|bill_month)$/,
  /^room\./,
];

export function uncountedKeys(expectedKeys, counted) {
  return expectedKeys.filter((key) => !(key in counted) && !UNCOUNTED.some((pattern) => pattern.test(key)));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const counted = recount();
  const expected = JSON.parse(readFileSync(path.join(HERE, "expected.json"), "utf8"));
  const differences = compareWithExpected(counted, expected);
  console.log(`recount: ${Object.keys(counted).length} keys counted`);
  for (const difference of differences) console.log(`  ${difference}`);
  const open = uncountedKeys(Object.keys(expected), counted);
  if (open.length) console.log(`  not counted: ${open.join(", ")}`);
  process.exit(differences.length === 0 && open.length === 0 ? 0 : 1);
}
