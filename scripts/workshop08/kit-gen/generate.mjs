#!/usr/bin/env node
/**
 * Seeded generator of the seven data files of Workshop 08 (the invented company Birkenhof Software UG): services.csv,
 * checks.csv, deployments.jsonl.txt and checks-24h.jsonl.txt. Writes scripts/workshop08/kit-src/common/workspace/; both
 * editions ship these bytes. mulberry32 gives the same sequence on every machine.
 *
 *   node scripts/workshop08/kit-gen/generate.mjs            writes the files
 *   node scripts/workshop08/kit-gen/generate.mjs --check    writes nothing, exits 1 when a file on disk differs
 *
 * claims-a.json and claims-b.json are the two toy token claim sets of step 3 (the ids and the commit are seeded).
 *
 * Model: a 24 hour window starting Monday 30 November 2026 06:00 UTC. The board (auftragsboard) is released at a
 * seeded time between 08:40 and 11:20 UTC; from the next 10 minute slot on, its uptime check follows a redirect to the
 * sign-in page and still answers 200. The board's app heartbeat falls silent 20 to 80 minutes later for 12 to 18 slots
 * while the uptime lines stay green. The reminder job (every 30 minutes, delivered 0 to 12 minutes late) loses 5 to 9
 * slots in at least three events. The booking page has exactly two consecutive 503 lines at a seeded time.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatCsv } from "./csv.mjs";
import * as plan from "./plan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const COMMON_DIR = path.resolve(HERE, "../kit-src/common");

/** The four generated data files, relative to the kit folder, in the order the kit lists them. */
export const DATA_FILES = [
  "workspace/services.csv",
  "workspace/services.json",
  "workspace/checks.csv",
  "workspace/deployments.jsonl.txt",
  "workspace/checks-24h.jsonl.txt",
  "workspace/claims-a.json",
  "workspace/claims-b.json",
];

/** mulberry32: small seeded generator, the same sequence on every machine. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const iso = (seconds) => new Date(seconds * 1000).toISOString().replace(".000Z", "Z");
const epoch = (text) => Date.parse(text) / 1000;
const pad = (n) => String(n).padStart(2, "0");

export const SERVICES_HEADER = ["service", "public", "login", "stateful", "scheduled", "people"];
export const CHECKS_HEADER = ["id", "name", "runs_on", "duration_min", "flake_pct", "covers"];

/** Compact JSON with a fixed key order: awk can cut a field out of it with a plain pattern. */
const line = (object) => JSON.stringify(object);

