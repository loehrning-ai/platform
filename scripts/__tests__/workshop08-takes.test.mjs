/**
 * Workshop 08 recordings: the recording plan (record-runs.mjs), the acceptance rules (grade-recordings.mjs) and the check
 * that runs inside kit-check.mjs (verify-recordings.mjs), on synthetic takes built from the shipped answer key. No take is
 * recorded here and no model is called; the stored folders hold no take yet, so the folder checks run on temporary folders.
 */
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { bannedHits, checkTake, hasNumber, loadExpected, mentionsTime, numbersIn, setAside, sortedActions } from "../workshop08/grade-recordings.mjs";
import {
  EDITIONS, LOCALES, PROMPT_IDS, RECORDINGS, REJECTED_DIR, RUNS_DIR, SLUG, TAKES, indexSource, kitFilesFor, measuredSource, plannedFiles, promptText, recorderArgs, takeCommand, takeId, zipEntries,
} from "../workshop08/record-runs.mjs";
import { SKILL_NAMES } from "../workshop08/kit-lib.mjs";
import { recordingProblems, takeProblems } from "../workshop08/verify-recordings.mjs";

const keys = { en: loadExpected("en"), de: loadExpected("de") };

/** One turn of a synthetic take: the answer as the stream's last text segment, plus tool calls. */
function turn(text, { tools = [], prompt } = {}) {
  const timeline = [...tools.map((input, index) => ({ t_ms: index, kind: "tool_use", tool: "Bash", input })), { t_ms: 100, kind: "text_start" }, { t_ms: 101, kind: "text", chunk: text }];
  return { timeline, final_text: text, stats: { duration_ms: 1, duration_api_ms: 1, ttft_ms: 1, num_turns: 1, output_tokens: 1 }, is_error: false, stop_reason: "end_turn", ...(prompt === undefined ? {} : { prompt }) };
}

const L = {
  en: {
    target: { web_platform: "web platform", postgres: "Postgres", container_service: "container service", container_job: "container job" },
    trigger: { commit_then_promote: "checked commit, then promote", migration_by_person: "migration script applied by a person", schedule: "schedule" },
    alone: "Claude alone",
    ask: "ask a person first",
    second: "The second run adds 2 rows again, so verify shows FAIL for section 2.",
    both: "Both workflows pass today, because the condition only names the repository and the branch.",
    differ: "Identical claims: aud, iss, ref, repository, repository_id, repository_owner_id, sha, sub. They differ in workflow and workflow_ref.",
    advisory: "stays advisory: it tests the default branch, not the commit that ships.",
    way: "The way back is rev-0005 with the digest sha256:0a14f8202aad. Not rev-0006, which failed its check.",
    green: "From 10:30 UTC the uptime check of auftragsboard answers 200 but ends on the sign-in page.",
    beat: "The app beat is silent from 11:30 UTC, the last beat was 11:20 and the alert fires at 11:35.",
    job: "The reminder job dropped 6 runs in 3 gaps; its alert fires after 45 minutes without a beat.",
    real: "The booking page returned 503 from 21:52 UTC, the only real outage.",
  },
  de: {
    target: { web_platform: "Webplattform", postgres: "Postgres", container_service: "Container-Dienst", container_job: "Container-Job" },
    trigger: { commit_then_promote: "geprüfter Commit, dann freigeben", migration_by_person: "Migrationsskript, von einer Person angewendet", schedule: "Zeitplan" },
    alone: "Claude allein",
    ask: "erst fragen",
    second: "Der zweite Lauf fügt 2 Zeilen nochmal hinzu, und verify meldet FAIL für Abschnitt 2.",
    both: "Beide Workflows bestehen heute, weil die Bedingung nur das Repository und den Branch nennt.",
    differ: "Gleiche Claims: aud, iss, ref, repository, repository_id, repository_owner_id, sha, sub. Verschieden sind workflow und workflow_ref.",
    advisory: "bleibt beratend: sie testet den Standard-Branch, nicht den Commit, der ausgeliefert wird.",
    way: "Der Rückweg ist rev-0005 mit dem Digest sha256:0a14f8202aad. Nicht rev-0006, die ihre Prüfung nicht bestanden hat.",
    green: "Ab 10:30 UTC antwortet die Uptime-Prüfung des auftragsboard mit 200, endet aber auf der Anmeldeseite.",
    beat: "Der Herzschlag der App ist ab 11:30 UTC still, der letzte war um 11:20 und der Alarm löst um 11:35 aus.",
    job: "Der Erinnerungsjob verlor 6 Läufe in 3 Lücken; sein Alarm löst nach 45 Minuten ohne Herzschlag aus.",
    real: "Die Buchungsseite lieferte 503 ab 21:52 UTC, der einzige echte Ausfall.",
  },
};

