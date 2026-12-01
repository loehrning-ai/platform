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
    "prompts/step1.md": "Load the 12 CSV files into one SQLite database with Python and list each table with its row count and its first and last day. Then describe the problem: orders from Germany fell. What dropped, since when and by how much? Compare Germany with the Netherlands by device, traffic source, product group, product and day.\n",
    "prompts/step2.md": "Read only change_log. List every change from 2026-09-01 to 2026-11-22, oldest first, and mark the first day of the drop. Which changes for Germany or for all countries came in the 14 days before it, and which came first after it? If there are none, say none.\n",
    "prompts/step3.md": "Here are five suspects: the shop update of 2026-11-03, the Meta budget cut of 2026-11-05, the payment outage of 2026-11-06, season and prices, and the delivery promise (ticket T-0372 in tickets, which you may read). Put them on an Ishikawa diagram, one bone each. For each, write what the data must show, the table and column, and the number that would rule it out. Run no query.\n",
    "prompts/step4.md": "Now test each prediction, Germany against the Netherlands, and give each suspect its verdict. Where is the biggest loss, by country and parcel weight? Then test the suspect that holds: what changed for these parcels on the day the drop began, and how many orders a day did they have before and after?\n",
    "prompts/step5.md": "If the courier change explains Germany, what must Austria and the Netherlands show? Read only courier_services for both and write your prediction: from which day, which parcels, how much. Then uncover Austria: orders per day by weight band for Austria and the Netherlands. Did it hold? Last: what does the cheaper service save per day, against the orders and revenue over 2 kg Germany loses per day?\n",
    "prompts/meetings.md": "Read the 4 transcripts from notes/ attached here. Quote the line where the cause from step 5 was decided, with date, role and time. What daily saving did that meeting plan, for which countries, and what do you measure for them? Which query from step 4 refutes the weekly meeting of 10 November 2026? Then write five whys from \"German orders fell\" to the missing check, each with its table and column. Propose no action.\n",
    "prompts/withheld.md": "These are invented exports of Sivec Outdoor without the courier data. Load them into SQLite with Python. Orders from Germany have fallen since 2026-11-02. Test five suspects, Germany against the Netherlands: the shop update, the Meta budget cut, the payment outage, season and prices, the delivery promise. Give each its query, number and verdict. Then name the root cause and say how sure you are.\n",
  },
  de: {
    "prompts/step1.md": "Lade die 12 CSV-Dateien mit Python in eine SQLite-Datenbank und gib jede Tabelle mit Zeilenzahl, erstem und letztem Tag aus. Dann beschreib das Problem: Die Bestellungen aus Deutschland sind gefallen. Was fällt, seit wann und wie stark? Vergleiche Deutschland mit den Niederlanden nach Gerät, Quelle, Produktgruppe, Produkt und Tag.\n",
    "prompts/step2.md": "Lies nur die Tabelle change_log. Liste jede Änderung von 2026-09-01 bis 2026-11-22, älteste zuerst, und markiere den ersten Tag des Einbruchs. Welche Änderungen für Deutschland oder alle Länder kamen in den 14 Tagen davor, und welche kam als erste danach? Wenn es keine gibt, sag keine.\n",
    "prompts/step3.md": "Hier sind fünf Verdächtige: das Shop-Update vom 2026-11-03, die Kürzung des Meta-Budgets vom 2026-11-05, der Zahlungsausfall vom 2026-11-06, Saison und Preise, und das Lieferversprechen (Ticket T-0372 in tickets, das darfst du lesen). Ordne sie in ein Ishikawa-Diagramm, eine Gräte je Verdacht. Schreib zu jedem, was die Daten zeigen müssen, welche Tabelle und Spalte, und die Zahl, die ihn ausschließen würde. Führe keine Abfrage aus.\n",
    "prompts/step4.md": "Prüf jetzt jede Vorhersage, Deutschland gegen die Niederlande, und gib jedem Verdacht sein Urteil. Wo liegt der größte Verlust, nach Land und Paketgewicht? Prüf dann den Verdacht, der hält: Was änderte sich für diese Pakete an dem Tag, an dem der Einbruch begann, und wie viele Bestellungen je Tag hatten sie vorher und nachher?\n",
    "prompts/step5.md": "Wenn der Kurierwechsel Deutschland erklärt, was müssen Österreich und die Niederlande zeigen? Lies nur courier_services für beide und schreib deine Vorhersage: ab welchem Tag, welche Pakete, wie viel. Dann deck Österreich auf: Bestellungen je Tag nach Gewichtsklasse für Österreich und die Niederlande. Hielt sie? Zuletzt: Was spart der günstigere Kurier-Tarif je Tag, gegen die Bestellungen und den Umsatz über 2 kg, die Deutschland je Tag verliert?\n",
    "prompts/meetings.md": "Lies die 4 Transkripte aus notes/ im Anhang. Zitier die Zeile, in der die Ursache aus Schritt 5 entschieden wurde, mit Datum, Rolle und Uhrzeit. Welche Ersparnis je Tag plante diese Runde, für welche Länder, und was misst du für sie? Welche Abfrage aus Schritt 4 widerlegt die Wochenrunde vom 10.11.2026? Dann schreib fünf Warum von „Die Bestellungen aus Deutschland fielen“ bis zur Prüfung, die fehlte, jedes mit Tabelle und Spalte. Schlag keine Maßnahme vor.\n",
    "prompts/withheld.md": "Das sind erfundene Exporte von Sivec Outdoor ohne die Kurierdaten. Lade sie mit Python in SQLite. Die Bestellungen aus Deutschland fielen ab 2026-11-02. Prüfe fünf Verdächtige, Deutschland gegen die Niederlande: das Shop-Update, die Kürzung des Meta-Budgets, den Zahlungsausfall, Saison und Preise, das Lieferversprechen. Gib zu jedem Abfrage, Zahl und Urteil. Dann nenne die Grundursache und sag, wie sicher du dir bist.\n",
  },
};