/** Everything the seed decides, as plain values (the "truth" of the generator, which expected.json is written from). */
export function simulate(seed = plan.SEED) {
  const rng = mulberry32(seed);
  const int = (low, high) => low + Math.floor(rng() * (high - low + 1));
  const pick = (list) => list[int(0, list.length - 1)];
  const used = new Set();
  const hex = (length) => {
    for (;;) {
      let out = "";
      for (let i = 0; i < length; i += 1) out += "0123456789abcdef"[int(0, 15)];
      if (length >= 12 && !used.has(out)) {
        used.add(out);
        return out;
      }
      if (length < 12) return out;
    }
  };
  const commit = () => {
    for (;;) {
      const value = hex(7);
      if (!used.has(`c${value}`)) {
        used.add(`c${value}`);
        return value;
      }
    }
  };
  const digest = () => `sha256:${hex(12)}`;
  const T0 = epoch(plan.WINDOW.start);
  const T1 = epoch(plan.WINDOW.end);
  const slots = (T1 - T0) / plan.SLOT_S;

  // The two toy claim sets of step 3: the same repository, branch and commit, two different workflow files.
  const claimSet = (file, name) => ({
    iss: plan.COMPANY.issuer,
    aud: plan.RULES.audience,
    sub: `repo:${plan.COMPANY.owner}/${plan.COMPANY.repo}:ref:refs/heads/main`,
    ref: "refs/heads/main",
    repository: `${plan.COMPANY.owner}/${plan.COMPANY.repo}`,
    repository_id: String(repo_id),
    repository_owner_id: String(owner_id),
    sha: planted.commit_full,
    workflow: name,
    workflow_ref: `${plan.COMPANY.owner}/${plan.COMPANY.repo}/.ci/workflows/${file}@refs/heads/main`,
  });

  // services
  const people = int(120, 240) * 10;
  const services = plan.SERVICES.map((s) => [s.service, s.public, s.login, s.stateful, s.scheduled, s.service === "buchungsseite" ? people : plan.PEOPLE[s.service]]);

  // checks (the band middles are not chosen: every value is drawn from its band)
  const checks = plan.CHECKS.map((c, index) => {
    const flake = c.flake[1] === 0 ? 0 : Math.round((c.flake[0] + rng() * (c.flake[1] - c.flake[0])) * 10) / 10;
    return [`C${pad(index + 1)}`, c.name, c.runs_on, int(c.dur[0], c.dur[1]), flake.toFixed(1), c.covers];
  });

  // the release of the board
  const promoteMinute = int(plan.BAND.promote_minute_of_day[0], plan.BAND.promote_minute_of_day[1]);
  const promoteSecond = int(3, 57);
  const promoteS = epoch("2026-11-30T00:00:00Z") + promoteMinute * 60 + promoteSecond;
  const firstRedirectK = Math.floor((promoteS - T0) / plan.SLOT_S) + 1;
  const firstRedirectS = T0 + firstRedirectK * plan.SLOT_S;
  // The first silent heartbeat slot lies 20 to 80 minutes after the release.
  const gapLow = Math.ceil((promoteS + plan.BAND.gap_after_promote_min[0] * 60 - (T0 + plan.HEARTBEAT_OFFSET_S)) / plan.SLOT_S);
  const gapHigh = Math.floor((promoteS + plan.BAND.gap_after_promote_min[1] * 60 - (T0 + plan.HEARTBEAT_OFFSET_S)) / plan.SLOT_S);
  const gapStartK = int(gapLow, gapHigh);
  const gapSlots = int(plan.BAND.heartbeat_gap_slots[0], plan.BAND.heartbeat_gap_slots[1]);

  // revisions and commits
  const planted = { commit_full: hex(40) };
  planted.commit = planted.commit_full.slice(0, 7);
  used.add(`c${planted.commit}`);
  const board = [3, 4, 5, 6, 7].map((n) => ({ revision: `rev-${pad(n).padStart(4, "0")}`, commit: n === 7 ? planted.commit : commit(), digest: digest() }));
  const owner_id = int(10000, 99999);
  const repo_id = int(10000, 99999);

  const day = (d, hour, minute, second) => epoch(`2026-11-${pad(d)}T00:00:00Z`) + hour * 3600 + minute * 60 + second;
  const clock = () => [int(9, 16), int(0, 59), int(0, 59)];
  const boardWhen = [day(9, ...clock()), day(16, ...clock()), day(23, ...clock()), promoteS - int(25, 70) * 60, promoteS];
  const lines = [];
  const add = (ts, service, revision, commitText, digestText, event, traffic, prev, state, check) =>
    lines.push({ ts, object: { ts: iso(ts), service, revision, commit: commitText, digest: digestText, event, traffic_to: traffic, prev, state, check } });
  board.forEach((b, i) => {
    if (b.revision === "rev-0006") add(boardWhen[i], "auftragsboard", b.revision, b.commit, b.digest, "deploy", 0, null, "failed", "smoke-kopf:failed");
    else add(boardWhen[i], "auftragsboard", b.revision, b.commit, b.digest, "promote", 100, i === 4 ? "rev-0005" : `rev-${pad(Number(b.revision.slice(4)) - 1).padStart(4, "0")}`, "ok", i === 4 ? "smoke-kopf:ok" : "smoke-main:ok");
  });
  const days = (count) => {
    const set = new Set();
    while (set.size < count) set.add(int(2, 27));
    return [...set].sort((a, b) => a - b);
  };
  days(5).forEach((d, i) => add(day(d, ...clock()), "buchungsseite", `rev-${pad(12 + i).padStart(4, "0")}`, commit(), digest(), "promote", 100, `rev-${pad(11 + i).padStart(4, "0")}`, "ok", "smoke-main:ok"));
  days(4).forEach((d, i) => add(day(d, ...clock()), "erinnerungen", `rev-${pad(6 + i).padStart(4, "0")}`, commit(), digest(), "deploy", null, null, "ok", "smoke-main:ok"));
  days(2).forEach((d, i) => add(day(d, ...clock()), "kundendaten", `mig-${pad(10 + i).padStart(4, "0")}`, commit(), null, "migrate", null, null, "ok", null));
  lines.sort((a, b) => a.ts - b.ts || (a.object.service < b.object.service ? -1 : 1));

  // the log
  const jobEvents = [];
  for (;;) {
    jobEvents.length = 0;
    const eventCount = int(3, 4);
    let total = 0;
    let cursor = 1;
    for (let e = 0; e < eventCount; e += 1) {
      const length = int(1, 3);
      const start = cursor + int(2, 9);
      if (start + length > 46) break;
      jobEvents.push({ start, length });
      total += length;
      cursor = start + length + 1;
    }
    if (jobEvents.length >= plan.BAND.job_gap_events_min && total >= plan.BAND.job_dropped_runs[0] && total <= plan.BAND.job_dropped_runs[1]) break;
  }
  const dropped = new Set();
  for (const { start, length } of jobEvents) for (let i = 0; i < length; i += 1) dropped.add(start + i);

  const gapK = new Set();
  for (let i = 0; i < gapSlots; i += 1) gapK.add(gapStartK + i);
  const gapFirstS = T0 + plan.HEARTBEAT_OFFSET_S + gapStartK * plan.SLOT_S;
  const gapLastS = gapFirstS + (gapSlots - 1) * plan.SLOT_S;
  let bookingK;
  for (;;) {
    bookingK = int(3, slots - 4);
    const first = T0 + plan.BOOKING_OFFSET_S + bookingK * plan.SLOT_S;
    const last = first + plan.SLOT_S;
    if (last < gapFirstS - plan.SLOT_S || first > gapLastS + plan.SLOT_S) break;
  }

  const log = [];
  const push = (t, order, object) => log.push({ t, order, text: line(object) });
  for (let k = 0; k < slots; k += 1) {
    const t = T0 + k * plan.SLOT_S;
    const after = k >= firstRedirectK;
    push(t, 0, after ? { t: iso(t), k: "uptime", c: "auftragsboard", s: 200, p: plan.RULES.login_path, r: 1, ms: int(40, 110) } : { t: iso(t), k: "uptime", c: "auftragsboard", s: 200, p: plan.RULES.board_path, r: 0, ms: int(150, 320) });
    const bt = t + plan.BOOKING_OFFSET_S;
    const broken = k === bookingK || k === bookingK + 1;
    push(bt, 0, { t: iso(bt), k: "uptime", c: "buchungsseite", s: broken ? 503 : 200, p: "/", r: 0, ms: broken ? 10000 : int(90, 260) });
    if (!gapK.has(k)) {
      const ht = t + plan.HEARTBEAT_OFFSET_S;
      push(ht, 1, { t: iso(ht), k: "hb", c: "auftragsboard", commit: ht > promoteS ? planted.commit : board[2].commit });
    }
  }
  const jobSlots = (T1 - T0) / plan.JOB_SLOT_S;
  for (let j = 0; j < jobSlots; j += 1) {
    if (dropped.has(j)) continue;
    const slot = T0 + j * plan.JOB_SLOT_S;
    const t = slot + int(0, plan.JOB_DELAY_MAX_S);
    push(t, 2, { t: iso(t), k: "hb", c: "erinnerungen", slot: iso(slot) });
  }
  log.sort((a, b) => a.t - b.t || a.order - b.order || (a.text < b.text ? -1 : a.text > b.text ? 1 : 0));

  return {
    seed,
    people,
    services,
    checks,
    deployments: lines.map((l) => l.object),
    log: log.map((l) => l.text),
    planted: { ...planted, revision: "rev-0007", digest: board[4].digest },
    ids: { owner_id, repo_id },
    claims: [claimSet("release.yml", "Release"), claimSet("ci.yml", "CI")],
    boardRevisions: board,
    promote: { ts: iso(promoteS), minute_in_hour: promoteMinute % 60, hour: Math.floor(promoteMinute / 60) },
    falseGreen: { first_ts: iso(firstRedirectS), hour_utc: Number(iso(firstRedirectS).slice(11, 13)) },
    heartbeat: { gap_start: iso(gapFirstS), gap_slots: gapSlots, gap_after_promote_min: Math.round((gapFirstS - promoteS) / 60) },
    job: { dropped_runs: dropped.size, gap_events: jobEvents.length },
    booking: { first_503_ts: iso(T0 + plan.BOOKING_OFFSET_S + bookingK * plan.SLOT_S), count_503: 2, hour_utc: Number(iso(T0 + plan.BOOKING_OFFSET_S + bookingK * plan.SLOT_S).slice(11, 13)) },
    rollback: { revision: "rev-0005", digest: board[2].digest, skipped: "rev-0006" },
  };
}

