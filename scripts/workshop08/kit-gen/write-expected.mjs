#!/usr/bin/env node
/**
 * Writes the answer key of Workshop 08: kit-gen/expected.json (both editions ship it as answers/expected.json).
 *
 *   node scripts/workshop08/kit-gen/write-expected.mjs            writes kit-gen/expected.json
 *   node scripts/workshop08/kit-gen/write-expected.mjs --check    writes nothing, exits 1 when it differs
 *
 * The values come from the generator's own truth (generate.mjs simulate) and from plan.mjs; the independent recount
 * (recount.mjs) re-derives every counted number from the shipped files and fails on any difference.
 * One key per line, flat dotted keys, so "Zeile N" on a slide is stable (expected-io.mjs).
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatExpected } from "./expected-io.mjs";
import { iso, renderAll, simulate } from "./generate.mjs";
import * as plan from "./plan.mjs";
import { WORDS } from "./placeholders.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const EXPECTED_PATH = path.join(HERE, "expected.json");
const epoch = (text) => Date.parse(text) / 1000;
const sha = (text) => createHash("sha256").update(text).digest("hex");

/** The number of files in one kit folder, fixed by design and asserted by verify-kit against the built zip. */
export const KIT_FILE_COUNT = 24;
/** The files of workspace/ that a chat upload can take: everything but verify.sh and prompts/. */
export const CHAT_FILES = 12;

