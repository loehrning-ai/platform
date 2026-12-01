/**
 * Puts one edition of the kit together on disk: kit-src/<edition> (prose, data, digest.json) over kit-src/common
 * (the Python tools and the SQL). Used by write-expected.mjs and the tests to run the Python tools on the real files.
 */
import { cpSync, mkdirSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SRC = path.resolve(HERE, "../kit-src");
export const EDITIONS = { en: { dir: "kit", name: "sivec-rca-kit" }, de: { dir: "kit-de", name: "sivec-rca-kit-de" } };

const SKIP = new Set([".DS_Store", "port.txt", "sivec.db", "__pycache__"]);

/** Every file under a folder, as forward-slash paths relative to it, in byte order. */
export function listFiles(root, base = "") {
  const out = [];
  for (const entry of readdirSync(path.join(root, base)).sort()) {
    if (SKIP.has(entry) || entry.endsWith(".pyc")) continue;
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

/** Copies common and then the edition's own files into destination. */
export function assemble(edition, destination) {
  mkdirSync(destination, { recursive: true });
  for (const source of [path.join(SRC, "common"), path.join(SRC, EDITIONS[edition].dir)]) {
    cpSync(source, destination, { recursive: true, filter: (file) => !SKIP.has(path.basename(file)) && !file.endsWith(".pyc") });
  }
}
