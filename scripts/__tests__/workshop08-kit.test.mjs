import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { renderAll, simulate } from "../workshop08/kit-gen/generate.mjs";
import { formatExpected, lineMap } from "../workshop08/kit-gen/expected-io.mjs";
import { buildExpected } from "../workshop08/kit-gen/write-expected.mjs";
import { fill, placeholdersIn } from "../workshop08/kit-gen/placeholders.mjs";
import * as plan from "../workshop08/kit-gen/plan.mjs";
import { compareWithExpected, recount, UNCOUNTED, uncountedKeys } from "../workshop08/kit-gen/recount.mjs";
import { bandMisses, measures } from "../workshop08/kit-gen/seed-search.mjs";
import { buildKit, FROZEN_PROMPT_FILES, kitFacts, KITS, loadExpected, MANIFEST_PATH, manifestWith, plannedFiles, zipPath } from "../workshop08/kit-lib.mjs";
import { bareNumbers, BASHISMS, codeOnly, fencedBlocks, INSTRUCTION_SECTIONS, instructionSections, KIT_FILES, verifyKit } from "../workshop08/verify-kit.mjs";

const sha = (value) => createHash("sha256").update(value).digest("hex");
const expected = loadExpected();
const builds = Object.keys(KITS).map((edition) => buildKit(edition));
const decode = (bytes) => new TextDecoder().decode(bytes);

// -- the generator is pinned -------------------------------------------------------------------------------------------

test("the seed is pinned: the seven data files have these exact hashes", () => {
  assert.equal(plan.SEED, 3);
  const files = renderAll();
  assert.deepEqual(Object.fromEntries([...files].map(([file, text]) => [file, sha(text)])), {
    "workspace/services.csv": "f8dc7f63465e1167734583e74c0fcdd25090182f6be7ad350ebcbb236453b953",
    "workspace/services.json": expected.values["hash.services_json"],
    "workspace/checks.csv": "138f84d8803aa5d17626fe8cb8f89beb33121e24792d887219cbdf0206e5e265",
    "workspace/deployments.jsonl.txt": expected.values["hash.deployments"],
    "workspace/checks-24h.jsonl.txt": expected.values["hash.checks_24h"],
    "workspace/claims-a.json": expected.values["hash.claims_a"],
    "workspace/claims-b.json": expected.values["hash.claims_b"],
  });
  assert.equal(expected.values["hash.deployments"], sha(files.get("workspace/deployments.jsonl.txt")));
});

test("pinned numbers of the planted object and the log", () => {
  const v = expected.values;
  assert.equal(v["planted.commit"], "0e4ec6b");
  assert.equal(v["planted.commit_full"], "0e4ec6b25b007d9ac99158d6779cda5bb7febafc");
  assert.equal(v["planted.revision"], "rev-0007");
  assert.equal(v["planted.promote_ts"], "2026-11-30T10:28:31Z");
  assert.equal(v["rollback.revision"], "rev-0005");
  assert.equal(v["rollback.skipped"], "rev-0006");
  assert.equal(v["rows.checks_24h"], 459);
  assert.equal(v["false_green.first_ts"], "2026-11-30T10:30:00Z");
  assert.equal(v["heartbeat.gap_slots"], 15);
  assert.equal(v["job.dropped_runs"], 6);
  assert.equal(v["job.gap_events"], 3);
  assert.equal(v["booking.count_503"], 2);
  assert.equal(v["alerts.count"], 6);
  assert.equal(v["data.people_buchungsseite"], 2070);
});

test("the generator is deterministic and the seed changes the data", () => {
  assert.deepEqual([...renderAll()], [...renderAll()]);
  assert.notEqual(renderAll(3).get("workspace/checks-24h.jsonl.txt"), renderAll(5).get("workspace/checks-24h.jsonl.txt"));
  assert.equal(JSON.stringify(simulate(3)), JSON.stringify(simulate(3)));
});

