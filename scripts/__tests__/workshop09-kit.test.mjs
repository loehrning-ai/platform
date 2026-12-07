import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { env as processEnv } from "node:process";
import { test } from "node:test";
import { formatExpected, lineMap } from "../workshop09/kit-gen/expected-io.mjs";
import { DATA_FILES, ORDER_FILE, renderAll, simulate } from "../workshop09/kit-gen/generate.mjs";
import { awksFound, brokenOrders, firstBroken, removeTemp, runScenarios, shellsFound, unpackKit } from "../workshop09/kit-gen/order-scenarios.mjs";
import { fill, placeholdersIn } from "../workshop09/kit-gen/placeholders.mjs";
import * as plan from "../workshop09/kit-gen/plan.mjs";
import { compareWithExpected, recount, UNCOUNTED, uncountedKeys } from "../workshop09/kit-gen/recount.mjs";
import { bandMisses } from "../workshop09/kit-gen/seed-search.mjs";
import { buildExpected } from "../workshop09/kit-gen/write-expected.mjs";
import { buildKit, CHECK_ORDER, FROZEN_PROMPT_FILES, kitFacts, KITS, loadExpected, MANIFEST_PATH, manifestWith, plannedFiles, zipPath } from "../workshop09/kit-lib.mjs";
import { answerRanking, bareNumbers, BASHISMS, codeOnly, KIT_FILES, numberedRules, verifyKit } from "../workshop09/verify-kit.mjs";

const sha = (value) => createHash("sha256").update(value).digest("hex");
const expected = loadExpected();
const builds = Object.keys(KITS).map((edition) => buildKit(edition));
const decode = (bytes) => new TextDecoder().decode(bytes);
const v = expected.values;

/** A copy of one build with one file replaced. */
function withFile(build, file, text) {
  const entries = new Map(build.entries);
  entries.set(file, new TextEncoder().encode(text));
  return { ...build, entries };
}

// -- the generator is pinned -------------------------------------------------------------------------------------------

test("the seed is pinned: the nine generated files have these exact hashes", () => {
  assert.equal(plan.SEED, 6);
  const files = renderAll();
  assert.deepEqual(Object.fromEntries([...files].map(([file, text]) => [file, sha(text)])), {
    "workspace/bill.csv": "d1da93498097db960539b4718fe63666aaec7366fb472b6c26e4afa37d76a0b1",
    "workspace/usage.csv": "6fd2785141e27cecdd6b2d0fff6ba29c5b263f0c32bc950191dc3ad766ea92ad",
    "workspace/inventory.json": "f76750f16016fad66f55a17426101048d260fd207d5c70a7068fa299991b84ec",
    "workspace/actions.csv": "7e0fe04611a643f16eca422d2063a1bb9fc1ce59da6d07a988922ac718ff0539",
    "workspace/steps-shuffled.txt": "9a793e58374c6c5e6942cd5193e4a06de5322cb82b1af686352a9ab23e944d1f",
    "workspace/live-config.json": "70e49f73de00c786d21da44f99667d10e7f1ba82c6194468ecdba0aee2a76162",
    "workspace/repo-config.json": "fc2c2455896ae68b1c1f8133bd97330a449de4837d7175c0735f47fc8cb538fc",
    "workspace/heartbeat.csv": "47af7a83e926de536da2f60dfdf1e281f57e09b1551078e5e8527668816a3899",
    "answers/order.txt": "b7b5f3f015cda5779e799bda6ec76224e3596c3af7dc69a9a0b70fecace8355e",
  });
  assert.equal(v["hash.bill"], sha(files.get("workspace/bill.csv")));
  assert.deepEqual([...files.keys()], [...DATA_FILES, ORDER_FILE]);
});

