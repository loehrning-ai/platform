import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { buildKit, KITS, loadExpected } from "../workshop08/kit-lib.mjs";
import { awksFound, removeTemp, runScenarios, shellsFound, which } from "../workshop08/scenarios.mjs";

const expected = loadExpected().values;
const builds = Object.keys(KITS).map((edition) => buildKit(edition));
const decode = (bytes) => new TextDecoder().decode(bytes);

test("sh and awk are there; the other shells and awks are used where installed", () => {
  const shells = shellsFound().map((shell) => shell.name);
  assert.ok(shells.includes("sh"));
  for (const [command, name] of [["dash", "dash"], ["bash", "bash --posix"], ["bash", "bash"]]) if (which(command)) assert.ok(shells.includes(name), name);
  assert.equal(awksFound()[0].name, "awk");
  for (const name of ["gawk", "mawk"]) if (which(name)) assert.ok(awksFound().some((awk) => awk.name === name), name);
});

for (const { edition, entries } of builds) {
  for (const shell of shellsFound()) {
    test(`${KITS[edition].zip}: every scenario passes under ${shell.name} with awk`, () => {
      const results = runScenarios({ entries, shell, awk: awksFound()[0], expected });
      assert.ok(results.length >= 14, `only ${results.length} scenarios`);
      assert.deepEqual(results.filter((result) => !result.ok), []);
    });
  }
  for (const awk of awksFound().slice(1)) {
    test(`${KITS[edition].zip}: every scenario passes with ${awk.name}`, () => {
      assert.deepEqual(runScenarios({ entries, shell: shellsFound()[0], awk, expected }).filter((result) => !result.ok), []);
    });
  }
}

test("the scenarios fail when an answer is wrong: a fix that is not idempotent, a rollback to the failed revision", () => {
  const [en] = builds;
  const answers = decode(en.entries.get("answers/ANSWERS.md"));
  const noFix = answers.replace('have "$STATE/roles.txt" "$row" || add "$STATE/roles.txt" "$row"', 'add "$STATE/roles.txt" "$row"');
  assert.notEqual(noFix, answers);
  const bad = runScenarios({ entries: new Map(en.entries).set("answers/ANSWERS.md", new TextEncoder().encode(noFix)), shell: shellsFound()[0], awk: awksFound()[0], expected });
  assert.ok(bad.some((result) => !result.ok && /fix: first run changes five rows, second run none/.test(result.name)));
  const wrongBack = answers.replace('prev = str($0, "prev")', 'prev = failedRevision');
  assert.notEqual(wrongBack, answers);
  const bad2 = runScenarios({ entries: new Map(en.entries).set("answers/ANSWERS.md", new TextEncoder().encode(wrongBack)), shell: shellsFound()[0], awk: awksFound()[0], expected });
  assert.ok(bad2.some((result) => !result.ok && /rollback\.sh/.test(result.name)));
});

test("the shipped apply.sh really has the defect and verify.sh says so", () => {
  const [en] = builds;
  const results = runScenarios({ entries: en.entries, shell: shellsFound()[0], awk: awksFound()[0], expected });
  assert.equal(results.find((result) => /defect: verify\.sh says FAIL/.test(result.name))?.ok, true);
  assert.equal(results.find((result) => /defect: the second run still changes the two roles/.test(result.name))?.ok, true);
  assert.ok(decode(en.entries.get("workspace/apply.sh")).includes('    add "$STATE/roles.txt" "$row"'), "section 2 asks nothing before it adds");
});

test("removeTemp refuses every folder it did not make", () => {
  assert.throws(() => removeTemp(os.tmpdir()), /refusing/);
  assert.throws(() => removeTemp(path.dirname(os.tmpdir())), /refusing/);
  assert.throws(() => removeTemp("/"), /refusing/);
  assert.throws(() => removeTemp(path.join(os.tmpdir(), "other-folder")), /refusing/);
  const own = mkdtempSync(path.join(os.tmpdir(), "w08-test-"));
  writeFileSync(path.join(own, "a"), "a");
  removeTemp(own);
});
