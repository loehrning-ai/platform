/**
 * The short kit of Workshop 07: six live prompts of a few sentences each, the rules they dropped held in
 * project-instructions.md and in the "Counting rules" of the data dictionary, a one-page START-HERE and the take-home
 * page YOUR-DATA.md, in both built editions.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { buildKit, LIVE_CHAIN, loadExpected } from "../workshop07/kit-lib.mjs";
import { claudeValues } from "../workshop07/kit-gen/claude-facts.mjs";
import { formatDate } from "../workshop07/kit-gen/placeholders.mjs";

const expected = loadExpected();
const values = expected.values;
const builds = Object.fromEntries(["en", "de"].map((edition) => [edition, buildKit(edition, expected)]));
const text = (edition, file) => new TextDecoder().decode(builds[edition].entries.get(file));
const words = (body) => body.trim().split(/\s+/).length;
const EDITIONS = ["en", "de"];

test("each live prompt has 45 to 75 words, withheld at most 75, the instructions at most 130", () => {
  for (const edition of EDITIONS) {
    for (const id of LIVE_CHAIN) {
      const count = words(text(edition, `prompts/${id}.md`));
      assert.ok(count >= 45 && count <= 75, `${edition} ${id}: ${count} words`);
    }
    assert.ok(words(text(edition, "prompts/withheld.md")) <= 75, `${edition} withheld`);
    assert.ok(words(text(edition, "project-instructions.md")) <= 130, `${edition} instructions`);
    assert.ok(!builds[edition].entries.has("prompts/setup.md"), `${edition}: setup is merged into step 1`);
  }
});

test("step 1 loads the data; no prompt before step 5 names Austria; the five whys sit with the transcripts", () => {
  for (const edition of EDITIONS) {
    assert.match(text(edition, "prompts/step1.md"), edition === "en" ? /^Load the 12 CSV files into one SQLite database with Python/ : /^Lade die 12 CSV-Dateien mit Python in eine SQLite-Datenbank/);
    for (const id of ["step1", "step2", "step3", "step4"]) assert.doesNotMatch(text(edition, `prompts/${id}.md`), /Austria|Österreich/, `${edition} ${id}`);
    assert.doesNotMatch(text(edition, "prompts/step5.md"), /five whys|fünf Warum/, edition);
    assert.match(text(edition, "prompts/meetings.md"), edition === "en" ? /five whys/ : /fünf Warum/);
    assert.match(text(edition, "prompts/step5.md"), edition === "en" ? /save per day/ : /spart/);
  }
});

test("project-instructions.md holds prediction first with the rule-out number, the verdicts, Austria until step 5 and no cause before step 4", () => {
  const want = {
    en: [/^3\. Prediction first: .*one number that would rule it out\.$/m, /^4\. .*supported, refuted, small \(real, but at most 25 % of the lost orders\) or undecided\. A transcript shows a decision, not a cause\.$/m, /^5\. .*read courier_services only from step 4, keep Austria covered until step 5, and name no cause before step 4\.$/m, /^2\. .*"Counting rules"/m],
    de: [/^3\. Vorhersage zuerst: .*eine Zahl, die ihn ausschließen würde\.$/m, /^4\. .*gestützt, widerlegt, klein \(echt, aber höchstens 25 % der verlorenen Bestellungen\) oder offen\. Ein Transkript zeigt eine Entscheidung, keine Ursache\.$/m, /^5\. .*Lies courier_services erst ab Schritt 4, lass Österreich bis Schritt 5 verdeckt und nenne vor Schritt 4 keine Ursache\.$/m, /^2\. .*„Zählregeln“/m],
  };
  for (const edition of EDITIONS) {
    const rules = text(edition, "project-instructions.md");
    assert.equal(rules.trim().split("\n").length, 5, edition);
    for (const pattern of want[edition]) assert.match(rules, pattern, `${edition}: ${pattern}`);
  }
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

test("START-HERE: at most 15 lines before More, one line per remaining file, every zip entry named or in a named folder", () => {
  for (const edition of EDITIONS) {
    const start = text(edition, "START-HERE.md");
    const at = start.search(edition === "en" ? /^## More$/m : /^## Mehr$/m);
    assert.ok(at > 0, edition);
    assert.ok(start.slice(0, at).split("\n").filter((line) => line.trim() !== "").length <= 15, edition);
    const named = new Set([...start.matchAll(/`([^`]+)`/g)].map((match) => match[1]));
    for (const [, from, to] of start.matchAll(/`prompts\/step(\d)\.md` (?:to|bis) `prompts\/step(\d)\.md`/g)) for (let n = Number(from); n <= Number(to); n += 1) named.add(`prompts/step${n}.md`);
    const folders = new Set([...named].filter((name) => name.includes("/") && !name.startsWith("prompts/")).map((name) => name.split("/")[0]));
    for (const file of builds[edition].entries.keys()) {
      if (file === "START-HERE.md" || named.has(file)) continue;
      assert.ok(file.includes("/") && !file.startsWith("prompts/") && folders.has(file.split("/")[0]), `${edition}: START-HERE names neither ${file} nor its folder`);
    }
  }
});

test("YOUR-DATA.md: six steps, dated product facts, the skill, the own morning check and an empty known-causes.md", () => {
  const claude = claudeValues();
  for (const edition of EDITIONS) {
    const page = text(edition, "YOUR-DATA.md");
    assert.equal(page.split("\n")[0], edition === "en" ? "# For your data" : "# Für deine Daten");
    assert.equal(page.split("\n").filter((line) => /^\d\. /.test(line)).length, 6, edition);
    for (const needle of ["`prompts/own-morning-check.md`", "`METHODS.md`", "`known-causes.md`", "`project-instructions.md`", "`ursachen-pruefen`", "`SCHEDULING.md`", formatDate(claude["claude.read"], edition), `${claude["claude.chat_files"]} `]) assert.ok(page.includes(needle), `${edition}: ${needle}`);
    assert.match(page, edition === "en" ? /without the parts that belong to the Sivec case/ : /ohne die Teile, die zum Fall Sivec gehören/);
    assert.match(page, edition === "en" ? /from Pro, which runs only while the app is open and the computer is awake/ : /ab Pro, der nur läuft, solange die App offen und der Rechner wach ist/);
    assert.match(page, edition === "en" ? /Stop there and wait for me before you test\./ : /Hör dann auf und warte auf mich, bevor du testest\./);
    assert.ok(text(edition, "START-HERE.md").includes("`YOUR-DATA.md`"), `${edition}: START-HERE points to YOUR-DATA.md`);
  }
});

test("every number the old long prompts asked for is still in the answer key and reachable: the key is unchanged where the deck cites it", () => {
  const lines = expected.lines;
  for (const [key, line] of [["kit.table_count", 2], ["problem.first_low_day", 36], ["pareto.top_share_pct", 84], ["money.de_saved_eur_per_day", 140], ["money.de_lost_revenue_eur_per_day", 143], ["notes.planned_saving_eur_per_day", 234]]) assert.equal(lines[key], line, key);
  for (const edition of EDITIONS) {
    const answers = text(edition, "answers/ANSWERS.md");
    const headings = answers.split("\n").filter((line) => line.startsWith("## "));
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