test("pinned numbers of the planted object, the cost, the order and the drift", () => {
  assert.equal(v["planted.app"], "messeplaner");
  assert.equal(v["planted.cname"], "messe.birkenhof.example");
  assert.equal(v["planted.ttl"], 3600);
  assert.equal(v["planted.contract_end"], "2026-06-30");
  assert.deepEqual(v["cost.ranking"], ["messeplaner", "lagerliste", "auftrag", "rechnungsexport", "kursanmeldung", "buchungsseite", "schichtplan", "kundenportal"]);
  assert.equal(v["cost.messeplaner_total"], "24.39");
  assert.equal(v["cost.messeplaner_per_map"], "12.20");
  assert.equal(v["cost.messeplaner_per_account"], "0.17");
  assert.equal(v["messeplaner.after_pause_eur"], "24.25");
  assert.equal(v["actions.trap"], "A11");
  assert.equal(v["order.cname_id"], "S08");
  assert.equal(v["order.db_delete_id"], "S01");
  assert.equal(v["rollback.none"], "S01");
  assert.deepEqual(v["order.example"], ["S06", "S05", "S10", "S13", "S07", "S03", "S04", "S02", "S14", "S08", "S12", "S01", "S09", "S11"]);
  assert.equal(v["drift.first_red"], "2026-11-25");
  assert.equal(v["drift.red_nights"], 9);
  // the counts the registry of the site reads
  assert.deepEqual([v["kit.app_count"], v["kit.action_count"], v["kit.step_count"], v["kit.prompt_count"], v["drift.total"]], [8, 12, 14, 6, 7]);
  assert.equal(v["decision.keep_count"], 6);
  assert.equal(v["drift.matter"], 2);
  assert.equal(v["kit.file_count"], 23);
  assert.equal(v["kit.chat_files"], 9);
});

test("the generator is deterministic and the seed changes the data", () => {
  assert.deepEqual([...renderAll()], [...renderAll()]);
  assert.notEqual(renderAll(6).get("workspace/usage.csv"), renderAll(22).get("workspace/usage.csv"));
  assert.equal(JSON.stringify(simulate(6)), JSON.stringify(simulate(6)));
});

test("the bands were written first and the pinned seed satisfies every one; the pinned search is reproducible", () => {
  assert.deepEqual(bandMisses(plan.SEED), []);
  const fits = [];
  for (let seed = plan.SEED_SEARCH.from; seed <= plan.SEED_SEARCH.to; seed += 1) if (bandMisses(seed).length === 0) fits.push(seed);
  assert.deepEqual(fits, plan.SEED_SEARCH.fits);
  assert.equal(fits[0], plan.SEED, "the chosen seed is the first that fits");
  assert.equal(v["data.seed_fits"], fits.length);
  assert.equal(v["data.seed_from"], plan.SEED_SEARCH.from);
  assert.equal(v["data.seed_to"], plan.SEED_SEARCH.to);
  // the conditions themselves are pinned: moving one to fit a seed would fail here
  assert.equal(plan.BAND.second_at_most_half, true);
  assert.deepEqual(plan.BAND.planted_share_of_busiest, [0.7, 0.9]);
  assert.equal(plan.BAND.planted_per_account_below, 0.25);
  assert.equal(plan.BAND.pause_saves_below, 0.02);
  assert.equal(plan.BAND.max_fixed_position, 2);
  assert.deepEqual(plan.BAND.active.messeplaner, [2, 4]);
  assert.deepEqual(plan.BAND.active.kursanmeldung, [1, 3]);
});

test("the shuffled steps do not give the answer away", () => {
  const lines = readFileSync(new URL("../workshop09/kit-src/common/workspace/steps-shuffled.txt", import.meta.url), "utf8").trimEnd().split("\n").slice(1);
  const shown = lines.map((line) => line.split(" | ")[0]);
  assert.deepEqual([...shown].sort(), [...shown].sort((a, b) => (a < b ? -1 : 1)));
  assert.notEqual(shown[0], v["order.example"][0]);
  assert.notEqual(shown.at(-1), v["order.example"].at(-1));
  assert.notEqual(firstBroken(shown, v["order.precedence"]), null, "the shuffled order breaks at least one rule");
  // the steps marked rückweg_schreiben = ja are the ones step 4 asks a way back for; the database delete is among them and has none
  const marked = lines.filter((line) => line.endsWith("| ja")).map((line) => line.split(" | ")[0]);
  assert.deepEqual([...marked].sort(), [...v["rollback.marked"]].sort());
  assert.ok(marked.includes(v["rollback.none"]));
  assert.equal(v["rollback.none"], v["order.db_delete_id"]);
});

test("the data hold no list price and no real-looking person", () => {
  const files = renderAll();
  const bill = files.get("workspace/bill.csv");
  for (const price of plan.LIST_PRICES) assert.ok(!bill.split("\n").some((line) => line.endsWith(`,${price}`)), price);
  for (const [file, text] of files) {
    assert.ok(!/@(?![\w.-]*\.example\b)[\w.-]+\.[a-z]{2,}/i.test(text), `${file}: real e-mail domain`);
    assert.ok(!/(?<![\w.:/-])\+\d[\d ()-]{6,}\d/.test(text), `${file}: phone-like number`);
  }
});

// -- the recount is independent --------------------------------------------------------------------------------------

