import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { env as processEnv } from "node:process";
import { test } from "node:test";
import { ALWAYS_FROZEN, classify, frozenRoots, mergeBase, runFreezeGuard, SHARED_WIRING, STACKED_ON, unknownStack } from "../workshop09/freeze.mjs";

const WEB = "packages/website";
const BASE_FILES = [
  "scripts/workshop04/build.mjs",
  "scripts/workshop05/kit-gen/generate.mjs",
  "scripts/workshop06/build-kit.mjs",
  "scripts/workshop07/build-kit.mjs",
  "scripts/workshop08/build-kit.mjs",
  "scripts/workshops/deck-engine/engine.js",
  "scripts/course03/kit-archive.mjs",
  "scripts/__tests__/workshop05-oracle.test.mjs",
  "scripts/__tests__/workshop08-kit.test.mjs",
  "scripts/__tests__/ci.test.mjs",
  `${WEB}/public/workshops/esg-berichte-mit-ki/kit.zip`,
  `${WEB}/public/workshops/apps-mit-claude-ausliefern/birkenhof-ship-kit.zip`,
  `${WEB}/content/skills/ship-check/SKILL.md`,
  `${WEB}/content/skills/ausliefern-pruefen/SKILL.md`,
  `${WEB}/content/skills/esg-nachweise/SKILL.md`,
  `${WEB}/content/vorlagen/esg-checkliste.md`,
  `${WEB}/src/components/demos/apps-mit-claude-ausliefern/index.tsx`,
  `${WEB}/src/lib/demo-cases/apps-mit-claude-ausliefern/copy.ts`,
  `${WEB}/src/lib/workshops-app-operations.ts`,
  `${WEB}/src/lib/workshops-app-operations-kit.ts`,
  `${WEB}/src/lib/workshops-kit.test.ts`,
  `${WEB}/src/lib/workshops.ts`,
  `${WEB}/src/components/plakat/hero-gate-scene.tsx`,
  `${WEB}/src/components/plakat/hero-gate.css`,
  "ASSET_MANIFEST.json",
  "package.json",
];
const violationsOf = (changes, baseFiles = BASE_FILES) => classify({ changes, baseFiles }).violations.map((violation) => violation.path);

test("workshop 08 is an earlier workshop: every one of its paths is frozen", () => {
  const w08 = [
    "scripts/workshop08/build-kit.mjs",
    "scripts/__tests__/workshop08-kit.test.mjs",
    `${WEB}/public/workshops/apps-mit-claude-ausliefern/birkenhof-ship-kit.zip`,
    `${WEB}/content/skills/ship-check/SKILL.md`,
    `${WEB}/content/skills/ausliefern-pruefen/SKILL.md`,
    `${WEB}/src/components/demos/apps-mit-claude-ausliefern/index.tsx`,
    `${WEB}/src/lib/demo-cases/apps-mit-claude-ausliefern/copy.ts`,
    `${WEB}/src/lib/workshops-app-operations.ts`,
    `${WEB}/src/lib/workshops-app-operations-kit.ts`,
    `${WEB}/src/components/plakat/hero-gate-scene.tsx`,
    `${WEB}/src/components/plakat/hero-gate.css`,
  ];
  assert.deepEqual(violationsOf(w08.map((file) => ({ status: "M", path: file }))), w08);
  assert.deepEqual(violationsOf([{ status: "A", path: "scripts/workshop08/new.mjs" }]), ["scripts/workshop08/new.mjs"]);
});

