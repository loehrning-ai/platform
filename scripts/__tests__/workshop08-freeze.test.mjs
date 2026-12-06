import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import { env as processEnv } from "node:process";
import path from "node:path";
import { test } from "node:test";
import { classify, frozenRoots, mergeBase, runFreezeGuard } from "../workshop08/freeze.mjs";

const WEB = "packages/website";
const BASE_FILES = [
  "scripts/workshop04/build.mjs",
  "scripts/workshop05/kit-gen/generate.mjs",
  "scripts/workshop06/build-kit.mjs",
  "scripts/workshop07/build-kit.mjs",
  "scripts/workshops/deck-engine/engine.js",
  "scripts/course03/kit-archive.mjs",
  "scripts/__tests__/workshop05-oracle.test.mjs",
  "scripts/__tests__/ci.test.mjs",
  `${WEB}/public/workshops/esg-berichte-mit-ki/kit.zip`,
  `${WEB}/public/workshops/ursachen-mit-ki-finden/sivec-rca-kit.zip`,
  `${WEB}/content/skills/ursachen-pruefen/SKILL.md`,
  `${WEB}/src/lib/workshops-root-cause.ts`,
  `${WEB}/src/components/plakat/hero-roots-scene.tsx`,
  "scripts/__tests__/workshop07-freeze.test.mjs",
  `${WEB}/public/workshops/angebote-mit-ki-vergleichen/angebote-vergleichen-kit.zip`,
  `${WEB}/content/skills/esg-nachweise/SKILL.md`,
  `${WEB}/content/skills/angebote-vergleichen/SKILL.md`,
  `${WEB}/content/vorlagen/esg-checkliste.md`,
  `${WEB}/src/components/demos/esg-berichte-mit-ki/index.tsx`,
  `${WEB}/src/lib/demo-cases/esg-berichte-mit-ki/check.ts`,
  `${WEB}/src/lib/workshops-audit.ts`,
  `${WEB}/src/lib/workshops-audit.test.ts`,
  `${WEB}/src/lib/workshops.ts`,
  `${WEB}/src/components/plakat/hero-links-scene.tsx`,
  `${WEB}/src/components/plakat/hero-links.css`,
  `${WEB}/src/components/plakat/plakat.test.tsx`,
  "ASSET_MANIFEST.json",
  "package.json",
];
const violationsOf = (changes) => classify({ changes, baseFiles: BASE_FILES }).violations.map((violation) => violation.path);

test("the roots of earlier workshops are read from the merge base", () => {
  const roots = frozenRoots(BASE_FILES);
  for (const root of ["scripts/workshop04", "scripts/workshop05", "scripts/workshop06", "scripts/workshop07", "scripts/workshops/deck-engine", `${WEB}/public/workshops/ursachen-mit-ki-finden`, `${WEB}/content/skills/ursachen-pruefen`, "scripts/course03", `${WEB}/public/workshops/esg-berichte-mit-ki`, `${WEB}/content/skills/esg-nachweise`, `${WEB}/src/components/demos/esg-berichte-mit-ki`, `${WEB}/src/lib/demo-cases/esg-berichte-mit-ki`]) {
    assert.ok(roots.includes(root), root);
  }
  assert.ok(!roots.some((root) => root.includes("workshop08") || root.includes("apps-mit-claude-ausliefern") || root.includes("ship-check")));
});

test("changing, deleting or adding under an earlier workshop's root is a violation", () => {
  assert.deepEqual(violationsOf([{ status: "M", path: "scripts/workshop04/build.mjs" }]), ["scripts/workshop04/build.mjs"]);
  assert.deepEqual(violationsOf([{ status: "D", path: "scripts/workshop06/build-kit.mjs" }]), ["scripts/workshop06/build-kit.mjs"]);
  assert.deepEqual(violationsOf([{ status: "A", path: "scripts/workshop05/new-file.mjs" }]), ["scripts/workshop05/new-file.mjs"]);
  assert.deepEqual(violationsOf([{ status: "M", path: "scripts/workshops/deck-engine/engine.js" }]), ["scripts/workshops/deck-engine/engine.js"]);
  assert.deepEqual(violationsOf([{ status: "A", path: `${WEB}/public/workshops/esg-berichte-mit-ki/extra.png` }]), [`${WEB}/public/workshops/esg-berichte-mit-ki/extra.png`]);
  assert.deepEqual(violationsOf([{ status: "M", path: `${WEB}/content/skills/angebote-vergleichen/SKILL.md` }]), [`${WEB}/content/skills/angebote-vergleichen/SKILL.md`]);
  assert.deepEqual(violationsOf([{ status: "M", path: `${WEB}/src/lib/demo-cases/esg-berichte-mit-ki/check.ts` }]), [`${WEB}/src/lib/demo-cases/esg-berichte-mit-ki/check.ts`]);
});

