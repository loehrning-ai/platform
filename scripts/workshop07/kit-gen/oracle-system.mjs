/**
 * The answer key of the daily system (round 4): data health of the digest and the meeting notes. Pure:
 * analyseSystem(files, values) takes the twelve CSV texts and the case key of oracle.mjs and returns the new flat keys
 * {health.*, notes.*}. They are appended after the case keys, so no existing key moves to another line.
 * The kit's own tools write the samples (tools/daily_digest.py); recount.mjs and tools/check_kit.py count again.
 */
import { parseCsvObjects } from "./csv.mjs";
import { dayNumber, isoOf, TABLES } from "./oracle.mjs";
import { formatDay } from "./placeholders.mjs";
import { HEALTH, HEALTH_SAMPLES, NOTES, RULES } from "./plan.mjs";

const DAILY = {
  orders: (r) => r.created_at.slice(0, 10),
  web_funnel_daily: (r) => r.date,
  meta_ads_daily: (r) => r.date,
  google_ads_daily: (r) => r.date,
  payments_hourly: (r) => r.date,
  stock_daily: (r) => r.date,
};
const EVENT = { shipments: (r) => r.shipped_on, tickets: (r) => r.created_at.slice(0, 10) };
const COUNT_TABLES = ["orders", "order_lines", "products"];
export const EXIT = { calm: 0, failed: 1, flagged: 2, data: 3 };

/** The status of each of the twelve tables on the morning of `asofIso`, after leaving out `skip` and the rows from `stop`. */
export function healthAt(t, asofIso, { skip = [], stop = null } = {}) {
  const asof = dayNumber(asofIso);
  const status = {};
  const yesterdayRows = {};
  for (const table of TABLES) {
    if (skip.includes(table)) {
      status[table] = "missing";
      continue;
    }
    const dayOf = DAILY[table] ?? EVENT[table];
    let rows = t[table];
    if (stop && stop.table === table) rows = rows.filter((row) => dayOf(row) < stop.from);
    if (!dayOf) {
      status[table] = rows.length ? "ok" : "missing";
      continue;
    }
    const counts = new Map();
    for (const row of rows) {
      const d = dayNumber(dayOf(row));
      if (d < asof) counts.set(d, (counts.get(d) ?? 0) + 1);
    }
    yesterdayRows[table] = counts.get(asof - 1) ?? 0;
    if (counts.size === 0) {
      status[table] = "missing";
      continue;
    }
    const last = Math.max(...counts.keys());
    const allowed = HEALTH.max_age_days[table] ?? HEALTH.default_max_age_days;
    if (last < asof - allowed) {
      status[table] = "late";
      continue;
    }
    status[table] = "ok";
    if (DAILY[table]) {
      const usual = [1, 2, 3, 4].reduce((s, k) => s + (counts.get(asof - 1 - 7 * k) ?? 0), 0) / 4;
      const enough = asof - 1 - 7 * RULES.baseline_weeks >= Math.min(...counts.keys()) && usual >= RULES.volume_min_rows;
      if (enough && yesterdayRows[table] / usual < 1 - RULES.volume_pct / 100) status[table] = "thin";
    }
  }
  const of = (s) => TABLES.filter((table) => status[table] === s);
  const dailyMissing = Object.keys(DAILY).filter((table) => status[table] === "missing" || !yesterdayRows[table]);
  const noVerdict = COUNT_TABLES.some((table) => status[table] === "missing") || dailyMissing.includes("orders") || 2 * dailyMissing.length > Object.keys(DAILY).length;
  return { status, missing: of("missing"), late: of("late"), thin: of("thin"), fresh: TABLES.length - of("missing").length - of("late").length, noVerdict };
}

function judged(health, flagged) {
  const troubled = [...health.missing, ...health.late];
  const uncertain = HEALTH.flag_needs.some((table) => troubled.includes(table)) ? flagged : [];
  const exit = health.noVerdict || troubled.length ? EXIT.data : flagged.length ? EXIT.flagged : EXIT.calm;
  return { uncertain, exit };
}

