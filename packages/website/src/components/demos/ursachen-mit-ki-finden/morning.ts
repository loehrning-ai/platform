import type { W07Copy } from "@/lib/demo-cases/ursachen-mit-ki-finden/copy";
import type { CourierRow, Country, LogRow, Model } from "@/lib/demo-cases/ursachen-mit-ki-finden/model";
import { COUNTRIES, sameWeekdayMean } from "@/lib/demo-cases/ursachen-mit-ki-finden/model";

/**
 * The morning check: what tools/daily_digest.py writes for one as-of morning, counted again in the browser from the
 * rows per day the model carries (no row of the kit, only counts). The rules come from the kit's tools/digest.json
 * through the model; morning.test.ts holds every morning to the kit's finished sample morning reports. A table the
 * visitor takes out (the courier data) is treated as absent from the database, as build_db.py --skip leaves it.
 * Pure functions: no DOM, no clock.
 */

export type TableStatus = "ok" | "late" | "thin" | "missing";
export type TableKind = "daily" | "event" | "reference";

export interface HealthItem {
  readonly table: string;
  readonly kind: TableKind;
  readonly present: boolean;
  readonly rows: number;
  /** Day index of the last day with rows before the morning, or null. */
  readonly last: number | null;
  readonly yesterday: number | null;
  readonly usual: number | null;
  readonly status: TableStatus;
}

export interface HealthCounts {
  readonly ok: number;
  readonly late: number;
  readonly thin: number;
  readonly missing: number;
  readonly fresh: number;
  readonly total: number;
}

export interface MorningSegment {
  readonly country: Country;
  readonly band: "heavy" | "light";
  /** Orders the day before yesterday and yesterday. */
  readonly seen: readonly [number, number];
  readonly usual: readonly [number, number];
  readonly flagged: boolean;
  /** The tables this flag needs that are missing or late: then the flag is uncertain. */
  readonly uncertain: readonly string[];
}

export type NearItem =
  | { readonly kind: "change"; readonly date: string; readonly offset: number; readonly row: LogRow }
  | { readonly kind: "courier"; readonly date: string; readonly offset: number; readonly row: CourierRow; readonly sameBand: boolean };

export interface NearBlock {
  readonly country: Country;
  readonly band: "heavy" | "light";
  readonly firstLow: string;
  readonly items: readonly NearItem[];
}

export type NoVerdict = { readonly kind: "tables"; readonly tables: readonly string[] } | { readonly kind: "fresh"; readonly missing: number; readonly total: number } | null;

export interface MorningView {
  readonly asOf: string;
  readonly at: number;
  readonly health: readonly HealthItem[];
  readonly counts: HealthCounts;
  /** Missing or late tables, in the digest's order: the data side of the alarm. */
  readonly troubled: readonly string[];
  readonly noVerdict: NoVerdict;
  readonly segments: readonly MorningSegment[];
  readonly flagged: readonly MorningSegment[];
  /** The tables the flagged segments need that are missing or late, in the digest's order. */
  readonly unsure: readonly string[];
  readonly near: readonly NearBlock[];
  readonly announced: readonly CourierRow[];
  /** The exit code of --alert-exit for this morning. */
  readonly exit: number;
}

/** The tables the digest needs to count any order (COUNT_TABLES in daily_digest.py). */
export const COUNT_TABLES = ["orders", "order_lines", "products"] as const;

const BAND: Readonly<Record<"heavy" | "light", "over_2kg" | "up_to_2kg">> = { heavy: "over_2kg", light: "up_to_2kg" };

/** The first and last morning the scrubber offers: the digest needs four weeks of history before the day before yesterday. */
export function morningRange(model: Model): { readonly from: number; readonly to: number } {
  const orders = model.morning.tableDays.orders ?? [];
  const first = Math.max(0, orders.findIndex((rows) => rows > 0));
  return { from: first + 7 * model.morning.rules.weeks + 2, to: model.series.days.length - 1 };
}

