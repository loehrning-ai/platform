/**
 * What the W07 stage draws: plain data computed from the kit's CSV files and answers/expected.json
 * (kit.ts reads the zip on the server and calls buildModel). Every number the demo prints comes from
 * `facts` (expected.json) or from a series counted here; oracle.test.ts holds both to the answer key.
 * No clock, no network, no randomness. Client files import only types from this module.
 */
import { parseTable } from "./csv";

export type Country = "DE" | "AT" | "NL";
export type BandId = "heavy" | "light";
export type StratumId = "ads" | "web" | "shop" | "stock" | "pay" | "courier" | "support" | "log";
export type SuspectId = "deploy" | "meta" | "payment" | "goods_demand" | "delivery";
export type Verdict = "supported" | "refuted" | "small" | "undecided";

/** The eight layers, top to bottom, and the kit tables each one holds. */
export const STRATA: readonly { readonly id: StratumId; readonly tables: readonly string[] }[] = [
  { id: "ads", tables: ["meta_ads_daily", "google_ads_daily"] },
  { id: "web", tables: ["web_funnel_daily"] },
  { id: "shop", tables: ["products", "orders", "order_lines"] },
  { id: "stock", tables: ["stock_daily"] },
  { id: "pay", tables: ["payments_hourly"] },
  { id: "courier", tables: ["courier_services", "shipments"] },
  { id: "support", tables: ["tickets"] },
  { id: "log", tables: ["change_log"] },
];

export const SUSPECTS: readonly { readonly id: SuspectId; readonly stratum: StratumId }[] = [
  { id: "deploy", stratum: "log" },
  { id: "meta", stratum: "ads" },
  { id: "payment", stratum: "pay" },
  { id: "goods_demand", stratum: "stock" },
  { id: "delivery", stratum: "courier" },
];

export const COUNTRIES: readonly Country[] = ["DE", "AT", "NL"];

export interface CountrySeries {
  readonly total: readonly number[];
  readonly heavy: readonly number[];
  readonly light: readonly number[];
}

export interface LogRow {
  readonly id: string;
  readonly date: string;
  readonly source: string;
  readonly scope: string;
  readonly text: string;
}

export interface CourierRow {
  readonly id: string;
  readonly country: Country;
  readonly band: "up_to_2kg" | "over_2kg";
  readonly service: string;
  readonly daysMin: number;
  readonly daysMax: number;
  readonly cost: string;
  readonly from: string;
  readonly to: string;
}

export interface DrillResult {
  readonly verdict: Verdict;
  /** The numbers the core sample carries, already formatted as numbers (not prose). */
  readonly values: readonly (readonly [key: string, value: number | boolean])[];
}

export interface Facts {
  readonly firstDay: string;
  readonly lastDay: string;
  readonly days: number;
  readonly tableCount: number;
  readonly firstLowDay: string;
  readonly deBase: number;
  readonly deAfter: number;
  readonly deDropPct: number;
  readonly deLost: number;
  readonly nlChangePct: number;
  readonly logEntries: number;
  readonly logCourierRows: number;
  readonly firstAfter: string;
  readonly deployDate: string;
  readonly metaDate: string;
  readonly paymentDate: string;
  readonly boundary: string;
  readonly deHeavyBase: number;
  readonly deHeavyAfter: number;
  readonly deHeavyChangePct: number;
  readonly deLightChangePct: number;
  readonly shipPassBase: number;
  readonly shipPassAfter: number;
  readonly paretoTop: string;
  readonly paretoShare: number;
  readonly atFrom: string;
  readonly atBase: number;
  readonly atAfter: number;
  readonly atChangePct: number;
  readonly atLightChangePct: number;
  readonly nlPromiseChanged: boolean;
  readonly nlFalls: boolean;
  readonly nlHeavyChangePct: number;
  readonly flagDe: string;
  readonly flagAt: string;
  readonly ticketId: string;
  readonly causeSource: string;
}

