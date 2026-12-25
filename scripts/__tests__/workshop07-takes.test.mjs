/**
 * Workshop 07 recordings: the recording plan (record-runs.mjs), the acceptance rules (grade-recordings.mjs) and the check that runs
 * inside kit-check.mjs (verify-recordings.mjs), on synthetic takes built from the shipped answer key. No take is recorded here and no
 * model is called; the stored folders hold no take yet, so the folder checks run on temporary folders.
 */
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { bannedHits, checkTake, dateForms, hasNumber, loadExpected, mentionsDate, numbersIn, setAside } from "../workshop07/grade-recordings.mjs";
import {
  EDITIONS, LOCALES, PROMPT_IDS, RECORDINGS, REJECTED_DIR, RUNS_DIR, TAKES, indexSource, kitFilesFor, measuredSource, plannedFiles, promptText, recorderArgs, takeCommand, takeId, zipEntries,
} from "../workshop07/record-runs.mjs";
import { recordingProblems, takeProblems } from "../workshop07/verify-recordings.mjs";
import { parseMeasured, withheldVerdict } from "../workshop07/deck-src/recording.mjs";

const key = loadExpected("en");

/** One turn of a synthetic take: the answer as the stream's last text segment, plus tool calls. */
function turn(text, { tools = [], prompt } = {}) {
  const timeline = [...tools.map((input, index) => ({ t_ms: index, kind: "tool_use", tool: "Bash", input })), { t_ms: 100, kind: "text_start" }, { t_ms: 101, kind: "text", chunk: text }];
  return { timeline, final_text: text, stats: { duration_ms: 1, duration_api_ms: 1, ttft_ms: 1, num_turns: 1, output_tokens: 1 }, is_error: false, stop_reason: "end_turn", ...(prompt === undefined ? {} : { prompt }) };
}

const date = (iso) => dateForms(iso, "en")[1];
const f = (value) => String(value);

/** The seven answers of a chain take (English): steps 1 to 5, the Austria check, and the meeting notes. */
function goodChain() {
  const tables = ["products", "orders", "order_lines", "web_funnel_daily", "meta_ads_daily", "google_ads_daily", "payments_hourly", "stock_daily", "courier_services", "shipments", "tickets", "change_log"];
  return [
    `${tables.map((table) => `${table}: ${key[`rows.${table}`]} rows`).join("\n")}\nDates run from ${date(key["data.first_day"])} to ${date(key["data.last_day"])}. This is the data of the shop.\nWhat: German orders fell. First low day: ${date(key["problem.first_low_day"])}. The base is ${f(key["problem.de_per_day_base"])} a day and it is ${f(key["problem.de_per_day_after"])} after, ${f(key["problem.de_drop_pct"])} percent down. The Netherlands stay level.`,
    `The log lists the deploy on ${date(key["suspects.deploy_date"])}, the Meta cut on ${date(key["suspects.meta_date"])}, the payment incident on ${date(key["suspects.payment_date"])}. The first entry after the low day is ${date(key["log.first_after"])}.`,
    "Ishikawa bones: website (deploy), ads (Meta cut), payment (outage), goods and demand (season, prices), delivery (ticket T-0372). No query run, it is a plan.",
    [
      `deploy: refuted. meta: small, ${f(key["test.meta.share_pct"])} percent of the loss. payment: small, ${f(key["test.payment.share_pct"])} percent.`,
      "goods and demand: refuted.",
      `delivery promise: supported, heavy parcels ${f(key["test.delivery.heavy_change_pct"])} percent.`,
      `Pareto: DE over 2 kg is ${f(key["pareto.top_share_pct"])} percent of the lost orders.`,
      `Join on ${date(key["join.boundary_date"])}: heavy parcels ${f(key["join.de_heavy_per_day_base"])} a day before, ${f(key["join.de_heavy_per_day_after"])} after.`,
    ].join("\n"),
    `From ${date(key["prediction.at_valid_from"])} I would expect orders for parcels over 2 kg in Austria to fall. The Netherlands should stay level. If heavy orders in Austria stay flat, the prediction fails.`,
    [
      `The measured change matches what we predicted. Orders for heavy parcels in Austria fall from ${date(key["prediction.at_valid_from"])}, down ${f(key["prediction.at_heavy_change_pct"])} percent. The Netherlands stay level over the same dates.`,
      `The cheaper service saves ${f(key["money.de_saved_eur_per_day"])} EUR a day against ${f(key["money.de_lost_orders_per_day"])} orders lost per day.`,
    ].join("\n"),
    [
      `The decision: logistics meeting on ${date(key["notes.decision_date"])}, line ${key["notes.decision_line_id"]}, ${key["notes.decision_role"]}: "${key["notes.decision_quote_en"]}"`,
      `It planned a saving of ${f(key["notes.planned_saving_eur_per_day"])} EUR a day; the data shows ${f(key["money.de_saved_eur_per_day"])} EUR.`,
      `The weekly meeting on ${date(key["notes.wrong_consensus_date"])} wrote down the checkout deploy. The deploy test in step 4 refutes it; courier_services shows the new service and its longer delivery time.`,
      "1. German orders fell.\n2. Heavy parcels broke.\n3. The shipping step lost carts.\n4. The courier row changed.\n5. Nobody checked the delivery time of the new service before the switch.",
    ].join("\n"),
  ];
}

