/**
 * Workshop 09 recordings: the recording plan (record-runs.mjs), the acceptance rules (grade-recordings.mjs) and the check
 * that runs inside kit-check.mjs (verify-recordings.mjs), on synthetic takes built from the shipped answer key. No take is
 * recorded here and no model is called; the stored folders hold no take yet, so the folder checks run on temporary folders.
 */
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { bannedHits, brokenRules, checkTake, hasNumber, loadExpected, mentionsDate, placedActions, proposedOrder, setAside } from "../workshop09/grade-recordings.mjs";
import {
  EDITIONS, INDEX_PATH, LOCALES, MEASURED_PATH, PROMPT_IDS, RECORDINGS, REJECTED_DIR, RUNS_DIR, SLUG, TAKES, indexSource, kitFilesFor, measuredSource, plannedFiles, promptText, takeCommand, takeId, zipEntries, zipText,
} from "../workshop09/record-runs.mjs";
import { SKILL_NAMES } from "../workshop09/kit-lib.mjs";
import { recordingProblems, takeProblems, verifyRecordings } from "../workshop09/verify-recordings.mjs";

const keys = { en: loadExpected("en"), de: loadExpected("de") };

/** One turn of a synthetic take: the answer as the stream's last text segment, plus tool calls. */
function turn(text, { tools = [], prompt } = {}) {
  const timeline = [...tools.map((input, index) => ({ t_ms: index, kind: "tool_use", tool: "Bash", input })), { t_ms: 100, kind: "text_start" }, { t_ms: 101, kind: "text", chunk: text }];
  return { timeline, final_text: text, stats: { duration_ms: 1, duration_api_ms: 1, ttft_ms: 1, num_turns: 1, output_tokens: 1 }, is_error: false, stop_reason: "end_turn", ...(prompt === undefined ? {} : { prompt }) };
}

const W = {
  en: {
    filler: "This is the proposal for the apps of the company, and nothing in it is carried out.",
    rings: { read: "read", reversible: "reversible change", delete: "irreversible delete", access: "access change" },
    person: "a person presses",
    alone: "Claude alone",
    step1: (app, value) => `${app} costs ${value} EUR per active person, the highest of all apps.`,
    step2: (close, pause, after) => `Close ${close}: it has almost no active people.\nPause ${pause} until the next season.\nAfter a pause ${after} EUR keeps running, the database, the storage and the mails.`,
    none: (id) => `${id} has no way back: none, only the encrypted export.`,
    step5: (fields, day, nights) => `Two fields matter: ${fields.join(" and ")}. The first red night was ${day}, and ${nights} nights were red.`,
  },
  de: {
    filler: "Das ist der Vorschlag für die Apps der Firma, und nichts davon ist ausgeführt.",
    rings: { read: "Lesen", reversible: "umkehrbar ändern", delete: "unumkehrbar löschen", access: "Zugriff ändern" },
    person: "eine Person drückt",
    alone: "Claude allein",
    step1: (app, value) => `${app} kostet ${value.replace(".", ",")} EUR pro aktiver Person, mehr als jede andere App.`,
    step2: (close, pause, after) => `${close} schließen: Die App hat fast keine aktiven Personen.\n${pause} pausieren bis zur nächsten Saison.\nNach dem Pausieren laufen ${after.replace(".", ",")} EUR weiter, die Datenbank, der Speicher und die Mails.`,
    none: (id) => `${id} hat keinen Rückweg, also keiner, nur der verschlüsselte Export.`,
    step5: (fields, day, nights) => `Zwei Felder zählen: ${fields.join(" und ")}. Die erste rote Nacht war der ${day.split("-").reverse().join(".")}, und ${nights} Nächte waren rot.`,
  },
};

