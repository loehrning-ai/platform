/**
 * The answer key of Workshop 07: every number of expected.json computed from the twelve CSV files.
 * Pure: analyse({file name: csv text}) returns a flat object {dotted key: value}. The kit's rules come
 * from plan.mjs. The independent second count is recount.mjs; the third count is the kit's own SQL.
 */
import { createHash } from "node:crypto";
import { parseCsvObjects } from "./csv.mjs";
import { EVENTS, PLANTED, RULES, SEED, SEED_SEARCH, SUSPECTS, WHYS } from "./plan.mjs";

const DAY = 86_400_000;
export const dayNumber = (iso) => Math.round(Date.parse(`${iso}T00:00:00Z`) / DAY);
export const isoOf = (n) => new Date(n * DAY).toISOString().slice(0, 10);
const round1 = (x) => Math.round(x * 10) / 10 + 0;
const round0 = (x) => Math.round(x) + 0;
const pctChange = (base, after) => round1(((after - base) / base) * 100);
const sum = (list) => list.reduce((s, v) => s + v, 0);
const mean = (list) => sum(list) / list.length;

export const TABLES = [
  "products", "orders", "order_lines", "web_funnel_daily", "meta_ads_daily", "google_ads_daily",
  "payments_hourly", "stock_daily", "courier_services", "shipments", "tickets", "change_log",
];
export const SAMPLE_DATES = ["2026-10-20", "2026-11-04", "2026-11-11"];

function load(files) {
  const table = (name) => parseCsvObjects(files[`${name}.csv`]);
  return Object.fromEntries(TABLES.map((name) => [name, table(name)]));
}

