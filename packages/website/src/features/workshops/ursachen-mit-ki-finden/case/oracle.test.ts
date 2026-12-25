/**
 * Every number the W07 demo draws equals the answer key of the kit it ships with: the model counts the twelve
 * CSV files of the zip again (its own parser, no code of the kit generator) and meets answers/expected.json,
 * and its alert rule meets the three sample mornings of the answer key.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { mean, movementAsOf, STRATA, SUSPECTS, type Model } from "./model";
import { modelFor, rawKit } from "./kit";

const close = (a: number, b: number, digits = 1) => expect(Math.round(a * 10 ** digits) / 10 ** digits).toBe(Math.round(b * 10 ** digits) / 10 ** digits);

describe.each(["en", "de"] as const)("the %s model against answers/expected.json", (locale) => {
  const raw = rawKit(locale);
  const model: Model = modelFor(locale);
  const { facts, series } = model;
  const at = (iso: string) => series.days.indexOf(iso);

  it("counts the days and the rows of every layer", () => {
    expect(series.days).toHaveLength(facts.days);
    expect(series.days[0]).toBe(facts.firstDay);
    expect(series.days.at(-1)).toBe(facts.lastDay);
    for (const stratum of STRATA) {
      expect(model.rows[stratum.id], stratum.id).toBe(stratum.tables.reduce((sum, table) => sum + (raw.expected[`rows.${table}`] as number), 0));
    }
    const dataRows = Object.values(model.rows).reduce((sum, rows) => sum + rows, 0);
    expect(dataRows).toBe(Object.entries(raw.expected).filter(([key]) => key.startsWith("rows.")).reduce((sum, [, value]) => sum + (value as number), 0));
  });

  it("finds the first low day and the German drop", () => {
    const de = series.orders.DE.total;
    const low = at(facts.firstLowDay);
    expect(low).toBeGreaterThan(28);
    const below = (day: number) => (de[day] as number) < 0.85 * mean([7, 14, 21, 28].map((back) => de[day - back] as number), 0, 4);
    expect(below(low)).toBe(true);
    expect(series.days.slice(28, low).filter((_, index) => below(28 + index))).toEqual([]);
    close(mean(de, low - 28, low), facts.deBase);
    close(mean(de, low, series.days.length), facts.deAfter);
    expect(Math.round(100 * (1 - mean(de, low, series.days.length) / mean(de, low - 28, low)) * 10) / 10).toBeCloseTo(facts.deDropPct, 1);
    const nl = series.orders.NL.total;
    close((100 * (mean(nl, low, series.days.length) - mean(nl, low - 28, low))) / mean(nl, low - 28, low), facts.nlChangePct);
  });

  it("joins the courier row with the German heavy parcels", () => {
    const boundary = at(facts.boundary);
    expect(facts.boundary).toBe(facts.firstLowDay);
    const heavy = series.orders.DE.heavy;
    const light = series.orders.DE.light;
    close(mean(heavy, boundary - 28, boundary), facts.deHeavyBase);
    close(mean(heavy, boundary, heavy.length), facts.deHeavyAfter);
    close((100 * (mean(heavy, boundary, heavy.length) - mean(heavy, boundary - 28, boundary))) / mean(heavy, boundary - 28, boundary), facts.deHeavyChangePct);
    close((100 * (mean(light, boundary, light.length) - mean(light, boundary - 28, boundary))) / mean(light, boundary - 28, boundary), facts.deLightChangePct);
    close(mean(series.shipPass, boundary - 28, boundary), facts.shipPassBase);
    close(mean(series.shipPass, boundary, series.shipPass.length), facts.shipPassAfter);
  });

  it("holds the Austrian prediction and the Dutch decoy", () => {
    const from = at(facts.atFrom);
    const heavy = series.orders.AT.heavy;
    close(mean(heavy, from - 28, from), facts.atBase);
    close(mean(heavy, from, heavy.length), facts.atAfter);
    close((100 * (mean(heavy, from, heavy.length) - mean(heavy, from - 28, from))) / mean(heavy, from - 28, from), facts.atChangePct);
    const light = series.orders.AT.light;
    close((100 * (mean(light, from, light.length) - mean(light, from - 28, from))) / mean(light, from - 28, from), facts.atLightChangePct);
    const nl = series.orders.NL.heavy;
    const nlChange = (day: number) => (100 * (mean(nl, day, nl.length) - mean(nl, day - 28, day))) / mean(nl, day - 28, day);
    // The answer key measures the Netherlands over the Austrian windows; around its own changed row the line moves by noise only (under 8 percent).
    expect(Math.abs(nlChange(from) - facts.nlHeavyChangePct)).toBeLessThan(0.5);
    expect(Math.abs(nlChange(at(facts.boundary)))).toBeLessThan(8);
    expect(facts.nlPromiseChanged).toBe(false);
    expect(facts.nlFalls).toBe(false);
  });

  it("reads the change log and the courier rows", () => {
    expect(model.log).toHaveLength(facts.logEntries);
    expect(model.log.filter((row) => /courier|kurier/i.test(`${row.source} ${row.text}`))).toHaveLength(facts.logCourierRows);
    expect(model.log.filter((row) => row.date > facts.firstLowDay)[0]?.date).toBe(facts.firstAfter);
    expect(model.log.find((row) => row.date === facts.deployDate)?.source).toBe("deploy");
    expect(model.log.find((row) => row.date === facts.metaDate)?.source).toBe("meta_ads");
    const de = model.courier.find((row) => row.country === "DE" && row.band === "over_2kg" && row.from === facts.firstLowDay);
    expect(de?.service).toBe(raw.expected["courier.de_heavy_service_after"]);
    expect(model.courier.find((row) => row.country === "AT" && row.band === "over_2kg" && row.from === facts.atFrom)).toBeDefined();
  });

  it("carries the verdict of every suspect", () => {
    for (const suspect of SUSPECTS) expect(model.drill[suspect.id].verdict, suspect.id).toBe(raw.expected[`test.${suspect.id}`]);
    expect(model.drill.delivery.verdict).toBe("supported");
    expect(model.drill.deploy.verdict).toBe("refuted");
    expect(facts.causeSource).toBe("courier_services");
    expect(facts.paretoTop).toBe("DE over_2kg");
  });

  it("flags the same segments as the three sample mornings", () => {
    const flagged = (asOf: string) => movementAsOf(series, asOf).filter((move) => move.flagged).map((move) => `${move.country} ${move.band === "heavy" ? "over_2kg" : "up_to_2kg"}`);
    for (const date of raw.expected["digest.sample_dates"] as string[]) expect(flagged(date), date).toEqual(raw.expected[`digest.flagged.${date}`]);
    expect(flagged(facts.flagDe)).toEqual(["DE over_2kg"]);
    const move = movementAsOf(series, facts.flagDe).find((entry) => entry.country === "DE" && entry.band === "heavy");
    expect([move?.dayBefore, move?.yesterday]).toEqual([12, 13]);
    expect(model.example).toContain("DE");
  });

  it("reads the briefing sentence, the step prompts, the example briefing and the instructions from the zip", () => {
    expect(model.briefing).toBe(locale === "de" ? "Wie lief’s gestern? Irgendwas auffällig?" : "How did yesterday go? Anything off?");
    expect(model.prompts.step1.endsWith("?")).toBe(true);
    expect(model.prompts.step4.length).toBeGreaterThan(20);
    expect(model.example).toMatch(locale === "de" ? /^Beispiel: / : /^Example: /);
    expect(model.instructions.split("\n").filter((line) => line.startsWith("## "))).toHaveLength(5);
  });
});