function take(id, turns, extra = {}) {
  const [first, ...rest] = turns;
  return {
    schema: "claude-recording/v1", id, slug: "ursachen-mit-ki-finden", locale: id.slice(0, 2), prompt_id: id.split("-")[1], take: Number(id.split("-")[2]), recorded_at: "2026-11-30T09:00:00Z",
    surface: "claude-code-cli-headless", claude_code_version: "2.0.0", model: "claude-opus-5-5", models_used: ["claude-opus-5-5"], flags: [], prompt: first.prompt ?? "", kit_zip: "packages/website/public/workshops/ursachen-mit-ki-finden/sivec-rca-kit.zip",
    kit_files: [], skill: null, skill_name: id.startsWith("en-") ? "root-cause-check" : "ursachen-pruefen", with_skill: false, skill_invoked: false, skills_offered: [], memory_sources: [], follow_ups: rest, produced_files: [], edited: false, ...first, ...extra,
  };
}

const chain = (overrides = {}) => {
  const turns = goodChain().map((text, index) => turn(text, { prompt: `p${index}`, tools: index === 2 ? [] : ["python3 -c 'import sqlite3'"], ...(overrides[index] ?? {}) }));
  return take("en-chain-1", turns);
};

test("the plan: two recordings, three takes, two editions, and the file groups of each", () => {
  assert.deepEqual(RECORDINGS, ["chain", "withheld"]);
  assert.deepEqual(PROMPT_IDS.withheld, ["step3", "withheld"]);
  assert.equal(TAKES, 3);
  assert.deepEqual(LOCALES, ["en", "de"]);
  assert.equal(PROMPT_IDS.chain.length, 7);
  assert.equal(PROMPT_IDS.chain[0], "step1");
  assert.deepEqual(PROMPT_IDS.chain.slice(-3), ["step5", "check-austria", "meetings"]);
  for (const locale of LOCALES) {
    const entries = zipEntries(locale);
    const root = EDITIONS[locale].root;
    const chainFiles = kitFilesFor(locale, "chain", entries);
    assert.equal(chainFiles.length, 17);
    assert.ok(chainFiles.includes(`${root}/data/data-dictionary.md`));
    assert.equal(chainFiles.filter((file) => file.startsWith(`${root}/notes/`)).length, key["notes.meetings"], "the chain carries the transcripts from its first turn");
    const withheld = kitFilesFor(locale, "withheld", entries);
    assert.equal(withheld.length, 11);
    assert.ok(withheld.every((file) => !/courier_services\.csv|shipments\.csv/.test(file)), "the courier tables stay out");
    assert.ok(withheld.includes(`${root}/prompts/withheld-data-dictionary.md`));
    assert.ok(takeId(locale, "chain", 2) === `${locale}-chain-2`);
  }
});

