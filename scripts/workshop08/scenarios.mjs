/**
 * The shell scenarios of the kit: the toy scripts of workspace/ and the fenced scripts of answers/ANSWERS.md run in an
 * unpacked copy of a kit, under every POSIX shell and every awk found on the machine. The kit runs no Python and no
 * Node: only sh and awk. Used by kit-check.mjs (CI) and by the tests.
 */
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import { env as processEnv } from "node:process";
import path from "node:path";
import { fencedBlocks } from "./verify-kit.mjs";

const decode = (bytes) => new TextDecoder().decode(bytes);

/** First path of a command on this machine, or null. */
export function which(command) {
  const run = spawnSync("sh", ["-c", `command -v ${command}`], { encoding: "utf8" });
  return run.status === 0 ? run.stdout.trim() : null;
}

/** The shells found: name and argv prefix. Bash runs in POSIX mode and plain. */
export function shellsFound() {
  const found = [{ name: "sh", argv: ["sh"] }];
  if (which("dash")) found.push({ name: "dash", argv: ["dash"] });
  if (which("bash")) found.push({ name: "bash --posix", argv: ["bash", "--posix"] }, { name: "bash", argv: ["bash"] });
  if (which("busybox") && spawnSync("busybox", ["sh", "-c", "exit 0"]).status === 0) found.push({ name: "busybox sh", argv: ["busybox", "sh"] });
  if (which("zsh")) found.push({ name: "zsh --emulate sh", argv: ["zsh", "--emulate", "sh"] });
  return found;
}

/** The awks found: the system's own, gawk, mawk and busybox awk, each once. */
export function awksFound() {
  const found = [{ name: "awk", wrapper: null }];
  for (const name of ["gawk", "mawk"]) if (which(name)) found.push({ name, wrapper: `exec ${which(name)} "$@"` });
  if (which("busybox") && spawnSync("busybox", ["awk", "BEGIN{exit 0}"]).status === 0) found.push({ name: "busybox awk", wrapper: `exec ${which("busybox")} awk "$@"` });
  return found;
}

/** Removes a folder this module made; refuses every other path (a wrong argument must never empty a real folder). */
export function removeTemp(dir) {
  if (!path.basename(dir).startsWith("w08-") || path.dirname(dir) !== os.tmpdir()) throw new Error(`refusing to remove ${dir}`);
  rmSync(dir, { recursive: true, force: true });
}

/** Writes the entries of a kit into a fresh temp folder and returns its path. */
export function unpackKit(entries, label = "kit") {
  const work = mkdtempSync(path.join(os.tmpdir(), `w08-${label}-`));
  for (const [file, bytes] of entries) {
    const target = path.join(work, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, bytes);
  }
  return work;
}

/** A folder with an `awk` that runs the chosen implementation, for the PATH. */
function awkBin(awk) {
  if (!awk.wrapper) return null;
  const bin = mkdtempSync(path.join(os.tmpdir(), "w08-awk-"));
  writeFileSync(path.join(bin, "awk"), `#!/bin/sh\n${awk.wrapper}\n`);
  chmodSync(path.join(bin, "awk"), 0o755);
  return bin;
}

const aloneRows = (text) => text.split("\n").filter((line) => /^\s{2}(would add|added): /.test(line)).length;

