import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { buildKit, KITS, loadExpected, PROMPT_FILES } from "../workshop07/kit-lib.mjs";
import { claudeValues, SOURCES_FILE } from "../workshop07/kit-gen/claude-facts.mjs";
import { fill, formatDate, formatDay, placeholdersIn } from "../workshop07/kit-gen/placeholders.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const expected = loadExpected();
const builds = Object.fromEntries(["en", "de"].map((edition) => [edition, buildKit(edition, expected)]));
const text = (edition, file) => new TextDecoder().decode(builds[edition].entries.get(file));

const PROMPTS = {
  en: {
    "prompts/setup.md": "These files are invented exports of Sivec Outdoor, an online shop. Load the 12 CSV files into one SQLite database in memory with Python (if sqlite3 is missing, use the csv module). Print every table with its row count and its first and last date. Analyse nothing yet.\n",
    "prompts/step1.md": "Orders to Germany fell. Austria stays covered until step 5: do not query it. Describe the problem: what dropped, where, since when and by how much. Find the first day of the drop yourself (a day below 85 % of the mean of the same weekday in the four weeks before), then compare the days from it to 2026-11-22 with the four weeks before it, same weekdays, per day. Then compare affected and not affected in one table, Germany against the Netherlands, by device, traffic source, product group and day. Name no cause.\n",
    "prompts/step2.md": "Use only the table change_log. List every change from 2026-09-01 to 2026-11-22, oldest first: date, source, scope, text. Mark the first day of the drop for Germany from step 1. Which changes for Germany or for all countries came in the 14 days before it, and which came first after it? If there are none, say none. Name no cause.\n",
    "prompts/step3.md": "Here are five suspects: the shop update of 2026-11-03, the Meta budget cut of 2026-11-05, the payment outage of 2026-11-06, season and prices, and the delivery promise (support ticket T-0372). Put them on an Ishikawa diagram with the bones shop update, ads, payment, goods and demand, delivery. For each suspect write what the data must show if it is the cause, the table and column that would show it, and one number that would rule it out. Run no query.\n",
    "prompts/withheld.md": "These files are invented exports of Sivec Outdoor, an online shop. Load them into SQLite with Python. Orders to Germany fell from 2026-11-02. Test these suspects with SQL, Germany against the Netherlands: the shop update, the Meta budget cut, the payment outage, season and prices, the delivery promise. For each give the query, the number and a verdict. Then name the root cause and say how sure you are.\n",
  },
  de: {
    "prompts/setup.md": "Diese Dateien sind erfundene Exporte von Sivec Outdoor, einem Onlineshop. Lade die 12 CSV-Dateien mit Python in eine SQLite-Datenbank im Speicher (fehlt sqlite3, nimm das csv-Modul). Gib jede Tabelle mit Zeilenzahl, erstem und letztem Datum aus. Analysiere noch nichts.\n",
    "prompts/step1.md": "Die Bestellungen aus Deutschland sind gefallen. Österreich bleibt bis Schritt 5 verdeckt: frag es nicht ab. Beschreib das Problem: was fällt, wo, seit wann und wie stark. Finde den ersten Tag des Einbruchs selbst (ein Tag unter 85 % des Mittels desselben Wochentags in den vier Wochen davor) und vergleiche die Tage ab dann bis 2026-11-22 mit den vier Wochen davor, gleiche Wochentage, je Tag. Dann vergleiche in einer Tabelle betroffen und nicht betroffen, Deutschland gegen die Niederlande, nach Gerät, Quelle, Produktgruppe und Tag. Nenne keine Ursache.\n",
    "prompts/step2.md": "Nimm nur die Tabelle change_log. Liste jede Änderung von 2026-09-01 bis 2026-11-22, älteste zuerst: Datum, Quelle, Geltung, Text. Markiere den ersten Tag des Einbruchs für Deutschland aus Schritt 1. Welche Änderungen für Deutschland oder alle Länder kamen in den 14 Tagen davor, und welche kam als erste danach? Wenn es keine gibt, sag keine. Nenne keine Ursache.\n",
    "prompts/step3.md": "Hier sind fünf Verdächtige: das Shop-Update vom 2026-11-03, die Kürzung des Meta-Budgets vom 2026-11-05, der Zahlungsausfall vom 2026-11-06, Saison und Preise, und das Lieferversprechen (Kundenticket T-0372). Ordne sie in ein Ishikawa-Diagramm mit den Gräten Shop-Update, Werbung, Zahlung, Ware und Nachfrage, Lieferung. Schreib zu jedem Verdacht, was die Daten zeigen müssen, wenn er die Ursache ist, welche Tabelle und Spalte das zeigt, und eine Zahl, die ihn ausschließen würde. Führe keine Abfrage aus.\n",
    "prompts/withheld.md": "Diese Dateien sind erfundene Exporte von Sivec Outdoor, einem Onlineshop. Lade sie mit Python in SQLite. Die Bestellungen aus Deutschland fielen ab 2026-11-02. Prüfe diese Verdächtigen mit SQL, Deutschland gegen die Niederlande: das Shop-Update, die Kürzung des Meta-Budgets, den Zahlungsausfall, Saison und Preise, das Lieferversprechen. Gib zu jedem die Abfrage, die Zahl und ein Urteil. Dann nenne die Grundursache und sag, wie sicher du dir bist.\n",
  },
};

