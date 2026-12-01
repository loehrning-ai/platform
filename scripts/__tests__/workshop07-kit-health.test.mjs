/**
 * Round 4 of the Workshop 07 kit: data health in the digest, the alarm exit codes, the meeting notes, and the promise
 * that none of it changed what the deck embeds (the eight frozen prompts and the main digest's flagged row).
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

/** The bytes the deck embeds; a change here breaks the deck's prompt slides. */
const FROZEN = {
  en: {
    "prompts/setup.md": "f92ed9c85279b6528389bd4fb9722328859322a9813d6dccf33b44e545195d1c",
    "prompts/step1.md": "e5660877c81bff552687ef38f908ae6af2434fa240ada0f4b21e513c9efbf889",
    "prompts/step2.md": "6ce96d61c8a7213ced85a5ecca2223cb1546140a64e8299997fa2138395113b2",
    "prompts/step3.md": "4e4113e07d5658ff8561ea240d04ca01390797c7dce7f997243fb830099549df",
    "prompts/step4.md": "6cda3e28b1902c200dba8d86b78babdb0e2e7f9b60ee202ea64c6401ad2ccf0f",
    "prompts/step5.md": "bc97317a4641e716e7f350a9ff00bbca151762d7a41bc4ab851e92c92bb9765c",
    "prompts/withheld.md": "87ebf6a7b906bcdf57f845aa7675da9921e5378d1d0bbd072ec2b632eee2c963",
    "prompts/connector.md": "b52f9412fda94173e8180733623cf84c6a8046535cc61c0ed9ff68c4d2988a46",
    "prompts/withheld-data-dictionary.md": "377a0052ed6296de448fbfa14a98069380489bc689505da92489349728e93cf4",
  },
  de: {
    "prompts/setup.md": "47481075b1aae140f3fa4d87463f7eb5dd8e6ab8d8c7ce4ddc9f000234f55b3e",
    "prompts/step1.md": "5fbf67801dc823e42bed11c2b849bbeae739bd823564604713c3ebda354c8dcc",
    "prompts/step2.md": "ee97a03178e7fa010791c6f79d2fa7288e272adc7861ef24fec77c6a36d6bcf4",
    "prompts/step3.md": "32a16e114483ab553d474f026d85abaa6c19a6eecdc47465012d71ca1eaa0cf5",
    "prompts/step4.md": "a6fe338ab880d6359ca29e202cc406af7467ff9cb18c4bf9ca8afc9b6d5a30db",
    "prompts/step5.md": "0e49a06d1caa651b7e16ff0411f3465fb946377ba2ebf7112d60c46a458da74f",
    "prompts/withheld.md": "3d009ac712068858ba6b138d3c10d561c75ae1fca8029f069b3f587b72d98129",
    "prompts/connector.md": "00ab25d714dadc8b8e037a547aaa23d4d06da0960bedad25bb8f35850a775bd7",
    "prompts/withheld-data-dictionary.md": "a6a364f4dce15f3501b0136c7b905ffa54f159c291bcd9ce9a8a9adfa218d72d",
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
  assert.ok(keys.slice(firstNew).every((key) => /^(health|notes)\.|^digest\.sample\.\d{4}-\d{2}-\d{2}-/.test(key)));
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