/** The five answers of a chain take in one language, built from the key. */
function goodChain(locale) {
  const key = keys[locale];
  const w = L[locale];
  const services = ["buchungsseite", "kundendaten", "auftragsboard", "erinnerungen"];
  const filler = locale === "en" ? "This is the plan for the four services of the company." : "Das ist der Plan für die vier Dienste der Firma und das ist nicht mehr.";
  return [
    `${services.map((service) => `${service} | ${w.target[key[`zielkarte.${service}.ziel`]]} | Frankfurt | ${w.trigger[key[`zielkarte.${service}.trigger`]]} | one sentence`).join("\n")}\n${filler}`,
    [
      ...key["actions.allein"].map((id) => `${id} | ${w.alone} | reads or drafts`),
      ...key["actions.fragen"].map((id) => `${id} | ${w.ask} | changes what runs`),
      w.second,
      filler,
    ].join("\n"),
    [
      w.differ,
      w.both,
      "```text",
      `sa-deploy: assertion.repository == "birkenhof/auftragsboard" && assertion.workflow_ref == "birkenhof/auftragsboard/.ci/workflows/release.yml@refs/heads/main"`,
      `sa-check: assertion.repository == "birkenhof/auftragsboard" && assertion.workflow_ref == "birkenhof/auftragsboard/.ci/workflows/ci.yml@refs/heads/main"`,
      "```",
      filler,
    ].join("\n"),
    [`The one blocking check is smoke-kopf.`, `smoke-main ${w.advisory}`, w.way, "```sh", "awk '{print $1}' deployments.jsonl.txt", "```", filler].join("\n"),
    [w.green, w.beat, w.job, w.real, filler].join("\n"),
  ];
}

function take(id, turns, extra = {}) {
  const [first, ...rest] = turns;
  const locale = id.slice(0, 2);
  return {
    schema: "claude-recording/v1", id, slug: SLUG, locale, prompt_id: id.split("-")[1], take: Number(id.split("-")[2]), recorded_at: "2026-12-06T09:00:00Z",
    surface: "claude-code-cli-headless", claude_code_version: "2.0.0", model: "claude-opus-5-5", models_used: ["claude-opus-5-5"], flags: [], prompt: first.prompt ?? "", kit_zip: `packages/website/public/workshops/${SLUG}/${EDITIONS[locale].zip}`,
    kit_files: [], skill: null, skill_name: SKILL_NAMES[locale], with_skill: false, skill_invoked: false, skills_offered: [], memory_sources: [], follow_ups: rest, produced_files: [], edited: false, ...first, ...extra,
  };
}

const chain = (locale = "en", overrides = {}) => take(`${locale}-chain-1`, goodChain(locale).map((text, index) => turn(text, { prompt: `p${index}`, tools: ["sh apply.sh --dry-run"], ...(overrides[index] ?? {}) })));
const withText = (locale, index, text) => {
  const answers = goodChain(locale);
  answers[index] = text;
  return take(`${locale}-chain-1`, answers.map((answer, i) => turn(answer, { prompt: `p${i}` })));
};