test("the independent recount equals the answer key, and every key is counted or listed", () => {
  const counted = recount();
  assert.deepEqual(compareWithExpected(counted, v), []);
  assert.deepEqual(uncountedKeys(Object.keys(v), counted), []);
  assert.ok(Object.keys(counted).length >= 150);
  assert.equal(UNCOUNTED.length, 3);
  assert.deepEqual(Object.keys(v).filter((key) => !(key in counted)).sort(), ["data.bill_month", "data.seed", "data.seed_fits", "data.seed_from", "data.seed_to", "kit.chat_files", "kit.file_count", "kit.prompt_count", "room.case", "room.case_en", "room.setup", "room.setup_en", "room.step1", "room.step1_en", "room.step2", "room.step2_en", "room.step3", "room.step3_en", "room.step4", "room.step4_en", "room.step5", "room.step5_en"]);
});

test("the recount source imports only the CSV parser of the kit", () => {
  const source = readFileSync(new URL("../workshop09/kit-gen/recount.mjs", import.meta.url), "utf8");
  const imports = [...source.matchAll(/^import .* from "(.*)";$/gm)].map((match) => match[1]);
  assert.ok(!imports.some((name) => /generate|plan|write-expected|seed-search/.test(name)), imports.join(", "));
  assert.deepEqual(imports.filter((name) => name.startsWith("./")).sort(), ["./csv.mjs"]);
});

test("a wrong counted value or a missing key is reported", () => {
  const counted = { ...recount(), "rows.bill": 25 };
  assert.deepEqual(compareWithExpected(counted, v), ["rows.bill: recount 25, expected.json 26"]);
  assert.deepEqual(compareWithExpected({ "invented.key": 1 }, v), ["invented.key: not in expected.json"]);
  assert.deepEqual(uncountedKeys([...Object.keys(v), "brand.new.key"], recount()), ["brand.new.key"]);
});

test("the answer key is up to date and one key per line", () => {
  assert.equal(formatExpected(buildExpected()), expected.text);
  assert.equal(Object.keys(v).length, 185);
  for (const [key, line] of Object.entries(expected.lines)) assert.equal(expected.text.split("\n")[line - 1].trim().startsWith(`"${key}"`), true, key);
  assert.deepEqual(lineMap(expected.text), expected.lines);
});

// -- placeholders -----------------------------------------------------------------------------------------------------

test("placeholders fill, format and refuse unknown keys", () => {
  const ctx = (edition) => ({ values: v, lines: expected.lines, edition, file: "t" });
  assert.equal(fill("{{cost.messeplaner_total|eur}}", ctx("de")), "24,39 EUR");
  assert.equal(fill("{{cost.messeplaner_total|eur}}", ctx("en")), "24.39 EUR");
  assert.equal(fill("{{planted.contract_end|short}}", ctx("de")), "30.6.2026");
  assert.equal(fill("{{line:cost.messeplaner_per_map}}", ctx("de")), String(expected.lines["cost.messeplaner_per_map"]));
  assert.throws(() => fill("{{no.such.key}}", ctx("en")), /not in expected.json/);
  assert.throws(() => fill("{{planted.ttl|bogus}}", ctx("en")), /unknown format/);
  assert.deepEqual(placeholdersIn("{{a|date}} {{line:b}}").map((p) => p.key), ["a", "b"]);
});

// -- the built kits ---------------------------------------------------------------------------------------------------

test("both kits pass the verifier and hold exactly the designed 23 files", () => {
  assert.deepEqual(verifyKit(builds, expected), []);
  for (const { entries } of builds) {
    assert.equal(entries.size, 23);
    assert.deepEqual([...entries.keys()], KIT_FILES);
    assert.equal([...entries.keys()].filter((file) => file.startsWith("workspace/")).length, 9);
  }
});

