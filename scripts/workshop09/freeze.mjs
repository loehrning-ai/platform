#!/usr/bin/env node
/**
 * The frozen-path guard of Workshop 09: a new workshop may add its own files and edit a few shared wiring files, but it
 * must not touch anything that belongs to an earlier workshop (01 to 08 and the courses).
 *
 *   node scripts/workshop09/freeze.mjs          exits 1 and lists every violation; exits 2 when the base is unknown
 *
 * This is workshop 09's guard, so workshop 09's own paths are not "earlier", also after it has been merged and shows up
 * in the base (OWN below). Everything of every other workshop stays frozen.
 *
 * Path based, never hash pins. The base is the newest of `git merge-base HEAD origin/main` and, while workshop 08 is not
 * yet merged, `git merge-base HEAD origin/<branch>` for each branch this one is stacked on (STACKED_ON). The guard fails
 * loudly when git cannot say (a shallow clone without origin/main would otherwise pass silently), and it fails loudly
 * when HEAD holds an earlier workshop's folder that the base does not hold: that is a stack the guard does not know,
 * and the earlier workshop would go unprotected. The changes are the tracked files that differ from the base, in the
 * working tree as well as in commits, plus every untracked file that is not ignored.
 *
 * What an earlier workshop owns is read from the base itself, so the list can never go stale:
 *   - directory roots (any added, modified or deleted path under them is a violation):
 *       scripts/workshopNN/ and scripts/courseNN/ that exist at the base, scripts/workshops/deck-engine/,
 *       packages/website/public/workshops/<slug>/, content/skills/<name>/, src/components/demos/<slug>/ and
 *       src/lib/demo-cases/<slug>/ for every slug or skill that exists at the base; plus the workshop 04 roots, which
 *       are frozen whatever the base says (ALWAYS_FROZEN)
 *   - file sets (a modified or deleted file that exists at the base is a violation; a new file is fine):
 *       content/vorlagen/*, the registry modules src/lib/workshops-*.ts(x) and their tests, the stage scenes
 *       src/components/plakat/hero-*-scene.tsx with their css and tests, and the earlier workshops' tests in
 *       scripts/__tests__/ (workshopNN-* and courseNN-*)
 * Shared wiring files (the registry, the palette list, the analytics registry, ASSET_MANIFEST.json, package.json,
 * scripts/ci.mjs and the shared tests that count workshops) may change and are printed. That their edits are additive
 * is not yet checked.
 */
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEB = "packages/website";
const SLUG = "betrieb-kosten-stilllegung";
/** The number of this workshop: scripts/workshopNN/ folders below it are earlier workshops. */
const NUMBER = 9;

/** The unmerged branches this one is stacked on; the base follows them while they exist on origin. */
export const STACKED_ON = ["feat/workshop-apps-ausliefern"];

/** What workshop 09 itself owns; exact roots and files, nothing wider. */
export const OWN = [
  /^scripts\/workshop09\//,
  new RegExp(`^${WEB}/public/workshops/${SLUG}/`),
  new RegExp(`^${WEB}/src/components/demos/${SLUG}/`),
  new RegExp(`^${WEB}/src/lib/demo-cases/${SLUG}/`),
  new RegExp(`^${WEB}/content/skills/(?:stilllegung-pruefen|decommission-check)/`),
  new RegExp(`^${WEB}/src/lib/workshops-decommission(?:-kit|-deck(?:-prompts)?)?(?:\\.test)?\\.ts$`),
  new RegExp(`^${WEB}/src/components/plakat/hero-dim(?:-scene(?:\\.test)?\\.tsx|\\.css)$`),
  /^scripts\/__tests__\/workshop09-[^/]+$/,
];
const isOwn = (file) => OWN.some((pattern) => pattern.test(file));

/** Roots frozen whatever the base holds (the first published workshop kit and the shared deck engine). */
export const ALWAYS_FROZEN = [
  "scripts/workshop04",
  "scripts/workshops/deck-engine",
  `${WEB}/public/workshops/esg-berichte-mit-ki`,
  `${WEB}/content/skills/esg-nachweise`,
  `${WEB}/content/skills/esg-evidence`,
  `${WEB}/src/components/demos/esg-berichte-mit-ki`,
  `${WEB}/src/lib/demo-cases/esg-berichte-mit-ki`,
];