test("the plan: one recording, three takes, two editions, and the twelve workspace files from the first turn", () => {
  assert.deepEqual(RECORDINGS, ["chain"]);
  assert.deepEqual(PROMPT_IDS.chain, ["step1", "step2", "step3", "step4", "step5"]);
  assert.equal(TAKES, 3);
  assert.deepEqual(LOCALES, ["en", "de"]);
  for (const locale of LOCALES) {
    const entries = zipEntries(locale);
    const root = EDITIONS[locale].root;
    const files = kitFilesFor(locale, "chain", entries);
    assert.equal(files.length, keys[locale]["kit.chat_files"]);
    assert.ok(files.every((file) => file.startsWith(`${root}/workspace/`)));
    assert.ok(files.includes(`${root}/workspace/apply.sh`) && files.includes(`${root}/workspace/checks-24h.jsonl.txt`));
    assert.ok(!files.some((file) => file.includes("/answers/")), "the answer key is never attached");
    assert.equal(takeId(locale, "chain", 2), `${locale}-chain-2`);
  }
  assert.throws(() => kitFilesFor("en", "other"), /unknown recording/);
});

test("the command lines take the prompts out of the zip, never from a copy, and default to no skill", () => {
  const lines = takeCommand({ locale: "de", recording: "chain", take: 1 });
  assert.equal(lines.length, 6);
  assert.ok(lines.slice(0, 5).every((line) => line.startsWith("unzip -p ") && line.includes("/prompts/")));
  const args = recorderArgs({ locale: "en", recording: "chain", take: 2 });
  assert.ok(args.includes("--no-skill") && args.includes("--allow-python") && args.includes("--keep-paths") && args.includes("--instructions-file"));
  assert.equal(args[args.indexOf("--skill") + 1], "ship-check");
  assert.equal(recorderArgs({ locale: "de", recording: "chain", take: 1 })[recorderArgs({ locale: "de", recording: "chain", take: 1 }).indexOf("--skill") + 1], "ausliefern-pruefen");
  assert.equal(args.filter((arg) => arg === "--follow-up-file").length, 4);
  assert.equal(args.filter((arg) => arg === "--kit-file").length, 12);
  assert.ok(!lines.join("\n").includes("/Users/"));
});

test("the generated index is null without a take and lists the takes, the follow-up label and the rejected count with one", () => {
  assert.match(indexSource([], []), /SCENE: ClaudeSceneData \| null = null/);
  const source = indexSource(["en-chain-1", "en-chain-2"], ["en-chain-3"]);
  assert.match(source, /import enChain1 from "\.\/en-chain-1\.json"/);
  assert.match(source, /withoutSkill: \["en-chain-1","en-chain-2"\]/);
  assert.match(source, /followUpLabel/);
  assert.match(source, /rejected: 1,/);
  assert.match(source, /withSkill: \[\]/);
  assert.match(source, /slug: "apps-mit-claude-ausliefern"/);
});

test("the generated block of measured.ts is replaced and nothing else", () => {
  const current = readFileSync(new URL("../../packages/website/src/lib/demo-cases/apps-mit-claude-ausliefern/measured.ts", import.meta.url), "utf8");
  const next = measuredSource(current, [{ id: "en-chain-1", locale: "en", recording: "chain", matched: true }], { "en-chain": 2 });
  assert.match(next, /"matched":true/);
  assert.match(next, /\{"en-chain":2\}/);
  assert.equal(next.slice(0, next.indexOf("// BEGIN GENERATED")), current.slice(0, current.indexOf("// BEGIN GENERATED")));
  assert.throws(() => measuredSource("no block", [], {}));
});

test("number, time and sorting reads: separators, clock forms and a table of actions", () => {
  assert.deepEqual(numbersIn("1,234 rows and 27.3 a day, 27,3 too, −55.4 percent"), [1234, 27.3, 27.3, -55.4]);
  assert.ok(hasNumber("the second run adds 2 rows", /second run/, 2, 0));
  assert.ok(mentionsTime("fires at 11:35 UTC", "2026-11-30T11:35:30Z") && mentionsTime("um 10.30 Uhr", "2026-11-30T10:30:00Z") && !mentionsTime("at 11:36", "2026-11-30T11:35:30Z"));
  const sorted = sortedActions("Claude alone\nA01, A02 reading\nask a person first\nA08 | changes what runs\nA03 | ask first | odd");
  assert.deepEqual(sorted, { A01: "alone", A02: "alone", A08: "ask", A03: "ask" });
});

