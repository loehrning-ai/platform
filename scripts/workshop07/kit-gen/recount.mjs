#!/usr/bin/env node
/**
 * The independent second count of Workshop 07. It shares NOTHING with oracle.mjs, generate.mjs and plan.mjs
 * except the CSV parser (csv.mjs): it reads the twelve CSV files and the rules in tools/digest.json, counts
 * with plain loops and compares every number with expected.json.
 *
 *   node scripts/workshop07/kit-gen/recount.mjs     exits 1 when a number differs
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseCsv } from "./csv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const KIT = path.resolve(HERE, "../kit-src/kit");

function days(text) {
  const [y, m, d] = text.slice(0, 10).split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86400000;
}
function iso(n) {
  const t = new Date(n * 86400000);
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}-${String(t.getUTCDate()).padStart(2, "0")}`;
}
function r1(x) {
  return Math.round(x * 10) / 10 + 0;
}
function pct(from, to) {
  return r1(((to - from) / from) * 100);
}
function rows(dir, name) {
  const all = parseCsv(readFileSync(path.join(dir, "data", `${name}.csv`), "utf8"));
  const head = all[0];
  const out = [];
  for (let i = 1; i < all.length; i += 1) {
    const rec = {};
    for (let c = 0; c < head.length; c += 1) rec[head[c]] = all[i][c];
    out.push(rec);
  }
  return out;
}

/** Counts every key of expected.json that depends on the data; returns {key: value}. */
export function recount(dir = KIT) {
  const rules = JSON.parse(readFileSync(path.join(dir, "tools/digest.json"), "utf8")).rules;
  const got = {};
  const weights = {};
  const groupOf = {};
  for (const p of rows(dir, "products")) {
    weights[p.product_id] = Number(p.weight_g);
    groupOf[p.product_id] = p.group;
  }
  const basket = {};
  for (const line of rows(dir, "order_lines")) {
    if (!basket[line.order_id]) basket[line.order_id] = [];
    basket[line.order_id].push([line.product_id, Number(line.qty)]);
  }
  const orders = [];
  for (const o of rows(dir, "orders")) {
    let grams = 0;
    const products = [];
    for (const [pid, qty] of basket[o.order_id]) {
      grams += weights[pid] * qty;
      products.push(pid);
    }
    orders.push({
      day: days(o.created_at), hour: Number(o.created_at.slice(11, 13)), country: o.country, device: o.device, source: o.source,
      total: Number(o.total_eur), band: grams > rules.weight_split_g ? "over_2kg" : "up_to_2kg", products,
    });
  }
  const funnel = rows(dir, "web_funnel_daily");
  let first = Infinity;
  let last = -Infinity;
  for (const f of funnel) {
    first = Math.min(first, days(f.date));
    last = Math.max(last, days(f.date));
  }
  got["data.first_day"] = iso(first);
  got["data.last_day"] = iso(last);
  for (const name of ["products", "orders", "order_lines", "web_funnel_daily", "meta_ads_daily", "google_ads_daily", "payments_hourly", "stock_daily", "courier_services", "shipments", "tickets", "change_log"]) {
    got[`rows.${name}`] = rows(dir, name).length;
  }

  // count(country, band, day), with band "" meaning both
  function count(filter, day) {
    let n = 0;
    for (const o of orders) if (o.day === day && filter(o)) n += 1;
    return n;
  }
  function between(filter, from, to) {
    let n = 0;
    for (const o of orders) if (o.day >= from && o.day <= to && filter(o)) n += 1;
    return n;
  }
  function baseline(filter, day) {
    let s = 0;
    for (let k = 1; k <= rules.baseline_weeks; k += 1) s += count(filter, day - 7 * k);
    return s / rules.baseline_weeks;
  }
  function firstLowDay(filter) {
    for (let d = first + 7 * rules.baseline_weeks; d <= last; d += 1) {
      if (count(filter, d) < (rules.low_day_pct / 100) * baseline(filter, d)) return d;
    }
    return -1;
  }
  const is = (country, band) => (o) => o.country === country && (band === "" || o.band === band);

  const fld = firstLowDay(is("DE", ""));
  const baseFrom = fld - 7 * rules.baseline_weeks;
  const nBase = 7 * rules.baseline_weeks;
  const nAfter = last - fld + 1;
  const perDayBase = (f) => between(f, baseFrom, fld - 1) / nBase;
  const perDayAfter = (f) => between(f, fld, last) / nAfter;
  const change = (f) => pct(perDayBase(f), perDayAfter(f));

  got["problem.first_low_day"] = iso(fld);
  got["problem.de_per_day_base"] = r1(perDayBase(is("DE", "")));
  got["problem.de_per_day_after"] = r1(perDayAfter(is("DE", "")));
  got["problem.de_drop_pct"] = r1(((perDayBase(is("DE", "")) - perDayAfter(is("DE", ""))) / perDayBase(is("DE", ""))) * 100);
  got["problem.de_lost_orders"] = Math.round(perDayBase(is("DE", "")) * nAfter - between(is("DE", ""), fld, last));
  got["problem.nl_per_day_base"] = r1(perDayBase(is("NL", "")));
  got["problem.nl_per_day_after"] = r1(perDayAfter(is("NL", "")));
  got["problem.nl_change_pct"] = change(is("NL", ""));

  for (const device of ["mobile", "desktop", "tablet"]) got[`isnot.device_change_pct.${device}`] = change((o) => o.country === "DE" && o.device === device);
  got["isnot.device"] = got["isnot.device_change_pct.mobile"] <= -10 && got["isnot.device_change_pct.desktop"] <= -10 ? "both" : "one";
  let allSources = true;
  for (const source of ["meta", "google", "organic", "direct", "email"]) {
    got[`isnot.source_change_pct.${source}`] = change((o) => o.country === "DE" && o.source === source);
    if (got[`isnot.source_change_pct.${source}`] > -10) allSources = false;
  }
  got["isnot.source"] = allSources ? "all" : "some";
  const down = [];
  const level = [];
  for (const group of ["boots", "tents", "packs", "jackets", "poles", "socks"]) {
    const value = change((o) => o.country === "DE" && o.products.some((pid) => groupOf[pid] === group));
    got[`isnot.group_change_pct.${group}`] = value;
    if (group !== "packs" && value <= rules.down_pct) down.push(group);
    if (group !== "packs" && value >= rules.level_pct) level.push(group);
  }
  got["isnot.groups_down"] = down;
  got["isnot.groups_level"] = level;
  got["isnot.packs_trekking_change_pct"] = change((o) => o.country === "DE" && (o.products.includes("P09") || o.products.includes("P10")));
  got["isnot.packs_daypack_change_pct"] = change((o) => o.country === "DE" && (o.products.includes("P07") || o.products.includes("P08")));
  got["isnot.packs"] = got["isnot.packs_trekking_change_pct"] <= rules.down_pct && got["isnot.packs_daypack_change_pct"] >= rules.level_pct ? "split" : "other";

  // Change log
  const log = rows(dir, "change_log");
  let inWindow = 0;
  let firstAfter = null;
  let courierRows = 0;
  for (const row of log) {
    const day = days(row.changed_at);
    const mine = row.scope === "DE" || row.scope === "all";
    if (mine && day >= fld - rules.change_window_days && day < fld) inWindow += 1;
    if (mine && day >= fld && (firstAfter === null || row.changed_at < firstAfter.changed_at)) firstAfter = row;
    if (/courier/i.test(row.source) || /courier/i.test(row.text)) courierRows += 1;
  }
  got["log.entries"] = log.length;
  got["log.de_or_all_in_window_before"] = inWindow;
  got["log.first_after"] = firstAfter.changed_at.slice(0, 10);
  got["log.first_after_source"] = firstAfter.source;
  got["log.courier_rows"] = courierRows;
  let deployDay = 0;
  let metaDay = 0;
  let payDay = 0;
  for (const row of log) {
    if (row.source === "deploy" && row.text.includes("checkout")) deployDay = days(row.changed_at);
    if (row.source === "meta_ads") metaDay = days(row.changed_at);
    if (row.source === "payment") payDay = days(row.changed_at);
  }
  got["suspects.deploy_date"] = iso(deployDay);
  got["suspects.meta_date"] = iso(metaDay);
  got["suspects.payment_date"] = iso(payDay);

  // Pareto: expected per day = mean of the four base days with the same weekday
  function lost(filter) {
    let total = 0;
    for (let d = fld; d <= last; d += 1) {
      let s = 0;
      for (let k = 0; k < rules.baseline_weeks; k += 1) {
        let back = d - 7;
        while (back >= fld) back -= 7;
        s += count(filter, back - 7 * k);
      }
      total += s / rules.baseline_weeks - count(filter, d);
    }
    return total;
  }
  const segs = [["DE over_2kg", is("DE", "over_2kg")], ["DE up_to_2kg", is("DE", "up_to_2kg")], ["NL over_2kg", is("NL", "over_2kg")], ["NL up_to_2kg", is("NL", "up_to_2kg")]];
  const losses = segs.map(([name, f]) => [name, lost(f)]);
  let positive = 0;
  for (const [, v] of losses) if (v > 0) positive += v;
  for (const [name, v] of losses) got[`pareto.${name.toLowerCase().replace(" ", "_")}_lost`] = r1(v);
  const order = losses.slice().sort((a, b) => b[1] - a[1]);
  got["pareto.top_segment"] = order[0][0];
  got["pareto.top_share_pct"] = r1((Math.max(0, order[0][1]) / positive) * 100);
  got["pareto.second_segment"] = order[1][0];
  got["pareto.second_share_pct"] = r1((Math.max(0, order[1][1]) / positive) * 100);

  // Join and funnel
  const heavyBase = perDayBase(is("DE", "over_2kg"));
  const heavyAfter = perDayAfter(is("DE", "over_2kg"));
  const lightBase = perDayBase(is("DE", "up_to_2kg"));
  const lightAfter = perDayAfter(is("DE", "up_to_2kg"));
  got["join.de_heavy_per_day_base"] = r1(heavyBase);
  got["join.de_heavy_per_day_after"] = r1(heavyAfter);
  got["join.de_heavy_change_pct"] = pct(heavyBase, heavyAfter);
  got["join.de_light_per_day_base"] = r1(lightBase);
  got["join.de_light_per_day_after"] = r1(lightAfter);
  got["join.de_light_change_pct"] = pct(lightBase, lightAfter);
  let shipB = 0, payB = 0, shipA = 0, payA = 0, cartsB = 0, cartsA = 0;
  for (const f of funnel) {
    if (f.country !== "DE") continue;
    const d = days(f.date);
    if (d >= baseFrom && d < fld) { shipB += Number(f.shipping_step); payB += Number(f.payment_step); cartsB += Number(f.carts); }
    if (d >= fld && d <= last) { shipA += Number(f.shipping_step); payA += Number(f.payment_step); cartsA += Number(f.carts); }
  }
  got["join.funnel_de_ship_pass_base_pct"] = r1((payB / shipB) * 100);
  got["join.funnel_de_ship_pass_after_pct"] = r1((payA / shipA) * 100);
  got["test.goods_demand.de_carts_change_pct"] = pct(cartsB / nBase, cartsA / nAfter);
  got["test.delivery.ship_pass_drop_pts"] = r1((payB / shipB) * 100 - (payA / shipA) * 100);

  // Courier rows
  const courier = rows(dir, "courier_services");
  function latestTwo(country) {
    const list = courier.filter((c) => c.country === country && c.weight_band === "over_2kg");
    list.sort((a, b) => (a.valid_from < b.valid_from ? -1 : 1));
    return [list[list.length - 2], list[list.length - 1]];
  }
  const [deOld, deNew] = latestTwo("DE");
  got["join.boundary_date"] = deNew.valid_from;
  got["courier.de_heavy_service_before"] = deOld.service_name;
  got["courier.de_heavy_service_after"] = deNew.service_name;
  got["courier.de_heavy_days_before"] = `${deOld.days_min} to ${deOld.days_max}`;
  got["courier.de_heavy_days_after"] = `${deNew.days_min} to ${deNew.days_max}`;
  got["courier.de_heavy_cost_before_eur"] = Number(deOld.cost_eur).toFixed(2);
  got["courier.de_heavy_cost_after_eur"] = Number(deNew.cost_eur).toFixed(2);
  got["courier.de_heavy_cost_saving_eur"] = (Number(deOld.cost_eur) - Number(deNew.cost_eur)).toFixed(2);
  got["courier.de_heavy_valid_from"] = deNew.valid_from;

  // Tests
  const heavyChange = pct(heavyBase, heavyAfter);
  const lightChange = pct(lightBase, lightAfter);
  const nlChange = got["problem.nl_change_pct"];
  got["test.deploy.drop_before_deploy"] = fld < deployDay;
  got["test.deploy.nl_change_pct"] = nlChange;
  got["test.deploy"] = fld < deployDay && nlChange > rules.fall_pct ? "refuted" : "supported";
  const deLoss = losses[0][1] + losses[1][1];
  got["test.meta.share_pct"] = r1((losses[1][1] / deLoss) * 100);
  got["test.meta.de_light_change_pct"] = lightChange;
  got["test.meta"] = got["test.meta.share_pct"] <= rules.small_share_pct ? "small" : "supported";
  let actual = 0;
  for (const o of orders) if (o.country === "DE" && o.day === payDay && o.hour >= 14 && o.hour <= 18) actual += 1;
  let expectedHours = 0;
  for (let k = 1; k <= 4; k += 1) for (const o of orders) if (o.country === "DE" && o.day === payDay - 7 * k && o.hour >= 14 && o.hour <= 18) expectedHours += 1;
  const paymentLost = Math.max(0, expectedHours / 4 - actual);
  got["test.payment.lost_orders"] = r1(paymentLost);
  got["test.payment.share_pct"] = r1((paymentLost / deLoss) * 100);
  let tail = 0;
  for (let d = payDay + 1; d <= last; d += 1) tail += count(is("DE", ""), d);
  got["test.payment.drop_outlasts"] = tail / (last - payDay) < (rules.low_day_pct / 100) * perDayBase(is("DE", ""));
  got["test.payment"] = got["test.payment.share_pct"] <= rules.small_share_pct && got["test.payment.drop_outlasts"] ? "small" : "supported";
  let zeroDays = 0;
  let minHeavy = Infinity;
  for (const s of rows(dir, "stock_daily")) {
    if (weights[s.product_id] > rules.weight_split_g) {
      if (Number(s.on_hand) === 0) zeroDays += 1;
      minHeavy = Math.min(minHeavy, Number(s.on_hand));
    }
  }
  got["test.goods_demand.heavy_stockout_days"] = zeroDays;
  got["stock.heavy_min_on_hand"] = minHeavy;
  got["test.goods_demand"] = got["test.goods_demand.de_carts_change_pct"] > rules.fall_pct && zeroDays === 0 ? "refuted" : "supported";
  got["test.delivery.heavy_change_pct"] = heavyChange;
  got["test.delivery.light_change_pct"] = lightChange;
  got["test.delivery.boundary_equals_first_low_day"] = days(deNew.valid_from) === fld;
  got["test.delivery"] = heavyChange <= rules.down_pct && lightChange >= rules.level_pct && days(deNew.valid_from) === fld ? "supported" : "undecided";
  got["test.supported"] = ["deploy", "meta", "payment", "goods_demand", "delivery"].filter((id) => got[`test.${id}`] === "supported").join(", ");

  // Austria and the Netherlands
  const [atOld, atNew] = latestTwo("AT");
  const [nlOld, nlNew] = latestTwo("NL");
  const atFrom = days(atNew.valid_from);
  const atBase = (f) => between(f, atFrom - nBase, atFrom - 1) / nBase;
  const atAfter = (f) => between(f, atFrom, last) / (last - atFrom + 1);
  got["prediction.at_valid_from"] = atNew.valid_from;
  got["prediction.at_first_low_day"] = iso(firstLowDay(is("AT", "")));
  got["prediction.at_heavy_per_day_base"] = r1(atBase(is("AT", "over_2kg")));
  got["prediction.at_heavy_per_day_after"] = r1(atAfter(is("AT", "over_2kg")));
  got["prediction.at_heavy_change_pct"] = pct(atBase(is("AT", "over_2kg")), atAfter(is("AT", "over_2kg")));
  got["prediction.at_light_change_pct"] = pct(atBase(is("AT", "up_to_2kg")), atAfter(is("AT", "up_to_2kg")));
  got["prediction.at_days"] = last - atFrom + 1;
  got["prediction.nl_row_changed"] = nlNew.valid_from;
  got["prediction.nl_promise_changed"] = nlNew.days_min !== nlOld.days_min || nlNew.days_max !== nlOld.days_max;
  got["prediction.nl_cost_change_eur"] = (Number(nlNew.cost_eur) - Number(nlOld.cost_eur)).toFixed(2);
  got["prediction.nl_heavy_change_pct"] = pct(atBase(is("NL", "over_2kg")), atAfter(is("NL", "over_2kg")));
  got["prediction.nl_falls"] = got["prediction.nl_heavy_change_pct"] <= rules.fall_pct;
  void atOld;

  // Money
  let sumTotal = 0;
  let nHeavy = 0;
  for (const o of orders) if (o.country === "DE" && o.band === "over_2kg" && o.day >= baseFrom && o.day < fld) { sumTotal += o.total; nHeavy += 1; }
  const saving = Number(deOld.cost_eur) - Number(deNew.cost_eur);
  got["money.de_saved_eur_per_day"] = Math.round(saving * heavyAfter);
  got["money.de_lost_orders_per_day"] = r1(heavyBase - heavyAfter);
  got["money.mean_heavy_order_eur"] = Math.round(sumTotal / nHeavy);
  got["money.de_lost_revenue_eur_per_day"] = Math.round((heavyBase - heavyAfter) * (sumTotal / nHeavy));

  // Digest flags: a different loop order (day by day, then segment)
  const segments = [];
  for (const country of ["DE", "AT", "NL"]) for (const band of ["over_2kg", "up_to_2kg"]) segments.push([`${country} ${band}`, is(country, band)]);
  function flagged(asof) {
    const hit = [];
    for (const [name, f] of segments) {
      let allLow = true;
      let short = 0;
      for (let back = rules.flag_days; back >= 1; back -= 1) {
        const d = asof - back;
        if (d - 7 * rules.baseline_weeks < first) { allLow = false; break; }
        const base = baseline(f, d);
        const now = count(f, d);
        if (now > (rules.flag_day_pct / 100) * base) allLow = false;
        short += base - now;
      }
      if (allLow && short >= rules.flag_orders_short) hit.push(name);
    }
    return hit;
  }
  let deFirst = -1;
  let atFirst = -1;
  let before = 0;
  for (let asof = first + 7 * rules.baseline_weeks + rules.flag_days; asof <= last + 1; asof += 1) {
    const hit = flagged(asof);
    if (deFirst < 0 && hit.some((h) => h.startsWith("DE"))) deFirst = asof;
    if (atFirst < 0 && hit.some((h) => h.startsWith("AT"))) atFirst = asof;
    if (deFirst < 0) before += hit.length;
  }
  got["digest.de_first_flag_asof"] = iso(deFirst);
  got["digest.at_first_flag_asof"] = iso(atFirst);
  got["digest.flags_before"] = before;
  for (const date of ["2026-10-20", "2026-11-04", "2026-11-11"]) got[`digest.flagged.${date}`] = flagged(days(date));

  // Side facts
  let tracked = 0;
  for (const f of funnel) tracked += Number(f.purchases_tracked);
  got["funnel.tracked_pct_of_orders"] = r1((tracked / orders.length) * 100);
  let reported = 0;
  for (const r of rows(dir, "meta_ads_daily")) reported += Number(r.purchases_reported);
  for (const r of rows(dir, "google_ads_daily")) reported += Number(r.conversions_reported);
  got["platform.reported_pct_of_orders"] = r1((reported / orders.length) * 100);
  let outA = 0, outF = 0, otherA = 0, otherF = 0;
  for (const p of rows(dir, "payments_hourly")) {
    const inside = days(p.date) === payDay && Number(p.hour) >= 14 && Number(p.hour) <= 18;
    if (inside) { outA += Number(p.attempts); outF += Number(p.failed); } else { otherA += Number(p.attempts); otherF += Number(p.failed); }
  }
  got["payment.outage_fail_share_pct"] = r1((outF / outA) * 100);
  got["payment.other_fail_share_pct"] = r1((otherF / otherA) * 100);
  let mB = 0, mA = 0;
  for (const f of funnel) {
    if (f.country !== "DE" || f.source !== "meta") continue;
    const d = days(f.date);
    if (d >= metaDay - 28 && d < metaDay) mB += Number(f.sessions);
    if (d >= metaDay) mA += Number(f.sessions);
  }
  got["meta.de_sessions_change_pct"] = pct(mB / 28, mA / (last - metaDay + 1));
  const tickets = rows(dir, "tickets");
  let through = 0, beforeN = 0, afterN = 0;
  let plantedDay = 0;
  let firstTicket = null;
  for (const t of tickets) {
    const d = days(t.created_at);
    if (d <= deployDay) through += 1;
    if (t.ticket_id === "T-0372") plantedDay = d;
    if (t.country === "DE" && t.category === "delivery_time_question") {
      if (d < fld) beforeN += 1;
      if (d >= fld && (firstTicket === null || t.created_at < firstTicket.created_at)) firstTicket = t;
    }
  }
  for (const t of tickets) if (t.country === "DE" && t.category === "delivery_time_question" && days(t.created_at) >= plantedDay) afterN += 1;
  got["tickets.count_through_deploy"] = through;
  got["tickets.de_delivery_per_day_before"] = r1(beforeN / (fld - first));
  got["tickets.de_delivery_per_day_after"] = r1(afterN / (last - plantedDay + 1));
  got["tickets.first_de_delivery_after_courier"] = firstTicket.ticket_id;
  return got;
}

export function compareWithExpected(got, expected) {
  const differences = [];
  for (const [key, value] of Object.entries(got)) {
    if (!(key in expected)) differences.push(`${key}: not in expected.json`);
    else if (JSON.stringify(expected[key]) !== JSON.stringify(value)) differences.push(`${key}: recount ${JSON.stringify(value)} but expected.json ${JSON.stringify(expected[key])}`);
  }
  return differences;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const got = recount();
  const expected = JSON.parse(readFileSync(path.join(KIT, "answers/expected.json"), "utf8"));
  const differences = compareWithExpected(got, expected);
  console.log(`recount: ${Object.keys(got).length} numbers checked against answers/expected.json, ${differences.length} differ.`);
  for (const line of differences) console.log(`  ${line}`);
  process.exit(differences.length === 0 ? 0 : 1);
}
