#!/usr/bin/env node
/**
 * Verifies the built kits of Workshop 09 against their answer key and their rules.
 *
 *   node scripts/workshop09/verify-kit.mjs     exits 1 and lists every problem it finds
 *
 * Checks, per edition and across both: the file list; the data files against the hashes and row counts of
 * expected.json; the planted object (one app with an ended processing contract and one CNAME) and where it may be named;
 * every prompt is short, ends in one newline and names only files of workspace/; START-HERE is short before "More",
 * opens with three numbered steps and names every file; the project instructions hold three numbered rules and never
 * name the planted app; the order check is plain POSIX sh; the step 1 table of ANSWERS.md is in the order of the answer
 * key; the product facts stand in the dated facts file; vendor names stay in that file; no binary; only .example
 * domains and addresses; no phone-like number; no path, id shape or word that must stay out of a public repo; no
 * dash, question heading, banned or vote word; real umlauts in German; every file the prose names exists; no bare
 * number that has a key; the two editions share their data bytes and their placeholders.
 * Not yet checked: that "Birkenhof" and the invented app names are free of real marks (no public register was compiled).
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { env as processEnv } from "node:process";
import { fileURLToPath } from "node:url";
import { EDITIONS, kitSources } from "./kit-gen/assemble.mjs";
import { checkClaudeProofs, claudeValues } from "./kit-gen/claude-facts.mjs";
import { parseCsvObjects } from "./kit-gen/csv.mjs";
import { DATA_FILES, ORDER_FILE } from "./kit-gen/generate.mjs";
import { placeholdersIn } from "./kit-gen/placeholders.mjs";
import { HASH_KEYS } from "./kit-gen/write-expected.mjs";
import { buildKit, CHECK_ORDER, EXPECTED_ENTRY, FACTS_ENTRY, KITS, loadExpected, PROMPT_FILES, PROSE } from "./kit-lib.mjs";

const decoder = new TextDecoder("utf-8", { fatal: true });
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

const TEXT_EXTENSIONS = new Set([".md", ".csv", ".json", ".txt", ".sh"]);
/** Vendor, product and source names: they stand only in the dated facts file. */
export const VENDOR_NAMES = [
  "Vercel", "Supabase", "GitHub", "GitLab", "Google", "Amazon", "AWS", "Azure", "Microsoft", "Cloudflare", "Netlify", "Heroku",
  "GoDaddy", "Namecheap", "Anthropic", "OpenAI", "Hetzner", "Guardio", "Kaspersky", "ThreatDown", "Malwarebytes", "SecurityWeek",
  "UniSuper", "Flexera", "Bitkom",
];
/** START-HERE: at most this many non-empty lines before "More". */
export const START_MAIN_LINES = 30;
/** project-instructions.md: the numbered rules every chat of the project carries. */
export const INSTRUCTION_RULES = 3;
/** A prompt a person sends: at most this many words. */
export const PROMPT_MAX_WORDS = 90;
/** The files the planted CNAME may be named in (the case data, the answers and the start file). */
export const PLANTED_ALLOWED = new Set(["workspace/inventory.json", "workspace/actions.csv", "workspace/steps-shuffled.txt", "answers/ANSWERS.md", "answers/expected.json"]);
/** The exact list of files of a kit folder. */
export const KIT_FILES = [
  "CHANGELOG.md", "START-HERE.md", "YOUR-APPS.md", "project-instructions.md",
  "answers/ANSWERS.md", CHECK_ORDER, EXPECTED_ENTRY, ORDER_FILE,
  ...PROMPT_FILES,
  ...DATA_FILES, FACTS_ENTRY,
].sort();
/** Paths, ids and shapes that must never reach a public repository (names live in PUBLIC_NAME_DENYLIST only). */
const FORBIDDEN_IN_PUBLIC = [
  new RegExp(["CLAUDE", "md"].join("\\.")),
  new RegExp(["AGENTS", "md"].join("\\.")),
  new RegExp(`\\.${"claude"}/(?!skills/)`),
  new RegExp(["mavengence", "obsidian"].join("_")),
  new RegExp(`/${"Users"}/`),
  new RegExp(`/${"private"}/${"tmp"}`),
  new RegExp(`\\b${"plans"}/`),
  new RegExp(`\\b${"plan"} [0-9]{3}\\b`),
  new RegExp("scratch" + "pad", "i"),
  new RegExp(`(?<![\\w.])\\.${"env"}\\b`),
  new RegExp(`\\b${"team"}_[A-Za-z0-9]{20,}`),
  new RegExp(`\\b${"trig"}_[0-9A-Za-z]+`),
  new RegExp(`\\b${"env"}_[0-9A-Za-z]{10,}`),
  new RegExp(`\\b${"C0"}[A-Z0-9]{9}\\b`),
  new RegExp(`\\b3[0-9]{11}\\b`),
  new RegExp(`@${"gmail"}`, "i"),
];
/** What POSIX sh, dash and busybox sh do not know. */
export const BASHISMS = [
  [/\[\[/, "[[ ]]"], [/<\(/, "process substitution"], [/echo\s+-e\b/, "echo -e"], [/\bsource\s/, "source"],
  [/\w=\(/, "array"], [/\$\{[^}]*\/\/[^}]*\}/, "${var//x/y}"], [/\$\{[^}]*\^[^}]*\}/, "${var^}"], [/\$'/, "$'..'"], [/\blocal\s/, "local"], [/\[ [^\]]*==/, "== in [ ]"], [/&>/, "&>"], [/\bread\s+-[a-z]*[ptsn]/, "read -p/-t/-s/-n"],
];
/** A host name with a real top-level domain; every invented address ends in .example and is not matched. */
const DOMAIN = /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|de|org|net|io|app|dev|ai|eu|me|mk|co|uk)\b/gi;
/** The two real hosts the prose may name: the site the skill comes from and the Claude app the install text names. */
const SITE_DOMAINS = new Set(["loehrning.ai", "claude.ai"]);
/** Banned words of the copy rules (the facts file quotes pages and is exempt). */
const BANNED = /(konform|compliant|Freitag|Friday|dringend|\burgent|Deadline|Countdown|Stempel|\bstamp\b|\bscores?\b|Punkte\b|Überraschung|surprise|\bChef\b|\bboss\b)/i;
const VOTES = /\b(voting|vote|poll|show of hands|Abstimmung|abstimmen|Handzeichen)\b/i;

