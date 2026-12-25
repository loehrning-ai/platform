#!/usr/bin/env node
/**
 * Seed search: tries seeds until every target band of plan.mjs holds. The bands were written first and are
 * never moved; the chosen seed and the number of attempts go into the kit's CHANGELOG.md.
 *
 *   node workshops/ursachen-mit-ki-finden/kit-gen/seed-search.mjs [from] [to]
 *
 * Among the seeds that fit, the one whose numbers lie nearest to the middle of their bands is chosen.
 */
import { renderAll } from "./generate.mjs";
import { analyse } from "./oracle.mjs";
import { BAND } from "./plan.mjs";

/** The keys outside their band for one analysis result (empty when the seed fits). */
export function bandMisses(values) {
  const misses = [];
  for (const [key, band] of Object.entries(BAND)) {
    const value = values[key];
    if (value === undefined) continue;
    const okay = Array.isArray(band) ? value >= band[0] && value <= band[1] : typeof band === "number" && key.endsWith("_min") ? value >= band : typeof band === "number" ? value === band : value === band;
    if (!okay) misses.push(`${key}=${JSON.stringify(value)} not in ${JSON.stringify(band)}`);
  }
  return misses;
}

export function tryExtra(values) {
  const extra = [];
  const need = (cond, text) => cond || extra.push(text);
  // The band set before the search: mobile and desktop fall (the key's word now also looks at the tablet).
  need(values["isnot.device_change_pct.mobile"] <= -10 && values["isnot.device_change_pct.desktop"] <= -10, "isnot.device");
  need(values["isnot.source"] === "all", "isnot.source");
  need(JSON.stringify(values["isnot.groups_down"]) === JSON.stringify(["boots", "tents"]), `groups_down ${JSON.stringify(values["isnot.groups_down"])}`);
  need(JSON.stringify(values["isnot.groups_level"]) === JSON.stringify(["jackets", "poles", "socks"]), `groups_level ${JSON.stringify(values["isnot.groups_level"])}`);
  need(values["isnot.packs"] === "split", "packs");
  need(values["log.de_or_all_in_window_before"] === 0, "log window");
  need(values["log.first_after"] === "2026-11-03", "log first after");
  need(values["test.deploy"] === "refuted" && values["test.meta"] === "small" && values["test.payment"] === "small", "verdicts 1");
  need(values["test.goods_demand"] === "refuted" && values["test.delivery"] === "supported", "verdicts 2");
  need(values["test.supported"] === "delivery", "supported");
  need(values["prediction.nl_falls"] === false && values["prediction.nl_promise_changed"] === false, "nl");
  need(values["tickets.count_through_deploy"] === 371, "tickets 371");
  need(values["tickets.first_de_delivery_after_courier"] === "T-0372", "T-0372 first");
  need(values["tickets.de_delivery_per_day_after"] >= 1.5, "tickets after");
  need(values["stock.heavy_min_on_hand"] > 0 && values["test.goods_demand.heavy_stockout_days"] === 0, "stock");
  need(JSON.stringify(values["digest.flagged.2026-10-20"]) === "[]", "sample 1");
  need(JSON.stringify(values["digest.flagged.2026-11-04"]) === JSON.stringify(["DE over_2kg"]), "sample 2");
  need(JSON.stringify(values["digest.flagged.2026-11-11"]) === JSON.stringify(["DE over_2kg", "AT over_2kg"]), "sample 3");
  return extra;
}

/** How far the numeric values lie from the middle of their bands: 0 is the middle, 1 is an edge. */
export function edgeDistance(values) {
  let worst = 0;
  for (const [key, band] of Object.entries(BAND)) {
    if (!Array.isArray(band) || typeof values[key] !== "number") continue;
    const half = (band[1] - band[0]) / 2;
    worst = Math.max(worst, Math.abs(values[key] - (band[0] + band[1]) / 2) / half);
  }
  return Math.round(worst * 1000) / 1000;
}

if (process.argv[1] && process.argv[1].endsWith("seed-search.mjs")) {
  const from = Number(process.argv[2] ?? 1);
  const to = Number(process.argv[3] ?? 120);
  const fits = [];
  for (let seed = from; seed <= to; seed += 1) {
    const values = analyse(renderAll(seed));
    if ([...bandMisses(values), ...tryExtra(values)].length === 0) fits.push({ seed, edge: edgeDistance(values) });
  }
  fits.sort((a, b) => a.edge - b.edge || a.seed - b.seed);
  console.log(JSON.stringify({ from, to, fits: fits.map((f) => f.seed).sort((a, b) => a - b), chosen: fits[0]?.seed ?? null, edge: fits[0]?.edge ?? null }));
  process.exit(fits.length > 0 ? 0 : 1);
}
