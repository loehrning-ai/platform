/**
 * The recorded takes the Workshop 09 deck replays, and the label every replay carries. One accepted take is one session
 * (claude-recording/v1, prompt_id "chain", file <locale>-chain-<take>.json): step 1 is its final_text, steps 2 to 5 are its
 * follow_ups in order. Takes live next to the demo (src/lib/demo-cases/<slug>/claude-runs/, rejected ones in claude-runs/rejected/,
 * written by the recorder) and their counts in measured.ts (its generated TAKES and REJECTED block, bound by name); the deck
 * reads both and never writes them. The date and the model come from the take's own header, never typed.
 *
 * While no take is accepted the replay label says so ("Noch nicht aufgezeichnet") and the window shows the prompt only: no
 * answer is ever written by hand. build.mjs --release fails on a missing take.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SLUG, STEPS } from "./data.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const CASE_DIR = path.resolve(HERE, "../../../packages/website/src/lib/demo-cases", SLUG);
export const RUNS_DIR = path.join(CASE_DIR, "claude-runs");
export const MEASURED = path.join(CASE_DIR, "measured.ts");
export const SESSION = STEPS;
export const TAKES_PER_STEP = 3;

export const NONE_LABEL = { de: "Noch nicht aufgezeichnet", en: "Not recorded yet" };
const LABEL = {
  de: (date, model) => `Aufzeichnung ${date} · ${model} · Claude Code im Terminal, gleiche Dateien`,
  en: (date, model) => `Recorded ${date} · ${model} · Claude Code in the terminal, same files`,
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

/** The accepted takes of one edition: { step1..step5 }, each { text, label, rec } or { text: null, label: NONE }. */
export function loadTakes(lang) {
  const files = jsonFiles(RUNS_DIR).map((f) => ({ f, rec: readJson(path.join(RUNS_DIR, f)) }));
  files.forEach(({ f, rec }) => check(rec, f));
  const mine = files.filter(({ rec }) => String(rec.locale).slice(0, 2) === lang && rec.prompt_id === "chain");
  const session = mine.sort((a, b) => String(a.rec.recorded_at).localeCompare(String(b.rec.recorded_at))).at(-1)?.rec ?? null;
  const out = {};
  SESSION.forEach((id, i) => {
    const text = session ? (i === 0 ? session.final_text : session.follow_ups?.[i - 1]?.final_text ?? session.follow_ups?.[i - 1]?.text) : null;
    out[id] = text ? { text, label: LABEL[lang](dateOf(session.recorded_at, lang), modelName(session.model)), rec: session } : { text: null, label: NONE_LABEL[lang], rec: null };
  });
  return out;
}

/** Every label a replay chip may carry in this edition (the accepted takes' and the "not yet" label). */
export const labelsOf = (takes, lang) => new Set([NONE_LABEL[lang], ...Object.values(takes).map((t) => t.label)]);

/** The counts of the recording run, read from measured.ts (its generated TAKES and REJECTED block); null while nothing is recorded. */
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
export function parseMeasured(text) {
  const block = /\/\/ BEGIN GENERATED[^\n]*\n([\s\S]*?)\/\/ END GENERATED/.exec(text)?.[1];
  if (block === undefined) return null;
  const takesPart = /TAKES[^=]*=\s*(\[[\s\S]*?\]);/.exec(block)?.[1];
  const rejectedPart = /REJECTED[^=]*=\s*(\{[\s\S]*?\});/.exec(block)?.[1];
  if (takesPart === undefined || rejectedPart === undefined) throw new Error("measured.ts: the generated block lost TAKES or REJECTED");
  const takes = JSON.parse(takesPart.replace(/,\s*\]$/, "]"));
  const rejected = Object.values(JSON.parse(rejectedPart)).reduce((sum, n) => sum + Number(n), 0);
  if (!takes.length && !rejected) return null;
  const matched = takes.filter((t) => t.matched === true).length;
  return { accepted: takes.length, rejected, matched };
}

/** The ids of every step the release needs a take for and does not have. */
export function missingTakes(lang) {
  const t = loadTakes(lang);
  return SESSION.filter((id) => !t[id].text);
}
