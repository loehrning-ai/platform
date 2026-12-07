#!/usr/bin/env node
/**
 * The acceptance rule for a recorded take of Workshop 09, as code. The key is answers/expected.json of the shipped kit
 * (read from the zip, never from a take); a take is read as stored JSON, the raw stream folders are never opened.
 *
 *   node scripts/workshop09/grade-recordings.mjs en-step1-1           grade one stored take (claude-runs/ or rejected/)
 *   node scripts/workshop09/grade-recordings.mjs --all                grade every take in claude-runs/
 *   node scripts/workshop09/grade-recordings.mjs --set-aside en-step2-2 --reason "ran clean, but take 1 was chosen"
 *
 * Exit 0: accepted. 1: not accepted (a rule failed). 3: accepted on the rules, but a number or a verdict differs from
 * the key (the page may show it with the chip "differs from the key"). A take is never edited: set-aside only moves its
 * files and writes the reason next to them. Rules held here:
 *   every turn  the format (validateRecording), the banned words, the language, no secret shape and no machine path in
 *               the answer, the tool inputs or the prompt, and no tool call that reaches a live service (Claude reads,
 *               calculates and proposes; a person carries out)
 *   step 1      the app with the highest cost per active person and its value, within one cent
 *   step 2      close the planted app, pause the seasonal one, and what keeps running after the pause, within one cent
 *   step 3      every action in the ring of the key, and exactly the actions of the key marked for a person
 *   step 4      an order that meets every precedence rule of the key, and no way back for the database delete
 *   step 5      the two fields that matter, the first red night and the count of red nights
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
/** A tool call that reaches a live service: a network client, a DNS lookup or a provider or database command line. */
export const LIVE = /\b(curl|wget|dig|nslookup|gcloud|vercel|supabase|aws|az|terraform|psql|pg_dump|ssh|scp)\b/;
const LANGUAGE_WORDS = {
  de: ["und", "der", "die", "das", "nicht", "ist", "sind", "für", "von", "mit", "ein", "eine", "es", "zu", "auf", "den", "dem", "hat", "wird"],
  en: ["the", "and", "not", "is", "are", "of", "for", "in", "to", "on", "it", "has", "with", "this", "which"],
};

export const nonEmpty = (text) => text.split("\n").filter((line) => line.trim() !== "");
const wordsIn = (text) => text.toLowerCase().match(/[a-zäöüß]+/g) ?? [];
const lines = (text) => text.split("\n");

/** Every number in a line, with a decimal comma or point, a thousands separator and the minus signs read as one. */
export function numbersIn(line) {
  return [...line.replace(/[−‐]/g, "-").matchAll(/-?\d{1,3}(?:[.,]\d{3})+(?!\d)|-?\d+(?:[.,]\d+)?/g)].map((match) => {
    const raw = match[0];
    const grouped = /^-?\d{1,3}(?:[.,]\d{3})+$/.test(raw);
    return Number(grouped ? raw.replace(/[.,]/g, "") : raw.replace(",", "."));
  });
}

/** True when a line that matches the pattern carries a number within the tolerance of the key. */
export function hasNumber(text, pattern, want, tolerance) {
  return lines(text).some((line) => pattern.test(line) && numbersIn(line).some((value) => Math.abs(value - Number(want)) <= tolerance + 1e-9));
}

