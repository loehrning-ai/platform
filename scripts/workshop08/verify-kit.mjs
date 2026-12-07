#!/usr/bin/env node
/**
 * Verifies the built kits of Workshop 08 against their answer key and their rules.
 *
 *   node scripts/workshop08/verify-kit.mjs     exits 1 and lists every problem it finds
 *
 * Checks, per edition and across both: the file list; the data files against the hashes and row counts of
 * expected.json; the planted Auftragsboard commit stands only in the files that may name it; every prompt equals its
 * source with the placeholders filled, is short, and names only files that are in the kit; START-HERE is short before
 * "More" and names every file or its folder; the project instructions hold six sections; every shell script is plain
 * POSIX sh (no bashism) and the scripts of both editions differ only in comments; the fenced scripts of ANSWERS.md are
 * the same in both editions; the product facts stand in the dated facts file; vendor names stay in that file; no
 * binary; no e-mail outside .example and no phone-like number; no path or word that must stay out of a public repo;
 * the two editions share their data bytes.
 * Not yet checked: that "Birkenhof" and the invented service names are free of real marks (no public register was compiled).
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { env as processEnv } from "node:process";
import { fileURLToPath } from "node:url";
import { EDITIONS, kitSources } from "./kit-gen/assemble.mjs";
import { checkClaudeProofs, claudeValues } from "./kit-gen/claude-facts.mjs";
import { parseCsvObjects } from "./kit-gen/csv.mjs";
import { DATA_FILES } from "./kit-gen/generate.mjs";
import { placeholdersIn } from "./kit-gen/placeholders.mjs";
import { ACTIONS_FILE, buildKit, EXPECTED_ENTRY, FACTS_ENTRY, KITS, loadExpected, PROMPT_FILES, PROSE } from "./kit-lib.mjs";

const decoder = new TextDecoder("utf-8", { fatal: true });
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

const TEXT_EXTENSIONS = new Set([".md", ".csv", ".json", ".txt", ".sh"]);
/** Vendor and product names: they stand only in the dated facts file. */
export const VENDOR_NAMES = ["Vercel", "GitHub", "GitLab", "Google", "Amazon", "AWS", "Azure", "Microsoft", "Cloudflare", "Terraform", "Datadog", "Sentry", "Netlify", "Heroku", "Supabase", "PagerDuty", "UptimeRobot", "Anthropic", "OpenAI", "Hetzner", "Scaleway"];
/** START-HERE: at most this many non-empty lines before "More". */
export const START_MAIN_LINES = 30;
/** project-instructions.md: the sections every chat of the project carries. */
export const INSTRUCTION_SECTIONS = 6;
/** A prompt a person sends: at most this many words. */
export const PROMPT_MAX_WORDS = 90;
/** The files the planted commit may be named in. */
export const PLANTED_ALLOWED = new Set(["workspace/deployments.jsonl.txt", "workspace/checks-24h.jsonl.txt", "workspace/claims-a.json", "workspace/claims-b.json", "answers/ANSWERS.md", "answers/expected.json", "START-HERE.md"]);
/** The exact list of files of a kit folder. */
export const KIT_FILES = [
  "CHANGELOG.md", "START-HERE.md", "YOUR-SERVICES.md", "project-instructions.md",
  "answers/ANSWERS.md", "answers/expected.json",
  ...PROMPT_FILES,
  ...DATA_FILES, ACTIONS_FILE, FACTS_ENTRY, "workspace/apply.sh", "workspace/bindings.txt", "workspace/verify.sh",
].sort();
const FORBIDDEN_IN_PUBLIC = [
  new RegExp(["CLAUDE", "md"].join("\\.")),
  new RegExp(["AGENTS", "md"].join("\\.")),
  new RegExp(`\\.${"claude"}/(?!skills/)`),
  new RegExp(["mavengence", "obsidian"].join("_")),
  new RegExp(`/${"Users"}/`),
  new RegExp(`/${"private"}/${"tmp"}`),
  new RegExp(`\\b${"plans"}/`),
  new RegExp("scratch" + "pad", "i"),
];
/** What POSIX sh, dash and busybox sh do not know. */
export const BASHISMS = [
  [/\[\[/, "[[ ]]"], [/<\(/, "process substitution"], [/\bfunction\s+\w+/, "function keyword"], [/echo\s+-e\b/, "echo -e"], [/\bsource\s/, "source"],
  [/\w=\(/, "array"], [/\$\{[^}]*\/\/[^}]*\}/, "${var//x/y}"], [/\$\{[^}]*\^[^}]*\}/, "${var^}"], [/\$'/, "$'..'"], [/\blocal\s/, "local"], [/\[ [^\]]*==/, "== in [ ]"], [/&>/, "&>"], [/\bread\s+-[a-z]*[ptsn]/, "read -p/-t/-s/-n"],
];

/** The numbers with a key: every number in expected.json that has two digits or a decimal point. */
function numbersWithKeys(values) {
  const set = new Map();
  const add = (n, key) => {
    const token = String(Math.abs(n));
    if (token.replace(".", "").length >= 2 && !set.has(token)) set.set(token, key);
  };
  for (const [key, value] of Object.entries(values)) {
    if (typeof value === "number") add(value, key);
    else if (typeof value === "string" && /^-?\d+(\.\d+)?$/.test(value)) add(Number(value), key);
  }
  return set;
}

/** The text of a prose file without placeholders, dates, links, file names and code that hold numbers. */
function barePart(text) {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\{\{[^{}]+\}\}/g, " ")
    .replace(/\d{4}-\d{2}-\d{2}/g, " ")
    .replace(/\b\d{1,2}\.\d{1,2}\.\d{4}\b/g, " ")
    .replace(/\d{1,2}:\d{2}(?::\d{2})?/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/\b[A-Za-z]+[-_][A-Za-z0-9_-]*\d[A-Za-z0-9_-]*\b/g, " ");
}

