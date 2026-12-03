/**
 * Data health of the Workshop 07 kit: the answer key, the reference morning reports of the repository, the example
 * briefings the kit ships, the meeting notes, and the bytes the deck embeds.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { buildKit, FROZEN_PROMPT_FILES, loadExpected, sha256 } from "../workshop07/kit-lib.mjs";
import { BRIEFING_OUT, EXAMPLES } from "../workshop07/kit-gen/write-expected.mjs";

const expected = loadExpected();
const values = expected.values;
const builds = { en: buildKit("en", expected), de: buildKit("de", expected) };
const text = (edition, file) => new TextDecoder().decode(builds[edition].entries.get(file));

/** The bytes the deck shows word for word, plus the withheld dictionary; a change here means the deck must be built again. */
const FROZEN = {
  en: {
    "project-instructions.md": "0a02cc4916a629b41ec7440f28f531cbac89c01b0ec1476a3d18701adef3d091",
    "prompts/step1.md": "b8456c6c7fa55e927487206221684c32989d75ea74ec1cca822e586d8f3912ad",
    "prompts/step2.md": "dcacf7d08f2ff3ff05cb99220fca08a69c6ba477ccc5100f1db57a1c1bc8b583",
    "prompts/step3.md": "c145ad8eba048778acb16f60e354466dbf900c3ffe2f1011f044f841269a7c43",
    "prompts/step4.md": "0fa266de4311ae197e8b10e35b70859e548ffc29e5221c524dd800c7c7feeb1d",
    "prompts/step5.md": "3f17f3ce7411afbe2553fd865be5af9f0f2946cf627487f3cc705cf24a31f406",
    "prompts/check-austria.md": "534f1d571ba42ab5509ba7605d89f14bbe2e8580cffaf4002b32d285d56d82a4",
    "prompts/meetings.md": "081daa656aac70bf7773c14a7d44e95612657cb74e5f5fb006e7b372a2211f76",
    "prompts/withheld.md": "9a0accc31c4f6d02cce04fea24630f86225337cff2220971238699dc8204d6f3",
    "prompts/morning.md": "a3fcc34dc3dab4e2b3df450d65245c0eb2298d6563b264c2f688dec4808c4f6a",
    "prompts/morning-11-04.md": "b5b83d4d1df840e34802debd1e4f15db0b411757de07c3fff23776c9927af1e3",
    "prompts/morning-11-11.md": "8f61fc799f4bcd99f4aa4399a54e4ccf8375e8bd2903f919e3b18da7d44f616a",
    "prompts/dig-in.md": "b10976a005236c4e7e57e65c95741bff170f473f32433031c3a5050203a97ae8",
    "prompts/confirm-cause.md": "6ffd9692c42197a17e8e01fccb3046855673efd1c1f2cb1d302a956c1c9341b1",
    "prompts/my-setup.md": "3c94cd02f35eab2e700a860b4a25e7771392be9a2a2166d0bc8cd7814d14669f",
    "prompts/look.md": "a6a01ca8c1171395741b506e1aa0e07ac2172f76534f271f36c16110f7154186",
    "prompts/ask.md": "7ca9d825461535b5e67a108a9674cb6c45abf9465cfe6bebe6e0a0ccc3c2ae41",
    "prompts/withheld-data-dictionary.md": "7b94b0420b3f2dec285819df0938a7f408f011972140d6c05bb8c9cb7edd9faa",
  },
  de: {
    "project-instructions.md": "c219824a1569c1573a202d72386b96cccbe4d151ff41a8e41d26837586bdc25c",
    "prompts/step1.md": "b1761d1a71f20ece86d71e1bf6873d07d8771040b1d29b66e06cc477c52eef15",
    "prompts/step2.md": "97c22b2f3e74be2984ab6f3cbb9ecf489d5df7bda86c7c3dc37c9fd8addbe399",
    "prompts/step3.md": "dfb41d0d311bea3845033e4fef31a49d4f0c757b2b8995e76663911c6d2cf01b",
    "prompts/step4.md": "047ad93d74885cf5dd9f50dbb47f3ba4f1a96fcad5f04e7179aa8830502cce1b",
    "prompts/step5.md": "9fc024dff981d892f907de1d6d451cd67522c3cbc7d3464b30d3586c2cf18a59",
    "prompts/check-austria.md": "5e18291ad8322f7b80deeb7c38109f72450b22330e888090ee1e30297cbf88ed",
    "prompts/meetings.md": "486ea8da6dedbcdeea68e65a310ce0e7ce5406145280ea232ad1ce41be20b8f9",
    "prompts/withheld.md": "51c54bff92c19374d7059568da7c766fcff54d7d0e781583151018ffd4a8e770",
    "prompts/morning.md": "89e13cd677f3056d0720d6f4b194e336f5236d303254d99f3b80357967c3f700",
    "prompts/morning-11-04.md": "3efe2a54e09f3df5908be422d80c28384a2af1cccd6f1d251d1bdeedf9a8cdda",
    "prompts/morning-11-11.md": "bd389f2f782f8bb60f3cb3cb14dfb816ea2db420aa1fe91c1d6d020851ced9e4",
    "prompts/dig-in.md": "56e0593bdcaab75b6083a452a8664a1050c89d6c8f396226c61dfffed4974c3c",
    "prompts/confirm-cause.md": "27b667e96f5ff5e63322510f3fcfb308b0a64b76e0bda0292831b0a242979dfc",
    "prompts/my-setup.md": "a49115d8d48616f1a490b37e99289c86a40cd2f90560f8b8ad85ff653173bece",
    "prompts/look.md": "8166eba4527db3119492fd4c63cd1acd0ecb0e455b2e8bb8195ef29b241cee1f",
    "prompts/ask.md": "e79791398a13cdda5721f15830caeb55a076f457bb9d0b80e34d0c1ca892a4b6",
    "prompts/withheld-data-dictionary.md": "f2c7f8d7dc2d74ea31949fb2e15da56c0a402c990d0098918e09e9db91d6c55c",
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
  assert.deepEqual([values["health.main.fresh"], values["health.main.missing"], values["health.main.late"]], [values["health.sources"], 0, 0]);
  assert.deepEqual(values["health.missing.tables"], ["courier_services", "shipments"]);
  assert.equal(values["health.missing.fresh"], values["health.sources"] - 2);
  assert.equal(values["health.stale.late"], 1);
  assert.ok(values["health.stale.last_day"] < values["health.stale.stop"]);
  for (const name of ["missing", "stale"]) assert.deepEqual(values[`health.${name}.uncertain`], values[`digest.flagged.${values["health.main.asof"]}`]);
  assert.ok(!Object.keys(values).some((key) => /\.exit(\.|$)|^connector\.rows|\.sha256_/.test(key)), "no key of the removed script or connector");
  assert.equal(values["notes.meetings"], values["notes.files"].length);
  assert.ok(values["notes.decision_date"] < values["courier.de_heavy_valid_from"]);
  assert.ok(values["notes.wrong_consensus_date"] > values["problem.first_low_day"]);
  assert.equal(values["notes.tech_date"], values["suspects.deploy_date"]);
});

