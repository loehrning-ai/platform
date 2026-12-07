#!/usr/bin/env node
/**
 * The recording plan of Workshop 09 as code: what is recorded, from which files, the recorder command lines and the
 * generated index of the takes. Everything is read from the shipped zips with `unzip`, never from the kit source tree,
 * so the hashes in a take are the hashes a visitor downloads. No clock and no network. This script records NOTHING: it
 * prints the commands, which need the presenter's own Claude login and a separate opt-in.
 *
 *   node scripts/workshop09/record-runs.mjs                         print the commands of take 1 of every step and edition
 *   node scripts/workshop09/record-runs.mjs --take 2                only take 2
 *   node scripts/workshop09/record-runs.mjs --locale de --step step3
 *   node scripts/workshop09/record-runs.mjs --model <id> --dry-run  adds --model / --dry-run to every command
 *   node scripts/workshop09/record-runs.mjs --no-skill              record without the skill (the default is with it)
 *   node scripts/workshop09/record-runs.mjs --write-index           write claude-runs/index.ts and the generated block of measured.ts
 *   node scripts/workshop09/record-runs.mjs --check-index           write nothing, exit 1 when either differs
 *
 * The plan: five recordings, one per step of the workshop, three takes each, two editions: thirty sessions, run one at a
 * time. Each session sends the step's prompt byte for byte as the kit ships it. The workspace holds every file of
 * workspace/ from the first turn (a session cannot get a file later), exactly as many as answers/expected.json says a chat
 * takes (kit.chat_files), and project-instructions.md is the project's instruction text. Claude reads, calculates and
 * writes proposals; it carries nothing out, and the grader fails a take whose tool calls reach a live service. A take is
 * never edited. A rejected take moves to claude-runs/rejected/ with a one-line reason in <id>.reason.txt and is counted.
 * The default records with the skill of the edition; its digest is checked against the skill folder.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { KITS, SKILL_NAMES, SLUG as KIT_SLUG } from "./kit-lib.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(HERE, "../..");
export const SLUG = KIT_SLUG;
export const PUBLIC_DIR = path.join(REPO_ROOT, "packages/website/public/workshops", SLUG);
export const LIB_DIR = path.join(REPO_ROOT, "packages/website/src/lib/demo-cases", SLUG);
export const SKILLS_DIR = path.join(REPO_ROOT, "packages/website/content/skills");
export const RUNS_DIR = path.join(LIB_DIR, "claude-runs");
export const REJECTED_DIR = path.join(RUNS_DIR, "rejected");
export const INDEX_PATH = path.join(RUNS_DIR, "index.ts");
export const MEASURED_PATH = path.join(LIB_DIR, "measured.ts");
export const LOCALES = ["en", "de"];
export const RECORDINGS = ["step1", "step2", "step3", "step4", "step5"];
export const TAKES = 3;
/** The prompt files of each recording, in turn order: one prompt per step, no follow-up. */
export const PROMPT_IDS = Object.fromEntries(RECORDINGS.map((id) => [id, [id]]));
const ID_PATTERN = /^(de|en)-(step[1-5])-(\d+)$/;

export const EDITIONS = {
  en: { zip: KITS.en.zip, root: KITS.en.name },
  de: { zip: KITS.de.zip, root: KITS.de.name },
};
const INSTRUCTIONS = "project-instructions.md";

export const zipPath = (locale) => path.join(PUBLIC_DIR, EDITIONS[locale].zip);
/** The same path the recorder gets: relative to the repository root. */
export const zipPathRelative = (locale) => path.relative(REPO_ROOT, zipPath(locale)).split(path.sep).join("/");
export const takeId = (locale, recording, take) => `${locale}-${recording}-${take}`;
export const promptEntry = (locale, id) => `${EDITIONS[locale].root}/prompts/${id}.md`;
export const skillDir = (locale) => path.join(SKILLS_DIR, SKILL_NAMES[locale]);

