/**
 * The functions behind build-kit.mjs, verify-kit.mjs and kit-check.mjs (kept apart so the three can import each
 * other without a cycle): sources to entries, entries to zips, kit-facts.json and the ASSET_MANIFEST.json rows.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inspectZipArchive } from "../../packages/website/scripts/open-source/zip-inspection.mjs";
import { zipStore } from "../../packages/website/src/lib/zip/store.ts";
import { EDITIONS, kitSources } from "./kit-gen/assemble.mjs";
import { checkClaudeProofs, claudeFactsBlock, claudeValues, SOURCES_FILE } from "./kit-gen/claude-facts.mjs";
import { lineMap } from "./kit-gen/expected-io.mjs";
import { fill } from "./kit-gen/placeholders.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, "../..");
const WEBSITE = path.join(REPO_ROOT, "packages/website");
export const SLUG = "ursachen-mit-ki-finden";
export const SKILL_NAME = "ursachen-pruefen";
export const SKILL_SOURCE = path.join(WEBSITE, "content/skills", SKILL_NAME, "SKILL.md");
export const EXPECTED_PATH = path.join(HERE, "kit-gen/expected.json");
export const FACTS_PATH = path.join(HERE, "kit-facts.json");
export const MANIFEST_PATH = path.join(REPO_ROOT, "ASSET_MANIFEST.json");
/** Text that holds {{key}} placeholders: every Markdown file and the meeting transcripts in notes/. */
export const PROSE = /(\.md|^notes\/.*\.txt)$/;
/** The live chain (step1 to step5, then meetings), then the optional runs. Loading the data is step 1's first sentence. */
export const LIVE_CHAIN = ["step1", "step2", "step3", "step4", "step5", "meetings"];
export const PROMPT_FILES = [...LIVE_CHAIN, "withheld", "connector", "on-alert", "own-morning-check", "ask"].map((id) => `prompts/${id}.md`);
/**
 * The texts the deck shows word for word (its LIVE_PROMPTS: the project instructions on the setup slide, the six live
 * prompts, withheld on limits, on-alert on schedule, own-morning-check on yours, ask on now) plus the connector prompt. The kit
 * test pins their sha256, so an edit fails the kit test and the deck check at once.
 */
export const FROZEN_PROMPT_FILES = ["project-instructions.md", ...PROMPT_FILES];

export const KITS = {
  en: { name: "sivec-rca-kit", zip: "sivec-rca-kit.zip", label: "English edition of the Workshop 07 participant kit" },
  de: { name: "sivec-rca-kit-de", zip: "sivec-rca-kit-de.zip", label: "German edition of the Workshop 07 participant kit" },
};

export const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
export const zipPath = (edition) => path.join(WEBSITE, "public/workshops", SLUG, KITS[edition].zip);

export function loadExpected() {
  const text = readFileSync(EXPECTED_PATH, "utf8");
  return { text, values: JSON.parse(text), lines: lineMap(text) };
}

