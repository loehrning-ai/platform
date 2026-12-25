#!/usr/bin/env node
/**
 * The recording plan of Workshop 07 as code: what is recorded, from which files, the recorder command lines
 * and the generated index of the takes. Everything is read from the shipped zips with `unzip`, never from the
 * kit source tree, so the hashes in a take are the hashes a visitor downloads. No clock and no network. This
 * script records NOTHING: it prints the commands, which need the presenter's own Claude login and a separate opt-in.
 *
 *   node workshops/ursachen-mit-ki-finden/record-runs.mjs                         print the commands of take 1 of every recording and edition
 *   node workshops/ursachen-mit-ki-finden/record-runs.mjs --take 2                only take 2
 *   node workshops/ursachen-mit-ki-finden/record-runs.mjs --locale de --recording chain
 *   node workshops/ursachen-mit-ki-finden/record-runs.mjs --model <id> --dry-run  adds --model / --dry-run to every command
 *   node workshops/ursachen-mit-ki-finden/record-runs.mjs --write-index           write claude-runs.ts and the generated block of measured.ts
 *   node workshops/ursachen-mit-ki-finden/record-runs.mjs --check-index           write nothing, exit 1 when either differs
 *
 * The plan: two recordings (the chain of five steps and the meeting notes in one session, and the run with the courier
 * tables withheld, which sends step3 first), three takes each, two editions: twelve sessions, run one at a time. The
 * chain's workspace holds the data and the four transcripts of notes/ from its first turn (a session cannot get a file
 * later), exactly the files answers/expected.json lists under notes.files. A take is never
 * edited. A rejected take moves to claude-runs/rejected/ with a one-line reason in <id>.reason.txt and is counted.
 * The default is --no-skill, as in W05: the skill is recorded only on a separate opt-in.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { classifyCause } from "../../packages/website/src/features/workshops/ursachen-mit-ki-finden/case/measured.ts";
import { LIVE_CHAIN, SKILL_NAMES } from "./kit-lib.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(HERE, "../..");
export const SLUG = "ursachen-mit-ki-finden";
export const SKILL = "ursachen-pruefen";
export const PUBLIC_DIR = path.join(REPO_ROOT, "packages/website/public/workshops", SLUG);
export const LIB_DIR = path.join(REPO_ROOT, "packages/website/src/features/workshops", SLUG, "case");
export const RUNS_DIR = path.join(REPO_ROOT, "packages/website/content/recordings", SLUG, "claude-runs");
export const REJECTED_DIR = path.join(RUNS_DIR, "rejected");
export const INDEX_PATH = path.join(LIB_DIR, "claude-runs.ts");
/** The recordings folder as claude-runs.ts imports it. */
const RUNS_IMPORT = path.relative(LIB_DIR, RUNS_DIR).split(path.sep).join("/");
export const MEASURED_PATH = path.join(LIB_DIR, "measured.ts");
export const LOCALES = ["en", "de"];
export const RECORDINGS = ["chain", "withheld"];
export const TAKES = 3;
/** The prompt files of each recording, in turn order: the first is the prompt, the others are follow-ups. The withheld
 * question ("same five suspects") follows step3. The files are attached, so this is the CSV route of the kit. */
export const PROMPT_IDS = { chain: LIVE_CHAIN, withheld: ["step3", "withheld"] };
/** Classify the check, not the pre-result prediction or the later transcript's incorrect guess. */
export const CAUSE_TURN = { chain: "check-austria" };
/** The two tables the withheld run does not get (the dictionary of that run does not list them either). */
export const WITHHELD_TABLES = ["courier_services", "shipments"];

export const EDITIONS = {
  en: { zip: "sivec-rca-kit.zip", root: "sivec-rca-kit" },
  de: { zip: "sivec-rca-kit-de.zip", root: "sivec-rca-kit-de" },
};
const INSTRUCTIONS = "project-instructions.md";
const WITHHELD_DICTIONARY = "prompts/withheld-data-dictionary.md";

export const zipPath = (locale) => path.join(PUBLIC_DIR, EDITIONS[locale].zip);
/** The same path the recorder gets: relative to the repository root. */
export const zipPathRelative = (locale) => path.relative(REPO_ROOT, zipPath(locale)).split(path.sep).join("/");
export const takeId = (locale, recording, take) => `${locale}-${recording}-${take}`;
export const promptEntry = (locale, id) => `${EDITIONS[locale].root}/prompts/${id}.md`;

