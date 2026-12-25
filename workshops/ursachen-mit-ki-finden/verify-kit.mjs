#!/usr/bin/env node
/**
 * Verifies the built kits of Workshop 07 against their answer key and their rules.
 *
 *   node workshops/ursachen-mit-ki-finden/verify-kit.mjs     exits 1 and lists every problem it finds
 *
 * Checks, per edition and across both: CSV bytes against the hashes in expected.json; the planted ticket and its
 * place; no courier row in the change log; heavy items always in stock; every prompt equals its source with the
 * placeholders filled, is a short sentence of at most 20 words without table or column names, and both editions use the
 * same keys; no bare number in prose that has a key; START-HERE is short before "More", its configuration block parses
 * and starts the pinned DBHub with --config, and it names every file or its folder; YOUR-DATA.md names the take-home
 * files; every file the prose names exists; the forms on paper are gone; the project instructions hold five sections;
 * known-causes.md and the read-only DBHub setup (tools/dbhub.toml, a pinned version, never --dsn alone) are there; the
 * example briefings are labelled and short; the product facts stand in the dated sources file; no binary; no e-mail
 * outside .example and no phone-like number; a denylist of real brand names; no Python newer than 3.9 in the tools; no
 * path or word that must stay out of a public repo; the two editions share their data, tools and answers byte for byte.
 * Not yet checked: that "Sivec" and the invented product names are free of real marks (no public register was compiled).
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildKit, KITS, loadExpected, PROMPT_FILES, PROSE } from "./kit-lib.mjs";
import { EDITIONS, kitSources } from "./kit-gen/assemble.mjs";
import { checkClaudeProofs, claudeValues, SOURCES_FILE } from "./kit-gen/claude-facts.mjs";
import { parseCsvObjects } from "./kit-gen/csv.mjs";
import { placeholdersIn } from "./kit-gen/placeholders.mjs";

const decoder = new TextDecoder("utf-8", { fatal: true });
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

const TEXT_EXTENSIONS = new Set([".md", ".csv", ".json", ".py", ".sql", ".txt", ".toml"]);
/** Real outdoor, courier and shop brands that must not appear in the invented data or prose. */
export const REAL_NAMES = ["North Face", "Patagonia", "Arc'teryx", "Salomon", "Black Diamond", "Deuter", "Osprey", "Jack Wolfskin", "Fjällräven", "Columbia", "Mammut", "Decathlon", "Lowa", "Meindl", "Hanwag", "Scarpa", "DHL", "FedEx", "DPD", "GLS", "Hermes", "Deutsche Post", "Amazon", "Zalando", "Otto"];
const UNDATED_ALLOWED = new Set([SOURCES_FILE]);
/** START-HERE: at most this many non-empty lines before "More" (title, intro, three steps, mornings, help, own data). */
export const START_MAIN_LINES = 35;
/** project-instructions.md: the sections every chat of the project carries. */
export const INSTRUCTION_SECTIONS = 5;
/** A sentence a person types: at most this many words, and no table or column name. */
export const PROMPT_MAX_WORDS = 20;
/** Words of the forms on paper that round 6 removed; the room now takes part by voice, hands or chat. */
const PAPER_WORDS = /(\bpaper\/|Ursachenbogen|Quellenplan|Regelkarte|rca-sheet|strata-plan|field-card|transfer-sheet|missing-sheet|\bBogen\b|Dein erster Verdacht|schreib auf|write it down)/i;
/** Files the prose names that exist only after you run the kit. */
const GENERATED = [/^sivec\.db$/];
const FORBIDDEN_IN_PUBLIC = [
  new RegExp(["CLAUDE", "md"].join("\\.")),
  new RegExp(["AGENTS", "md"].join("\\.")),
  // `.claude/skills/` is allowed: it is the skill install path of the shared Claude UI block (src/features/workshops/demos/lib/claude-ui.ts), the same
  // exception the repository's zip inspection makes; every other `.claude/` path stays forbidden.
  new RegExp(`\\.${"claude"}/(?!skills/)`),
  new RegExp(["mavengence", "obsidian"].join("_")),
  new RegExp(`/${"Users"}/`),
  new RegExp(`/${"private"}/${"tmp"}`),
  new RegExp(`\\b${"plans"}/`),
  new RegExp("scratch" + "pad", "i"),
];

/** Numbers with a key: every number in expected.json that has two digits or a decimal point. */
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

