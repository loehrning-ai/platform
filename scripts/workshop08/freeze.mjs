#!/usr/bin/env node
/**
 * The frozen-path guard: a new workshop may add its own files and edit a few shared wiring files, but it must not
 * touch anything that belongs to an earlier workshop.
 *
 *   node scripts/workshop08/freeze.mjs          exits 1 and lists every violation; exits 2 when the merge base is unknown
 *
 * This is workshop 08's guard, so workshop 08's own paths are not "earlier", also after it has been merged and shows
 * up in the merge base (OWN below). Everything of every other workshop stays frozen.
 *
 * Path based, never hash pins. It asks git for `git merge-base HEAD origin/main` and fails loudly when it cannot
 * (a shallow clone without origin/main would otherwise pass silently). The changes are the tracked files that differ
 * from the merge base, in the working tree as well as in commits, plus every untracked file that is not ignored.
 *
 * What an earlier workshop owns is read from the merge base itself, so the list can never go stale:
 *   - directory roots (any added, modified or deleted path under them is a violation):
 *       scripts/workshopNN/ and scripts/courseNN/ that exist at the merge base, scripts/workshops/deck-engine/,
 *       packages/website/public/workshops/<slug>/, content/skills/<name>/, src/components/demos/<slug>/ and
 *       src/lib/demo-cases/<slug>/ for every slug or skill that exists at the merge base
 *   - file sets (a modified or deleted file that exists at the merge base is a violation; a new file is fine):
 *       content/vorlagen/*, the registry modules src/lib/workshops-*.ts(x) and their tests, the stage scenes
 *       src/components/plakat/hero-*-scene.tsx with their css and tests, and the earlier workshops' tests in
 *       scripts/__tests__/ (workshopNN-* and courseNN-*)
 * Shared wiring files (the registry, the palette list, the analytics registry, ASSET_MANIFEST.json, package.json and
 * scripts/ci.mjs) may change and are printed. That their edits are additive is not yet checked.
 */
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEB = "packages/website";
const SLUG = "apps-mit-claude-ausliefern";

/** What workshop 08 itself owns; exact roots and files, nothing wider. */
export const OWN = [
  /^scripts\/workshop08\//,
  new RegExp(`^${WEB}/public/workshops/${SLUG}/`),
  new RegExp(`^${WEB}/src/components/demos/${SLUG}/`),
  new RegExp(`^${WEB}/src/lib/demo-cases/${SLUG}/`),
  new RegExp(`^${WEB}/content/skills/(?:ausliefern-pruefen|ship-check)/`),
  new RegExp(`^${WEB}/src/lib/workshops-app-operations(?:-kit|-deck(?:-prompts)?)?(?:\\.test)?\\.ts$`),
  new RegExp(`^${WEB}/src/components/plakat/hero-gate(?:-scene(?:\\.test)?\\.tsx|\\.css)$`),
  /^scripts\/__tests__\/workshop08-[^/]+$/,
];
const isOwn = (file) => OWN.some((pattern) => pattern.test(file));

/** The root directories that belong to earlier workshops, from the files that exist at the merge base. */
export function frozenRoots(baseFiles) {
  const roots = new Set(["scripts/workshops/deck-engine"]);
  const slugs = new Set();
  const skills = new Set();
  for (const file of baseFiles) {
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
 * Shared wiring that a new workshop must touch; printed, never a violation. Workshop 08 touches more than 07 did: the
 * workshops hub copy and its content component, the detail page, the shared tests that count workshops, the plakat
 * showcase files and the e2e fixtures that list every workshop.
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
 * changes: [{status: "A"|"M"|"D", path}]; baseFiles: every path at the merge base.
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

function git(args, cwd) {
  return execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
}

/** The merge base with origin/main; throws (never returns a fallback) when git cannot say. */
export function mergeBase(cwd = process.cwd()) {
  try {
    const base = git(["merge-base", "HEAD", "origin/main"], cwd).trim();
    if (!/^[0-9a-f]{40}$/.test(base)) throw new Error(`unexpected output: ${base}`);
    return base;
  } catch (error) {
    throw new Error(`freeze guard: cannot compute git merge-base HEAD origin/main (${String(error.message).split("\n")[0]}). Fetch origin/main; the guard never passes without it.`);
  }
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

export function baseFilesAt(base, cwd = process.cwd()) {
  return git(["ls-tree", "-r", "--name-only", base], cwd).split("\n").filter(Boolean);
}

export function runFreezeGuard(cwd = process.cwd()) {
  const base = mergeBase(cwd);
  const result = classify({ changes: gitChanges(base, cwd), baseFiles: baseFilesAt(base, cwd) });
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
  console.log(`freeze guard: merge base ${outcome.base.slice(0, 10)}; shared wiring touched: ${outcome.shared.length ? outcome.shared.join(", ") : "none"}`);
  if (outcome.violations.length === 0) {
    console.log("freeze guard: no path of an earlier workshop was touched.");
  } else {
    console.error(`freeze guard: ${outcome.violations.length} path(s) of earlier workshops were touched:`);
    for (const { status, path: file, root } of outcome.violations) console.error(`  ${status}  ${file}  (belongs to ${root})`);
    process.exit(1);
  }
}
