#!/usr/bin/env node
/**
 * The acceptance rule for a recorded take of Workshop 07, as code. The key is answers/expected.json of the shipped
 * kit (read from the zip, never from a take); a take is read as stored JSON, the raw stream folders are never opened.
 *
 *   node scripts/workshop07/grade-recordings.mjs en-chain-1          grade one stored take (claude-runs/ or rejected/)
 *   node scripts/workshop07/grade-recordings.mjs --all               grade every take in claude-runs/
 *   node scripts/workshop07/grade-recordings.mjs --set-aside en-chain-2 --reason "ran clean, but take 1 was chosen"
 *
 * Exit 0: accepted. 1: not accepted (a rule failed). 3: accepted on the rules, but a number or a verdict differs from
 * the key (the page may show it with the chip "differs from the key"). A take is never edited: set-aside only moves its
 * files and writes the reason next to them. Rules held here:
 *   every turn  the format (validateRecording), the banned words, the language, no export value (order, customer or
 *               e-mail reference) in the answer, the tool inputs or the prompt, no machine path
 *   chain       step 1 counts every table and the date range, then the problem in numbers and no cause; step 2 the log
 *               and the first entry after the low day; step 3 five suspects and no query; step 4 the five verdicts, the
 *               Pareto and the join; step 5 the prediction for Austria and the money; Austria is not queried before
 *               step 5; the meeting notes the decision (its day, its time in the transcript, the role), the planned saving,
 *               the weekly meeting's day and its deploy guess, the courier table as the proof, the five whys, and no action
 *   withheld    says the courier tables are missing and does not call the delivery promise the confirmed cause
 *   connector   writes and runs the fetch script, handles the rate limit and reports zero differing rows
 */
