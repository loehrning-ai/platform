/**
 * What the W09 demo draws, computed from the kit's own files: the bill per app (fixed and variable lines, cost per active
 * person and per account), what keeps running when the web project of the planted app is paused, the twelve actions with
 * their ring and the person mark of the answer key, the fourteen steps with the precedence rules and their way back, and
 * four dated facts read from the kit's FACTS file. Plain data in, plain data out, no clock and no network: the same numbers
 * on the server and in the browser. It reads the files itself (its own parsers) and shares nothing with the kit's
 * generator or its recount; oracle.test.ts holds every number to answers/expected.json.
 *
 * Money is counted in whole cents, so a sum never drifts; a cost per person is rounded half up to the cent.
 */

import { parseTable } from "./csv";

export type LocaleId = "de" | "en";

/** The bill lines whose unit is a month or a seat month are fixed; every other unit grows with use (spec rule, bill.csv `einheit`). */
export const FIXED_UNITS: readonly string[] = ["Monat", "Sitz-Monat"];
/** Lines of these apps are never spread over the apps: the team's seats and the shared database project. */
export const NOT_SPREAD: readonly string[] = ["team", "gemeinsam"];

/** One raw kit: the text of the files the demo reads, as kit.ts takes them out of the zip. */
export interface RawKit {
  readonly expected: Readonly<Record<string, unknown>>;
  readonly bill: string;
  readonly usage: string;
  readonly inventory: string;
  readonly actions: string;
  readonly steps: string;
  readonly facts: string;
  readonly instructions: string;
  readonly prompts: Readonly<Record<"step1" | "step2" | "step3" | "step4" | "step5" | "ownApps", string>>;
}

/* ---- money ---- */

/** "23.00" to 2300. Throws on anything that is not a plain amount with at most two decimals. */
export function centsOf(amount: string): number {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(amount.trim());
  if (!match) throw new Error(`not an amount: ${amount}`);
  return Number(match[1]) * 100 + Number(((match[2] ?? "") + "00").slice(0, 2));
}

/** Cents per head, rounded half up to the cent; null when nobody is there to divide by. */
export const perHead = (cents: number, people: number): number | null => (people > 0 ? Math.round(cents / people) : null);