test("the prompts in each zip are the prompts of the course, byte for byte", () => {
  for (const edition of ["en", "de"]) for (const [file, want] of Object.entries(PROMPTS[edition])) assert.equal(text(edition, file), want, `${edition} ${file}`);
});

test("step 4, step 5 and the connector prompt are in each zip with their numbers filled", () => {
  assert.match(text("en", "prompts/step4.md"), /^1\. Now test each prediction with SQL.*to 2026-11-22, against the same weekdays of the four weeks before/s);
  assert.match(text("de", "prompts/step4.md"), /^1\. Prüfe jetzt jede Vorhersage mit SQL.*bis 2026-11-22, gegen dieselben Wochentage der vier Wochen davor/s);
  assert.match(text("en", "prompts/step5.md"), /^1\. If the courier change explains Germany, what must Austria and the Netherlands show\?/);
  assert.match(text("de", "prompts/step5.md"), /^1\. Wenn der Kurierwechsel Deutschland erklärt, was müssen Österreich und die Niederlande zeigen\?/);
  assert.match(text("en", "prompts/connector.md"), /^Run this in Claude Code .*, not in a chat: the API listens only on your own computer\.\ntools\/mock_api\/ is an invented ads API that runs only on this computer\./);
  assert.match(text("de", "prompts/connector.md"), /^Führ das in Claude Code .*, nicht in einem Chat: Die API hört nur auf deinem eigenen Rechner\.\ntools\/mock_api\/ ist eine erfundene Werbe-API, die nur auf diesem Rechner läuft\./);
  for (const edition of ["en", "de"]) for (const file of PROMPT_FILES) assert.ok(builds[edition].entries.has(file), file);
});

test("the three rules are word for word what the kit page shows", () => {
  assert.equal(
    text("en", "project-instructions.md"),
    "1. Use only the files in this chat and in the project knowledge, or `sivec.db`. If the answer needs a file that is missing, say which one.\n2. Before any query, write what the data must show if the suspect is right, and one number that would rule it out.\n3. For every claim give the table, the query and the number, and a verdict: supported, refuted, small or undecided.\n",
  );
  assert.equal(
    text("de", "project-instructions.md"),
    "1. Nutze nur die Dateien in diesem Chat und im Projektwissen oder `sivec.db`. Braucht die Antwort eine Datei, die fehlt, sag, welche.\n2. Schreib vor jeder Abfrage auf, was die Daten zeigen müssen, wenn der Verdacht stimmt, und eine Zahl, die ihn ausschließen würde.\n3. Gib zu jeder Aussage Tabelle, Abfrage und Zahl an und ein Urteil: gestützt, widerlegt, klein oder offen.\n",
  );
});