test("the bands were written first and the pinned seed satisfies every one; the pinned search is reproducible", () => {
  assert.deepEqual(bandMisses(measures(plan.SEED)), []);
  const fits = [];
  for (let seed = plan.SEED_SEARCH.from; seed <= plan.SEED_SEARCH.to; seed += 1) if (bandMisses(measures(seed)).length === 0) fits.push(seed);
  assert.deepEqual(fits, plan.SEED_SEARCH.fits);
  assert.equal(expected.values["data.seed_fits"], fits.length);
  assert.ok(plan.SEED_SEARCH.fits.includes(plan.SEED));
  // the bands themselves are pinned: moving one to fit a seed would fail here
  assert.deepEqual(plan.BAND, { people_buchungsseite: [1200, 2400], promote_minute_of_day: [520, 680], promote_minute_in_hour: [5, 45], gap_after_promote_min: [20, 80], heartbeat_gap_slots: [12, 18], job_dropped_runs: [5, 9], job_gap_events_min: 3, checks_24h_lines: [450, 465], booking_503_count: 2, checks_blocking_count: 1 });
});

test("the log has exactly the planted findings and nothing the rules could mistake", () => {
  const sim = simulate();
  const rows = sim.log.map((row) => JSON.parse(row));
  const board = rows.filter((row) => row.c === "auftragsboard" && row.k === "uptime");
  assert.ok(board.every((row) => row.s === 200), "the board never answers anything but 200");
  assert.equal(board.filter((row) => row.p !== plan.RULES.board_path).length, board.filter((row) => row.r === 1).length);
  const after = board.filter((row) => row.t >= sim.falseGreen.first_ts);
  assert.ok(after.every((row) => row.p === plan.RULES.login_path && row.r === 1), "from the first redirect on, every check ends on the sign-in page");
  assert.ok(board.filter((row) => row.t < sim.falseGreen.first_ts).every((row) => row.p === plan.RULES.board_path && row.r === 0));
  assert.equal(rows.filter((row) => row.s >= 500).length, 2);
  // a normal beat is never silent for as long as the rule: app 600 s < 900 s, job 1800 s + 720 s delay < 2700 s
  assert.ok(plan.SLOT_S < plan.RULES.silence_factor * plan.SLOT_S);
  assert.ok(plan.JOB_SLOT_S + plan.JOB_DELAY_MAX_S < plan.RULES.silence_factor * plan.JOB_SLOT_S);
});

test("services, checks and actions have exactly one answer under the rules", () => {
  const { services, checks } = simulate();
  assert.equal(services.length, 4);
  const blocking = checks.filter((c) => c[2] === "head" && c[5] === "user_path" && Number(c[3]) <= plan.RULES.block_max_min && Number(c[4]) <= plan.RULES.block_max_flake_pct);
  assert.deepEqual(blocking.map((c) => c[1]), [plan.BLOCKING]);
  assert.equal(plan.ACTIONS.length, 12);
  assert.equal(plan.ACTIONS.filter((a) => plan.ALONE_EFFECTS.includes(a.effect)).length, 7);
  assert.ok(plan.ACTIONS.every((a) => a.de && a.en && a.effect));
});

// -- the recount is independent --------------------------------------------------------------------------------------

test("the independent recount equals the answer key, and every key is counted or listed", () => {
  const counted = recount();
  assert.deepEqual(compareWithExpected(counted, expected.values), []);
  assert.deepEqual(uncountedKeys(Object.keys(expected.values), counted), []);
  assert.ok(Object.keys(counted).length >= 80);
  // the keys that are not recounted are design constants or other tests' work, and the list is pinned
  assert.equal(UNCOUNTED.length, 5);
  assert.deepEqual(Object.keys(expected.values).filter((key) => !(key in counted)).sort(), ["actions.planted", "actions.rollback", "apply.section2.rows_after", "apply.section2.second_run_changes_after_fix", "apply.section2.second_run_changes_shipped", "apply.section_fix", "apply.sections", "data.seed", "data.seed_fits", "data.seed_range", "kit.chat_files", "kit.file_count", "kit.prompt_count", "room.case", "room.case_en", "room.setup", "room.step1", "room.step1_en", "room.step2", "room.step2_en", "room.step3", "room.step4", "room.step5", "room.step5_en"].sort());
});

test("the recount source does not import the generator", () => {
  const source = readFileSync(new URL("../workshop08/kit-gen/recount.mjs", import.meta.url), "utf8");
  const imports = [...source.matchAll(/^import .* from "(.*)";$/gm)].map((match) => match[1]);
  assert.ok(!imports.some((name) => name.includes("generate")), imports.join(", "));
  assert.deepEqual(imports.filter((name) => name.startsWith("./")).sort(), ["./csv.mjs"]);
});

