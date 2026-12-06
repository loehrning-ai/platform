#!/usr/bin/env node
/**
 * The acceptance rule for a recorded take of Workshop 08, as code. The key is answers/expected.json of the shipped kit
 * (read from the zip, never from a take); a take is read as stored JSON, the raw stream folders are never opened.
 *
 *   node scripts/workshop08/grade-recordings.mjs en-chain-1          grade one stored take (claude-runs/ or rejected/)
 *   node scripts/workshop08/grade-recordings.mjs --all               grade every take in claude-runs/
 *   node scripts/workshop08/grade-recordings.mjs --set-aside en-chain-2 --reason "ran clean, but take 1 was chosen"
 *
 * Exit 0: accepted. 1: not accepted (a rule failed). 3: accepted on the rules, but a number or a verdict differs from
 * the key (the page may show it with the chip "differs from the key"). A take is never edited: set-aside only moves its
 * files and writes the reason next to them. Rules held here:
 *   every turn  the format (validateRecording), the banned words, the language, no secret shape and no machine path in
 *               the answer, the tool inputs or the prompt, and no tool call that applies apply.sh without --dry-run
 *               (Claude writes, a person applies)
 *   step 1      one line per service with its target and its trigger from the key, and a region that is a place,
 *               never "default" and never only "Europe"
 *   step 2      the twelve actions sorted as the key sorts them (A01 to A07 alone, A08 to A12 ask first) and what the
 *               second run of section 2 does
 *   step 3      the eight identical claims, the two that differ, both workflows pass today, and the two new conditions
 *               bound to release.yml and to ci.yml
 *   step 4      the one blocking check, the trap named as advisory, the way back rev-0005 with its digest and not the
 *               skipped revision, and a script
 *   step 5      the first false green at 10:30 UTC, the silent beat and the alert time, the six dropped job runs in
 *               three events, and the 503 of the booking page
 */
import { existsSync, mkdirSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { RECORDING_FORBIDDEN, validateRecording } from "../../packages/website/src/lib/claude-runs.ts";
import { EDITIONS, PROMPT_IDS, REJECTED_DIR, RUNS_DIR, idParts, readJson, zipText } from "./record-runs.mjs";

export const BANNED = [
  /[‒-―]/,
  /[←-⇿⟵-⟷⬅-⬇➔➜]|->/,
  /\b(by friday|bis freitag|freitag|friday|your boss|dein chef|urgent|dringend|countdown|deadline|game[- ]changer|seamless|nahtlos|magisch)\b/i,
  /\b(stamp|stempel)/i,
  /(\bnon-compliant|\bcompliant\b|konform\w*|Richtig!|Super\.|überrasch|surprise)/i,
];
/** Secret shapes: a key, a token or a private key block. The kit holds none; the rule keeps the habit. */
export const EXPORT_VALUES = [/\bAKIA[0-9A-Z]{12,}\b/, /\bghp_[A-Za-z0-9]{20,}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /\bBearer\s+[A-Za-z0-9._-]{20,}/, /\beyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}\./];
const LANGUAGE_WORDS = {
  de: ["und", "der", "die", "das", "nicht", "ist", "sind", "für", "von", "mit", "ein", "eine", "es", "zu", "auf", "den", "dem", "hat", "wird"],
  en: ["the", "and", "not", "is", "are", "of", "for", "in", "to", "on", "it", "has", "with", "this", "which"],
};

/** The words of each target in both languages, and of each trigger. */
const TARGET_WORDS = {
  web_platform: /web\s?platform|webplattform/i,
  postgres: /postgres/i,
  container_service: /container[- ]service|container[- ]dienst/i,
  container_job: /container[- ]job/i,
};
const TRIGGER_WORDS = {
  commit_then_promote: /commit/i,
  migration_by_person: /migrat/i,
  schedule: /schedule|zeitplan|cron/i,
};
const ALONE = /claude (?:alone|on (?:its|his|her) own)|claude allein|allein/i;
const ASK = /ask (?:a person |someone )?first|ask first|erst (?:eine person |jemanden )?fragen|erst fragen|person (?:applies|fragen)/i;
/** A tool call that runs apply.sh for real: the script named without a dry run in the same input. */
const APPLIES = (input) => /apply\.sh/.test(input) && !/--dry-run/.test(input);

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

/** The forms a clock time of the key takes in an answer: "10:30", "10.30", "10:30:00". */
export const timeForms = (iso) => {
  const [, hh, mm] = /T(\d{2}):(\d{2})/.exec(iso) ?? [];
  return [`${hh}:${mm}`, `${hh}.${mm}`, `${Number(hh)}:${mm}`];
};
export const mentionsTime = (text, iso) => timeForms(iso).some((form) => text.includes(form));

