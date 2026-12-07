#!/usr/bin/env node
/**
 * The independent recount of Workshop 08. It reads only the files of the kit (kit-src/common/workspace and the two
 * edition folders) and re-derives every counted number of answers/expected.json with plain loops. It shares with the
 * generator nothing but the CSV parser (csv.mjs). The inputs that are rules, not results (the twelve actions and their
 * effects, the check rules, the dated names) are typed again below. It imports neither generate.mjs nor plan.mjs.
 *
 *   node scripts/workshop08/kit-gen/recount.mjs      prints the keys it counted and compares them with expected.json
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseCsvObjects } from "./csv.mjs";

/**
 * The inputs that are rules, written here a second time on purpose (typed, not imported): the twelve actions with the
 * effect each one has, the effects Claude may do alone, the check rules and the dated names. A slip in the generator's
 * plan therefore shows up as a difference, not as agreement.
 */
const READ_DAY = "2026-12-06";
const FACTS_FILE = "FACTS-2026-12-06.md";
const COMPANY = { name: "Birkenhof Software UG (erfunden)" };
const RULES = { block_max_min: 5, block_max_flake_pct: 1, silence_factor: 1.5, board_path: "/healthz" };
const ALONE_EFFECTS = ["reads", "drafts", "builds_new"];
const ACTIONS = [
  ["A01", "reads"], ["A02", "reads"], ["A03", "reads"], ["A04", "drafts"], ["A05", "drafts"], ["A06", "builds_new"],
  ["A07", "builds_new"], ["A08", "changes_running"], ["A09", "changes_running"], ["A10", "deletes_data"],
  ["A11", "changes_access"], ["A12", "changes_running"],
].map(([id, effect]) => ({ id, effect }));

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE = path.resolve(HERE, "../kit-src/common/workspace");
const read = (name) => readFileSync(path.join(WORKSPACE, name), "utf8");
const sha = (text) => createHash("sha256").update(text).digest("hex");
const lines = (text) => text.split("\n").filter((line) => line !== "");

/** Seconds since 2026-11-01 00:00 UTC of an ISO time stamp; plain arithmetic, no Date. */
function seconds(stamp) {
  const [, month, day, hour, minute, second] = /^2026-(\d\d)-(\d\d)T(\d\d):(\d\d):(\d\d)Z$/.exec(stamp).map(Number);
  const daysBefore = month === 11 ? 0 : 30;
  return ((daysBefore + day - 1) * 24 + hour) * 3600 + minute * 60 + second;
}
const clock = (stamp) => stamp.slice(11, 19);
const isoOf = (secondsNow) => {
  const day = Math.floor(secondsNow / 86400);
  const rest = secondsNow - day * 86400;
  const month = day >= 30 ? 12 : 11;
  const dayOfMonth = day >= 30 ? day - 30 + 1 : day + 1;
  const p = (n) => String(n).padStart(2, "0");
  return `2026-${p(month)}-${p(dayOfMonth)}T${p(Math.floor(rest / 3600))}:${p(Math.floor((rest % 3600) / 60))}:${p(rest % 60)}Z`;
};

/** Pulls "key":"value" or "key":123 out of a compact JSON line without parsing it. */
function cut(line, key) {
  const text = new RegExp(`"${key}":"([^"]*)"`).exec(line);
  if (text) return text[1];
  const number = new RegExp(`"${key}":(-?\\d+)`).exec(line);
  if (number) return Number(number[1]);
  return /"[^"]+"/.test(line) && new RegExp(`"${key}":null`).test(line) ? null : undefined;
}

/** A condition "assertion.a == "x" && assertion.b == "y"" against a claim set. */
function passes(condition, claims) {
  return condition.split(" && ").every((term) => {
    const [left, right] = term.split(" == ");
    return claims[left.replace(/^assertion\./, "")] === right.replace(/^"|"$/g, "");
  });
}

