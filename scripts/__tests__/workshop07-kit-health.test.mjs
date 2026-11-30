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
    "prompts/step1.md": "ee7c213408b496c418ff5a3fb64e88d0f8ebef8c1ab02ca6c01b5556a722a12e",
    "prompts/step2.md": "da54afd327a51811f5d5759cb849ac878a58eed74e13c869d7c6ed30bbb30755",
    "prompts/step3.md": "866a851f257b9cc3d403a540455911157aecc8cda19564c0f5b6ac036a79cd76",
    "prompts/step4.md": "2f27bfe6a5c0dbcc7a67cd1d3aa8ef6552b228f1a8fad8cc0eb79db1ac82751f",
    "prompts/step5.md": "4d4084c8b43b4ef20788b1c73ae82f8f72024741fa56e71c5754c00e64c4f2cf",
    "prompts/withheld.md": "d2d3c3eedd54e48e73ea80e02a106d7bbc7f674de948d72246a4753bdac70f60",
    "prompts/connector.md": "70b714563c1b00be3a4797c2b298574fec355e8d2fd12c9011a58da675f133c7",
    "prompts/withheld-data-dictionary.md": "377a0052ed6296de448fbfa14a98069380489bc689505da92489349728e93cf4",
  },
  de: {
    "prompts/setup.md": "47481075b1aae140f3fa4d87463f7eb5dd8e6ab8d8c7ce4ddc9f000234f55b3e",
    "prompts/step1.md": "127b2931b3278e5201b15455f5ef9a01d6642df6936dfa8e1eac7efb44ef2dcd",
    "prompts/step2.md": "7b907a7c2ffcdd0188ed441067f07b0bca672e75f8aa14f517248547bea52460",
    "prompts/step3.md": "610c5303ffc8b32a723936f1dc29fb3a6c461abfc566a8cffb689f221e6c0fb0",
    "prompts/step4.md": "43ef9ea3dfb55063bcf075b041c478b5bae671d09bf8b9d32d0f6f514949d453",
    "prompts/step5.md": "745b62f5062354427e7c1ba46887733c6eb143660f1ce6e40fee0a9b4b8ba662",
    "prompts/withheld.md": "bec57b5372ecd5cfaed419471a3612137c8f1dc83f1bd443f6c3dcb46002cd18",
    "prompts/connector.md": "133e97a445e6e0492633f49f41c96ff4be89189f55ef043b1e749f124aae332c",
    "prompts/withheld-data-dictionary.md": "1ea4b97086e82c0f58e294f65fb0da32ec9375704a88f48e8d92af8bd890f848",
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

test("the new keys come after every earlier key, so no line cited on paper moves", () => {
  const keys = Object.keys(values);
  const firstNew = keys.indexOf("health.sources");
  assert.ok(firstNew > keys.indexOf("digest.sample.2026-11-11.sha256_de"));
  assert.ok(keys.slice(firstNew).every((key) => /^(health|notes)\.|^digest\.sample\.\d{4}-\d{2}-\d{2}-/.test(key)));
});

test("data health comes first in both parts of every digest, and the flagged row the deck parses is unchanged", () => {
  for (const edition of ["en", "de"]) {
    for (const id of [...values["digest.sample_dates"], ...values["health.samples"]]) {
      const eml = text(edition, `samples/digest-${id}.eml.txt`);
      const plain = eml.split('Content-Type: text/plain; charset="utf-8"')[1];
      const health = edition === "de" ? "== Datenlage ==" : "== Data health ==";
      assert.ok(plain.indexOf(health) > 0 && plain.indexOf(health) < plain.indexOf("== Schema =="), `${edition} ${id}: text`);
      const html = text(edition, `samples/digest-${id}.html`);
      assert.ok(html.indexOf(edition === "de" ? ">Datenlage<" : ">Data health<") < html.indexOf(edition === "de" ? ">Bewegung<" : ">Movement<"), `${edition} ${id}: html`);
    }
    const main = text(edition, `samples/digest-${values["digest.de_first_flag_asof"]}.html`);
    assert.ok(main.indexOf('<tr bgcolor="#f3dcd3">') > 0, "the certain flag keeps its tint row");
    for (const id of values["health.samples"]) {
      const html = text(edition, `samples/digest-${id}.html`);
      assert.ok(!html.includes('<tr bgcolor="#f3dcd3">'), `${id}: an uncertain flag is not drawn as the cause`);
      assert.match(text(edition, `samples/digest-${id}.eml.txt`), edition === "de" ? /^Subject: .*Datenlage: .*unsicher$/m : /^Subject: .*data health: .*uncertain$/m);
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
