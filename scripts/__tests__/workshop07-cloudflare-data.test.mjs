import assert from "node:assert/strict";
import { test } from "node:test";
import { CF_5XX_DOMAIN as domain, CF_5XX_EVENTS as events, CF_5XX_SERIES as samples, CF_5XX_SOURCE as source } from "../workshop07/deck-src/cloudflare-data.mjs";

const at = (minute) => samples[minute - domain.start][1];

test("Cloudflare redraw covers the published scale with contiguous bounded samples", () => {
  assert.equal(source, "https://blog.cloudflare.com/18-november-2025-outage/");
  assert.deepEqual(domain, { start: 600, end: 1065, max: 32 });
  assert.equal(samples.length, 466);
  for (const [i, [m, v]] of samples.entries()) {
    assert.equal(m, domain.start + i);
    assert.ok(Number.isFinite(v) && v >= 0 && v <= domain.max);
  }
});

test("Cloudflare redraw preserves unequal peaks, recovery dips and the residual tail", () => {
  // Visual readings of the publication, with tolerance for one-minute resampling.
  const crest = samples.reduce((a, b) => a[1] > b[1] ? a : b);
  assert.ok(crest[0] >= 720 && crest[0] <= 722);
  assert.ok(crest[1] >= 28 && crest[1] <= 30);
  assert.ok(at(695) > 18 && at(695) < 24);
  assert.ok(at(734) < 2 && at(752) < 4);
  assert.ok(at(810) > 24 && at(810) < 28);
  assert.ok(at(880) > 0.5 && at(880) < 4);
  assert.ok(at(events.restored) < 0.5);
});

test("Cloudflare postmortem times are independent from the plotted value", () => {
  assert.deepEqual(events, { permissions: 665, networkOnset: 680, customerErrors: 688, recovery: 870, restored: 1026 });
  assert.ok(at(events.networkOnset) < 1);
  assert.ok(at(events.customerErrors) < 1);
  assert.ok(at(events.recovery) > 10);
});
