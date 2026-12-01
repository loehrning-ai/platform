#!/usr/bin/env node
/**
 * The independent second count of Workshop 07. It shares NOTHING with oracle.mjs, generate.mjs and plan.mjs
 * except the CSV parser (csv.mjs): it reads the twelve CSV files and the rules in tools/digest.json, counts
 * with plain loops and compares every number with expected.json.
 *
 *   node scripts/workshop07/kit-gen/recount.mjs     exits 1 when a number differs
 */
import { readdirSync, readFileSync } from "node:fs";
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
  got["isnot.device"] = ["mobile", "desktop", "tablet"].every((device) => got[`isnot.device_change_pct.${device}`] <= -10) ? "all" : "some";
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
  got["prediction.nl_heavy_change_pct_de_days"] = change(is("NL", "over_2kg"));

  // Money
  let sumTotal = 0;
  let nHeavy = 0;
  for (const o of orders) if (o.country === "DE" && o.band === "over_2kg" && o.day >= baseFrom && o.day < fld) { sumTotal += o.total; nHeavy += 1; }
  const saving = Number(deOld.cost_eur) - Number(deNew.cost_eur);
  got["money.de_saved_eur_per_day"] = Math.round(saving * heavyAfter);
  got["money.de_lost_orders_per_day"] = r1(heavyBase - heavyAfter);
  got["money.mean_heavy_order_eur"] = Math.round(sumTotal / nHeavy);
  got["money.de_lost_revenue_eur_per_day"] = Math.round((heavyBase - heavyAfter) * (sumTotal / nHeavy));
  const atSaved = (Number(atOld.cost_eur) - Number(atNew.cost_eur)) * atAfter(is("AT", "over_2kg"));
  got["money.at_saved_eur_per_day"] = Math.round(atSaved);
  got["money.de_at_saved_eur_per_day"] = Math.round(saving * heavyAfter + atSaved);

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

  // The alert morning, only rows before it: the flag days, usual against seen, the German heavy share of the shortfall.
  const flagDays = [];
  for (let back = rules.flag_days; back >= 1; back -= 1) flagDays.push(deFirst - back);
  let usual = 0;
  let seen = 0;
  let positiveShort = 0;
  for (const [name, f] of segments) {
    let short = 0;
    for (const d of flagDays) short += baseline(f, d) - count(f, d);
    if (short > 0) positiveShort += short;
    if (name === "DE over_2kg") for (const d of flagDays) { usual += baseline(f, d); seen += count(f, d); }
  }
  got["alert.asof"] = iso(deFirst);
  got["alert.days"] = flagDays.map(iso);
  got["alert.de_heavy_usual"] = r1(usual);
  got["alert.de_heavy_seen"] = seen;
  got["alert.de_heavy_short"] = r1(usual - seen);
  got["alert.share_pct"] = r1(((usual - seen) / positiveShort) * 100);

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
  recountSystem(dir, got, { orders, flagged, deFirst });
  return got;
}

/**
 * Round 4, counted again: the data health of the digest (from tools/digest.json, with plain loops over the CSV
 * files) and the meeting notes (their file names and their source text against courier_services and change_log).
 * Which tables a health sample leaves out is an input, so it comes from expected.json; every count is made here.
 */
