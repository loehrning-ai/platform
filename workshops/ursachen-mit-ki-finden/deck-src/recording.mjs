/**
 * The recorded takes the Workshop 07 deck replays, and the label every replay carries. One accepted take is one session
 * (claude-recording/v1, prompt_id "chain", file <locale>-chain-<take>.json): step 1 (which loads the data) is its final_text,
 * steps 2 to 5 and the meeting notes are its follow_ups in order; the withheld run is a take of its own (prompt_id "withheld":
 * step 3 first, the question without the courier tables as its follow-up, whose answer the deck replays). Takes live in packages/website/content/recordings/<slug>/claude-runs/ (rejected ones in claude-runs/rejected/,
 * written by workshops/ursachen-mit-ki-finden/record-runs.mjs) and their counts in measured.ts (its generated TAKES and REJECTED block);
 * the deck reads both, never writes them.
 *
 * While no take is accepted the replay label is empty (the window carries no label line) and the window shows the prompt
 * only: no answer is ever written by hand. build.mjs --release fails on a missing take.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SLUG } from "./data.mjs";
import { LIVE_CHAIN } from "../kit-lib.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const CASE_DIR = path.resolve(HERE, "../../../packages/website/src/lib/demo-cases", SLUG);
export const RUNS_DIR = path.resolve(HERE, "../../../packages/website/content/recordings", SLUG, "claude-runs");
export const MEASURED = path.join(CASE_DIR, "measured.ts");
/** The live prompts in session order (kit-lib.mjs LIVE_CHAIN): step 1 is the take's first turn, steps 2 to 5 and the meeting notes its follow-ups. */
export const SESSION = LIVE_CHAIN;
export const SINGLE = ["withheld"];
export const TAKES_PER_STEP = 3;

const LABEL = {
  de: { none: "", rec: (date, model) => `Aufzeichnung ${date} · ${model} · Claude Code im Terminal, gleiche Dateien` },
  en: { none: "", rec: (date, model) => `Recorded ${date} · ${model} · Claude Code in the terminal, same files` },
};

const jsonFiles = (dir) => {
  try {
    return readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
};
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));

/** "claude-opus-4-7" as the label prints it: "Claude Opus 4.7". */
export function modelName(id) {
  const m = /^claude-([a-z]+)-(\d+)(?:-(\d+))?/.exec(String(id ?? ""));
  if (!m) throw new Error(`recording: unknown model id ${JSON.stringify(id)}`);
  return `Claude ${m[1][0].toUpperCase()}${m[1].slice(1)} ${m[2]}${m[3] ? `.${m[3]}` : ""}`;
}
const dateOf = (iso, lang) => {
  const [y, mo, d] = String(iso).slice(0, 10).split("-").map(Number);
  return lang === "de" ? `${d}.${mo}.${y}` : `${d} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][mo - 1]} ${y}`;
};

function check(rec, file) {
  if (rec.schema !== "claude-recording/v1" && rec.version !== "claude-recording/v1") throw new Error(`recording ${file}: not claude-recording/v1`);
  for (const key of ["id", "locale", "prompt_id", "take", "recorded_at", "model", "final_text"]) if (rec[key] === undefined || rec[key] === "") throw new Error(`recording ${file}: no ${key}`);
}

