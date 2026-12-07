/**
 * The functions behind build-kit.mjs, verify-kit.mjs and kit-check.mjs (kept apart so the three can import each
 * other without a cycle): sources to entries, entries to zips, kit-facts.json and the ASSET_MANIFEST.json rows.
 *
 * Three files of a kit are made here, not stored in kit-src: workspace/actions.csv (the twelve actions in the
 * edition's words), workspace/FACTS-<read day>.md (kit-gen/facts.mjs) and answers/expected.json (the answer key).
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inspectZipArchive } from "../../packages/website/scripts/open-source/zip-inspection.mjs";
import { zipStore } from "../../packages/website/src/lib/zip/store.ts";
import { EDITIONS, kitSources } from "./kit-gen/assemble.mjs";
import { checkClaudeProofs, claudeFactsBlock, claudeValues } from "./kit-gen/claude-facts.mjs";
import { formatCsv } from "./kit-gen/csv.mjs";
import { lineMap } from "./kit-gen/expected-io.mjs";
import { factsBlock, FACTS_FILE, renderFacts } from "./kit-gen/facts.mjs";
import { fill } from "./kit-gen/placeholders.mjs";
import { claudeUiMarkdown } from "../../packages/website/src/lib/claude-ui.ts";
import { ACTIONS } from "./kit-gen/plan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, "../..");
const WEBSITE = path.join(REPO_ROOT, "packages/website");
export const SLUG = "apps-mit-claude-ausliefern";
export const SKILL_NAMES = { en: "ship-check", de: "ausliefern-pruefen" };
export const SKILL_NAME = SKILL_NAMES.de;
export const SKILL_SOURCE = path.join(WEBSITE, "content/skills", SKILL_NAME, "SKILL.md");
export const EXPECTED_PATH = path.join(HERE, "kit-gen/expected.json");
export const FACTS_PATH = path.join(HERE, "kit-facts.json");
export const MANIFEST_PATH = path.join(REPO_ROOT, "ASSET_MANIFEST.json");
/** Text that holds {{key}} placeholders: every Markdown file. */
export const PROSE = /\.md$/;
/** The kit's prompts in the order of the five steps, then the one for the reader's own app. */
export const PROMPT_FILES = ["step1", "step2", "step3", "step4", "step5", "own-app"].map((id) => `prompts/${id}.md`);
/**
 * The texts the deck, the kit page and the demo show word for word: the project instructions and the prompts. The kit
 * test pins their sha256, so an edit fails the kit test at once.
 */
export const FROZEN_PROMPT_FILES = ["project-instructions.md", ...PROMPT_FILES];
/** The three virtual files and where each edition's copy lives. */
export const ACTIONS_FILE = "workspace/actions.csv";
export const FACTS_ENTRY = `workspace/${FACTS_FILE}`;
export const EXPECTED_ENTRY = "answers/expected.json";

export const KITS = {
  en: { name: "birkenhof-ship-kit", zip: "birkenhof-ship-kit.zip", label: "English edition of the Workshop 08 participant kit" },
  de: { name: "birkenhof-ship-kit-de", zip: "birkenhof-ship-kit-de.zip", label: "German edition of the Workshop 08 participant kit" },
};

export const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
export const zipPath = (edition) => path.join(WEBSITE, "public/workshops", SLUG, KITS[edition].zip);

export function loadExpected() {
  const text = readFileSync(EXPECTED_PATH, "utf8");
  return { text, values: JSON.parse(text), lines: lineMap(text) };
}

const encode = (text) => new TextEncoder().encode(text);

/** workspace/actions.csv: the twelve actions of step 2 in the edition's words (the effect is the answer, so it is not here). */
export function actionsCsv(edition) {
  return formatCsv(["id", "action"], ACTIONS.map((action) => [action.id, action[edition === "de" ? "de" : "en"]]));
}

/** The marker line of START-HERE.md becomes the install text of the site (src/lib/claude-ui.ts), so the steps never differ from the site. */
function withInstallText(text, edition) {
  const marker = `<!-- claude-ui:${edition} -->`;
  const count = text.split(marker).length - 1;
  if (count > 1) throw new Error(`the marker ${marker} may stand once`);
  return count === 1 ? text.replace(marker, claudeUiMarkdown(edition, SKILL_NAMES[edition]).trimEnd()) : text;
}

/** Path inside the kit folder to its final bytes, in byte order: filled prose, everything else as it is. */
export function kitEntries(edition, expected = loadExpected()) {
  const entries = new Map();
  const claude = claudeValues();
  for (const [rel, source] of kitSources(edition)) {
    const raw = readFileSync(source);
    entries.set(rel, PROSE.test(rel) ? encode(withInstallText(fill(raw.toString("utf8"), { ...expected, values: { ...expected.values, ...claude }, edition, file: `${EDITIONS[edition].dir}/${rel}` }), edition)) : new Uint8Array(raw));
  }
  entries.set(ACTIONS_FILE, encode(actionsCsv(edition)));
  const factsText = renderFacts(edition);
  // The product facts ({{claude.*}}) stand in the dated facts file word for word, or the build stops.
  checkClaudeProofs(factsText, `${EDITIONS[edition].dir}/${FACTS_ENTRY}`);
  entries.set(FACTS_ENTRY, encode(factsText));
  entries.set(EXPECTED_ENTRY, encode(expected.text));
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
  const facts = {
    slug: SLUG,
    skill: SKILL_NAME,
    skillSha256: sha256(readFileSync(SKILL_SOURCE)),
    dataFiles: expected.values["kit.chat_files"],
    expectedLines: expected.lines,
    claudeFacts: claudeFactsBlock(),
    facts: factsBlock(),
    editions: {},
  };
  for (const { edition, entries, bytes } of builds) {
    const text = (file) => decode(entries.get(file));
    const skill = SKILL_NAMES[edition];
    facts.editions[edition] = {
      zip: KITS[edition].zip,
      folder: KITS[edition].name,
      skill,
      skillSha256: sha256(readFileSync(path.join(WEBSITE, "content/skills", skill, "SKILL.md"))),
      sizeBytes: bytes.length,
      sizeLabel: sizeLabel(bytes.length),
      sha256: sha256(bytes),
      fileCount: entries.size,
      files: [...entries.keys()],
      // every non-empty line: the title, the intro, the table of the five steps, the check, "More"
      startHere: text("START-HERE.md").trim().split("\n").filter((line) => line.trim() !== ""),
      instructions: text("project-instructions.md").trim().split("\n").filter((line) => line.trim() !== ""),
      prompts: Object.fromEntries(PROMPT_FILES.map((file) => [file.replace(/^prompts\/|\.md$/g, ""), { file, sha256: sha256(entries.get(file)) }])),
      workspace: [...entries.keys()].filter((file) => file.startsWith("workspace/")),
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
      source: `Original Shipping and Running Apps with Claude workshop material (${KITS[edition].label}, invented company data), built by scripts/workshop08/build-kit.mjs, owner-authorized loehrning.ai publication`,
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