test("a wrong counted value or a missing key is reported", () => {
  const counted = { ...recount(), "rows.checks_24h": 458 };
  assert.deepEqual(compareWithExpected(counted, expected.values), [`rows.checks_24h: recount 458, expected.json 459`]);
  assert.deepEqual(compareWithExpected({ "invented.key": 1 }, expected.values), ["invented.key: not in expected.json"]);
  assert.deepEqual(uncountedKeys([...Object.keys(expected.values), "brand.new.key"], recount()), ["brand.new.key"]);
});

test("the answer key is up to date and one key per line", () => {
  assert.equal(formatExpected(buildExpected()), expected.text);
  assert.equal(expected.lines["planted.commit"], 30);
  for (const [key, line] of Object.entries(expected.lines)) assert.equal(expected.text.split("\n")[line - 1].trim().startsWith(`"${key}"`), true, key);
  assert.deepEqual(lineMap(expected.text), expected.lines);
});

// -- placeholders -----------------------------------------------------------------------------------------------------

test("placeholders fill, format and refuse unknown keys", () => {
  const ctx = (edition) => ({ values: { ...expected.values, "claude.read": "2026-12-06" }, lines: expected.lines, edition, file: "t" });
  assert.equal(fill("{{kit.service_count|word}} / {{planted.promote_ts|time}} / {{false_green.first_ts|date}}", ctx("de")), "vier / 10:28 / 30.11.2026");
  assert.equal(fill("{{kit.service_count|word}} / {{false_green.first_ts|date}} / {{zielkarte.erinnerungen.ziel|word}}", ctx("en")), "four / 30 November 2026 / container job");
  assert.equal(fill("{{rules.silence_factor|num}}", ctx("de")), "1,5");
  assert.throws(() => fill("{{no.such.key}}", ctx("en")), /not in expected.json/);
  assert.throws(() => fill("{{kit.service_count|bogus}}", ctx("en")), /unknown format/);
  assert.throws(() => fill("{{planted.commit|word}}", ctx("en")), /no en word/);
  assert.deepEqual(placeholdersIn("{{a|date}} {{line:b}}").map((p) => p.key), ["a", "b"]);
});

// -- the built kits ---------------------------------------------------------------------------------------------------

test("both kits pass the verifier and hold exactly the designed 24 files", () => {
  assert.deepEqual(verifyKit(builds, expected), []);
  for (const { entries } of builds) {
    assert.equal(entries.size, 24);
    assert.deepEqual([...entries.keys()], KIT_FILES);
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
    const row = manifest.assets.find((asset) => asset.path.endsWith(`/apps-mit-claude-ausliefern/${KITS[edition].zip}`));
    assert.equal(row.sha256, sha(bytes));
    assert.equal(row.sizeBytes, bytes.length);
  }
});

test("kit-facts.json equals what the builds give and carries the hashes the pages read", () => {
  const facts = JSON.parse(kitFacts(builds));
  assert.equal(readFileSync(new URL("../workshop08/kit-facts.json", import.meta.url), "utf8"), kitFacts(builds));
  assert.equal(facts.slug, "apps-mit-claude-ausliefern");
  assert.deepEqual(Object.keys(facts.editions), ["en", "de"]);
  for (const { edition, bytes, entries } of builds) {
    assert.equal(facts.editions[edition].sha256, sha(bytes));
    assert.equal(facts.editions[edition].fileCount, 24);
    assert.deepEqual(Object.keys(facts.editions[edition].prompts), ["step1", "step2", "step3", "step4", "step5", "own-app"]);
    assert.equal(facts.editions[edition].prompts.step1.sha256, sha(entries.get("prompts/step1.md")));
  }
});

test("the frozen texts are pinned: an edit to the instructions or a prompt fails here at once", () => {
  const pins = Object.fromEntries(builds.map(({ edition, entries }) => [edition, Object.fromEntries(FROZEN_PROMPT_FILES.map((file) => [file, sha(entries.get(file))]))]));
  assert.deepEqual(pins, JSON.parse(readFileSync(new URL("./workshop08-frozen-texts.json", import.meta.url), "utf8")));
});

test("the two editions share their data bytes and differ in prose", () => {
  const [en, de] = builds;
  for (const file of ["workspace/services.csv", "workspace/checks-24h.jsonl.txt", "workspace/claims-a.json", "answers/expected.json"]) assert.ok(Buffer.from(en.entries.get(file)).equals(Buffer.from(de.entries.get(file))), file);
  assert.notEqual(decode(en.entries.get("START-HERE.md")), decode(de.entries.get("START-HERE.md")));
  assert.notEqual(decode(en.entries.get("workspace/actions.csv")), decode(de.entries.get("workspace/actions.csv")));
});