/** Path inside the kit folder to its final bytes, in byte order: filled prose, everything else as it is. */
export function kitEntries(edition, expected = loadExpected()) {
  const entries = new Map();
  const claude = claudeValues();
  for (const [rel, source] of kitSources(edition)) {
    const raw = readFileSync(source);
    entries.set(rel, PROSE.test(rel) ? new TextEncoder().encode(fill(raw.toString("utf8"), { ...expected, values: { ...expected.values, ...claude }, edition, file: `${EDITIONS[edition].dir}/${rel}` })) : new Uint8Array(raw));
  }
  // The product facts ({{claude.*}}) stand in the dated sources file word for word, or the build stops.
  if (!entries.has(SOURCES_FILE)) throw new Error(`${EDITIONS[edition].dir}: ${SOURCES_FILE} is missing`);
  checkClaudeProofs(new TextDecoder().decode(entries.get(SOURCES_FILE)), `${EDITIONS[edition].dir}/${SOURCES_FILE}`);
  return new Map([...entries].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

export function buildKit(edition, expected = loadExpected()) {
  const entries = kitEntries(edition, expected);
  const bytes = Buffer.from(zipStore([...entries].map(([file, data]) => ({ path: `${KITS[edition].name}/${file}`, data }))));
  inspectZipArchive(bytes, { label: KITS[edition].zip });
  return { edition, entries, bytes };
}

const decode = (bytes) => new TextDecoder().decode(bytes);

/** The size as the page prints it: whole KiB. */
function sizeLabel(bytes) {
  return `${Math.round(bytes / 1024)} KB`;
}

/** The facts the kit page, the deck and the demo read; every number is derived from the built zips. */
export function kitFacts(builds, expected = loadExpected()) {
  const facts = { slug: SLUG, skill: SKILL_NAME, skillSha256: sha256(readFileSync(SKILL_SOURCE)), tables: expected.values["kit.table_count"], dataFiles: expected.values["kit.data_files"], expectedLines: expected.lines, claudeFacts: claudeFactsBlock(), editions: {} };
  for (const { edition, entries, bytes } of builds) {
    const text = (file) => decode(entries.get(file));
    facts.editions[edition] = {
      zip: KITS[edition].zip,
      folder: KITS[edition].name,
      sizeBytes: bytes.length,
      sizeLabel: sizeLabel(bytes.length),
      sha256: sha256(bytes),
      fileCount: entries.size,
      files: [...entries.keys()],
      // every non-empty line: the title, the intro, the three steps, what you will see, after the workshop, then "More"
      startHere: text("START-HERE.md").trim().split("\n").filter((line) => line.trim() !== ""),
      rulesShort: text("project-instructions.md").trim().split("\n"),
      prompts: Object.fromEntries(PROMPT_FILES.map((file) => [file.replace(/^prompts\/|\.md$/g, ""), { file, sha256: sha256(entries.get(file)) }])),
      samples: Object.fromEntries(expected.values["digest.sample_dates"].map((date) => [date, { eml: `samples/digest-${date}.eml.txt`, html: `samples/digest-${date}.html`, sha256: expected.values[`digest.sample.${date}.sha256_${edition}`] }])),
      healthSamples: Object.fromEntries((expected.values["health.samples"] ?? []).map((id) => [id, { eml: `samples/digest-${id}.eml.txt`, html: `samples/digest-${id}.html`, sha256: expected.values[`digest.sample.${id}.sha256_${edition}`] }])),
      notes: (expected.values["notes.files"] ?? []).filter((file) => entries.has(file)),
    };
  }
  return `${JSON.stringify(facts, null, 2)}\n`;
}

const MANIFEST_PREFIX = `packages/website/public/workshops/${SLUG}/`;

/** The manifest with the two zip rows set; formatted exactly as the file is (two spaces, ASCII escapes). */
export function manifestWith(builds, current = readFileSync(MANIFEST_PATH, "utf8")) {
  const manifest = JSON.parse(current);
  for (const { edition, bytes } of builds) {
    const row = {
      path: `${MANIFEST_PREFIX}${KITS[edition].zip}`,
      sizeBytes: bytes.length,
      sha256: sha256(bytes),
      owner: "Tim Löhr",
      source: `Original Root Cause Analysis with AI workshop material (${KITS[edition].label}, invented company data), built by scripts/workshop07/build-kit.mjs, owner-authorized loehrning.ai publication`,
      license: "LicenseRef-Loehrning-Brand",
      redistribution: "Included for loehrning.ai course operation; no standalone reuse rights granted",
    };
    const index = manifest.assets.findIndex((asset) => asset.path === row.path);
    if (index >= 0) manifest.assets[index] = row;
    else {
      let last = -1;
      manifest.assets.forEach((asset, i) => {
        if (asset.path.startsWith(MANIFEST_PREFIX)) last = i;
      });
      manifest.assets.splice(last >= 0 ? last + 1 : manifest.assets.length, 0, row);
    }
  }
  return `${JSON.stringify(manifest, null, 2).replace(/[\u0080-￿]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`)}\n`;
}

export function plannedFiles(builds = Object.keys(KITS).map((edition) => buildKit(edition))) {
  const files = new Map();
  for (const build of builds) files.set(zipPath(build.edition), build.bytes);
  files.set(FACTS_PATH, Buffer.from(kitFacts(builds)));
  files.set(MANIFEST_PATH, Buffer.from(manifestWith(builds)));
  return { builds, files };
}