/** The root directories that belong to earlier workshops, from the files that exist at the base. */
export function frozenRoots(baseFiles) {
  const roots = new Set(ALWAYS_FROZEN);
  const slugs = new Set();
  const skills = new Set();
  for (const file of baseFiles) {
    if (isOwn(file)) continue;
    let match = /^(scripts\/(?:workshop\d{2}|course\d{2}))\//.exec(file);
    if (match) roots.add(match[1]);
    match = new RegExp(`^${WEB}/public/workshops/([^/]+)/`).exec(file);
    if (match) slugs.add(match[1]);
    match = new RegExp(`^${WEB}/content/skills/([^/]+)/`).exec(file);
    if (match) skills.add(match[1]);
  }
  for (const slug of slugs) {
    roots.add(`${WEB}/public/workshops/${slug}`);
    roots.add(`${WEB}/src/components/demos/${slug}`);
    roots.add(`${WEB}/src/lib/demo-cases/${slug}`);
  }
  for (const skill of skills) roots.add(`${WEB}/content/skills/${skill}`);
  return [...roots].sort();
}

const FILE_SETS = [
  { label: "content/vorlagen", test: (file) => file.startsWith(`${WEB}/content/vorlagen/`) },
  { label: "workshop registry module", test: (file) => new RegExp(`^${WEB}/src/lib/workshops-[^/]+\\.(?:ts|tsx)$`).test(file) },
  { label: "stage scene", test: (file) => new RegExp(`^${WEB}/src/components/plakat/hero-[^/]+(?:-scene(?:\\.test)?\\.tsx|\\.css)$`).test(file) },
  { label: "earlier workshop test", test: (file) => /^scripts\/__tests__\/(?:workshop|course)\d{2}-/.test(file) },
];

/**
 * Shared wiring that a new workshop must touch; printed, never a violation. Workshop 08's list plus the three shared
 * registry tests that hold every workshop's kit, frame and static links.
 */
export const SHARED_WIRING = [
  `${WEB}/src/app/workshops/workshop-copy.ts`,
  `${WEB}/src/app/workshops/workshops-content.tsx`,
  `${WEB}/src/app/workshops/workshops-content.test.tsx`,
  `${WEB}/src/app/workshops/[slug]/workshop-detail-content.tsx`,
  `${WEB}/src/app/workshops/[slug]/kit/page.test.tsx`,
  `${WEB}/src/app/demos/page.test.tsx`,
  `${WEB}/src/app/globals.css`,
  `${WEB}/src/app/kurse/learning-atlas.test.tsx`,
  `${WEB}/src/components/home/mobile-rails.tsx`,
  `${WEB}/src/components/home/mobile-rails.test.tsx`,
  `${WEB}/src/components/plakat/hero-motion.tsx`,
  `${WEB}/src/components/plakat/hero-motion.test.tsx`,
  `${WEB}/src/components/plakat/plakat.test.tsx`,
  `${WEB}/src/components/plakat/result-chart.tsx`,
  `${WEB}/src/components/workshops/action-pictures.tsx`,
  `${WEB}/src/lib/demos.test.ts`,
  `${WEB}/src/lib/plakat/palettes.test.ts`,
  `${WEB}/src/lib/workshop-stage.test.ts`,
  `${WEB}/src/lib/workshops.test.ts`,
  `${WEB}/src/lib/workshops-kit.test.ts`,
  `${WEB}/src/lib/workshops-frame.test.ts`,
  `${WEB}/src/lib/workshops-static-links.test.ts`,
  `${WEB}/docs/plakat-pairings.md`,
  `${WEB}/docs/seo/page-inventory.md`,
  `${WEB}/scripts/plakat/build-pairings.mjs`,
  `${WEB}/tests/e2e/fixtures/plakat-pixels.ts`,
  `${WEB}/tests/e2e/workshop-stage.spec.ts`,
  `${WEB}/tests/e2e/workshops.spec.ts`,
  "ASSET_MANIFEST.json",
  "package.json",
  "scripts/ci.mjs",
  `${WEB}/src/lib/workshops.ts`,
  `${WEB}/src/lib/analytics/registry.ts`,
  `${WEB}/src/lib/plakat/palettes.ts`,
  `${WEB}/src/lib/plakat/motifs.ts`,
  `${WEB}/src/lib/demos.ts`,
  `${WEB}/src/lib/glas.ts`,
  `${WEB}/src/lib/i18n/content-parity.ts`,
];

/**
 * changes: [{status: "A"|"M"|"D", path}]; baseFiles: every path at the base.
 * Returns {violations: [{path, status, root}], shared: [path]}.
 */
