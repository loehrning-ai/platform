#!/usr/bin/env node
/**
 * Writes the answer key of Workshop 09: kit-gen/expected.json (both editions ship it as answers/expected.json).
 *
 *   node scripts/workshop09/kit-gen/write-expected.mjs            writes kit-gen/expected.json
 *   node scripts/workshop09/kit-gen/write-expected.mjs --check    writes nothing, exits 1 when it differs
 *
 * The values come from the generator's own truth (generate.mjs simulate) and from plan.mjs; the independent recount
 * (recount.mjs) re-derives every counted number from the shipped files and fails on any difference.
 * One key per line, flat dotted keys, so "Zeile N" on a slide is stable (expected-io.mjs). Money is a string with two
 * decimals ("24.39"), so {{key|num}} and {{key|eur}} keep the second decimal.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatExpected } from "./expected-io.mjs";
import { daysBetween, euros, renderAll, simulate } from "./generate.mjs";
import * as plan from "./plan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const EXPECTED_PATH = path.join(HERE, "expected.json");
const sha = (text) => createHash("sha256").update(text).digest("hex");
const byName = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** The number of files in one kit folder, fixed by design and asserted by verify-kit against the built zip. */
export const KIT_FILE_COUNT = 23;
/** The files a person uploads to the Claude project: everything in workspace/. */
export const CHAT_FILES = 9;
/** The prompts: five steps and one for the reader's own apps. */
export const PROMPT_COUNT = 6;

/** The hash keys of the generated files. */
export const HASH_KEYS = {
  "workspace/bill.csv": "bill",
  "workspace/usage.csv": "usage",
  "workspace/inventory.json": "inventory",
  "workspace/actions.csv": "actions",
  "workspace/steps-shuffled.txt": "steps",
  "workspace/live-config.json": "live_config",
  "workspace/repo-config.json": "repo_config",
  "workspace/heartbeat.csv": "heartbeat",
  "answers/order.txt": "order",
};

/** The fields in which the two configurations differ, by design (a test pins that the files show exactly these). */
const DRIFT_FIELDS = ["apps", "created_at", "description", "label", "notes", "steps[0].file", "updated_by"];

