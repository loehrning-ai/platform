import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { buildKit, loadExpected } from "../workshop07/kit-lib.mjs";
import { bareNumbers, REAL_NAMES, verifyKit } from "../workshop07/verify-kit.mjs";

const expected = loadExpected();
const clone = (build) => ({ ...build, entries: new Map(build.entries) });
const base = { en: buildKit("en", expected), de: buildKit("de", expected) };
const encode = (text) => new TextEncoder().encode(text);
const problemsWith = (edition, file, change) => {
  const builds = [clone(base.en), clone(base.de)];
  const target = builds.find((build) => build.edition === edition);
  target.entries.set(file, encode(change(new TextDecoder().decode(target.entries.get(file)))));
  return verifyKit(builds, expected);
};

test("both unchanged kits pass verify-kit", () => {
  assert.deepEqual(verifyKit([base.en, base.de], expected), []);
});

test("every kit says it is invented: the dictionary, START-HERE and the digest header", () => {
  for (const edition of ["en", "de"]) {
    const read = (file) => new TextDecoder().decode(base[edition].entries.get(file));
    assert.match(read("data/data-dictionary.md"), edition === "de" ? /Erfundene Übungsdaten/ : /Invented practice data/);
    assert.match(read("START-HERE.md"), edition === "de" ? /erfunden/ : /invented/);
    for (const date of expected.values["digest.sample_dates"]) assert.match(read(`samples/digest-${date}.eml.txt`), /^X-Data: invented$/m);
    assert.match(read("data/data-dictionary.md"), /\(erfunden\)|\(invented\)/);
  }
});

test("START-HERE fails with a sixteenth line before More, an unnamed file, no More, or a YOUR-DATA.md without the take-home files", () => {
  const filler = Array.from({ length: 9 }, (_, i) => `Line ${i}.`).join("\n\n");
  const long = problemsWith("en", "START-HERE.md", (text) => text.replace("\n## More\n", `\n${filler}\n\n## More\n`));
  assert.ok(long.some((problem) => /START-HERE\.md: 16 lines before More, at most 15/.test(problem)), long.join("\n"));
  const unnamed = problemsWith("de", "START-HERE.md", (text) => text.replace(/^- `CHANGELOG\.md`.*\n/m, ""));
  assert.ok(unnamed.some((problem) => /names neither CHANGELOG\.md nor its folder/.test(problem)), unnamed.join("\n"));
  assert.ok(problemsWith("en", "START-HERE.md", (text) => text.replace("## More", "## Also")).some((problem) => /has no section "More"/.test(problem)));
  assert.ok(problemsWith("de", "YOUR-DATA.md", (text) => text.replaceAll("`prompts/own-morning-check.md`", "the prompt")).some((problem) => /YOUR-DATA\.md: does not name prompts\/own-morning-check\.md/.test(problem)));
  assert.ok(problemsWith("en", "project-instructions.md", (text) => text.split("\n").slice(0, 3).join("\n")).some((problem) => /exactly 5 rules/.test(problem)));
});

test("round 6: a form on paper, --dsn alone, an unpinned DBHub, a Date off the schedule and a missing proof fail", () => {
  const builds = [clone(base.en), clone(base.de)];
  builds[0].entries.set("paper/rca-sheet.md", encode("# Root cause sheet\n"));
  assert.ok(verifyKit(builds, expected).some((p) => /paper\/rca-sheet\.md: the forms on paper are gone/.test(p)));
  assert.ok(problemsWith("en", "METHODS.md", (text) => `${text}\nFill in the Ursachenbogen.\n`).some((p) => /names a form on paper/.test(p)));
  assert.ok(problemsWith("en", "CONNECT.md", (text) => `${text}\nnpx -y @bytebase/dbhub@2.1.0 --transport stdio --dsn "sqlite:///./sivec.db"\n`).some((p) => /--dsn alone/.test(p)));
  assert.ok(problemsWith("en", "CONNECT.md", (text) => `${text}\nnpx -y @bytebase/dbhub --transport stdio\n`).some((p) => /without a pinned version/.test(p)));
  assert.ok(problemsWith("en", "tools/dbhub.toml", (text) => text.replace("readonly = true", "readonly = false")).some((p) => /readonly = true/.test(p)));
  assert.ok(problemsWith("en", "samples/digest-2026-11-04.eml.txt", (text) => text.replace("07:15:00", "07:00:00")).some((p) => /the schedule runs at 07:15:00/.test(p)));
  assert.ok(problemsWith("en", "SCHEDULING.md", (text) => text.replace("cat known-causes.md; ", "")).some((p) => /does not pipe known-causes\.md/.test(p)));
  assert.ok(problemsWith("en", "prompts/on-alert.md", (text) => text.replace(/\n7\. .*\n$/, "\n")).some((p) => /6 rules, it must hold 7/.test(p)));
  assert.ok(problemsWith("de", "sources-2026-11-30.md", (text) => text.replace("Up to 20 files per chat", "Up to 25 files per chat")).some((p) => /lost the proof of claude\.chat_files/.test(p)));
});

test("a changed CSV byte fails against its hash", () => {
  const problems = problemsWith("en", "data/orders.csv", (text) => text.replace("O-100001", "O-100009"));
  assert.ok(problems.some((problem) => /orders\.csv: sha256 differs/.test(problem)));
});

test("an e-mail outside .example, a phone-like number and a real brand name fail", () => {
  assert.ok(problemsWith("en", "outbox/README.md", (text) => `${text}\nwrite to anna@gmail.com\n`).some((p) => /e-mail address outside \.example/.test(p)));
  assert.ok(problemsWith("en", "outbox/README.md", (text) => `${text}\ncall +389 70 123 456\n`).some((p) => /phone-like number/.test(p)));
  assert.ok(problemsWith("en", "outbox/README.md", (text) => `${text}\nships with DHL\n`).some((p) => /real name "DHL"/.test(p)));
  assert.ok(REAL_NAMES.includes("Patagonia"));
});