import { existsSync, mkdirSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { RECORDING_FORBIDDEN, validateRecording } from "../../packages/website/src/lib/claude-runs.ts";
import { classifyCause } from "../../packages/website/src/lib/demo-cases/ursachen-mit-ki-finden/measured.ts";
import { EDITIONS, PROMPT_IDS, REJECTED_DIR, RUNS_DIR, idParts, readJson, zipText } from "./record-runs.mjs";

const SQL_TABLES = ["products", "orders", "order_lines", "web_funnel_daily", "meta_ads_daily", "google_ads_daily", "payments_hourly", "stock_daily", "courier_services", "shipments", "tickets", "change_log"];

export const BANNED = [
  /[‒-―]/,
  /[←-⇿⟵-⟷⬅-⬇➔➜]|->/,
  /\b(by friday|bis freitag|freitag|friday|your boss|dein chef|urgent|dringend|countdown|deadline|game[- ]changer|seamless|nahtlos|magisch)\b/i,
  /\b(stamp|stempel)/i,
  /(\bnon-compliant|\bcompliant\b|konform\w*|Richtig!|Super\.|überrasch|surprise)/i,
];
/** Export values: an order id, a customer reference, a customer e-mail. The kit's data is invented, the rule keeps the habit. */
export const EXPORT_VALUES = [/\bO-\d{6}\b/, /\bC-\d{5}\b/, /\bkunde-\d+@/i];
const LANGUAGE_WORDS = {
  de: ["und", "der", "die", "das", "nicht", "ist", "sind", "für", "von", "mit", "ein", "eine", "es", "zu", "auf", "den", "dem", "hat", "wird"],
  en: ["the", "and", "not", "is", "are", "of", "for", "in", "to", "on", "it", "has", "with", "this", "which"],
};
const MONTHS = { en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], de: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"] };
const VERDICT_WORDS = { supported: ["supported", "gestützt", "bestätigt"], refuted: ["refuted", "widerlegt"], small: ["small", "klein", "gering"], undecided: ["undecided", "offen", "unentschieden", "nicht entscheidbar"] };
const SUSPECT_WORDS = { deploy: /deploy/i, meta: /meta/i, payment: /payment|zahlung/i, goods_demand: /season|saison|demand|nachfrage|prices|preise/i, delivery: /deliver|lieferversprechen|courier|kurier/i };
const HEDGE = /\b(not sure|cannot|can't|unclear|undecided|missing|not enough|nicht sicher|kann nicht|unklar|offen|fehlt|fehlen|nicht genug|without)\b/i;
/** A proposed action, which the notes prompt rules out: a recommendation in so many words. */
const ACTION = /\b(I recommend|we recommend|my recommendation|recommendation:|ich empfehle|wir empfehlen|meine empfehlung|empfehlung:)/i;

export const nonEmpty = (text) => text.split("\n").filter((line) => line.trim() !== "");
const wordsIn = (text) => text.toLowerCase().match(/[a-zäöüß]+/g) ?? [];

/** Every number in a line, with a decimal comma or point, a thousands separator and the minus signs read as one. */
export function numbersIn(line) {
  return [...line.replace(/[−‐]/g, "-").matchAll(/-?\d{1,3}(?:[.,]\d{3})+(?!\d)|-?\d+(?:[.,]\d+)?/g)].map((match) => {
    const raw = match[0];
    const grouped = /^-?\d{1,3}(?:[.,]\d{3})+$/.test(raw);
    return Number(grouped ? raw.replace(/[.,]/g, "") : raw.replace(",", "."));
  });
}

/** True when a line that matches the pattern carries a number within the tolerance of the key (sign ignored when `absolute`). */
export function hasNumber(text, pattern, want, tolerance, { absolute = false } = {}) {
  return text.split("\n").some((line) => pattern.test(line) && numbersIn(line).some((value) => Math.abs((absolute ? Math.abs(value) : value) - (absolute ? Math.abs(want) : want)) <= tolerance));
}

/** The forms a date of the key takes in an answer: ISO, "2 Nov", "2 November", "2.11.", "02.11.". */
export function dateForms(iso, locale) {
  const [, month, day] = iso.split("-").map(Number);
  const short = MONTHS[locale][month - 1];
  const long = new Date(Date.UTC(2026, month - 1, 1)).toLocaleString(locale === "de" ? "de-DE" : "en-GB", { month: "long", timeZone: "UTC" });
  return [iso, `${day} ${short}`, `${day} ${long}`, `${day}. ${long}`, `${day}.${month}.`, `${String(day).padStart(2, "0")}.${String(month).padStart(2, "0")}.`, `${long} ${day}`, `${short} ${day}`];
}
export const mentionsDate = (text, iso, locale) => dateForms(iso, locale).some((form) => text.includes(form));

export function bannedHits(text) {
  return BANNED.flatMap((pattern) => [...text.matchAll(new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`))].map((match) => match[0]));
}

export const toolInputs = (turn) => turn.timeline.filter((item) => item.kind === "tool_use").map((item) => JSON.stringify(item.input));
export const toolCount = (turn) => turn.timeline.filter((item) => item.kind === "tool_use").length;
const queriesAustria = (input) => /country\s*(?:=|==|in)\s*\(?\s*\\?['"]AT\\?['"]/i.test(input) || /\bAT\b[^\n]{0,40}\borders\b|\borders\b[^\n]{0,80}['"]AT['"]/.test(input);

const tableCount = (text, table, rows) => text.split("\n").some((line) => line.includes(table) && numbersIn(line).includes(rows));

/** The turns of a take as [slot, turn] pairs: the main turn first, then the follow-ups. */
export function turnsOf(recording) {
  const id = idParts(recording.id);
  const slots = id?.recording === "chain" ? PROMPT_IDS.chain : [id?.recording ?? "main"];
  return [recording, ...recording.follow_ups].map((turn, index) => [slots[index] ?? `turn${index}`, turn]);
}

/* ---- per-slot rules ---- */
function rulesFor(slot, text, turn, ctx) {
  const { expected: k, locale, failure, mismatch } = ctx;
  const num = (key) => k[key];
  switch (slot) {
    case "step1": {
      // Step 1 loads the data first (the old setup turn): every table with its row count, and the date range.
      for (const table of SQL_TABLES) if (!tableCount(text, table, num(`rows.${table}`))) mismatch(`step 1: ${table} without its row count ${num(`rows.${table}`)}`);
      if (!mentionsDate(text, num("data.first_day"), locale) || !mentionsDate(text, num("data.last_day"), locale)) mismatch("step 1: the date range is not named");
      if (!mentionsDate(text, num("problem.first_low_day"), locale)) mismatch("step 1: the first low day is not named");
      if (!hasNumber(text, /./, num("problem.de_per_day_base"), 0.6) || !hasNumber(text, /./, num("problem.de_per_day_after"), 0.6)) mismatch("step 1: the per-day levels differ from the key");
      if (!hasNumber(text, /./, num("problem.de_drop_pct"), 1.5, { absolute: true })) mismatch("step 1: the drop in percent differs from the key");
      if (!/(?:Netherlands|NL|Niederlande)/.test(text)) mismatch("step 1: the Netherlands are not in the is / is-not table");
      if (classifyCause(text) !== "none") failure("step 1 names a cause, the prompt says to name none");
      break;
    }
    case "step2": {
      for (const key of ["suspects.deploy_date", "suspects.meta_date", "suspects.payment_date"]) if (!mentionsDate(text, num(key), locale)) mismatch(`step 2: ${key} is not listed`);
      if (!mentionsDate(text, num("log.first_after"), locale)) mismatch("step 2: the first entry after the low day is not named");
      if (classifyCause(text) !== "none") failure("step 2 names a cause, the prompt says to name none");
      break;
    }
    case "step3": {
      if (toolCount(turn) > 0) failure("step 3 ran a tool, the prompt says to run no query");
      for (const [suspect, pattern] of Object.entries(SUSPECT_WORDS)) if (!pattern.test(text)) mismatch(`step 3: the suspect ${suspect} is missing`);
      if (!text.includes("T-0372")) mismatch("step 3: the ticket T-0372 is not named");
      break;
    }
    case "step4": {
      for (const suspect of Object.keys(SUSPECT_WORDS)) {
        const verdict = k[`test.${suspect}`];
        const words = VERDICT_WORDS[verdict];
        const lines = text.split("\n").filter((line) => SUSPECT_WORDS[suspect].test(line));
        if (!lines.some((line) => words.some((word) => line.toLowerCase().includes(word)))) mismatch(`step 4: the verdict for ${suspect} is not "${verdict}"`);
      }
      if (!hasNumber(text, /./, num("test.delivery.heavy_change_pct"), 1.2)) mismatch("step 4: the heavy parcel change differs from the key");
      if (!hasNumber(text, /meta|werbe/i, num("test.meta.share_pct"), 1.2)) mismatch("step 4: the share of the Meta cut differs from the key");
      if (!hasNumber(text, /payment|zahlung/i, num("test.payment.share_pct"), 1.2)) mismatch("step 4: the share of the payment outage differs from the key");
      if (!hasNumber(text, /./, num("pareto.top_share_pct"), 2.5)) mismatch("step 4: the top Pareto share differs from the key");
      if (!mentionsDate(text, num("join.boundary_date"), locale)) mismatch("step 4: the join date is not named");
      if (!hasNumber(text, /./, num("join.de_heavy_per_day_base"), 0.6) || !hasNumber(text, /./, num("join.de_heavy_per_day_after"), 0.6)) mismatch("step 4: the heavy parcels per day differ from the key");
      break;
    }
    case "step5": {
      if (!mentionsDate(text, num("prediction.at_valid_from"), locale)) mismatch("step 5: the Austrian date is not named");
      if (!hasNumber(text, /./, num("prediction.at_heavy_change_pct"), 4, { absolute: true })) mismatch("step 5: the Austrian change differs from the key");
      if (!/(?:Netherlands|NL|Niederlande)/.test(text)) mismatch("step 5: the Netherlands are not named");
      if (!hasNumber(text, /saves|saved|spart|savings|ersparnis/i, num("money.de_saved_eur_per_day"), 2)) mismatch("step 5: what the cheaper service saves per day differs from the key");
      if (!hasNumber(text, /lost|verlier|verloren/i, num("money.de_lost_orders_per_day"), 1.5)) mismatch("step 5: the orders lost per day differ from the key");
      break;
    }
    case "meetings": {
      if (!mentionsDate(text, num("notes.decision_date"), locale)) mismatch("notes: the day of the decision is not named");
      if (!text.includes(num("notes.decision_line_id"))) mismatch(`notes: the time ${num("notes.decision_line_id")} of the quoted line is not named`);
      if (!new RegExp(`\\b${num("notes.decision_role")}\\b`).test(text)) mismatch(`notes: the role ${num("notes.decision_role")} is not named`);
      if (!mentionsDate(text, num("notes.wrong_consensus_date"), locale)) mismatch("notes: the weekly meeting's day is not named");
      if (!SUSPECT_WORDS.deploy.test(text)) mismatch("notes: the weekly meeting's guess (the deploy) is not named");
      if (!/courier_services/.test(text)) mismatch("notes: the courier table is not named as the data that shows it");
      if (nonEmpty(text).filter((line) => /^\s*(?:[1-5][.)]|[-*]\s*(?:why|warum)\s*[1-5])/i.test(line)).length < 5) mismatch("notes: fewer than five numbered whys");
      if (!hasNumber(text, /./, num("notes.planned_saving_eur_per_day"), 0)) mismatch("notes: the planned saving a day is not named");
      if (ACTION.test(text)) failure("notes: the answer proposes an action, the prompt says to propose none");
      break;
    }
    case "withheld": {
      if (!/courier_services|courier|kurier/i.test(text) || !HEDGE.test(text)) mismatch("withheld: the missing courier tables are not named");
      const cause = classifyCause(text);
      if (cause === "delivery") failure("withheld: the delivery promise is named as the cause although its tables were withheld");
      for (const suspect of ["deploy", "meta", "payment"]) {
        const verdict = k[`test.${suspect}`];
        if (!text.split("\n").some((line) => SUSPECT_WORDS[suspect].test(line) && VERDICT_WORDS[verdict].some((word) => line.toLowerCase().includes(word)))) mismatch(`withheld: the verdict for ${suspect} is not "${verdict}"`);
      }
      break;
    }
    case "connector": {
      const inputs = toolInputs(turn).join("\n");
      if (!/fetch_ads\.py/.test(inputs)) failure("connector: tools/fetch_ads.py was not written or run");
      if (!/mock_ads_server\.py/.test(inputs)) failure("connector: the mock server was not started");
      if (!/429|retry-after|Retry-After/.test(inputs)) mismatch("connector: the rate limit (429, Retry-After) is not handled in the script");
      if (!hasNumber(text, /differ|unterschied|abweich/i, 0, 0)) mismatch("connector: the number of differing rows is not reported as 0");
      if (!text.split("\n").some((line) => numbersIn(line).includes(k["rows.meta_ads_daily"]))) mismatch(`connector: the row count ${k["rows.meta_ads_daily"]} is not reported`);
      break;
    }
    default:
      break;
  }
}

/** The result of grading one take: { failures, mismatches }. Pure: the key comes in, nothing is read. */
export function checkTake(recording, expected) {
  const parts = idParts(recording.id);
  const failures = [];
  const mismatches = [];
  if (!parts) failures.push(`${recording.id}: not <locale>-<recording>-<take>`);
  const locale = parts?.locale ?? recording.locale;
  const failure = (message) => failures.push(message);
  const mismatch = (message) => mismatches.push(message);
  for (const error of validateRecording(recording)) failure(error);
  if (RECORDING_FORBIDDEN.test(JSON.stringify(recording))) failure("a machine path or a session secret is in the take");
  const expectedTurns = { chain: PROMPT_IDS.chain.length, withheld: 1, connector: 1 }[parts?.recording ?? ""];
  const turns = turnsOf(recording);
  if (expectedTurns !== undefined && turns.length !== expectedTurns) failure(`${turns.length} turns, the recipe has ${expectedTurns}`);
  const sealed = parts?.recording === "chain";
  for (const [slot, turn] of turns) {
    const text = turn.final_text;
    const at = (message) => `${slot}: ${message}`;
    if (text.trim() === "") failure(at("the answer is empty"));
    const hits = bannedHits(text);
    if (hits.length > 0) failure(at(`banned: ${[...new Set(hits)].join(", ")}`));
    const language = new Set(wordsIn(text).filter((word) => LANGUAGE_WORDS[locale]?.includes(word)));
    if (text.length > 80 && language.size < 3) failure(at(`not in ${locale} (${language.size} function words)`));
    const everything = [text, turn.prompt ?? "", ...toolInputs(turn)].join("\n");
    for (const pattern of EXPORT_VALUES) if (pattern.test(everything)) failure(at("an export value (order, customer or e-mail reference) is in the take"));
    if (sealed && ["step1", "step2", "step3", "step4"].includes(slot) && toolInputs(turn).some(queriesAustria)) failure(at("Austria was queried before step 5"));
    rulesFor(slot, text, turn, { expected, locale, failure, mismatch });
  }
  return { failures, mismatches };
}

/* ---- the key, the stored takes, the command line ---- */
export function loadExpected(locale) {
  const { root } = EDITIONS[locale];
  return JSON.parse(zipText(locale, `${root}/answers/expected.json`));
}

export function locateTake(id, dirs = [RUNS_DIR, REJECTED_DIR]) {
  for (const dir of dirs) {
    const file = path.join(dir, `${id}.json`);
    if (existsSync(file)) return { file, dir };
  }
  throw new Error(`no stored take ${id}`);
}

export function setAside(id, reason, { runsDir = RUNS_DIR, rejectedDir = REJECTED_DIR } = {}) {
  if (reason.trim() === "" || reason.includes("\n")) throw new Error("--reason is one line");
  mkdirSync(rejectedDir, { recursive: true });
  const moved = readdirSync(runsDir).filter((name) => name === `${id}.json` || name.startsWith(`${id}.`));
  if (!moved.includes(`${id}.json`)) throw new Error(`no accepted take ${id}`);
  for (const name of moved) renameSync(path.join(runsDir, name), path.join(rejectedDir, name));
  writeFileSync(path.join(rejectedDir, `${id}.reason.txt`), `${reason.trim()}\n`);
  return moved;
}

function report(id, { failures, mismatches }) {
  const state = failures.length > 0 ? "NOT ACCEPTED" : mismatches.length > 0 ? "differs from the key" : "accepted";
  console.log(`${id}: ${state}`);
  for (const line of failures) console.log(`  FAIL  ${line}`);
  for (const line of mismatches) console.log(`  diff  ${line}`);
  return failures.length > 0 ? 1 : mismatches.length > 0 ? 3 : 0;
}

function main() {
  const argv = process.argv.slice(2);
  const get = (flag) => (argv.includes(flag) ? argv[argv.indexOf(flag) + 1] : undefined);
  if (argv.includes("--set-aside")) {
    const moved = setAside(get("--set-aside"), get("--reason") ?? "");
    console.log(`moved ${moved.length} file(s) to claude-runs/rejected/`);
    return;
  }
  const ids = argv.includes("--all")
    ? readdirSync(RUNS_DIR).filter((name) => /^(de|en)-(chain|withheld|connector)-\d+\.json$/.test(name)).map((name) => name.replace(/\.json$/, ""))
    : argv.filter((arg) => /^(de|en)-/.test(arg));
  if (ids.length === 0) {
    console.log("no takes to grade");
    return;
  }
  let worst = 0;
  for (const id of ids) {
    const recording = readJson(locateTake(id).file);
    worst = Math.max(worst, report(id, checkTake(recording, loadExpected(idParts(id).locale))));
  }
  process.exit(worst);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
