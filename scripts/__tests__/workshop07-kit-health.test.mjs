/**
 * Round 4 of the Workshop 07 kit: data health in the digest, the alarm exit codes, the meeting notes, and the promise
 * that none of it changed what the deck embeds (the frozen prompts and instructions, and the main digest's flagged row).
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { buildKit, FROZEN_PROMPT_FILES, loadExpected, sha256 } from "../workshop07/kit-lib.mjs";

const expected = loadExpected();
const values = expected.values;
const builds = { en: buildKit("en", expected), de: buildKit("de", expected) };
const text = (edition, file) => new TextDecoder().decode(builds[edition].entries.get(file));

/** The bytes the deck shows word for word (its LIVE_PROMPTS) plus connector and the withheld dictionary; a change here breaks the deck's prompt check. */
const FROZEN = {
  en: {
    "project-instructions.md": "977f315806ef96c2e7898878d2a5804572d7196f009404ecf4dce71ee7dea15c",
    "prompts/step1.md": "8d0f556275675f667c6cb1f54616d05d321a0010714c4e159340708a403e75a3",
    "prompts/step2.md": "2e6a726b5dec991a12413ee33dba9d28f571a82a0a4cbfdc489f7529da9cd3e3",
    "prompts/step3.md": "20de306f517c7a9cb2f6a1d088692ae273a13bae5ec542a860b9322bef146722",
    "prompts/step4.md": "45f096e26fc7819cb516cacd0d0e406fed161e9e67a4533067f85c9d0d7b734a",
    "prompts/step5.md": "7e64cd279ae0bbbcc5a7a5049c8c93ffef24359b9ef289b665ef4cc3c43cddef",
    "prompts/meetings.md": "e70944a33fd61f40c3d942d687ef312204c92de8d1ac391214f075f9886dce0c",
    "prompts/withheld.md": "46b3c757853f48cade83f301c71fb0069b1beec3494549b1115bd9db97c92b60",
    "prompts/connector.md": "b52f9412fda94173e8180733623cf84c6a8046535cc61c0ed9ff68c4d2988a46",
    "prompts/on-alert.md": "51ba0871119b84ff8707e887e219b001909e82a3d93d9747f986ea83633c27be",
    "prompts/own-morning-check.md": "5f32057509278c99df97e4848793b4cae3f3e2620bcecbecb13e0c7d967e1728",
    "prompts/ask.md": "a4b9c4ae2ec5d810f4de6812a95a957862ff84c5b5dd7919bd2290cd36b5a7a1",
    "prompts/withheld-data-dictionary.md": "4bcdc01eeb090c304cef205f43b485bd23e6b15a8c9e53656eb070337119ef4e",
  },
  de: {
    "project-instructions.md": "4944a32e6d171f074c6683c3e17361ed22211d8e432ca332d24a31936894a02a",
    "prompts/step1.md": "b3382c0bdbc674e96ee47e8a07561da24293a728fbfa0cf5b4d11f5dff544184",
    "prompts/step2.md": "c3d8eac61fa29f04de2a9a81c4c12950a9277279cbaa1b31e0acd280b35ef600",
    "prompts/step3.md": "6dd6345f902fe317555159128491f4f29815f4cb63d6d50dc838cf554fdaac56",
    "prompts/step4.md": "bf9ad1e809d406e09f0aa6520c30ee7a226b24caec98098f31d4181ffe12cc26",
    "prompts/step5.md": "1d64a94679d7c8659bfda67e001afcaf7d94ac6823d67c23644e93dcdcd20f83",
    "prompts/meetings.md": "74d49e7df6d51d378a353f6dd80519b91d4f9f99928f153d60c1b4d292ff71bd",
    "prompts/withheld.md": "171abeac28ede7e8933f4c6a3022cedb7a06c3f018775b444a158edce4e358f6",
    "prompts/connector.md": "00ab25d714dadc8b8e037a547aaa23d4d06da0960bedad25bb8f35850a775bd7",
    "prompts/on-alert.md": "af1e37aebdc546280183934940de7e6337a809866b4dd1b1d9437f1bbac41604",
    "prompts/own-morning-check.md": "a9acbbe72ccbca33ddab75abbd89325852dff1b0b0a182de7081cce4c0c2720a",
    "prompts/ask.md": "02a3c738c791c49c4d277f3c5b32fa9af68e6074675ed9692460809d1d7beb18",
    "prompts/withheld-data-dictionary.md": "37d3d1b0eadb373e857b8c27a69b58680fc5960d587d0f65739e5435d3066a14",
  },
};

