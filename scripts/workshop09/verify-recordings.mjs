#!/usr/bin/env node
/**
 * Holds the stored takes of Workshop 09 to the kit and to the page: runs inside kit-check.mjs and passes with zero takes.
 *
 *   node scripts/workshop09/verify-recordings.mjs
 *
 * Per take (claude-runs/ and rejected/): the file name is <locale>-step<N>-<take>; the format and honesty rules hold
 * (validateRecording); the kit zip and every attached file hash equal the shipped zip's, so a take is stale as soon as
 * the kit changes; the prompt equals the kit's prompt file byte for byte; the take belongs to its edition; a take that
 * used the skill carries the digest of that edition's skill folder as the recorder computes it (skillDigest), so a take
 * is stale as soon as the skill changes. Per folder: at most three accepted takes per step and edition; a rejected take
 * has a one-line reason next to it; every accepted take passes the acceptance rules (grade-recordings.mjs, no failure; a
 * numbers-only difference is reported, not failed). Last: claude-runs/index.ts and the generated block of measured.ts
 * equal what record-runs.mjs --write-index writes. Reads stored takes only, never a raw stream folder.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateRecording } from "../../packages/website/src/lib/claude-runs.ts";
import { skillDigest } from "../demos/record-claude-run.mjs";
import { checkTake, loadExpected } from "./grade-recordings.mjs";
import { SKILL_NAMES } from "./kit-lib.mjs";
import {
  EDITIONS, INDEX_PATH, MEASURED_PATH, PROMPT_IDS, REJECTED_DIR, RUNS_DIR, SLUG, TAKES, idParts, kitFilesFor, plannedFiles, promptText, readJson, rejectedReason, skillDir, takeFiles, zipEntries, zipPath,
} from "./record-runs.mjs";

const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

/** The digest of an edition's skill folder, as the recorder stores it in a skilled take; null when the folder is missing. */
function skillFolderDigest(locale) {
  const dir = skillDir(locale);
  return existsSync(dir) ? skillDigest(dir) : null;
}

/** The problems of one stored take against the shipped kit. Pure apart from what the context functions read. */
export function takeProblems(recording, id, { entryBytes, entriesFor, promptFor, skillFor = skillFolderDigest }) {
  const problems = [];
  const at = (message) => problems.push(`${id}: ${message}`);
  const parts = idParts(id);
  if (!parts) return [`${id}: file name is not <locale>-step<N>-<take>`];
  if (recording.id !== id) at(`the take says id ${recording.id}`);
  if (recording.slug !== SLUG) at(`slug ${recording.slug}`);
  if (recording.locale !== parts.locale) at(`locale ${recording.locale}`);
  if (recording.prompt_id !== parts.recording) at(`prompt_id ${recording.prompt_id}`);
  if (recording.take !== parts.take) at(`take ${recording.take}`);
  if (recording.skill_name !== SKILL_NAMES[parts.locale]) at(`skill_name ${recording.skill_name}`);
  for (const error of validateRecording(recording)) problems.push(error);
  if (recording.kit_zip !== `packages/website/public/workshops/${SLUG}/${EDITIONS[parts.locale].zip}` && recording.kit_zip !== `public/workshops/${SLUG}/${EDITIONS[parts.locale].zip}`) at(`kit_zip ${recording.kit_zip} is not this edition's zip`);
  const wanted = new Set(entriesFor(parts.locale, parts.recording));
  const attached = new Set(recording.kit_files.map((file) => file.path));
  for (const entry of wanted) if (!attached.has(entry)) at(`the recipe attaches ${entry}, the take does not`);
  for (const file of recording.kit_files) {
    if (!wanted.has(file.path)) at(`${file.path} is not in the recipe of ${parts.recording}`);
    const bytes = entryBytes(parts.locale, file.path);
    if (!bytes) at(`${file.path} is not in the shipped zip`);
    else if (sha(bytes) !== file.sha256) at(`${file.name} changed since the recording (stale; record a new take)`);
  }
  const ids = PROMPT_IDS[parts.recording];
  const sent = [recording.prompt, ...recording.follow_ups.map((turn) => turn.prompt)];
  if (sent.length !== ids.length) at(`${sent.length} prompts sent, the recipe has ${ids.length}`);
  ids.forEach((promptId, index) => {
    if (sent[index] !== undefined && sent[index] !== promptFor(parts.locale, promptId)) at(`prompt ${promptId} differs from prompts/${promptId}.md of the kit`);
  });
  if (recording.with_skill && !recording.skill) at("the take says it ran with the skill but stores no skill digest");
  if (recording.skill) {
    if (recording.skill.name !== SKILL_NAMES[parts.locale]) at(`skill ${recording.skill.name} is not this edition's skill`);
    const current = skillFor(parts.locale);
    if (current === null) at(`the skill folder of ${SKILL_NAMES[parts.locale]} is missing`);
    else if (recording.skill.sha256 !== current) at("the skill changed since the recording (stale; record a new take)");
  }
  return problems;
}