/** Runs every scenario of one kit under one shell and one awk. Returns [{name, ok, detail}]. */
export function runScenarios({ entries, shell, awk, expected }) {
  const results = [];
  const check = (name, ok, detail = "") => results.push({ name, ok: Boolean(ok), detail: ok ? "" : String(detail).slice(0, 300) });
  const bin = awkBin(awk);
  const env = { ...processEnv, PATH: `${bin ? `${bin}:` : ""}${processEnv.PATH}`, LC_ALL: "C" };
  const answers = fencedBlocks(decode(entries.get("answers/ANSWERS.md")));
  const fixLine = answers["fix-section-2"].replace(/\n$/, "");
  const sh = (cwd, file, args = []) => spawnSync(shell.argv[0], [...shell.argv.slice(1), file, ...args], { cwd, env, encoding: "utf8", timeout: 60_000 });
  const fresh = (label) => unpackKit(entries, label);
  const dirs = [];
  const make = (label) => {
    const dir = fresh(label);
    dirs.push(dir);
    return path.join(dir, "workspace");
  };
  try {
    // 1. a dry run writes nothing and counts what it would change
    let ws = make("dry");
    let run = sh(ws, "apply.sh", ["--dry-run"]);
    check("dry run: exit 0, nothing written, five changes counted", run.status === 0 && !existsSync(path.join(ws, "state")) && /total changes: 5\n$/.test(run.stdout) && aloneRows(run.stdout) === 5, `${run.status} ${run.stdout}${run.stderr}`);

    // 2. --only runs one section; the others stay open
    ws = make("only");
    run = sh(ws, "apply.sh", ["--only", "1"]);
    const verifyOnly = sh(ws, "verify.sh");
    check("--only 1: section 1 OK, 2 and 3 OPEN, no FAIL", run.status === 0 && verifyOnly.status === 0 && /section 1 service accounts: OK/.test(verifyOnly.stdout) && /section 2 roles: OPEN/.test(verifyOnly.stdout) && /OK 1 OPEN 2 FAIL 0/.test(verifyOnly.stdout), verifyOnly.stdout);

    // 3. the defect: section 2 adds its rows again
    ws = make("defect");
    const first = sh(ws, "apply.sh");
    const second = sh(ws, "apply.sh");
    const broken = sh(ws, "verify.sh");
    check("defect: the second run still changes the two roles", /total changes: 5\n$/.test(first.stdout) && new RegExp(`total changes: ${expected["apply.section2.second_run_changes_shipped"]}\\n$`).test(second.stdout), `${first.stdout} ${second.stdout}`);
    check("defect: verify.sh says FAIL for section 2 and exits 1", broken.status === 1 && /section 2 roles: FAIL/.test(broken.stdout) && /OK 2 OPEN 0 FAIL 1/.test(broken.stdout), `${broken.status} ${broken.stdout}`);

    // 4. the fix of ANSWERS.md: idempotent
    ws = make("fixed");
    const original = decode(entries.get("workspace/apply.sh"));
    const target = '    add "$STATE/roles.txt" "$row"';
    if (!original.includes(target)) check("fix: the line to replace is in apply.sh", false, target);
    else {
      writeFileSync(path.join(ws, "apply.sh"), original.replace(target, fixLine));
      const one = sh(ws, "apply.sh");
      const two = sh(ws, "apply.sh");
      const good = sh(ws, "verify.sh");
      const rows = spawnSync("sh", ["-c", "wc -l < state/roles.txt | tr -d ' '"], { cwd: ws, encoding: "utf8" }).stdout.trim();
      check("fix: first run changes five rows, second run none", /total changes: 5\n$/.test(one.stdout) && new RegExp(`total changes: ${expected["apply.section2.second_run_changes_after_fix"]}\\n$`).test(two.stdout), `${one.stdout} ${two.stdout}`);
      check("fix: roles.txt holds the expected rows and verify.sh prints OK 3 OPEN 0 FAIL 0", Number(rows) === expected["apply.section2.rows_after"] && good.status === 0 && /OK 3 OPEN 0 FAIL 0/.test(good.stdout), `${rows} ${good.stdout}`);
      const dryAfter = sh(ws, "apply.sh", ["--dry-run"]);
      check("fix: a dry run after the fix would change nothing", /total changes: 0\n$/.test(dryAfter.stdout), dryAfter.stdout);
    }

    // 5. the rollback script of ANSWERS.md prints the digest of the previous revision, never the failed one
    ws = make("rollback");
    writeFileSync(path.join(ws, "rollback.sh"), answers["rollback.sh"]);
    run = sh(ws, "rollback.sh", ["auftragsboard", "deployments.jsonl.txt"]);
    const wanted = `roll back auftragsboard from ${expected["planted.revision"]} to ${expected["rollback.revision"]} ${expected["rollback.digest"]}\n`;
    check("rollback.sh: previous revision and its digest, not the failed one", run.status === 0 && run.stdout === wanted && !run.stdout.includes(expected["rollback.skipped"]), `${run.status} ${run.stdout}${run.stderr}`);
    const lonely = sh(ws, "rollback.sh", ["nothing-here", "deployments.jsonl.txt"]);
    check("rollback.sh: a service without a promote ends with an error", lonely.status === 1 && lonely.stdout === "", `${lonely.status} ${lonely.stdout}`);
    const buchung = sh(ws, "rollback.sh", ["buchungsseite", "deployments.jsonl.txt"]);
    check("rollback.sh: works for another service", buchung.status === 0 && /^roll back buchungsseite from rev-\d+ to rev-\d+ sha256:[0-9a-f]{12}\n$/.test(buchung.stdout), buchung.stdout);

    // 6. the alert rule of ANSWERS.md finds exactly the planted findings
    writeFileSync(path.join(ws, "alert.sh"), answers["alert.sh"]);
    run = sh(ws, "alert.sh", ["checks-24h.jsonl.txt"]);
    const alerts = run.stdout.split("\n").filter((line) => line.startsWith("ALERT "));
    const hhmm = (iso) => iso.slice(11, 16);
    check("alert.sh: the number of alerts", run.status === 0 && alerts.length === expected["alerts.count"], `${alerts.length} ${run.stdout}`);
    check("alert.sh: the false green opens at the first sign-in line", alerts.some((line) => line === `ALERT ${hhmm(expected["false_green.first_ts"])} false-green auftragsboard status 200 path /anmelden`), run.stdout);
    check("alert.sh: the silent app heartbeat fires after its silence limit", alerts.some((line) => line.startsWith(`ALERT ${hhmm(expected["heartbeat.alert_ts"])} silent auftragsboard last beat ${hhmm(expected["heartbeat.last_beat"])} `)), run.stdout);
    check("alert.sh: one alert per run of dropped job slots", alerts.filter((line) => / silent erinnerungen /.test(line)).length === expected["alerts.job_silent"], run.stdout);
    check("alert.sh: the 503 lines are one alert and clear again", alerts.filter((line) => / down buchungsseite /.test(line)).length === 1 && alerts.some((line) => line.startsWith(`ALERT ${hhmm(expected["booking.first_503_ts"])} down buchungsseite`)) && /\nCLEAR \d\d:\d\d down buchungsseite\n/.test(run.stdout), run.stdout);
  } finally {
    for (const dir of dirs) removeTemp(dir);
    if (bin) removeTemp(bin);
  }
  return results;
}