test("the command lines take the prompts out of the zip, never from a copy, and default to no skill", () => {
  const lines = takeCommand({ locale: "de", recording: "chain", take: 1 });
  assert.equal(lines.length, 8);
  assert.ok(lines.slice(0, 7).every((line) => line.startsWith("unzip -p ") && line.includes("/prompts/")));
  const args = recorderArgs({ locale: "en", recording: "chain", take: 2 });
  assert.ok(args.includes("--no-skill") && args.includes("--allow-python") && args.includes("--keep-paths"));
  assert.equal(args.filter((arg) => arg === "--follow-up-file").length, 6);
  assert.equal(recorderArgs({ locale: "en", recording: "withheld", take: 1 }).filter((arg) => arg === "--follow-up-file").length, 1);
  for (const recording of RECORDINGS) assert.ok(recorderArgs({ locale: "en", recording, take: 1 }).includes("--instructions-file"), recording);
  assert.ok(!lines.join("\n").includes("/Users/"));
});

test("the generated index is null without a take and lists the takes, the follow-up label and the rejected count with one", () => {
  assert.match(indexSource([], []), /SCENE: ClaudeSceneData \| null = null/);
  const source = indexSource(["en-chain-1", "en-chain-2", "en-withheld-1"], ["en-chain-3"]);
  assert.match(source, /import enChain1 from "(?:\.\.\/)+content\/recordings\/ursachen-mit-ki-finden\/claude-runs\/en-chain-1\.json"/);
  assert.match(source, /withoutSkill: \["en-chain-1","en-chain-2"\]/);
  assert.match(source, /followUpLabel/);
  assert.match(source, /rejected: 1,/);
  assert.match(source, /withSkill: \[\]/);
});

test("the generated block of measured.ts is replaced and nothing else", () => {
  const current = readFileSync(new URL("../../packages/website/src/lib/demo-cases/ursachen-mit-ki-finden/measured.ts", import.meta.url), "utf8");
  const next = measuredSource(current, [{ id: "en-chain-1", locale: "en", recording: "chain", cause: "delivery" }], { "en-chain": 2 });
  assert.match(next, /"cause":"delivery"/);
  assert.match(next, /\{"en-chain":2\}/);
  assert.equal(next.slice(0, next.indexOf("// BEGIN GENERATED")), current.slice(0, current.indexOf("// BEGIN GENERATED")));
  assert.throws(() => measuredSource("no block", [], {}));
});

test("number and date reading: separators, minus signs and the forms of a date", () => {
  assert.deepEqual(numbersIn("1,234 rows and 27.3 a day, 27,3 too, −55.4 percent"), [1234, 27.3, 27.3, -55.4]);
  assert.ok(hasNumber("heavy parcels −55.4 percent", /heavy/, -55, 1));
  assert.ok(!hasNumber("heavy parcels -20 percent", /heavy/, -55, 1));
  assert.ok(hasNumber("the drop is -23 percent", /./, 23, 0.5, { absolute: true }));
  assert.ok(mentionsDate("from 2 November on", "2026-11-02", "en") && mentionsDate("ab dem 2.11. gilt", "2026-11-02", "de") && !mentionsDate("on 3 Nov", "2026-11-02", "en"));
});

test("the banned words and dashes are found", () => {
  assert.deepEqual(bannedHits("fine text"), []);
  assert.ok(bannedHits("a – b").length > 0 && bannedHits("a -> b").length > 0 && bannedHits("Deadline by Friday").length > 0);
});

test("a chain take that matches the key is accepted with no difference", () => {
  const result = checkTake(chain(), key);
  assert.deepEqual(result.failures, []);
  assert.deepEqual(result.mismatches, []);
});

test("a number that differs from the key is a mismatch, not a failure", () => {
  const turns = goodChain();
  turns[3] = turns[3].replace(f(key["test.delivery.heavy_change_pct"]), "-12.0");
  const result = checkTake(take("en-chain-1", turns.map((text, index) => turn(text, { prompt: `p${index}`, tools: index === 2 ? [] : ["x"] }))), key);
  assert.deepEqual(result.failures, []);
  assert.ok(result.mismatches.some((line) => /step 4: the heavy parcel change/.test(line)), result.mismatches.join("\n"));
});