export function analyse(files) {
  const t = load(files);
  const out = {};
  const put = (key, value) => {
    out[key] = value;
  };

  /* ── Basics ──────────────────────────────────────────────────────────────────────────────────── */
  const dates = t.web_funnel_daily.map((r) => r.date).sort();
  const firstDay = dayNumber(dates[0]);
  const lastDay = dayNumber(dates[dates.length - 1]);
  put("kit.table_count", TABLES.length);
  put("kit.data_files", TABLES.length + 1);
  put("data.first_day", isoOf(firstDay));
  put("data.last_day", isoOf(lastDay));
  put("data.days", lastDay - firstDay + 1);
  put("data.seed", SEED);
  put("data.seed_range", `${SEED_SEARCH.from} to ${SEED_SEARCH.to}`);
  put("data.seed_fits", SEED_SEARCH.fits.length);
  for (const name of TABLES) put(`rows.${name}`, t[name].length);
  for (const [key, value] of Object.entries(RULES)) put(`rules.${key}`, value);

  const product = new Map(t.products.map((p) => [p.product_id, { ...p, weight: Number(p.weight_g) }]));
  const linesOf = new Map();
  for (const line of t.order_lines) {
    if (!linesOf.has(line.order_id)) linesOf.set(line.order_id, []);
    linesOf.get(line.order_id).push({ product: line.product_id, qty: Number(line.qty) });
  }
  const orders = t.orders.map((o) => {
    const lines = linesOf.get(o.order_id) ?? [];
    const weight = sum(lines.map((l) => product.get(l.product).weight * l.qty));
    return {
      id: o.order_id, day: dayNumber(o.created_at.slice(0, 10)), hour: Number(o.created_at.slice(11, 13)),
      country: o.country, device: o.device, source: o.source, total: Number(o.total_eur),
      band: weight > RULES.weight_split_g ? "over_2kg" : "up_to_2kg",
      groups: new Set(lines.map((l) => product.get(l.product).group)),
      products: new Set(lines.map((l) => l.product)),
    };
  });

  /** Orders per day for a filter, as a Map day -> count. */
  const series = (filter) => {
    const counts = new Map();
    for (const o of orders) if (filter(o)) counts.set(o.day, (counts.get(o.day) ?? 0) + 1);
    return counts;
  };
  const at = (counts, d) => counts.get(d) ?? 0;
  const baselineOf = (counts, d) => mean([1, 2, 3, 4].map((k) => at(counts, d - 7 * k)));
  const firstLow = (counts) => {
    for (let d = firstDay + 7 * RULES.baseline_weeks; d <= lastDay; d += 1) {
      if (at(counts, d) < (RULES.low_day_pct / 100) * baselineOf(counts, d)) return d;
    }
    return null;
  };
  const total = (counts, from, to) => {
    let s = 0;
    for (let d = from; d <= to; d += 1) s += at(counts, d);
    return s;
  };
  const perDay = (counts, from, to) => total(counts, from, to) / (to - from + 1);
  const windows = (pivot) => ({ baseFrom: pivot - 7 * RULES.baseline_weeks, baseTo: pivot - 1, afterFrom: pivot, afterTo: lastDay });

  const all = (country, band) => series((o) => o.country === country && (band === undefined || o.band === band));
  const de = all("DE");
  const nl = all("NL");
  const at_ = all("AT");

  /* ── Step 1: problem and is / is not ────────────────────────────────────────────────────────── */
  const fld = firstLow(de);
  const w = windows(fld);
  const afterDays = w.afterTo - w.afterFrom + 1;
  const deBase = perDay(de, w.baseFrom, w.baseTo);
  const deAfter = perDay(de, w.afterFrom, w.afterTo);
  put("problem.first_low_day", isoOf(fld));
  put("problem.de_per_day_base", round1(deBase));
  put("problem.de_per_day_after", round1(deAfter));
  put("problem.de_drop_pct", round1(((deBase - deAfter) / deBase) * 100));
  put("problem.de_lost_orders", round0(deBase * afterDays - total(de, w.afterFrom, w.afterTo)));
  put("problem.nl_per_day_base", round1(perDay(nl, w.baseFrom, w.baseTo)));
  put("problem.nl_per_day_after", round1(perDay(nl, w.afterFrom, w.afterTo)));
  put("problem.nl_change_pct", pctChange(perDay(nl, w.baseFrom, w.baseTo), perDay(nl, w.afterFrom, w.afterTo)));

  const changeOf = (filter, win = w) => pctChange(perDay(series(filter), win.baseFrom, win.baseTo), perDay(series(filter), win.afterFrom, win.afterTo));
  const deDevice = {};
  for (const device of ["mobile", "desktop", "tablet"]) {
    deDevice[device] = changeOf((o) => o.country === "DE" && o.device === device);
    put(`isnot.device_change_pct.${device}`, deDevice[device]);
  }
  put("isnot.device", Object.values(deDevice).every((v) => v <= -10) ? "all" : "some");
  const deSource = {};
  for (const source of ["meta", "google", "organic", "direct", "email"]) {
    deSource[source] = changeOf((o) => o.country === "DE" && o.source === source);
    put(`isnot.source_change_pct.${source}`, deSource[source]);
  }
  put("isnot.source", Object.values(deSource).every((v) => v <= -10) ? "all" : "some");
  const groups = ["boots", "tents", "packs", "jackets", "poles", "socks"];
  const groupChange = {};
  for (const group of groups) {
    groupChange[group] = changeOf((o) => o.country === "DE" && o.groups.has(group));
    put(`isnot.group_change_pct.${group}`, groupChange[group]);
  }
  const trekking = changeOf((o) => o.country === "DE" && (o.products.has("P09") || o.products.has("P10")));
  const daypack = changeOf((o) => o.country === "DE" && (o.products.has("P07") || o.products.has("P08")));
  put("isnot.packs_trekking_change_pct", trekking);
  put("isnot.packs_daypack_change_pct", daypack);
  put("isnot.groups_down", groups.filter((g) => g !== "packs" && groupChange[g] <= RULES.down_pct));
  put("isnot.groups_level", groups.filter((g) => g !== "packs" && groupChange[g] >= RULES.level_pct));
  put("isnot.packs", trekking <= RULES.down_pct && daypack >= RULES.level_pct ? "split" : "other");

  /* ── Step 2: changes ─────────────────────────────────────────────────────────────────────────── */
  const log = t.change_log.map((r) => ({ ...r, day: dayNumber(r.changed_at.slice(0, 10)) }));
  const relevant = (r) => r.scope === "DE" || r.scope === "all";
  const first = log.filter((r) => relevant(r) && r.day >= fld).sort((a, b) => (a.changed_at < b.changed_at ? -1 : 1))[0];
  put("log.entries", log.length);
  put("log.de_or_all_in_window_before", log.filter((r) => relevant(r) && r.day >= fld - RULES.change_window_days && r.day <= fld - 1).length);
  put("log.first_after", isoOf(first.day));
  put("log.first_after_source", first.source);
  put("log.courier_rows", log.filter((r) => /courier/i.test(`${r.source} ${r.text}`)).length);

  /* ── Step 3: suspects ────────────────────────────────────────────────────────────────────────── */
  const deployRow = log.find((r) => r.source === "deploy" && /checkout/.test(r.text));
  const metaRow = log.find((r) => r.source === "meta_ads");
  const paymentRow = log.find((r) => r.source === "payment");
  put("suspects.deploy_date", isoOf(deployRow.day));
  put("suspects.meta_date", isoOf(metaRow.day));
  put("suspects.payment_date", isoOf(paymentRow.day));
  put("hyp.count", SUSPECTS.length);
  put("hyp.deploy.refuter", `the drop starts before ${isoOf(deployRow.day)} and NL does not fall`);
  put("hyp.meta.refuter", "DE light parcels fall much less than heavy ones");
  put("hyp.payment.refuter", `the drop lasts beyond ${isoOf(paymentRow.day)}`);
  put("hyp.goods_demand.refuter", `DE carts fall by less than ${-RULES.fall_pct} percent and no heavy item is out of stock`);
  put("hyp.delivery.refuter", "DE over-2-kg orders do not change at valid_from");

  /* ── Step 4: tests, Pareto, join ─────────────────────────────────────────────────────────────── */
  const deHeavy = all("DE", "over_2kg");
  const deLight = all("DE", "up_to_2kg");
  const heavyBase = perDay(deHeavy, w.baseFrom, w.baseTo);
  const heavyAfter = perDay(deHeavy, w.afterFrom, w.afterTo);
  const lightBase = perDay(deLight, w.baseFrom, w.baseTo);
  const lightAfter = perDay(deLight, w.afterFrom, w.afterTo);
  const lostOf = (counts) => {
    let lost = 0;
    for (let d = w.afterFrom; d <= w.afterTo; d += 1) {
      const sameWeekday = [0, 1, 2, 3].map((k) => at(counts, d - 7 * (Math.floor((d - w.afterFrom) / 7) + 1 + k)));
      lost += mean(sameWeekday) - at(counts, d);
    }
    return lost;
  };
  const segments = [["DE", "over_2kg", deHeavy], ["DE", "up_to_2kg", deLight], ["NL", "over_2kg", all("NL", "over_2kg")], ["NL", "up_to_2kg", all("NL", "up_to_2kg")]];
  const lost = segments.map(([country, band, counts]) => ({ name: `${country} ${band}`, lost: lostOf(counts) }));
  const positive = sum(lost.map((s) => Math.max(0, s.lost)));
  const ranked = [...lost].sort((a, b) => b.lost - a.lost);
  for (const s of lost) put(`pareto.${s.name.toLowerCase().replace(" ", "_")}_lost`, round1(s.lost));
  put("pareto.top_segment", ranked[0].name);
  put("pareto.top_share_pct", round1((Math.max(0, ranked[0].lost) / positive) * 100));
  put("pareto.second_segment", ranked[1].name);
  put("pareto.second_share_pct", round1((Math.max(0, ranked[1].lost) / positive) * 100));
  const deLoss = lost[0].lost + lost[1].lost;

  const paymentDay = paymentRow.day;
  const hourOf = (from, to) => (o) => o.country === "DE" && o.hour >= from && o.hour <= to;
  const outageActual = orders.filter((o) => o.day === paymentDay && hourOf(EVENTS.payment_from_hour, EVENTS.payment_to_hour)(o)).length;
  const outageExpected = mean([1, 2, 3, 4].map((k) => orders.filter((o) => o.day === paymentDay - 7 * k && hourOf(EVENTS.payment_from_hour, EVENTS.payment_to_hour)(o)).length));
  const paymentLost = Math.max(0, outageExpected - outageActual);
  const afterOutage = perDay(de, paymentDay + 1, lastDay);

  const funnelDe = t.web_funnel_daily.filter((r) => r.country === "DE").map((r) => ({ day: dayNumber(r.date), carts: Number(r.carts), ship: Number(r.shipping_step), pay: Number(r.payment_step), sessions: Number(r.sessions), source: r.source }));
  const fsum = (from, to, key) => sum(funnelDe.filter((r) => r.day >= from && r.day <= to).map((r) => r[key]));
  const cartsChange = pctChange(fsum(w.baseFrom, w.baseTo, "carts") / 28, fsum(w.afterFrom, w.afterTo, "carts") / afterDays);
  const passBase = (fsum(w.baseFrom, w.baseTo, "pay") / fsum(w.baseFrom, w.baseTo, "ship")) * 100;
  const passAfter = (fsum(w.afterFrom, w.afterTo, "pay") / fsum(w.afterFrom, w.afterTo, "ship")) * 100;
  const heavyIds = [...product.values()].filter((p) => p.weight > RULES.weight_split_g).map((p) => p.product_id);
  const stockouts = t.stock_daily.filter((r) => heavyIds.includes(r.product_id) && Number(r.on_hand) === 0).length;
  const heavyMin = Math.min(...t.stock_daily.filter((r) => heavyIds.includes(r.product_id)).map((r) => Number(r.on_hand)));
  const nlChange = pctChange(perDay(nl, w.baseFrom, w.baseTo), perDay(nl, w.afterFrom, w.afterTo));
  const heavyChange = pctChange(heavyBase, heavyAfter);
  const lightChange = pctChange(lightBase, lightAfter);

  put("test.deploy.drop_before_deploy", fld < deployRow.day);
  put("test.deploy.nl_change_pct", nlChange);
  put("test.deploy", fld < deployRow.day && nlChange > RULES.fall_pct ? "refuted" : "supported");
  const metaShare = round1((lost[1].lost / deLoss) * 100);
  put("test.meta.share_pct", metaShare);
  put("test.meta.de_light_change_pct", lightChange);
  put("test.meta", metaShare <= RULES.small_share_pct ? "small" : "supported");
  const paymentShare = round1((paymentLost / deLoss) * 100);
  const outlasts = afterOutage < (RULES.low_day_pct / 100) * deBase;
  put("test.payment.lost_orders", round1(paymentLost));
  put("test.payment.share_pct", paymentShare);
  put("test.payment.drop_outlasts", outlasts);
  put("test.payment", paymentShare <= RULES.small_share_pct && outlasts ? "small" : "supported");
  put("test.goods_demand.de_carts_change_pct", cartsChange);
  put("test.goods_demand.heavy_stockout_days", stockouts);
  put("test.goods_demand", cartsChange > RULES.fall_pct && stockouts === 0 ? "refuted" : "supported");
  const courier = t.courier_services;
  const deHeavyRows = courier.filter((r) => r.country === "DE" && r.weight_band === "over_2kg").sort((a, b) => (a.valid_from < b.valid_from ? -1 : 1));
  const boundary = dayNumber(deHeavyRows[deHeavyRows.length - 1].valid_from);
  put("test.delivery.heavy_change_pct", heavyChange);
  put("test.delivery.light_change_pct", lightChange);
  put("test.delivery.ship_pass_drop_pts", round1(passBase - passAfter));
  put("test.delivery.boundary_equals_first_low_day", boundary === fld);
  put("test.delivery", heavyChange <= RULES.down_pct && lightChange >= RULES.level_pct && boundary === fld ? "supported" : "undecided");
  put("test.supported", SUSPECTS.filter((id) => out[`test.${id}`] === "supported").join(", "));

  put("join.boundary_date", isoOf(boundary));
  put("join.de_heavy_per_day_base", round1(heavyBase));
  put("join.de_heavy_per_day_after", round1(heavyAfter));
  put("join.de_heavy_change_pct", heavyChange);
  put("join.de_light_per_day_base", round1(lightBase));
  put("join.de_light_per_day_after", round1(lightAfter));
  put("join.de_light_change_pct", lightChange);
  put("join.funnel_de_ship_pass_base_pct", round1(passBase));
  put("join.funnel_de_ship_pass_after_pct", round1(passAfter));

  const before = deHeavyRows[deHeavyRows.length - 2];
  const after = deHeavyRows[deHeavyRows.length - 1];
  put("courier.de_heavy_service_before", before.service_name);
  put("courier.de_heavy_service_after", after.service_name);
  put("courier.de_heavy_days_before", `${before.days_min} to ${before.days_max}`);
  put("courier.de_heavy_days_after", `${after.days_min} to ${after.days_max}`);
  put("courier.de_heavy_cost_before_eur", Number(before.cost_eur).toFixed(2));
  put("courier.de_heavy_cost_after_eur", Number(after.cost_eur).toFixed(2));
  put("courier.de_heavy_cost_saving_eur", (Number(before.cost_eur) - Number(after.cost_eur)).toFixed(2));
  put("courier.de_heavy_valid_from", isoOf(boundary));

  /* ── Step 5: prediction, whys, money ─────────────────────────────────────────────────────────── */
  const rowsOf = (country) => courier.filter((r) => r.country === country && r.weight_band === "over_2kg").sort((a, b) => (a.valid_from < b.valid_from ? -1 : 1));
  const atRows = rowsOf("AT");
  const nlRows = rowsOf("NL");
  const atFrom = dayNumber(atRows[atRows.length - 1].valid_from);
  const aw = windows(atFrom);
  const atDays = aw.afterTo - aw.afterFrom + 1;
  const atHeavy = all("AT", "over_2kg");
  const atLight = all("AT", "up_to_2kg");
  const nlHeavy = all("NL", "over_2kg");
  put("prediction.at_valid_from", isoOf(atFrom));
  put("prediction.at_first_low_day", isoOf(firstLow(at_)));
  put("prediction.at_heavy_per_day_base", round1(perDay(atHeavy, aw.baseFrom, aw.baseTo)));
  put("prediction.at_heavy_per_day_after", round1(perDay(atHeavy, aw.afterFrom, aw.afterTo)));
  put("prediction.at_heavy_change_pct", pctChange(perDay(atHeavy, aw.baseFrom, aw.baseTo), perDay(atHeavy, aw.afterFrom, aw.afterTo)));
  put("prediction.at_light_change_pct", pctChange(perDay(atLight, aw.baseFrom, aw.baseTo), perDay(atLight, aw.afterFrom, aw.afterTo)));
  put("prediction.at_days", atDays);
  const nlHeavyChange = pctChange(perDay(nlHeavy, aw.baseFrom, aw.baseTo), perDay(nlHeavy, aw.afterFrom, aw.afterTo));
  const nlLast = nlRows[nlRows.length - 1];
  const nlPrev = nlRows[nlRows.length - 2];
  put("prediction.nl_row_changed", nlLast.valid_from);
  put("prediction.nl_promise_changed", nlLast.days_min !== nlPrev.days_min || nlLast.days_max !== nlPrev.days_max);
  put("prediction.nl_cost_change_eur", (Number(nlLast.cost_eur) - Number(nlPrev.cost_eur)).toFixed(2));
  put("prediction.nl_heavy_change_pct", nlHeavyChange);
  put("prediction.nl_falls", nlHeavyChange <= RULES.fall_pct);
  WHYS.forEach((text, i) => put(`whys.${i + 1}`, text));

  const heavyDe = orders.filter((o) => o.country === "DE" && o.band === "over_2kg" && o.day >= w.baseFrom && o.day <= w.baseTo);
  const meanHeavy = mean(heavyDe.map((o) => o.total));
  const saving = Number(before.cost_eur) - Number(after.cost_eur);
  put("money.de_saved_eur_per_day", round0(saving * heavyAfter));
  put("money.de_lost_orders_per_day", round1(heavyBase - heavyAfter));
  put("money.mean_heavy_order_eur", round0(meanHeavy));
  put("money.de_lost_revenue_eur_per_day", round0((heavyBase - heavyAfter) * meanHeavy));
  put("cause.source", "courier_services");

  /* ── Digest ──────────────────────────────────────────────────────────────────────────────────── */
  const segCounts = new Map();
  for (const country of ["DE", "AT", "NL"]) for (const band of ["over_2kg", "up_to_2kg"]) segCounts.set(`${country} ${band}`, all(country, band));
  const flaggedAt = (asof) => {
    const hits = [];
    for (const [name, counts] of segCounts) {
      const d1 = asof - 2;
      const d2 = asof - 1;
      if (d1 < firstDay + 7 * RULES.baseline_weeks) continue;
      let ok = true;
      let short = 0;
      for (const d of [d1, d2]) {
        const base = baselineOf(counts, d);
        if (!(at(counts, d) <= (RULES.flag_day_pct / 100) * base)) ok = false;
        short += base - at(counts, d);
      }
      if (ok && short >= RULES.flag_orders_short) hits.push(name);
    }
    return hits;
  };
  let deFirst = null;
  let atFirst = null;
  let flagsBefore = 0;
  for (let asof = firstDay + 7 * RULES.baseline_weeks + 2; asof <= lastDay + 1; asof += 1) {
    const hits = flaggedAt(asof);
    if (deFirst === null && hits.some((h) => h.startsWith("DE "))) deFirst = asof;
    if (atFirst === null && hits.some((h) => h.startsWith("AT "))) atFirst = asof;
    if (deFirst === null) flagsBefore += hits.length;
  }
  put("digest.de_first_flag_asof", isoOf(deFirst));
  put("digest.at_first_flag_asof", isoOf(atFirst));
  put("digest.flags_before", flagsBefore);
  put("digest.sample_dates", SAMPLE_DATES);
  for (const date of SAMPLE_DATES) put(`digest.flagged.${date}`, flaggedAt(dayNumber(date)));
  put("connector.rows", t.meta_ads_daily.length);
  put("connector.rows_differ", 0);

  /* ── Side facts the kit and the deck print ──────────────────────────────────────────────────── */
  const trackedSum = sum(t.web_funnel_daily.map((r) => Number(r.purchases_tracked)));
  put("funnel.tracked_pct_of_orders", round1((trackedSum / orders.length) * 100));
  const reported = sum(t.meta_ads_daily.map((r) => Number(r.purchases_reported))) + sum(t.google_ads_daily.map((r) => Number(r.conversions_reported)));
  put("platform.reported_pct_of_orders", round1((reported / orders.length) * 100));
  const inOutage = (r) => r.date === isoOf(paymentDay) && Number(r.hour) >= EVENTS.payment_from_hour && Number(r.hour) <= EVENTS.payment_to_hour;
  const shareOf = (rows) => (sum(rows.map((r) => Number(r.failed))) / sum(rows.map((r) => Number(r.attempts)))) * 100;
  put("payment.outage_fail_share_pct", round1(shareOf(t.payments_hourly.filter(inOutage))));
  put("payment.other_fail_share_pct", round1(shareOf(t.payments_hourly.filter((r) => !inOutage(r)))));
  const metaDe = funnelDe.filter((r) => r.source === "meta");
  const metaFrom = metaRow.day;
  const metaBase = sum(metaDe.filter((r) => r.day >= metaFrom - 28 && r.day < metaFrom).map((r) => r.sessions)) / 28;
  const metaAfter = sum(metaDe.filter((r) => r.day >= metaFrom).map((r) => r.sessions)) / (lastDay - metaFrom + 1);
  put("meta.de_sessions_change_pct", pctChange(metaBase, metaAfter));
  const tickets = t.tickets.map((r) => ({ ...r, day: dayNumber(r.created_at.slice(0, 10)) }));
  const deliveryDe = tickets.filter((r) => r.country === "DE" && r.category === "delivery_time_question");
  const plantedTicket = tickets.find((r) => r.ticket_id === PLANTED.ticket_id);
  const plantedDay = plantedTicket.day;
  put("tickets.count_through_deploy", tickets.filter((r) => r.day <= deployRow.day).length);
  put("tickets.de_delivery_per_day_before", round1(deliveryDe.filter((r) => r.day < fld).length / (fld - firstDay)));
  put("tickets.de_delivery_per_day_after", round1(deliveryDe.filter((r) => r.day >= plantedDay).length / (lastDay - plantedDay + 1)));
  put("tickets.first_de_delivery_after_courier", deliveryDe.filter((r) => r.day >= fld).sort((a, b) => (a.created_at < b.created_at ? -1 : 1))[0].ticket_id);
  put("stock.heavy_min_on_hand", heavyMin);
  for (const field of ["ticket_id", "created_at", "country", "category", "body", "body_en", "customer_email"]) put(`planted.${field}`, plantedTicket[field]);

  for (const name of TABLES) put(`hash.${name}`, createHash("sha256").update(files[`${name}.csv`]).digest("hex"));
  return out;
}