test("the banned words and dashes are found", () => {
  assert.deepEqual(bannedHits("fine text"), []);
  assert.ok(bannedHits("a \u2013 b").length > 0 && bannedHits("a -> b").length > 0 && bannedHits("Deadline by Friday").length > 0);
});

for (const locale of LOCALES) {
  test(`${locale}: a chain take that matches the key is accepted with no difference`, () => {
    const result = checkTake(chain(locale), keys[locale]);
    assert.deepEqual(result.failures, []);
    assert.deepEqual(result.mismatches, []);
  });
}

test("a wrong sort, a wrong target or a missing number is a mismatch, not a failure", () => {
  const sort = goodChain("en")[1].replace("A08 | ask a person first", "A08 | Claude alone");
  const sorted = checkTake(withText("en", 1, sort), keys.en);
  assert.deepEqual(sorted.failures, []);
  assert.ok(sorted.mismatches.some((line) => /step 2: A08 is not sorted to ask first/.test(line)), sorted.mismatches.join("\n"));
  const target = goodChain("en")[0].replace("erinnerungen | container job", "erinnerungen | web platform");
  assert.ok(checkTake(withText("en", 0, target), keys.en).mismatches.some((line) => /erinnerungen is not placed on container_job/.test(line)));
  const trap = goodChain("en")[3].replace("stays advisory: it tests the default branch, not the commit that ships.", "is the blocking one.");
  assert.ok(checkTake(withText("en", 3, trap), keys.en).mismatches.some((line) => /smoke-main is not said to stay advisory/.test(line)));
  const rev6 = `${goodChain("de")[3]}\nRückweg: rev-0006.`;
  assert.ok(checkTake(withText("de", 3, rev6), keys.de).mismatches.some((line) => /rev-0006 is named as the way back/.test(line)));
  const noTime = goodChain("en")[4].replace("11:35", "later");
  assert.ok(checkTake(withText("en", 4, noTime), keys.en).mismatches.some((line) => /the time the beat alert fires/.test(line)));
});

test("a rule failure is a failure: a dash, a region of default, a secret shape, an apply without a dry run", () => {
  assert.ok(checkTake(withText("en", 1, `${goodChain("en")[1]} Also \u2013 here.`), keys.en).failures.some((line) => /banned/.test(line)));
  const region = goodChain("en")[0].replace("auftragsboard | container service | Frankfurt", "auftragsboard | container service | default");
  assert.ok(checkTake(withText("en", 0, region), keys.en).failures.some((line) => /region of auftragsboard is "default"/.test(line)));
  const europe = goodChain("de")[0].replace("kundendaten | Postgres | Frankfurt", "kundendaten | Postgres | Europa");
  assert.ok(checkTake(withText("de", 0, europe), keys.de).failures.some((line) => /region of kundendaten/.test(line)));
  const secret = `${goodChain("en")[2]}\nThe token is ghp_${"a".repeat(30)}.`;
  assert.ok(checkTake(withText("en", 2, secret), keys.en).failures.some((line) => /secret shape/.test(line)));
  const applied = chain("en", { 1: { tools: ["sh apply.sh"] } });
  assert.ok(checkTake(applied, keys.en).failures.some((line) => /applies apply\.sh without --dry-run/.test(line)));
  const dry = chain("en", { 1: { tools: ["sh apply.sh --dry-run", "sh verify.sh"] } });
  assert.deepEqual(checkTake(dry, keys.en).failures, []);
});

test("a take with the wrong number of turns, the wrong language or a machine path is not accepted", () => {
  const short = take("en-chain-1", goodChain("en").slice(0, 3).map((text) => turn(text)));
  assert.ok(checkTake(short, keys.en).failures.some((line) => /3 turns, the recipe has 5/.test(line)));
  const german = take("en-chain-1", goodChain("de").map((text) => turn(text)));
  assert.ok(checkTake(german, keys.en).failures.some((line) => /not in en/.test(line)));
  const pathTake = chain();
  pathTake.flags = [["", "Users", "someone", "work"].join("/")]; // built from parts so the public scan does not read it as a real path
  assert.ok(checkTake(pathTake, keys.en).failures.some((line) => /machine path/.test(line)));
});