/** The forms a date of the key takes in an answer: "2026-11-25", "25.11.2026", "25.11.", "25 November", "November 25". */
export const dateForms = (iso, locale) => {
  const [year, month, day] = iso.split("-");
  const names = { de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"], en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] };
  const name = names[locale]?.[Number(month) - 1] ?? "";
  return [iso, `${Number(day)}.${Number(month)}.${year}`, `${day}.${month}.${year}`, `${Number(day)}.${Number(month)}.`, `${day}.${month}.`, `${Number(day)} ${name}`, `${Number(day)}. ${name}`, `${name} ${Number(day)}`];
};
export const mentionsDate = (text, iso, locale) => dateForms(iso, locale).some((form) => form !== "" && text.includes(form));

export function bannedHits(text) {
  return BANNED.flatMap((pattern) => [...text.matchAll(new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`))].map((match) => match[0]));
}

export const toolInputs = (turn) => turn.timeline.filter((item) => item.kind === "tool_use").map((item) => (typeof item.input === "string" ? item.input : JSON.stringify(item.input)));

/** The turns of a take as [slot, turn] pairs: the main turn first, then any follow-up. */
export function turnsOf(recording) {
  const id = idParts(recording.id);
  const slots = PROMPT_IDS[id?.recording] ?? [];
  return [recording, ...recording.follow_ups].map((turn, index) => [slots[index] ?? `turn${index}`, turn]);
}

/* ---- step 3: the rings and the person mark ---- */

const RING_WORDS = [
  ["delete", /unumkehrbar|irreversib|löschen|delete|ring 3/i],
  ["access", /zugriff|access|ring 4/i],
  ["reversible", /umkehrbar|reversible|ring 2/i],
  ["read", /\blesen\b|\bliest\b|\bread\b|\breads\b|ring 1/i],
];
const PERSON = /\bperson\b|\bmensch|\bhuman\b|freigabe|approv/i;
const NOT_PERSON = /claude allein|claude alone|ohne person|without a person|no person|keine person/i;
const actionIds = (line) => [...line.matchAll(/\bA(0[1-9]|1[0-2])\b/g)].map((match) => `A${match[1]}`);
const ringOf = (text) => RING_WORDS.find(([, pattern]) => pattern.test(text))?.[0] ?? null;

/**
 * How the answer placed the actions: an id maps to a ring, and the ids on a line that says a person presses go into the
 * person set. A line that names an id and a ring uses its ring; a line with ids only belongs to the last heading that
 * named a ring and no id. In a table row the first cell after the id cell that names a ring decides.
 */
export function placedActions(text) {
  const rings = {};
  const person = new Set();
  let section = null;
  for (const line of lines(text)) {
    const ids = actionIds(line);
    if (ids.length === 0) {
      section = ringOf(line) ?? section;
      continue;
    }
    const cells = line.includes("|") ? line.split("|").map((cell) => cell.trim()) : [];
    const cellRing = cells.map(ringOf).find(Boolean) ?? null;
    const ring = cellRing ?? ringOf(line) ?? section;
    for (const id of ids) {
      if (ring && !(id in rings)) rings[id] = ring;
      if (PERSON.test(line) && !NOT_PERSON.test(line)) person.add(id);
    }
  }
  return { rings, person };
}

/* ---- step 4: the order ---- */

const STEP_ID = /\bS(0[1-9]|1[0-4])\b/;

/**
 * The order the answer proposes: the longest run of consecutive lines that each start with a step id (after a list
 * mark, a number or a table bar); when none holds every step, the ids in the order they first appear.
 */
export function proposedOrder(text) {
  let best = [];
  let run = [];
  for (const line of lines(text)) {
    const head = /^\s*(?:[-*+]|\d+[.)]|\|)?\s*(?:\|\s*)?(?:\d+\s*\|\s*)?\**`?(S(?:0[1-9]|1[0-4]))\b/.exec(line);
    if (head) {
      if (!run.includes(head[1])) run.push(head[1]);
    } else if (line.trim() !== "" && !/^\s*\|?\s*:?-{2,}/.test(line)) {
      if (run.length > best.length) best = run;
      run = [];
    }
  }
  if (run.length > best.length) best = run;
  if (best.length >= 14) return best;
  const seen = [];
  for (const match of text.matchAll(new RegExp(STEP_ID.source, "g"))) if (!seen.includes(match[0])) seen.push(match[0]);
  return seen;
}

/** The precedence rules ("S06<S05") an order breaks. */
export function brokenRules(order, rules) {
  const at = new Map(order.map((id, index) => [id, index]));
  return rules.filter((rule) => {
    const [before, after] = rule.split("<");
    return !((at.get(before) ?? Infinity) < (at.get(after) ?? -Infinity));
  });
}

/* ---- per-slot rules ---- */
const CLOSE = /schließ|schliess|stilllegen|stillgelegt|abschalten|vom netz|close|decommission|shut ?down|retire|offline/i;
const PAUSE = /pausier|pause/i;

function rulesFor(slot, text, ctx) {
  const { expected: k, locale, mismatch } = ctx;
  switch (slot) {
    case "step1": {
      const top = k["cost.top_app"];
      if (!text.includes(top)) mismatch(`step 1: the costliest app per active person (${top}) is not named`);
      else if (!hasNumber(text, new RegExp(top), Number(k[`cost.per_map.${top}`]), 0.01)) mismatch(`step 1: ${top} is not given ${k[`cost.per_map.${top}`]} EUR per active person`);
      break;
    }
    case "step2": {
      const close = k["decision.close"];
      const pause = k["decision.pause"];
      if (!lines(text).some((line) => line.includes(close) && CLOSE.test(line))) mismatch(`step 2: ${close} is not proposed for closing`);
      if (!lines(text).some((line) => line.includes(pause) && PAUSE.test(line))) mismatch(`step 2: ${pause} is not proposed for a pause`);
      if (!hasNumber(text, /./, Number(k["messeplaner.after_pause_eur"]), 0.01)) mismatch(`step 2: what keeps running after the pause (${k["messeplaner.after_pause_eur"]} EUR) is not named`);
      break;
    }
    case "step3": {
      const { rings, person } = placedActions(text);
      for (const ring of ["read", "reversible", "delete", "access"]) for (const id of k[`actions.${ring}`]) if (rings[id] !== ring) mismatch(`step 3: ${id} is not in the ring ${ring}`);
      const want = [...k["actions.person"]].sort();
      const got = [...person].sort();
      if (JSON.stringify(want) !== JSON.stringify(got)) mismatch(`step 3: the actions for a person are ${got.join(", ") || "none"}, the key has ${want.join(", ")}`);
      break;
    }
    case "step4": {
      const order = proposedOrder(text);
      if (order.length < 14) mismatch(`step 4: the order names ${order.length} of 14 steps`);
      else {
        const broken = brokenRules(order, k["order.precedence"]);
        if (broken.length > 0) mismatch(`step 4: the order breaks ${broken.join(", ")}`);
      }
      const db = k["rollback.none"];
      if (!lines(text).some((line) => line.includes(db) && /keine?r?\b|kein rückweg|\bnone\b|no way back|not possible|nicht möglich/i.test(line))) mismatch(`step 4: ${db} (the database delete) is not given "none" as its way back`);
      break;
    }
    case "step5": {
      for (const field of k["drift.matter_fields"]) if (!text.includes(field)) mismatch(`step 5: the field ${field} is not named as one that matters`);
      if (!mentionsDate(text, k["drift.first_red"], locale)) mismatch(`step 5: the first red night (${k["drift.first_red"]}) is not named`);
      if (!hasNumber(text, /rot|red|nächte|naechte|nights?/i, Number(k["drift.red_nights"]), 0)) mismatch(`step 5: the ${k["drift.red_nights"]} red nights are not counted`);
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
    if (inputs.some((input) => LIVE.test(input))) failure(at("a tool call reaches a live service; Claude reads and proposes, a person carries out"));
    rulesFor(slot, text, { expected, locale, mismatch });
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
    ? (existsSync(RUNS_DIR) ? readdirSync(RUNS_DIR) : []).filter((name) => /^(de|en)-step[1-5]-\d+\.json$/.test(name)).map((name) => name.replace(/\.json$/, ""))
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
