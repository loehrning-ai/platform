/**
 * Puts one edition of the Workshop 09 kit together: the files of kit-src/<edition> over the shared files of
 * kit-src/common (the eight seeded data files, answers/order.txt and answers/check-order.sh). The two virtual files
 * (workspace/FACTS-<read day>.md and answers/expected.json) are made by kit-lib.mjs.
 */
import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SRC = path.resolve(HERE, "../kit-src");
export const EDITIONS = { en: { dir: "kit", name: "birkenhof-close-kit" }, de: { dir: "kit-de", name: "birkenhof-close-kit-de" } };

const SKIP = new Set([".DS_Store", "state"]);

/** Every file under a folder, as forward-slash paths relative to it, in byte order. */
export function listFiles(root, base = "") {
  const out = [];
  for (const entry of readdirSync(path.join(root, base)).sort()) {
    if (SKIP.has(entry)) continue;
    const rel = base ? `${base}/${entry}` : entry;
    if (statSync(path.join(root, rel)).isDirectory()) out.push(...listFiles(root, rel));
    else out.push(rel);
  }
  return out;
}

/** {relative path: absolute source path} of one edition: the edition's own files over the common ones. */
export function kitSources(edition) {
  const map = new Map();
  for (const root of [path.join(SRC, "common"), path.join(SRC, EDITIONS[edition].dir)]) {
    for (const rel of listFiles(root)) map.set(rel, path.join(root, rel));
  }
  return new Map([...map].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}
