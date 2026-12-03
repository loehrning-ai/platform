/**
 * The database route of the Workshop 07 kit: the configuration block of START-HERE.md, the read-only DBHub file and the
 * one setup step, tools/build_db.py, run on the unpacked kit in a folder with a space and an umlaut. DBHub itself is not
 * started here (it comes from the network).
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { buildKit, KITS, loadExpected } from "../workshop07/kit-lib.mjs";
import { BRIEFING } from "../workshop07/kit-gen/write-expected.mjs";

const expected = loadExpected();
const builds = { en: buildKit("en", expected), de: buildKit("de", expected) };
const text = (edition, file) => new TextDecoder().decode(builds[edition].entries.get(file));
const server = (edition) => JSON.parse(/```json\n([\s\S]*?)```/.exec(text(edition, "START-HERE.md"))[1]).mcpServers.sivec;

test("the server block is the same in both editions apart from the folder, and the DBHub file may only read", () => {
  for (const edition of ["en", "de"]) {
    const { command, args } = server(edition);
    assert.equal(command, "npx");
    assert.ok(args.at(-1).endsWith(`/${KITS[edition].name}/tools/dbhub.toml`), args.at(-1));
    const toml = text(edition, "tools/dbhub.toml");
    assert.match(toml, /^readonly = true$/m);
    assert.match(toml, /^dsn = "sqlite:\/\/\/\.\.\/sivec\.db"$/m);
  }
  assert.deepEqual(server("en").args.slice(0, -1), server("de").args.slice(0, -1));
});

test("tools/build_db.py builds the twelve tables of the CSV files and the two views, in a folder with a space and an umlaut", () => {
  for (const edition of ["en", "de"]) {
    const root = mkdtempSync(path.join(os.tmpdir(), "w07 kit ü "));
    try {
      for (const [file, bytes] of builds[edition].entries) {
        mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
        writeFileSync(path.join(root, file), bytes);
      }
      const built = spawnSync("python3", ["-I", path.join(root, "tools/build_db.py")], { cwd: os.tmpdir(), encoding: "utf8" });
      assert.equal(built.status, 0, built.stderr);
      assert.ok(built.stdout.includes(path.join("tools", "dbhub.toml")), built.stdout);
      const query = "import json, sqlite3, sys\nc = sqlite3.connect(sys.argv[1])\nprint(json.dumps({n: [t, c.execute('SELECT COUNT(*) FROM \"%s\"' % n).fetchone()[0]] for t, n in c.execute('SELECT type, name FROM sqlite_master WHERE type IN (\\'table\\', \\'view\\')')}))";
      const run = spawnSync("python3", ["-I", "-c", query, path.join(root, "sivec.db")], { encoding: "utf8" });
      assert.equal(run.status, 0, run.stderr);
      const found = JSON.parse(run.stdout);
      const tables = Object.entries(found).filter(([, [type]]) => type === "table");
      assert.equal(tables.length, expected.values["kit.table_count"]);
      for (const [name, [, rows]] of tables) assert.equal(rows, expected.values[`rows.${name}`], name);
      assert.equal(Object.values(found).filter(([type]) => type === "view").length, 2);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }
});

test("the internal briefing generator reads the tables tools/build_db.py makes", () => {
  const source = text("en", "tools/build_db.py");
  const declared = source.slice(source.indexOf("TABLES = {"), source.indexOf("\n}", source.indexOf("TABLES = {")));
  for (const edition of ["en", "de"]) {
    const config = JSON.parse(readFileSync(path.join(BRIEFING, `digest.${edition}.json`), "utf8"));
    assert.deepEqual(Object.keys(config.tables), [...declared.matchAll(/^ {4}"(\w+)":/gm)].map((match) => match[1]));
    assert.equal(config.rules.briefing_max_lines, expected.values["rules.briefing_max_lines"]);
  }
});