test("the workshop 04 roots and the deck engine are frozen even when the base does not hold them", () => {
  for (const root of ["scripts/workshop04", "scripts/workshops/deck-engine", `${WEB}/public/workshops/esg-berichte-mit-ki`, `${WEB}/content/skills/esg-nachweise`, `${WEB}/content/skills/esg-evidence`, `${WEB}/src/components/demos/esg-berichte-mit-ki`, `${WEB}/src/lib/demo-cases/esg-berichte-mit-ki`]) {
    assert.ok(ALWAYS_FROZEN.includes(root), root);
    assert.ok(frozenRoots([]).includes(root), root);
  }
  assert.deepEqual(violationsOf([{ status: "A", path: `${WEB}/content/skills/esg-evidence/SKILL.md` }], []), [`${WEB}/content/skills/esg-evidence/SKILL.md`]);
});

test("workshop 09's own paths are never frozen, also after the merge puts them in the base", () => {
  const own = [
    "scripts/workshop09/build-kit.mjs",
    "scripts/workshop09/kit-gen/plan.mjs",
    "scripts/__tests__/workshop09-kit.test.mjs",
    `${WEB}/public/workshops/betrieb-kosten-stilllegung/birkenhof-close-kit.zip`,
    `${WEB}/content/skills/stilllegung-pruefen/SKILL.md`,
    `${WEB}/content/skills/decommission-check/SKILL.md`,
    `${WEB}/src/components/demos/betrieb-kosten-stilllegung/index.tsx`,
    `${WEB}/src/lib/demo-cases/betrieb-kosten-stilllegung/copy.ts`,
    `${WEB}/src/lib/workshops-decommission.ts`,
    `${WEB}/src/lib/workshops-decommission-kit.ts`,
    `${WEB}/src/lib/workshops-decommission.test.ts`,
    `${WEB}/src/components/plakat/hero-dim-scene.tsx`,
    `${WEB}/src/components/plakat/hero-dim-scene.test.tsx`,
    `${WEB}/src/components/plakat/hero-dim.css`,
  ];
  const baseFiles = [...BASE_FILES, ...own];
  assert.deepEqual(violationsOf(own.map((file) => ({ status: "M", path: file })), baseFiles), []);
  const roots = frozenRoots(baseFiles);
  assert.ok(!roots.some((root) => /workshop09|betrieb-kosten-stilllegung|stilllegung-pruefen|decommission-check/.test(root)), roots.join(", "));
});

test("file sets freeze existing files only; the shared wiring passes and is printed", () => {
  assert.deepEqual(violationsOf([{ status: "M", path: `${WEB}/content/vorlagen/esg-checkliste.md` }]), [`${WEB}/content/vorlagen/esg-checkliste.md`]);
  assert.deepEqual(violationsOf([{ status: "A", path: `${WEB}/content/vorlagen/stilllegung-bogen.md` }]), []);
  assert.deepEqual(violationsOf([{ status: "M", path: "scripts/__tests__/workshop05-oracle.test.mjs" }]), ["scripts/__tests__/workshop05-oracle.test.mjs"]);
  const shared = ["ASSET_MANIFEST.json", "package.json", "scripts/ci.mjs", `${WEB}/src/lib/workshops.ts`, `${WEB}/src/lib/workshops-kit.test.ts`];
  for (const file of shared) assert.ok(SHARED_WIRING.includes(file), file);
  const result = classify({ changes: shared.map((file) => ({ status: "M", path: file })), baseFiles: BASE_FILES });
  assert.deepEqual(result.violations, []);
  assert.deepEqual(result.shared, shared);
});

test("an earlier workshop folder in HEAD that the base lacks is an unknown stack; this workshop's own is not", () => {
  const base = ["scripts/workshop07/a.mjs"];
  assert.deepEqual(unknownStack({ headFiles: [...base, "scripts/workshop08/b.mjs"], baseFiles: base }), ["scripts/workshop08"]);
  assert.deepEqual(unknownStack({ headFiles: [...base, "scripts/workshop09/c.mjs"], baseFiles: base }), []);
  assert.deepEqual(unknownStack({ headFiles: [...base, "scripts/workshop08/b.mjs"], baseFiles: [...base, "scripts/workshop08/b.mjs"] }), []);
  assert.deepEqual(STACKED_ON, ["feat/workshop-apps-ausliefern"]);
});