/** The text of a prose file without placeholders, dates, links and code spans that name files or commands. */
function barePart(text) {
  return text
    .replace(/\{\{[^{}]+\}\}/g, " ")
    .replace(/\d{4}-\d{2}-\d{2}/g, " ")
    .replace(/\b\d{1,2}\.\d{1,2}\.\d{4}\b/g, " ")
    .replace(/\d{1,2}:\d{2}(?::\d{2})?/g, " ")
    .replace(/\b\d+\/\d+\b/g, " ")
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

function pythonScan(name, source) {
  const problems = [];
  if (/\)\s*->\s*[^:\n]*\|\s*None|:\s*[A-Za-z_\[\], ]+\s*\|\s*None/.test(source)) problems.push(`${name}: "| None" annotation needs Python 3.10`);
  if (/zip\([^)]*strict\s*=/.test(source)) problems.push(`${name}: zip(strict=) needs Python 3.10`);
  if (/\.removeprefix\(|\.removesuffix\(/.test(source)) problems.push(`${name}: str.removeprefix needs Python 3.9 only partly; avoid`);
  if (/^\s*match\s+\S+.*:\s*$/m.test(source) && /^\s*case\s+.*:\s*$/m.test(source)) problems.push(`${name}: match statement needs Python 3.10`);
  try {
    execFileSync("python3", ["-I", "-c", "import ast, sys\nast.parse(sys.stdin.read(), feature_version=(3, 9))"], { input: source, stdio: ["pipe", "pipe", "pipe"] });
  } catch (error) {
    problems.push(`${name}: does not parse as Python 3.9: ${String(error.stderr ?? error.message).trim().split("\n").pop()}`);
  }
  return problems;
}

function fileMentions(text) {
  const out = new Set();
  for (const match of text.matchAll(/`((?:data|prompts|answers|tools|examples|skill|notes)\/[A-Za-z0-9_./<>-]*|START-HERE\.md|YOUR-DATA\.md|SCHEDULING\.md|CONNECT\.md|METHODS\.md|CHANGELOG\.md|project-instructions\.md|known-causes\.md|sources-\d{4}-\d{2}-\d{2}\.md)`/g)) out.add(match[1]);
  return [...out];
}

/** The bullet count of every "## " section of the project instructions. */
export function instructionSections(text) {
  return text.split(/^## /m).slice(1).map((section) => section.split("\n").filter((line) => line.startsWith("- ")).length);
}

export function verifyKit(builds = Object.keys(KITS).map((edition) => buildKit(edition)), expected = loadExpected()) {
  const problems = [];
  const fail = (message) => problems.push(message);
  const { values } = expected;
  // The product facts count as keyed numbers too (claude.chat_files ...); the keys of expected.json win a tie.
  const numbers = new Map([...numbersWithKeys(claudeValues()), ...numbersWithKeys(values)]);
  /** Names that must never reach a public file; the list lives only in the environment variable. */
  const denied = (process.env.PUBLIC_NAME_DENYLIST ?? "").split(",").map((word) => word.trim().toLowerCase()).filter(Boolean);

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

    // 1. data: bytes against hashes, rows against counts
    for (const table of ["products", "orders", "order_lines", "web_funnel_daily", "meta_ads_daily", "google_ads_daily", "payments_hourly", "stock_daily", "courier_services", "shipments", "tickets", "change_log"]) {
      const bytes = entries.get(`data/${table}.csv`);
      if (!bytes) fail(`${where(`data/${table}.csv`)}: missing`);
      else if (sha(bytes) !== values[`hash.${table}`]) fail(`${where(`data/${table}.csv`)}: sha256 differs from expected.json`);
      else if (parseCsvObjects(decoder.decode(bytes)).length !== values[`rows.${table}`]) fail(`${where(`data/${table}.csv`)}: row count differs from expected.json`);
    }
    // 2. the planted ticket, the change log, the stock
    const tickets = parseCsvObjects(get("data/tickets.csv"));
    const planted = tickets.find((row) => row.ticket_id === values["planted.ticket_id"]);
    if (!planted) fail(`${where("data/tickets.csv")}: planted ticket missing`);
    else {
      for (const field of ["created_at", "country", "category", "body", "body_en", "customer_email"]) if (planted[field] !== values[`planted.${field}`]) fail(`${where("data/tickets.csv")}: planted ${field} differs from expected.json`);
      const before = tickets.filter((row) => row.created_at.slice(0, 10) <= values["suspects.deploy_date"]).length;
      if (before !== values["tickets.count_through_deploy"] || tickets.findIndex((row) => row === planted) !== before) fail(`${where("data/tickets.csv")}: the planted ticket is not number ${before + 1}`);
      if (planted.created_at.slice(0, 10) !== "2026-11-04") fail(`${where("data/tickets.csv")}: the planted ticket is not on 2026-11-04`);
    }
    if (parseCsvObjects(get("data/change_log.csv")).some((row) => /courier/i.test(`${row.source} ${row.text}`))) fail(`${where("data/change_log.csv")}: holds a courier row`);
    const heavy = new Set(parseCsvObjects(get("data/products.csv")).filter((row) => Number(row.weight_g) > values["rules.weight_split_g"]).map((row) => row.product_id));
    if (parseCsvObjects(get("data/stock_daily.csv")).some((row) => heavy.has(row.product_id) && Number(row.on_hand) <= 0)) fail(`${where("data/stock_daily.csv")}: a product over ${values["rules.weight_split_g"]} g is out of stock`);

    // 3. the example briefings: labelled as an example, a title, and no more lines than the instructions allow
    const examples = [...entries.keys()].filter((file) => file.startsWith("examples/"));
    if (examples.length === 0) fail(`${where("examples/")}: no example briefing`);
    for (const file of examples) {
      const [label, , title, , ...body] = get(file).trimEnd().split("\n");
      if (!label?.startsWith(edition === "de" ? "Beispiel: " : "Example: ")) fail(`${where(file)}: the first line does not say that this is an example`);
      if (!title?.startsWith("# ")) fail(`${where(file)}: has no title in line 3`);
      const lines = body.filter((line) => line.trim() !== "").length;
      if (lines > values["rules.briefing_max_lines"]) fail(`${where(file)}: ${lines} lines, a briefing holds at most ${values["rules.briefing_max_lines"]}`);
    }

    // 3b. the meeting notes: every file the key names, every speaker a role from the header, never a name
    for (const file of values["notes.files"] ?? []) {
      const lines = get(file).split("\n");
      const roles = new Set([...(lines[2] ?? "").matchAll(/\b([A-Z]{2,3}) /g)].map((m) => m[1]));
      for (const line of lines) {
        const turn = /^\[(\d\d:\d\d:\d\d)\] ([^:]+):/.exec(line);
        if (/^\[/.test(line) && !turn) fail(`${where(file)}: a turn without a time stamp and a role: ${line.slice(0, 40)}`);
        if (turn && !roles.has(turn[2])) fail(`${where(file)}: speaker "${turn[2]}" is not a role of the header`);
      }
    }

    // 4. START-HERE, prompts, tree
    const start = get("START-HERE.md");
    const more = start.search(/^## (More|Mehr)$/m);
    if (more < 0) fail(`${where("START-HERE.md")}: has no section "More" / "Mehr"`);
    const mainLines = (more < 0 ? start : start.slice(0, more)).split("\n").filter((line) => line.trim() !== "");
    if (mainLines.length > START_MAIN_LINES) fail(`${where("START-HERE.md")}: ${mainLines.length} lines before More, at most ${START_MAIN_LINES}`);
    // Every zip entry is named in START-HERE (a range "`prompts/step2.md` to `prompts/step5.md`" names the steps between),
    // or its folder is named (`data/`, or any file in it such as `tools/dbhub.toml`); prompts/ files are named one by one.
    const named = new Set(["START-HERE.md", ...fileMentions(start)]);
    for (const [, from, to] of start.matchAll(/`prompts\/step(\d)\.md` (?:to|bis) `prompts\/step(\d)\.md`/g)) for (let n = Number(from); n <= Number(to); n += 1) named.add(`prompts/step${n}.md`);
    const folders = new Set([...named].filter((name) => name.includes("/") && !name.startsWith("prompts/")).map((name) => `${name.split("/")[0]}/`));
    for (const [file] of entries) if (!named.has(file) && !(file.includes("/") && !file.startsWith("prompts/") && folders.has(`${file.split("/")[0]}/`))) fail(`${where("START-HERE.md")}: names neither ${file} nor its folder`);
    const yours = get("YOUR-DATA.md");
    for (const name of ["prompts/my-setup.md", "known-causes.md", "START-HERE.md", "CONNECT.md", "SCHEDULING.md", "tools/dbhub.toml"]) if (!yours.includes(`\`${name}\``)) fail(`${where("YOUR-DATA.md")}: does not name ${name}`);
    const sources = kitSources(edition);
    for (const file of PROMPT_FILES) {
      const text = get(file);
      if (!text.endsWith("\n") || text.endsWith("\n\n")) fail(`${where(file)}: must end with exactly one newline`);
      if (/\{\{|\}\}/.test(text)) fail(`${where(file)}: an unfilled placeholder is left`);
      const words = text.trim().split(/\s+/).length;
      if (words > PROMPT_MAX_WORDS) fail(`${where(file)}: ${words} words, a prompt holds at most ${PROMPT_MAX_WORDS}`);
      const column = text.replace(/[A-Za-z-]+\.md/g, " ").match(/[a-z]+_[a-z_]+/);
      if (column) fail(`${where(file)}: names a table or column (${column[0]})`);
    }

    // 4b. round 6: no paper, known causes, the read-only DBHub setup, the schedule's time, the dated product facts
    for (const [file] of entries) if (file.startsWith("paper/")) fail(`${where(file)}: the forms on paper are gone`);
    const knownCauses = get("known-causes.md");
    if (!/^## (Entries|Einträge)$/m.test(knownCauses)) fail(`${where("known-causes.md")}: has no section for the entries`);
    const instructions = get("project-instructions.md");
    if (instructionSections(instructions).length !== INSTRUCTION_SECTIONS) fail(`${where("project-instructions.md")}: ${instructionSections(instructions).length} sections, it must hold ${INSTRUCTION_SECTIONS}`);
    if (!instructions.includes("known-causes.md")) fail(`${where("project-instructions.md")}: does not read known-causes.md`);
    const toml = get("tools/dbhub.toml");
    if (!/^readonly = true$/m.test(toml)) fail(`${where("tools/dbhub.toml")}: execute_sql is not set to readonly = true`);
    if (!/^dsn = "sqlite:\/\/\/\.\.\/sivec\.db"$/m.test(toml)) fail(`${where("tools/dbhub.toml")}: the source is not ../sivec.db next to tools/`);
    const pin = `@bytebase/dbhub@${claudeValues()["claude.dbhub_version"]}`;
    for (const file of ["START-HERE.md", "CONNECT.md", "SCHEDULING.md"]) if (!get(file).includes(pin)) fail(`${where(file)}: does not start DBHub pinned as ${pin}`);
    for (const [file] of entries) {
      if (!PROSE.test(file) || file === SOURCES_FILE) continue;
      for (const line of get(file).split("\n")) {
        if (/(?:npx\s+(?:-y\s+)?|"-y",\s*")@bytebase\/dbhub(?!@\d)/.test(line)) fail(`${where(file)}: starts DBHub without a pinned version: ${line.trim().slice(0, 80)}`);
        if (/(npx|dbhub)[^\n]*\s--dsn\s/.test(line) && !/--config/.test(line)) fail(`${where(file)}: starts DBHub with --dsn alone, which can write: ${line.trim().slice(0, 80)}`);
      }
    }
    const block = /```json\n([\s\S]*?)```/.exec(start)?.[1] ?? "";
    try {
      const server = JSON.parse(block).mcpServers.sivec;
      const wanted = ["-y", pin, "--transport", "stdio", "--config"];
      if (server.command !== "npx" || JSON.stringify(server.args.slice(0, wanted.length)) !== JSON.stringify(wanted) || server.args.length !== wanted.length + 1) fail(`${where("START-HERE.md")}: the configuration block does not start ${pin} with --config alone`);
      if (!server.args.at(-1).endsWith(`/${KITS[edition].name}/tools/dbhub.toml`)) fail(`${where("START-HERE.md")}: --config does not point at tools/dbhub.toml of this kit`);
    } catch (error) {
      fail(`${where("START-HERE.md")}: the configuration block is not the expected JSON (${error.message})`);
    }
    try {
      checkClaudeProofs(get(SOURCES_FILE), where(SOURCES_FILE));
    } catch (error) {
      fail(error.message);
    }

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
      if (/\{\{|\}\}/.test(text) && !file.endsWith(".py")) fail(`${where(file)}: an unfilled placeholder is left`);
      // "dbhub@2.1.0" is a package and its version, not an address
      for (const match of text.matchAll(/[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+)/g)) if (!/\.example$/i.test(match[1]) && !/^\d+(\.\d+)+$/.test(match[1])) fail(`${where(file)}: e-mail address outside .example: ${match[0]}`);
      if (/(?<![\w.:/-])\+\d[\d ()-]{6,}\d/.test(text) || /(?<![\w.-])\(\d{3}\)\s?\d{3}-\d{4}/.test(text) || /(?<![\w.:/-])0\d{2,4}[ /-]\d{5,}/.test(text)) fail(`${where(file)}: holds a phone-like number`);
      if (file !== SOURCES_FILE) for (const name of REAL_NAMES) if (new RegExp(`(?<![\\p{L}])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "iu").test(text)) fail(`${where(file)}: real name "${name}"`);
      for (const pattern of FORBIDDEN_IN_PUBLIC) if (pattern.test(text)) fail(`${where(file)}: holds ${pattern} (must stay out of a public repository)`);
      for (const word of denied) if (text.toLowerCase().includes(word)) fail(`${where(file)}: holds a word of PUBLIC_NAME_DENYLIST`);
      if (/[–—]/.test(text)) fail(`${where(file)}: holds an en or em dash`);
      if (file.endsWith(".py")) problems.push(...pythonScan(where(file), text));
      if (/\.(md|txt)$/.test(file) && /^#{1,6}\s.*\?\s*$/m.test(text)) fail(`${where(file)}: a heading is a question`);
      if (/(konform|compliant|Freitag|Friday|dringend|Deadline|Countdown|Stempel|\bstamp\b|\bscore\b|Punkte\b|Überraschung|surprise|\bChef\b|\bboss\b)/i.test(text) && PROSE.test(file) && file !== SOURCES_FILE) fail(`${where(file)}: holds a banned word`);
      if (PROSE.test(file) && file !== SOURCES_FILE && !file.startsWith("notes/") && PAPER_WORDS.test(text)) fail(`${where(file)}: names a form on paper (${text.match(PAPER_WORDS)[0]}); nothing is filled in on paper`);
      if (/\b(fuer|ueber|koennen|moechte|waehrend)\b/i.test(text) && edition === "de" && PROSE.test(file)) fail(`${where(file)}: ASCII stand-in for an umlaut`);
    }

    // 6. every file the prose names exists
    for (const [file] of entries) {
      if (!PROSE.test(file)) continue;
      for (const mention of fileMentions(get(file))) {
        if (GENERATED.some((pattern) => pattern.test(mention))) continue;
        if (mention.includes("<")) continue;
        if (!entries.has(mention) && ![...entries.keys()].some((name) => name.startsWith(mention))) fail(`${where(file)}: names ${mention}, which is not in the kit`);
      }
    }

    // 7. bare numbers in prose (the sources and the changelog quote the world and are skipped)
    for (const [rel, source] of sources) {
      // The examples are generated from the data and checked byte for byte by write-expected.mjs --check.
      if (!PROSE.test(rel) || UNDATED_ALLOWED.has(rel) || rel === "CHANGELOG.md" || rel.startsWith("examples/")) continue;
      for (const { token, key } of bareNumbers(readFileSync(source, "utf8"), numbers)) fail(`${EDITIONS[edition].dir}/${rel}: bare number ${token} has the key ${key}; write {{${key}}}`);
    }
  }

  // 8. across the two editions: same files, same data, tools and answers; same placeholders in the prompts
  const [a, b] = builds;
  if (a && b) {
    if (JSON.stringify([...a.entries.keys()]) !== JSON.stringify([...b.entries.keys()])) fail("the two editions hold different file lists");
    for (const [file, bytes] of a.entries) {
      if (/^(data\/.*\.csv|tools\/|answers\/(expected\.json|solution\.sql))/.test(file)) {
        if (!b.entries.get(file) || sha(b.entries.get(file)) !== sha(bytes)) fail(`${file}: differs between the editions (it must not)`);
      }
    }
    for (const file of [...PROMPT_FILES, "START-HERE.md", "project-instructions.md", ...(values["notes.files"] ?? [])]) {
      // The transcripts quote a line in the edition's language: notes.x_quote (DE) and notes.x_quote_en (EN) are one placeholder.
      const keys = (edition) => placeholdersIn(readFileSync(kitSources(edition).get(file), "utf8")).map((p) => p.raw.replace(/_quote_en\b/, "_quote")).sort().join(",");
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
