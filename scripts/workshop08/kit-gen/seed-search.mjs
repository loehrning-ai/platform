#!/usr/bin/env node
/**
 * Seed search: tries seeds until every target band of plan.mjs holds. The bands were written first and are never moved;
 * the chosen seed and the number of attempts go into the kit's CHANGELOG.md (through plan.mjs).
 *
 *   node scripts/workshop08/kit-gen/seed-search.mjs [from] [to]
 *
 * Among the seeds that fit, the one whose numbers lie nearest to the middle of their bands is chosen.
 */
import { simulate } from "./generate.mjs";
import { BAND } from "./plan.mjs";

/** The numbers of one seed that have a band. */
export function measures(seed) {
  const sim = simulate(seed);
  return {
    people_buchungsseite: sim.people,
    promote_minute_of_day: sim.promote.hour * 60 + sim.promote.minute_in_hour,
    promote_minute_in_hour: sim.promote.minute_in_hour,
    gap_after_promote_min: sim.heartbeat.gap_after_promote_min,
    heartbeat_gap_slots: sim.heartbeat.gap_slots,
    job_dropped_runs: sim.job.dropped_runs,
    job_gap_events: sim.job.gap_events,
    checks_24h_lines: sim.log.length,
    booking_503_count: sim.booking.count_503,
    extra: {
      gapHour: Number(sim.heartbeat.gap_start.slice(11, 13)),
      falseGreenHour: sim.falseGreen.hour_utc,
      bookingHour: sim.booking.hour_utc,
      promoteHour: sim.promote.hour,
      blocking: sim.checks.filter((c) => c[2] === "head" && Number(c[3]) <= 5 && Number(c[4]) <= 1 && c[5] === "user_path").length,
    },
  };
}

/** The keys outside their band for one seed (empty when the seed fits). */
export function bandMisses(m) {
  const misses = [];
  for (const [key, band] of Object.entries(BAND)) {
    if (key === "job_gap_events_min") {
      if (m.job_gap_events < band) misses.push(`job_gap_events=${m.job_gap_events} below ${band}`);
      continue;
    }
    if (key === "checks_blocking_count") {
      if (m.extra.blocking !== band) misses.push(`blocking=${m.extra.blocking}`);
      continue;
    }
    const value = m[key];
    const okay = Array.isArray(band) ? value >= band[0] && value <= band[1] : value === band;
    if (!okay) misses.push(`${key}=${value} not in ${JSON.stringify(band)}`);
  }
  // The room reads the hour of the first sign-in line: it must be the hour of the release, and no other event may sit in it.
  const { gapHour, falseGreenHour, bookingHour, promoteHour } = m.extra;
  if (falseGreenHour !== promoteHour) misses.push("the first redirected line is not in the hour of the release");
  if (gapHour === falseGreenHour) misses.push("the heartbeat gap starts in the hour of the first redirected line");
  if (bookingHour === falseGreenHour || bookingHour === gapHour) misses.push("the booking page 503 shares an hour with the false green or the gap");
  return misses;
}

/** How far the numeric values lie from the middle of their bands: 0 is the middle, 1 is an edge. */
export function edgeDistance(m) {
  let worst = 0;
  for (const [key, band] of Object.entries(BAND)) {
    if (!Array.isArray(band) || typeof m[key] !== "number") continue;
    const half = (band[1] - band[0]) / 2;
    worst = Math.max(worst, Math.abs(m[key] - (band[0] + band[1]) / 2) / half);
  }
  return Math.round(worst * 1000) / 1000;
}

if (process.argv[1] && process.argv[1].endsWith("seed-search.mjs")) {
  const from = Number(process.argv[2] ?? 1);
  const to = Number(process.argv[3] ?? 120);
  const fits = [];
  for (let seed = from; seed <= to; seed += 1) {
    const m = measures(seed);
    if (bandMisses(m).length === 0) fits.push({ seed, edge: edgeDistance(m) });
  }
  fits.sort((a, b) => a.edge - b.edge || a.seed - b.seed);
  console.log(JSON.stringify({ from, to, fits: fits.map((f) => f.seed).sort((a, b) => a - b), chosen: fits[0]?.seed ?? null, edge: fits[0]?.edge ?? null }));
  process.exit(fits.length > 0 ? 0 : 1);
}
