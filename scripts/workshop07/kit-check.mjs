#!/usr/bin/env node
/**
 * The CI check of the Workshop 07 kit (workshop07-kit:check runs build-kit.mjs --check, which calls this):
 *
 *   1. the generator reproduces the twelve CSV files of both editions (generate.mjs --check)
 *   2. the dictionaries, the answer key and the three sample digests are up to date (write-dictionary, write-expected)
 *   3. the independent recount equals answers/expected.json (recount.mjs)
 *   4. verify-kit.mjs finds no problem in either zip
 *   5. verify-recordings.mjs holds the stored takes, claude-runs/index.ts and measured.ts to the kit (no take yet is fine)
 *   6. python3 --version is printed, then every shipped zip is unpacked into a temporary folder and its own
 *      tools/check_kit.py runs there under python3 -I (database, SQL, samples, --send against a stub, mock API)
 *
 *   node scripts/workshop07/kit-check.mjs       runs all six on the zips in public/workshops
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
  say(writeExpected.status === 0, `answer key and samples: ${writeExpected.stdout.trim().split("\n").join("; ")}`);

  const differences = compareWithExpected(recount(), loadExpected().values);
  say(differences.length === 0, `recount: every counted number equals expected.json${differences.length ? `; ${differences.slice(0, 3).join("; ")}` : ""}`);

  const problems = verifyKit(builds);
  say(problems.length === 0, `verify-kit: ${problems.length === 0 ? "both kits pass" : `${problems.length} problem(s)`}`);
  for (const problem of problems) console.log(`      ${problem}`);

  const recordingProblems = verifyRecordings();
  say(recordingProblems.length === 0, `verify-recordings: ${recordingProblems.length === 0 ? "the stored takes, the index and measured.ts agree with the kit" : `${recordingProblems.length} problem(s)`}`);
  for (const problem of recordingProblems) console.log(`      ${problem}`);

  const version = spawnSync("python3", ["--version"], { encoding: "utf8" });
  console.log(`      ${(version.stdout || version.stderr).trim()}`);
  for (const { edition, entries } of builds) {
    const work = mkdtempSync(path.join(os.tmpdir(), `w07-kit-${edition}-`));
    try {
      for (const [file, bytes] of entries) {
        const target = path.join(work, file);
        mkdirSync(path.dirname(target), { recursive: true });
        writeFileSync(target, bytes);
      }
      const run = spawnSync("python3", ["-I", "tools/check_kit.py"], { cwd: work, encoding: "utf8", timeout: 120_000 });
      const last = run.stdout.trim().split("\n").pop();
      say(run.status === 0, `${KITS[edition].zip}: check_kit.py in an unpacked copy: ${last}`);
      if (run.status !== 0) console.log(run.stdout.split("\n").filter((line) => line.startsWith("FAIL")).join("\n"), run.stderr.slice(0, 400));
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  }
  return ok;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit((await runChecks()) ? 0 : 1);
}