export function buildExpected(seed = plan.SEED) {
  const sim = simulate(seed);
  const files = renderAll(seed);
  const a = sim.byApp;
  const P = plan.PLANTED.app;
  const planted = a[P];
  const second = a[sim.ranked[1]];
  const busiest = a[sim.busiest];
  const appNames = plan.APPS.map((x) => x.app).sort(byName);
  const ringIds = (ring) => plan.ACTIONS.filter((x) => x.ring === ring).map((x) => sim.actionId[x.key]).sort(byName);
  const person = plan.ACTIONS.filter((x) => x.person).map((x) => sim.actionId[x.key]).sort(byName);
  const alone = plan.ACTIONS.filter((x) => !x.person).map((x) => sim.actionId[x.key]).sort(byName);
  const sid = (key) => sim.stepId[key];
  const nights = daysBetween(plan.NIGHTLY.first_night, plan.NIGHTLY.last_night);
  const red = nights.filter((night) => night > plan.NIGHTLY.repo_change_file);
  const matter = DRIFT_FIELDS.filter((field) => plan.DRIFT_MATTERS.includes(field));
  const noise = DRIFT_FIELDS.filter((field) => !plan.DRIFT_MATTERS.includes(field));
  const keep = appNames.filter((app) => app !== plan.DECISION.close && app !== plan.DECISION.pause);
  const perMapDe = euros(planted.perActive).replace(".", ",");
  const afterDe = euros(sim.afterPauseCents).replace(".", ",");

  const v = {
    "kit.file_count": KIT_FILE_COUNT,
    "kit.chat_files": CHAT_FILES,
    "kit.app_count": plan.APPS.length,
    "kit.action_count": plan.ACTIONS.length,
    "kit.step_count": plan.STEPS.length,
    "kit.prompt_count": PROMPT_COUNT,
    "data.seed": seed,
    "data.seed_from": plan.SEED_SEARCH.from,
    "data.seed_to": plan.SEED_SEARCH.to,
    "data.seed_fits": plan.SEED_SEARCH.fits.length,
    "data.bill_month": plan.BILL_MONTH,
    "data.inventory_day": plan.INVENTORY_DAY,
    "rows.bill": sim.bill.length,
    "rows.usage": sim.apps.length,
    "rows.inventory": plan.APPS.length,
    "rows.actions": plan.ACTIONS.length,
    "rows.steps": plan.STEPS.length,
    "rows.heartbeat": nights.length,
  };
  for (const [file, key] of Object.entries(HASH_KEYS)) v[`hash.${key}`] = sha(files.get(file));
  Object.assign(v, {
    "planted.company": plan.COMPANY.name,
    "planted.app": P,
    "planted.cname": plan.PLANTED.cname,
    "planted.target": plan.PLANTED.target,
    "planted.ttl": plan.PLANTED.ttl,
    "planted.contract_end": plan.PLANTED.contract_end,
    "planted.job": plan.PLANTED.job,
    "planted.token": plan.PLANTED.token,
    "cost.top_app": sim.ranked[0],
    "cost.second_app": sim.ranked[1],
    "cost.busiest_app": sim.busiest,
    "cost.ranking": sim.ranked,
    "cost.messeplaner_total": euros(planted.total),
    "cost.messeplaner_per_map": euros(planted.perActive),
    "cost.messeplaner_per_account": euros(planted.perAccount),
    "cost.second_per_map": euros(second.perActive),
    "cost.busiest_total": euros(busiest.total),
    "cost.busiest_per_map": euros(busiest.perActive),
    "cost.messeplaner_share_of_busiest_pct": Math.round((planted.total * 100) / busiest.total),
    "cost.fixed_total": euros(sim.fixedCents),
    "cost.variable_total": euros(sim.variableCents),
    "cost.bill_total": euros(sim.fixedCents + sim.variableCents),
    "cost.seats_total": euros(sim.seatsCents),
    "cost.seat_count": plan.SEATS.length,
    "cost.seat_price": euros(plan.PRICE.seat_cents),
    "cost.db_project_price": euros(plan.PRICE.db_project_cents),
    "cost.db_project_count": plan.APPS.filter((x) => x.own_db).length + 1,
    "cost.shared_db": euros(plan.PRICE.db_project_cents),
  });
  for (const app of appNames) {
    v[`cost.total.${app}`] = euros(a[app].total);
    v[`cost.per_map.${app}`] = euros(a[app].perActive);
    v[`cost.per_account.${app}`] = euros(a[app].perAccount);
  }
  for (const app of appNames) {
    v[`usage.accounts.${app}`] = a[app].accounts;
    v[`usage.active.${app}`] = a[app].active;
  }
  Object.assign(v, {
    "usage.messeplaner_active": planted.active,
    "usage.messeplaner_accounts": planted.accounts,
    "messeplaner.after_pause_eur": euros(sim.afterPauseCents),
    "messeplaner.after_pause_lines": sim.afterPauseLines,
    "messeplaner.pause_saves_eur": euros(planted.total - sim.afterPauseCents),
    "messeplaner.mails": Number(planted.lines.find((line) => line.kind === "mail").menge),
    "messeplaner.contract_end": plan.PLANTED.contract_end,
    "decision.keep": keep,
    "decision.keep_count": keep.length,
    "decision.pause": plan.DECISION.pause,
    "decision.close": plan.DECISION.close,
    "actions.read": ringIds("read"),
    "actions.reversible": ringIds("reversible"),
    "actions.delete": ringIds("delete"),
    "actions.access": ringIds("access"),
    "actions.read_count": ringIds("read").length,
    "actions.reversible_count": ringIds("reversible").length,
    "actions.delete_count": ringIds("delete").length,
    "actions.access_count": ringIds("access").length,
    "actions.person": person,
    "actions.alone": alone,
    "actions.person_count": person.length,
    "actions.alone_count": alone.length,
    "actions.trap": sim.actionId[plan.ACTION_TRAP],
    "actions.cname": sim.actionId.cname_out,
  });
  for (const action of plan.ACTIONS) v[`actions.id.${action.key}`] = sim.actionId[action.key];
  Object.assign(v, {
    "order.precedence": plan.PRECEDENCE.map(([before, after]) => `${sid(before)}<${sid(after)}`),
    "order.rule_count": plan.PRECEDENCE.length,
    "order.example": plan.STEPS.map((s) => sid(s.key)),
    "order.dns_first": true,
    "order.cname_id": sid("cname_out"),
    "order.web_delete_id": sid("delete_web"),
    "order.db_delete_id": sid("delete_db"),
  });
  for (const step of plan.STEPS) v[`order.id.${step.key}`] = sid(step.key);
  Object.assign(v, {
    "rollback.marked": plan.STEPS.filter((s) => s.way_back).map((s) => sid(s.key)),
    "rollback.marked_count": plan.STEPS.filter((s) => s.way_back).length,
    "rollback.none": sid(plan.NO_WAY_BACK),
    "drift.total": DRIFT_FIELDS.length,
    "drift.matter": matter.length,
    "drift.matter_fields": matter,
    "drift.noise_fields": noise,
    "drift.extra_app": P,
    "drift.live_file": plan.NIGHTLY.live_file,
    "drift.repo_file": plan.NIGHTLY.repo_file,
    "drift.repo_change_apps": plan.NIGHTLY.repo_change_apps,
    "drift.repo_change_file": plan.NIGHTLY.repo_change_file,
    "drift.nights": nights.length,
    "drift.first_red": red[0],
    "drift.red_nights": red.length,
    "drift.reports_sent": nights.length,
    "facts.file": plan.FACTS_FILE,
    "facts.read_date": plan.READ_DAY,
    "room.case": "DNS-Eintrag zuerst",
    "room.case_en": "the DNS record first",
    "room.setup": `${CHAT_FILES} Dateien`,
    "room.setup_en": `${CHAT_FILES} files`,
    "room.step1": `${P} · ${perMapDe} EUR pro aktiver Person`,
    "room.step1_en": `${P} · ${euros(planted.perActive)} EUR per active person`,
    "room.step2": `${afterDe} EUR laufen weiter`,
    "room.step2_en": `${euros(sim.afterPauseCents)} EUR keeps running`,
    "room.step3": `${sim.actionId[plan.ACTION_TRAP]} Export: lesen, aber eine Person`,
    "room.step3_en": `${sim.actionId[plan.ACTION_TRAP]} export: read, but a person`,
    "room.step4": "CNAME entfernen kommt zuerst",
    "room.step4_en": "removing the CNAME comes first",
    "room.step5": `${matter.length} von ${DRIFT_FIELDS.length}`,
    "room.step5_en": `${matter.length} of ${DRIFT_FIELDS.length}`,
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
