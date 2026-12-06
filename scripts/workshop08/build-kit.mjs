#!/usr/bin/env node
/**
 * Builds the two kits of Workshop 08 ("Shipping and Running Apps with Claude", Birkenhof Software) into
 * packages/website/public/workshops/apps-mit-claude-ausliefern/:
 *
 *   birkenhof-ship-kit.zip      English edition  (folder birkenhof-ship-kit/)
 *   birkenhof-ship-kit-de.zip   German edition   (folder birkenhof-ship-kit-de/)
 *
 * The seeded data in kit-src/common is overlaid with kit-src/kit or kit-src/kit-de. Three files are made here: the
 * actions list, the dated facts file and the answer key. Each locale's skill ships separately at /skills/ship-check.zip
 * (EN) or /skills/ausliefern-pruefen.zip (DE). Its sha256 goes into that edition's kit-facts.json entry. Prose (.md)
 * holds {{key}} placeholders filled from kit-gen/expected.json (kit-gen/placeholders.mjs); nothing else is changed.
 *
 * The archives are written with the site's one zip writer (STORE, CRC-32, 1980-01-01, UTF-8 names), entries in
 * byte order, and pass the repository's zip inspection before they are written. The same run refreshes the
 * ASSET_MANIFEST.json rows of the two zips and scripts/workshop08/kit-facts.json (the facts the pages read).
 *
 * Usage (from the repository root):
 *   node scripts/workshop08/build-kit.mjs           writes the zips, the manifest rows and kit-facts.json
 *   node scripts/workshop08/build-kit.mjs --check   writes nothing; exits 1 when anything differs, and runs the
 *                                                   generator check, the recount, verify-kit and the shell scenarios
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { KITS, plannedFiles, zipPath } from "./kit-lib.mjs";

export * from "./kit-lib.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readIfPresent = (file) => { try { return readFileSync(file); } catch (error) { if (error.code === "ENOENT") return null; throw error; } };

async function main() {
  const check = process.argv.includes("--check");
  const { builds, files } = plannedFiles();
  const differing = [...files].filter(([file, bytes]) => !readIfPresent(file)?.equals(bytes));
  if (!check) {
    for (const [file, bytes] of differing) writeFileSync(file, bytes);
    for (const { edition, bytes, entries } of builds) console.log(`${differing.some(([file]) => file === zipPath(edition)) ? "wrote" : "up to date"} ${path.relative(REPO_ROOT, zipPath(edition))} (${bytes.length} bytes, ${entries.size} files)`);
    console.log(differing.length === 0 ? "nothing to write" : `${differing.length} file(s) written`);
    return;
  }
  let failed = false;
  for (const [file] of differing) {
    console.error(`${path.relative(REPO_ROOT, file)} differs from its sources; run node scripts/workshop08/build-kit.mjs`);
    failed = true;
  }
  const { runChecks } = await import("./kit-check.mjs");
  if (!(await runChecks(builds))) failed = true;
  if (failed) process.exit(1);
  console.log(`kit check passed: ${builds.map(({ edition, bytes, entries }) => `${KITS[edition].zip} ${bytes.length} bytes ${entries.size} files`).join(", ")}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