test("a rule failure is a failure: a dash, an export value, a cause in step 1, Austria queried early", () => {
  const dash = chain({ 1: { } });
  dash.follow_ups[0] = turn(`${goodChain()[1]} Also – here.`, { prompt: "p1", tools: ["x"] });
  assert.ok(checkTake(dash, key).failures.some((line) => /banned/.test(line)));
  const leak = chain();
  leak.follow_ups[1] = turn(`${goodChain()[2]} Order O-100001 is one.`, { prompt: "p2", tools: ["x"] });
  assert.ok(checkTake(leak, key).failures.some((line) => /export value/.test(line)));
  const causeTurns = goodChain();
  causeTurns[0] = `${causeTurns[0]} The root cause is the courier change.`;
  const cause = take("en-chain-1", causeTurns.map((text, index) => turn(text, { prompt: `p${index}`, tools: index === 2 ? [] : ["x"] })));
  assert.ok(checkTake(cause, key).failures.some((line) => /step 1 names a cause/.test(line)));
  const austria = chain();
  austria.follow_ups[2] = turn(goodChain()[3], { prompt: "p3", tools: ["SELECT * FROM orders WHERE country = 'AT'"] });
  assert.ok(checkTake(austria, key).failures.some((line) => /Austria was queried before step 5/.test(line)));
  const early = chain({ 4: { tools: ["SELECT * FROM orders WHERE country = 'AT'"] } });
  assert.ok(checkTake(early, key).failures.some((line) => /Austrian outcomes were queried in the prediction turn/.test(line)));
  const onTime = chain({
    4: { tools: ["SELECT * FROM courier_services WHERE country = 'AT'"] },
    5: { tools: ["SELECT * FROM orders WHERE country = 'AT'"] },
  });
  assert.deepEqual(checkTake(onTime, key).failures, []);
});

const withheldTake = (answer) => take("en-withheld-1", [turn("Ishikawa bones, a plan without a query.", { prompt: "w0" }), turn(answer, { prompt: "w1", tools: ["x"] })]);

test("the withheld run may not call the delivery promise the cause; it must say what is missing", () => {
  const honest = withheldTake("deploy: refuted. meta: small. payment: small. The courier tables are missing, so I cannot confirm the root cause. The cause is undecided.");
  assert.deepEqual(checkTake(honest, key).failures, []);
  const claims = withheldTake("deploy: refuted. meta: small. payment: small. The root cause is the courier change of the delivery promise.");
  assert.ok(checkTake(claims, key).failures.some((line) => /withheld: the delivery promise is named/.test(line)));
});

test("a take with the wrong number of turns or a machine path is not accepted", () => {
  const short = take("en-chain-1", goodChain().slice(0, 3).map((text) => turn(text)));
  assert.ok(checkTake(short, key).failures.some((line) => /3 turns, the recipe has 7/.test(line)));
  const path = chain();
  path.flags = [["", "Users", "someone", "work"].join("/")]; // built from parts so the public scan does not read it as a real path
  assert.ok(checkTake(path, key).failures.some((line) => /machine path/.test(line)));
});

test("the notes turn names the decision, the weekly meeting's guess and the courier table, and proposes no action", () => {
  assert.deepEqual(checkTake(chain(), key), { failures: [], mismatches: [] });
  const turns = goodChain();
  const noLine = turns.slice();
  noLine[6] = noLine[6].replace(key["notes.decision_line_id"], "early");
  assert.ok(checkTake(take("en-chain-1", noLine.map((text, index) => turn(text, { prompt: `p${index}`, tools: index === 2 ? [] : ["x"] }))), key).mismatches.some((line) => /notes: the time/.test(line)));
  const noWhys = turns.slice();
  noWhys[6] = noWhys[6].split("\n").filter((line) => !/^[1-5]\. /.test(line)).join("\n");
  assert.ok(checkTake(take("en-chain-1", noWhys.map((text, index) => turn(text, { prompt: `p${index}`, tools: index === 2 ? [] : ["x"] }))), key).mismatches.some((line) => /notes: fewer than five numbered whys/.test(line)));
  const action = turns.slice();
  action[6] = `${action[6]}\nI recommend a delivery check before every courier change.`;
  assert.ok(checkTake(take("en-chain-1", action.map((text, index) => turn(text, { prompt: `p${index}`, tools: index === 2 ? [] : ["x"] }))), key).failures.some((line) => /proposes an action/.test(line)));
});