function healthOf(model: Model, at: number, absent: ReadonlySet<string>): readonly HealthItem[] {
  const { health, tableDays, tableRows, rules } = model.morning;
  return health.tables.map((table): HealthItem => {
    const kind: TableKind = health.daily.includes(table) ? "daily" : health.event.includes(table) ? "event" : "reference";
    if (absent.has(table)) return { table, kind, present: false, rows: 0, last: null, yesterday: null, usual: null, status: "missing" };
    if (kind === "reference") {
      const rows = tableRows[table] ?? 0;
      return { table, kind, present: true, rows, last: null, yesterday: null, usual: null, status: rows > 0 ? "ok" : "missing" };
    }
    const counts = (tableDays[table] ?? []).slice(0, Math.max(0, at));
    const rows = counts.reduce((sum, value) => sum + value, 0);
    const days = counts.flatMap((value, day) => (value > 0 ? [day] : []));
    const first = days[0] ?? null;
    const last = days.at(-1) ?? null;
    const yesterday = counts[at - 1] ?? 0;
    const allowed = health.maxAge[table] ?? health.defaultMaxAge;
    if (last === null || last < at - allowed) return { table, kind, present: true, rows, last, yesterday, usual: null, status: rows > 0 ? "late" : "missing" };
    if (kind !== "daily") return { table, kind, present: true, rows, last, yesterday, usual: null, status: "ok" };
    const usual = Array.from({ length: rules.weeks }, (_, step) => counts[at - 1 - 7 * (step + 1)] ?? 0).reduce((sum, value) => sum + value, 0) / rules.weeks;
    const history = first !== null && at - 1 - 7 * rules.weeks >= first;
    const thin = history && usual >= rules.volumeMinRows && yesterday / usual < 1 - rules.volumePct / 100;
    return { table, kind, present: true, rows, last, yesterday, usual, status: thin ? "thin" : "ok" };
  });
}

export function healthCounts(health: readonly HealthItem[]): HealthCounts {
  const count = (status: TableStatus) => health.filter((item) => item.status === status).length;
  const ok = count("ok");
  const thin = count("thin");
  return { ok, late: count("late"), thin, missing: count("missing"), fresh: ok + thin, total: health.length };
}

function noVerdictOf(model: Model, health: readonly HealthItem[]): NoVerdict {
  const absent = COUNT_TABLES.filter((table) => health.find((item) => item.table === table)?.present === false);
  if (absent.length > 0) return { kind: "tables", tables: absent };
  const fresh = model.morning.health.daily.map((table) => {
    const item = health.find((entry) => entry.table === table);
    return { table, ok: Boolean(item?.present && item.yesterday) };
  });
  const missing = fresh.filter((entry) => !entry.ok).map((entry) => entry.table);
  if (missing.includes("orders") || 2 * missing.length > fresh.length) return { kind: "fresh", missing: missing.length, total: fresh.length };
  return null;
}

const dayOf = (model: Model, at: number): string => model.series.days[at] ?? "";
const addDays = (iso: string, count: number): string => new Date(Date.parse(`${iso}T00:00:00Z`) + count * 86_400_000).toISOString().slice(0, 10);

/** The digest of one morning (day index `at`), with the tables in `absent` left out of the database. */
export function morningView(model: Model, at: number, absent: readonly string[] = []): MorningView {
  const { series, morning, log, courier } = model;
  const { rules, health: spec } = morning;
  const gone = new Set(absent);
  const health = healthOf(model, at, gone);
  const counts = healthCounts(health);
  const troubled = health.filter((item) => item.status === "missing" || item.status === "late").map((item) => item.table);
  const noVerdict = noVerdictOf(model, health);
  const asOf = dayOf(model, at);
  const historyFrom = morningRange(model).from - 2;
  const segments: MorningSegment[] = [];
  const near: NearBlock[] = [];
  let announced: readonly CourierRow[] = [];
  if (noVerdict?.kind !== "tables") {
    const changes = gone.has("change_log") ? [] : log;
    const rows = gone.has("courier_services") ? [] : courier;
    // As tools/daily_digest.py: without yesterday's data there is no movement, no alert and no list of nearby changes.
    for (const country of noVerdict ? [] : COUNTRIES) {
      for (const band of ["heavy", "light"] as const) {
        const values = series.orders[country][band];
        const seen = [values[at - 2] ?? 0, values[at - 1] ?? 0] as const;
        const usual = [sameWeekdayMean(values, at - 2, rules.weeks), sameWeekdayMean(values, at - 1, rules.weeks)] as const;
        const low = seen.every((value, index) => value <= (rules.flagDayPct / 100) * (usual[index] as number));
        const short = usual[0] + usual[1] - seen[0] - seen[1];
        const flagged = at - 2 >= historyFrom && low && short >= rules.flagShort;
        const uncertain = flagged ? spec.flagNeeds.filter((table) => troubled.includes(table)) : [];
        segments.push({ country, band, seen, usual, flagged, uncertain });
        if (!flagged) continue;
        let start = at - 2;
        while (start - 1 >= historyFrom && (values[start - 1] ?? 0) <= (rules.lowDayPct / 100) * sameWeekdayMean(values, start - 1, rules.weeks)) start -= 1;
        const from = dayOf(model, Math.max(0, start - rules.changeWindowDays));
        const until = dayOf(model, at - 1);
        const first = dayOf(model, start);
        const offset = (date: string) => series.days.indexOf(date) - start;
        const items: NearItem[] = [
          ...changes.filter((row) => (row.scope === country || row.scope === "all") && row.date >= from && row.date <= until).map((row) => ({ kind: "change" as const, date: row.date, offset: offset(row.date), row })),
          ...rows.filter((row) => row.country === country && row.from >= from && row.from <= until).map((row) => ({ kind: "courier" as const, date: row.from, offset: offset(row.from), row, sameBand: row.band === BAND[band] })),
        ].sort((a, b) => a.date.localeCompare(b.date) || a.row.id.localeCompare(b.row.id));
        near.push({ country, band, firstLow: first, items });
      }
    }
    const horizon = addDays(asOf, rules.announceDays);
    announced = rows.filter((row) => row.from > asOf && row.from <= horizon);
  }
  const flagged = noVerdict ? [] : segments.filter((segment) => segment.flagged);
  const unsure = spec.tables.filter((table) => flagged.some((segment) => segment.uncertain.includes(table)));
  const exit = noVerdict || troubled.length > 0 ? morning.exit.data : flagged.length > 0 ? morning.exit.flagged : morning.exit.calm;
  return { asOf, at, health, counts, troubled, noVerdict, segments, flagged, unsure, near, announced, exit };
}

