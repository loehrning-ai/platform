/**
 * The morning briefing the demo counts, against the repository's reference reports of each edition
 * (workshops/ursachen-mit-ki-finden/kit-gen/briefing/reference/: calm, one German alert, two alerts, missing courier data, a stopped
 * Meta export): the same subject line, data status line, alerts, nearby dates and announced rows, and the same table
 * counts as answers/expected.json. The words are the reference reports' own; the demo shows its own subjects.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { KIT_ZIPS, modelFor, rawKit, readKitZip } from "@/features/workshops/ursachen-mit-ki-finden/case/kit";
import type { Model } from "@/features/workshops/ursachen-mit-ki-finden/case/model";
import { readZipText } from "@/lib/zip/read";
import { courierTables, healthLine, morningRange, morningView, notesBefore, subjectLine, type MorningView, type MorningWords } from "./morning";

const REFERENCE = path.resolve(process.cwd(), "..", "..", "workshops", "ursachen-mit-ki-finden", "kit-gen", "briefing", "reference");

/** The text/plain part of a reference .eml file. */
function plainPart(eml: string): string {
  const start = eml.indexOf('Content-Type: text/plain; charset="utf-8"');
  if (start < 0) throw new Error("the reference e-mail has no text part");
  const body = eml.slice(eml.indexOf("\n\n", start) + 2);
  const end = body.indexOf("\n--sivec-digest-");
  return (end < 0 ? body : body.slice(0, end)).trim();
}

/** The words of the reference reports (kit-gen/briefing/daily_digest.py TEXTS), letter for letter. */
const REPORT_WORDS: Readonly<Record<"de" | "en", MorningWords>> = {
  de: {
    subject: {
      calm: "Sivec Morgenbericht {date}: alles ruhig",
      flag: "Sivec Morgenbericht {date}: {alerts}",
      health: "Sivec Morgenbericht {date}: Datenstand: {parts}",
      healthFlag: "Sivec Morgenbericht {date}: Datenstand: {parts}; {alerts}{unsure}",
      stale: "Sivec Morgenbericht {date}: keine aktuellen Daten",
      noCount: "Sivec Morgenbericht {date}: kein Urteil, {tables} fehlt",
    },
    unsureSuffix: ", unsicher",
    parts: { missing: "{n} fehlt", missingMore: "{n} fehlen", late: "{n} zu spät", thin: "{n} mit wenig Zeilen" },
    healthLine: "Datenstand: {fresh} von {total} Tabellen aktuell.",
    healthLineBad: "Datenstand: {fresh} von {total} Tabellen aktuell; {parts}.",
    alerts: { one: "{n} Alarm", many: "{n} Alarme" },
    noCountMore: "Sivec Morgenbericht {date}: kein Urteil, {tables} fehlen",
  },
  en: {
    subject: {
      calm: "Sivec morning report {date}: all quiet",
      flag: "Sivec morning report {date}: {alerts}",
      health: "Sivec morning report {date}: data status: {parts}",
      healthFlag: "Sivec morning report {date}: data status: {parts}; {alerts}{unsure}",
      stale: "Sivec morning report {date}: no current data",
      noCount: "Sivec morning report {date}: no verdict, {tables} missing",
    },
    unsureSuffix: ", uncertain",
    parts: { missing: "{n} missing", missingMore: "{n} missing", late: "{n} late", thin: "{n} with few rows" },
    healthLine: "Data status: {fresh} of {total} tables current.",
    healthLineBad: "Data status: {fresh} of {total} tables current; {parts}.",
    alerts: { one: "{n} alert", many: "{n} alerts" },
    noCountMore: "Sivec morning report {date}: no verdict, {tables} missing",
  },
};

/** The orders table's label in the data status section of the samples (TEXTS[lang]["table"]["orders"] in the script). */
const ORDERS_LABEL = { de: "Shop: Bestellungen", en: "Shop: orders" } as const;