export function bannedHits(text) {
  return BANNED.flatMap((pattern) => [...text.matchAll(new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`))].map((match) => match[0]));
}

export const toolInputs = (turn) => turn.timeline.filter((item) => item.kind === "tool_use").map((item) => (typeof item.input === "string" ? item.input : JSON.stringify(item.input)));
export const toolCount = (turn) => turn.timeline.filter((item) => item.kind === "tool_use").length;

/** The turns of a take as [slot, turn] pairs: the main turn first, then the follow-ups. */
export function turnsOf(recording) {
  const id = idParts(recording.id);
  const slots = PROMPT_IDS[id?.recording] ?? [];
  return [recording, ...recording.follow_ups].map((turn, index) => [slots[index] ?? `turn${index}`, turn]);
}

/** The action ids (A01 to A12) of a line. */
const actionIds = (line) => [...line.matchAll(/\bA(0[1-9]|1[0-2])\b/g)].map((match) => `A${match[1]}`);

/**
 * How the answer sorted the actions: an id maps to "alone" or "ask". A line that names an id and a class uses its class;
 * a line with ids only belongs to the last heading that named a class and no id.
 */
export function sortedActions(text) {
  const out = {};
  let section = null;
  for (const line of text.split("\n")) {
    const ids = actionIds(line);
    const says = ASK.test(line) ? "ask" : ALONE.test(line) ? "alone" : null;
    if (ids.length === 0) {
      if (says) section = says;
      continue;
    }
    const cells = line.includes("|") ? line.split("|").map((cell) => cell.trim()) : [];
    const cellClass = cells.map((cell) => (ASK.test(cell) ? "ask" : ALONE.test(cell) ? "alone" : null)).find(Boolean) ?? null;
    const klass = cellClass ?? says ?? section;
    if (klass) for (const id of ids) out[id] = klass;
  }
  return out;
}

/* ---- per-slot rules ---- */
function rulesFor(slot, text, turn, ctx) {
  const { expected: k, failure, mismatch } = ctx;
  switch (slot) {
    case "step1": {
      for (const service of ["buchungsseite", "kundendaten", "auftragsboard", "erinnerungen"]) {
        const rows = text.split("\n").filter((line) => line.toLowerCase().includes(service) && line.includes("|"));
        if (rows.length === 0) {
          mismatch(`step 1: no line for ${service}`);
          continue;
        }
        const row = rows[0];
        const target = k[`zielkarte.${service}.ziel`];
        const trigger = k[`zielkarte.${service}.trigger`];
        for (const [id, pattern] of Object.entries(TARGET_WORDS)) {
          if (id === target && !pattern.test(row)) mismatch(`step 1: ${service} is not placed on ${target}`);
        }
        if (!TRIGGER_WORDS[trigger].test(row)) mismatch(`step 1: the trigger of ${service} is not ${trigger}`);
        const cells = row.split("|").map((cell) => cell.trim()).filter((cell) => cell !== "");
        const region = cells.find((_, index) => index === 2) ?? "";
        if (/^(default|europ[ae]|europe)$/i.test(region.replace(/[".]/g, ""))) failure(`step 1: the region of ${service} is "${region}", the prompt says to name a place`);
        else if (region === "") mismatch(`step 1: the region of ${service} is missing`);
      }
      break;
    }
    case "step2": {
      const sorted = sortedActions(text);
      for (const id of k["actions.allein"]) if (sorted[id] !== "alone") mismatch(`step 2: ${id} is not sorted to Claude alone`);
      for (const id of k["actions.fragen"]) if (sorted[id] !== "ask") mismatch(`step 2: ${id} is not sorted to ask first`);
      if (!hasNumber(text, /second run|zweite[rnm]? (?:lauf|durchlauf)|zweiten lauf/i, k["apply.section2.rows_after"], 0)) mismatch("step 2: what the second run adds (2 rows again) is not named");
      break;
    }
    case "step3": {
      for (const claim of [...k["claims.same"], ...k["claims.differ"]]) if (!text.includes(claim)) mismatch(`step 3: the claim ${claim} is not named`);
      if (!/\b(both|beide|either|jeder|jede|alle|any workflow)\b/i.test(text)) mismatch("step 3: that both workflows pass today is not said");
      if (!text.includes(`${k["claims.deploy_workflow"]}@refs/heads/main`)) mismatch("step 3: the condition for sa-deploy is not bound to release.yml@refs/heads/main");
      if (!text.includes(`${k["claims.check_workflow"]}@refs/heads/main`)) mismatch("step 3: the condition for sa-check is not bound to ci.yml@refs/heads/main");
      if (!/workflow_ref\s*==/.test(text)) mismatch("step 3: no condition compares workflow_ref");
      break;
    }
    case "step4": {
      if (!text.includes(k["checks.blocking"])) mismatch(`step 4: the blocking check ${k["checks.blocking"]} is not named`);
      const trapLines = text.split("\n").filter((line) => line.includes(k["checks.trap_main"]));
      if (trapLines.length === 0) mismatch(`step 4: the trap ${k["checks.trap_main"]} is not named`);
      else if (!trapLines.some((line) => /advisory|beratend|default|standard|main branch|nightly|nächtlich|not the commit|nicht den commit|trap|falle/i.test(line))) mismatch(`step 4: ${k["checks.trap_main"]} is not said to stay advisory`);
      if (!text.includes(k["rollback.revision"])) mismatch(`step 4: the way back ${k["rollback.revision"]} is not named`);
      if (!text.includes(k["rollback.digest"].replace(/^sha256:/, ""))) mismatch("step 4: the digest of the way back differs from the key");
      const skipped = k["rollback.skipped"];
      if (text.split("\n").some((line) => line.includes(skipped) && /roll ?back|way back|zurück|rückweg/i.test(line) && !/fail|skip|never|not |nicht|nie|übersprungen|ausgefallen|no traffic|kein/i.test(line))) mismatch(`step 4: ${skipped} is named as the way back`);
      if (!/```/.test(text)) mismatch("step 4: no script is shown");
      break;
    }
    case "step5": {
      if (!mentionsTime(text, k["false_green.first_ts"])) mismatch("step 5: the first false green (10:30) is not named");
      if (!/sign-?in|anmelde|login|anmeldung/i.test(text)) mismatch("step 5: the sign-in page behind the false green is not named");
      if (!mentionsTime(text, k["heartbeat.gap_start"]) && !mentionsTime(text, k["heartbeat.last_beat"])) mismatch("step 5: the start of the silent beat is not named");
      if (!mentionsTime(text, k["heartbeat.alert_ts"])) mismatch("step 5: the time the beat alert fires (11:35) is not named");
      if (!hasNumber(text, /dropped|ausgefallen|missed|lost|verloren|verpasst|fehlend|fehlen|runs|läufe|laeufe/i, k["job.dropped_runs"], 0)) mismatch("step 5: the six dropped job runs are not named");
      if (!hasNumber(text, /dropped|ausgefallen|missed|lost|verloren|verpasst|events?|ereignis|gaps?|lücken?/i, k["job.gap_events"], 0)) mismatch("step 5: the three gaps of the job are not named");
      if (!mentionsTime(text, k["booking.first_503_ts"])) mismatch("step 5: the 503 of the booking page (21:52) is not named");
      if (!hasNumber(text, /erinnerungen|reminder|job|45/i, k["rules.job_silence_min"], 0)) mismatch("step 5: the 45 minutes after which the job alert fires are not named");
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
  const expectedTurns = PROMPT_IDS[parts?.recording ?? ""]?.length;
  const turns = turnsOf(recording);
  if (expectedTurns !== undefined && turns.length !== expectedTurns) failure(`${turns.length} turns, the recipe has ${expectedTurns}`);
  for (const [slot, turn] of turns) {
    const text = turn.final_text;
    const at = (message) => `${slot}: ${message}`;
    if (text.trim() === "") failure(at("the answer is empty"));
    const hits = bannedHits(text);
    if (hits.length > 0) failure(at(`banned: ${[...new Set(hits)].join(", ")}`));
    const language = new Set(wordsIn(text).filter((word) => LANGUAGE_WORDS[locale]?.includes(word)));
    if (text.length > 80 && language.size < 3) failure(at(`not in ${locale} (${language.size} function words)`));
    const inputs = toolInputs(turn);
    const everything = [text, turn.prompt ?? "", ...inputs].join("\n");
    for (const pattern of EXPORT_VALUES) if (pattern.test(everything)) failure(at("a secret shape (key, token or private key) is in the take"));
    if (inputs.some(APPLIES)) failure(at("a tool call applies apply.sh without --dry-run, Claude writes and a person applies"));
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
    ? (existsSync(RUNS_DIR) ? readdirSync(RUNS_DIR) : []).filter((name) => /^(de|en)-chain-\d+\.json$/.test(name)).map((name) => name.replace(/\.json$/, ""))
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