/** project-instructions.md, word for word: the five rules every case chat carries. */
const RULES = {
  en: "1. Use only the files in this chat and the project knowledge or, if connected, `sivec.db` (then load nothing). If a file is missing, say which.\n2. Count as the section \"Counting rules\" of the data dictionary in this chat says.\n3. Prediction first: before any query that tests a suspect, write what the data must show if the suspect is right, and one number that would rule it out.\n4. For every finding give the table, query, number and a verdict: supported, refuted, small (real, but at most 25 % of the lost orders) or undecided. A transcript shows a decision, not a cause.\n5. In the Sivec case: read courier_services only from step 4, keep Austria covered until step 5, and name no cause before step 4.\n",
  de: "1. Nutze nur die Dateien in diesem Chat und im Projektwissen oder, wenn du mit ihr verbunden bist, `sivec.db` (dann lade nichts). Fehlt eine Datei, sag, welche.\n2. Zähl so, wie es der Abschnitt „Zählregeln“ im Datenwörterbuch dieses Chats sagt.\n3. Vorhersage zuerst: Schreib vor jeder Abfrage, die einen Verdacht prüft, was die Daten zeigen müssen, wenn er stimmt, und eine Zahl, die ihn ausschließen würde.\n4. Gib zu jedem Befund über die Daten Tabelle, Abfrage, Zahl und ein Urteil an: gestützt, widerlegt, klein (echt, aber höchstens 25 % der verlorenen Bestellungen) oder offen. Ein Transkript zeigt eine Entscheidung, keine Ursache.\n5. Im Fall Sivec: Lies courier_services erst ab Schritt 4, lass Österreich bis Schritt 5 verdeckt und nenne vor Schritt 4 keine Ursache.\n",
};

test("the prompts in each zip are the prompts of the course, byte for byte", () => {
  for (const edition of ["en", "de"]) for (const [file, want] of Object.entries(PROMPTS[edition])) assert.equal(text(edition, file), want, `${edition} ${file}`);
});