/**
 * Keys added after the first release, appended at the end of expected.json so no earlier key moves its line.
 *
 *   alert.*   what the alert of digest.de_first_flag_asof shows with only the rows before that morning (the rule of
 *             prompts/on-alert.md): the two flag days, the usual (mean of the same weekday in the 4 weeks before),
 *             what came, and the German heavy share of every segment's shortfall. A Claude that keeps to the rule
 *             can know no other number on that morning; the 21-day Pareto (pareto.*) needs rows up to the last day.
 *   prediction.nl_heavy_change_pct_de_days   Dutch orders over 2 kg over the same days as Germany (the wording of
 *             step 5); prediction.nl_heavy_change_pct keeps Austria's window, which the seed bands were set on.
 *   money.at_saved_eur_per_day, money.de_at_saved_eur_per_day   the measured saving for Austria, and for Germany and
 *             Austria together: the scope of the meeting's plan (notes.planned_saving_eur_per_day), so the two compare.
 */
export function analyseLate(files, asofIso) {
  const t = load(files);
  const weight = new Map(t.products.map((p) => [p.product_id, Number(p.weight_g)]));
  const grams = new Map();
  for (const line of t.order_lines) grams.set(line.order_id, (grams.get(line.order_id) ?? 0) + weight.get(line.product_id) * Number(line.qty));
  const counts = new Map();
  for (const o of t.orders) {
    const name = `${o.country} ${grams.get(o.order_id) > RULES.weight_split_g ? "over_2kg" : "up_to_2kg"}`;
    if (!counts.has(name)) counts.set(name, new Map());
    const day = dayNumber(o.created_at.slice(0, 10));
    counts.get(name).set(day, (counts.get(name).get(day) ?? 0) + 1);
  }
  const at = (name, d) => counts.get(name)?.get(d) ?? 0;
  const usualOf = (name, d) => mean([1, 2, 3, 4].map((k) => at(name, d - 7 * k)));
  const asof = dayNumber(asofIso);
  const flagDays = [asof - 2, asof - 1];
  const shortOf = (name) => sum(flagDays.map((d) => usualOf(name, d) - at(name, d)));
  const names = ["DE", "AT", "NL"].flatMap((c) => [`${c} over_2kg`, `${c} up_to_2kg`]);
  const positive = sum(names.map((name) => Math.max(0, shortOf(name))));
  const out = {};
  out["alert.asof"] = asofIso;
  out["alert.days"] = flagDays.map(isoOf);
  out["alert.de_heavy_usual"] = round1(sum(flagDays.map((d) => usualOf("DE over_2kg", d))));
  out["alert.de_heavy_seen"] = sum(flagDays.map((d) => at("DE over_2kg", d)));
  out["alert.de_heavy_short"] = round1(shortOf("DE over_2kg"));
  out["alert.share_pct"] = round1((Math.max(0, shortOf("DE over_2kg")) / positive) * 100);

  const dates = t.web_funnel_daily.map((r) => dayNumber(r.date));
  const lastDay = Math.max(...dates);
  const de = (d) => at("DE over_2kg", d) + at("DE up_to_2kg", d);
  let fld = Math.min(...dates) + 7 * RULES.baseline_weeks;
  while (!(de(fld) < (RULES.low_day_pct / 100) * mean([1, 2, 3, 4].map((k) => de(fld - 7 * k))))) fld += 1;
  const perDay = (from, to) => sum(Array.from({ length: to - from + 1 }, (_, i) => at("NL over_2kg", from + i))) / (to - from + 1);
  out["prediction.nl_heavy_change_pct_de_days"] = pctChange(perDay(fld - 7 * RULES.baseline_weeks, fld - 1), perDay(fld, lastDay));

  // the measured saving over the same scope as the logistics meeting's plan (Germany and Austria): each country's cost
  // difference per parcel over 2 kg times its parcels over 2 kg per day from its own switch to the last day
  const savedPerDay = (country) => {
    const rows = t.courier_services.filter((r) => r.country === country && r.weight_band === "over_2kg").sort((a, b) => a.valid_from.localeCompare(b.valid_from));
    const [old, cur] = rows.slice(-2), from = dayNumber(cur.valid_from);
    const n = sum(Array.from({ length: lastDay - from + 1 }, (_, i) => at(`${country} over_2kg`, from + i))) / (lastDay - from + 1);
    return (Number(old.cost_eur) - Number(cur.cost_eur)) * n;
  };
  out["money.at_saved_eur_per_day"] = round0(savedPerDay("AT"));
  out["money.de_at_saved_eur_per_day"] = round0(savedPerDay("DE") + savedPerDay("AT"));
  return out;
}