export function bareNumbers(text, numbers) {
  const found = [];
  for (const match of barePart(text).matchAll(/(?<![\w.])\d+(?:[.,]\d+)?(?![\w])/g)) {
    const token = match[0].replace(",", ".");
    if (numbers.has(token)) found.push({ token, key: numbers.get(token) });
  }
  return found;
}

/** The fenced blocks of a Markdown file whose info string is `lang name`: {name: code}. */
export function fencedBlocks(text) {
  const blocks = {};
  for (const match of text.matchAll(/```(\w+) ([\w.-]+)\n([\s\S]*?)```/g)) blocks[match[2]] = match[3];
  return blocks;
}

/** A shell file without its comment lines: the code both editions must share. */
export const codeOnly = (text) => text.split("\n").filter((line) => !/^\s*#(?!!)/.test(line)).join("\n");

function fileMentions(text) {
  const out = new Set();
  for (const match of text.matchAll(/`((?:workspace|prompts|answers)\/[A-Za-z0-9_.<>-]*|START-HERE\.md|YOUR-SERVICES\.md|CHANGELOG\.md|project-instructions\.md)`/g)) out.add(match[1]);
  return [...out];
}

/** The bullet count of every "## " section of the project instructions. */
export function instructionSections(text) {
  return text.split(/^## /m).slice(1).map((section) => section.split("\n").filter((line) => /^(- |\d\. )/.test(line)).length);
}

export function verifyKit(builds = Object.keys(KITS).map((edition) => buildKit(edition)), expected = loadExpected()) {
  const problems = [];
  const fail = (message) => problems.push(message);
  const { values } = expected;
  const numbers = new Map([...numbersWithKeys(claudeValues()), ...numbersWithKeys(values)]);
  /** Names that must never reach a public file; the list lives only in the environment variable. */
  const denied = (processEnv.PUBLIC_NAME_DENYLIST ?? "").split(",").map((word) => word.trim().toLowerCase()).filter(Boolean);

  for (const { edition, entries } of builds) {
    const where = (file) => `${KITS[edition].name}/${file}`;
    const get = (file) => {
      const bytes = entries.get(file);
      if (!bytes) {
        fail(`${where(file)}: missing`);
        return "";
      }
      return decoder.decode(bytes);
    };

    // 1. the file list and the data
    if (JSON.stringify([...entries.keys()]) !== JSON.stringify(KIT_FILES)) fail(`${KITS[edition].name}: the file list is not the one of the design (${entries.size} files, expected ${KIT_FILES.length})`);
    if (entries.size !== values["kit.file_count"]) fail(`${KITS[edition].name}: ${entries.size} files, expected.json says ${values["kit.file_count"]}`);
    const hashKey = { "workspace/services.csv": "services", "workspace/services.json": "services_json", "workspace/checks.csv": "checks", "workspace/deployments.jsonl.txt": "deployments", "workspace/checks-24h.jsonl.txt": "checks_24h", "workspace/claims-a.json": "claims_a", "workspace/claims-b.json": "claims_b" };
    for (const [file, key] of Object.entries(hashKey)) {
      const bytes = entries.get(file);
      if (!bytes) fail(`${where(file)}: missing`);
      else if (sha(bytes) !== values[`hash.${key}`]) fail(`${where(file)}: sha256 differs from expected.json`);
    }
    const counts = { "workspace/services.csv": ["rows.services", (t) => parseCsvObjects(t).length], "workspace/checks.csv": ["rows.checks", (t) => parseCsvObjects(t).length], [ACTIONS_FILE]: ["rows.actions", (t) => parseCsvObjects(t).length], "workspace/deployments.jsonl.txt": ["rows.deployments", (t) => t.trimEnd().split("\n").length], "workspace/checks-24h.jsonl.txt": ["rows.checks_24h", (t) => t.trimEnd().split("\n").length] };
    for (const [file, [key, count]] of Object.entries(counts)) if (count(get(file)) !== values[key]) fail(`${where(file)}: row count differs from ${key}`);
    if (JSON.stringify(JSON.parse(get(EXPECTED_ENTRY))) !== JSON.stringify(values)) fail(`${where(EXPECTED_ENTRY)}: is not the answer key`);
    const jsonl = (file) => get(file).trimEnd().split("\n");
    for (const file of ["workspace/deployments.jsonl.txt", "workspace/checks-24h.jsonl.txt"]) {
      for (const [index, row] of jsonl(file).entries()) {
        try {
          JSON.parse(row);
        } catch {
          fail(`${where(file)}: line ${index + 1} is not JSON`);
          break;
        }
        // the scripts cut fields out with awk: compact, no space after a colon or comma
        if (/":\s|,\s"/.test(row)) {
          fail(`${where(file)}: line ${index + 1} is not compact`);
          break;
        }
      }
    }

    // 2. the planted object
    const planted = jsonl("workspace/deployments.jsonl.txt").map((row) => JSON.parse(row)).filter((row) => row.commit === values["planted.commit"]);
    if (planted.length !== 1 || planted[0].service !== "auftragsboard" || planted[0].revision !== values["planted.revision"] || planted[0].digest !== values["planted.digest"] || planted[0].event !== "promote") fail(`${where("workspace/deployments.jsonl.txt")}: the planted release is not exactly one promote of the Auftragsboard`);
    for (const [file, bytes] of entries) if (decoder.decode(bytes).includes(values["planted.commit"]) && !PLANTED_ALLOWED.has(file)) fail(`${where(file)}: names the planted commit, which only ${[...PLANTED_ALLOWED].join(", ")} may`);

    // 3. START-HERE, prompts, tree
    const start = get("START-HERE.md");
    const more = start.search(/^## (More|Mehr)$/m);
    if (more < 0) fail(`${where("START-HERE.md")}: has no section "More" / "Mehr"`);
    const mainLines = (more < 0 ? start : start.slice(0, more)).split("\n").filter((line) => line.trim() !== "");
    if (mainLines.length > START_MAIN_LINES) fail(`${where("START-HERE.md")}: ${mainLines.length} lines before More, at most ${START_MAIN_LINES}`);
    const named = new Set(fileMentions(start));
    for (const file of PROMPT_FILES) if (!named.has(file)) fail(`${where("START-HERE.md")}: does not name ${file}`);
    for (const file of ["YOUR-SERVICES.md", "CHANGELOG.md", "project-instructions.md", "answers/ANSWERS.md", "answers/expected.json", "workspace/", FACTS_ENTRY, "prompts/own-app.md"]) if (!start.includes(file.replace(/^workspace\/FACTS.*$/, "workspace/FACTS"))) fail(`${where("START-HERE.md")}: does not name ${file}`);
    for (const file of ["services.csv", "actions.csv", "apply.sh", "verify.sh", "claims-a.json", "claims-b.json", "bindings.txt", "checks.csv", "deployments.jsonl.txt", "checks-24h.jsonl.txt"]) if (!start.includes(`\`${file}\``)) fail(`${where("START-HERE.md")}: does not name ${file}`);
    const attachable = new Set([...entries.keys()].filter((file) => file.startsWith("workspace/")).map((file) => file.replace(/^workspace\//, "")));
    for (const file of PROMPT_FILES) {
      const text = get(file);
      if (!text.endsWith("\n") || text.endsWith("\n\n")) fail(`${where(file)}: must end with exactly one newline`);
      if (/\{\{|\}\}/.test(text)) fail(`${where(file)}: an unfilled placeholder is left`);
      const words = text.trim().split(/\s+/).length;
      if (words > PROMPT_MAX_WORDS) fail(`${where(file)}: ${words} words, a prompt holds at most ${PROMPT_MAX_WORDS}`);
      for (const mention of text.match(/\b[\w-]+\.(?:csv|json|jsonl\.txt|sh|txt)\b/g) ?? []) if (!attachable.has(mention) && mention !== "services.csv") fail(`${where(file)}: names ${mention}, which is not in workspace/`);
    }
    const instructions = get("project-instructions.md");
    if (instructionSections(instructions).length !== INSTRUCTION_SECTIONS) fail(`${where("project-instructions.md")}: ${instructionSections(instructions).length} sections, it must hold ${INSTRUCTION_SECTIONS}`);
    for (const word of ["--dry-run", "Workshop 05"]) if (!instructions.includes(word)) fail(`${where("project-instructions.md")}: does not name ${word}`);
    try {
      checkClaudeProofs(get(FACTS_ENTRY), where(FACTS_ENTRY));
    } catch (error) {
      fail(error.message);
    }

    // 4. scripts: plain POSIX sh, and the answers' blocks run as they are
    const scripts = ["workspace/apply.sh", "workspace/verify.sh"];
    const answers = fencedBlocks(get("answers/ANSWERS.md"));
    const shellTexts = [...scripts.map((file) => [file, get(file)]), ...Object.entries(answers).filter(([name]) => name.endsWith(".sh")).map(([name, code]) => [`answers/ANSWERS.md ${name}`, code])];
    for (const [name, text] of shellTexts) {
      if (name.endsWith(".sh") && !text.startsWith("#!/bin/sh\n")) fail(`${where(name)}: does not start with #!/bin/sh`);
      // awk programs have functions too: the keyword is only a bashism in a file without awk
      for (const [pattern, label] of BASHISMS) if (!(label === "function keyword" && /\bawk\b/.test(text)) && pattern.test(codeOnly(text))) fail(`${where(name)}: uses ${label}, which sh, dash and busybox may not know`);
    }
    for (const name of ["fix-section-2", "rollback.sh", "alert.sh"]) if (!(name in answers)) fail(`${where("answers/ANSWERS.md")}: has no fenced block ${name}`);

    // 5. every file, one by one
    for (const [file, bytes] of entries) {
      const extension = path.extname(file);
      if (!TEXT_EXTENSIONS.has(extension)) fail(`${where(file)}: ${extension || "no extension"} is not a text file type`);
      let text;
      try {
        text = decoder.decode(bytes);
      } catch {
        fail(`${where(file)}: not valid UTF-8 (binary)`);
        continue;
      }
      if (text.includes("\0")) fail(`${where(file)}: holds a NUL byte (binary)`);
      if (/\{\{|\}\}/.test(text)) fail(`${where(file)}: an unfilled placeholder is left`);
      for (const match of text.matchAll(/[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+)/g)) if (match[1].includes(".") && !/\.example$/i.test(match[1]) && !/^\d+(\.\d+)+$/.test(match[1])) fail(`${where(file)}: e-mail address outside .example: ${match[0]}`);
      if (/(?<![\w.:/-])\+\d[\d ()-]{6,}\d/.test(text) || /(?<![\w.-])\(\d{3}\)\s?\d{3}-\d{4}/.test(text) || /(?<![\w.:/-])0\d{2,4}[ /-]\d{5,}/.test(text)) fail(`${where(file)}: holds a phone-like number`);
      if (file !== FACTS_ENTRY) for (const name of VENDOR_NAMES) if (new RegExp(`(?<![\\p{L}])${name}(?![\\p{L}])`, "iu").test(text)) fail(`${where(file)}: vendor name "${name}" stands outside ${FACTS_ENTRY}`);
      for (const pattern of FORBIDDEN_IN_PUBLIC) if (pattern.test(text)) fail(`${where(file)}: holds ${pattern} (must stay out of a public repository)`);
      for (const word of denied) if (text.toLowerCase().includes(word)) fail(`${where(file)}: holds a word of PUBLIC_NAME_DENYLIST`);
      if (/[–—]/.test(text)) fail(`${where(file)}: holds an en or em dash`);
      if (/\.(md|txt)$/.test(file) && /^#{1,6}\s.*\?\s*$/m.test(text)) fail(`${where(file)}: a heading is a question`);
      if (PROSE.test(file) && file !== FACTS_ENTRY && /(konform|compliant|Freitag|Friday|dringend|\burgent|Deadline|Countdown|Stempel|\bstamp\b|\bscores?\b|Punkte\b|Überraschung|surprise|\bChef\b|\bboss\b)/i.test(text.replace(/```[\s\S]*?```/g, " "))) fail(`${where(file)}: holds a banned word`);
      if (PROSE.test(file) && /\b(voting|vote|poll|show of hands|Abstimmung|abstimmen|Handzeichen)\b/i.test(text)) fail(`${where(file)}: asks the room to vote`);
      if (edition === "de" && PROSE.test(file) && /\b(fuer|ueber|koennen|moechte|waehrend|zurueck|pruefe|Pruefe)\b/.test(text)) fail(`${where(file)}: ASCII stand-in for an umlaut`);
    }

    // 6. every file the prose names exists
    for (const [file] of entries) {
      if (!PROSE.test(file)) continue;
      for (const mention of fileMentions(get(file))) {
        if (mention.includes("<")) continue;
        if (!entries.has(mention) && ![...entries.keys()].some((name) => name.startsWith(mention))) fail(`${where(file)}: names ${mention}, which is not in the kit`);
      }
    }

    // 7. bare numbers in prose
    for (const [rel, source] of kitSources(edition)) {
      if (!PROSE.test(rel) || rel === "CHANGELOG.md") continue;
      for (const { token, key } of bareNumbers(readFileSync(source, "utf8"), numbers)) fail(`${EDITIONS[edition].dir}/${rel}: bare number ${token} has the key ${key}; write {{${key}}}`);
    }
  }

  // 8. across the two editions
  const [a, b] = builds;
  if (a && b) {
    if (JSON.stringify([...a.entries.keys()]) !== JSON.stringify([...b.entries.keys()])) fail("the two editions hold different file lists");
    for (const file of [...DATA_FILES, EXPECTED_ENTRY]) if (!b.entries.get(file) || sha(b.entries.get(file)) !== sha(a.entries.get(file))) fail(`${file}: differs between the editions (it must not)`);
    for (const file of ["workspace/apply.sh", "workspace/verify.sh"]) if (codeOnly(decoder.decode(a.entries.get(file))) !== codeOnly(decoder.decode(b.entries.get(file)))) fail(`${file}: the code differs between the editions (only comments may)`);
    const blocks = (build) => fencedBlocks(decoder.decode(build.entries.get("answers/ANSWERS.md")));
    for (const name of ["fix-section-2", "rollback.sh", "alert.sh"]) if (codeOnly(blocks(a)[name] ?? "x") !== codeOnly(blocks(b)[name] ?? "y")) fail(`answers/ANSWERS.md ${name}: the code differs between the editions`);
    for (const file of [...PROMPT_FILES, "START-HERE.md", "project-instructions.md", "answers/ANSWERS.md"]) {
      const keys = (edition) => placeholdersIn(readFileSync(kitSources(edition).get(file), "utf8")).map((p) => p.raw).sort().join(",");
      if (keys("en") !== keys("de")) fail(`${file}: the editions use different placeholders`);
    }
    const shape = (edition) => instructionSections(decoder.decode(builds.find((x) => x.edition === edition).entries.get("project-instructions.md"))).join(",");
    if (shape("en") !== shape("de")) fail(`project-instructions.md: the sections hold ${shape("en")} bullets in English and ${shape("de")} in German`);
  }
  return problems;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const problems = verifyKit();
  if (problems.length === 0) {
    console.log("verify-kit: both kits pass.");
  } else {
    console.error(`verify-kit: ${problems.length} problem(s)`);
    for (const problem of problems) console.error(`  ${problem}`);
    process.exit(1);
  }
}
