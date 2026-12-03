/** Wording fixes of kit QA round 1 that a reader would trip over, held in both built kits. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { buildKit, loadExpected } from "../workshop07/kit-lib.mjs";
import { fill, formatWord } from "../workshop07/kit-gen/placeholders.mjs";

const expected = loadExpected();
const builds = Object.fromEntries(["en", "de"].map((edition) => [edition, buildKit(edition, expected)]));
const text = (edition, file) => new TextDecoder().decode(builds[edition].entries.get(file));

test("the German decision line says Lieferzeit, never the ambiguous Laufzeit", () => {
  assert.match(expected.values["notes.decision_quote"], /Lieferzeit/);
  for (const file of [...builds.de.entries.keys()].filter((name) => /\.(md|txt)$/.test(name))) assert.doesNotMatch(text("de", file), /Laufzeit/, file);
});

test("an order's weight counts qty, in the counting rules of both dictionaries and the withheld one", () => {
  for (const file of ["data/data-dictionary.md", "prompts/withheld-data-dictionary.md"]) {
    assert.match(text("en", file), /qty times the product's weight_g/, file);
    assert.match(text("de", file), /qty mal weight_g des Produkts/, file);
  }
});

test("the Project briefing prompt is short and a local scheduled task uses the same rules and prompt without a script", () => {
  for (const edition of ["en", "de"]) {
    const doc = text(edition, "SCHEDULING.md");
    for (const needle of ["`sivec-briefing`", "`prompts/morning.md`", "`prompts/morning-11-04.md`", "`prompts/dig-in.md`", "`prompts/confirm-cause.md`", "`project-instructions.md`", "Run now", "07:15", "1.1.5368", "@bytebase/dbhub@2.1.0"]) assert.ok(doc.includes(needle), `${edition}: ${needle}`);
    assert.match(doc, /Only on this computer/);
    assert.match(doc, edition === "en" ? /fresh local Code session/ : /eigene lokale Sitzung im Code-Tab/);
    assert.match(doc, edition === "en" ? /does not inherit the chat or its uploads/ : /ohne den Projekt-Chat oder seine Anhänge/);
    assert.match(doc, edition === "en" ? /> Read project-instructions\.md for our morning rules\./ : /> Lies project-instructions\.md für unsere Briefing-Regeln\./);
    assert.match(doc, edition === "en" ? /Verify it read the instructions and queried `sivec`/ : /Anweisungen gelesen und `sivec` abgefragt/);
    assert.match(doc, edition === "en" ? /yesterday's data is unavailable/ : /die Daten von gestern fehlen/);
    assert.doesNotMatch(doc, /```|ANTHROPIC_API_KEY|\.sh\b|daily_digest\.py/, edition);
    assert.doesNotMatch(text(edition, "prompts/morning.md"), /CSV|project-instructions|\.md|sivec/i);
    const instructions = text(edition, "project-instructions.md");
    assert.match(instructions, edition === "en" ? /If the connection fails, say so and stop\. Do not use CSV/ : /Klappt die Verbindung nicht, sag das und hör auf\. Nimm keine CSV/);
    assert.ok(![...builds[edition].entries.keys()].some((name) => /(?:^|\/)daily_digest\.py$/.test(name)));
  }
});

test("CONNECT names the database route first, the Claude Code route and the CSV route for one question", () => {
  for (const edition of ["en", "de"]) {
    const connect = text(edition, "CONNECT.md");
    assert.match(connect, /^## 1\. Claude Desktop/m);
    assert.match(connect, /`python3 tools\/build_db\.py`/);
    assert.match(connect, /readonly = true/);
    assert.match(connect, /claude mcp add --transport stdio sivec -- npx -y @bytebase\/dbhub@2\.1\.0 --transport stdio --config "\$PWD\/tools\/dbhub\.toml"/);
    assert.match(connect, /`project-instructions\.md`, `known-causes\.md`/);
    assert.match(connect, /^## 3\. CSV/m);
  }
});

test("the German answer sheet has German verdicts, decimal commas and refuters", () => {
  const body = text("de", "answers/ANSWERS.md");
  for (const word of ["refuted", "supported", "| small", "false", "the drop starts"]) assert.ok(!body.includes(word), word);
  assert.match(body, /\| Lieferung \| gestützt \|/);
  assert.equal(formatWord(["boots", "tents"], "de"), "Stiefel, Zelte");
  assert.equal(formatWord("1 to 120", "de"), "1 bis 120");
  assert.equal(fill("{{a|word}}", { values: { a: "small" }, lines: {}, edition: "en" }), "small");
  assert.throws(() => formatWord("unheard", "de"), /no German word/);
});