test("the new keys come after every earlier key, so no line the kit or the deck cites moves", () => {
  const keys = Object.keys(values);
  const firstNew = keys.indexOf("health.sources");
  assert.ok(firstNew > keys.indexOf("digest.flagged.2026-11-11"));
  assert.ok(keys.slice(firstNew).every((key) => /^(health|notes|alert)\.|^prediction\.nl_heavy_change_pct_de_days$|^money\.(at|de_at)_saved_eur_per_day$/.test(key)));
  // Fix round 2 appended its keys after the round 4 block.
  assert.ok(keys.indexOf("alert.asof") > keys.indexOf("health.stale.uncertain"));
  // The kit UX round appended the measured saving over the plan's scope (Germany and Austria) last.
  assert.deepEqual(keys.slice(-2), ["money.at_saved_eur_per_day", "money.de_at_saved_eur_per_day"]);
  assert.ok(Math.abs(values["money.de_at_saved_eur_per_day"] - values["money.de_saved_eur_per_day"] - values["money.at_saved_eur_per_day"]) <= 1);
  assert.ok(values["money.de_at_saved_eur_per_day"] < values["notes.planned_saving_eur_per_day"]);
});

test("the data status comes first in every reference morning report, and an uncertain alert is not drawn as the cause", () => {
  const reference = (edition, name) => readFileSync(path.join(BRIEFING_OUT, edition, name), "utf8");
  for (const edition of ["en", "de"]) {
    for (const id of [...values["digest.sample_dates"], ...values["health.samples"]]) {
      const plain = reference(edition, `digest-${id}.eml.txt`).split('Content-Type: text/plain; charset="utf-8"')[1];
      const health = edition === "de" ? "== Datenstand ==" : "== Data status ==";
      assert.ok(plain.indexOf(health) > 0 && plain.indexOf(health) < plain.indexOf("== Schema =="), `${edition} ${id}`);
    }
    assert.ok(reference(edition, `digest-${values["digest.de_first_flag_asof"]}.html`).includes('<tr bgcolor="#f3dcd3">'), "the certain flag keeps its tint row");
    for (const id of values["health.samples"]) assert.ok(!reference(edition, `digest-${id}.html`).includes('<tr bgcolor="#f3dcd3">'), id);
  }
});

test("the example briefings say they are examples, lead with the data status, stay short and name a missing table", () => {
  for (const edition of ["en", "de"]) {
    for (const { id, health } of EXAMPLES) {
      const lines = text(edition, `examples/briefing-${id}.md`).trimEnd().split("\n");
      assert.match(lines[0], edition === "de" ? /^Beispiel: .*Claude formuliert anders\.$/ : /^Example: .*Claude's wording differs\.$/);
      assert.match(lines[2], edition === "de" ? /^# Morgenbriefing, Stand / : /^# Morning briefing as of /);
      assert.match(lines[4], edition === "de" ? /^Datenstand: / : /^Data status: /);
      assert.ok(lines.slice(4).length <= values["rules.briefing_max_lines"], `${edition} ${id}`);
      if (health) assert.match(lines.join("\n"), /courier_services/);
    }
    assert.equal(text(edition, `examples/briefing-${values["health.calm.asof"]}.md`).trimEnd().split("\n").length, 6, "a quiet morning is the data status and one line");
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
    assert.match(text(edition, "project-instructions.md"), /notes\//);
    assert.match(text(edition, "START-HERE.md"), /`notes\/`/);
    assert.match(text(edition, "data/data-dictionary.md"), /`notes\/`/);
  }
});