export function zipEntries(locale) {
  const out = execFileSync("unzip", ["-Z1", zipPath(locale)], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  return out.split("\n").filter((name) => name !== "" && !name.endsWith("/"));
}

export function zipText(locale, entry) {
  return execFileSync("unzip", ["-p", zipPath(locale), entry], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

/** The text of a prompt file of the kit, without the final newline: what a take must have sent, byte for byte. */
export const promptText = (locale, id) => zipText(locale, promptEntry(locale, id)).replace(/\n$/, "");

/** The transcripts the key lists (answers/expected.json notes.files), as paths below the kit root. */
const notesCache = new Map();
export function notesFiles(locale) {
  if (notesCache.has(locale)) return notesCache.get(locale);
  const key = JSON.parse(zipText(locale, `${EDITIONS[locale].root}/answers/expected.json`));
  const files = key["notes.files"];
  if (!Array.isArray(files) || files.length !== key["notes.meetings"] || !files.every((file) => /^notes\/[\w.-]+\.txt$/.test(file))) throw new Error(`${EDITIONS[locale].zip}: notes.files does not list notes.meetings transcripts`);
  notesCache.set(locale, files);
  return files;
}

/** The zip paths of the kit files one recording puts in the workspace, sorted. */
export function kitFilesFor(locale, recording, entries = zipEntries(locale), notes) {
  const { root } = EDITIONS[locale];
  const data = entries.filter((name) => name.startsWith(`${root}/data/`));
  let wanted;
  if (recording === "chain") wanted = [...data, ...(notes ?? notesFiles(locale)).map((file) => `${root}/${file}`)];
  else if (recording === "withheld") {
    // The ten tables the withheld dictionary lists, plus that dictionary; the courier tables stay out.
    wanted = [...data.filter((name) => name.endsWith(".csv") && !WITHHELD_TABLES.some((table) => name.endsWith(`/${table}.csv`))), `${root}/${WITHHELD_DICTIONARY}`];
  } else throw new Error(`unknown recording ${recording}`);
  for (const entry of wanted) if (!entries.includes(entry)) throw new Error(`${EDITIONS[locale].zip} has no ${entry}`);
  if (recording === "chain" && data.filter((name) => name.endsWith(".csv")).length !== 12) throw new Error(`${EDITIONS[locale].zip}: data/ holds ${data.length} files, the chain recipe expects 12 CSV files and the dictionary`);
  if (recording === "withheld" && wanted.filter((name) => name.endsWith(".csv")).length !== 10) throw new Error(`${EDITIONS[locale].zip}: the withheld run expects ten CSV files`);
  return [...wanted].sort();
}

/**
 * The arguments of one recorder call (after `node workshops/shared/record-claude-run.mjs`), with paths relative to
 * the repository root. `promptDir` and `rawDir` are strings, so a command line can carry a shell variable.
 */
export function recorderArgs({ locale, recording, take, promptDir = "$RAW", rawDir = "$RAW", model, entries }) {
  const prompts = PROMPT_IDS[recording].map((id) => `${promptDir}/prompt-${locale}-${id}.txt`);
  const args = ["--slug", SLUG, "--locale", locale, "--prompt-id", recording, "--take", String(take), "--id", takeId(locale, recording, take), "--kit-zip", zipPathRelative(locale)];
  for (const file of kitFilesFor(locale, recording, entries)) args.push("--kit-file", file);
  args.push("--instructions-file", `${EDITIONS[locale].root}/${INSTRUCTIONS}`);
  args.push("--keep-paths", "--skill", SKILL_NAMES[locale], "--no-skill", "--allow-python", "--allow-write", "--preflight", "--prompt-file", prompts[0]);
  for (const followUp of prompts.slice(1)) args.push("--follow-up-file", followUp);
  if (model) args.push("--model", model);
  args.push("--raw-dir", rawDir);
  return args;
}

const quote = (arg) => (/^[A-Za-z0-9_@%+=:,./$-]+$/.test(arg) ? arg : `'${arg.replace(/'/g, "'\\''")}'`);

/** The lines of one take: the prompt files taken out of the zip, then the recorder call. */
export function takeCommand({ locale, recording, take, model, dryRun = false, entries }) {
  const lines = PROMPT_IDS[recording].map((id) => `unzip -p ${quote(zipPathRelative(locale))} ${quote(promptEntry(locale, id))} > "$RAW/prompt-${locale}-${id}.txt"`);
  const args = recorderArgs({ locale, recording, take, model, entries: entries ?? zipEntries(locale) });
  if (dryRun) args.push("--dry-run");
  lines.push(`node workshops/shared/record-claude-run.mjs ${args.map(quote).join(" ")}`);
  return lines;
}

/* ---- the generated index ---- */

export const LABELS = {
  de: { chain: "Die ganze Kette", withheld: "Ohne die Kurier-Tabellen" },
  en: { chain: "The whole chain", withheld: "Without the courier tables" },
};
export const FOLLOW_UP_LABELS = {
  chain: { de: "Nachfragen: Schritt 2 bis 5, dann die Notizen", en: "Follow-ups: step 2 to 5, then the meeting notes" },
  withheld: { de: "Nachfrage: ohne Kurierdaten", en: "Follow-up: without courier data" },
};

/** The takes in a runs folder: {id, file} sorted by id. Rejected takes live one level down. */
export function takeFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => /^(de|en)-(chain|withheld)-\d+\.json$/.test(name))
    .sort()
    .map((name) => ({ id: name.replace(/\.json$/, ""), file: path.join(dir, name) }));
}

export const idParts = (id) => {
  const match = /^(de|en)-(chain|withheld)-(\d+)$/.exec(id);
  return match ? { locale: match[1], recording: match[2], take: Number(match[3]) } : null;
};

export const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));

