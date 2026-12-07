#!/usr/bin/env node
/**
 * Seed search: tries seeds until every condition of plan.mjs BAND holds. The bands and conditions were written first and
 * are never moved; the chosen seed (the first that fits) and the list of fitting seeds go into plan.mjs and the kit's
 * CHANGELOG.md.
 *
 *   node scripts/workshop09/kit-gen/seed-search.mjs [from] [to]
 */
import { simulate } from "./generate.mjs";
import * as plan from "./plan.mjs";

/** The conditions one seed misses (empty when the seed fits). */
export function bandMisses(seed) {
  const sim = simulate(seed);
  const misses = [];
  const B = plan.BAND;
  const a = sim.byApp;
  const planted = a[plan.PLANTED.app];

  // 1. the planted app costs most per active person; the decoy is second, at most half of it
  if (sim.ranked[0] !== plan.PLANTED.app) misses.push(`top per active person is ${sim.ranked[0]}`);
  if (sim.ranked[1] !== "lagerliste") misses.push(`second per active person is ${sim.ranked[1]}`);
  if (B.second_at_most_half && a.lagerliste.perActive * 2 > planted.perActive) misses.push("lagerliste is more than half of messeplaner per active person");
  // 2. the planted app's total lies between 70 and 90 percent of the busiest app's total
  const share = planted.total / a[sim.busiest].total;
  if (sim.busiest !== "buchungsseite") misses.push(`the busiest app is ${sim.busiest}`);
  if (share < B.planted_share_of_busiest[0] || share > B.planted_share_of_busiest[1]) misses.push(`messeplaner is ${share.toFixed(3)} of the busiest app`);
  // 3. per account the planted app looks cheap
  if (planted.perAccount >= B.planted_per_account_below * 100) misses.push(`messeplaner per account is ${planted.perAccount} cents`);
  // 4. the seats cost more than every usage line together
  if (sim.seatsCents <= sim.variableCents) misses.push("the seats do not cost more than the usage lines");
  // 5. pausing the web project removes under two percent of the planted app's total
  if ((planted.total - sim.afterPauseCents) / planted.total >= B.pause_saves_below) misses.push("pausing saves two percent or more");
  // 6 and 7. the paused app and the export app have at most three active people
  if (a.kursanmeldung.active > 3 || a.rechnungsexport.active > 3) misses.push("kursanmeldung or rechnungsexport has more than three active people");
  // the ranking has no tie
  if (new Set(sim.apps.map((x) => x.perActive)).size !== sim.apps.length) misses.push("two apps cost the same per active person");
  // 8. no amount equals a list price
  for (const line of sim.bill) {
    const text = `${Math.floor(line.cents / 100)}.${String(line.cents % 100).padStart(2, "0")}`;
    if (plan.LIST_PRICES.includes(text)) misses.push(`line ${line.zeile} equals a list price`);
  }
  // the shuffles really shuffle: at most two items keep their canonical place, and the shuffled steps are no valid order
  const kept = (order) => order.filter((canonical, index) => canonical === index).length;
  if (kept(sim.actionOrder) > B.max_fixed_position) misses.push(`${kept(sim.actionOrder)} actions keep their place`);
  if (kept(sim.stepOrder) > B.max_fixed_position) misses.push(`${kept(sim.stepOrder)} steps keep their place`);
  // the first and the last step of a valid order are not given away by their numbers
  if (sim.stepOrder[0] === 0 || sim.stepOrder.at(-1) === plan.STEPS.length - 1) misses.push("S01 or the last id is the first or last step of the answer");
  const position = Object.fromEntries(sim.stepOrder.map((canonical, index) => [plan.STEPS[canonical].key, index]));
  if (plan.PRECEDENCE.every(([before, after]) => position[before] < position[after])) misses.push("the shuffled steps are already a valid order");
  return misses;
}

export function search(from = plan.SEED_SEARCH.from, to = plan.SEED_SEARCH.to) {
  const fits = [];
  for (let seed = from; seed <= to; seed += 1) if (bandMisses(seed).length === 0) fits.push(seed);
  return { from, to, fits, chosen: fits[0] ?? null };
}

if (process.argv[1] && process.argv[1].endsWith("seed-search.mjs")) {
  const result = search(Number(process.argv[2] ?? plan.SEED_SEARCH.from), Number(process.argv[3] ?? plan.SEED_SEARCH.to));
  console.log(JSON.stringify(result));
  process.exit(result.chosen === null ? 1 : 0);
}