test("a bare number that has a key fails, a number inside a placeholder does not", () => {
  const numbers = new Map([["70", "rules.flag_day_pct"], ["12.1", "join.de_heavy_per_day_after"]]);
  assert.deepEqual(bareNumbers("flag at 70 percent", numbers), [{ token: "70", key: "rules.flag_day_pct" }]);
  assert.deepEqual(bareNumbers("flag at {{rules.flag_day_pct}} percent, 2026-11-02, 70/30, `70`", numbers), []);
  assert.deepEqual(bareNumbers("it fell to 12,1 a day", numbers), [{ token: "12.1", key: "join.de_heavy_per_day_after" }]);
  const problems = problemsWith("en", "known-causes.md", (text) => text);
  assert.deepEqual(problems, []);
});

test("a binary file, an unfilled placeholder and an en dash fail", () => {
  const builds = [clone(base.en), clone(base.de)];
  builds[0].entries.set("data/logo.png", new Uint8Array([137, 80, 78, 71, 0, 1, 2]));
  assert.ok(verifyKit(builds, expected).some((problem) => /not a text file type|NUL byte|not valid UTF-8/.test(problem)));
  assert.ok(problemsWith("de", "METHODS.md", (text) => `${text}\n{{nope}}\n`).some((problem) => /unfilled placeholder/.test(problem)));
  assert.ok(problemsWith("de", "METHODS.md", (text) => `${text}\nvon 1 – 2\n`).some((problem) => /en or em dash/.test(problem)));
});

test("Python newer than 3.9, a script or font in the digest HTML and a leaked path fail", () => {
  assert.ok(problemsWith("en", "tools/build_db.py", (text) => `${text}\ndef f(x: int | None = None):\n    return x\n`).some((p) => /\| None|Python 3\.9/.test(p)));
  assert.ok(problemsWith("en", "tools/build_db.py", (text) => `${text}\nvalue = list(zip([1], [2], strict=True))\n`).some((p) => /zip\(strict=\)/.test(p)));
  assert.ok(problemsWith("en", "samples/digest-2026-11-04.html", (text) => text.replace("</body>", "<script>1</script></body>")).some((p) => /no script, web font or link/.test(p)));
  assert.ok(problemsWith("en", "METHODS.md", (text) => `${text}\nsee ${"/Users"}/someone/file\n`).some((p) => /must stay out of a public repository/.test(p)));
});

test("a file the prose names that is not in the kit fails", () => {
  assert.ok(problemsWith("en", "START-HERE.md", (text) => `${text}\nSee \`prompts/missing.md\`.\n`).some((p) => /names prompts\/missing\.md/.test(p)));
});

test("the two editions must hold the same data and tools", () => {
  const builds = [clone(base.en), clone(base.de)];
  builds[1].entries.set("tools/daily_digest.py", encode("# different\n"));
  assert.ok(verifyKit(builds, expected).some((problem) => /tools\/daily_digest\.py: differs between the editions/.test(problem)));
});

test("the digest HTML is a table drawing: no script, no web font, no external link, inline CSS only", () => {
  for (const edition of ["en", "de"]) {
    for (const date of [...expected.values["digest.sample_dates"], ...expected.values["health.samples"]]) {
      const html = new TextDecoder().decode(base[edition].entries.get(`samples/digest-${date}.html`));
      assert.ok(!/<\s*script|@font-face|<\s*link|<\s*img|https?:\/\//i.test(html), `${edition} ${date}`);
      assert.ok(/<table/.test(html) && /style="/.test(html));
      assert.ok(!/<style/i.test(html), "inline CSS only");
    }
  }
  const flagged = new TextDecoder().decode(base.en.entries.get("samples/digest-2026-11-04.html"));
  assert.ok(flagged.includes("#9a2f14"), "the flagged segment uses the accent");
  assert.ok(flagged.includes("The prediction first, then the query."));
  const german = new TextDecoder().decode(base.de.entries.get("samples/digest-2026-11-04.eml.txt"));
  assert.ok(german.includes("Erst die Vorhersage, dann die Abfrage."));
  assert.match(german, /^Date: Wed, 04 Nov 2026 07:15:00 \+0100$/m);
  assert.match(german, /^Subject: Sivec Morgenbericht 2026-11-04: 1 Alarm$/m);
  const english = new TextDecoder().decode(base.en.entries.get("samples/digest-2026-11-04.eml.txt"));
  assert.match(english, /^Subject: Sivec morning report 2026-11-04: 1 alert$/m);
});

test("the kit's own checks run on every Python available: 3.9 where the system has it, and the newest", () => {
  const work = mkdtempSync(path.join(os.tmpdir(), "w07-labels-"));
  try {
    for (const [file, bytes] of base.en.entries) {
      const target = path.join(work, file);
      mkdirSync(path.dirname(target), { recursive: true });
      writeFileSync(target, bytes);
    }
    const interpreters = ["python3", "/usr/bin/python3"].filter((command, index, all) => (command === "python3" || existsSync(command)) && all.indexOf(command) === index);
    for (const command of interpreters) {
      const version = spawnSync(command, ["--version"], { encoding: "utf8" });
      const run = spawnSync(command, ["-I", "tools/check_kit.py"], { cwd: work, encoding: "utf8", timeout: 120_000 });
      assert.equal(run.status, 0, `${(version.stdout || version.stderr).trim()}\n${run.stdout}\n${run.stderr}`);
      assert.match(run.stdout, /\b\d+ checks passed, 0 failed/);
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});