export interface Series {
  readonly days: readonly string[];
  readonly orders: Readonly<Record<Country, CountrySeries>>;
  /** DE share of carts that pass the shipping step, in percent, per day. */
  readonly shipPass: readonly number[];
  readonly sessionsDe: readonly number[];
  readonly metaSpendDe: readonly number[];
  readonly googleSpendDe: readonly number[];
  /** Share of failed payment attempts per day, in percent. */
  readonly payFail: readonly number[];
  readonly outOfStock: readonly number[];
  readonly tickets: readonly number[];
}

export interface Model {
  readonly facts: Facts;
  readonly series: Series;
  readonly rows: Readonly<Record<StratumId, number>>;
  readonly log: readonly LogRow[];
  readonly courier: readonly CourierRow[];
  readonly drill: Readonly<Record<SuspectId, DrillResult>>;
  readonly refuters: Readonly<Record<SuspectId, string>>;
  /** The digest of 4 Nov as a text for the take-home: plain part of the sample e-mail. */
  readonly digestText: string;
  /** The first cron line of SCHEDULING.md. */
  readonly cron: string;
  readonly prompts: Readonly<Record<"step4" | "step1", string>>;
  readonly instructions: string;
  /** What the morning check needs: the digest's own rules and the rows per day of every table. */
  readonly morning: MorningData;
}

/** The rules of tools/digest.json the morning check uses (the kit's own config, never typed here). */
export interface DigestRules {
  readonly flagDayPct: number;
  readonly flagShort: number;
  readonly lowDayPct: number;
  readonly weeks: number;
  readonly changeWindowDays: number;
  readonly announceDays: number;
  readonly volumePct: number;
  readonly volumeMinRows: number;
}

/** The data health block of tools/digest.json: the twelve tables in the digest's order and how each is judged. */
export interface HealthSpec {
  readonly tables: readonly string[];
  readonly daily: readonly string[];
  readonly event: readonly string[];
  readonly maxAge: Readonly<Record<string, number>>;
  readonly defaultMaxAge: number;
  readonly flagNeeds: readonly string[];
}

export interface MorningData {
  readonly rules: DigestRules;
  readonly health: HealthSpec;
  /** Rows per day of each daily and event table, one entry per day of the series (counted from the CSV files). */
  readonly tableDays: Readonly<Record<string, readonly number[]>>;
  /** Rows of each reference table (counted from the CSV files). */
  readonly tableRows: Readonly<Record<string, number>>;
  /** The exit codes of --alert-exit (answers/expected.json health.exit.*). */
  readonly exit: { readonly calm: number; readonly flagged: number; readonly data: number };
  /** The calm sample morning (health.calm.asof) and the tables the missing sample leaves out (health.missing.tables). */
  readonly calmDay: string;
  readonly missingTables: readonly string[];
  /** prompts/on-alert.md as the zip ships it. */
  readonly onAlert: string;
  /** The meeting transcripts in notes/ with the day each meeting took place (answers/expected.json notes.files). */
  readonly notes: readonly { readonly file: string; readonly date: string }[];
}

export type Expected = Readonly<Record<string, unknown>>;

const num = (expected: Expected, key: string): number => {
  const value = expected[key];
  if (typeof value !== "number") throw new Error(`expected.json: ${key} is not a number`);
  return value;
};
const str = (expected: Expected, key: string): string => {
  const value = expected[key];
  if (typeof value !== "string") throw new Error(`expected.json: ${key} is not a string`);
  return value;
};
const bool = (expected: Expected, key: string): boolean => {
  const value = expected[key];
  if (typeof value !== "boolean") throw new Error(`expected.json: ${key} is not a boolean`);
  return value;
};