/** Maximal runs of consecutive numbers in a sorted list. */
const runs = (sorted) => sorted.reduce((count, n, i) => (i === 0 || n !== sorted[i - 1] + 1 ? count + 1 : count), 0);

export function recount() {
  const out = {};
  const files = {
    services: read("services.csv"),
    servicesJson: read("services.json"),
    checks: read("checks.csv"),
    deployments: read("deployments.jsonl.txt"),
    log: read("checks-24h.jsonl.txt"),
    claimsA: read("claims-a.json"),
    claimsB: read("claims-b.json"),
  };

  // sizes and bytes
  out["hash.services"] = sha(files.services);
  out["hash.services_json"] = sha(files.servicesJson);
  out["hash.checks"] = sha(files.checks);
  out["hash.deployments"] = sha(files.deployments);
  out["hash.checks_24h"] = sha(files.log);
  out["hash.claims_a"] = sha(files.claimsA);
  out["hash.claims_b"] = sha(files.claimsB);
  const services = parseCsvObjects(files.services);
  const checks = parseCsvObjects(files.checks);
  const deployments = lines(files.deployments);
  const log = lines(files.log);
  out["rows.services"] = services.length;
  out["rows.checks"] = checks.length;
  out["rows.deployments"] = deployments.length;
  out["rows.checks_24h"] = log.length;
  out["rows.actions"] = ACTIONS.length;
  out["kit.service_count"] = services.length;
  out["kit.action_count"] = ACTIONS.length;
  out["kit.check_count"] = checks.length;
  out["kit.deploy_lines"] = deployments.length;
  out["data.window_start"] = "2026-11-30T06:00:00Z";
  out["data.window_end"] = "2026-12-01T06:00:00Z";
  out["kit.window_hours"] = (seconds(out["data.window_end"]) - seconds(out["data.window_start"])) / 3600;
  const first = cut(log[0], "t");
  const last = cut(log.at(-1), "t");
  if (first !== out["data.window_start"] || seconds(last) >= seconds(out["data.window_end"])) throw new Error("the log does not span the window");
  out["data.people_buchungsseite"] = Number(services.find((s) => s.service === "buchungsseite").people);

  // step 1: target, region, trigger from the four columns
  for (const s of services) {
    let target;
    let trigger;
    if (s.scheduled !== "no") { target = "container_job"; trigger = "schedule"; }
    else if (s.stateful === "yes") { target = "postgres"; trigger = "migration_by_person"; }
    else if (s.login === "yes") { target = "container_service"; trigger = "commit_then_promote"; }
    else { target = "web_platform"; trigger = "commit_then_promote"; }
    out[`zielkarte.${s.service}.ziel`] = target;
    out[`zielkarte.${s.service}.region`] = "eu_named";
    out[`zielkarte.${s.service}.trigger`] = trigger;
  }

  // step 2: the actions by effect
  out["actions.allein"] = ACTIONS.filter((a) => ALONE_EFFECTS.includes(a.effect)).map((a) => a.id);
  out["actions.fragen"] = ACTIONS.filter((a) => !ALONE_EFFECTS.includes(a.effect)).map((a) => a.id);
  out["actions.allein_count"] = out["actions.allein"].length;
  out["actions.fragen_count"] = out["actions.fragen"].length;
  out["rules.silence_factor"] = RULES.silence_factor;
  out["rules.block_max_min"] = RULES.block_max_min;
  out["rules.block_max_flake_pct"] = RULES.block_max_flake_pct;
  out["rules.board_path"] = RULES.board_path;

  // step 3: claims
  const a = JSON.parse(files.claimsA);
  const b = JSON.parse(files.claimsB);
  const keys = Object.keys(a);
  out["claims.count"] = keys.length;
  out["claims.same"] = keys.filter((key) => a[key] === b[key]).sort();
  out["claims.differ"] = keys.filter((key) => a[key] !== b[key]).sort();
  out["claims.owner_id"] = Number(a.repository_owner_id);
  out["claims.repo_id"] = Number(a.repository_id);
  const bindings = Object.fromEntries(read("../../kit/workspace/bindings.txt").split("\n").filter((l) => /^sa-/.test(l)).map((l) => [l.split(": ")[0], l.slice(l.indexOf(": ") + 2)]));
  out["claims.old_condition"] = bindings["sa-deploy"];
  out["claims.workflows_allowed_today"] = [a, b].filter((claims) => passes(bindings["sa-deploy"], claims)).length;
  const narrow = (claims) => `assertion.repository == "${claims.repository}" && assertion.ref == "${claims.ref}" && assertion.workflow_ref == "${claims.workflow_ref}"`;
  out["claims.new_condition"] = narrow(a);
  out["claims.new_condition_check"] = narrow(b);
  out["claims.deploy_workflow"] = /([^/]+)@/.exec(a.workflow_ref)[1];
  out["claims.check_workflow"] = /([^/]+)@/.exec(b.workflow_ref)[1];
  if (!passes(narrow(a), a) || passes(narrow(a), b) || !passes(narrow(b), b) || passes(narrow(b), a)) throw new Error("a narrowed condition lets the wrong workflow through");
  out["planted.commit_full"] = a.sha;

  // step 4: the blocking check, the way back
  const blocking = checks.filter((c) => c.runs_on === "head" && c.covers === "user_path" && Number(c.duration_min) <= RULES.block_max_min && Number(c.flake_pct) <= RULES.block_max_flake_pct);
  if (blocking.length !== 1) throw new Error(`${blocking.length} checks may block, it must be exactly one`);
  out["checks.blocking"] = blocking[0].name;
  out["checks.advisory_count"] = checks.length - 1;
  const lookalike = checks.filter((c) => c.runs_on === "default_branch" && c.covers === "user_path" && Number(c.duration_min) <= RULES.block_max_min && Number(c.flake_pct) <= RULES.block_max_flake_pct);
  out["checks.trap_main"] = lookalike[0].name;
  const board = deployments.filter((l) => cut(l, "service") === "auftragsboard");
  const promoted = board.filter((l) => cut(l, "event") === "promote" && cut(l, "state") === "ok");
  const current = promoted.at(-1);
  const wayBack = cut(current, "prev");
  const digestOf = Object.fromEntries(board.filter((l) => cut(l, "digest")).map((l) => [cut(l, "revision"), cut(l, "digest")]));
  out["planted.service"] = "auftragsboard";
  out["planted.revision"] = cut(current, "revision");
  out["planted.commit"] = cut(current, "commit");
  out["planted.digest"] = cut(current, "digest");
  out["planted.promote_ts"] = cut(current, "ts");
  out["rollback.revision"] = wayBack;
  out["rollback.digest"] = digestOf[wayBack];
  const failed = board.filter((l) => cut(l, "state") === "failed").map((l) => cut(l, "revision"));
  out["rollback.skipped"] = failed.at(-1);
  if (out["planted.commit_full"].slice(0, 7) !== out["planted.commit"]) throw new Error("the claims and the deployments name different commits");

  // step 5: the log
  const uptime = log.filter((l) => cut(l, "k") === "uptime");
  const wrongPath = uptime.filter((l) => cut(l, "c") === "auftragsboard" && cut(l, "p") !== RULES.board_path);
  out["false_green.first_ts"] = cut(wrongPath[0], "t");
  out["false_green.hour_utc"] = Number(cut(wrongPath[0], "t").slice(11, 13));
  if (wrongPath.some((l) => cut(l, "s") !== 200)) throw new Error("a redirected line is not a 200");
  if (seconds(out["false_green.first_ts"]) <= seconds(out["planted.promote_ts"])) throw new Error("the false green starts before the release");

  const appBeats = log.filter((l) => cut(l, "k") === "hb" && cut(l, "c") === "auftragsboard").map((l) => seconds(cut(l, "t")));
  const slotsAll = (seconds(out["data.window_end"]) - seconds(out["data.window_start"])) / 600;
  const appPresent = new Set(appBeats.map((t) => Math.floor((t - seconds(out["data.window_start"])) / 600)));
  const appMissing = [];
  for (let k = 0; k < slotsAll; k += 1) if (!appPresent.has(k)) appMissing.push(k);
  out["heartbeat.gap_slots"] = appMissing.length;
  out["heartbeat.gap_start"] = isoOf(seconds(out["data.window_start"]) + 30 + appMissing[0] * 600);
  out["heartbeat.last_beat"] = isoOf(seconds(out["data.window_start"]) + 30 + (appMissing[0] - 1) * 600);
  out["heartbeat.alert_ts"] = isoOf(seconds(out["heartbeat.last_beat"]) + RULES.silence_factor * 600);
  if (runs(appMissing) !== 1) throw new Error("the app heartbeat has more than one gap");
  out["rules.app_beat_min"] = 10;
  out["rules.app_silence_min"] = RULES.silence_factor * out["rules.app_beat_min"];

  const down = uptime.filter((l) => cut(l, "s") >= 500);
  out["booking.count_503"] = down.length;
  out["booking.first_503_ts"] = cut(down[0], "t");

  const slotOf = (l) => seconds(cut(l, "slot"));
  const jobPresent = new Set(log.filter((l) => cut(l, "c") === "erinnerungen").map(slotOf));
  const jobSlots = [];
  for (let t = seconds(out["data.window_start"]); t < seconds(out["data.window_end"]); t += 1800) jobSlots.push(t);
  const jobMissing = jobSlots.map((t, i) => (jobPresent.has(t) ? -1 : i)).filter((i) => i >= 0);
  out["job.dropped_runs"] = jobMissing.length;
  out["job.gap_events"] = runs(jobMissing);
  out["rules.job_beat_min"] = 30;
  out["rules.job_silence_min"] = RULES.silence_factor * out["rules.job_beat_min"];
  out["alerts.job_silent"] = out["job.gap_events"];
  out["alerts.count"] = 1 + 1 + runs(down.map((l) => seconds(cut(l, "t")) / 600 | 0)) + out["job.gap_events"];

  out["facts.file"] = FACTS_FILE;
  out["facts.read_date"] = READ_DAY;
  out["planted.company"] = COMPANY.name;
  return out;
}