/** The numbers with a key: every number in expected.json and the product facts that has two digits or a decimal point. */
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
    const token = String(Number(match[0].replace(",", ".")));
    if (numbers.has(token)) found.push({ token, key: numbers.get(token) });
  }
  return found;
}

/** A shell file without its comment lines: the code both editions share. */
export const codeOnly = (text) => text.split("\n").filter((line) => !/^\s*#(?!!)/.test(line)).join("\n");

/** Files named in backticks (and the prompt paths named bare). */
function fileMentions(text) {
  const out = new Set();
  for (const match of text.matchAll(/`((?:workspace|prompts|answers)\/[A-Za-z0-9_.<>-]*|START-HERE\.md|YOUR-APPS\.md|CHANGELOG\.md|project-instructions\.md)`/g)) out.add(match[1]);
  for (const match of text.matchAll(/(?<![\w/.-])((?:workspace|prompts|answers)\/[A-Za-z0-9_-]+\.(?:md|csv|json|txt|sh))\b/g)) out.add(match[1]);
  return [...out];
}

/** The numbered lines of a Markdown text ("1. ..."), without their number. */
export function numberedRules(text) {
  return text.split("\n").flatMap((line) => {
    const match = /^\d+\. (.+)$/.exec(line.trim());
    return match ? [match[1]] : [];
  });
}

/** The app column of the step 1 table of ANSWERS.md, in order. */
export function answerRanking(text) {
  const part = text.split(/^## /m).find((section) => /^(Schritt|Step) 1\b/.test(section)) ?? "";
  return part.split("\n").filter((line) => /^\| [a-z]+ \|/.test(line)).map((line) => line.split("|")[1].trim());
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
    const workspace = [...entries.keys()].filter((file) => file.startsWith("workspace/"));
    if (workspace.length !== values["kit.chat_files"]) fail(`${KITS[edition].name}: ${workspace.length} files in workspace/, expected.json says ${values["kit.chat_files"]}`);
    if (PROMPT_FILES.filter((file) => entries.has(file)).length !== values["kit.prompt_count"]) fail(`${KITS[edition].name}: the prompts are not ${values["kit.prompt_count"]}`);
    for (const [file, key] of Object.entries(HASH_KEYS)) {
      const bytes = entries.get(file);
      if (!bytes) fail(`${where(file)}: missing`);
      else if (sha(bytes) !== values[`hash.${key}`]) fail(`${where(file)}: sha256 differs from expected.json`);
    }
    const rows = (file) => parseCsvObjects(get(file)).length;
    const counts = {
      "rows.bill": rows("workspace/bill.csv"),
      "rows.usage": rows("workspace/usage.csv"),
      "rows.actions": rows("workspace/actions.csv"),
      "rows.heartbeat": rows("workspace/heartbeat.csv"),
      "rows.steps": get("workspace/steps-shuffled.txt").trimEnd().split("\n").length - 1,
      "rows.inventory": JSON.parse(get("workspace/inventory.json") || "{\"apps\":[]}").apps.length,
    };
    for (const [key, count] of Object.entries(counts)) if (count !== values[key]) fail(`${KITS[edition].name}: ${count} rows, ${key} says ${values[key]}`);
    if (JSON.stringify(JSON.parse(get(EXPECTED_ENTRY))) !== JSON.stringify(values)) fail(`${where(EXPECTED_ENTRY)}: is not the answer key`);
    if (get(ORDER_FILE) !== `${values["order.example"].join("\n")}\n`) fail(`${where(ORDER_FILE)}: is not order.example`);

    // 2. the planted object: one app whose processing contract ended, with exactly one CNAME
    const inventory = JSON.parse(get("workspace/inventory.json") || "{\"apps\":[]}");
    const ended = inventory.apps.filter((app) => app.auftragsverarbeitung_endete);
    const cname = ended[0]?.dns ?? [];
    if (ended.length !== 1 || ended[0].app !== values["planted.app"] || cname.length !== 1 || cname[0].typ !== "CNAME" || cname[0].name !== values["planted.cname"] || cname[0].ziel !== values["planted.target"] || cname[0].ttl !== values["planted.ttl"]) fail(`${where("workspace/inventory.json")}: the planted app is not exactly one app with one CNAME as expected.json says`);
    for (const [file, bytes] of entries) if (decoder.decode(bytes).includes(values["planted.cname"]) && !PLANTED_ALLOWED.has(file)) fail(`${where(file)}: names the planted CNAME, which only ${[...PLANTED_ALLOWED].join(", ")} may`);

    // 3. START-HERE, prompts, instructions
    const start = get("START-HERE.md");
    const more = start.search(/^## (More|Mehr)$/m);
    if (more < 0) fail(`${where("START-HERE.md")}: has no section "More" / "Mehr"`);
    const mainLines = (more < 0 ? start : start.slice(0, more)).split("\n").filter((line) => line.trim() !== "");
    if (mainLines.length > START_MAIN_LINES) fail(`${where("START-HERE.md")}: ${mainLines.length} lines before More, at most ${START_MAIN_LINES}`);
    if (numberedRules(start.split(/^## /m)[0]).length !== 3) fail(`${where("START-HERE.md")}: does not open with three numbered steps`);
    const named = new Set(fileMentions(start));
    for (const file of PROMPT_FILES) if (!named.has(file)) fail(`${where("START-HERE.md")}: does not name ${file}`);
    for (const file of ["YOUR-APPS.md", "CHANGELOG.md", "project-instructions.md", "answers/ANSWERS.md", "answers/expected.json", CHECK_ORDER, ORDER_FILE, "workspace/", FACTS_ENTRY]) if (!start.includes(file)) fail(`${where("START-HERE.md")}: does not name ${file}`);
    for (const file of DATA_FILES) if (!start.includes(`\`${path.basename(file)}\``)) fail(`${where("START-HERE.md")}: does not name ${path.basename(file)}`);
    const attachable = new Set(workspace.map((file) => file.replace(/^workspace\//, "")));
    for (const file of PROMPT_FILES) {
      const text = get(file);
      if (!text.endsWith("\n") || text.endsWith("\n\n")) fail(`${where(file)}: must end with exactly one newline`);
      const words = text.trim().split(/\s+/).length;
      if (words > PROMPT_MAX_WORDS) fail(`${where(file)}: ${words} words, a prompt holds at most ${PROMPT_MAX_WORDS}`);
      for (const mention of text.match(/\b[\w-]+\.(?:csv|json|txt|sh|md)\b/g) ?? []) if (!attachable.has(mention)) fail(`${where(file)}: names ${mention}, which is not in workspace/`);
    }
    const instructions = get("project-instructions.md");
    if (numberedRules(instructions).length !== INSTRUCTION_RULES) fail(`${where("project-instructions.md")}: ${numberedRules(instructions).length} numbered rules, it must hold ${INSTRUCTION_RULES}`);
    if (instructions.includes(values["planted.app"]) || instructions.includes(values["planted.cname"])) fail(`${where("project-instructions.md")}: names the planted app`);
    if (!get("YOUR-APPS.md").includes("prompts/own-apps.md")) fail(`${where("YOUR-APPS.md")}: does not name prompts/own-apps.md`);
    try {
      checkClaudeProofs(get(FACTS_ENTRY), where(FACTS_ENTRY));
    } catch (error) {
      fail(error.message);
    }
    if (JSON.stringify(answerRanking(get("answers/ANSWERS.md"))) !== JSON.stringify(values["cost.ranking"])) fail(`${where("answers/ANSWERS.md")}: the step 1 table is not in the order of cost.ranking`);

    // 4. the order check: plain POSIX sh with awk
    const script = get(CHECK_ORDER);
    if (!script.startsWith("#!/bin/sh\n")) fail(`${where(CHECK_ORDER)}: does not start with #!/bin/sh`);
    for (const [pattern, label] of BASHISMS) if (pattern.test(codeOnly(script))) fail(`${where(CHECK_ORDER)}: uses ${label}, which sh, dash and busybox may not know`);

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
      for (const match of text.matchAll(/[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+)/g)) if (match[1].includes(".") && !/\.example$/i.test(match[1])) fail(`${where(file)}: e-mail address outside .example: ${match[0]}`);
      if (file !== FACTS_ENTRY) {
        // the answer key's own key names ("planted.app") are not domains: only its values are looked at
        const scanned = file === EXPECTED_ENTRY ? Object.values(values).flat().join("\n") : text;
        for (const match of scanned.matchAll(DOMAIN)) if (!SITE_DOMAINS.has(match[0].toLowerCase())) fail(`${where(file)}: names a domain outside .example: ${match[0]}`);
      }
      if (/(?<![\w.:/-])\+\d[\d ()-]{6,}\d/.test(text) || /(?<![\w.-])\(\d{3}\)\s?\d{3}-\d{4}/.test(text) || /(?<![\w.:/-])0\d{2,4}[ /-]\d{5,}/.test(text)) fail(`${where(file)}: holds a phone-like number`);
      if (file !== FACTS_ENTRY) for (const name of VENDOR_NAMES) if (new RegExp(`(?<![\\p{L}])${name}(?![\\p{L}])`, "iu").test(text)) fail(`${where(file)}: vendor name "${name}" stands outside ${FACTS_ENTRY}`);
      for (const pattern of FORBIDDEN_IN_PUBLIC) if (pattern.test(text)) fail(`${where(file)}: holds ${pattern} (must stay out of a public repository)`);
      for (const word of denied) if (text.toLowerCase().includes(word)) fail(`${where(file)}: holds a word of PUBLIC_NAME_DENYLIST`);
      if (/[‒–—―]/.test(text)) fail(`${where(file)}: holds an en or em dash`);
      if (/\.(md|txt)$/.test(file) && /^#{1,6}\s.*\?\s*$/m.test(text)) fail(`${where(file)}: a heading is a question`);
      if (PROSE.test(file) && file !== FACTS_ENTRY && BANNED.test(text.replace(/```[\s\S]*?```/g, " "))) fail(`${where(file)}: holds a banned word`);
      if (PROSE.test(file) && VOTES.test(text)) fail(`${where(file)}: asks the room to vote`);
      if (edition === "de" && PROSE.test(file) && /\b(fuer|ueber|koennen|moechte|waehrend|zurueck|pruefe|Pruefe|loeschen|Loeschen|aendern|naechste)\b/.test(text)) fail(`${where(file)}: ASCII stand-in for an umlaut`);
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
    for (const file of [...DATA_FILES, ORDER_FILE, CHECK_ORDER, EXPECTED_ENTRY]) if (!b.entries.get(file) || !a.entries.get(file) || sha(b.entries.get(file)) !== sha(a.entries.get(file))) fail(`${file}: differs between the editions (it must not)`);
    for (const file of [...PROMPT_FILES, "START-HERE.md", "project-instructions.md", "answers/ANSWERS.md", "YOUR-APPS.md", "CHANGELOG.md"]) {
      const keys = (edition) => placeholdersIn(readFileSync(kitSources(edition).get(file), "utf8")).map((p) => p.raw).sort().join(",");
      if (keys("en") !== keys("de")) fail(`${file}: the editions use different placeholders`);
    }
    const rules = (build) => numberedRules(decoder.decode(build.entries.get("project-instructions.md"))).length;
    if (rules(a) !== rules(b)) fail("project-instructions.md: the editions hold a different number of rules");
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
