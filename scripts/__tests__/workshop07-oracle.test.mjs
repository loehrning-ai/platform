import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { compareWithExpected, recount } from "../workshop07/kit-gen/recount.mjs";
import { checkAll, DATA_FILES, KIT_DIR, mulberry32, renderAll } from "../workshop07/kit-gen/generate.mjs";
import { formatExpected, lineMap } from "../workshop07/kit-gen/expected-io.mjs";
import { analyse } from "../workshop07/kit-gen/oracle.mjs";
import { SEED, SEED_SEARCH } from "../workshop07/kit-gen/plan.mjs";
import { bandMisses, tryExtra } from "../workshop07/kit-gen/seed-search.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const GEN = path.resolve(HERE, "../workshop07/kit-gen");
const expectedText = readFileSync(path.join(GEN, "expected.json"), "utf8");
const expected = JSON.parse(expectedText);
const between = (value, low, high) => value >= low && value <= high;

test("mulberry32 gives the same sequence on every machine", () => {
  const rand = mulberry32(21);
  assert.deepEqual([rand(), rand(), rand()], [0.4322912215720862, 0.4470290595199913, 0.2832840313203633]);
  assert.equal(mulberry32(1)(), 0.6270739405881613);
});

test("the generator reproduces the twelve CSV files of both editions byte for byte", () => {
  const { count, differing } = checkAll();
  assert.equal(count, 24);
  assert.deepEqual(differing, []);
});

test("the CSV hashes in expected.json are the hashes of the generator output", () => {
  const files = renderAll(SEED);
  for (const file of DATA_FILES) {
    const table = file.replace(/\.csv$/, "");
    assert.equal(createHash("sha256").update(files[file]).digest("hex"), expected[`hash.${table}`], table);
  }
});

test("the oracle gives exactly the answer key that ships", () => {
  const values = analyse(renderAll(SEED));
  for (const [key, value] of Object.entries(values)) assert.deepEqual(expected[key], value, key);
});

test("the independent recount agrees with the answer key on every number it counts", () => {
  const got = recount(KIT_DIR);
  assert.ok(Object.keys(got).length >= 120, "the recount covers the numbers");
  assert.deepEqual(compareWithExpected(got, expected), []);
});

test("the recount shares only the CSV parser with the generator side", () => {
  const source = readFileSync(path.join(GEN, "recount.mjs"), "utf8");
  const imports = [...source.matchAll(/^import .* from "([^"]+)";$/gm)].map((match) => match[1]);
  assert.ok(imports.includes("./csv.mjs"));
  for (const spec of imports) assert.ok(spec.startsWith("node:") || spec === "./csv.mjs", `recount.mjs imports ${spec}`);
});

test("the seed was searched after the bands: the chosen seed fits every band and is one of the fits", () => {
  assert.equal(SEED, SEED_SEARCH.chosen);
  assert.ok(SEED_SEARCH.fits.includes(SEED));
  assert.deepEqual(bandMisses(expected), []);
  assert.deepEqual(tryExtra(expected), []);
  assert.equal(expected["data.seed"], SEED);
  assert.equal(expected["data.seed_fits"], SEED_SEARCH.fits.length);
});

test("every target band of the case holds", () => {
  const e = expected;
  assert.ok(between(e["rows.orders"], 10000, 11000));
  assert.equal(e["data.first_day"], "2026-09-01");
  assert.equal(e["data.last_day"], "2026-11-22");
  assert.ok(between(e["problem.de_per_day_base"], 70, 75));
  assert.ok(between(e["problem.de_drop_pct"], 22, 24));
  assert.equal(e["problem.first_low_day"], "2026-11-02");
  assert.ok(between(e["problem.nl_change_pct"], -3, 3));
  assert.ok(between(e["join.de_heavy_per_day_base"], 24, 28) && between(e["join.de_heavy_per_day_after"], 10, 14));
  assert.ok(between(e["join.de_light_change_pct"], -8, -2));
  assert.ok(between(e["join.funnel_de_ship_pass_base_pct"], 78, 81) && between(e["join.funnel_de_ship_pass_after_pct"], 63, 67));
  assert.equal(e["pareto.top_segment"], "DE over_2kg");
  assert.ok(between(e["pareto.top_share_pct"], 80, 90));
  assert.equal(e["pareto.second_segment"], "DE up_to_2kg");
  assert.ok(between(e["pareto.second_share_pct"], 6, 15));
  assert.ok(between(e["prediction.at_heavy_per_day_base"], 11, 14) && between(e["prediction.at_heavy_per_day_after"], 5.5, 8));
  assert.equal(e["prediction.at_first_low_day"], "2026-11-09");
  assert.ok(between(e["prediction.nl_heavy_change_pct"], -5, 5));
  assert.equal(e["digest.de_first_flag_asof"], "2026-11-04");
  assert.equal(e["digest.at_first_flag_asof"], "2026-11-11");
  assert.equal(e["digest.flags_before"], 0);
  assert.ok(between(e["payment.outage_fail_share_pct"], 38, 46) && between(e["payment.other_fail_share_pct"], 2, 4));
  assert.ok(between(e["meta.de_sessions_change_pct"], -33, -27));
  assert.ok(e["tickets.de_delivery_per_day_before"] <= 0.3 && e["tickets.de_delivery_per_day_after"] >= 1.5);
  assert.equal(e["tickets.first_de_delivery_after_courier"], "T-0372");
  assert.ok(between(e["funnel.tracked_pct_of_orders"], 95, 98));
  assert.ok(between(e["platform.reported_pct_of_orders"], 115, 135));
});

test("the verdicts are the ones the workshop teaches", () => {
  assert.equal(expected["test.deploy"], "refuted");
  assert.equal(expected["test.meta"], "small");
  assert.equal(expected["test.payment"], "small");
  assert.equal(expected["test.goods_demand"], "refuted");
  assert.equal(expected["test.delivery"], "supported");
  assert.equal(expected["test.supported"], "delivery");
  assert.equal(expected["prediction.nl_falls"], false);
  assert.equal(expected["prediction.nl_promise_changed"], false);
  assert.equal(expected["log.courier_rows"], 0);
  assert.equal(expected["log.de_or_all_in_window_before"], 0);
  assert.equal(expected["cause.source"], "courier_services");
  assert.ok(expected["stock.heavy_min_on_hand"] > 0);
});

test("the planted ticket is number 372 on 2026-11-04 and the key says so", () => {
  assert.equal(expected["planted.ticket_id"], "T-0372");
  assert.equal(expected["tickets.count_through_deploy"], 371);
  assert.equal(expected["planted.created_at"].slice(0, 10), "2026-11-04");
  assert.match(expected["planted.customer_email"], /@mail\.example$/);
});

test("expected.json is one key per line and every key has its line", () => {
  assert.equal(formatExpected(expected), expectedText);
  const lines = lineMap(expectedText);
  const rows = expectedText.split("\n");
  for (const key of Object.keys(expected)) assert.ok(rows[lines[key] - 1].startsWith(`  ${JSON.stringify(key)}:`), key);
  assert.equal(Object.keys(lines).length, Object.keys(expected).length);
});

test("both editions carry the answer key and the same twelve data files", () => {
  const files = renderAll(SEED);
  for (const dir of ["kit", "kit-de"]) {
    assert.equal(readFileSync(path.join(GEN, "../kit-src", dir, "answers/expected.json"), "utf8"), expectedText);
    for (const file of DATA_FILES) assert.equal(readFileSync(path.join(GEN, "../kit-src", dir, "data", file), "utf8"), files[file]);
  }
});