export const jsonl = (rows) => `${rows.map(line).join("\n")}\n`;
/** services.json: one service per line, the same fields as services.csv. */
const servicesJson = (sim) =>
  `[\n${sim.services.map(([service, isPublic, login, stateful, scheduled, people]) => `  ${line({ service, public: isPublic, login, stateful, scheduled, people })}`).join(",\n")}\n]\n`;
/** A claim set, indented, one claim per line (a person reads it). */
const claimsJson = (claims) => `${JSON.stringify(claims, null, 2)}\n`;

/** {relative path inside the kit folder: text} of the four data files. */
export function renderAll(seed = plan.SEED) {
  const sim = simulate(seed);
  return new Map([
    ["workspace/services.csv", formatCsv(SERVICES_HEADER, sim.services)],
    ["workspace/services.json", servicesJson(sim)],
    ["workspace/checks.csv", formatCsv(CHECKS_HEADER, sim.checks)],
    ["workspace/deployments.jsonl.txt", jsonl(sim.deployments)],
    ["workspace/checks-24h.jsonl.txt", `${sim.log.join("\n")}\n`],
    ["workspace/claims-a.json", claimsJson(sim.claims[0])],
    ["workspace/claims-b.json", claimsJson(sim.claims[1])],
  ]);
}

/** Compares the generator's output with the files on disk: {count, differing: [relative path]}. */
export function checkAll(seed = plan.SEED) {
  const files = renderAll(seed);
  const differing = [];
  for (const [rel, text] of files) {
    const target = path.join(COMMON_DIR, rel);
    if (!existsSync(target) || readFileSync(target, "utf8") !== text) differing.push(rel);
  }
  return { count: files.size, differing };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--check")) {
    const { count, differing } = checkAll();
    console.log(`${count - differing.length} of ${count} data files equal the seeded output.`);
    for (const rel of differing) console.log(`differs: ${rel}`);
    process.exit(differing.length === 0 ? 0 : 1);
  }
  for (const [rel, text] of renderAll()) {
    const target = path.join(COMMON_DIR, rel);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, text);
  }
  console.log(`wrote ${DATA_FILES.length} data files (seed ${plan.SEED})`);
}
