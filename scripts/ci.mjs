#!/usr/bin/env node
/**
 * The one CI runner. GitHub jobs and a contributor's terminal call the same
 * groups, so a red job is reproduced by running the same script name locally.
 *
 *   bun run ci            static and unit in parallel, then browser
 *   bun run ci:static     types, lint, public-leak scan, content and route checks, critical audit,
 *                         every script self-test
 *   bun run ci:unit       vitest, no coverage
 *   bun run ci:browser    one production build, privacy, twenty DE/EN cases in Chromium and WebKit
 *   bun run ci:hygiene    full advisory and licence audits (scheduled, not part of `ci`)
 *
 * Every root `ci*` script runs this file under run-provider-free.mjs, which
 * scrubs the environment down to the allowlist in scripts/environment-policy.mjs.
 *
 * Output stays quiet on success: one line per step with its duration. A failed
 * step prints its own output; a passed step prints nothing.
 */
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { MOBILE_SMOKE_BATCHES } from "./smoke-contract.mjs";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SMOKE_LIST = "packages/website/tests/e2e/smoke.list";
const WEBSITE = ["--cwd", "packages/website"];

const bun = (name, ...args) => ({ name, command: "bun", args });
const site = (name, ...args) => bun(name, "run", ...WEBSITE, ...args);
const root = (name, script) => bun(name, "run", script);

/** Smoke specs, as paths Playwright matches unambiguously (`responsive` is not `*-responsive`). */
export function parseSmokeList(text) {
  const names = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "" && !line.startsWith("#"));
  if (!names.length || new Set(names).size !== names.length || names.some((name) => !/^[a-z][a-z0-9-]*\.spec\.ts$/.test(name))) {
    throw new Error("smoke.list must name unique, bare .spec.ts files");
  }
  return names.map((name) => `tests/e2e/${name}`);
}

export function readSmokeFiles(read = (file) => readFileSync(path.join(ROOT, file), "utf8")) {
  return parseSmokeList(read(SMOKE_LIST));
}

function checkSmokeListExists() {
  const missing = readSmokeFiles().filter(
    (file) => !existsSync(path.join(ROOT, "packages/website", file)),
  );
  if (missing.length > 0) {
    throw new Error(`smoke.list names specs that do not exist: ${missing.join(", ")}`);
  }
}

export function smokeArguments(files = readSmokeFiles(), { project = "chromium", shard, ci = Boolean(process.env.CI) } = {}) {
  if (!["chromium", "mobile-webkit"].includes(project)) throw new Error(`Unsupported smoke project: ${project}`);
  return [
    "test",
    `--project=${project}`,
    "--workers=1",
    "--retries=0",
    "--fail-on-flaky-tests",
    `--reporter=${ci ? "github,blob" : "line"},./tests/e2e/reporters/smoke-contract.mjs`,
    ...(shard ? [`--shard=${shard}`] : []),
    ...files,
  ];
}

/** Both verification entry points consume these exact browser commands. */
export function smokeSteps({ ci = Boolean(process.env.CI) } = {}) {
  return [bun("browser smoke", "run", ...WEBSITE, "e2e:shard:built", ...smokeArguments(undefined, { ci })), ...Array.from({ length: MOBILE_SMOKE_BATCHES }, (_, index) => {
    const batch = index + 1;
    return {
      ...bun(`mobile smoke ${batch}/${MOBILE_SMOKE_BATCHES}`, "run", ...WEBSITE, "e2e:shard:built", ...smokeArguments(undefined, {
        project: "mobile-webkit", shard: `${batch}/${MOBILE_SMOKE_BATCHES}`, ci,
      })),
      env: {
        PLAYWRIGHT_OUTPUT_DIR: `test-results/smoke-webkit-${batch}`,
        PLAYWRIGHT_BLOB_OUTPUT_DIR: `blob-report/smoke-webkit-${batch}`,
      },
    };
  })];
}

/**
 * A group is a list of waves. Steps inside a wave run in parallel (heaviest
 * first); a wave starts only after the previous one passed.
 */