export function analyseSystem(files, values) {
  const t = Object.fromEntries(TABLES.map((name) => [name, parseCsvObjects(files[`${name}.csv`])]));
  const out = {};
  const put = (key, value) => {
    out[key] = value;
  };

  /* ── Data health: the first section of every digest ─────────────────────────────────────────────── */
  const main = values["digest.de_first_flag_asof"];
  const [calm] = values["digest.sample_dates"];
  const mainHealth = healthAt(t, main);
  const calmHealth = healthAt(t, calm);
  put("health.sources", TABLES.length);
  put("health.flag_needs", HEALTH.flag_needs);
  put("health.max_age_default_days", HEALTH.default_max_age_days);
  put("health.max_age_shipments_days", HEALTH.max_age_days.shipments);
  put("health.main.asof", main);
  put("health.main.fresh", mainHealth.fresh);
  put("health.main.missing", mainHealth.missing.length);
  put("health.main.late", mainHealth.late.length);
  put("health.main.exit", judged(mainHealth, values[`digest.flagged.${main}`]).exit);
  put("health.calm.asof", calm);
  put("health.calm.fresh", calmHealth.fresh);
  put("health.calm.exit", judged(calmHealth, values[`digest.flagged.${calm}`]).exit);
  put("health.exit.calm", EXIT.calm);
  put("health.exit.failed", EXIT.failed);
  put("health.exit.flagged", EXIT.flagged);
  put("health.exit.data", EXIT.data);
  put("health.samples", Object.values(HEALTH_SAMPLES).map((sample) => sample.id));
  for (const [name, sample] of Object.entries(HEALTH_SAMPLES)) {
    if (!sample.id.startsWith(`${main}-`)) throw new Error(`health sample ${sample.id} is not written on ${main}`);
    if ([...sample.skip, sample.stop?.table].some((table) => COUNT_TABLES.includes(table))) throw new Error(`health sample ${sample.id} touches a table the count needs`);
    const health = healthAt(t, main, sample);
    const flagged = values[`digest.flagged.${main}`];
    const { uncertain, exit } = judged(health, flagged);
    put(`health.${name}.sample`, sample.id);
    put(`health.${name}.tables`, health.missing);
    if (sample.stop) {
      const kept = t[sample.stop.table].map(DAILY[sample.stop.table]).filter((day) => day < sample.stop.from).sort();
      put(`health.${name}.late_table`, sample.stop.table);
      put(`health.${name}.stop`, sample.stop.from);
      put(`health.${name}.last_day`, kept[kept.length - 1]);
    }
    put(`health.${name}.fresh`, health.fresh);
    put(`health.${name}.missing`, health.missing.length);
    put(`health.${name}.late`, health.late.length);
    put(`health.${name}.flagged`, flagged);
    put(`health.${name}.uncertain`, uncertain);
    put(`health.${name}.exit`, exit);
  }

  /* ── The meeting notes ─────────────────────────────────────────────────────────────────────────── */
  const dateOf = (file) => /notes\/(\d{4}-\d{2}-\d{2})-/.exec(NOTES.files[file])[1];
  const courierRow = (country, from) => t.courier_services.find((r) => r.country === country && r.weight_band === "over_2kg" && r.valid_from === from);
  const de = courierRow("DE", values["courier.de_heavy_valid_from"]);
  const at = courierRow("AT", values["prediction.at_valid_from"]);
  const oldRow = (country, row) => t.courier_services.find((r) => r.country === country && r.weight_band === "over_2kg" && r.valid_to === isoOf(dayNumber(row.valid_from) - 1));
  const atOld = oldRow("AT", at);
  const deOld = oldRow("DE", de);
  const deploy = t.change_log.find((r) => r.source === "deploy" && /checkout/.test(r.text));
  const meta = t.change_log.find((r) => r.source === "meta_ads");
  const decision = dateOf(NOTES.decision.file);
  if (!(decision < de.valid_from && decision < at.valid_from)) throw new Error("the decision meeting must come before both courier changes");
  if (dateOf("tech") !== deploy.changed_at.slice(0, 10) || dateOf("marketing") !== meta.changed_at.slice(0, 10)) throw new Error("the notes and the change log disagree on a date");
  if (!(dateOf(NOTES.consensus.file) > values["problem.first_low_day"])) throw new Error("the wrong consensus must come after the first low day");

  // What the team could count on the day of the meeting: heavy parcels a day in the four weeks before, times the saving.
  const product = new Map(t.products.map((p) => [p.product_id, Number(p.weight_g)]));
  const grams = new Map();
  for (const line of t.order_lines) grams.set(line.order_id, (grams.get(line.order_id) ?? 0) + product.get(line.product_id) * Number(line.qty));
  const to = dayNumber(decision);
  const from = to - NOTES.saving_window_days;
  const heavy = { DE: 0, AT: 0 };
  for (const o of t.orders) {
    const d = dayNumber(o.created_at.slice(0, 10));
    if (d >= from && d < to && o.country in heavy && grams.get(o.order_id) > RULES.weight_split_g) heavy[o.country] += 1;
  }
  const cents = (row) => Math.round(Number(row.cost_eur) * 100);
  const savingPerDay = ((heavy.DE * (cents(deOld) - cents(de)) + heavy.AT * (cents(atOld) - cents(at))) / NOTES.saving_window_days) / 100;

  put("notes.meetings", Object.keys(NOTES.files).length);
  put("notes.files", Object.values(NOTES.files));
  put("notes.decision_date", decision);
  put("notes.decision_file", NOTES.files[NOTES.decision.file]);
  put("notes.decision_line_id", NOTES.decision.line);
  put("notes.decision_role", NOTES.decision.role);
  put("notes.decision_quote", NOTES.quotes.decision.de(formatDay(de.valid_from, "de"), formatDay(at.valid_from, "de")));
  put("notes.decision_quote_en", NOTES.quotes.decision.en(formatDay(de.valid_from, "en"), formatDay(at.valid_from, "en")));
  put("notes.decision_lead_days", dayNumber(de.valid_from) - dayNumber(decision));
  put("notes.planned_saving_eur_per_day", Math.round(savingPerDay));
  put("notes.at_heavy_cost_before_eur", atOld.cost_eur);
  put("notes.at_heavy_cost_after_eur", at.cost_eur);
  put("notes.at_heavy_cost_saving_eur", ((cents(atOld) - cents(at)) / 100).toFixed(2));
  put("notes.tech_date", dateOf("tech"));
  put("notes.tech_deploy_time", deploy.changed_at.slice(11, 16));
  put("notes.marketing_date", dateOf("marketing"));
  put("notes.meta_budget_cut_pct", Number(/minus (\d+) percent/.exec(meta.text)[1]));
  put("notes.wrong_consensus_date", dateOf(NOTES.consensus.file));
  put("notes.wrong_consensus_file", NOTES.files[NOTES.consensus.file]);
  put("notes.wrong_consensus_line_id", NOTES.consensus.line);
  put("notes.wrong_consensus_quote", NOTES.quotes.consensus.de(formatDay(deploy.changed_at, "de")));
  put("notes.wrong_consensus_quote_en", NOTES.quotes.consensus.en(formatDay(deploy.changed_at, "en")));
  return out;
}