describe.each(["de", "en"] as const)("the %s morning briefing against the reference reports", (locale) => {
  const zip = readKitZip(locale);
  const raw = rawKit(locale, zip);
  const model = modelFor(locale);
  const words = REPORT_WORDS[locale];
  const expected = raw.expected;
  const at = (iso: string) => model.series.days.indexOf(iso);
  const sample = (name: string) => {
    const eml = readFileSync(path.join(REFERENCE, locale, `digest-${name}.eml.txt`), "utf8").replace(/\r\n/g, "\n");
    const subject = /^Subject: (.*)$/m.exec(eml)?.[1] ?? "";
    const text = plainPart(eml);
    const section = (title: string) => {
      const start = text.indexOf(`== ${title} ==`);
      const rest = text.slice(start + title.length + 6);
      const end = rest.indexOf("\n== ");
      return start < 0 ? "" : end < 0 ? rest : rest.slice(0, end);
    };
    return { subject, text, section };
  };
  const label = (view: MorningView) => view.flagged.map((segment) => `${segment.country} ${segment.band === "heavy" ? "over_2kg" : "up_to_2kg"}`);
  const isoDates = (block: string, indent: string) => [...block.matchAll(new RegExp(`^${indent}(\\d{4}-\\d{2}-\\d{2})`, "gm"))].map((match) => match[1]);

  it("writes the subject, the data status line and the alerts of every finished sample", () => {
    for (const day of expected["digest.sample_dates"] as string[]) {
      const view = morningView(model, at(day));
      const { subject, text } = sample(day);
      expect(subjectLine(view, words), day).toBe(subject);
      expect(text, day).toContain(healthLine(view, words));
      expect(label(view), day).toEqual(expected[`digest.flagged.${day}`]);
    }
  });

  it("holds the main and the calm morning to the health keys", () => {
    const main = morningView(model, at(expected["health.main.asof"] as string));
    expect([main.counts.fresh, main.counts.missing, main.counts.late, main.state]).toEqual([expected["health.main.fresh"], expected["health.main.missing"], expected["health.main.late"], "flagged"]);
    const calm = morningView(model, at(expected["health.calm.asof"] as string));
    expect([calm.counts.fresh, calm.state]).toEqual([expected["health.calm.fresh"], "calm"]);
    expect(model.morning.calmDay).toBe(expected["health.calm.asof"]);
  });

  it("names the nearby changes and the announced courier rows of the samples", () => {
    for (const day of expected["digest.sample_dates"] as string[]) {
      const view = morningView(model, at(day));
      const { section } = sample(day);
      const near = section(locale === "de" ? "In der Nähe" : "Nearby");
      expect(view.near.flatMap((block) => block.items.map((item) => item.date)), day).toEqual(isoDates(near, " {4}"));
      expect(view.near.map((block) => block.firstLow), day).toEqual([...near.matchAll(/^ {2}\S.*?(\d{4}-\d{2}-\d{2})$/gm)].map((match) => match[1]));
      const announced = section(locale === "de" ? "Angekündigt" : "Announced");
      expect(view.announced.map((row) => row.from), day).toEqual([...announced.matchAll(/(\d{4}-\d{2}-\d{2})/g)].map((match) => match[1]));
    }
  });

  it("counts yesterday and the usual of the orders table as the main sample does", () => {
    const view = morningView(model, at("2026-11-04"));
    const orders = view.health.find((item) => item.table === "orders");
    const line = sample("2026-11-04").section(locale === "de" ? "Datenstand" : "Data status").split("\n").find((entry) => entry.includes(ORDERS_LABEL[locale])) ?? "";
    const numbers = [...line.matchAll(/(\d+(?:[.,]\d)?)(?=[ ,]|$)/g)].map((match) => Number((match[1] as string).replace(",", "."))).filter((value) => value < 2000);
    expect(numbers.slice(-2)).toEqual([orders?.yesterday, orders?.usual]);
  });

  it("marks the alert uncertain and names the missing courier tables first when the courier data is missing", () => {
    expect(courierTables(model)).toEqual(expected["health.missing.tables"]);
    const view = morningView(model, at(expected["health.main.asof"] as string), courierTables(model));
    const { subject, text } = sample(expected["health.missing.sample"] as string);
    expect(subjectLine(view, words)).toBe(subject);
    expect(text.split("\n")[2]).toBe(healthLine(view, words));
    expect(view.troubled).toEqual(expected["health.missing.tables"]);
    expect([view.counts.fresh, view.counts.missing, view.counts.late, view.state]).toEqual([expected["health.missing.fresh"], expected["health.missing.missing"], expected["health.missing.late"], "data"]);
    expect(label(view)).toEqual(expected["health.missing.flagged"]);
    expect(view.flagged.filter((segment) => segment.uncertain.length > 0).map((segment) => `${segment.country} over_2kg`)).toEqual(expected["health.missing.uncertain"]);
    expect(view.unsure).toEqual(["courier_services"]);
    expect(view.announced).toEqual([]);
  });

  it("finds the late Meta export of the stale sample when its rows stop", () => {
    const stop = at(expected["health.stale.stop"] as string);
    const late = expected["health.stale.late_table"] as string;
    const days = model.morning.tableDays[late] as readonly number[];
    const stopped: Model = { ...model, morning: { ...model.morning, tableDays: { ...model.morning.tableDays, [late]: days.map((rows, day) => (day >= stop ? 0 : rows)) } } };
    const view = morningView(stopped, at(expected["health.main.asof"] as string), courierTables(model));
    const { subject } = sample(expected["health.stale.sample"] as string);
    expect(subjectLine(view, words)).toBe(subject);
    expect([view.counts.fresh, view.counts.missing, view.counts.late, view.state]).toEqual([expected["health.stale.fresh"], expected["health.stale.missing"], expected["health.stale.late"], "data"]);
    expect(model.series.days[view.health.find((item) => item.table === late)?.last ?? -1]).toBe(expected["health.stale.last_day"]);
  });

  it("raises the first German alert and the first Austrian alert on the answer key's mornings", () => {
    const { from, to } = morningRange(model);
    const views = Array.from({ length: to - from + 1 }, (_, step) => morningView(model, from + step));
    expect(views.find((view) => view.flagged.some((s) => s.country === "DE"))?.asOf).toBe(model.facts.flagDe);
    expect(views.find((view) => view.flagged.some((s) => s.country === "AT"))?.asOf).toBe(model.facts.flagAt);
    expect(views.every((view) => view.counts.missing === 0)).toBe(true);
    expect(views.filter((view) => view.state === "calm").length).toBeGreaterThan(0);
    for (const view of views) expect(subjectLine(view, words), view.asOf).not.toMatch(/\{\w+\}/);
  });

  it("digs in with the kit's prompt byte for byte and the notes dated before the morning", () => {
    expect(model.morning.digIn).toBe((readZipText(zip, `${KIT_ZIPS[locale].root}/prompts/dig-in.md`) ?? "").trim());
    expect(model.briefing).toBe((readZipText(zip, `${KIT_ZIPS[locale].root}/prompts/morning.md`) ?? "").trim());
    expect(model.morning.digIn).not.toMatch(/\{\{/);
    expect(model.morning.notes.map((note) => note.file)).toEqual(expected["notes.files"]);
    for (const note of model.morning.notes) expect(readZipText(zip, `${KIT_ZIPS[locale].root}/${note.file}`), note.file).not.toBeNull();
    expect(notesBefore(model, model.facts.flagDe)).toEqual((expected["notes.files"] as string[]).filter((file) => file < `notes/${model.facts.flagDe}`));
  });

  it("counts the twelve tables the way answers/expected.json names them", () => {
    expect(model.morning.health.tables).toHaveLength(expected["health.sources"] as number);
    expect(model.morning.health.flagNeeds).toEqual(expected["health.flag_needs"]);
    expect(Object.keys(model.morning.tableDays).length + Object.keys(model.morning.tableRows).length).toBe(expected["health.sources"]);
  });
});