export function zipEntries(locale) {
  const out = execFileSync("unzip", ["-Z1", zipPath(locale)], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  return out.split("\n").filter((name) => name !== "" && !name.endsWith("/"));
}

export function zipText(locale, entry) {
  return execFileSync("unzip", ["-p", zipPath(locale), entry], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

/** The text of a prompt file of the kit, without the final newline: what a take must have sent, byte for byte. */
export const promptText = (locale, id) => zipText(locale, promptEntry(locale, id)).replace(/\n$/, "");

/** The zip paths of the kit files every step puts in the workspace, sorted: every file of workspace/. */
export function kitFilesFor(locale, recording, entries = zipEntries(locale)) {
  if (!RECORDINGS.includes(recording)) throw new Error(`unknown recording ${recording}`);
  const { root } = EDITIONS[locale];
  const wanted = entries.filter((name) => name.startsWith(`${root}/workspace/`));
  const key = JSON.parse(zipText(locale, `${root}/answers/expected.json`));
  if (wanted.length !== key["kit.chat_files"]) throw new Error(`${EDITIONS[locale].zip}: workspace/ holds ${wanted.length} files, the answer key says a chat takes ${key["kit.chat_files"]}`);
  for (const entry of [`${root}/${INSTRUCTIONS}`, ...PROMPT_IDS[recording].map((id) => promptEntry(locale, id))]) if (!entries.includes(entry)) throw new Error(`${EDITIONS[locale].zip} has no ${entry}`);
  return [...wanted].sort();
}

/**
 * The arguments of one recorder call (after `node scripts/demos/record-claude-run.mjs`), with paths relative to the
 * repository root. `promptDir` and `rawDir` are strings, so a command line can carry a shell variable. The session gets
 * Python for its sums and no write access: it proposes, it carries nothing out.
 */
export function recorderArgs({ locale, recording, take, promptDir = "$RAW", rawDir = "$RAW", model, withSkill = true, entries }) {
  const [prompt] = PROMPT_IDS[recording].map((id) => `${promptDir}/prompt-${locale}-${id}.txt`);
  const args = ["--slug", SLUG, "--locale", locale, "--prompt-id", recording, "--take", String(take), "--id", takeId(locale, recording, take), "--kit-zip", zipPathRelative(locale)];
  for (const file of kitFilesFor(locale, recording, entries)) args.push("--kit-file", file);
  args.push("--instructions-file", `${EDITIONS[locale].root}/${INSTRUCTIONS}`);
  args.push("--keep-paths", "--skill", SKILL_NAMES[locale]);
  if (!withSkill) args.push("--no-skill");
  args.push("--allow-python", "--preflight", "--prompt-file", prompt);
  if (model) args.push("--model", model);
  args.push("--raw-dir", rawDir);
  return args;
}

const quote = (arg) => (/^[A-Za-z0-9_@%+=:,./$-]+$/.test(arg) ? arg : `'${arg.replace(/'/g, "'\\''")}'`);

/** The lines of one take: the prompt file taken out of the zip, then the recorder call. */
export function takeCommand({ locale, recording, take, model, withSkill = true, dryRun = false, entries }) {
  const lines = PROMPT_IDS[recording].map((id) => `unzip -p ${quote(zipPathRelative(locale))} ${quote(promptEntry(locale, id))} > "$RAW/prompt-${locale}-${id}.txt"`);
  const args = recorderArgs({ locale, recording, take, model, withSkill, entries: entries ?? zipEntries(locale) });
  if (dryRun) args.push("--dry-run");
  lines.push(`node scripts/demos/record-claude-run.mjs ${args.map(quote).join(" ")}`);
  return lines;
}

/* ---- the generated index ---- */

export const LABELS = {
  de: { step1: "Kosten pro aktiver Person", step2: "Behalten, pausieren, schließen", step3: "Schadensradius", step4: "Reihenfolge und Rückweg", step5: "Live gegen Repo" },
  en: { step1: "Cost per active person", step2: "Keep, pause, close", step3: "Damage radius", step4: "Order and way back", step5: "Live against repo" },
};

/** The takes in a runs folder: {id, file} sorted by id. Rejected takes live one level down. */
export function takeFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => ID_PATTERN.test(name.replace(/\.json$/, "")) && name.endsWith(".json"))
    .sort()
    .map((name) => ({ id: name.replace(/\.json$/, ""), file: path.join(dir, name) }));
}

export const idParts = (id) => {
  const match = ID_PATTERN.exec(id);
  return match ? { locale: match[1], recording: match[2], take: Number(match[3]) } : null;
};

export const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));

/** The reason line of a rejected take, "" when none is written. */
export const rejectedReason = (id, rejectedDir = REJECTED_DIR) => {
  const file = path.join(rejectedDir, `${id}.reason.txt`);
  return existsSync(file) ? readFileSync(file, "utf8").trim() : "";
};

const camel = (id) => id.replace(/-(\w)/g, (_, char) => char.toUpperCase());

const HEADER = `/**
 * The Claude scene of W09: recorded runs of Claude Code on the kit's files, five recordings per edition, one per step of
 * the workshop, three takes each. Each take sends the step's prompt byte for byte as the kit ships it, with the files of
 * workspace/ and the project instructions, with the skill of its edition by default (\`--no-skill\` records a take
 * without it); the digest of a skilled take is checked against the skill folder. GENERATED by
 * \`node scripts/workshop09/record-runs.mjs --write-index\` from the takes in this folder; never edit a take or this file by
 * hand. Takes set aside stay in rejected/ with their reason and are counted.
 */
`;

/**
 * The text of claude-runs/index.ts for the accepted takes and the rejected ones: null scene when there is no accepted
 * take. `accepted` is [{id, withSkill}], `rejected` is [id].
 */