test("the prompts the deck embeds keep their bytes", () => {
  for (const edition of ["en", "de"]) {
    assert.deepEqual(Object.keys(FROZEN[edition]).slice(0, FROZEN_PROMPT_FILES.length), FROZEN_PROMPT_FILES);
    for (const [file, hash] of Object.entries(FROZEN[edition])) assert.equal(sha256(builds[edition].entries.get(file)), hash, `${edition} ${file}`);
  }
});

test("the answer key states the data health and the notes the deck and the demo bind", () => {
  assert.equal(values["health.sources"], values["kit.table_count"]);
  assert.equal(values["health.main.asof"], values["digest.de_first_flag_asof"]);
  assert.deepEqual([values["health.main.fresh"], values["health.main.missing"], values["health.main.late"], values["health.main.exit"]], [values["health.sources"], 0, 0, values["health.exit.flagged"]]);
  assert.equal(values["health.calm.exit"], values["health.exit.calm"]);
  assert.deepEqual(values["health.missing.tables"], ["courier_services", "shipments"]);
  assert.equal(values["health.missing.fresh"], values["health.sources"] - 2);
  assert.equal(values["health.stale.late"], 1);
  assert.ok(values["health.stale.last_day"] < values["health.stale.stop"]);
  for (const name of ["missing", "stale"]) {
    assert.deepEqual(values[`health.${name}.uncertain`], values[`digest.flagged.${values["health.main.asof"]}`]);
    assert.equal(values[`health.${name}.exit`], values["health.exit.data"]);
  }
  assert.deepEqual([values["health.exit.calm"], values["health.exit.failed"], values["health.exit.flagged"], values["health.exit.data"]], [0, 1, 2, 3]);
  assert.equal(values["notes.meetings"], values["notes.files"].length);
  assert.ok(values["notes.decision_date"] < values["courier.de_heavy_valid_from"]);
  assert.ok(values["notes.wrong_consensus_date"] > values["problem.first_low_day"]);
  assert.equal(values["notes.tech_date"], values["suspects.deploy_date"]);
});

test("the new keys come after every earlier key, so no line the kit or the deck cites moves", () => {
  const keys = Object.keys(values);
  const firstNew = keys.indexOf("health.sources");
  assert.ok(firstNew > keys.indexOf("digest.sample.2026-11-11.sha256_de"));
  assert.ok(keys.slice(firstNew).every((key) => /^(health|notes|alert)\.|^digest\.sample\.\d{4}-\d{2}-\d{2}-|^prediction\.nl_heavy_change_pct_de_days$|^money\.(at|de_at)_saved_eur_per_day$/.test(key)));
  // Fix round 2 appended its keys after the round 4 block.
  assert.ok(keys.indexOf("alert.asof") > keys.indexOf("digest.sample.2026-11-04-stale.sha256_de"));
  // The kit UX round appended the measured saving over the plan's scope (Germany and Austria) last.
  assert.deepEqual(keys.slice(-2), ["money.at_saved_eur_per_day", "money.de_at_saved_eur_per_day"]);
  assert.ok(Math.abs(values["money.de_at_saved_eur_per_day"] - values["money.de_saved_eur_per_day"] - values["money.at_saved_eur_per_day"]) <= 1);
  assert.ok(values["money.de_at_saved_eur_per_day"] < values["notes.planned_saving_eur_per_day"]);
});

