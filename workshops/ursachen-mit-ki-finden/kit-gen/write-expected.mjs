/**
 * Writes the answer key of Workshop 07, the example morning briefings of the kit and the internal digest outputs.
 *
 *   node workshops/ursachen-mit-ki-finden/kit-gen/write-expected.mjs            writes kit-gen/expected.json, both kits' answers/expected.json,
 *                                                                  their examples/briefing-*.md and kit-gen/briefing/reference/
 *   node workshops/ursachen-mit-ki-finden/kit-gen/write-expected.mjs --check    writes nothing, exits 1 when any of them differs
 *
 * The values come from oracle.mjs. The examples and the digest outputs are counted by the generator in kit-gen/briefing
 * (python3 -I) on the database the kit's own tools/build_db.py makes. The generator is not part of the kit; its outputs
 * under briefing/reference/ are what the deck and the tests read.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assemble, EDITIONS, SRC } from "./assemble.mjs";
import { formatExpected } from "./expected-io.mjs";
import { renderAll } from "./generate.mjs";
import { analyse, analyseLate, SAMPLE_DATES } from "./oracle.mjs";
import { analyseSystem } from "./oracle-system.mjs";
import { HEALTH, HEALTH_SAMPLES } from "./plan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const EXPECTED_PATH = path.join(HERE, "expected.json");
export const BRIEFING = path.join(HERE, "briefing");
export const BRIEFING_OUT = path.join(BRIEFING, "reference");
/** The example briefings the kit ships: a quiet morning, the first alert, and the same alert without the courier exports. */
export const EXAMPLES = [
  { id: "2026-10-20", asof: "2026-10-20", health: null },
  { id: "2026-11-04", asof: "2026-11-04", health: null },
  { id: "2026-11-04-missing", asof: "2026-11-04", health: "missing" },
];

/** Puts the internal generator and the edition's settings beside the kit's own tools in an assembled kit. */
export function addBriefingTools(edition, work) {
  copyFileSync(path.join(BRIEFING, "daily_digest.py"), path.join(work, "tools/daily_digest.py"));
  copyFileSync(path.join(BRIEFING, `digest.${edition}.json`), path.join(work, "tools/digest.json"));
}

/** The column that dates a row of a table: the event tables name theirs, every daily export has "date". */
const dayColumn = (table) => HEALTH.event_tables[table] ?? "date";

/**
 * {edition: {examples: {"examples/briefing-<id>.md": text}, digests: {"digest-<id>.eml.txt": text, ".html": text}}},
 * made by the real Python tools.
 */
export function renderBriefings() {
  const out = {};
  for (const edition of Object.keys(EDITIONS)) {
    const work = mkdtempSync(path.join(os.tmpdir(), `w07-briefing-${edition}-`));
    try {
      assemble(edition, work);
      addBriefingTools(edition, work);
      const python = (...args) => execFileSync("python3", ["-I", ...args], { cwd: work, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
      python("tools/build_db.py", "--db", "sivec.db");
      // The data health mornings: the same files with an export left out, or stopped early.
      const databases = new Map([[null, "sivec.db"]]);
      for (const [name, sample] of Object.entries(HEALTH_SAMPLES)) {
        const build = [path.join(BRIEFING, "health_db.py"), work, `${sample.id}.db`, "--skip", sample.skip.join(",")];
        if (sample.stop) build.push("--stop", `${sample.stop.table}:${dayColumn(sample.stop.table)}:${sample.stop.from}`);
        python(...build);
        databases.set(name, `${sample.id}.db`);
      }
      const digests = {};
      const mornings = [
        ...SAMPLE_DATES.map((date) => ({ id: date, asof: date, health: null })),
        ...Object.entries(HEALTH_SAMPLES).map(([name, sample]) => ({ id: sample.id, asof: sample.id.slice(0, 10), health: name })),
      ];
      for (const { id, asof, health } of mornings) {
        const outbox = `outbox-${id}`;
        python("tools/daily_digest.py", "--db", databases.get(health), "--as-of", asof, "--outbox", outbox);
        digests[`digest-${id}.eml.txt`] = readFileSync(path.join(work, outbox, `digest-${asof}.eml`), "utf8");
        digests[`digest-${id}.html`] = readFileSync(path.join(work, outbox, `digest-${asof}.html`), "utf8");
      }
      const examples = {};
      for (const example of EXAMPLES) examples[`examples/briefing-${example.id}.md`] = python(path.join(BRIEFING, "examples.py"), path.join(work, "tools"), databases.get(example.health), example.asof);
      out[edition] = { examples, digests };
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  }
  return out;
}

/** The whole answer key: oracle values, then the data health and notes keys, then the late keys. */
export function buildExpected() {
  const files = renderAll();
  const values = analyse(files);
  Object.assign(values, analyseSystem(files, values));
  // Appended: the alert morning with only the rows before it, and NL over Germany's days.
  Object.assign(values, analyseLate(files, values["digest.de_first_flag_asof"]));
  return values;
}

function targets(text, briefings) {
  const files = new Map([[EXPECTED_PATH, text]]);
  for (const [edition, { dir }] of Object.entries(EDITIONS)) {
    files.set(path.join(SRC, dir, "answers/expected.json"), text);
    for (const [rel, body] of Object.entries(briefings[edition].examples)) files.set(path.join(SRC, dir, rel), body);
    for (const [name, body] of Object.entries(briefings[edition].digests)) files.set(path.join(BRIEFING_OUT, edition, name), body);
  }
  return files;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = formatExpected(buildExpected());
  const files = targets(text, renderBriefings());
  if (process.argv.includes("--check")) {
    const differing = [...files].filter(([file, body]) => !existsSync(file) || readFileSync(file, "utf8") !== body).map(([file]) => path.relative(path.dirname(SRC), file));
    console.log(`${files.size - differing.length} of ${files.size} answer and briefing files are up to date.`);
    for (const file of differing) console.log(`differs: ${file}`);
    process.exit(differing.length === 0 ? 0 : 1);
  }
  for (const [file, body] of files) {
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, body);
  }
  console.log(`wrote ${files.size} files (${Object.keys(JSON.parse(text)).length} keys in expected.json)`);
}