/** The courier tables the toggle takes out: the two tables of the kit's missing sample (health.missing.tables). */
export const courierTables = (model: Model): readonly string[] => model.morning.missingTables;

/** The transcripts in notes/ dated before the morning: the meetings the on-alert prompt may read. */
export function notesBefore(model: Model, asOf: string): readonly string[] {
  return model.morning.notes.filter((note) => note.date < asOf).map((note) => note.file);
}

/* The words of the morning report for one morning, the way tools/daily_digest.py puts them together (subject, data status line). */

/**
 * `alerts` gives the count of alerts its singular and plural ("1 Alarm", "2 Alarme") for a subject that says {alerts};
 * a subject that says {n} gets the bare count. Optional, so copy without it still fits.
 */
export type MorningWords = Pick<W07Copy["morning"], "subject" | "unsureSuffix" | "parts" | "healthLine" | "healthLineBad"> & {
  readonly alerts?: { readonly one: string; readonly many: string };
  /** The subject when more than one of the counting tables is missing ("fehlen"); the script picks it by count. */
  readonly noCountMore?: string;
};

/** The words tools/daily_digest.py writes (its TEXTS), letter for letter; morning.test.ts holds them to the kit's samples. */
export const KIT_WORDS: Readonly<Record<"de" | "en", MorningWords>> = {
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

const fill = (text: string, values: Readonly<Record<string, string | number>>): string => text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));

/** "2 fehlen, 1 zu spät" (and the tables with few rows unless alarmOnly), or "". */
export function healthParts(view: MorningView, words: MorningWords, alarmOnly = false): string {
  const { counts } = view;
  const parts: string[] = [];
  if (counts.missing) parts.push(fill(counts.missing === 1 ? words.parts.missing : words.parts.missingMore, { n: counts.missing }));
  if (counts.late) parts.push(fill(words.parts.late, { n: counts.late }));
  if (counts.thin && !alarmOnly) parts.push(fill(words.parts.thin, { n: counts.thin }));
  return parts.join(", ");
}

export function healthLine(view: MorningView, words: MorningWords): string {
  const parts = healthParts(view, words);
  return fill(parts ? words.healthLineBad : words.healthLine, { fresh: view.counts.fresh, total: view.counts.total, parts });
}

/** The subject line of the morning's e-mail; the date is the ISO day, as in the kit. */
export function subjectLine(view: MorningView, words: MorningWords): string {
  const date = view.asOf;
  if (view.noVerdict?.kind === "tables") return fill(view.noVerdict.tables.length > 1 && words.noCountMore ? words.noCountMore : words.subject.noCount, { date, tables: view.noVerdict.tables.join(", ") });
  if (view.noVerdict) return fill(words.subject.stale, { date });
  const parts = healthParts(view, words, true);
  const n = view.flagged.length;
  const alerts = words.alerts ? fill(n === 1 ? words.alerts.one : words.alerts.many, { n }) : String(n);
  if (parts && n) return fill(words.subject.healthFlag, { date, parts, n, alerts, unsure: view.unsure.length ? words.unsureSuffix : "" });
  if (parts) return fill(words.subject.health, { date, parts });
  if (n) return fill(words.subject.flag, { date, n, alerts });
  return fill(words.subject.calm, { date });
}