function git(cwd, ...args) {
  return execFileSync("git", args, { cwd, encoding: "utf8", env: { ...processEnv, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.test", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.test" } });
}

function write(repo, file, text) {
  mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
  writeFileSync(path.join(repo, file), text);
}

function withRepo(run) {
  const repo = mkdtempSync(path.join(os.tmpdir(), "w09-freeze-"));
  try {
    git(repo, "init", "-q", "-b", "main");
    return run(repo);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
}

test("without origin/main the guard fails loudly instead of passing", () => {
  withRepo((repo) => {
    write(repo, "a.txt", "a");
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "a");
    assert.throws(() => mergeBase(repo), /cannot compute git merge-base HEAD origin\/main/);
    assert.throws(() => runFreezeGuard(repo), /never passes without it/);
  });
});

test("stacked on the unmerged workshop 08 branch: the base is its tip, its files are frozen, a change to them is found", () => {
  withRepo((repo) => {
    write(repo, "scripts/workshop07/a.mjs", "a");
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "main");
    git(repo, "update-ref", "refs/remotes/origin/main", "HEAD");
    git(repo, "checkout", "-q", "-b", "w08");
    write(repo, "scripts/workshop08/b.mjs", "b");
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "w08");
    git(repo, "update-ref", `refs/remotes/origin/${STACKED_ON[0]}`, "HEAD");
    const w08tip = git(repo, "rev-parse", "HEAD").trim();
    git(repo, "checkout", "-q", "-b", "w09");
    write(repo, "scripts/workshop09/own.mjs", "own");
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "w09");
    let outcome = runFreezeGuard(repo);
    assert.equal(outcome.base, w08tip);
    assert.deepEqual(outcome.violations, []);
    write(repo, "scripts/workshop08/b.mjs", "changed by workshop 09");
    write(repo, "scripts/workshop07/a.mjs", "changed too");
    outcome = runFreezeGuard(repo);
    assert.deepEqual(outcome.violations.map((violation) => violation.path).sort(), ["scripts/workshop07/a.mjs", "scripts/workshop08/b.mjs"]);
  });
});

test("stacked on a branch the guard does not know: it fails loudly", () => {
  withRepo((repo) => {
    write(repo, "scripts/workshop07/a.mjs", "a");
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "main");
    git(repo, "update-ref", "refs/remotes/origin/main", "HEAD");
    git(repo, "checkout", "-q", "-b", "w09");
    write(repo, "scripts/workshop08/b.mjs", "from an unknown branch");
    write(repo, "scripts/workshop09/own.mjs", "own");
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "w09 on an unknown stack");
    assert.throws(() => runFreezeGuard(repo), /stacked on a branch the guard does not know/);
  });
});

test("after workshop 08 is merged into main, the main merge base is the newer one and wins", () => {
  withRepo((repo) => {
    write(repo, "scripts/workshop07/a.mjs", "a");
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "main");
    git(repo, "checkout", "-q", "-b", "w08");
    write(repo, "scripts/workshop08/b.mjs", "b");
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "w08");
    git(repo, "update-ref", `refs/remotes/origin/${STACKED_ON[0]}`, "HEAD");
    git(repo, "checkout", "-q", "main");
    git(repo, "merge", "-q", "--no-ff", "-m", "merge w08", "w08");
    write(repo, "c.txt", "later on main");
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "later");
    git(repo, "update-ref", "refs/remotes/origin/main", "HEAD");
    const mainTip = git(repo, "rev-parse", "HEAD").trim();
    git(repo, "checkout", "-q", "-b", "w09");
    write(repo, "scripts/workshop09/own.mjs", "own");
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "w09");
    const outcome = runFreezeGuard(repo);
    assert.equal(outcome.base, mainTip);
    assert.deepEqual(outcome.violations, []);
  });
});