export function factsFrom(expected: Expected): Facts {
  return {
    firstDay: str(expected, "data.first_day"),
    lastDay: str(expected, "data.last_day"),
    days: num(expected, "data.days"),
    tableCount: num(expected, "kit.table_count"),
    firstLowDay: str(expected, "problem.first_low_day"),
    deBase: num(expected, "problem.de_per_day_base"),
    deAfter: num(expected, "problem.de_per_day_after"),
    deDropPct: num(expected, "problem.de_drop_pct"),
    deLost: num(expected, "problem.de_lost_orders"),
    nlChangePct: num(expected, "problem.nl_change_pct"),
    logEntries: num(expected, "log.entries"),
    logCourierRows: num(expected, "log.courier_rows"),
    firstAfter: str(expected, "log.first_after"),
    deployDate: str(expected, "suspects.deploy_date"),
    metaDate: str(expected, "suspects.meta_date"),
    paymentDate: str(expected, "suspects.payment_date"),
    boundary: str(expected, "join.boundary_date"),
    deHeavyBase: num(expected, "join.de_heavy_per_day_base"),
    deHeavyAfter: num(expected, "join.de_heavy_per_day_after"),
    deHeavyChangePct: num(expected, "join.de_heavy_change_pct"),
    deLightChangePct: num(expected, "join.de_light_change_pct"),
    shipPassBase: num(expected, "join.funnel_de_ship_pass_base_pct"),
    shipPassAfter: num(expected, "join.funnel_de_ship_pass_after_pct"),
    paretoTop: str(expected, "pareto.top_segment"),
    paretoShare: num(expected, "pareto.top_share_pct"),
    atFrom: str(expected, "prediction.at_valid_from"),
    atBase: num(expected, "prediction.at_heavy_per_day_base"),
    atAfter: num(expected, "prediction.at_heavy_per_day_after"),
    atChangePct: num(expected, "prediction.at_heavy_change_pct"),
    atLightChangePct: num(expected, "prediction.at_light_change_pct"),
    nlPromiseChanged: bool(expected, "prediction.nl_promise_changed"),
    nlFalls: bool(expected, "prediction.nl_falls"),
    nlHeavyChangePct: num(expected, "prediction.nl_heavy_change_pct"),
    flagDe: str(expected, "digest.de_first_flag_asof"),
    flagAt: str(expected, "digest.at_first_flag_asof"),
    ticketId: str(expected, "planted.ticket_id"),
    causeSource: str(expected, "cause.source"),
  };
}

/** The core sample of each suspect: its verdict and the numbers behind it, from the answer key. */
export function drillFrom(expected: Expected): Readonly<Record<SuspectId, DrillResult>> {
  const verdict = (key: string): Verdict => {
    const value = str(expected, key);
    if (value !== "supported" && value !== "refuted" && value !== "small" && value !== "undecided") throw new Error(`expected.json: ${key} is ${value}`);
    return value;
  };
  const take = (...keys: string[]) => keys.map((key) => [key, expected[key] as number | boolean] as const);
  return {
    deploy: { verdict: verdict("test.deploy"), values: take("test.deploy.nl_change_pct", "test.deploy.drop_before_deploy") },
    meta: { verdict: verdict("test.meta"), values: take("test.meta.share_pct", "test.meta.de_light_change_pct") },
    payment: { verdict: verdict("test.payment"), values: take("test.payment.share_pct", "test.payment.lost_orders", "test.payment.drop_outlasts") },
    goods_demand: { verdict: verdict("test.goods_demand"), values: take("test.goods_demand.de_carts_change_pct", "test.goods_demand.heavy_stockout_days") },
    delivery: { verdict: verdict("test.delivery"), values: take("test.delivery.heavy_change_pct", "test.delivery.light_change_pct", "test.delivery.ship_pass_drop_pts") },
  };
}

export function refutersFrom(expected: Expected): Readonly<Record<SuspectId, string>> {
  return {
    deploy: str(expected, "hyp.deploy.refuter"),
    meta: str(expected, "hyp.meta.refuter"),
    payment: str(expected, "hyp.payment.refuter"),
    goods_demand: str(expected, "hyp.goods_demand.refuter"),
    delivery: str(expected, "hyp.delivery.refuter"),
  };
}

/** The raw text of every file the model reads. */
export interface RawKit {
  readonly expected: Expected;
  readonly files: Readonly<Record<string, string>>;
  readonly digestText: string;
  readonly scheduling: string;
  readonly prompts: Readonly<Record<"step4" | "step1", string>>;
  readonly instructions: string;
  /** tools/digest.json as text. */
  readonly digestConfig: string;
  /** prompts/on-alert.md as text. */
  readonly onAlert: string;
}