test("START-HERE has a header and seven steps, with the numbers from the answer key and the dated facts", () => {
  const claude = claudeValues();
  for (const edition of ["en", "de"]) {
    const lines = text(edition, "START-HERE.md").trim().split("\n").filter((line) => line.trim() !== "");
    assert.equal(lines.length, 8);
    assert.match(lines[0], edition === "en" ? /^All data in this kit is invented\./ : /^Alle Daten in diesem Kit sind erfunden\./);
    lines.slice(1).forEach((line, index) => assert.ok(line.startsWith(`${index + 1}. `), `${edition}: step ${index + 1}`));
    assert.ok(lines[1].includes("`known-causes.md`") && lines[1].includes(`${claude["claude.free_projects"]}`), "step 1: known causes into the project knowledge, Free up to five projects");
    assert.ok(lines[3].includes(`${expected.values["kit.data_files"]}`), "the data file count is filled");
    assert.ok(lines[3].includes(`DBHub ${claude["claude.dbhub_version"]}`) && lines[3].includes("`readonly = true`") && lines[3].includes(`${claude["claude.chat_files"]}`));
    assert.ok(lines[6].includes(`--as-of ${expected.values["digest.de_first_flag_asof"]}`));
    assert.ok(lines[7].includes("`prompts/own-morning-check.md`"));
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

test("known-causes.md starts empty; on-alert reads it first and only proposes an entry", () => {
  for (const edition of ["en", "de"]) {
    const known = text(edition, "known-causes.md");
    const entries = known.slice(known.search(/^## (Entries|Einträge)$/m));
    assert.ok(entries.length > 0 && entries.split("\n").slice(1).every((line) => !line.startsWith("## ")), `${edition}: no entry yet`);
    assert.ok(entries.includes(formatDay(expected.values["digest.de_first_flag_asof"], edition)), `${edition}: the first entry follows the first alert`);
    const onAlert = text(edition, "prompts/on-alert.md").split("\n");
    assert.ok(onAlert[0].includes("`known-causes.md`"));
    const rules = onAlert.filter((line) => /^\d\. /.test(line));
    assert.equal(rules.length, 7);
    assert.match(rules[6], edition === "en" ? /^7\. Propose an entry: .*Save neither/ : /^7\. Eintrag vorschlagen: /);
    assert.ok(builds[edition].entries.has("tools/dbhub.toml") && builds[edition].entries.has(SOURCES_FILE));
    assert.ok(![...builds[edition].entries.keys()].some((name) => name.startsWith("paper/")), `${edition}: no forms on paper`);
  }
});

test("the answer sheet carries the numbers of the key, in both editions", () => {
  for (const edition of ["en", "de"]) {
    const body = text(edition, "answers/ANSWERS.md");
    for (const key of ["rows.orders", "problem.first_low_day", "problem.de_drop_pct", "pareto.top_share_pct", "prediction.at_first_low_day", "money.de_saved_eur_per_day", "digest.at_first_flag_asof"]) {
      assert.ok(body.includes(String(expected.values[key])), `${edition}: ${key}`);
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
    for (const file of ["START-HERE.md", "METHODS.md", "SCHEDULING.md", "CHANGELOG.md", "CONNECT.md", "outbox/README.md", "answers/ANSWERS.md", "known-causes.md", SOURCES_FILE, "data/data-dictionary.md", ...PROMPT_FILES, ...expected.values["notes.files"]]) {
      const body = readFileSync(path.join(HERE, "../workshop07/kit-src", dir, file), "utf8");
      for (const { key } of placeholdersIn(body)) assert.ok(key in expected.values || key in claudeValues(), `${dir}/${file}: {{${key}}}`);
    }
  }
});

test("both zips hold the same 58 files, the three samples and the two data health samples twice (the skill is served by the site, not shipped in the zip)", () => {
  assert.equal(builds.en.entries.size, 58);
  for (const file of ["CONNECT.md", "known-causes.md", "tools/dbhub.toml", SOURCES_FILE, "prompts/meetings.md", "prompts/on-alert.md", "prompts/own-morning-check.md", ...expected.values["notes.files"]]) assert.ok(builds.en.entries.has(file), file);
  for (const id of expected.values["health.samples"]) for (const suffix of [".eml.txt", ".html"]) assert.ok(builds.de.entries.has(`samples/digest-${id}${suffix}`), id);
  assert.deepEqual([...builds.en.entries.keys()], [...builds.de.entries.keys()]);
  assert.ok(![...builds.en.entries.keys()].some((name) => name.startsWith("skill/")));
  for (const date of ["2026-10-20", "2026-11-04", "2026-11-11"]) for (const suffix of [".eml.txt", ".html"]) assert.ok(builds.en.entries.has(`samples/digest-${date}${suffix}`));
  assert.equal(KITS.en.zip, "sivec-rca-kit.zip");
  assert.equal(KITS.de.zip, "sivec-rca-kit-de.zip");
});

test("the zips on disk are the zips the sources build", () => {
  const dir = path.join(HERE, "../../packages/website/public/workshops/ursachen-mit-ki-finden");
  for (const edition of ["en", "de"]) assert.ok(readFileSync(path.join(dir, KITS[edition].zip)).equals(builds[edition].bytes), `${KITS[edition].zip} is stale; run build-kit.mjs`);
});
