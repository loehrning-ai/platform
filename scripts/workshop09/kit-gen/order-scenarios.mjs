/**
 * The shell scenarios of the Workshop 09 kit: answers/check-order.sh runs in an unpacked copy of a kit against the valid
 * order, three broken orders and a few malformed files, under every POSIX shell and every awk found on the machine. The
 * kit runs no Python and no Node: only sh and awk. Used by kit-check.mjs (CI) and by the tests.
 *
 * The three broken orders are the three mistakes of the workshop: the database deleted before the CNAME is out, the web
 * project paused before its uptime check is off, the data exported before the former client was asked. Each must fail
 * and name the pair that carries the lesson.
 */
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { env as processEnv } from "node:process";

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

const PREFIX = "w09-";

/** Removes a folder this module made; refuses every other path (a wrong argument must never empty a real folder). */
export function removeTemp(dir) {
  if (!path.basename(dir).startsWith(PREFIX) || path.dirname(dir) !== os.tmpdir()) throw new Error(`refusing to remove ${dir}`);
  rmSync(dir, { recursive: true, force: true });
}

/** Writes the entries of a kit into a fresh temp folder and returns its path. */
export function unpackKit(entries, label = "kit") {
  const work = mkdtempSync(path.join(os.tmpdir(), `${PREFIX}${label}-`));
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
  const bin = mkdtempSync(path.join(os.tmpdir(), `${PREFIX}awk-`));
  writeFileSync(path.join(bin, "awk"), `#!/bin/sh\n${awk.wrapper}\n`);
  chmodSync(path.join(bin, "awk"), 0o755);
  return bin;
}

/** The order with the step `move` taken out and put in again right before the step `before`. */
export function moveBefore(order, move, before) {
  const rest = order.filter((id) => id !== move);
  const at = rest.indexOf(before);
  if (at < 0 || !order.includes(move)) throw new Error(`cannot move ${move} before ${before}`);
  return [...rest.slice(0, at), move, ...rest.slice(at)];
}

/** The first rule of order.precedence ("Sxx<Syy") an order breaks, or null; worked out here, not by the script. */
export function firstBroken(order, precedence) {
  const at = new Map(order.map((id, index) => [id, index]));
  for (const rule of precedence) {
    const [before, after] = rule.split("<");
    if (at.get(before) > at.get(after)) return [before, after];
  }
  return null;
}

/** The three broken orders of the workshop: [name, order, the pair the script must name]. */
export function brokenOrders(expected) {
  const order = expected["order.example"];
  const id = (key) => expected[`order.id.${key}`];
  return [
    ["database deleted before the CNAME is out", moveBefore(order, id("delete_db"), id("cname_out")), [id("cname_out"), id("delete_db")]],
    ["web project paused before its uptime check is off", moveBefore(order, id("pause_web"), id("uptime_off")), [id("uptime_off"), id("pause_web")]],
    ["data exported before the former client was asked", moveBefore(order, id("export"), id("ask_client")), [id("ask_client"), id("export")]],
  ];
}

/** Runs every scenario of one kit under one shell and one awk. Returns [{name, ok, detail}]. */
export function runScenarios({ entries, shell, awk, expected }) {
  const results = [];
  const check = (name, ok, detail = "") => results.push({ name, ok: Boolean(ok), detail: ok ? "" : String(detail).slice(0, 300) });
  const bin = awkBin(awk);
  const env = { ...processEnv, PATH: `${bin ? `${bin}:` : ""}${processEnv.PATH}`, LC_ALL: "C" };
  const work = unpackKit(entries, "order");
  try {
    const run = (args) => spawnSync(shell.argv[0], [...shell.argv.slice(1), "answers/check-order.sh", ...args], { cwd: work, env, encoding: "utf8", timeout: 60_000 });
    const write = (name, text) => {
      writeFileSync(path.join(work, name), text);
      return name;
    };
    const valid = run(["answers/order.txt"]);
    check("order.txt passes", valid.status === 0 && /^OK: /.test(valid.stdout), valid.stdout + valid.stderr);
    const order = expected["order.example"];
    for (const [index, [name, broken, pair]] of brokenOrders(expected).entries()) {
      const named = firstBroken(broken, expected["order.precedence"]);
      const result = run([write(`broken-${index + 1}.txt`, `${broken.join("\n")}\n`)]);
      const line = `FAIL: ${pair[0]} muss vor ${pair[1]} stehen. / ${pair[0]} must come before ${pair[1]}.`;
      check(`${name} fails and names ${pair.join(" before ")}`, JSON.stringify(named) === JSON.stringify(pair) && result.status === 1 && result.stdout.trim() === line, `${result.status} ${result.stdout}${result.stderr}`);
    }
    const crlf = run([write("crlf.txt", `${order.join("\r\n")}\r\n`)]);
    check("an order with Windows line ends passes", crlf.status === 0, crlf.stdout + crlf.stderr);
    const chat = run([write("chat.txt", `Reihenfolge:\n\n${order.map((id, index) => `${index + 1}. ${id} | Schritt`).join("\n")}\n`)]);
    check("an order copied from a chat answer passes", chat.status === 0, chat.stdout + chat.stderr);
    const missing = run([write("missing.txt", `${order.slice(0, -1).join("\n")}\n`)]);
    check("a missing step fails", missing.status === 1 && missing.stdout.includes(`${order.at(-1)} is missing`), missing.stdout);
    const twice = run([write("twice.txt", `${[...order, order[0]].join("\n")}\n`)]);
    check("a step twice fails", twice.status === 1 && twice.stdout.includes(`${order[0]} appears twice`), twice.stdout);
    const unknown = run([write("unknown.txt", `${[...order.slice(0, -1), "S99"].join("\n")}\n`)]);
    check("an unknown id fails", unknown.status === 1 && unknown.stdout.includes("S99 is not an id"), unknown.stdout);
    const usage = run([]);
    check("no file is a usage error", usage.status === 2, `${usage.status}`);
  } finally {
    removeTemp(work);
    if (bin) removeTemp(bin);
  }
  return results;
}