/** 2439 to "24.39": the form the answer key writes. */
export const amountOf = (cents: number): string => `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;

/* ---- the bill ---- */

export interface BillLine {
  readonly line: number;
  readonly app: string;
  readonly item: string;
  readonly unit: string;
  readonly quantity: number;
  readonly cents: number;
  readonly fixed: boolean;
}

export function parseBill(text: string): readonly BillLine[] {
  return parseTable(text).map((row) => ({
    line: Number(row.zeile),
    app: row.app ?? "",
    item: row.posten ?? "",
    unit: row.einheit ?? "",
    quantity: Number(row.menge),
    cents: centsOf(row.betrag_eur ?? ""),
    fixed: FIXED_UNITS.includes(row.einheit ?? ""),
  }));
}

export interface Usage {
  readonly accounts: number;
  readonly active: number;
}

export function parseUsage(text: string): Readonly<Record<string, Usage>> {
  return Object.fromEntries(parseTable(text).map((row) => [row.app ?? "", { accounts: Number(row.konten), active: Number(row.aktive_personen_nov) }]));
}

export interface AppCost {
  readonly app: string;
  readonly lines: readonly BillLine[];
  readonly totalCents: number;
  readonly fixedCents: number;
  readonly variableCents: number;
  readonly accounts: number;
  readonly active: number;
  /** Cents per active person, rounded to the cent; null without an active person. */
  readonly perActive: number | null;
  readonly perAccount: number | null;
}

/** The cost of every app that has a usage row, sorted by cost per active person (exact ratio, highest first). */
export function costsOf(bill: readonly BillLine[], usage: Readonly<Record<string, Usage>>): readonly AppCost[] {
  const rows = Object.entries(usage).map(([app, use]) => {
    const lines = bill.filter((line) => line.app === app);
    const sum = (pick: (line: BillLine) => boolean) => lines.filter(pick).reduce((total, line) => total + line.cents, 0);
    const totalCents = sum(() => true);
    return {
      app,
      lines,
      totalCents,
      fixedCents: sum((line) => line.fixed),
      variableCents: sum((line) => !line.fixed),
      accounts: use.accounts,
      active: use.active,
      perActive: perHead(totalCents, use.active),
      perAccount: perHead(totalCents, use.accounts),
    };
  });
  const ratio = (row: AppCost) => (row.active > 0 ? row.totalCents / row.active : Number.POSITIVE_INFINITY);
  return rows.sort((a, b) => ratio(b) - ratio(a) || (a.app < b.app ? -1 : 1));
}

export interface BillTotals {
  readonly fixedCents: number;
  readonly variableCents: number;
  readonly billCents: number;
  readonly seatsCents: number;
  readonly seatCount: number;
  readonly sharedCents: number;
}

export function totalsOf(bill: readonly BillLine[]): BillTotals {
  const sum = (lines: readonly BillLine[]) => lines.reduce((total, line) => total + line.cents, 0);
  const seats = bill.filter((line) => line.app === "team");
  return {
    fixedCents: sum(bill.filter((line) => line.fixed)),
    variableCents: sum(bill.filter((line) => !line.fixed)),
    billCents: sum(bill),
    seatsCents: sum(seats),
    seatCount: seats.reduce((count, line) => count + line.quantity, 0),
    sharedCents: sum(bill.filter((line) => line.app === "gemeinsam")),
  };
}

/* ---- the inventory and the pause ---- */

export interface Job {
  readonly name: string;
  readonly schedule: string;
  /** Where the job runs, as inventory.json writes it ("Datenbankprojekt messeplaner", "Webprojekt ..."). */
  readonly runsIn: string;
  readonly sends: string;
  readonly token: string;
}

export interface DnsRecord {
  readonly name: string;
  readonly type: string;
  readonly target: string;
  readonly ttl: number;
}

export interface InventoryApp {
  readonly app: string;
  readonly dataClass: string;
  readonly database: string;
  readonly jobs: readonly Job[];
  readonly dns: readonly DnsRecord[];
  readonly usedBy: readonly string[];
}

export function parseInventory(text: string): { readonly company: string; readonly day: string; readonly apps: readonly InventoryApp[] } {
  const raw = JSON.parse(text) as { firma?: string; stand?: string; apps?: readonly Record<string, unknown>[] };
  const apps = (raw.apps ?? []).map((row) => ({
    app: String(row.app ?? ""),
    dataClass: String(row.datenklasse ?? ""),
    database: String(row.datenbank ?? ""),
    jobs: ((row.jobs as readonly Record<string, unknown>[] | undefined) ?? []).map((job) => ({
      name: String(job.name ?? ""),
      schedule: String(job.zeitplan ?? ""),
      runsIn: String(job["läuft_in"] ?? ""),
      sends: String(job.schickt ?? ""),
      token: String(job.token ?? ""),
    })),
    dns: ((row.dns as readonly Record<string, unknown>[] | undefined) ?? []).map((record) => ({
      name: String(record.name ?? ""),
      type: String(record.typ ?? ""),
      target: String(record.ziel ?? ""),
      ttl: Number(record.ttl),
    })),
    usedBy: ((row.gebraucht_von as readonly unknown[] | undefined) ?? []).map(String),
  }));
  return { company: String(raw.firma ?? ""), day: String(raw.stand ?? ""), apps };
}

export interface Pause {
  /** The lines that keep running while the web project is paused, in bill order. */
  readonly running: readonly BillLine[];
  /** The lines the pause stops. */
  readonly stopped: readonly BillLine[];
  readonly runningCents: number;
  readonly stoppedCents: number;
  /** The jobs that keep sending because they do not run in the web project. */
  readonly jobsRunning: readonly Job[];
}

/**
 * Pausing a web project stops what reaches the web project: its requests, and its mails when every job of the app runs
 * in the web project (or there is none). A database project on a paid plan keeps running and is billed, and so does
 * the storage (FACTS h-03, h-09); a job that runs in the database project keeps sending.
 */
export function pauseOf(cost: AppCost, app: InventoryApp): Pause {
  const jobsRunning = app.jobs.filter((job) => !/^Webprojekt\b/.test(job.runsIn));
  const stops = (line: BillLine): boolean => line.item === "Aufrufe" || (line.item === "Mails" && jobsRunning.length === 0);
  const running = cost.lines.filter((line) => !stops(line));
  const stopped = cost.lines.filter(stops);
  const sum = (lines: readonly BillLine[]) => lines.reduce((total, line) => total + line.cents, 0);
  return { running, stopped, runningCents: sum(running), stoppedCents: sum(stopped), jobsRunning };
}

/* ---- the actions and their rings ---- */

export const RINGS = ["read", "reversible", "delete", "access"] as const;
export type RingId = (typeof RINGS)[number];

export interface Action {
  readonly id: string;
  /** The canonical name of the answer key ("export_db" for `actions.id.export_db`). */
  readonly key: string;
  readonly text: string;
  readonly target: string;
  /** The ring and the person mark of the answer key: never in actions.csv itself. */
  readonly ring: RingId;
  readonly person: boolean;
}

const listOf = (value: unknown, what: string): readonly string[] => {
  if (!Array.isArray(value)) throw new Error(`the kit's answer key has no list ${what}`);
  return value.map(String);
};