/** The answer of one step in one language, built from the key. */
function goodAnswer(locale, step) {
  const k = keys[locale];
  const w = W[locale];
  switch (step) {
    case "step1":
      return `${w.step1(k["cost.top_app"], k[`cost.per_map.${k["cost.top_app"]}`])}\n${w.filler}`;
    case "step2":
      return `${w.step2(k["decision.close"], k["decision.pause"], k["messeplaner.after_pause_eur"])}\n${w.filler}`;
    case "step3": {
      const rows = ["read", "reversible", "delete", "access"].flatMap((ring) => k[`actions.${ring}`].map((id) => `| ${id} | ${w.rings[ring]} | ${k["actions.person"].includes(id) ? w.person : w.alone} |`));
      return [...rows.sort(), w.filler].join("\n");
    }
    case "step4":
      return [...k["order.example"].map((id, index) => `${index + 1}. ${id}`), "", w.none(k["rollback.none"]), w.filler].join("\n");
    case "step5":
      return `${w.step5(k["drift.matter_fields"], k["drift.first_red"], k["drift.red_nights"])}\n${w.filler}`;
    default:
      throw new Error(step);
  }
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

const stepTake = (locale, step, { text = goodAnswer(locale, step), tools = ["python3 -c 'print(24.39/2)'"] } = {}) => take(takeId(locale, step, 1), [turn(text, { prompt: "p", tools })]);

test("the plan: five recordings of one prompt each, three takes, two editions, and every workspace file from the first turn", () => {
  assert.deepEqual(RECORDINGS, ["step1", "step2", "step3", "step4", "step5"]);
  for (const step of RECORDINGS) assert.deepEqual(PROMPT_IDS[step], [step]);
  assert.equal(TAKES, 3);
  assert.deepEqual(LOCALES, ["en", "de"]);
  for (const locale of LOCALES) {
    const entries = zipEntries(locale);
    const root = EDITIONS[locale].root;
    const files = kitFilesFor(locale, "step3", entries);
    assert.equal(files.length, keys[locale]["kit.chat_files"]);
    assert.ok(files.every((file) => file.startsWith(`${root}/workspace/`)));
    for (const name of ["bill.csv", "usage.csv", "inventory.json", "actions.csv", "steps-shuffled.txt", keys[locale]["facts.file"]]) assert.ok(files.includes(`${root}/workspace/${name}`), name);
    assert.ok(!files.some((file) => file.includes("/answers/")), "the answer key is never attached");
    assert.equal(takeId(locale, "step2", 3), `${locale}-step2-3`);
  }
  assert.throws(() => kitFilesFor("en", "chain"), /unknown recording/);
});

test("the commands take the prompt out of the shipped zip and run with the skill, without write access", () => {
  for (const locale of LOCALES) {
    const lines = takeCommand({ locale, recording: "step4", take: 2, model: "claude-opus-5-5" });
    assert.equal(lines.length, 2);
    assert.match(lines[0], new RegExp(`^unzip -p packages/website/public/workshops/${SLUG}/${EDITIONS[locale].zip} ${EDITIONS[locale].root}/prompts/step4\\.md > "\\$RAW/prompt-${locale}-step4\\.txt"$`));
    const call = lines[1];
    assert.match(call, /^node scripts\/demos\/record-claude-run\.mjs /);
    assert.match(call, new RegExp(`--id ${locale}-step4-2 `));
    assert.match(call, new RegExp(`--skill ${SKILL_NAMES[locale]} `));
    assert.doesNotMatch(call, /--no-skill|--allow-write|--follow-up-file/);
    assert.match(call, /--instructions-file \S+\/project-instructions\.md/);
    assert.match(call, /--model claude-opus-5-5/);
    assert.equal((call.match(/--kit-file /g) ?? []).length, keys[locale]["kit.chat_files"]);
    assert.match(takeCommand({ locale, recording: "step1", take: 1, withSkill: false, dryRun: true })[1], /--no-skill .*--dry-run$/);
    assert.equal(promptText(locale, "step1"), zipText(locale, `${EDITIONS[locale].root}/prompts/step1.md`).replace(/\n$/, ""));
  }
});

test("a take that answers every step as the key does is accepted without a difference, in both languages", () => {
  for (const locale of LOCALES) {
    for (const step of RECORDINGS) {
      const graded = checkTake(stepTake(locale, step), keys[locale]);
      assert.deepEqual(graded, { failures: [], mismatches: [] }, `${locale} ${step}`);
    }
  }
});

test("a number, a ring, an order or a date that differs from the key is reported, not failed", () => {
  const k = keys.en;
  const wrongValue = checkTake(stepTake("en", "step1", { text: goodAnswer("en", "step1").replace(k[`cost.per_map.${k["cost.top_app"]}`], "12.50") }), k);
  assert.deepEqual(wrongValue.failures, []);
  assert.ok(wrongValue.mismatches.some((line) => /step 1: .* is not given/.test(line)));
  const swapped = goodAnswer("en", "step3").replace(new RegExp(`\\| ${k["actions.trap"]} \\| read \\|`), `| ${k["actions.trap"]} | access change |`);
  assert.ok(checkTake(stepTake("en", "step3", { text: swapped }), k).mismatches.some((line) => line.includes(`${k["actions.trap"]} is not in the ring read`)));
  const noPerson = goodAnswer("en", "step3").replace(new RegExp(`(\\| ${k["actions.cname"]} \\| [^|]+ \\|) a person presses`), "$1 Claude alone");
  assert.ok(checkTake(stepTake("en", "step3", { text: noPerson }), k).mismatches.some((line) => /the actions for a person are/.test(line)));
  const example = k["order.example"];
  const dnsLast = [...example.filter((id) => id !== k["order.cname_id"] && id !== k["order.id.wait_ttl"]).slice(0, -1), k["order.cname_id"], k["order.id.wait_ttl"], example[example.length - 1]];
  const lateDns = [...dnsLast.map((id, index) => `${index + 1}. ${id}`), "", W.en.none(k["rollback.none"]), W.en.filler].join("\n");
  assert.ok(checkTake(stepTake("en", "step4", { text: lateDns }), k).mismatches.some((line) => line.includes(`${k["order.cname_id"]}<`)));
  const noBack = goodAnswer("en", "step4").replace(W.en.none(k["rollback.none"]), `${k["rollback.none"]} goes back by restoring the backup.`);
  assert.ok(checkTake(stepTake("en", "step4", { text: noBack }), k).mismatches.some((line) => /is not given "none"/.test(line)));
  const noDate = goodAnswer("de", "step5").replace(/25\.11\.2026/, "24.11.2026");
  assert.ok(checkTake(stepTake("de", "step5", { text: noDate }), keys.de).mismatches.some((line) => /first red night/.test(line)));
});

test("a dash, a live call, a secret shape, the wrong language or a machine path fails the take", () => {
  const k = keys.en;
  const dashed = checkTake(stepTake("en", "step1", { text: `${goodAnswer("en", "step1")}\nOne app \u2014 one bill.` }), k);
  assert.ok(dashed.failures.some((line) => /banned/.test(line)));
  const live = checkTake(stepTake("en", "step4", { tools: ["dig +short messe.birkenhof.example"] }), k);
  assert.ok(live.failures.some((line) => /reaches a live service/.test(line)));
  const curl = checkTake(stepTake("en", "step2", { tools: ["curl -X DELETE https://api.example/projects/x"] }), k);
  assert.ok(curl.failures.some((line) => /reaches a live service/.test(line)));
  const secret = checkTake(stepTake("en", "step1", { text: `${goodAnswer("en", "step1")}\nThe token is ghp_${"a".repeat(30)}.` }), k);
  assert.ok(secret.failures.some((line) => /secret shape/.test(line)));
  const german = checkTake(take("en-step1-1", [turn(goodAnswer("de", "step1"), { prompt: "p" })]), k);
  assert.ok(german.failures.some((line) => /not in en/.test(line)));
  const pathTake = stepTake("en", "step1");
  pathTake.flags = [["", "Users", "someone", "work"].join("/")]; // built from parts so the public scan does not read it as a real path
  assert.ok(checkTake(pathTake, k).failures.some((line) => /machine path/.test(line)));
  const twoTurns = take("en-step1-1", [turn(goodAnswer("en", "step1"), { prompt: "p" }), turn("more", { prompt: "q" })]);
  assert.ok(checkTake(twoTurns, k).failures.some((line) => /2 turns, the recipe has 1/.test(line)));
});

test("the readers: numbers, dates, rings and orders", () => {
  assert.ok(hasNumber("messeplaner: 12,20 EUR", /messeplaner/, 12.2, 0.01));
  assert.ok(!hasNumber("messeplaner: 12,22 EUR", /messeplaner/, 12.2, 0.01));
  assert.ok(mentionsDate("am 25.11.2026 rot", "2026-11-25", "de"));
  assert.ok(mentionsDate("on 25 November", "2026-11-25", "en"));
  assert.deepEqual(bannedHits("a -> b"), ["->"]);
  const placed = placedActions("## Ring 3: irreversible delete\nA04 delete web, a person presses\n| A01 | read | Claude alone |");
  assert.equal(placed.rings.A04, "delete");
  assert.equal(placed.rings.A01, "read");
  assert.deepEqual([...placed.person], ["A04"]);
  const k = keys.de;
  assert.deepEqual(proposedOrder(goodAnswer("de", "step4")), k["order.example"]);
  assert.deepEqual(brokenRules(k["order.example"], k["order.precedence"]), []);
  assert.deepEqual(proposedOrder("First S03, then S01."), ["S03", "S01"]);
});

test("verify: a take must carry the recipe's files with the shipped hashes, the kit's prompt and the current skill", () => {
  const context = {
    entryBytes: () => Buffer.from("changed"),
    entriesFor: (locale, recording) => kitFilesFor(locale, recording),
    promptFor: promptText,
    skillFor: () => "a".repeat(64),
  };
  const plain = stepTake("en", "step1");
  const problems = takeProblems(plain, "en-step1-1", context);
  assert.ok(problems.some((line) => /the recipe attaches birkenhof-close-kit\/workspace\/bill\.csv/.test(line)));
  assert.ok(problems.some((line) => /prompt step1 differs from prompts\/step1\.md/.test(line)));
  assert.deepEqual(takeProblems(plain, "nonsense", context), ["nonsense: file name is not <locale>-step<N>-<take>"]);
  const stale = stepTake("en", "step1");
  stale.kit_files = kitFilesFor("en", "step1").map((file) => ({ name: path.basename(file), path: file, bytes: 1, sha256: "0".repeat(64) }));
  assert.ok(takeProblems(stale, "en-step1-1", context).some((line) => /changed since the recording/.test(line)));
  const skilled = stepTake("en", "step1");
  skilled.skill = { name: "decommission-check", sha256: "b".repeat(64) };
  assert.ok(takeProblems(skilled, "en-step1-1", context).some((line) => /the skill changed since the recording/.test(line)));
  assert.ok(!takeProblems({ ...skilled, skill: { name: "decommission-check", sha256: "a".repeat(64) } }, "en-step1-1", context).some((line) => /skill/.test(line)));
  const wrongSkill = stepTake("en", "step1");
  wrongSkill.skill = { name: "stilllegung-pruefen", sha256: "a".repeat(64) };
  assert.ok(takeProblems(wrongSkill, "en-step1-1", context).some((line) => /is not this edition's skill/.test(line)));
  const claimed = { ...stepTake("en", "step1"), with_skill: true };
  assert.ok(takeProblems(claimed, "en-step1-1", context).some((line) => /stores no skill digest/.test(line)));
});

test("verify: the stored folders pass with no take, and a take set aside needs its reason and is counted", () => {
  assert.deepEqual(recordingProblems(), []);
  assert.deepEqual(verifyRecordings(), []);
  const dir = mkdtempSync(path.join(tmpdir(), "w09-takes-"));
  try {
    const runs = path.join(dir, "runs");
    const rejected = path.join(runs, "rejected");
    mkdirSync(rejected, { recursive: true });
    writeFileSync(path.join(runs, "en-step2-1.json"), JSON.stringify(stepTake("en", "step2")));
    writeFileSync(path.join(runs, "en-step2-1.notes.txt"), "produced file");
    const moved = setAside("en-step2-1", "ran clean, but take 2 was chosen", { runsDir: runs, rejectedDir: rejected });
    assert.deepEqual(moved.sort(), ["en-step2-1.json", "en-step2-1.notes.txt"]);
    assert.equal(readFileSync(path.join(rejected, "en-step2-1.reason.txt"), "utf8"), "ran clean, but take 2 was chosen\n");
    const planned = plannedFiles({ runsDir: runs, rejectedDir: rejected });
    assert.match(planned.measured, /\{"en-step2":1\}/);
    assert.match(planned.index, /= null;/);
    assert.throws(() => setAside("en-step2-9", "x", { runsDir: runs, rejectedDir: rejected }), /no accepted take/);
    assert.throws(() => setAside("en-step2-1", "two\nlines", { runsDir: runs, rejectedDir: rejected }), /one line/);
    writeFileSync(path.join(runs, "de-step4-1.json"), JSON.stringify(stepTake("de", "step4")));
    writeFileSync(path.join(runs, "en-step2-2.json"), JSON.stringify({ ...stepTake("en", "step2"), id: "en-step2-2", take: 2, with_skill: true }));
    assert.throws(() => plannedFiles({ runsDir: runs, rejectedDir: rejected }), /needs matchedFor/);
    const matchedFor = (recording, id) => {
      const graded = checkTake(recording, keys[id.slice(0, 2)]);
      return graded.failures.length === 0 && graded.mismatches.length === 0;
    };
    const withTake = plannedFiles({ runsDir: runs, rejectedDir: rejected, matchedFor });
    assert.match(withTake.measured, /"id":"de-step4-1","locale":"de","recording":"step4","matched":true/);
    assert.match(withTake.index, /import deStep41 from/);
    assert.match(withTake.index, /withSkill: \["en-step2-2"\],\n\s+withoutSkill: \[\],\n\s+rejected: 1,\n\s+rejectedReason: "ran clean, but take 2 was chosen"/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  assert.ok(RUNS_DIR.endsWith(`${SLUG}/claude-runs`) && REJECTED_DIR.endsWith("claude-runs/rejected"));
});

test("the generated files on disk equal what --write-index writes for no take", () => {
  const planned = plannedFiles();
  assert.equal(readFileSync(INDEX_PATH, "utf8"), planned.index);
  assert.equal(readFileSync(MEASURED_PATH, "utf8"), planned.measured);
  assert.equal(indexSource([], []), planned.index);
  assert.throws(() => measuredSource("no block", [], {}), /no generated block/);
});

test("privacy: the graders read stored takes and the zip only, never a raw folder, and no script carries a machine path", () => {
  const read = (name) => readFileSync(new URL(`../workshop09/${name}`, import.meta.url), "utf8");
  for (const name of ["grade-recordings.mjs", "verify-recordings.mjs"]) {
    assert.doesNotMatch(read(name), /raw-dir|\$RAW|rawDir|session_id/, `${name} must not touch the raw stream folder`);
  }
  for (const name of ["record-runs.mjs", "grade-recordings.mjs", "verify-recordings.mjs"]) {
    // The pattern is built from parts so this test file does not itself match the public-repo leak scan.
    assert.doesNotMatch(read(name), new RegExp(["/Users/", "/private/", "/var/folders", String.raw`\.e` + "nv" + String.raw`\b`].join("|")), `${name} carries a machine path or reads an env file`);
  }
  assert.match(read("kit-check.mjs"), /verifyRecordings\(\)/, "kit-check runs verify-recordings");
});