export const GROUPS = {
  static: () => [
    [site("typegen", "typegen")],
    [
      // The two tsc projects run directly: `typecheck` has a pre-hook that
      // would run typegen again, concurrently with its sibling.
      site("tsc (app)", "tsc", "--noEmit", "-p", "tsconfig.typecheck.json"),
      site("tsc (tests)", "tsc", "--noEmit", "-p", "tsconfig.tests.json"),
      site("lint", "lint"),
      // Every script self-test, found by glob so none can be left out.
      root("test:scripts", "test:scripts"),
      site("content:lint", "content:lint"),
      root("scan:public", "scan:public"),
      root("marketing:check", "marketing:check"),
      root("copy:lint", "copy:lint"),
      root("deck-keys:check", "deck-keys:check"),
      root("deck-engine:check", "deck-engine:check"),
      root("workshop05-deck:check", "workshop05-deck:check"),
      root("workshop06-kit:check", "workshop06-kit:check"),
      root("workshop06-deck:check", "workshop06-deck:check"),
      // Prints python3 --version, then runs the kit's own Python checks in an unpacked copy of each zip.
      root("workshop07-kit:check", "workshop07-kit:check"),
      root("workshop07-deck:check", "workshop07-deck:check"),
      // Fails when a change touches an earlier workshop's files; needs origin/main (the static job checks out full history).
      root("workshop07-freeze:check", "workshop07-freeze:check"),
      // Runs the kit's shell scripts under every POSIX shell and awk found, from an unpacked copy of each zip (no Python).
      root("workshop08-kit:check", "workshop08-kit:check"),
      // Rebuilds both editions of the Workshop 08 deck in memory and fails on any drift or broken deck rule.
      root("workshop08-deck:check", "workshop08-deck:check"),
      // Fails when a change touches an earlier workshop's files (workshop 07 included); needs origin/main.
      root("workshop08-freeze:check", "workshop08-freeze:check"),
      // Rebuilds both Workshop 09 kits in memory; recount, verify-kit and the order check under every POSIX shell and awk found.
      root("workshop09-kit:check", "workshop09-kit:check"),
      // Rebuilds both editions of the Workshop 09 deck in memory and fails on any drift or broken deck rule.
      root("workshop09-deck:check", "workshop09-deck:check"),
      // Fails when a change touches an earlier workshop's files (workshop 08 included, also while it is unmerged); needs origin/main.
      root("workshop09-freeze:check", "workshop09-freeze:check"),
      site("skills:mirror-check", "skills:mirror-check"),
      site("page-inventory:check", "page-inventory:check"),
      site("english-routes:check", "english-routes:check"),
      site("migrations:check", "migrations:check"),
      root("verify:workspace-contract", "verify:workspace-contract"),
      root("artifact-assets:check", "artifact-assets:check"),
      // A critical advisory blocks the PR; the full advisory audit also runs daily.
      root("audit:critical", "audit:critical"),
      { name: "smoke.list files exist", run: checkSmokeListExists },
    ],
  ],
  unit: () => [[site("vitest", "test")]],
  browser: () => [
    [site("build", "verify:build")],
    [site("server-log privacy", "test:server-log-privacy:built")],
    // Each invocation owns a new server/browser process; only the unchanged build is reused.
    ...smokeSteps().map((step) => [step]),
  ],
  // Internal reuse tier for Extended, after its receipt-bound production build.
  "mobile-smoke": () => smokeSteps().slice(1).map((step) => [step]),
  hygiene: () => [[root("audit", "audit"), root("license:audit", "license:audit")]],
};

/** Environment the browser steps share: build and serve must see identical values. */
export function browserEnvironment(env) {
  return {
    E2E_SERVER_MODE: "production",
    E2E_PORT: env.E2E_PORT ?? "3000",
    E2E_GLOBAL_TIMEOUT: env.E2E_GLOBAL_TIMEOUT ?? "180000",
  };
}

const seconds = (ms) => `${(ms / 1000).toFixed(1)}s`;
const log = (line) => process.stdout.write(`${line}\n`);