/** Every problem of the stored takes, the folders and the generated files. */
export function recordingProblems({ runsDir = RUNS_DIR, rejectedDir = REJECTED_DIR, skillFor = skillFolderDigest } = {}) {
  const problems = [];
  const cache = new Map();
  const entryBytes = (locale, entry) => {
    const key = `${locale}:${entry}`;
    if (!cache.has(key)) {
      try {
        cache.set(key, execFileSync("unzip", ["-p", zipPath(locale), entry], { encoding: "buffer", maxBuffer: 64 * 1024 * 1024 }));
      } catch {
        cache.set(key, null);
      }
    }
    return cache.get(key);
  };
  const entries = new Map();
  const entriesFor = (locale, recording) => {
    if (!entries.has(locale)) entries.set(locale, zipEntries(locale));
    return kitFilesFor(locale, recording, entries.get(locale));
  };
  const context = { entryBytes, entriesFor, promptFor: promptText, skillFor };
  const accepted = takeFiles(runsDir);
  const rejected = takeFiles(rejectedDir);
  const perGroup = new Map();
  for (const { id, file } of accepted) {
    const recording = readJson(file);
    problems.push(...takeProblems(recording, id, context));
    const parts = idParts(id);
    const group = `${parts.locale}-${parts.recording}`;
    perGroup.set(group, (perGroup.get(group) ?? 0) + 1);
    const graded = checkTake(recording, loadExpected(parts.locale));
    for (const failure of graded.failures) problems.push(`${id}: not accepted by the rules: ${failure}`);
  }
  for (const [group, count] of perGroup) if (count > TAKES) problems.push(`${group}: ${count} accepted takes, the plan has ${TAKES}`);
  for (const { id, file } of rejected) {
    problems.push(...takeProblems(readJson(file), id, context).filter((line) => !/stale|differs from/.test(line)));
    if (rejectedReason(id, rejectedDir) === "") problems.push(`${id}: rejected without a reason (rejected/${id}.reason.txt, one line)`);
  }
  if (existsSync(INDEX_PATH) && existsSync(MEASURED_PATH)) {
    const matchedFor = (recording, id) => {
      const graded = checkTake(recording, loadExpected(idParts(id).locale));
      return graded.failures.length === 0 && graded.mismatches.length === 0;
    };
    const planned = plannedFiles({ runsDir, rejectedDir, matchedFor });
    if (readFileSync(INDEX_PATH, "utf8") !== planned.index) problems.push("claude-runs/index.ts is stale (run record-runs.mjs --write-index)");
    if (readFileSync(MEASURED_PATH, "utf8") !== planned.measured) problems.push("measured.ts is stale (run record-runs.mjs --write-index)");
  } else problems.push("claude-runs/index.ts or measured.ts is missing");
  return problems;
}

/** What kit-check.mjs calls: synchronous, an empty list when every stored take (or none) agrees with the kit. */
export function verifyRecordings(options) {
  return recordingProblems(options);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const problems = recordingProblems();
  const accepted = takeFiles(RUNS_DIR).length;
  const rejected = takeFiles(REJECTED_DIR).length;
  console.log(`verify-recordings: ${accepted} accepted take(s), ${rejected} rejected${accepted === 0 ? " (nothing recorded yet: the demo shows its not-recorded panel)" : ""}`);
  for (const problem of problems) console.log(`  FAIL  ${problem}`);
  process.exit(problems.length === 0 ? 0 : 1);
}
