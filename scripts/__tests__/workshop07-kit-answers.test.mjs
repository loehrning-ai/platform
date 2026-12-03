import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { buildKit, KITS, loadExpected, PROMPT_FILES } from "../workshop07/kit-lib.mjs";
import { claudeValues, SOURCES_FILE } from "../workshop07/kit-gen/claude-facts.mjs";
import { fill, formatDate, formatDay, formatDayName, placeholdersIn } from "../workshop07/kit-gen/placeholders.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const expected = loadExpected();
const builds = Object.fromEntries(["en", "de"].map((edition) => [edition, buildKit(edition, expected)]));
const text = (edition, file) => new TextDecoder().decode(builds[edition].entries.get(file));

const PROMPTS = {
  en: {
    "prompts/step1.md": "What's going on with our orders in Germany?\n",
    "prompts/step2.md": "What changed around then?\n",
    "prompts/step3.md": "How would we rule out our suspects?\n",
    "prompts/step4.md": "Go ahead and check. What holds up?\n",
    "prompts/step5.md": "What would you expect to see in Austria?\n",
    "prompts/check-austria.md": "Check it now. Is the cheaper rate worth it?\n",
    "prompts/meetings.md": "Who decided that, and why?\n",
    "prompts/withheld.md": "No courier data this time. Why did German orders fall? Same five suspects.\n",
    "prompts/morning.md": "How did yesterday go? Anything off?\n",
    "prompts/dig-in.md": "Can you dig into that alert? Have we seen it before?\n",
    "prompts/confirm-cause.md": "Logistics confirmed it. Write it into our known causes.\n",
    "prompts/my-setup.md": "I want this for my own data. Ask me what you need, one thing at a time.\n",
    "prompts/look.md": "Can you reach our database? What's in it?\n",
    "prompts/ask.md": "Why are we getting fewer orders from Germany?\n",
  },
  de: {
    "prompts/step1.md": "Was ist mit unseren Bestellungen aus Deutschland los?\n",
    "prompts/step2.md": "Was hat sich da geändert?\n",
    "prompts/step3.md": "Wie schließen wir die Verdächtigen aus?\n",
    "prompts/step4.md": "Dann prüf das. Was bleibt übrig?\n",
    "prompts/step5.md": "Was würdest du in Österreich erwarten?\n",
    "prompts/check-austria.md": "Prüf das jetzt. Lohnt sich der günstigere Tarif?\n",
    "prompts/meetings.md": "Wer hat das entschieden und warum?\n",
    "prompts/withheld.md": "Diesmal ohne Kurierdaten: Warum sind die deutschen Bestellungen gefallen? Dieselben fünf Verdächtigen.\n",
    "prompts/morning.md": "Wie lief’s gestern? Irgendwas auffällig?\n",
    "prompts/dig-in.md": "Schau dir den Alarm an. Hatten wir das schon mal?\n",
    "prompts/confirm-cause.md": "Die Logistik hat es bestätigt. Schreib es in unsere bekannten Ursachen.\n",
    "prompts/my-setup.md": "Ich will das für meine eigenen Daten. Frag mich, was du brauchst, eins nach dem anderen.\n",
    "prompts/look.md": "Kommst du an unsere Datenbank? Was ist drin?\n",
    "prompts/ask.md": "Warum kommen aus Deutschland weniger Bestellungen?\n",
  },
};

const SECTIONS = {
  en: ["Who we are", "Our data", "How we count", "How you investigate", "Morning briefing"],
  de: ["Wer wir sind", "Unsere Daten", "So zählen wir", "So suchst du", "Morgenbriefing"],
};

test("the prompts in each zip are the prompts of the course, byte for byte", () => {
  for (const edition of ["en", "de"]) for (const [file, want] of Object.entries(PROMPTS[edition])) assert.equal(text(edition, file), want, `${edition} ${file}`);
});

test("every prompt is in each zip; the counting rules the short prompts leave out are in the dictionary", () => {
  assert.match(text("en", "data/data-dictionary.md"), /^- Before and after: the days from the first day of the drop to 2026-11-22, against the same weekdays of the 4 weeks before the first day of the drop\./m);
  assert.match(text("de", "data/data-dictionary.md"), /^- Vorher und nachher: die Tage vom ersten Tag des Einbruchs bis 2026-11-22 gegen dieselben Wochentage der 4 Wochen vor dem ersten Tag des Einbruchs\./m);
  for (const edition of ["en", "de"]) {
    for (const file of PROMPT_FILES) assert.ok(builds[edition].entries.has(file), file);
    for (const gone of ["setup", "connector", "on-alert", "own-morning-check"]) assert.ok(!builds[edition].entries.has(`prompts/${gone}.md`), `${edition}: ${gone}`);
  }
  const dated = formatDay(expected.values["digest.de_first_flag_asof"], "en");
  assert.equal(text("en", "prompts/morning-11-04.md"), `How did things look on the morning of ${dated}?\n`);
  for (const [file, key] of [["morning-11-04", "digest.de_first_flag_asof"], ["morning-11-11", "digest.at_first_flag_asof"]]) {
    assert.equal(text("de", `prompts/${file}.md`), `Wie sah’s am ${formatDayName(expected.values[key], "de")} morgens aus?\n`);
  }
});