test("after the merge, workshop 08's own paths stay editable while every other workshop, workshop 07 included, stays frozen", () => {
  const own = [
    "scripts/workshop08/build-kit.mjs",
    "scripts/__tests__/workshop08-kit.test.mjs",
    `${WEB}/public/workshops/apps-mit-claude-ausliefern/slides.html`,
    `${WEB}/content/skills/ausliefern-pruefen/SKILL.md`,
    `${WEB}/content/skills/ship-check/SKILL.md`,
    `${WEB}/src/components/demos/apps-mit-claude-ausliefern/index.tsx`,
    `${WEB}/src/lib/demo-cases/apps-mit-claude-ausliefern/copy.ts`,
    `${WEB}/src/lib/workshops-app-operations.ts`,
    `${WEB}/src/lib/workshops-app-operations-kit.ts`,
    `${WEB}/src/lib/workshops-app-operations.test.ts`,
    `${WEB}/src/components/plakat/hero-gate-scene.tsx`,
    `${WEB}/src/components/plakat/hero-gate.css`,
  ];
  const others = ["scripts/workshop06/build-kit.mjs", "scripts/workshop07/build-kit.mjs", `${WEB}/src/lib/workshops-audit.ts`, `${WEB}/src/lib/workshops-root-cause.ts`, `${WEB}/public/workshops/esg-berichte-mit-ki/kit.zip`, `${WEB}/public/workshops/ursachen-mit-ki-finden/sivec-rca-kit.zip`, `${WEB}/content/skills/ursachen-pruefen/SKILL.md`, `${WEB}/src/components/plakat/hero-roots-scene.tsx`, "scripts/__tests__/workshop07-freeze.test.mjs"];
  const result = classify({ changes: [...own, ...others].map((file) => ({ status: "M", path: file })), baseFiles: [...BASE_FILES, ...own] });
  assert.deepEqual(result.violations.map((violation) => violation.path), others);
});

test("file sets freeze existing files only: vorlagen, registry modules, scenes and earlier tests", () => {
  assert.deepEqual(violationsOf([{ status: "M", path: `${WEB}/content/vorlagen/esg-checkliste.md` }]), [`${WEB}/content/vorlagen/esg-checkliste.md`]);
  assert.deepEqual(violationsOf([{ status: "A", path: `${WEB}/content/vorlagen/ursachen-bogen.md` }]), []);
  assert.deepEqual(violationsOf([{ status: "M", path: `${WEB}/src/lib/workshops-audit.ts` }, { status: "D", path: `${WEB}/src/lib/workshops-audit.test.ts` }]), [`${WEB}/src/lib/workshops-audit.ts`, `${WEB}/src/lib/workshops-audit.test.ts`]);
  assert.deepEqual(violationsOf([{ status: "A", path: `${WEB}/src/lib/workshops-app-operations.ts` }]), []);
  assert.deepEqual(violationsOf([{ status: "A", path: `${WEB}/src/lib/workshops-app-operations-deck-prompts.test.ts` }]), []);
  assert.deepEqual(violationsOf([{ status: "M", path: `${WEB}/src/lib/workshops-root-cause.ts` }]), [`${WEB}/src/lib/workshops-root-cause.ts`]);
  assert.deepEqual(violationsOf([{ status: "M", path: `${WEB}/src/components/plakat/hero-links-scene.tsx` }, { status: "M", path: `${WEB}/src/components/plakat/hero-links.css` }]), [`${WEB}/src/components/plakat/hero-links-scene.tsx`, `${WEB}/src/components/plakat/hero-links.css`]);
  assert.deepEqual(violationsOf([{ status: "A", path: `${WEB}/src/components/plakat/hero-gate-scene.tsx` }]), []);
  assert.deepEqual(violationsOf([{ status: "M", path: "scripts/__tests__/workshop05-oracle.test.mjs" }]), ["scripts/__tests__/workshop05-oracle.test.mjs"]);
  assert.deepEqual(violationsOf([{ status: "A", path: "scripts/__tests__/workshop08-kit.test.mjs" }]), []);
  assert.deepEqual(violationsOf([{ status: "M", path: "scripts/__tests__/workshop07-freeze.test.mjs" }]), ["scripts/__tests__/workshop07-freeze.test.mjs"]);
});

