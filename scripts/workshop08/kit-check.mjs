#!/usr/bin/env node
/**
 * The CI check of the Workshop 08 kit (workshop08-kit:check runs build-kit.mjs --check, which calls this):
 *
 *   1. the generator reproduces the seven data files (generate.mjs --check)
 *   2. the answer key is up to date (write-expected.mjs --check)
 *   3. the independent recount equals answers/expected.json (recount.mjs), and no key of the answer key is left uncounted
 *   4. verify-kit.mjs finds no problem in either edition
 *   5. the stored recordings, the generated index and measured.ts agree with the kit (verify-recordings.mjs; passes with no take)
 *   6. the toy scripts and the fenced scripts of ANSWERS.md run in an unpacked copy of each edition, under every POSIX
 *      shell found (sh, dash, bash --posix, bash, busybox sh, zsh in sh mode) with the system awk, and under every other
 *      awk found (gawk, mawk, busybox awk) with sh
 *
 *   node scripts/workshop08/kit-check.mjs       runs all six on the kits as the sources build them
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkAll } from "./kit-gen/generate.mjs";
import { compareWithExpected, recount, uncountedKeys } from "./kit-gen/recount.mjs";
import { buildKit, KITS, loadExpected } from "./kit-lib.mjs";
import { awksFound, runScenarios, shellsFound } from "./scenarios.mjs";
import { verifyKit } from "./verify-kit.mjs";
import { verifyRecordings } from "./verify-recordings.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));

export async function runChecks(builds = Object.keys(KITS).map((edition) => buildKit(edition))) {
  let ok = true;
  const say = (pass, line) => {
    console.log(`${pass ? "ok  " : "FAIL"}  ${line}`);
    if (!pass) ok = false;
  };

  const data = checkAll();
  say(data.differing.length === 0, `generator: ${data.count - data.differing.length} of ${data.count} data files equal the seeded output${data.differing.length ? `; differs: ${data.differing.join(", ")}` : ""}`);

  const writeExpected = spawnSync(process.execPath, [path.join(HERE, "kit-gen/write-expected.mjs"), "--check"], { encoding: "utf8" });
  say(writeExpected.status === 0, `answer key: ${writeExpected.stdout.trim().split("\n").join("; ")}`);

  const expected = loadExpected();
  const counted = recount();
  const differences = compareWithExpected(counted, expected.values);
  const open = uncountedKeys(Object.keys(expected.values), counted);
  say(differences.length === 0 && open.length === 0, `recount: ${Object.keys(counted).length} counted numbers equal expected.json${differences.length ? `; ${differences.slice(0, 3).join("; ")}` : ""}${open.length ? `; not counted: ${open.join(", ")}` : ""}`);

  const problems = verifyKit(builds);
  say(problems.length === 0, `verify-kit: ${problems.length === 0 ? "both kits pass" : `${problems.length} problem(s)`}`);
  for (const problem of problems) console.log(`      ${problem}`);

  const recordingProblems = verifyRecordings();
  say(recordingProblems.length === 0, `verify-recordings: ${recordingProblems.length === 0 ? "the stored takes, the index and measured.ts agree with the kit" : `${recordingProblems.length} problem(s)`}`);
  for (const problem of recordingProblems) console.log(`      ${problem}`);

  const shells = shellsFound();
  const awks = awksFound();
  say(shells.length > 0, `shells: ${shells.map((shell) => shell.name).join(", ")}; awks: ${awks.map((awk) => awk.name).join(", ")}`);
  for (const { edition, entries } of builds) {
    const runs = [...shells.map((shell) => ({ shell, awk: awks[0] })), ...awks.slice(1).map((awk) => ({ shell: shells[0], awk }))];
    for (const { shell, awk } of runs) {
      const results = runScenarios({ entries, shell, awk, expected: expected.values });
      const failed = results.filter((result) => !result.ok);
      say(failed.length === 0, `${KITS[edition].zip}, ${shell.name}, ${awk.name}: ${results.length - failed.length} of ${results.length} scenarios`);
      for (const result of failed) console.log(`      ${result.name}: ${result.detail}`);
    }
  }
  return ok;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit((await runChecks()) ? 0 : 1);
}