test("the project instructions hold five sections, the same in both editions, with the rules of the case", () => {
  for (const edition of ["en", "de"]) {
    const body = text(edition, "project-instructions.md");
    assert.deepEqual([...body.matchAll(/^## (.+)$/gm)].map((match) => match[1]), SECTIONS[edition]);
    assert.ok(body.includes("known-causes.md") && body.includes("answers/") && body.includes("notes/"), edition);
    assert.ok(body.includes(`${expected.values["rules.briefing_max_lines"]} ${edition === "en" ? "lines" : "Zeilen"}`), edition);
  }
});

test("START-HERE: database, project, first questions, then every morning, connection help and More", () => {
  for (const edition of ["en", "de"]) {
    const start = text(edition, "START-HERE.md");
    const headings = [...start.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
    assert.equal(headings.length, 8, edition);
    assert.deepEqual(headings.slice(0, 3).map((heading) => heading.slice(0, 3)), ["1. ", "2. ", "3. "]);
    assert.equal(headings.at(-1), edition === "en" ? "More" : "Mehr");
    assert.match(start, edition === "en" ? /All data is invented/ : /Alle Daten sind erfunden/);
    const step = (n) => start.split(/^## /m)[n];
    assert.ok(step(1).includes("`python3 tools/build_db.py`") && step(1).includes("py tools\\build_db.py"), `${edition}: the one setup step, with the Windows form`);
    assert.ok(step(2).includes("`project-instructions.md`") && step(2).includes("`data/data-dictionary.md`") && step(2).includes("`known-causes.md`") && step(2).includes(edition === "en" ? "Root Cause Check" : "Skill ursachen-pruefen"));
    assert.ok(step(3).includes("`prompts/look.md`") && step(3).includes("`prompts/step1.md`") && step(3).includes("`prompts/step5.md`") && step(3).includes("`prompts/check-austria.md`") && step(3).includes("`sivec`") && step(3).includes("`prompts/meetings.md`") && step(3).includes(`${expected.values["notes.meetings"]} `));
    assert.ok(start.includes("`YOUR-DATA.md`") && start.includes("`SCHEDULING.md`") && start.includes("`prompts/ask.md`"));
    const servers = JSON.parse(/```json\n([\s\S]*?)```/.exec(start)[1]).mcpServers;
    assert.deepEqual(Object.keys(servers), ["sivec"]);
    assert.deepEqual(servers.sivec.args.slice(0, 5), ["-y", `@bytebase/dbhub@${claudeValues()["claude.dbhub_version"]}`, "--transport", "stdio", "--config"]);
  }
});

test("a line reference in the answers points at the key it names", () => {
  const rows = loadExpected().text.split("\n");
  for (const edition of ["en", "de"]) {
    for (const file of ["answers/ANSWERS.md"]) {
      const body = text(edition, file);
      const pairs = [...body.matchAll(/`([a-z0-9_.]+)`,(?: answers\/expected\.json,)? (?:line|Zeile) (\d+)/g)];
      for (const [, key, line] of pairs) assert.ok(rows[Number(line) - 1].startsWith(`  "${key}":`), `${edition} ${file}: ${key} is not on line ${line}`);
    }
  }
});

test("known-causes.md starts empty; the instructions read it first and an entry needs a person's yes", () => {
  for (const edition of ["en", "de"]) {
    const known = text(edition, "known-causes.md");
    const entries = known.slice(known.search(/^## (Entries|Einträge)$/m));
    assert.ok(entries.length > 0 && entries.split("\n").slice(1).every((line) => !line.startsWith("## ")), `${edition}: no entry yet`);
    assert.ok(entries.includes(formatDay(expected.values["digest.de_first_flag_asof"], edition)), `${edition}: the first entry follows the first alert`);
    const instructions = text(edition, "project-instructions.md");
    assert.match(instructions, edition === "en" ? /At an alert, read `known-causes\.md` first\. .*only after I say a person confirmed it\./ : /Lies bei einem Alarm zuerst `known-causes\.md`\. .*erst dann einen Eintrag vor, wenn ich sage, dass ein Mensch die Ursache bestätigt hat\./);
    assert.match(instructions, edition === "en" ? /Save it .* only if I approve the wording/ : /Speichere ihn nur, wenn ich den Wortlaut freigebe/);
    assert.ok(builds[edition].entries.has("tools/dbhub.toml") && builds[edition].entries.has(SOURCES_FILE));
    assert.ok(![...builds[edition].entries.keys()].some((name) => name.startsWith("paper/")), `${edition}: no forms on paper`);
  }
});

test("the answer sheet carries the numbers of the key, in both editions", () => {
  for (const edition of ["en", "de"]) {
    const body = text(edition, "answers/ANSWERS.md");
    for (const key of ["rows.orders", "problem.first_low_day", "problem.de_drop_pct", "pareto.top_share_pct", "prediction.at_first_low_day", "money.de_saved_eur_per_day", "digest.at_first_flag_asof"]) {
      const value = String(expected.values[key]);
      assert.ok(body.includes(value) || body.includes(edition === "de" ? value.replace(".", ",") : value), `${edition}: ${key}`);
    }
    assert.ok(!/\{\{|\}\}/.test(body));
  }
});

test("placeholders: values, dates per edition, lines, and an error for an unknown key", () => {
  const context = { values: { "a.b": 7, "a.list": ["x", "y"], "a.day": "2026-11-02", "a.flag": false }, lines: { "a.b": 4 }, edition: "de" };
  assert.equal(fill("{{a.b}} {{a.list}} {{a.day}} {{a.day|date}} {{line:a.b}} {{a.flag}}", context), "7 x, y 2026-11-02 2.11.2026 4 false");
  assert.equal(fill("{{a.day|date}}", { ...context, edition: "en" }), "2 November 2026");
  assert.equal(formatDate("2026-12-10", "de"), "10.12.2026");
  assert.throws(() => fill("{{nope}}", context), /not in expected\.json/);
  assert.throws(() => fill("{{line:nope}}", context), /not in expected\.json/);
  assert.deepEqual(placeholdersIn("{{a}} {{line:b}} {{c|date}}").map((p) => p.kind), ["plain", "line", "date"]);
});

test("every placeholder in the kit prose names a key of the answer key or a dated product fact", () => {
  for (const dir of ["kit", "kit-de"]) {
    for (const file of ["START-HERE.md", "YOUR-DATA.md", "project-instructions.md", "METHODS.md", "SCHEDULING.md", "CHANGELOG.md", "CONNECT.md", "answers/ANSWERS.md", "known-causes.md", SOURCES_FILE, "data/data-dictionary.md", ...PROMPT_FILES, ...expected.values["notes.files"]]) {
      const body = readFileSync(path.join(HERE, "../workshop07/kit-src", dir, file), "utf8");
      for (const { key } of placeholdersIn(body)) assert.ok(key in expected.values || key in claudeValues(), `${dir}/${file}: {{${key}}}`);
    }
  }
});

test("both zips hold the same 51 files: no script that checks, no sample e-mail, no database (the skill is served by the site)", () => {
  assert.equal(builds.en.entries.size, 51);
  for (const file of ["CONNECT.md", "YOUR-DATA.md", "known-causes.md", "tools/build_db.py", "tools/dbhub.toml", SOURCES_FILE, "prompts/meetings.md", "prompts/morning.md", "prompts/my-setup.md", "prompts/ask.md", ...expected.values["notes.files"]]) assert.ok(builds.en.entries.has(file), file);
  assert.deepEqual([...builds.en.entries.keys()], [...builds.de.entries.keys()]);
  const names = [...builds.en.entries.keys()];
  assert.deepEqual(names.filter((name) => name.startsWith("tools/")).sort(), ["tools/build_db.py", "tools/dbhub.toml"]);
  const excludedFolders = ["skill/", "samples/", "outbox/"];
  const excludedFormats = [".db", ".sqlite", ".sqlite3", ".html"];
  assert.ok(!names.some((name) =>
    excludedFolders.some((folder) => name.startsWith(folder)) ||
    excludedFormats.some((format) => name.endsWith(format)),
  ));
  assert.equal(names.filter((name) => name.startsWith("examples/")).length, 3);
  assert.equal(KITS.en.zip, "sivec-rca-kit.zip");
  assert.equal(KITS.de.zip, "sivec-rca-kit-de.zip");
});

test("no shipped text speaks of a check script, a schedule outside the Claude app or calls to a room", () => {
  for (const edition of ["en", "de"]) {
    for (const file of builds[edition].entries.keys()) {
      if (!/\.(md|txt|py|toml)$/.test(file) || file === SOURCES_FILE || file === "CHANGELOG.md") continue;
      const body = text(edition, file);
      assert.doesNotMatch(body, /daily_digest|digest\.json|alarm\.sh|\bcron\b|launchd|outbox|Python-Skript|python script/i, `${edition} ${file}`);
      assert.doesNotMatch(body, /Sag sie|Sag laut|Frag in den Raum|Ruft\b|\bTippt\b|Hand hoch|Hand hebt|laut antworten|Say it out loud|Ask the room|Show of hands|\bshout\b|call out|in the chat, /i, `${edition} ${file}`);
      assert.doesNotMatch(body, /(?:the|The|den|Den|der|Der) [Ss]kill `?ursachen-pruefen/, `${edition} ${file}: the skill is written "Skill ursachen-pruefen"`);
    }
  }
});

test("the zips on disk are the zips the sources build", () => {
  const dir = path.join(HERE, "../../packages/website/public/workshops/ursachen-mit-ki-finden");
  for (const edition of ["en", "de"]) assert.ok(readFileSync(path.join(dir, KITS[edition].zip)).equals(builds[edition].bytes), `${KITS[edition].zip} is stale; run build-kit.mjs`);
});