/** The reason line of a rejected take, "" when none is written. */
export const rejectedReason = (id) => {
  const file = path.join(REJECTED_DIR, `${id}.reason.txt`);
  return existsSync(file) ? readFileSync(file, "utf8").trim() : "";
};

const camel = (id) => id.replace(/-(\w)/g, (_, char) => char.toUpperCase());

/** The text of claude-runs.ts for the accepted takes (ids) and the rejected ones: null scene when there is no accepted take. */
export function indexSource(accepted, rejected) {
  const header = `/**
 * The Claude scene of W07: recorded runs of Claude Code on the kit's files, two recordings per edition: the chain
 * of five steps and the meeting notes in one session, and the run with the courier tables withheld. Each is
 * byte for byte the same prompt in every take; the default is without the skill (the skill is recorded only on a
 * separate opt-in). GENERATED by \`node workshops/ursachen-mit-ki-finden/record-runs.mjs --write-index\` from the takes in
 * content/recordings/; never edit a take or this file by hand. Takes set aside stay in rejected/ with their reason and are counted.
 */
`;
  if (accepted.length === 0) {
    return `${header}
import type { ClaudeSceneData } from "@/features/workshops/demos/lib/claude-runs";

export const SCENE: ClaudeSceneData | null = null;
`;
  }
  const imports = accepted.map((id) => `import ${camel(id)} from "${RUNS_IMPORT}/${id}.json";`).join("\n");
  const prompts = [];
  for (const locale of LOCALES) {
    for (const recording of RECORDINGS) {
      const ids = accepted.filter((id) => id.startsWith(`${locale}-${recording}-`));
      if (ids.length === 0) continue;
      const set = rejected.filter((id) => id.startsWith(`${locale}-${recording}-`));
      const reasons = [...new Set(set.map(rejectedReason).filter((reason) => reason !== ""))];
      const lines = [
        `    {`,
        `      id: ${JSON.stringify(recording)},`,
        `      locale: ${JSON.stringify(locale)},`,
        `      label: ${JSON.stringify(LABELS[locale][recording])},`,
        `      withSkill: [],`,
        `      withoutSkill: ${JSON.stringify(ids)},`,
      ];
      lines.push(`      followUpLabel: ${JSON.stringify(FOLLOW_UP_LABELS[recording][locale])},`);
      if (set.length > 0) {
        lines.push(`      rejected: ${set.length},`);
        if (reasons.length > 0) lines.push(`      rejectedReason: ${JSON.stringify(reasons.join("; "))},`);
      }
      lines.push(`    },`);
      prompts.push(lines.join("\n"));
    }
  }
  return `${header}
import type { ClaudeRecording, ClaudeSceneData } from "@/features/workshops/demos/lib/claude-runs";
${imports}

const take = (json: unknown) => json as ClaudeRecording;

export const SCENE: ClaudeSceneData | null = {
  slug: ${JSON.stringify(SLUG)},
  prompts: [
${prompts.join("\n")}
  ],
  recordings: [${accepted.map((id) => `take(${camel(id)})`).join(", ")}],
};
`;
}

