#!/usr/bin/env node
/**
 * The CI check of the Workshop 07 kit (workshop07-kit:check runs build-kit.mjs --check, which calls this):
 *
 *   1. the generator reproduces the twelve CSV files of both editions (generate.mjs --check)
 *   2. the dictionaries, the answer key, the example briefings and the internal digest outputs are up to date (write-dictionary, write-expected)
 *   3. the independent recount equals answers/expected.json (recount.mjs)
 *   4. verify-kit.mjs finds no problem in either zip
 *   5. verify-recordings.mjs holds the stored takes, claude-runs.ts and measured.ts to the kit (no take yet is fine)
 *   6. every shipped zip is unpacked into a temporary folder and kit-gen/check_db.py runs on it under every Python
 *      found (python3, the system's and 3.13): the kit's tools/build_db.py builds a database that equals the CSV
 *      files, and answers/solution.sql returns the values of expected.json
 *
 *   node workshops/ursachen-mit-ki-finden/kit-check.mjs       runs all six on the zips in public/workshops
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildKit, KITS, loadExpected } from "./kit-lib.mjs";
import { dictionaryTargets } from "./kit-gen/write-dictionary.mjs";
import { checkAll } from "./kit-gen/generate.mjs";
import { compareWithExpected, recount } from "./kit-gen/recount.mjs";
import { verifyKit } from "./verify-kit.mjs";
import { verifyRecordings } from "./verify-recordings.mjs";

/** python3 on the PATH, the system's own Python and 3.13, each once per version. */
function pythonsFound() {
  const found = new Map();
  for (const command of ["python3", "/usr/bin/python3", "python3.13"]) {
    const run = spawnSync(command, ["--version"], { encoding: "utf8" });
    const version = `${run.stdout ?? ""}${run.stderr ?? ""}`.trim();
    if (run.status === 0 && !found.has(version)) found.set(version, { command, version });
  }
  return [...found.values()];
}

export async function runChecks(builds = Object.keys(KITS).map((edition) => buildKit(edition))) {
  let ok = true;
  const say = (pass, line) => {
    console.log(`${pass ? "ok  " : "FAIL"}  ${line}`);
    if (!pass) ok = false;
  };

  const data = checkAll();
  say(data.differing.length === 0, `generator: ${data.count - data.differing.length} of ${data.count} data files equal the seeded output${data.differing.length ? `; differs: ${data.differing.join(", ")}` : ""}`);

  const stale = [...dictionaryTargets()].filter(([file, text]) => !existsSync(file) || readFileSync(file, "utf8") !== text);
  say(stale.length === 0, `dictionaries: ${stale.length === 0 ? "up to date" : `${stale.length} differ (run write-dictionary.mjs)`}`);

  const writeExpected = spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), "kit-gen/write-expected.mjs"), "--check"], { encoding: "utf8" });
  say(writeExpected.status === 0, `answer key and briefings: ${writeExpected.stdout.trim().split("\n").join("; ")}`);

  const differences = compareWithExpected(recount(), loadExpected().values);
  say(differences.length === 0, `recount: every counted number equals expected.json${differences.length ? `; ${differences.slice(0, 3).join("; ")}` : ""}`);

  const problems = verifyKit(builds);
  say(problems.length === 0, `verify-kit: ${problems.length === 0 ? "both kits pass" : `${problems.length} problem(s)`}`);
  for (const problem of problems) console.log(`      ${problem}`);

  const recordingProblems = verifyRecordings();
  say(recordingProblems.length === 0, `verify-recordings: ${recordingProblems.length === 0 ? "the stored takes, the index and measured.ts agree with the kit" : `${recordingProblems.length} problem(s)`}`);
  for (const problem of recordingProblems) console.log(`      ${problem}`);

  const checkDb = path.join(path.dirname(fileURLToPath(import.meta.url)), "kit-gen/check_db.py");
  const pythons = pythonsFound();
  say(pythons.length > 0, `python: ${pythons.map((python) => `${python.command} (${python.version})`).join(", ") || "none found"}`);
  for (const { edition, entries } of builds) {
    const work = mkdtempSync(path.join(os.tmpdir(), `w07-kit-${edition}-`));
    try {
      for (const [file, bytes] of entries) {
        const target = path.join(work, file);
        mkdirSync(path.dirname(target), { recursive: true });
        writeFileSync(target, bytes);
      }
      for (const python of pythons) {
        const run = spawnSync(python.command, ["-I", checkDb, work], { encoding: "utf8", timeout: 120_000 });
        say(run.status === 0, `${KITS[edition].zip}, ${python.version}: ${run.stdout.trim().split("\n").pop()}`);
        if (run.status !== 0) console.log(run.stdout, run.stderr.slice(0, 400));
      }
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  }
  return ok;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit((await runChecks()) ? 0 : 1);
}