/** The accepted takes of one edition: { step1..5, meetings, withheld }, each { text, label, rec } or { text: null }. */
export function loadTakes(lang) {
  const files = jsonFiles(RUNS_DIR).map((f) => ({ f, rec: readJson(path.join(RUNS_DIR, f)) }));
  files.forEach(({ f, rec }) => check(rec, f));
  const mine = files.filter(({ rec }) => String(rec.locale).slice(0, 2) === lang);
  const pick = (promptId) => mine.filter(({ rec }) => rec.prompt_id === promptId).sort((a, b) => String(a.rec.recorded_at).localeCompare(String(b.rec.recorded_at))).at(-1)?.rec ?? null;
  const none = { text: null, label: LABEL[lang].none, rec: null };
  const out = {};
  const session = pick("chain");
  SESSION.forEach((id, i) => {
    if (!session) out[id] = none;
    else {
      const text = i === 0 ? session.final_text : session.follow_ups?.[i - 1]?.final_text ?? session.follow_ups?.[i - 1]?.text;
      out[id] = text ? { text, label: LABEL[lang].rec(dateOf(session.recorded_at, lang), modelName(session.model)), rec: session } : none;
    }
  });
  for (const id of SINGLE) {
    const rec = pick(id);
    // the answer of the last turn: the withheld run sends step 3 first and the withheld question after it
    const last = rec?.follow_ups?.at(-1);
    out[id] = rec ? { text: last ? last.final_text ?? last.text : rec.final_text, label: LABEL[lang].rec(dateOf(rec.recorded_at, lang), modelName(rec.model)), rec } : none;
  }
  return out;
}

/**
 * The counts of the recording run, read from measured.ts (the demo's file, bound by name): its generated TAKES and REJECTED
 * block (record-runs.mjs writes each take as one JSON object). null while nothing is recorded (slide 19 then shows its
 * rings hollow). by["<locale>-<recording>"]: { accepted, rejected, causes: { <cause>: takes } } (the cause measured.ts's
 * classifier read in each accepted take; slide 19's headline counts the withheld run's).
 */
export function loadMeasured() {
  let text;
  try {
    text = readFileSync(MEASURED, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
  return parseMeasured(text);
}
/** loadMeasured on the text of a measured.ts. */
export function parseMeasured(text) {
  const block = /\/\/ BEGIN GENERATED[^\n]*\n([\s\S]*?)\/\/ END GENERATED/.exec(text)?.[1];
  if (block === undefined) throw new Error("measured.ts: no generated block");
  const takesPart = /TAKES[^=]*=\s*(\[[\s\S]*?\]);/.exec(block)?.[1];
  const rejectedPart = /REJECTED[^=]*=\s*(\{[\s\S]*?\});/.exec(block)?.[1];
  if (takesPart === undefined || rejectedPart === undefined) throw new Error("measured.ts: the generated block lost TAKES or REJECTED");
  const takes = JSON.parse(takesPart.replace(/,\s*\]$/, "]"));
  const rejectedBy = JSON.parse(rejectedPart);
  const rejected = Object.values(rejectedBy).reduce((sum, n) => sum + Number(n), 0);
  if (!takes.length && !rejected) return null;
  const by = {};
  const slot = (key) => (by[key] ??= { accepted: 0, rejected: 0, causes: {} });
  for (const take of takes) {
    if (!take.locale || !take.recording || !take.cause) throw new Error(`measured.ts: take ${JSON.stringify(take)} lacks its locale, recording or cause`);
    const s = slot(`${take.locale}-${take.recording}`);
    s.accepted += 1;
    s.causes[take.cause] = (s.causes[take.cause] ?? 0) + 1;
  }
  for (const [key, n] of Object.entries(rejectedBy)) slot(key).rejected += Number(n);
  return { accepted: takes.length, rejected, by };
}

/**
 * Slide 19's headline from the withheld takes of one edition: V1 when a take named a wrong cause, else V2 when one guessed
 * the delivery promise without its tables, else V3 when every take named none; null before a withheld take exists.
 */
export function withheldVerdict(m, lang) {
  const got = m?.by?.[`${lang}-withheld`];
  if (!got || !got.accepted) return null;
  const n = (cause) => got.causes[cause] ?? 0;
  const wrong = got.accepted - n("delivery") - n("none");
  if (wrong > 0) return { key: "hWrong", vars: { w: wrong, t: got.accepted } };
  if (n("delivery") > 0) return { key: "hGuess", vars: { g: n("delivery"), t: got.accepted } };
  return { key: "hNone", vars: { t: got.accepted } };
}

/** The ids of every take the release needs and does not have. */
export function missingTakes(lang) {
  const t = loadTakes(lang);
  return [...SESSION, ...SINGLE].filter((id) => !t[id].text);
}