const addDays = (iso: string, count: number): string => new Date(Date.parse(`${iso}T00:00:00Z`) + count * 86_400_000).toISOString().slice(0, 10);
export const dayList = (first: string, last: string): readonly string[] => {
  const out: string[] = [];
  for (let day = first; day <= last; day = addDays(day, 1)) out.push(day);
  return out;
};

export const bandOf = (grams: number, split = 2000): BandId => (grams > split ? "heavy" : "light");

/** Orders per day, country and band: an order's weight is the sum of qty times weight_g of its lines. */
export function orderSeries(days: readonly string[], products: string, orders: string, lines: string): Readonly<Record<Country, CountrySeries>> {
  const weight = new Map<string, number>(parseTable(products).map((row) => [row.product_id as string, Number(row.weight_g)]));
  const grams = new Map<string, number>();
  for (const line of parseTable(lines)) {
    const id = line.order_id as string;
    grams.set(id, (grams.get(id) ?? 0) + Number(line.qty) * (weight.get(line.product_id as string) ?? 0));
  }
  const index = new Map(days.map((day, position) => [day, position]));
  const zero = () => days.map(() => 0);
  const cells: Record<Country, { heavy: number[]; light: number[] }> = { DE: { heavy: zero(), light: zero() }, AT: { heavy: zero(), light: zero() }, NL: { heavy: zero(), light: zero() } };
  for (const order of parseTable(orders)) {
    const country = order.country as Country;
    const at = index.get((order.created_at as string).slice(0, 10));
    if (at === undefined || !cells[country]) continue;
    cells[country][bandOf(grams.get(order.order_id as string) ?? 0)][at] += 1;
  }
  const make = (country: Country): CountrySeries => ({ heavy: cells[country].heavy, light: cells[country].light, total: days.map((_, at) => (cells[country].heavy[at] ?? 0) + (cells[country].light[at] ?? 0)) });
  return { DE: make("DE"), AT: make("AT"), NL: make("NL") };
}

/** Sum of one numeric column per day, optionally for one country. */
function perDay(days: readonly string[], text: string, dateColumn: string, valueColumn: string, country?: Country): readonly number[] {
  const index = new Map(days.map((day, position) => [day, position]));
  const out = days.map(() => 0);
  for (const row of parseTable(text)) {
    if (country && row.country !== country) continue;
    const at = index.get(row[dateColumn] as string);
    if (at !== undefined) out[at] = (out[at] ?? 0) + Number(row[valueColumn]);
  }
  return out;
}

export const mean = (values: readonly number[], from: number, to: number): number => {
  const slice = values.slice(from, to);
  return slice.length === 0 ? 0 : slice.reduce((sum, value) => sum + value, 0) / slice.length;
};

export function buildSeries(files: Readonly<Record<string, string>>, days: readonly string[]): Series {
  const file = (name: string) => {
    const text = files[name];
    if (text === undefined) throw new Error(`the kit has no ${name}`);
    return text;
  };
  const funnel = file("web_funnel_daily");
  const shipping = perDay(days, funnel, "date", "shipping_step", "DE");
  const payment = perDay(days, funnel, "date", "payment_step", "DE");
  const attempts = perDay(days, file("payments_hourly"), "date", "attempts");
  const failed = perDay(days, file("payments_hourly"), "date", "failed");
  const index = new Map(days.map((day, position) => [day, position]));
  const out = days.map(() => 0);
  for (const row of parseTable(file("stock_daily"))) {
    const at = index.get(row.date as string);
    if (at !== undefined && Number(row.on_hand) === 0) out[at] = (out[at] ?? 0) + 1;
  }
  const tickets = days.map(() => 0);
  for (const row of parseTable(file("tickets"))) {
    const at = index.get((row.created_at as string).slice(0, 10));
    if (at !== undefined) tickets[at] = (tickets[at] ?? 0) + 1;
  }
  return {
    days,
    orders: orderSeries(days, file("products"), file("orders"), file("order_lines")),
    shipPass: days.map((_, at) => ((shipping[at] ?? 0) === 0 ? 0 : (100 * (payment[at] ?? 0)) / (shipping[at] as number))),
    sessionsDe: perDay(days, funnel, "date", "sessions", "DE"),
    metaSpendDe: perDay(days, file("meta_ads_daily"), "date", "spend_eur", "DE"),
    googleSpendDe: perDay(days, file("google_ads_daily"), "date", "spend_eur", "DE"),
    payFail: days.map((_, at) => ((attempts[at] ?? 0) === 0 ? 0 : (100 * (failed[at] ?? 0)) / (attempts[at] as number))),
    outOfStock: out,
    tickets,
  };
}