export function indexSource(accepted, rejected, rejectedDir = REJECTED_DIR) {
  if (accepted.length === 0) {
    return `${HEADER}
import type { ClaudeSceneData } from "@/lib/claude-runs";

export const SCENE: ClaudeSceneData | null = null;
`;
  }
  const imports = accepted.map(({ id }) => `import ${camel(id)} from "./${id}.json";`).join("\n");
  const prompts = [];
  for (const locale of LOCALES) {
    for (const recording of RECORDINGS) {
      const takes = accepted.filter(({ id }) => id.startsWith(`${locale}-${recording}-`));
      if (takes.length === 0) continue;
      const set = rejected.filter((id) => id.startsWith(`${locale}-${recording}-`));
      const reasons = [...new Set(set.map((id) => rejectedReason(id, rejectedDir)).filter((reason) => reason !== ""))];
      const lines = [
        `    {`,
        `      id: ${JSON.stringify(recording)},`,
        `      locale: ${JSON.stringify(locale)},`,
        `      label: ${JSON.stringify(LABELS[locale][recording])},`,
        `      withSkill: ${JSON.stringify(takes.filter((take) => take.withSkill).map((take) => take.id))},`,
        `      withoutSkill: ${JSON.stringify(takes.filter((take) => !take.withSkill).map((take) => take.id))},`,
      ];
      if (set.length > 0) {
        lines.push(`      rejected: ${set.length},`);
        if (reasons.length > 0) lines.push(`      rejectedReason: ${JSON.stringify(reasons.join("; "))},`);
      }
      lines.push(`    },`);
      prompts.push(lines.join("\n"));
    }
  }
  return `${HEADER}
import type { ClaudeRecording, ClaudeSceneData } from "@/lib/claude-runs";
${imports}

const take = (json: unknown) => json as ClaudeRecording;

export const SCENE: ClaudeSceneData | null = {
  slug: ${JSON.stringify(SLUG)},
  prompts: [
${prompts.join("\n")}
  ],
  recordings: [${accepted.map(({ id }) => `take(${camel(id)})`).join(", ")}],
};
`;
}

/** measured.ts with its generated block replaced by the takes' ids and whether each matched the answer key. */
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

/**
 * What --write-index writes, computed from the folders (nothing is written here). `matchedFor(recording, id)` says
 * whether a take differs from the answer key nowhere (grade-recordings.mjs: no mismatch, no failure); it is passed in
 * so this file and the grader do not import each other.
 */
export function plannedFiles({ runsDir = RUNS_DIR, rejectedDir = REJECTED_DIR, measuredText = readFileSync(MEASURED_PATH, "utf8"), matchedFor } = {}) {
  const accepted = takeFiles(runsDir);
  const rejected = takeFiles(rejectedDir);
  if (accepted.length > 0 && typeof matchedFor !== "function") throw new Error("plannedFiles needs matchedFor when takes exist");
  const stored = accepted.map(({ id, file }) => ({ id, recording: readJson(file) }));
  const takes = stored.map(({ id, recording }) => {
    const parts = idParts(id);
    return { id, locale: parts.locale, recording: parts.recording, matched: matchedFor(recording, id) };
  });
  const counts = {};
  for (const { id } of rejected) {
    const parts = idParts(id);
    const key = `${parts.locale}-${parts.recording}`;
    counts[key] = (counts[key] ?? 0) + 1;
  }
  const sortedCounts = Object.fromEntries(Object.entries(counts).sort(([a], [b]) => (a < b ? -1 : 1)));
  const index = indexSource(
    stored.map(({ id, recording }) => ({ id, withSkill: recording.with_skill === true })),
    rejected.map((entry) => entry.id),
    rejectedDir,
  );
  return { index, measured: measuredSource(measuredText, takes, sortedCounts) };
}

async function main() {
  const argv = process.argv.slice(2);
  const get = (flag) => (argv.includes(flag) ? argv[argv.indexOf(flag) + 1] : undefined);
  if (argv.includes("--write-index") || argv.includes("--check-index")) {
    const { checkTake, loadExpected } = await import("./grade-recordings.mjs");
    const matchedFor = (recording, id) => {
      const graded = checkTake(recording, loadExpected(idParts(id).locale));
      return graded.failures.length === 0 && graded.mismatches.length === 0;
    };
    const planned = plannedFiles({ matchedFor });
    const stale = [[INDEX_PATH, planned.index], [MEASURED_PATH, planned.measured]].filter(([file, text]) => !existsSync(file) || readFileSync(file, "utf8") !== text);
    if (argv.includes("--check-index")) {
      for (const [file] of stale) console.error(`stale: ${path.relative(REPO_ROOT, file)} (run record-runs.mjs --write-index)`);
      if (stale.length === 0) console.log("index and measured.ts are up to date");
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
  const steps = get("--step") ? [get("--step")] : RECORDINGS;
  for (const step of steps) if (!RECORDINGS.includes(step)) throw new Error(`--step is one of ${RECORDINGS.join(", ")}`);
  for (const locale of locales) {
    if (!LOCALES.includes(locale)) throw new Error("--locale is en or de");
    const entries = zipEntries(locale);
    for (const recording of steps) {
      console.log(`# ${locale} ${recording} take ${take}`);
      for (const line of takeCommand({ locale, recording, take, model: get("--model"), withSkill: !argv.includes("--no-skill"), dryRun: argv.includes("--dry-run"), entries })) console.log(line);
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // No top-level await: grade-recordings.mjs imports this file, so waiting for it here would never settle.
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
