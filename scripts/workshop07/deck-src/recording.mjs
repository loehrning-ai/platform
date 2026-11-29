/**
 * The recorded takes the Workshop 07 deck replays, and the label every replay carries. One accepted take is one session
 * (claude-recording/v1, prompt_id "chain", file <locale>-chain-<take>.json): the setup prompt is its final_text, steps 1 to 5
 * are its follow_ups in order; the withheld run and the connector run are takes of their own (prompt_id "withheld",
 * "connector"). Takes live next to the demo (src/lib/demo-cases/<slug>/claude-runs/, rejected ones in claude-runs/rejected/,
 * written by scripts/workshop07/record-runs.mjs) and their counts in measured.ts (its generated TAKES and REJECTED block);
 * the deck reads both, never writes them.
 *
 * While no take is accepted the replay label reads "Noch nicht aufgezeichnet" / "Not recorded yet" and the window shows the
 * prompt only: no answer is ever written by hand. build.mjs --release fails on a missing take.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SLUG } from "./data.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const CASE_DIR = path.resolve(HERE, "../../../packages/website/src/lib/demo-cases", SLUG);
export const RUNS_DIR = path.join(CASE_DIR, "claude-runs");
export const MEASURED = path.join(CASE_DIR, "measured.ts");
/** The live prompts in session order: setup is the take's first turn, steps 1 to 5 its follow-ups. */
export const SESSION = ["setup", "step1", "step2", "step3", "step4", "step5"];
export const SINGLE = ["withheld", "connector"];
export const TAKES_PER_STEP = 3;

const LABEL = {
  de: { none: "Noch nicht aufgezeichnet", rec: (date, model) => `Aufzeichnung ${date} · ${model} · Claude Code im Terminal, gleiche Dateien` },
  en: { none: "Not recorded yet", rec: (date, model) => `Recorded ${date} · ${model} · Claude Code in the terminal, same files` },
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

/** The accepted takes of one edition: { setup, step1..5, withheld, connector }, each { text, label, rec } or { text: null }. */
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
    out[id] = rec ? { text: rec.final_text, label: LABEL[lang].rec(dateOf(rec.recorded_at, lang), modelName(rec.model)), rec } : none;
  }
  return out;
}

/**
 * The counts of the recording run, read from measured.ts (the demo's file, bound by name): its generated TAKES and REJECTED
 * block. null while nothing is recorded (slide 17 then shows its pre-recording form).
 */
export function loadMeasured() {
  let text;
  try {
    text = readFileSync(MEASURED, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
  const block = /\/\/ BEGIN GENERATED[^\n]*\n([\s\S]*?)\/\/ END GENERATED/.exec(text)?.[1];
  if (block === undefined) throw new Error("measured.ts: no generated block");
  const takes = [...block.matchAll(/recording:\s*"(\w+)"/g)].length;
  const rejectedBy = [...block.matchAll(/"([a-z]{2}-\w+)":\s*(\d+)/g)];
  const rejected = rejectedBy.reduce((sum, m) => sum + Number(m[2]), 0);
  if (!takes && !rejected) return null;
  // per "<locale>-<recording>": the accepted takes (one object literal each) and the rejected count, for slide 17's rings
  const by = {};
  const slot = (key) => (by[key] ??= { accepted: 0, rejected: 0 });
  for (const [obj] of block.matchAll(/\{[^{}]*\}/g)) {
    const loc = /locale:\s*"(\w+)"/.exec(obj)?.[1], rec = /recording:\s*"(\w+)"/.exec(obj)?.[1];
    if (loc && rec) slot(`${loc}-${rec}`).accepted += 1;
  }
  for (const [, key, n] of rejectedBy) slot(key).rejected += Number(n);
  return { accepted: takes, rejected, by };
}

/** The ids of every take the release needs and does not have. */
export function missingTakes(lang) {
  const t = loadTakes(lang);
  return [...SESSION, ...SINGLE].filter((id) => !t[id].text);
}