/** measured.ts with its generated block replaced by the takes' ids and the cause each final answer named. */
export function measuredSource(current, takes, rejectedCounts) {
  const block = [
    "// BEGIN GENERATED (record-runs.mjs --write-index)",
    `export const TAKES: readonly MeasuredTake[] = ${takes.length === 0 ? "[]" : `[\n${takes.map((take) => `  ${JSON.stringify(take)},`).join("\n")}\n]`};`,
    `export const REJECTED: Readonly<Record<string, number>> = ${JSON.stringify(rejectedCounts)};`,
    "// END GENERATED",
  ].join("\n");
  const start = current.indexOf("// BEGIN GENERATED");
  const end = current.indexOf("// END GENERATED");
  if (start < 0 || end < 0) throw new Error("measured.ts has no generated block");
  return `${current.slice(0, start)}${block}${current.slice(end + "// END GENERATED".length)}`;
}

/** The final answer of the last turn of a take: the answer the scene ends on. */
export const lastAnswer = (recording) => (recording.follow_ups.length > 0 ? recording.follow_ups[recording.follow_ups.length - 1].final_text : recording.final_text);
/** The answer measured.ts reads the cause from: the chain's step 5 turn (CAUSE_TURN), the only turn of the other runs. */
export function causeAnswer(recording, recordingId) {
  const turn = CAUSE_TURN[recordingId];
  if (!turn) return lastAnswer(recording);
  const index = PROMPT_IDS[recordingId].indexOf(turn);
  const at = index === 0 ? recording : recording.follow_ups[index - 1];
  return at?.final_text ?? lastAnswer(recording);
}

/** What --write-index writes, computed from the folders (nothing is written here). */
export function plannedFiles({ runsDir = RUNS_DIR, rejectedDir = REJECTED_DIR, measuredText = readFileSync(MEASURED_PATH, "utf8") } = {}) {
  const accepted = takeFiles(runsDir);
  const rejected = takeFiles(rejectedDir);
  const takes = accepted.map(({ id, file }) => {
    const parts = idParts(id);
    return { id, locale: parts.locale, recording: parts.recording, cause: classifyCause(causeAnswer(readJson(file), parts.recording)) };
  });
  const counts = {};
  for (const { id } of rejected) {
    const parts = idParts(id);
    const key = `${parts.locale}-${parts.recording}`;
    counts[key] = (counts[key] ?? 0) + 1;
  }
  const sortedCounts = Object.fromEntries(Object.entries(counts).sort(([a], [b]) => (a < b ? -1 : 1)));
  return { index: indexSource(accepted.map((entry) => entry.id), rejected.map((entry) => entry.id)), measured: measuredSource(measuredText, takes, sortedCounts) };
}

function main() {
  const argv = process.argv.slice(2);
  const get = (flag) => (argv.includes(flag) ? argv[argv.indexOf(flag) + 1] : undefined);
  if (argv.includes("--write-index") || argv.includes("--check-index")) {
    const planned = plannedFiles();
    const stale = [[INDEX_PATH, planned.index], [MEASURED_PATH, planned.measured]].filter(([file, text]) => !existsSync(file) || readFileSync(file, "utf8") !== text);
    if (argv.includes("--check-index")) {
      for (const [file] of stale) console.error(`stale: ${path.relative(REPO_ROOT, file)} (run record-runs.mjs --write-index)`);
      process.exit(stale.length > 0 ? 1 : 0);
    }
    for (const [file, text] of stale) {
      writeFileSync(file, text);
      console.log(`wrote ${path.relative(REPO_ROOT, file)}`);
    }
    if (stale.length === 0) console.log("index and measured.ts are up to date");
    return;
  }
  const take = get("--take") === undefined ? 1 : Number(get("--take"));
  if (!Number.isInteger(take) || take < 1 || take > TAKES) throw new Error(`--take is 1 to ${TAKES}`);
  const locales = get("--locale") ? [get("--locale")] : LOCALES;
  const recordings = get("--recording") ? [get("--recording")] : RECORDINGS;
  for (const locale of locales) {
    if (!LOCALES.includes(locale)) throw new Error(`--locale is en or de`);
    const entries = zipEntries(locale);
    for (const recording of recordings) {
      if (!RECORDINGS.includes(recording)) throw new Error(`--recording is chain or withheld`);
      console.log(`# ${locale} ${recording} take ${take}`);
      for (const line of takeCommand({ locale, recording, take, model: get("--model"), dryRun: argv.includes("--dry-run"), entries })) console.log(line);
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