test("the verifier catches a broken kit (each mutation names its file)", () => {
  const [en, de] = builds;
  const text = (build, file) => decode(build.entries.get(file));
  const cases = [
    [withFile(en, "workspace/bill.csv", `${text(en, "workspace/bill.csv")}99,x,y,Monat,1,1.00\n`), /bill\.csv: sha256 differs/],
    [withFile(en, "prompts/step1.md", `${text(en, "prompts/step1.md")}${" word".repeat(90)}\n`), /step1\.md: (\d+ words|must end)/],
    [withFile(en, "project-instructions.md", `${text(en, "project-instructions.md")}4. Never touch messeplaner.\n`), /project-instructions\.md: 4 numbered rules/],
    [withFile(en, "START-HERE.md", text(en, "START-HERE.md").replace("## More", "## Is this more?")), /heading is a question|no section "More"/],
    [withFile(en, "YOUR-APPS.md", `${text(en, "YOUR-APPS.md")}\nHosted on Vercel.\n`), /vendor name "Vercel"/],
    [withFile(en, "YOUR-APPS.md", `${text(en, "YOUR-APPS.md")}\nWrite to someone@company.com.\n`), /e-mail address outside \.example/],
    [withFile(en, "CHANGELOG.md", `${text(en, "CHANGELOG.md")}\nA long – dash.\n`), /en or em dash/],
    [withFile(en, "CHANGELOG.md", `${text(en, "CHANGELOG.md")}\nSee ${["plans", ""].join("/")} for more.\n`), /must stay out of a public repository/],
    [withFile(en, "CHANGELOG.md", `${text(en, "CHANGELOG.md")}\nThis is urgent.\n`), /banned word/],
    [withFile(de, "YOUR-APPS.md", `${text(de, "YOUR-APPS.md")}\nDas ist fuer dich.\n`), /ASCII stand-in/],
    [withFile(en, "answers/ANSWERS.md", text(en, "answers/ANSWERS.md").replace("| messeplaner |", "| lagerliste-x |")), /step 1 table is not in the order/],
    [withFile(en, CHECK_ORDER, text(en, CHECK_ORDER).replace("set -u", "set -u\nif [[ -n x ]]; then :; fi")), /uses \[\[ \]\]/],
    [withFile(en, "YOUR-APPS.md", `${text(en, "YOUR-APPS.md")}\nSee \`workspace/missing.csv\`.\n`), /names workspace\/missing\.csv, which is not in the kit/],
    [withFile(en, "YOUR-APPS.md", `${text(en, "YOUR-APPS.md")}\nmesse.birkenhof.example\n`), /names the planted CNAME/],
  ];
  for (const [build, pattern] of cases) {
    const problems = verifyKit(build.edition === "en" ? [build, de] : [en, build], expected);
    assert.ok(problems.some((problem) => pattern.test(problem)), `${pattern}: ${problems.join(" | ")}`);
  }
});

test("the verifier helpers: bare numbers, numbered rules, the ranking table, bashisms", () => {
  const numbers = new Map([["24.39", "cost.messeplaner_total"], ["3600", "planted.ttl"]]);
  assert.deepEqual(bareNumbers("It costs 24.39 and waits 3600 s.", numbers).map((found) => found.key), ["cost.messeplaner_total", "planted.ttl"]);
  assert.deepEqual(bareNumbers("It costs {{cost.messeplaner_total}} on 2026-11-30 at `3600`.", numbers), []);
  assert.deepEqual(numberedRules("# T\n\n1. one\n2. two\n- three\n"), ["one", "two"]);
  assert.deepEqual(answerRanking("## Step 1: x\n\n| App | a |\n|---|---|\n| messeplaner | 1 |\n| lagerliste | 2 |\n\n## Step 2: y\n| auftrag | 3 |\n"), ["messeplaner", "lagerliste"]);
  const flagged = (script) => BASHISMS.filter(([pattern]) => pattern.test(codeOnly(script))).map(([, label]) => label);
  assert.deepEqual(flagged("#!/bin/sh\n# [[ in a comment ]]\nif [ -n \"$x\" ]; then :; fi\n"), []);
  assert.deepEqual(flagged("#!/bin/sh\nlocal x=1\n"), ["local"]);
  assert.deepEqual(flagged("#!/bin/sh\nsource ./x\n"), ["source"]);
});

test("the order check passes the example, fails the three broken orders and the malformed files", { timeout: 120_000 }, () => {
  const shells = shellsFound();
  const awks = awksFound();
  assert.ok(shells.length > 0, "no POSIX shell found");
  for (const { entries } of builds) {
    const results = runScenarios({ entries, shell: shells[0], awk: awks[0], expected: v });
    assert.deepEqual(results.filter((result) => !result.ok), []);
    assert.ok(results.length >= 10);
  }
  const pairs = brokenOrders(v).map(([, order]) => firstBroken(order, v["order.precedence"]));
  assert.deepEqual(pairs, [[v["order.cname_id"], v["order.db_delete_id"]], [v["order.id.uptime_off"], v["order.id.pause_web"]], [v["order.id.ask_client"], v["order.id.export"]]]);
});