/** The canonical name of each id under a key prefix ("actions.id." or "order.id."). */
export function namesOf(expected: Readonly<Record<string, unknown>>, prefix: string): Readonly<Record<string, string>> {
  return Object.fromEntries(Object.entries(expected).filter(([key]) => key.startsWith(prefix)).map(([key, id]) => [String(id), key.slice(prefix.length)]));
}

export function parseActions(text: string, locale: LocaleId, expected: Readonly<Record<string, unknown>>): readonly Action[] {
  const rings = Object.fromEntries(RINGS.map((ring) => [ring, listOf(expected[`actions.${ring}`], `actions.${ring}`)])) as Record<RingId, readonly string[]>;
  const person = listOf(expected["actions.person"], "actions.person");
  const names = namesOf(expected, "actions.id.");
  return parseTable(text).map((row) => {
    const id = row.id ?? "";
    const ring = RINGS.find((candidate) => rings[candidate].includes(id));
    if (!ring) throw new Error(`the answer key gives ${id} no ring`);
    return { id, key: names[id] ?? id, text: (locale === "de" ? row.aktion : row.action) ?? "", target: row.ziel ?? "", ring, person: person.includes(id) };
  });
}

/* ---- the steps, the precedence and the way back ---- */

export interface Step {
  readonly id: string;
  readonly key: string;
  readonly text: string;
  /** The step carries the mark "(Rückweg?)": the answer gives it a way back, or "none". */
  readonly marked: boolean;
}

/** steps-shuffled.txt: a header line, then "id | schritt | step | rückweg_schreiben" per line. */
export function parseSteps(text: string, locale: LocaleId, expected: Readonly<Record<string, unknown>>): readonly Step[] {
  const names = namesOf(expected, "order.id.");
  return text
    .split("\n")
    .slice(1)
    .filter((line) => line.trim() !== "")
    .map((line) => {
      const [id = "", de = "", en = "", back = ""] = line.split(" | ").map((cell) => cell.trim());
      return { id, key: names[id] ?? id, text: locale === "de" ? de : en, marked: back === "ja" };
    });
}

export interface Rule {
  readonly before: string;
  readonly after: string;
}

export function parseRules(value: unknown): readonly Rule[] {
  return listOf(value, "order.precedence").map((pair) => {
    const [before = "", after = ""] = pair.split("<");
    return { before, after };
  });
}

