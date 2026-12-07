#!/usr/bin/env node
/**
 * The CI check of the Workshop 09 kit (workshop09-kit:check runs build-kit.mjs --check, which calls this):
 *
 *   1. the generator reproduces the nine generated files (generate.mjs --check)
 *   2. the answer key is up to date (write-expected.mjs --check)
 *   3. the independent recount equals answers/expected.json (recount.mjs), and no key of the answer key is left uncounted
 *   4. verify-kit.mjs finds no problem in either edition
 *   5. the stored recordings agree with the kit (verify-recordings.mjs, when that file exists; otherwise reported as
 *      "not yet checked", never as passed)
 *   6. answers/check-order.sh runs in an unpacked copy of each edition: order.txt passes, the three broken orders of the
 *      workshop fail and name their pair, malformed files fail; under every POSIX shell found (sh, dash, bash --posix,
 *      bash, busybox sh, zsh in sh mode) with the system awk, and under every other awk found (gawk, mawk, busybox awk)
 *
 *   node scripts/workshop09/kit-check.mjs       runs all six on the kits as the sources build them
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { checkAll } from "./kit-gen/generate.mjs";
import { awksFound, runScenarios, shellsFound } from "./kit-gen/order-scenarios.mjs";
import { compareWithExpected, recount, uncountedKeys } from "./kit-gen/recount.mjs";
import { buildKit, KITS, loadExpected } from "./kit-lib.mjs";
import { verifyKit } from "./verify-kit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RECORDINGS = path.join(HERE, "verify-recordings.mjs");

export async function runChecks(builds = Object.keys(KITS).map((edition) => buildKit(edition))) {
  let ok = true;
  const say = (pass, line) => {
    console.log(`${pass ? "ok  " : "FAIL"}  ${line}`);
    if (!pass) ok = false;
  };

  const data = checkAll();
  say(data.differing.length === 0, `generator: ${data.count - data.differing.length} of ${data.count} generated files equal the seeded output${data.differing.length ? `; differs: ${data.differing.join(", ")}` : ""}`);

  const writeExpected = spawnSync(process.execPath, [path.join(HERE, "kit-gen/write-expected.mjs"), "--check"], { encoding: "utf8" });
  say(writeExpected.status === 0, `answer key: ${writeExpected.stdout.trim().split("\n").join("; ")}`);

  const expected = loadExpected();
  const counted = recount();
  const differences = compareWithExpected(counted, expected.values);
  const open = uncountedKeys(Object.keys(expected.values), counted);
  say(differences.length === 0 && open.length === 0, `recount: ${Object.keys(counted).length} counted values equal expected.json${differences.length ? `; ${differences.slice(0, 3).join("; ")}` : ""}${open.length ? `; not counted: ${open.join(", ")}` : ""}`);

  const problems = verifyKit(builds);
  say(problems.length === 0, `verify-kit: ${problems.length === 0 ? "both kits pass" : `${problems.length} problem(s)`}`);
  for (const problem of problems) console.log(`      ${problem}`);

  if (existsSync(RECORDINGS)) {
    const { verifyRecordings } = await import(pathToFileURL(RECORDINGS).href);
    const recordingProblems = verifyRecordings();
    say(recordingProblems.length === 0, `verify-recordings: ${recordingProblems.length === 0 ? "the stored takes agree with the kit" : `${recordingProblems.length} problem(s)`}`);
    for (const problem of recordingProblems) console.log(`      ${problem}`);
  } else {
    console.log("skip  verify-recordings: not yet checked (scripts/workshop09/verify-recordings.mjs does not exist yet)");
  }

  const shells = shellsFound();
  const awks = awksFound();
  say(shells.length > 0, `shells: ${shells.map((shell) => shell.name).join(", ")}; awks: ${awks.map((awk) => awk.name).join(", ")}`);
  for (const { edition, entries } of builds) {
    const runs = [...shells.map((shell) => ({ shell, awk: awks[0] })), ...awks.slice(1).map((awk) => ({ shell: shells[0], awk }))];
    for (const { shell, awk } of runs) {
      const results = runScenarios({ entries, shell, awk, expected: expected.values });
      const failed = results.filter((result) => !result.ok);
      say(failed.length === 0, `${KITS[edition].zip}, ${shell.name}, ${awk.name}: ${results.length - failed.length} of ${results.length} order scenarios`);
      for (const result of failed) console.log(`      ${result.name}: ${result.detail}`);
    }
  }
  return ok;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit((await runChecks()) ? 0 : 1);
}
