/**
 * Fix round 2 of the Workshop 07 kit: tools/check_kit.py on a kit with files gone, and the answer key's numbers for
 * the alert morning (only rows before it) and for the Netherlands over Germany's days.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fill } from "../workshop07/kit-gen/placeholders.mjs";
import { buildKit, KITS, loadExpected } from "../workshop07/kit-lib.mjs";

const expected = loadExpected();
const values = expected.values;

/** Writes one built edition into a fresh folder named as the zip's top folder; returns that folder. */
function unpack(edition) {
  const root = mkdtempSync(path.join(os.tmpdir(), `w07-robust-${edition}-`));
  const kit = path.join(root, KITS[edition].name);
  for (const [file, bytes] of buildKit(edition, expected).entries) {
    mkdirSync(path.dirname(path.join(kit, file)), { recursive: true });
    writeFileSync(path.join(kit, file), bytes);
  }
  return { root, kit };
}

test("check_kit.py names a missing digest.json and a missing mock API in plain lines and still prints its summary", { timeout: 240_000 }, () => {
  for (const edition of ["en", "de"]) {
    const { root, kit } = unpack(edition);
    try {
      rmSync(path.join(kit, "tools/digest.json"));
      rmSync(path.join(kit, "tools/mock_api"), { recursive: true });
      const run = spawnSync("python3", ["-I", "tools/check_kit.py"], { cwd: kit, encoding: "utf8", timeout: 200_000 });
      const out = `${run.stdout}\n${run.stderr}`;
      assert.equal(run.status, 1, out);
      assert.doesNotMatch(out, /Traceback/, out);
      assert.match(out, /FAIL {2}tools\/digest\.json is there {2}the file is missing; unzip the kit again/);
      assert.match(out, /FAIL {2}tools\/mock_api\/mock_ads_server\.py loads {2}the file is missing or damaged/);
      assert.match(out, edition === "de" ? /\d+ Prüfungen bestanden, \d+ fehlgeschlagen/ : /\d+ checks passed, \d+ failed/);
      assert.doesNotMatch(out, /sent to owner@/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }
});

test("the alert morning keeps to the rows before it: 2 flag days, usual against seen, share of the shortfall", () => {
  assert.equal(values["alert.asof"], values["digest.de_first_flag_asof"]);
  assert.deepEqual(values["alert.days"], ["2026-11-02", "2026-11-03"]);
  assert.equal(values["alert.de_heavy_short"], Math.round((values["alert.de_heavy_usual"] - values["alert.de_heavy_seen"]) * 10) / 10);
  assert.ok(values["alert.share_pct"] > values["pareto.top_share_pct"] + 2, "the 2-day share must differ from the 21-day Pareto");
  for (const edition of ["en", "de"]) {
    const answers = new TextDecoder().decode(buildKit(edition, expected).entries.get("answers/ANSWERS.md"));
    const known = answers.slice(answers.indexOf(edition === "de" ? "## Bekannte Ursachen" : "## Known causes"));
    const share = fill(edition === "de" ? "{{alert.share_pct|num}} %" : "{{alert.share_pct}} %", { values, lines: expected.lines, edition });
    assert.ok(known.includes(share), `${edition}: the known-causes table shows ${share}`);
    assert.doesNotMatch(known.split("\n").filter((line) => line.startsWith("|")).join("\n"), new RegExp(String(values["pareto.top_share_pct"]).replace(".", "[.,]")), `${edition}: the 21-day Pareto share is no value of the known-causes table`);
  }
});

test("the Netherlands over the same days as Germany: the key row of step 5 uses Germany's window", () => {
  assert.equal(values["prediction.nl_heavy_change_pct_de_days"], -5);
  for (const edition of ["en", "de"]) {
    const answers = new TextDecoder().decode(buildKit(edition, expected).entries.get("answers/ANSWERS.md"));
    const row = answers.split("\n").find((line) => /same days as Germany|dieselben Tage wie Deutschland/.test(line));
    assert.ok(row.includes("| -5 |"), `${edition}: ${row}`);
  }
});

test("the German answer key prints German words and German numbers", () => {
  const answers = new TextDecoder().decode(buildKit("de", expected).entries.get("answers/ANSWERS.md"));
  for (const english of [/\d to \d/, /innerhalb von 0\.5/, /weniger als -\d/, /Orders over 2 kg/, /\bboth\b/]) assert.doesNotMatch(answers, english);
  assert.match(answers, /2 bis 3 Tage/);
  assert.equal(values["isnot.device"], "all");
});