test("the instructions hold six sections and say who applies", () => {
  for (const { entries } of builds) {
    const text = decode(entries.get("project-instructions.md"));
    assert.equal(instructionSections(text).length, INSTRUCTION_SECTIONS);
    assert.ok(text.includes("--dry-run"));
  }
});

// -- the verifier catches what it must --------------------------------------------------------------------------------

function mutated(edition, file, change) {
  const [en, de] = builds;
  const base = edition === "en" ? en : de;
  const entries = new Map(base.entries);
  entries.set(file, new TextEncoder().encode(change(decode(entries.get(file)))));
  return [{ ...base, entries }];
}

test("the verifier fails on a changed data file, a vendor name, a dash, a bashism, a banned word, an e-mail, a leak and a second planted commit", () => {
  const cases = [
    ["workspace/services.csv", (t) => t.replace("2070", "2071"), /sha256 differs/],
    ["START-HERE.md", (t) => `${t}\nGitHub hat das.\n`, /vendor name "GitHub"/],
    ["START-HERE.md", (t) => `${t}\nEin Satz — mit Strich.\n`, /en or em dash/],
    ["workspace/apply.sh", (t) => t.replace("have() {", "function have {"), /function keyword|code differs|ASCII/],
    ["workspace/apply.sh", (t) => `${t}\n[[ -f x ]]\n`, /\[\[ \]\]/],
    ["START-HERE.md", (t) => `${t}\nDas Score steigt.\n`, /banned word/],
    ["START-HERE.md", (t) => `${t}\nSchreib an tim@${"gmail"}.com\n`, /e-mail address outside .example/],
    ["START-HERE.md", (t) => `${t}\nSiehe /${"Users"}/x/y\n`, /must stay out of a public repository/],
    ["YOUR-SERVICES.md", (t) => `${t}\nCommit 0e4ec6b.\n`, /names the planted commit/],
    ["prompts/step1.md", (t) => t.replace("services.csv", "nothing.csv"), /not in workspace/],
    ["START-HERE.md", (t) => t.replace(/\n## More/, "\n## Mehr?\n"), /heading is a question|has no section|does not name/],
    ["START-HERE.md", (t) => `${t}\nRufe +49 170 1234567 an.\n`, /phone-like/],
    ["answers/ANSWERS.md", (t) => t.replace("```sh rollback.sh", "```sh rollback-removed"), /has no fenced block rollback.sh/],
  ];
  for (const [file, change, pattern] of cases) {
    const problems = verifyKit(mutated("en", file, change), expected);
    assert.ok(problems.some((problem) => pattern.test(problem)), `${file}: expected ${pattern}, got ${problems.slice(0, 3).join(" | ")}`);
  }
});

test("the verifier fails when a file is added or the German edition holds an ASCII umlaut", () => {
  const [en] = builds;
  const extra = new Map(en.entries).set("workspace/extra.txt", new TextEncoder().encode("x\n"));
  assert.ok(verifyKit([{ ...en, entries: extra }], expected).some((problem) => /file list/.test(problem)));
  assert.ok(verifyKit(mutated("de", "START-HERE.md", (t) => `${t}\nDas ist fuer dich.\n`), expected).some((problem) => /ASCII stand-in/.test(problem)));
});

test("bare numbers, fenced blocks and shell comments are read right", () => {
  const numbers = new Map([["30", "job.beat"], ["0.4", "x"]]);
  assert.deepEqual(bareNumbers("Alle 30 Minuten und `30` und 2026-11-30 und {{a}}", numbers), [{ token: "30", key: "job.beat" }]);
  assert.deepEqual(bareNumbers("```sh a.sh\n30\n```", numbers), []);
  assert.deepEqual(fencedBlocks("x\n```sh a.sh\necho 1\n```\n```text b\nplain\n```\n"), { "a.sh": "echo 1\n", b: "plain\n" });
  assert.equal(codeOnly("#!/bin/sh\n# comment\necho a # kept\n"), "#!/bin/sh\necho a # kept\n");
  assert.ok(BASHISMS.every(([pattern]) => pattern instanceof RegExp));
});