export function logRows(text: string): readonly LogRow[] {
  return parseTable(text).map((row) => ({ id: row.change_id as string, date: (row.changed_at as string).slice(0, 10), source: row.source as string, scope: row.scope as string, text: row.text as string }));
}

export function courierRows(text: string): readonly CourierRow[] {
  return parseTable(text).map((row) => ({
    id: row.service_id as string,
    country: row.country as Country,
    band: row.weight_band as CourierRow["band"],
    service: row.service_name as string,
    daysMin: Number(row.days_min),
    daysMax: Number(row.days_max),
    cost: row.cost_eur as string,
    from: row.valid_from as string,
    to: row.valid_to as string,
  }));
}

/** The first cron line of SCHEDULING.md (a line that starts with the five time fields). */
export function cronLine(scheduling: string): string {
  const line = scheduling.split("\n").find((entry) => /^\d+ \d+ \* \* \S+ cd /.test(entry));
  if (!line) throw new Error("SCHEDULING.md has no cron line");
  return line;
}

/** The sum of the row counts of the tables of each layer, from the answer key. */
export function rowsFrom(expected: Expected): Readonly<Record<StratumId, number>> {
  const out = {} as Record<StratumId, number>;
  for (const stratum of STRATA) out[stratum.id] = stratum.tables.reduce((sum, table) => sum + num(expected, `rows.${table}`), 0);
  return out;
}

export function buildModel(raw: RawKit): Model {
  const facts = factsFrom(raw.expected);
  const days = dayList(facts.firstDay, facts.lastDay);
  if (days.length !== facts.days) throw new Error(`the kit says ${facts.days} days, the dates make ${days.length}`);
  return {
    facts,
    series: buildSeries(raw.files, days),
    rows: rowsFrom(raw.expected),
    log: logRows(raw.files.change_log as string),
    courier: courierRows(raw.files.courier_services as string),
    drill: drillFrom(raw.expected),
    refuters: refutersFrom(raw.expected),
    digestText: raw.digestText,
    cron: cronLine(raw.scheduling),
    prompts: raw.prompts,
    instructions: raw.instructions,
    morning: morningFrom(raw, days),
  };
}

const list = (expected: Expected, key: string): readonly string[] => {
  const value = expected[key];
  if (!Array.isArray(value) || value.some((entry) => typeof entry !== "string")) throw new Error(`expected.json: ${key} is not a list of strings`);
  return value as string[];
};

/** The column a digest.json day expression reads: "date" or "substr(created_at, 1, 10)". */
export function dayColumn(expression: string): string {
  const match = /^substr\((\w+), 1, 10\)$/.exec(expression);
  if (match) return match[1] as string;
  if (/^\w+$/.test(expression)) return expression;
  throw new Error(`digest.json: cannot read the day expression ${expression}`);
}

/** Rows per day of one table, by the column its day expression names; rows outside the series are left out. */
export function rowsPerDay(days: readonly string[], text: string, column: string): readonly number[] {
  const index = new Map(days.map((day, position) => [day, position]));
  const out = days.map(() => 0);
  for (const row of parseTable(text)) {
    const at = index.get((row[column] ?? "").slice(0, 10));
    if (at !== undefined) out[at] = (out[at] ?? 0) + 1;
  }
  return out;
}