test("the data status comes first in both parts of every morning report, and the alert row the deck parses keeps its shape", () => {
  for (const edition of ["en", "de"]) {
    for (const id of [...values["digest.sample_dates"], ...values["health.samples"]]) {
      const eml = text(edition, `samples/digest-${id}.eml.txt`);
      const plain = eml.split('Content-Type: text/plain; charset="utf-8"')[1];
      const health = edition === "de" ? "== Datenstand ==" : "== Data status ==";
      assert.ok(plain.indexOf(health) > 0 && plain.indexOf(health) < plain.indexOf("== Schema =="), `${edition} ${id}: text`);
      const html = text(edition, `samples/digest-${id}.html`);
      assert.ok(html.indexOf(edition === "de" ? ">Datenstand<" : ">Data status<") < html.indexOf(edition === "de" ? ">Bewegung<" : ">Movement<"), `${edition} ${id}: html`);
    }
    const main = text(edition, `samples/digest-${values["digest.de_first_flag_asof"]}.html`);
    assert.ok(main.indexOf('<tr bgcolor="#f3dcd3">') > 0, "the certain flag keeps its tint row");
    for (const id of values["health.samples"]) {
      const html = text(edition, `samples/digest-${id}.html`);
      assert.ok(!html.includes('<tr bgcolor="#f3dcd3">'), `${id}: an uncertain flag is not drawn as the cause`);
      assert.match(text(edition, `samples/digest-${id}.eml.txt`), edition === "de" ? /^Subject: .*Datenstand: .*unsicher$/m : /^Subject: .*data status: .*uncertain$/m);
    }
  }
});

test("--alert-exit and build_db's --skip and --stop behave as SCHEDULING.md says", () => {
  const work = mkdtempSync(path.join(os.tmpdir(), "w07-health-"));
  try {
    for (const [file, bytes] of builds.en.entries) {
      const target = path.join(work, file);
      mkdirSync(path.dirname(target), { recursive: true });
      writeFileSync(target, bytes);
    }
    const py = (...args) => spawnSync("python3", ["-I", ...args], { cwd: work, encoding: "utf8" });
    assert.equal(py("tools/build_db.py").status, 0);
    assert.equal(py("tools/build_db.py", "--db", "gap.db", "--skip", values["health.missing.tables"].join(",")).status, 0);
    const digest = (...args) => py("tools/daily_digest.py", "--outbox", "o", ...args).status;
    assert.equal(digest("--as-of", values["health.calm.asof"]), 0, "without --alert-exit");
    assert.equal(digest("--as-of", values["health.main.asof"]), 0, "without --alert-exit a flag still exits 0");
    assert.equal(digest("--as-of", values["health.calm.asof"], "--alert-exit"), values["health.exit.calm"]);
    assert.equal(digest("--as-of", values["health.main.asof"], "--alert-exit"), values["health.exit.flagged"]);
    assert.equal(digest("--db", "gap.db", "--as-of", values["health.main.asof"], "--alert-exit"), values["health.exit.data"]);
    assert.equal(digest("--db", "nowhere.db", "--alert-exit"), values["health.exit.failed"]);
    assert.equal(digest("--as-of", "4.11.", "--alert-exit"), values["health.exit.failed"]);
    assert.equal(digest("--colour", "--alert-exit"), values["health.exit.failed"]);
    assert.equal(py("tools/build_db.py", "--db", "x.db", "--skip", "couriers").status, 2);
    assert.equal(py("tools/build_db.py", "--db", "x.db", "--stop", "change_log:2026-11-02").status, 2);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});

test("the transcripts quote the decision with role and time, use roles only, and agree with the data", () => {
  for (const edition of ["en", "de"]) {
    const decision = text(edition, values["notes.decision_file"]);
    const quote = values[edition === "de" ? "notes.decision_quote" : "notes.decision_quote_en"];
    assert.ok(decision.split("\n").includes(`[${values["notes.decision_line_id"]}] ${values["notes.decision_role"]}: ${quote}`), edition);
    for (const file of values["notes.files"]) {
      const body = text(edition, file);
      assert.ok(body.includes(file.slice(6, 16).split("-").map(Number).reverse().join(".")) || edition === "en", `${edition} ${file}: the date in the header`);
      assert.ok(!/@|\+\d{6,}/.test(body), `${edition} ${file}: no contact data`);
    }
    assert.match(text(edition, "prompts/on-alert.md"), /notes\//);
    assert.match(text(edition, "prompts/meetings.md"), /notes\//);
    assert.match(text(edition, "START-HERE.md"), /`notes\/`/);
    assert.match(text(edition, "data/data-dictionary.md"), /`notes\/`/);
  }
});
