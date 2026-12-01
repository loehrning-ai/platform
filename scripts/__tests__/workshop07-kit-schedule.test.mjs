/**
 * The lines of SCHEDULING.md and the mock API, run the way a scheduler and a participant run them, in both kits.
 * Each kit is unpacked into a folder whose name holds a space and an umlaut. alarm.sh runs against a stand-in for
 * `claude` that only records what it was handed: the real Claude is never called. The kit's own check_kit.py may not
 * start processes (the zip scanner forbids it in shipped code), so these cases live here, on the build side.
 */
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { buildKit, loadExpected } from "../workshop07/kit-lib.mjs";

const expected = loadExpected().values;
const PLACEHOLDER = "/path/to/this/kit";
const PYTHON = existsSync("/usr/bin/python3") ? "/usr/bin/python3" : "python3";
const quote = (text) => `'${text.replace(/'/g, `'\\''`)}'`;
const skip = process.platform === "win32" || !existsSync("/bin/sh");

function unpack(edition) {
  const work = mkdtempSync(path.join(os.tmpdir(), "w07-schedule-"));
  const kit = path.join(work, "Mein Ordner ü");
  for (const [file, bytes] of buildKit(edition, loadExpected()).entries) {
    const target = path.join(kit, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, bytes);
  }
  return { work, kit };
}

const blocks = (kit) => [...readFileSync(path.join(kit, "SCHEDULING.md"), "utf8").matchAll(/^```\n([\s\S]*?)^```$/gm)].map((m) => m[1]);
const local = (text, kit) => {
  assert.ok(text.includes(PLACEHOLDER) && text.includes("/usr/bin/python3"), "the line names the kit folder and /usr/bin/python3");
  return text.replaceAll(PLACEHOLDER, kit).replaceAll("/usr/bin/python3", quote(PYTHON));
};
const sh = (command, env) => spawnSync("/bin/sh", ["-c", command], { cwd: "/", env, encoding: "utf8", timeout: 120_000 });

for (const edition of ["en", "de"]) {
  test(`${edition}: the cron line, the launchd file and alarm.sh of SCHEDULING.md run in a folder with a space and an umlaut`, { skip }, () => {
    const { work, kit } = unpack(edition);
    try {
      const parts = blocks(kit);
      const log = path.join(kit, "outbox", "cron.log");
      const cron = parts.flatMap((part) => part.split("\n")).filter((line) => /^(\d+) (\d+) \* \* \d-\d .*daily_digest\.py/.test(line));
      assert.equal(cron.length, 1);
      const command = local(cron[0].split(" ").slice(5).join(" ").replaceAll("\\%", "%"), kit);
      const today = new Date().toISOString().slice(0, 10);
      const ran = sh(command, { HOME: work });
      assert.equal(ran.status, 0, ran.stderr);
      assert.ok(existsSync(path.join(kit, "outbox", `digest-${today}.eml`)) || existsSync(path.join(kit, "outbox", `digest-${new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)}.eml`)), "the cron line writes the report");
      assert.ok(statSync(log).size > 0, "the cron line writes outbox/cron.log");

      const plist = local(parts.find((part) => part.startsWith("<?xml")), kit);
      const plistFile = path.join(work, "digest.plist");
      writeFileSync(plistFile, plist);
      const parsed = spawnSync(PYTHON, ["-I", "-c", "import json,plistlib,sys; print(json.dumps(plistlib.load(open(sys.argv[1],'rb'))))", plistFile], { encoding: "utf8" });
      assert.equal(parsed.status, 0, parsed.stderr);
      const job = JSON.parse(parsed.stdout);
      assert.equal(job.WorkingDirectory, kit);
      assert.equal(job.StandardOutPath, log);
      assert.equal(job.StandardErrorPath, log);
      assert.deepEqual(job.StartCalendarInterval, { Hour: 7, Minute: 15 });
      const started = spawnSync(job.ProgramArguments[0], job.ProgramArguments.slice(1), { cwd: job.WorkingDirectory, env: { HOME: work }, encoding: "utf8", timeout: 120_000 });
      assert.equal(started.status, 0, started.stderr);

      const alarm = parts.filter((part) => part.includes("--alert-exit") && part.includes("claude -p"));
      assert.equal(alarm.length, 1);
      const stub = path.join(work, "stub-bin");
      mkdirSync(stub);
      writeFileSync(path.join(stub, "claude"), '#!/bin/sh\ncat > "$STUB_INPUT"\necho "stub answer"\nexit "${STUB_EXIT:-0}"\n');
      chmodSync(path.join(stub, "claude"), 0o755);
      const pathLine = /^PATH="[^"]*"$/m;
      const text = local(alarm[0], kit);
      assert.match(text, pathLine, "alarm.sh sets its own PATH");
      const script = path.join(kit, "alarm.sh");
      writeFileSync(script, text.replace(pathLine, `PATH="${stub}:/usr/bin:/bin"`));
      assert.ok(readFileSync(script, "utf8").includes(stub), "the stand-in for claude is on the script's PATH, never the real claude");
      const piped = path.join(work, "stub-input.txt");
      const run = (day, { key = true, claudeExit = 0 } = {}) => {
        rmSync(piped, { force: true });
        rmSync(path.join(kit, "outbox", `answer-${day}.md`), { force: true });
        const env = { HOME: work, STUB_INPUT: piped, STUB_EXIT: String(claudeExit), ...(key ? { ANTHROPIC_API_KEY: "stub-only" } : {}) };
        const result = sh(`/bin/sh ${quote(script)} ${day}`, env);
        return { code: result.status, asked: existsSync(piped), kept: existsSync(path.join(kit, "outbox", `answer-${day}.md`)) };
      };
      const alertDay = expected["digest.de_first_flag_asof"];
      assert.deepEqual(run(alertDay), { code: expected["health.exit.flagged"], asked: true, kept: true });
      const handed = readFileSync(piped, "utf8");
      const first = readFileSync(path.join(kit, "prompts", "on-alert.md"), "utf8").split("\n")[0];
      assert.ok(handed.startsWith(first), "the prompt comes first");
      assert.match(handed, /^Content-Type: text\/plain/m);
      assert.doesNotMatch(handed, /^Content-Type: text\/html/m, "the HTML copy stays out of the pipe");
      assert.match(handed, /^\[00:\d\d:\d\d\] /m, "the transcripts are in the pipe");
      assert.deepEqual(run(alertDay, { key: false }), { code: 1, asked: false, kept: false }, "no key: exit 1, Claude not asked");
      assert.deepEqual(run(alertDay, { claudeExit: 1 }), { code: 1, asked: true, kept: false }, "claude fails: exit 1, no answer kept");
      const calm = run(expected["health.calm.asof"]);
      assert.deepEqual([calm.code, calm.asked], [0, false], "a calm day asks nothing");
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  });
}

const waitFor = async (file, ms = 15_000) => {
  const until = Date.now() + ms;
  while (!existsSync(file) && Date.now() < until) await new Promise((resolve) => setTimeout(resolve, 100));
  assert.ok(existsSync(file), `${file} appears`);
};
const exitOf = (child) => new Promise((resolve) => child.on("exit", (code) => resolve(code)));

test("the mock API stops on Ctrl+C and on kill without a traceback, removes port.txt, and starts at once behind a slow name lookup", { skip }, async () => {
  const { work, kit } = unpack("en");
  try {
    const server = path.join(kit, "tools", "mock_api", "mock_ads_server.py");
    for (const signal of ["SIGINT", "SIGTERM"]) {
      const portFile = path.join(work, `${signal}.txt`);
      const child = spawn(PYTHON, ["-I", server, "--port-file", portFile], { env: { PATH: process.env.PATH, PYTHONDONTWRITEBYTECODE: "1" } });
      let err = "";
      child.stderr.on("data", (chunk) => (err += chunk));
      const exited = exitOf(child);
      await waitFor(portFile);
      child.kill(signal);
      assert.equal(await exited, 0, `${signal}: ${err}`);
      assert.doesNotMatch(err, /Traceback/);
      assert.ok(!existsSync(portFile), `${signal} removes port.txt`);
    }
    const slow = spawnSync(PYTHON, ["-I", "-c", [
      "import socket, sys, threading, time",
      "socket.getfqdn = lambda *a: (time.sleep(15), 'slow')[1]",
      "sys.path.insert(0, sys.argv[1])",
      "import mock_ads_server as m",
      "ready, stop = threading.Event(), threading.Event()",
      "t = threading.Thread(target=m.serve, args=(sys.argv[2], 0, False, sys.argv[3], 30, ready, stop)); start = time.monotonic(); t.start()",
      "ok = ready.wait(10) and time.monotonic() - start < 5; stop.set(); t.join(10); sys.exit(0 if ok else 1)",
    ].join("\n"), path.dirname(server), path.join(kit, "data", "meta_ads_daily.csv"), path.join(work, "slow.txt")], { encoding: "utf8", timeout: 60_000 });
    assert.equal(slow.status, 0, `a slow name lookup delays the start: ${slow.stderr}`);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});