test("the new workshop's own files and the shared wiring pass; the wiring is printed", () => {
  const changes = [
    { status: "A", path: "scripts/workshop08/build-kit.mjs" },
    { status: "A", path: `${WEB}/public/workshops/apps-mit-claude-ausliefern/birkenhof-ship-kit.zip` },
    { status: "A", path: `${WEB}/content/skills/ausliefern-pruefen/SKILL.md` },
    { status: "A", path: `${WEB}/content/skills/ship-check/SKILL.md` },
    { status: "M", path: "ASSET_MANIFEST.json" },
    { status: "M", path: "package.json" },
    { status: "M", path: "scripts/ci.mjs" },
    { status: "M", path: `${WEB}/src/lib/workshops.ts` },
    { status: "M", path: `${WEB}/src/app/workshops/workshop-copy.ts` },
    { status: "M", path: `${WEB}/src/app/workshops/workshops-content.tsx` },
    { status: "M", path: `${WEB}/src/components/plakat/plakat.test.tsx` },
  ];
  const result = classify({ changes, baseFiles: BASE_FILES });
  assert.deepEqual(result.violations, []);
  assert.deepEqual(result.shared, ["ASSET_MANIFEST.json", "package.json", "scripts/ci.mjs", `${WEB}/src/lib/workshops.ts`, `${WEB}/src/app/workshops/workshop-copy.ts`, `${WEB}/src/app/workshops/workshops-content.tsx`, `${WEB}/src/components/plakat/plakat.test.tsx`]);
});

test("a file of an earlier workshop's registry or palette stays frozen even though the shared wiring is wide", () => {
  assert.deepEqual(violationsOf([{ status: "M", path: `${WEB}/src/lib/workshops-audit.ts` }]), [`${WEB}/src/lib/workshops-audit.ts`]);
  assert.deepEqual(violationsOf([{ status: "M", path: `${WEB}/src/app/workshops/workshops-extra.ts` }]), [], "a new file under a shared folder is not frozen");
});

function git(cwd, ...args) {
  return execFileSync("git", args, { cwd, encoding: "utf8", env: { ...processEnv, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.test", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.test" } });
}

test("without origin/main the guard fails loudly instead of passing", () => {
  const repo = mkdtempSync(path.join(os.tmpdir(), "w08-freeze-"));
  try {
    git(repo, "init", "-q", "-b", "main");
    writeFileSync(path.join(repo, "a.txt"), "a");
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "a");
    assert.throws(() => mergeBase(repo), /cannot compute git merge-base HEAD origin\/main/);
    assert.throws(() => runFreezeGuard(repo), /never passes without it/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test("in a real repository it finds a committed, an uncommitted and an untracked change", () => {
  const repo = mkdtempSync(path.join(os.tmpdir(), "w08-freeze-"));
  try {
    git(repo, "init", "-q", "-b", "main");
    mkdirSync(path.join(repo, "scripts/workshop05"), { recursive: true });
    mkdirSync(path.join(repo, "scripts/workshop06"), { recursive: true });
    writeFileSync(path.join(repo, "scripts/workshop05/a.mjs"), "a");
    writeFileSync(path.join(repo, "scripts/workshop06/b.mjs"), "b");
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "base");
    git(repo, "update-ref", "refs/remotes/origin/main", "HEAD");
    git(repo, "checkout", "-q", "-b", "feature");
    mkdirSync(path.join(repo, "scripts/workshop08"), { recursive: true });
    writeFileSync(path.join(repo, "scripts/workshop08/own.mjs"), "own");
    writeFileSync(path.join(repo, "scripts/workshop05/a.mjs"), "changed and committed");
    git(repo, "add", ".");
    git(repo, "commit", "-q", "-m", "touches 05");
    writeFileSync(path.join(repo, "scripts/workshop06/b.mjs"), "changed, not committed");
    writeFileSync(path.join(repo, "scripts/workshop05/untracked.mjs"), "new");
    const outcome = runFreezeGuard(repo);
    assert.deepEqual(outcome.violations.map((violation) => violation.path).sort(), ["scripts/workshop05/a.mjs", "scripts/workshop05/untracked.mjs", "scripts/workshop06/b.mjs"]);
    assert.ok(!outcome.violations.some((violation) => violation.path.startsWith("scripts/workshop08")));
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});