export function morningFrom(raw: RawKit, days: readonly string[]): MorningData {
  const config = JSON.parse(raw.digestConfig) as {
    rules: Record<string, number>;
    daily_tables: Record<string, string>;
    health: { event_tables: Record<string, string>; max_age_days: Record<string, number>; default_max_age_days: number; flag_needs: string[] };
    tables: Record<string, unknown>;
  };
  const rule = (key: string): number => {
    const value = config.rules[key];
    if (typeof value !== "number") throw new Error(`digest.json: rules.${key} is not a number`);
    return value;
  };
  const tables = Object.keys(config.tables);
  const expressions: Record<string, string> = { ...config.daily_tables, ...config.health.event_tables };
  const file = (table: string): string => {
    const text = raw.files[table];
    if (text === undefined) throw new Error(`the kit has no ${table}`);
    return text;
  };
  const tableDays: Record<string, readonly number[]> = {};
  const tableRows: Record<string, number> = {};
  for (const table of tables) {
    const expression = expressions[table];
    if (expression) tableDays[table] = rowsPerDay(days, file(table), dayColumn(expression));
    else tableRows[table] = parseTable(file(table)).length;
  }
  const notes = list(raw.expected, "notes.files").map((path) => {
    const date = /(\d{4}-\d{2}-\d{2})/.exec(path)?.[1];
    if (!date) throw new Error(`notes.files: ${path} carries no date`);
    return { file: path, date };
  });
  return {
    rules: {
      flagDayPct: rule("flag_day_pct"),
      flagShort: rule("flag_orders_short"),
      lowDayPct: rule("low_day_pct"),
      weeks: rule("baseline_weeks"),
      changeWindowDays: rule("change_window_days"),
      announceDays: rule("announce_days"),
      volumePct: rule("volume_pct"),
      volumeMinRows: rule("volume_min_rows"),
    },
    health: {
      tables,
      daily: Object.keys(config.daily_tables),
      event: Object.keys(config.health.event_tables),
      maxAge: config.health.max_age_days,
      defaultMaxAge: config.health.default_max_age_days,
      flagNeeds: config.health.flag_needs,
    },
    tableDays,
    tableRows,
    exit: { calm: num(raw.expected, "health.exit.calm"), flagged: num(raw.expected, "health.exit.flagged"), data: num(raw.expected, "health.exit.data") },
    calmDay: str(raw.expected, "health.calm.asof"),
    missingTables: list(raw.expected, "health.missing.tables"),
    onAlert: raw.onAlert,
    notes,
  };
}

/* The digest's own rule, counted on the series (METHODS.md): the last two full days of a segment are each at most
 * flag_day_pct of their same-weekday mean of the four weeks before, and together at least flag_orders_short short. */

export interface SegmentMove {
  readonly country: Country;
  readonly band: BandId;
  readonly dayBefore: number;
  readonly yesterday: number;
  readonly usualBefore: number;
  readonly usualYesterday: number;
  readonly pctBefore: number;
  readonly pctYesterday: number;
  readonly flagged: boolean;
}

export function sameWeekdayMean(values: readonly number[], at: number, weeks = 4): number {
  const picks = Array.from({ length: weeks }, (_, step) => values[at - 7 * (step + 1)]).filter((value): value is number => value !== undefined);
  return picks.length === 0 ? 0 : picks.reduce((sum, value) => sum + value, 0) / picks.length;
}

/** The segments as the digest of `asOf` reports them (as-of day itself is not yet complete). */
export function movementAsOf(series: Series, asOf: string, rules = { dayPct: 70, short: 8 }): readonly SegmentMove[] {
  const at = series.days.indexOf(asOf);
  if (at < 2) return [];
  const moves: SegmentMove[] = [];
  for (const country of COUNTRIES) {
    for (const band of ["heavy", "light"] as const) {
      const values = series.orders[country][band];
      const yesterday = values[at - 1] ?? 0;
      const dayBefore = values[at - 2] ?? 0;
      const usualYesterday = sameWeekdayMean(values, at - 1);
      const usualBefore = sameWeekdayMean(values, at - 2);
      const pctYesterday = usualYesterday === 0 ? 100 : (100 * yesterday) / usualYesterday;
      const pctBefore = usualBefore === 0 ? 100 : (100 * dayBefore) / usualBefore;
      const short = usualYesterday - yesterday + (usualBefore - dayBefore);
      moves.push({ country, band, dayBefore, yesterday, usualBefore, usualYesterday, pctBefore, pctYesterday, flagged: pctYesterday <= rules.dayPct && pctBefore <= rules.dayPct && short >= rules.short });
    }
  }
  return moves;
}