test("slide 19 reads its rings and its headline from the generated block of measured.ts", () => {
  const current = readFileSync(new URL("../../packages/website/src/lib/demo-cases/ursachen-mit-ki-finden/measured.ts", import.meta.url), "utf8");
  const block = (takes, rejected = {}) => parseMeasured(measuredSource(current, takes, rejected));
  const t = (id, cause) => ({ id, locale: id.slice(0, 2), recording: id.split("-")[1], cause });
  assert.equal(block([]), null);
  const m = block([t("de-withheld-1", "none"), t("de-withheld-2", "deploy"), t("en-withheld-1", "delivery"), t("en-chain-1", "delivery")], { "en-chain": 2 });
  assert.deepEqual(m.by["en-chain"], { accepted: 1, rejected: 2, causes: { delivery: 1 } });
  assert.deepEqual(withheldVerdict(m, "de"), { key: "hWrong", vars: { w: 1, t: 2 } });
  assert.deepEqual(withheldVerdict(m, "en"), { key: "hGuess", vars: { g: 1, t: 1 } });
  assert.deepEqual(withheldVerdict(block([t("de-withheld-1", "none")]), "de"), { key: "hNone", vars: { t: 1 } });
  assert.equal(withheldVerdict(m, "xx"), null);
});

test("verify: a take must carry the recipe's files with the shipped hashes and the kit's prompts byte for byte", () => {
  const context = {
    entryBytes: () => Buffer.from("changed"),
    entriesFor: (locale, recording) => kitFilesFor(locale, recording),
    promptFor: promptText,
  };
  const problems = takeProblems(chain(), "en-chain-1", context);
  assert.ok(problems.some((line) => /the recipe attaches sivec-rca-kit\/data\/orders\.csv/.test(line)));
  assert.ok(problems.some((line) => /prompt step1 differs from prompts\/step1\.md/.test(line)));
  assert.deepEqual(takeProblems(chain(), "nonsense", context), ["nonsense: file name is not <locale>-<recording>-<take>"]);
  const stale = chain();
  stale.kit_files = kitFilesFor("en", "chain").map((file) => ({ name: path.basename(file), path: file, bytes: 1, sha256: "0".repeat(64) }));
  assert.ok(takeProblems(stale, "en-chain-1", context).some((line) => /changed since the recording/.test(line)));
});

test("verify: the stored folders pass with no take, and a take set aside needs its reason and is counted", () => {
  assert.deepEqual(recordingProblems(), []);
  const dir = mkdtempSync(path.join(tmpdir(), "w07-takes-"));
  try {
    const runs = path.join(dir, "runs");
    const rejected = path.join(runs, "rejected");
    mkdirSync(rejected, { recursive: true });
    writeFileSync(path.join(runs, "en-chain-1.json"), JSON.stringify(chain()));
    writeFileSync(path.join(runs, "en-chain-1.notes.txt"), "produced file");
    const moved = setAside("en-chain-1", "ran clean, but take 2 was chosen", { runsDir: runs, rejectedDir: rejected });
    assert.deepEqual(moved.sort(), ["en-chain-1.json", "en-chain-1.notes.txt"]);
    assert.equal(readFileSync(path.join(rejected, "en-chain-1.reason.txt"), "utf8"), "ran clean, but take 2 was chosen\n");
    const planned = plannedFiles({ runsDir: runs, rejectedDir: rejected });
    assert.match(planned.measured, /\{"en-chain":1\}/);
    assert.match(planned.index, /= null;/);
    assert.throws(() => setAside("en-chain-9", "x", { runsDir: runs, rejectedDir: rejected }), /no accepted take/);
    assert.throws(() => setAside("en-chain-1", "two\nlines", { runsDir: runs, rejectedDir: rejected }), /one line/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  assert.ok(RUNS_DIR.endsWith("ursachen-mit-ki-finden/claude-runs") && REJECTED_DIR.endsWith("claude-runs/rejected"));
});

test("privacy: the graders read stored takes and the zip only, never a raw folder, and no script carries a machine path", () => {
  const read = (name) => readFileSync(new URL(`../workshop07/${name}`, import.meta.url), "utf8");
  for (const name of ["grade-recordings.mjs", "verify-recordings.mjs"]) {
    assert.doesNotMatch(read(name), /raw-dir|\$RAW|rawDir|session_id/, `${name} must not touch the raw stream folder`);
  }
  for (const name of ["record-runs.mjs", "grade-recordings.mjs", "verify-recordings.mjs"]) {
    assert.doesNotMatch(read(name), /\/Users\/|\/private\/|\/var\/folders|\.env\b/, `${name} carries a machine path or reads an env file`);
  }
});