export function classify({ changes, baseFiles }) {
  const base = new Set(baseFiles);
  const roots = frozenRoots(baseFiles);
  const violations = [];
  const shared = [];
  for (const { status, path: file } of changes) {
    if (isOwn(file)) continue;
    if (SHARED_WIRING.includes(file)) {
      shared.push(file);
      continue;
    }
    const root = roots.find((candidate) => file.startsWith(`${candidate}/`));
    if (root) {
      violations.push({ path: file, status, root });
      continue;
    }
    const set = FILE_SETS.find((candidate) => candidate.test(file));
    if (set && status !== "A" && base.has(file)) violations.push({ path: file, status, root: set.label });
  }
  return { violations, shared };
}

/**
 * The earlier workshops' folders HEAD holds but the base does not: a stack the guard does not know. Returns the roots;
 * the caller fails when the list is not empty.
 */
export function unknownStack({ headFiles, baseFiles }) {
  const baseRoots = new Set(frozenRoots(baseFiles));
  const missing = new Set();
  for (const root of frozenRoots(headFiles)) {
    const match = /^scripts\/workshop(\d{2})$/.exec(root);
    if (match && Number(match[1]) >= NUMBER) continue;
    if (!baseRoots.has(root) && headFiles.some((file) => file.startsWith(`${root}/`))) missing.add(root);
  }
  return [...missing].sort();
}

function git(args, cwd) {
  return execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
}

function tryGit(args, cwd) {
  try {
    return { ok: true, out: git(args, cwd).trim() };
  } catch {
    return { ok: false, out: "" };
  }
}

/**
 * The base: the newest merge base of HEAD with origin/main and with every stacked branch that still exists on origin.
 * Throws (never returns a fallback) when git cannot compute the merge base with origin/main.
 */
export function mergeBase(cwd = process.cwd()) {
  const main = tryGit(["merge-base", "HEAD", "origin/main"], cwd);
  if (!main.ok || !/^[0-9a-f]{40}$/.test(main.out)) {
    throw new Error("freeze guard: cannot compute git merge-base HEAD origin/main. Fetch origin/main; the guard never passes without it.");
  }
  let base = main.out;
  for (const branch of STACKED_ON) {
    if (!tryGit(["rev-parse", "--verify", "--quiet", `refs/remotes/origin/${branch}`], cwd).ok) continue;
    const stacked = tryGit(["merge-base", "HEAD", `origin/${branch}`], cwd);
    if (!stacked.ok || !/^[0-9a-f]{40}$/.test(stacked.out)) continue;
    // the newer of the two: the one that has the other as an ancestor
    if (tryGit(["merge-base", "--is-ancestor", base, stacked.out], cwd).ok) base = stacked.out;
  }
  return base;
}

export function gitChanges(base, cwd = process.cwd()) {
  const changes = [];
  for (const line of git(["diff", "--name-status", "--no-renames", base], cwd).split("\n")) {
    if (!line) continue;
    const [status, ...rest] = line.split("\t");
    changes.push({ status: status[0], path: rest.join("\t") });
  }
  for (const file of git(["ls-files", "--others", "--exclude-standard"], cwd).split("\n")) if (file) changes.push({ status: "A", path: file });
  return changes;
}

export function filesAt(ref, cwd = process.cwd()) {
  return git(["ls-tree", "-r", "--name-only", ref], cwd).split("\n").filter(Boolean);
}

export function runFreezeGuard(cwd = process.cwd()) {
  const base = mergeBase(cwd);
  const baseFiles = filesAt(base, cwd);
  const unknown = unknownStack({ headFiles: filesAt("HEAD", cwd), baseFiles });
  if (unknown.length > 0) {
    throw new Error(`freeze guard: HEAD holds earlier workshop folders that the base ${base.slice(0, 10)} does not: ${unknown.join(", ")}. This branch is stacked on a branch the guard does not know; add it to STACKED_ON.`);
  }
  const result = classify({ changes: gitChanges(base, cwd), baseFiles });
  return { base, ...result };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let outcome;
  try {
    outcome = runFreezeGuard(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."));
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
  console.log(`freeze guard: base ${outcome.base.slice(0, 10)}; shared wiring touched: ${outcome.shared.length ? outcome.shared.join(", ") : "none"}`);
  if (outcome.violations.length === 0) {
    console.log("freeze guard: no path of an earlier workshop was touched.");
  } else {
    console.error(`freeze guard: ${outcome.violations.length} path(s) of earlier workshops were touched:`);
    for (const { status, path: file, root } of outcome.violations) console.error(`  ${status}  ${file}  (belongs to ${root})`);
    process.exit(1);
  }
}