function recountSystem(dir, got, { orders, flagged, deFirst }) {
  const config = JSON.parse(readFileSync(path.join(dir, "tools/digest.json"), "utf8"));
  const input = JSON.parse(readFileSync(path.join(dir, "answers/expected.json"), "utf8"));
  const names = Object.keys(config.tables);
  const dayColumn = (table) => {
    const expression = config.daily_tables[table] ?? config.health.event_tables[table];
    if (!expression) return null;
    const column = /([a-z_]+)(?:,|\)|$)/.exec(expression.replace(/^substr\(/, ""))[1];
    return (row) => row[column].slice(0, 10);
  };
  function health(asof, skip, stop) {
    const status = {};
    const yesterday = {};
    for (const table of names) {
      if (skip.includes(table)) {
        status[table] = "missing";
        continue;
      }
      const dayOf = dayColumn(table);
      let list = rows(dir, table);
      if (stop && stop.table === table) list = list.filter((row) => days(dayOf(row)) < days(stop.from));
      if (!dayOf) {
        status[table] = list.length > 0 ? "ok" : "missing";
        continue;
      }
      const per = {};
      let lastDay = -Infinity;
      let firstDay = Infinity;
      for (const row of list) {
        const d = days(dayOf(row));
        if (d >= asof) continue;
        per[d] = (per[d] ?? 0) + 1;
        lastDay = Math.max(lastDay, d);
        firstDay = Math.min(firstDay, d);
      }
      yesterday[table] = per[asof - 1] ?? 0;
      const allowed = config.health.max_age_days[table] ?? config.health.default_max_age_days;
      if (lastDay === -Infinity) status[table] = "missing";
      else if (lastDay < asof - allowed) status[table] = "late";
      else {
        status[table] = "ok";
        if (table in config.daily_tables) {
          let sum = 0;
          for (let k = 1; k <= config.rules.baseline_weeks; k += 1) sum += per[asof - 1 - 7 * k] ?? 0;
          const usual = sum / config.rules.baseline_weeks;
          if (asof - 1 - 7 * config.rules.baseline_weeks >= firstDay && usual >= config.rules.volume_min_rows && yesterday[table] / usual < 1 - config.rules.volume_pct / 100) status[table] = "thin";
        }
      }
    }
    const bad = names.filter((table) => status[table] === "missing" || status[table] === "late");
    const count = (kind) => names.filter((table) => status[table] === kind).length;
    const dailyGone = Object.keys(config.daily_tables).filter((table) => status[table] === "missing" || !yesterday[table]);
    const noVerdict = ["orders", "order_lines", "products"].some((table) => status[table] === "missing") || dailyGone.includes("orders") || dailyGone.length * 2 > Object.keys(config.daily_tables).length;
    const hits = noVerdict ? [] : flagged(asof);
    const unsure = config.health.flag_needs.some((table) => bad.includes(table)) ? hits : [];
    return { fresh: names.length - bad.length, missing: count("missing"), late: count("late"), tables: names.filter((t) => status[t] === "missing"), hits, unsure, exit: noVerdict || bad.length ? 3 : hits.length ? 2 : 0 };
  }
  got["health.sources"] = names.length;
  got["health.flag_needs"] = config.health.flag_needs;
  got["health.max_age_default_days"] = config.health.default_max_age_days;
  got["health.max_age_shipments_days"] = config.health.max_age_days.shipments;
  const main = health(deFirst, [], null);
  got["health.main.asof"] = iso(deFirst);
  got["health.main.fresh"] = main.fresh;
  got["health.main.missing"] = main.missing;
  got["health.main.late"] = main.late;
  got["health.main.exit"] = main.exit;
  const calmDay = days(input["health.calm.asof"]);
  const calm = health(calmDay, [], null);
  got["health.calm.fresh"] = calm.fresh;
  got["health.calm.exit"] = calm.exit;
  for (const name of ["missing", "stale"]) {
    const stop = input[`health.${name}.stop`] ? { table: input[`health.${name}.late_table`], from: input[`health.${name}.stop`] } : null;
    const h = health(deFirst, input[`health.${name}.tables`], stop);
    got[`health.${name}.fresh`] = h.fresh;
    got[`health.${name}.missing`] = h.missing;
    got[`health.${name}.late`] = h.late;
    got[`health.${name}.tables`] = h.tables;
    got[`health.${name}.flagged`] = h.hits;
    got[`health.${name}.uncertain`] = h.unsure;
    got[`health.${name}.exit`] = h.exit;
    if (stop) {
      let kept = "";
      for (const row of rows(dir, stop.table)) if (row.date < stop.from && row.date > kept) kept = row.date;
      got[`health.${name}.last_day`] = kept;
    }
  }

  // The notes: the date in each file name, checked against the rows it talks about.
  const files = readdirSync(path.join(dir, "notes")).filter((f) => f.endsWith(".txt")).sort().map((f) => `notes/${f}`);
  const text = (file) => readFileSync(path.join(dir, file), "utf8");
  const dateOf = (file) => file.slice(6, 16);
  const holding = (needle) => {
    const found = files.filter((file) => text(file).includes(needle));
    if (found.length !== 1) throw new Error(`recount: ${needle} is in ${found.length} transcripts, expected one`);
    return found[0];
  };
  got["notes.meetings"] = files.length;
  got["notes.files"] = files;
  const decisionFile = holding("{{notes.decision_quote_en}}");
  const decision = days(dateOf(decisionFile));
  got["notes.decision_date"] = iso(decision);
  got["notes.decision_file"] = decisionFile;
  const courier = rows(dir, "courier_services");
  const switched = (country) => courier.find((r) => r.country === country && r.weight_band === "over_2kg" && r.valid_from > iso(decision));
  const before = (country, row) => courier.find((r) => r.country === country && r.weight_band === "over_2kg" && r.valid_to !== "" && days(r.valid_to) === days(row.valid_from) - 1);
  const de = switched("DE");
  const at = switched("AT");
  got["notes.decision_lead_days"] = days(de.valid_from) - decision;
  const month = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const spoken = (isoDay) => `${Number(isoDay.slice(8, 10))} ${month[Number(isoDay.slice(5, 7)) - 1]}`;
  const quote = input["notes.decision_quote_en"];
  if (!quote.includes(`Germany from ${spoken(de.valid_from)}`) || !quote.includes(`Austria from ${spoken(at.valid_from)}`)) throw new Error("recount: the decision quote names other days than courier_services");
  const cents = (row) => Math.round(Number(row.cost_eur) * 100);
  const deOld = before("DE", de);
  const atOld = before("AT", at);
  let heavyDe = 0;
  let heavyAt = 0;
  for (const o of orders) {
    if (o.day < decision - 28 || o.day >= decision || o.band !== "over_2kg") continue;
    if (o.country === "DE") heavyDe += 1;
    if (o.country === "AT") heavyAt += 1;
  }
  got["notes.planned_saving_eur_per_day"] = Math.round((heavyDe * (cents(deOld) - cents(de)) + heavyAt * (cents(atOld) - cents(at))) / 28 / 100);
  got["notes.at_heavy_cost_before_eur"] = Number(atOld.cost_eur).toFixed(2);
  got["notes.at_heavy_cost_after_eur"] = Number(at.cost_eur).toFixed(2);
  got["notes.at_heavy_cost_saving_eur"] = ((cents(atOld) - cents(at)) / 100).toFixed(2);
  const changes = rows(dir, "change_log");
  const deploy = changes.find((r) => r.source === "deploy" && r.text.startsWith("checkout"));
  const meta = changes.find((r) => r.source === "meta_ads");
  const techFile = holding("{{notes.tech_deploy_time}}");
  const marketingFile = holding("{{notes.meta_budget_cut_pct}}");
  if (dateOf(techFile) !== deploy.changed_at.slice(0, 10) || dateOf(marketingFile) !== meta.changed_at.slice(0, 10)) throw new Error("recount: a meeting date disagrees with change_log");
  got["notes.tech_date"] = dateOf(techFile);
  got["notes.tech_deploy_time"] = deploy.changed_at.slice(11, 16);
  got["notes.marketing_date"] = dateOf(marketingFile);
  got["notes.meta_budget_cut_pct"] = Number(/minus (\d+) percent/.exec(meta.text)[1]);
  const consensusFile = holding("{{notes.wrong_consensus_quote_en}}");
  got["notes.wrong_consensus_date"] = dateOf(consensusFile);
  got["notes.wrong_consensus_file"] = consensusFile;
  if (!input["notes.wrong_consensus_quote_en"].includes(spoken(deploy.changed_at))) throw new Error("recount: the wrong consensus names another day than the deploy");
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
