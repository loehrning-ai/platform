/**
 * The short kit of Workshop 07: prompts a person would type, the rules they leave out held in project-instructions.md
 * and in the "Counting rules" of the data dictionary, a START-HERE in three steps and the take-home page YOUR-DATA.md,
 * in both built editions.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { buildKit, loadExpected, PROMPT_FILES } from "../workshop07/kit-lib.mjs";
import { claudeValues } from "../workshop07/kit-gen/claude-facts.mjs";
import { formatDate } from "../workshop07/kit-gen/placeholders.mjs";

const expected = loadExpected();
const values = expected.values;
const builds = Object.fromEntries(["en", "de"].map((edition) => [edition, buildKit(edition, expected)]));
const text = (edition, file) => new TextDecoder().decode(builds[edition].entries.get(file));
const words = (body) => body.trim().split(/\s+/).length;
const EDITIONS = ["en", "de"];

test("every prompt is at most 20 words and names no table or column", () => {
  for (const edition of EDITIONS) {
    for (const file of PROMPT_FILES) {
      const body = text(edition, file);
      assert.ok(words(body) <= 20, `${edition} ${file}: ${words(body)} words`);
      assert.doesNotMatch(body.replace(/[\w-]+\.md/g, ""), /[a-z]+_[a-z_]+/, `${edition} ${file}`);
    }
  }
});

test("the questions of steps 1 to 4 never name Austria; the shortlist and five whys sit in the project rules", () => {
  for (const edition of EDITIONS) {
    for (const id of ["step1", "step2", "step3", "step4"]) assert.doesNotMatch(text(edition, `prompts/${id}.md`), /Austria|Österreich/, `${edition} ${id}`);
    assert.match(text(edition, "prompts/step5.md"), edition === "en" ? /Austria/ : /Österreich/);
    const instructions = text(edition, "project-instructions.md");
    const start = text(edition, "START-HERE.md");
    assert.ok(start.indexOf("prompts/check-austria.md") > start.indexOf("prompts/step5.md"), edition);
    assert.match(text(edition, "prompts/check-austria.md"), edition === "en" ? /^Check it now/ : /^Prüf das jetzt/);
    assert.match(instructions, edition === "en" ? /not Austrian orders[\s\S]*?Stop and wait\./ : /keine österreichischen Bestellungen[\s\S]*?Warte dann\./);
    assert.match(start, edition === "en" ? /outside the project with `sivec` off/ : /außerhalb des Projekts mit ausgeschaltetem `sivec`/);
    const ticket = values["planted.ticket_id"];
    assert.ok(instructions.includes(ticket), edition);
    assert.doesNotMatch(text(edition, "prompts/step3.md"), /Meta|Shop-Update|shop update|T-\d+/);
    assert.match(instructions, edition === "en" ? /trace the five whys/ : /die fünf Warum/);
    assert.doesNotMatch(text(edition, "prompts/meetings.md"), /quote|zitiere|five|fünf/i);
  }
});

test("project-instructions.md holds prediction first with the rule-out number, the verdicts, Austria held out and no cause before a test", () => {
  const want = {
    en: [/Name no cause before you have tested it\. Before a test, write what the data must show and the number that would rule it out\./, /supported, refuted, small \(real, at most 25 % of the lost orders\) or undecided\./, /query order outcomes only for Germany and the Netherlands until I ask you to check/, /A transcript or a ticket shows a decision or a complaint, not a cause\./],
    de: [/Nenne keine Ursache, bevor du sie getestet hast\. Schreib vor jedem Test, was die Daten zeigen müssen, und die Zahl, die ihn ausschließen würde\./, /gestützt, widerlegt, klein \(echt, höchstens 25 % der verlorenen Bestellungen\) oder offen\./, /nur Bestelldaten für Deutschland und die Niederlande ab, bis ich dich bitte/, /Ein Transkript oder Ticket zeigt eine Entscheidung oder Beschwerde, keine Ursache\./],
  };
  for (const edition of EDITIONS) for (const pattern of want[edition]) assert.match(text(edition, "project-instructions.md"), pattern, `${edition}: ${pattern}`);
});

test("the counting rules hold the first day, the days of the Netherlands, the order weight, the Pareto and the saving; the withheld copy has no courier line", () => {
  for (const edition of EDITIONS) {
    const dictionary = text(edition, "data/data-dictionary.md");
    const heading = edition === "en" ? "## Counting rules" : "## Zählregeln";
    const section = dictionary.slice(dictionary.indexOf(heading), dictionary.indexOf("\n## products"));
    assert.ok(dictionary.indexOf(heading) > 0 && section.length > 0, edition);
    for (const needle of [`${values["rules.low_day_pct"]} %`, `${values["rules.small_share_pct"]} %`, `${values["rules.weight_split_g"]} g`, values["data.last_day"], "`v_order_weight`", edition === "en" ? "same days as Germany" : "dieselben Tage wie für Deutschland", edition === "en" ? "orders lost by all segments that lost orders" : "die alle Segmente mit Verlust zusammen verloren haben", edition === "en" ? "Saving per day" : "Ersparnis je Tag", "valid_to"]) {
      assert.ok(section.includes(needle), `${edition}: ${needle}`);
    }
    const withheld = text(edition, "prompts/withheld-data-dictionary.md");
    const held = withheld.slice(withheld.indexOf(heading), withheld.indexOf("\n## products"));
    assert.ok(withheld.indexOf(heading) > 0, `${edition}: the withheld dictionary has the counting rules`);
    assert.doesNotMatch(held, /courier|Kurier|sivec\.db|Saving|Ersparnis/, edition);
    assert.ok(held.includes(`${values["rules.low_day_pct"]} %`) && held.includes(edition === "en" ? "same days as Germany" : "dieselben Tage wie für Deutschland"), edition);
  }
});

test("START-HERE: at most 35 lines before More, every zip entry named or in a named folder", () => {
  for (const edition of EDITIONS) {
    const start = text(edition, "START-HERE.md");
    const at = start.search(edition === "en" ? /^## More$/m : /^## Mehr$/m);
    assert.ok(at > 0, edition);
    assert.ok(start.slice(0, at).split("\n").filter((line) => line.trim() !== "").length <= 35, edition);
    const named = new Set([...start.matchAll(/`([^`\n]+)`/g)].map((match) => match[1]));
    for (const [, from, to] of start.matchAll(/`prompts\/step(\d)\.md` (?:to|bis) `prompts\/step(\d)\.md`/g)) for (let n = Number(from); n <= Number(to); n += 1) named.add(`prompts/step${n}.md`);
    const folders = new Set([...named].filter((name) => name.includes("/") && !name.startsWith("prompts/")).map((name) => name.split("/")[0]));
    for (const file of builds[edition].entries.keys()) {
      if (file === "START-HERE.md" || named.has(file)) continue;
      assert.ok(file.includes("/") && !file.startsWith("prompts/") && folders.has(file.split("/")[0]), `${edition}: START-HERE names neither ${file} nor its folder`);
    }
  }
});

test("YOUR-DATA.md: five steps, a read-only login, the dated facts, the setup prompt, the skill and the schedule", () => {
  const claude = claudeValues();
  for (const edition of EDITIONS) {
    const page = text(edition, "YOUR-DATA.md");
    assert.equal(page.split("\n")[0], edition === "en" ? "# For your data" : "# Für deine Daten");
    assert.equal(page.split("\n").filter((line) => /^\d\. /.test(line)).length, 5, edition);
    for (const needle of ["`prompts/my-setup.md`", "`known-causes.md`", "`tools/dbhub.toml`", edition === "en" ? "Root Cause Check" : "Skill ursachen-pruefen", "`SCHEDULING.md`", "`CONNECT.md`", "\${DB_PASSWORD}", formatDate(claude["claude.read"], edition)]) assert.ok(page.includes(needle), `${edition}: ${needle}`);
    assert.match(page, edition === "en" ? /not a permission boundary/ : /keine Berechtigungsgrenze/);
    assert.ok(text(edition, "START-HERE.md").includes("`YOUR-DATA.md`"), `${edition}: START-HERE points to YOUR-DATA.md`);
  }
});

test("every number the old long prompts asked for is still in the answer key and reachable: the key is unchanged where the deck cites it", () => {
  const lines = expected.lines;
  for (const [key, line] of [["kit.table_count", 2], ["problem.first_low_day", 37], ["pareto.top_share_pct", 85], ["money.de_saved_eur_per_day", 141], ["money.de_lost_revenue_eur_per_day", 144], ["notes.planned_saving_eur_per_day", 219]]) assert.equal(lines[key], line, key);
  for (const edition of EDITIONS) {
    const answers = text(edition, "answers/ANSWERS.md");
    const headings = answers.split("\n").filter((line) => line.startsWith("## "));
    assert.ok(headings.some((heading) => heading.includes("prompts/step5.md") && heading.includes("prompts/check-austria.md")), edition);
    const order = ["prompts/step1.md", "prompts/step2.md", "prompts/step3.md", "prompts/step4.md", "prompts/step5.md", "prompts/meetings.md", "prompts/withheld.md"];
    let at = -1;
    for (const file of order) {
      const next = headings.findIndex((heading) => heading.includes(file));
      assert.ok(next > at, `${edition}: ${file} heading in chain order`);
      at = next;
    }
    const meetings = answers.slice(answers.indexOf("prompts/meetings.md`)"), answers.indexOf("prompts/withheld.md"));
    assert.match(meetings, edition === "en" ? /The five whys/ : /Die fünf Warum/);
    // planned and measured for the same two countries, Germany and Austria, with the German part named
    assert.ok(meetings.includes(`| ${values["notes.planned_saving_eur_per_day"]} |`), `${edition}: planned`);
    assert.ok(meetings.includes(`| ${values["money.de_at_saved_eur_per_day"]} (${edition === "en" ? "Germany" : "Deutschland"} ${values["money.de_saved_eur_per_day"]}, ${edition === "en" ? "Austria" : "Österreich"} ${values["money.at_saved_eur_per_day"]}) |`), `${edition}: measured`);
  }
});