/** The first rule an order breaks, in the order of the rules (as answers/check-order.sh reports it), or null. */
export function firstBroken(order: readonly string[], rules: readonly Rule[]): Rule | null {
  const at = new Map(order.map((id, index) => [id, index]));
  return rules.find((rule) => !((at.get(rule.before) ?? Infinity) < (at.get(rule.after) ?? -Infinity))) ?? null;
}

export const rulesMet = (order: readonly string[], rules: readonly Rule[]): number => {
  const at = new Map(order.map((id, index) => [id, index]));
  return rules.filter((rule) => (at.get(rule.before) ?? Infinity) < (at.get(rule.after) ?? -Infinity)).length;
};

/**
 * The order many checklists teach: delete first, DNS last. It is the key's example order with the DNS removal and the
 * wait of one TTL moved behind both deletes, right before the last step.
 */
export function dnsLastOrder(example: readonly string[], cname: string, wait: string): readonly string[] {
  const rest = example.filter((id) => id !== cname && id !== wait);
  return [...rest.slice(0, -1), cname, wait, ...rest.slice(-1)];
}

/* ---- dated facts from the kit's FACTS file ---- */

export interface Fact {
  readonly id: string;
  readonly text: string;
  readonly url: string;
  /** The date the page carries, or null when it carries none. */
  readonly pageDate: string | null;
  readonly read: string;
}

/**
 * The rows of FACTS-<day>.md: "| id | statement | url | title | quote | read | page date | changes often | kind |". The
 * last four cells are counted from the end, so a quote never shifts them.
 */
export function parseFacts(text: string): Readonly<Record<string, Fact>> {
  const out: Record<string, Fact> = {};
  for (const line of text.split("\n")) {
    if (!/^\| [a-zA-Z]+\d*-?\d* \| /.test(line)) continue;
    const cells = line.replace(/^\|\s*/, "").replace(/\s*\|\s*$/, "").split(" | ");
    const [id = "", text = "", url = ""] = cells;
    const read = cells[cells.length - 4] ?? "";
    const page = cells[cells.length - 3] ?? "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(read)) continue;
    out[id] = { id, text, url, pageDate: /^\d{4}-\d{2}-\d{2}$/.test(page) ? page : null, read };
  }
  return out;
}

/** The facts the stage quotes: a paid database project cannot pause, deleting it takes the backups, DNS first, deny rules hold. */
export const FACT_IDS = { noPause: "h-09", backups: "h-11", dnsFirst: "d-04", rules: "p-02" } as const;
export type FactRole = keyof typeof FACT_IDS;

/* ---- the model ---- */

export interface Model {
  readonly facts: {
    readonly company: string;
    readonly app: string;
    readonly cname: string;
    readonly target: string;
    readonly ttl: number;
    readonly job: string;
    readonly contractEnd: string;
    readonly billMonth: string;
    readonly readDate: string;
    readonly fileCount: number;
    readonly chatFiles: number;
    readonly mails: number;
    /** The planted app's total as a share of the busiest app's total, in whole percent. */
    readonly shareOfBusiest: number;
  };
  readonly costs: readonly AppCost[];
  readonly totals: BillTotals;
  readonly busiest: string;
  readonly pause: Pause;
  readonly actions: readonly Action[];
  readonly steps: readonly Step[];
  readonly rules: readonly Rule[];
  readonly orders: { readonly right: readonly string[]; readonly dnsLast: readonly string[] };
  /** The ids of the steps by role: the DNS removal, the wait, the two deletes. */
  readonly stepIds: { readonly cname: string; readonly wait: string; readonly dbDelete: string; readonly webDelete: string };
  readonly dated: Readonly<Record<FactRole, Fact>>;
  readonly instructions: string;
  readonly prompts: RawKit["prompts"];
}

const need = <T>(value: T | undefined | null, what: string): T => {
  if (value === undefined || value === null) throw new Error(`the kit has no ${what}`);
  return value;
};
const text = (key: string, expected: Readonly<Record<string, unknown>>): string => String(need(expected[key], key));
const number = (key: string, expected: Readonly<Record<string, unknown>>): number => Number(need(expected[key], key));