export function buildExpected(seed = plan.SEED) {
  const sim = simulate(seed);
  const files = renderAll(seed);
  const alone = plan.ACTIONS.filter((a) => plan.ALONE_EFFECTS.includes(a.effect)).map((a) => a.id);
  const ask = plan.ACTIONS.filter((a) => !plan.ALONE_EFFECTS.includes(a.effect)).map((a) => a.id);
  const blocking = plan.CHECKS.find((c) => c.name === plan.BLOCKING).name;
  const appBeat = plan.SLOT_S / 60;
  const jobBeat = plan.JOB_SLOT_S / 60;
  const workflowRef = (file) => `${plan.COMPANY.owner}/${plan.COMPANY.repo}/.ci/workflows/${file}@refs/heads/main`;
  const hour = sim.falseGreen.hour_utc;
  const v = {
    "kit.file_count": KIT_FILE_COUNT,
    "kit.service_count": plan.SERVICES.length,
    "kit.action_count": plan.ACTIONS.length,
    "kit.check_count": plan.CHECKS.length,
    "kit.deploy_lines": sim.deployments.length,
    "kit.prompt_count": 6,
    "kit.chat_files": CHAT_FILES,
    "kit.window_hours": plan.WINDOW.hours,
    "data.seed": seed,
    "data.seed_range": `${plan.SEED_SEARCH.from} to ${plan.SEED_SEARCH.to}`,
    "data.seed_fits": plan.SEED_SEARCH.fits.length,
    "data.window_start": plan.WINDOW.start,
    "data.window_end": plan.WINDOW.end,
    "data.people_buchungsseite": sim.people,
    "rows.services": sim.services.length,
    "rows.actions": plan.ACTIONS.length,
    "rows.checks": sim.checks.length,
    "rows.deployments": sim.deployments.length,
    "rows.checks_24h": sim.log.length,
    "hash.services": sha(files.get("workspace/services.csv")),
    "hash.services_json": sha(files.get("workspace/services.json")),
    "hash.checks": sha(files.get("workspace/checks.csv")),
    "hash.deployments": sha(files.get("workspace/deployments.jsonl.txt")),
    "hash.checks_24h": sha(files.get("workspace/checks-24h.jsonl.txt")),
    "hash.claims_a": sha(files.get("workspace/claims-a.json")),
    "hash.claims_b": sha(files.get("workspace/claims-b.json")),
    "planted.company": plan.COMPANY.name,
    "planted.service": "auftragsboard",
    "planted.commit": sim.planted.commit,
    "planted.commit_full": sim.planted.commit_full,
    "planted.revision": sim.planted.revision,
    "planted.digest": sim.planted.digest,
    "planted.promote_ts": sim.promote.ts,
  };
  for (const s of plan.SERVICES) {
    v[`zielkarte.${s.service}.ziel`] = s.target;
    v[`zielkarte.${s.service}.region`] = "eu_named";
    v[`zielkarte.${s.service}.trigger`] = s.trigger;
  }
  Object.assign(v, {
    "actions.allein": alone,
    "actions.fragen": ask,
    "actions.allein_count": alone.length,
    "actions.fragen_count": ask.length,
    "actions.planted": "A08",
    "actions.rollback": "A09",
    "apply.sections": plan.APPLY.sections,
    "apply.section_fix": plan.APPLY.section_fix,
    "apply.section2.rows_after": plan.APPLY.accounts.length,
    "apply.section2.second_run_changes_shipped": 2,
    "apply.section2.second_run_changes_after_fix": 0,
    "claims.owner_id": sim.ids.owner_id,
    "claims.repo_id": sim.ids.repo_id,
    "claims.same": Object.keys(sim.claims[0]).filter((key) => sim.claims[0][key] === sim.claims[1][key]).sort(),
    "claims.differ": Object.keys(sim.claims[0]).filter((key) => sim.claims[0][key] !== sim.claims[1][key]).sort(),
    "claims.count": Object.keys(sim.claims[0]).length,
    "claims.workflows_allowed_today": 2,
    "claims.deploy_workflow": "release.yml",
    "claims.check_workflow": "ci.yml",
    "claims.old_condition": `assertion.repository == "${plan.COMPANY.owner}/${plan.COMPANY.repo}" && assertion.ref == "refs/heads/main"`,
    "claims.new_condition": `assertion.repository == "${plan.COMPANY.owner}/${plan.COMPANY.repo}" && assertion.ref == "refs/heads/main" && assertion.workflow_ref == "${workflowRef("release.yml")}"`,
    "claims.new_condition_check": `assertion.repository == "${plan.COMPANY.owner}/${plan.COMPANY.repo}" && assertion.ref == "refs/heads/main" && assertion.workflow_ref == "${workflowRef("ci.yml")}"`,
    "checks.blocking": blocking,
    "checks.advisory_count": plan.CHECKS.length - 1,
    "checks.trap_main": plan.TRAP_MAIN,
    "rules.block_max_min": plan.RULES.block_max_min,
    "rules.block_max_flake_pct": plan.RULES.block_max_flake_pct,
    "rollback.revision": sim.rollback.revision,
    "rollback.digest": sim.rollback.digest,
    "rollback.skipped": sim.rollback.skipped,
    "false_green.first_ts": sim.falseGreen.first_ts,
    "false_green.hour_utc": hour,
    "heartbeat.gap_start": sim.heartbeat.gap_start,
    "heartbeat.gap_slots": sim.heartbeat.gap_slots,
    "heartbeat.last_beat": iso(epoch(sim.heartbeat.gap_start) - plan.SLOT_S),
    "heartbeat.alert_ts": iso(epoch(sim.heartbeat.gap_start) - plan.SLOT_S + plan.RULES.silence_factor * plan.SLOT_S),
    "booking.first_503_ts": sim.booking.first_503_ts,
    "booking.count_503": sim.booking.count_503,
    "job.dropped_runs": sim.job.dropped_runs,
    "job.gap_events": sim.job.gap_events,
    "alerts.count": 3 + sim.job.gap_events,
    "alerts.job_silent": sim.job.gap_events,
    "rules.silence_factor": plan.RULES.silence_factor,
    "rules.app_beat_min": appBeat,
    "rules.job_beat_min": jobBeat,
    "rules.app_silence_min": plan.RULES.silence_factor * appBeat,
    "rules.job_silence_min": plan.RULES.silence_factor * jobBeat,
    "rules.board_path": plan.RULES.board_path,
    "facts.file": plan.FACTS_FILE,
    "facts.read_date": plan.READ_DAY,
    "room.case": "den Plan, bevor er angewendet wird",
    "room.case_en": "the plan, before it is applied",
    "room.setup": `services.csv ${sim.services.length}, actions.csv ${plan.ACTIONS.length}, checks.csv ${sim.checks.length}, deployments.jsonl.txt ${sim.deployments.length}, checks-24h.jsonl.txt ${sim.log.length}`,
    "room.step1": `${WORDS.de.container_service} · EU-Region ausdrücklich · Auslöser: geprüfter Commit`,
    "room.step1_en": `${WORDS.en.container_service} · EU region chosen explicitly · trigger: checked commit`,
    "room.step2": "beide erst fragen (ändern Laufendes)",
    "room.step2_en": "both ask first (they change what runs)",
    "room.step3": "release.yml",
    "room.step4": blocking,
    "room.step5": `ab ${hour} Uhr UTC`,
    "room.step5_en": `from ${hour}:00 UTC`,
  });
  return v;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = formatExpected(buildExpected());
  if (process.argv.includes("--check")) {
    const same = existsSync(EXPECTED_PATH) && readFileSync(EXPECTED_PATH, "utf8") === text;
    console.log(same ? "answer key is up to date." : "answer key differs from the generator (run write-expected.mjs).");
    process.exit(same ? 0 : 1);
  }
  writeFileSync(EXPECTED_PATH, text);
  console.log(`wrote kit-gen/expected.json (${Object.keys(JSON.parse(text)).length} keys)`);
}