test("the order check fails an order that deletes the web project before its pause or drops the CNAME while the uptime check is on", { timeout: 60_000 }, () => {
  const id = (key) => v[`order.id.${key}`];
  // a review found this order passing with the first twenty rules
  const keys = ["check_parts", "save_values", "cname_out", "ask_client", "export", "restore_test", "uptime_off", "job_off", "config_out", "wait_ttl", "delete_web", "pause_web", "delete_db", "revoke_docs"];
  const order = keys.map(id);
  assert.equal(new Set(order).size, plan.STEPS.length);
  assert.ok(v["order.precedence"].includes(`${id("pause_web")}<${id("delete_web")}`));
  assert.ok(v["order.precedence"].includes(`${id("uptime_off")}<${id("cname_out")}`));
  assert.notEqual(firstBroken(order, v["order.precedence"]), null);
  const fixed = [...order];
  [fixed[10], fixed[11]] = [fixed[11], fixed[10]];
  assert.deepEqual(firstBroken(fixed, v["order.precedence"]), [id("uptime_off"), id("cname_out")]);
  const work = unpackKit(builds[0].entries, "review");
  try {
    writeFileSync(path.join(work, "review.txt"), `${order.join("\n")}\n`);
    const run = spawnSync("sh", ["answers/check-order.sh", "review.txt"], { cwd: work, encoding: "utf8", env: { ...processEnv, LC_ALL: "C" } });
    assert.equal(run.status, 1, run.stdout + run.stderr);
    assert.match(run.stdout, /^FAIL: S\d\d muss vor S\d\d stehen\./);
  } finally {
    removeTemp(work);
  }
});

test("the zips are deterministic and equal the files on disk and the manifest rows", () => {
  const again = Object.keys(KITS).map((edition) => buildKit(edition));
  const { files } = plannedFiles(builds);
  for (const [index, { edition, bytes }] of builds.entries()) {
    assert.ok(bytes.equals(again[index].bytes), `${edition}: two builds differ`);
    assert.ok(readFileSync(zipPath(edition)).equals(bytes), `${edition}: the zip on disk is stale`);
  }
  assert.ok(readFileSync(MANIFEST_PATH).equals(files.get(MANIFEST_PATH)), "ASSET_MANIFEST.json holds stale rows for the two zips");
  const manifest = JSON.parse(manifestWith(builds));
  for (const { edition, bytes } of builds) {
    const rows = manifest.assets.filter((asset) => asset.path === `packages/website/public/workshops/betrieb-kosten-stilllegung/${KITS[edition].zip}`);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].sha256, sha(bytes));
    assert.equal(rows[0].sizeBytes, bytes.length);
  }
  // refreshing twice changes nothing
  assert.equal(manifestWith(builds, manifestWith(builds)), manifestWith(builds));
});

test("kit-facts.json equals what the builds give and carries the hashes the pages read", () => {
  const facts = JSON.parse(kitFacts(builds));
  assert.equal(readFileSync(new URL("../workshop09/kit-facts.json", import.meta.url), "utf8"), kitFacts(builds));
  assert.equal(facts.slug, "betrieb-kosten-stilllegung");
  assert.deepEqual(Object.keys(facts.editions), ["en", "de"]);
  for (const { edition, bytes, entries } of builds) {
    assert.equal(facts.editions[edition].sha256, sha(bytes));
    assert.equal(facts.editions[edition].fileCount, 23);
    assert.deepEqual(Object.keys(facts.editions[edition].prompts), ["step1", "step2", "step3", "step4", "step5", "own-apps"]);
    assert.equal(facts.editions[edition].prompts.step1.sha256, sha(entries.get("prompts/step1.md")));
  }
});

test("the frozen texts are pinned: an edit to the instructions or a prompt fails here at once", () => {
  const pins = Object.fromEntries(builds.map(({ edition, entries }) => [edition, Object.fromEntries(FROZEN_PROMPT_FILES.map((file) => [file, sha(entries.get(file))]))]));
  assert.deepEqual(pins, JSON.parse(readFileSync(new URL("./workshop09-frozen-texts.json", import.meta.url), "utf8")));
});

test("the two editions share their data bytes and differ in prose", () => {
  const [en, de] = builds;
  for (const file of [...DATA_FILES, ORDER_FILE, CHECK_ORDER, "answers/expected.json"]) assert.ok(Buffer.from(en.entries.get(file)).equals(Buffer.from(de.entries.get(file))), file);
  assert.notEqual(decode(en.entries.get("START-HERE.md")), decode(de.entries.get("START-HERE.md")));
});

test("the instructions hold three numbered rules, never name the planted app and say a person carries out", () => {
  for (const { edition, entries } of builds) {
    const text = decode(entries.get("project-instructions.md"));
    assert.equal(numberedRules(text).length, 3);
    assert.ok(!text.includes("messeplaner") && !text.includes("messe.birkenhof"));
    assert.ok(edition === "de" ? /Person/.test(text) : /person/.test(text));
  }
});
