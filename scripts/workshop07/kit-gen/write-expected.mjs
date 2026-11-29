#!/usr/bin/env node
/**
 * Writes the answer key of Workshop 07 and the three sample digests.
 *
 *   node scripts/workshop07/kit-gen/write-expected.mjs            writes kit-gen/expected.json, both kits' answers/expected.json
 *                                                                  and samples/digest-<date>.eml.txt and .html in both kits
 *   node scripts/workshop07/kit-gen/write-expected.mjs --check    writes nothing, exits 1 when any of them differs
 *
 * The values come from oracle.mjs; the digest samples are written by the kit's own tools/daily_digest.py
 * (python3 -I) on the assembled kit, and their hashes are part of the key.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assemble, EDITIONS, SRC } from "./assemble.mjs";
import { formatExpected } from "./expected-io.mjs";
import { renderAll } from "./generate.mjs";
import { analyse, SAMPLE_DATES } from "./oracle.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const EXPECTED_PATH = path.join(HERE, "expected.json");

const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

/** {edition: {"samples/digest-<date>.eml.txt": text, ".html": text}} made by the real Python tool. */
export function renderSamples() {
  const out = {};
  for (const edition of Object.keys(EDITIONS)) {
    const work = mkdtempSync(path.join(os.tmpdir(), `w07-samples-${edition}-`));
    try {
      assemble(edition, work);
      const python = (...args) => execFileSync("python3", ["-I", ...args], { cwd: work, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
      python("tools/build_db.py", "--db", "sivec.db");
      out[edition] = {};
      for (const date of SAMPLE_DATES) {
        python("tools/daily_digest.py", "--db", "sivec.db", "--as-of", date, "--outbox", "outbox");
        out[edition][`samples/digest-${date}.eml.txt`] = readFileSync(path.join(work, `outbox/digest-${date}.eml`), "utf8");
        out[edition][`samples/digest-${date}.html`] = readFileSync(path.join(work, `outbox/digest-${date}.html`), "utf8");
      }
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  }
  return out;
}

/** The whole answer key: oracle values, then the sample hashes. */
export function buildExpected(samples = renderSamples()) {
  const values = analyse(renderAll());
  for (const date of SAMPLE_DATES) {
    for (const edition of Object.keys(EDITIONS)) {
      values[`digest.sample.${date}.sha256_${edition}`] = sha(samples[edition][`samples/digest-${date}.eml.txt`]);
    }
  }
  return values;
}

function targets(text, samples) {
  const files = new Map([[EXPECTED_PATH, text]]);
  for (const [edition, { dir }] of Object.entries(EDITIONS)) {
    files.set(path.join(SRC, dir, "answers/expected.json"), text);
    for (const [rel, body] of Object.entries(samples[edition])) files.set(path.join(SRC, dir, rel), body);
  }
  return files;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const samples = renderSamples();
  const text = formatExpected(buildExpected(samples));
  const files = targets(text, samples);
  if (process.argv.includes("--check")) {
    const differing = [...files].filter(([file, body]) => !existsSync(file) || readFileSync(file, "utf8") !== body).map(([file]) => path.relative(SRC, file));
    console.log(`${files.size - differing.length} of ${files.size} answer and sample files are up to date.`);
    for (const file of differing) console.log(`differs: ${file}`);
    process.exit(differing.length === 0 ? 0 : 1);
  }
  for (const [file, body] of files) {
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, body);
  }
  console.log(`wrote ${files.size} files (${Object.keys(JSON.parse(text)).length} keys in expected.json)`);
}