function runCommand(step, { capture, env }) {
  return new Promise((resolve) => {
    let output = "";
    const child = spawn(step.command, step.args, {
      cwd: ROOT,
      env: { ...process.env, ...env, ...step.env },
      stdio: capture ? ["ignore", "pipe", "pipe"] : "inherit",
    });
    if (capture) {
      child.stdout.on("data", (chunk) => (output += chunk));
      child.stderr.on("data", (chunk) => (output += chunk));
    }
    child.on("error", (error) => resolve({ code: 1, output: `${output}${error.message}\n` }));
    child.on("close", (code, signal) =>
      resolve({ code: code ?? 1, output: signal ? `${output}killed by ${signal}\n` : output }),
    );
  });
}

async function runStep(step, options) {
  const started = Date.now();
  let result;
  if (step.run) {
    try {
      await step.run();
      result = { code: 0, output: "" };
    } catch (error) {
      result = { code: 1, output: `${error instanceof Error ? error.message : error}\n` };
    }
  } else {
    result = await runCommand(step, options);
  }
  const ms = Date.now() - started;
  log(`${result.code === 0 ? "ok  " : "FAIL"} ${seconds(ms).padStart(7)}  ${step.name}`);
  return { ...result, name: step.name, ms };
}

/** Run steps with at most `limit` in flight, starting in the given order. */
async function runPool(steps, options, limit) {
  const results = [];
  let next = 0;
  const worker = async () => {
    while (next < steps.length) {
      const step = steps[next];
      next += 1;
      results.push(await runStep(step, options));
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, steps.length) }, worker));
  return results;
}

/** Runs one group; resolves to the failed results (empty when the group passed). */
export async function runGroup(name, { capture, env = {} }) {
  const limit = Math.max(4, os.availableParallelism());
  for (const wave of GROUPS[name]()) {
    // A lone step streams its output (vitest, build, Playwright); parallel steps are captured.
    const results = await runPool(wave, { capture: capture || wave.length > 1, env }, limit);
    const failed = results.filter((result) => result.code !== 0);
    for (const result of failed) {
      if (result.output.trim() !== "") {
        log(`\n--- ${name}: ${result.name} (exit ${result.code}) ---\n${result.output.trimEnd()}\n`);
      }
    }
    if (failed.length > 0) return failed;
  }
  return [];
}

async function main(argv) {
  const [command, ...rest] = argv;
  if (command === "smoke-files") {
    // For workflow steps that run the smoke list on another project.
    process.stdout.write(`${readSmokeFiles().join(" ")}\n`);
    return 0;
  }
  if (rest.length > 0 || !["all", ...Object.keys(GROUPS)].includes(command ?? "")) {
    log(`Usage: node scripts/ci.mjs <${["all", ...Object.keys(GROUPS)].join("|")}|smoke-files>`);
    return 2;
  }
  const started = Date.now();
  const browserEnv = browserEnvironment(process.env);
  let failed;
  if (command === "all") {
    const [staticFailed, unitFailed] = await Promise.all([
      runGroup("static", { capture: true }),
      runGroup("unit", { capture: true }),
    ]);
    failed = [...staticFailed, ...unitFailed];
    if (failed.length === 0) failed = await runGroup("browser", { capture: false, env: browserEnv });
  } else {
    failed = await runGroup(command, {
      capture: command === "static" || command === "hygiene",
      env: ["browser", "mobile-smoke"].includes(command) ? browserEnv : {},
    });
  }
  log(`\n${command}: ${failed.length === 0 ? "passed" : `FAILED (${failed.map((r) => r.name).join(", ")})`} in ${seconds(Date.now() - started)}`);
  if (failed.length === 0 && ["all", "static"].includes(command) && !process.env.CI) {
    log("Run `git status --short` to confirm no generated file changed (CI runs `git diff --exit-code`).");
  }
  return failed.length === 0 ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (error) => {
      process.stderr.write(`${error instanceof Error ? error.stack : error}\n`);
      process.exit(1);
    },
  );
}
