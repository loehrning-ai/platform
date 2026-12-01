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

test("SCHEDULING quotes the kit path and logs every scheduled run; alarm.sh needs the key and keeps only a good answer", () => {
  for (const edition of ["en", "de"]) {
    const doc = text(edition, "SCHEDULING.md");
    assert.match(doc, /^15 7 \* \* 1-5 cd "\/path\/to\/this\/kit" && .*build_db\.py >> outbox\/cron\.log 2>&1 && /m, edition);
    assert.match(doc, /^15 7 \* \* 1-5 \/bin\/sh "\/path\/to\/this\/kit\/alarm\.sh"$/m, edition);
    assert.match(doc, /<key>StandardOutPath<\/key><string>\/path\/to\/this\/kit\/outbox\/cron\.log<\/string>/, edition);
    assert.match(doc, /^day="\$\{1:-\$\(date \+%F\)\}"$/m, edition);
    assert.match(doc, /if \[ -z "\$ANTHROPIC_API_KEY" \]/, edition);
    assert.match(doc, /sed '\/\^Content-Type: text\\\/html\/,\$d'/, edition);
    assert.match(doc, /^exit "\$code"$/m, edition);
    assert.doesNotMatch(doc, /cd \/path\/to\/this\/kit /, edition);
  }
});

test("START-HERE names the route per Claude app, a second project without account memory for the withheld run, and the answer sheet", () => {
  for (const edition of ["en", "de"]) {
    const start = text(edition, "START-HERE.md");
    const connect = text(edition, "CONNECT.md");
    assert.match(start, /Claude Code/);
    assert.match(start, /answers\/ANSWERS\.md/);
    assert.match(start, edition === "de" ? /füg den Text von `project-instructions\.md` als Anweisungen ein/ : /paste the text of `project-instructions\.md` as its instructions/);
    assert.match(start, edition === "de" ? /^- `prompts\/withheld\.md`: .*zweiten Projekt mit denselben Anweisungen, in dem „Use account memory“ aus ist/m : /^- `prompts\/withheld\.md`: .*second project with the same instructions and "Use account memory" turned off/m);
    assert.match(connect, edition === "de" ? /^Nur Claude Code \(ab Pro\)/m : /^Claude Code only \(from Pro\)/m);
    assert.match(connect, edition === "de" ? /Lies project-instructions\.md, known-causes\.md und data\/data-dictionary\.md/ : /Read project-instructions\.md, known-causes\.md and data\/data-dictionary\.md/);
    assert.match(connect, /`prompts\/step1\.md`/);
    assert.doesNotMatch(start, /Claude Code oder Claude Desktop|Claude Code or Claude Desktop/);
    assert.match(start, /samples\/digest-2026-11-04\.eml\.txt/);
    assert.match(text(edition, "YOUR-DATA.md"), /attach `METHODS\.md`|Häng in einem neuen Chat `METHODS\.md` an/);
    const scheduling = text(edition, "SCHEDULING.md");
    assert.match(scheduling, edition === "de" ? /Im Terminal in diesem Ordner \(Mac: `cd ` tippen/ : /In a terminal in this folder \(Mac: type `cd `/);
    assert.match(scheduling, /`python3 tools\/build_db\.py`/);
    assert.match(scheduling, /`python3 tools\/daily_digest\.py --as-of 2026-11-04`/);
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