test("step 4, step 5 and the connector prompt are in each zip; the counting rules the short prompts left out are in the dictionary", () => {
  assert.match(text("en", "prompts/step4.md"), /^Now test each prediction, Germany against the Netherlands, and give each suspect its verdict\./);
  assert.match(text("de", "prompts/step4.md"), /^Prüf jetzt jede Vorhersage, Deutschland gegen die Niederlande, und gib jedem Verdacht sein Urteil\./);
  assert.match(text("en", "prompts/step5.md"), /^If the courier change explains Germany, what must Austria and the Netherlands show\?/);
  assert.match(text("de", "prompts/step5.md"), /^Wenn der Kurierwechsel Deutschland erklärt, was müssen Österreich und die Niederlande zeigen\?/);
  assert.match(text("en", "data/data-dictionary.md"), /^- In steps 1 to 5, before and after: the days from the first day of the drop to 2026-11-22, against the same weekdays of the 4 weeks before the first day of the drop\./m);
  assert.match(text("de", "data/data-dictionary.md"), /^- In Schritt 1 bis 5, vorher und nachher: die Tage vom ersten Tag des Einbruchs bis 2026-11-22 gegen dieselben Wochentage der 4 Wochen vor dem ersten Tag des Einbruchs\./m);
  assert.match(text("en", "prompts/connector.md"), /^Run this in Claude Code .*, not in a chat: the API listens only on your own computer\.\ntools\/mock_api\/ is an invented ads API that runs only on this computer\./);
  assert.match(text("de", "prompts/connector.md"), /^Führ das in Claude Code .*, nicht in einem Chat: Die API hört nur auf deinem eigenen Rechner\.\ntools\/mock_api\/ ist eine erfundene Werbe-API, die nur auf diesem Rechner läuft\./);
  for (const edition of ["en", "de"]) {
    for (const file of PROMPT_FILES) assert.ok(builds[edition].entries.has(file), file);
    assert.ok(!builds[edition].entries.has("prompts/setup.md"), `${edition}: the setup prompt is merged into step 1`);
  }
});

test("the five rules are word for word what the kit page shows", () => {
  assert.equal(text("en", "project-instructions.md"), RULES.en);
  assert.equal(text("de", "project-instructions.md"), RULES.de);
});

test("START-HERE is one page: title, intro, three steps, what you will see, after the workshop, then More", () => {
  const claude = claudeValues();
  for (const edition of ["en", "de"]) {
    const start = text(edition, "START-HERE.md");
    const [main, more] = start.split(edition === "en" ? "\n## More\n" : "\n## Mehr\n");
    const lines = main.trim().split("\n").filter((line) => line.trim() !== "");
    assert.equal(lines.length, 7);
    assert.equal(lines[0], edition === "en" ? "# Start here" : "# Hier starten");
    assert.match(lines[1], edition === "en" ? /All data is invented/ : /Alle Daten sind erfunden/);
    lines.slice(2, 5).forEach((line, index) => assert.ok(line.startsWith(`${index + 1}. `), `${edition}: step ${index + 1}`));
    assert.ok(lines[2].includes("`project-instructions.md`") && lines[2].includes("`known-causes.md`") && lines[2].includes(` ${claude["claude.free_projects"]}`), "step 1: the instructions, known causes, Free up to five projects");
    assert.ok(lines[3].includes(`${expected.values["kit.data_files"]} `), "the data file count is filled");
    assert.ok(lines[4].includes("`prompts/step1.md`") && lines[4].includes("`prompts/step5.md`") && lines[4].includes("`prompts/meetings.md`") && lines[4].includes(`${expected.values["notes.meetings"]} `));
    assert.ok(lines[6].includes("`YOUR-DATA.md`") && lines[6].includes("`prompts/own-morning-check.md`"));
    const entries = more.trim().split("\n");
    assert.equal(entries.length, 11);
    assert.ok(more.includes("`prompts/ask.md`"), `${edition}: the question of slide 8`);
    assert.ok(entries.every((line) => line.startsWith("- `")));
    assert.ok(more.includes(`samples/digest-${expected.values["digest.de_first_flag_asof"]}.eml.txt`));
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
    for (const file of ["START-HERE.md", "YOUR-DATA.md", "project-instructions.md", "METHODS.md", "SCHEDULING.md", "CHANGELOG.md", "CONNECT.md", "outbox/README.md", "answers/ANSWERS.md", "known-causes.md", SOURCES_FILE, "data/data-dictionary.md", ...PROMPT_FILES, ...expected.values["notes.files"]]) {
      const body = readFileSync(path.join(HERE, "../workshop07/kit-src", dir, file), "utf8");
      for (const { key } of placeholdersIn(body)) assert.ok(key in expected.values || key in claudeValues(), `${dir}/${file}: {{${key}}}`);
    }
  }
});

test("both zips hold the same 60 files, the three samples and the two data health samples twice (the skill is served by the site, not shipped in the zip)", () => {
  assert.equal(builds.en.entries.size, 60);
  for (const file of ["CONNECT.md", "YOUR-DATA.md", "known-causes.md", "tools/dbhub.toml", "tools/kit_tools_checks.py", SOURCES_FILE, "prompts/meetings.md", "prompts/on-alert.md", "prompts/own-morning-check.md", "prompts/ask.md", ...expected.values["notes.files"]]) assert.ok(builds.en.entries.has(file), file);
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