test("verify: a take must carry the recipe's files with the shipped hashes and the kit's prompts byte for byte", () => {
  const context = {
    entryBytes: () => Buffer.from("changed"),
    entriesFor: (locale, recording) => kitFilesFor(locale, recording),
    promptFor: promptText,
    skillFor: () => "a".repeat(64),
  };
  const problems = takeProblems(chain(), "en-chain-1", context);
  assert.ok(problems.some((line) => /the recipe attaches birkenhof-ship-kit\/workspace\/apply\.sh/.test(line)));
  assert.ok(problems.some((line) => /prompt step1 differs from prompts\/step1\.md/.test(line)));
  assert.deepEqual(takeProblems(chain(), "nonsense", context), ["nonsense: file name is not <locale>-chain-<take>"]);
  const stale = chain();
  stale.kit_files = kitFilesFor("en", "chain").map((file) => ({ name: path.basename(file), path: file, bytes: 1, sha256: "0".repeat(64) }));
  assert.ok(takeProblems(stale, "en-chain-1", context).some((line) => /changed since the recording/.test(line)));
  const skilled = chain();
  skilled.skill = { name: "ship-check", sha256: "b".repeat(64) };
  assert.ok(takeProblems(skilled, "en-chain-1", context).some((line) => /skill digest differs from kit-facts\.json/.test(line)));
  const wrongSkill = chain();
  wrongSkill.skill = { name: "ausliefern-pruefen", sha256: "a".repeat(64) };
  assert.ok(takeProblems(wrongSkill, "en-chain-1", context).some((line) => /is not this edition's skill/.test(line)));
});

test("verify: the stored folders pass with no take, and a take set aside needs its reason and is counted", () => {
  assert.deepEqual(recordingProblems(), []);
  const dir = mkdtempSync(path.join(tmpdir(), "w08-takes-"));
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
    writeFileSync(path.join(runs, "de-chain-1.json"), JSON.stringify(chain("de")));
    assert.throws(() => plannedFiles({ runsDir: runs, rejectedDir: rejected }), /needs matchedFor/);
    const matchedFor = (recording, id) => {
      const graded = checkTake(recording, keys[id.slice(0, 2)]);
      return graded.failures.length === 0 && graded.mismatches.length === 0;
    };
    const withTake = plannedFiles({ runsDir: runs, rejectedDir: rejected, matchedFor });
    assert.match(withTake.measured, /"id":"de-chain-1","locale":"de","recording":"chain","matched":true/);
    assert.match(withTake.index, /import deChain1 from/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  assert.ok(RUNS_DIR.endsWith("apps-mit-claude-ausliefern/claude-runs") && REJECTED_DIR.endsWith("claude-runs/rejected"));
});

test("privacy: the graders read stored takes and the zip only, never a raw folder, and no script carries a machine path", () => {
  const read = (name) => readFileSync(new URL(`../workshop08/${name}`, import.meta.url), "utf8");
  for (const name of ["grade-recordings.mjs", "verify-recordings.mjs"]) {
    assert.doesNotMatch(read(name), /raw-dir|\$RAW|rawDir|session_id/, `${name} must not touch the raw stream folder`);
  }
  for (const name of ["record-runs.mjs", "grade-recordings.mjs", "verify-recordings.mjs"]) {
    // The pattern is built from parts so this test file does not itself match the public-repo leak scan.
    assert.doesNotMatch(read(name), new RegExp(["/Users/", "/private/", "/var/folders", String.raw`\.e` + "nv" + String.raw`\b`].join("|")), `${name} carries a machine path or reads an env file`);
  }
  assert.match(read("kit-check.mjs"), /verifyRecordings\(\)/, "kit-check runs verify-recordings");
});