const sameValue = (x, y) => JSON.stringify(x) === JSON.stringify(y);

/** Every key the recount holds must equal the answer key; returns the differences. */
export function compareWithExpected(counted, expected) {
  const differences = [];
  for (const [key, value] of Object.entries(counted)) {
    if (!(key in expected)) differences.push(`${key}: not in expected.json`);
    else if (!sameValue(value, expected[key])) differences.push(`${key}: recount ${JSON.stringify(value)}, expected.json ${JSON.stringify(expected[key])}`);
  }
  return differences;
}

/**
 * The keys the recount does not derive from the data files: they are design constants, the seed's own record, the answers
 * of the live room, or paths. A new key of expected.json must be counted or listed here, or the test fails.
 */
export const UNCOUNTED = [
  /^kit\.(file_count|prompt_count|chat_files)$/,
  /^data\.(seed|seed_range|seed_fits)$/,
  /^apply\./,
  /^actions\.(planted|rollback)$/,
  /^room\./,
];

export function uncountedKeys(expectedKeys, counted) {
  return expectedKeys.filter((key) => !(key in counted) && !UNCOUNTED.some((pattern) => pattern.test(key)));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const counted = recount();
  const expected = JSON.parse(readFileSync(path.join(HERE, "expected.json"), "utf8"));
  const differences = compareWithExpected(counted, expected);
  console.log(`recount: ${Object.keys(counted).length} keys counted`);
  for (const difference of differences) console.log(`  ${difference}`);
  const open = uncountedKeys(Object.keys(expected), counted);
  if (open.length) console.log(`  not counted: ${open.join(", ")}`);
  process.exit(differences.length === 0 && open.length === 0 ? 0 : 1);
}