export function buildModel(raw: RawKit, locale: LocaleId): Model {
  const e = raw.expected;
  const bill = parseBill(raw.bill);
  const usage = parseUsage(raw.usage);
  const costs = costsOf(bill, usage);
  const inventory = parseInventory(raw.inventory);
  const appId = text("planted.app", e);
  const planted = need(inventory.apps.find((row) => row.app === appId), `inventory row for ${appId}`);
  const plantedCost = need(costs.find((row) => row.app === appId), `bill lines for ${appId}`);
  const busiest = need([...costs].sort((a, b) => b.active - a.active)[0], "app with active people");
  const cname = need(planted.dns.find((record) => record.name === text("planted.cname", e)), `DNS record ${text("planted.cname", e)}`);
  const facts = parseFacts(raw.facts);
  const stepIds = { cname: text("order.id.cname_out", e), wait: text("order.id.wait_ttl", e), dbDelete: text("order.id.delete_db", e), webDelete: text("order.id.delete_web", e) };
  const example = listOf(e["order.example"], "order.example");
  const mails = plantedCost.lines.find((line) => line.item === "Mails");
  return {
    facts: {
      company: inventory.company,
      app: appId,
      cname: cname.name,
      target: cname.target,
      ttl: cname.ttl,
      job: need(planted.jobs[0], `job of ${appId}`).name,
      contractEnd: text("planted.contract_end", e),
      billMonth: text("data.bill_month", e),
      readDate: text("facts.read_date", e),
      fileCount: number("kit.file_count", e),
      chatFiles: number("kit.chat_files", e),
      mails: mails?.quantity ?? 0,
      shareOfBusiest: Math.round((plantedCost.totalCents / busiest.totalCents) * 100),
    },
    costs,
    totals: totalsOf(bill),
    busiest: busiest.app,
    pause: pauseOf(plantedCost, planted),
    actions: parseActions(raw.actions, locale, e),
    steps: parseSteps(raw.steps, locale, e),
    rules: parseRules(e["order.precedence"]),
    orders: { right: example, dnsLast: dnsLastOrder(example, stepIds.cname, stepIds.wait) },
    stepIds,
    dated: Object.fromEntries(Object.entries(FACT_IDS).map(([role, id]) => [role, need(facts[id], `fact ${id} in the facts file`)])) as Record<FactRole, Fact>,
    instructions: raw.instructions,
    prompts: raw.prompts,
  };
}

/* ---- the visitor's own apps: counts only ---- */

export interface OwnApp {
  readonly active: number;
  /** Fixed cost per month in whole euros. */
  readonly fixedEur: number;
}

export interface OwnRow {
  readonly index: number;
  readonly active: number;
  readonly fixedEur: number;
  /** Cents per active person, or null without an active person. */
  readonly perActive: number | null;
  /** True when the app costs money and nobody used it. */
  readonly idle: boolean;
}

export interface OwnSheet {
  readonly rows: readonly OwnRow[];
  /** The index of the app to look at first: an idle one, else the highest cost per active person; null when nothing costs. */
  readonly first: number | null;
  readonly counted: number;
}

export function ownSheet(apps: readonly OwnApp[]): OwnSheet {
  const rows = apps.map((app, index) => ({ index, active: app.active, fixedEur: app.fixedEur, perActive: perHead(app.fixedEur * 100, app.active), idle: app.fixedEur > 0 && app.active === 0 }));
  const counted = rows.filter((row) => row.active > 0 || row.fixedEur > 0);
  const costing = counted.filter((row) => row.fixedEur > 0);
  const idle = costing.find((row) => row.idle);
  const top = [...costing].sort((a, b) => (b.perActive ?? 0) - (a.perActive ?? 0) || a.index - b.index)[0];
  return { rows, first: idle?.index ?? top?.index ?? null, counted: counted.length };
}
