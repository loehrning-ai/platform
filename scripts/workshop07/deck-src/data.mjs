/**
 * Every fact the Workshop 07 deck shows, read from the two built kit zips (never from the kit sources): the answer key
 * answers/expected.json and its line numbers, the prompts byte for byte, the planted ticket, the courier rows, the change
 * log, the digest sample of 4.11. and the daily series the world draws (orders per day by country and weight band, a deck
 * only series computed here from the same CSV files). must() fails the build when anything is missing.
 *
 * Numbers of the case reach the slides only through `vars` (placeholders in deck-copy.json) or data attributes.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inspectZipArchive } from "../../../packages/website/scripts/open-source/zip-inspection.mjs";
import { parseCsvObjects } from "../kit-gen/csv.mjs";
import { lineMap } from "../kit-gen/expected-io.mjs";
import { COMPANY } from "../kit-gen/plan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "../../..");
export const SLUG = "ursachen-mit-ki-finden";
export const OUT_DIR = path.join(REPO, "packages/website/public/workshops", SLUG);
export const ZIPS = { en: { file: "sivec-rca-kit.zip", root: "sivec-rca-kit" }, de: { file: "sivec-rca-kit-de.zip", root: "sivec-rca-kit-de" } };

export const must = (value, what) => {
  if (value === undefined || value === null || value === "" || Number.isNaN(value)) throw new Error(`deck data: ${what} not found`);
  return value;
};

const zipCache = new Map();
/** The files of one built kit zip: { "<path below the root folder>": text }. */
export function kitFiles(lang) {
  if (zipCache.has(lang)) return zipCache.get(lang);
  const { file, root } = ZIPS[lang];
  const entries = inspectZipArchive(readFileSync(path.join(OUT_DIR, file)), { label: file });
  const files = {};
  for (const e of entries) {
    if (e.kind !== "file") continue;
    if (!e.path.startsWith(`${root}/`)) throw new Error(`deck data: ${file} holds ${e.path} outside ${root}/`);
    files[e.path.slice(root.length + 1)] = e.text;
  }
  zipCache.set(lang, files);
  return files;
}
export const kitFile = (lang, name) => must(kitFiles(lang)[name], `${ZIPS[lang].file}: ${name}`);

/** The answer key (both zips carry the same bytes) and the line of every key in it ("Zeile N"). */
export function answerKey() {
  const text = kitFile("en", "answers/expected.json");
  if (kitFile("de", "answers/expected.json") !== text) throw new Error("deck data: the two zips carry different expected.json files");
  return { text, x: JSON.parse(text), line: lineMap(text) };
}

/** The Cloudflare figures slide 2 may show: each is checked against a quote of the kit's dated sources file. */
export const CLOUDFLARE = {
  date: "2025-11-18",
  read: "2026-11-29",
  change: "11:05",
  // the post's intro: the network "began experiencing" failures at 11:20 (its timeline row "Impact starts." says 11:28)
  start: "11:20",
  impact: "11:28",
  end: "17:06",
  cycleMin: 5,
  limit: 200,
  used: 60,
  quote: "doubled in size",
  url: "blog.cloudflare.com/18-november-2025-outage",
  // what each figure must match in sources-<date>.md (EN), so a changed source fails the build
  proof: ["On 18 November 2025 at 11:20 UTC", "Impact starts.", "Database access control change deployed.", "every five minutes", "doubled in size", "limit is set to 200", "~60 features", "hyper-scale DDoS attack", "All services resolved. Impact ends."],
};

const FIRST = "2026-09-01";
const dayIndex = (iso) => Math.round((Date.parse(`${iso.slice(0, 10)}T00:00:00Z`) - Date.parse(`${FIRST}T00:00:00Z`)) / 86400000);
const weekday = (d) => (new Date(Date.parse(`${FIRST}T00:00:00Z`) + d * 86400000).getUTCDay() + 6) % 7;
const r2 = (n) => Math.round(n * 100) / 100;

/**
 * The world's ground: per country and band (t all, l up to the split, h over it) the orders of each day divided by the
 * mean of the same weekday in the base window (the four weeks before the first low day), smoothed by a centred five-day
 * mean that never crosses the country's change day, so the step stays on its day. A shape, never a printed number.
 */
export function worldSeries(lang, x) {
  const f = kitFiles(lang);
  const products = Object.fromEntries(parseCsvObjects(must(f["data/products.csv"], "products.csv")).map((p) => [p.product_id, Number(p.weight_g)]));
  const weight = new Map();
  for (const l of parseCsvObjects(must(f["data/order_lines.csv"], "order_lines.csv"))) weight.set(l.order_id, (weight.get(l.order_id) ?? 0) + Number(l.qty) * must(products[l.product_id], `weight of ${l.product_id}`));
  const days = must(x["data.days"], "data.days");
  const split = must(x["rules.weight_split_g"], "rules.weight_split_g");
  const counts = {};
  for (const c of ["DE", "AT", "NL"]) counts[c] = { t: new Array(days).fill(0), l: new Array(days).fill(0), h: new Array(days).fill(0) };
  for (const o of parseCsvObjects(must(f["data/orders.csv"], "orders.csv"))) {
    const d = dayIndex(o.created_at);
    const band = must(weight.get(o.order_id), `weight of ${o.order_id}`) > split ? "h" : "l";
    counts[o.country].t[d] += 1;
    counts[o.country][band][d] += 1;
  }
  const first = dayIndex(must(x["problem.first_low_day"], "problem.first_low_day"));
  const base = Array.from({ length: 7 * must(x["rules.baseline_weeks"], "rules.baseline_weeks") }, (_, k) => first - 7 * x["rules.baseline_weeks"] + k);
  const cut = { DE: first, AT: dayIndex(must(x["prediction.at_valid_from"], "prediction.at_valid_from")), NL: -1 };
  const index = {};
  for (const c of ["DE", "AT", "NL"]) {
    index[c] = {};
    for (const b of ["t", "l", "h"]) {
      const a = counts[c][b];
      const sum = new Array(7).fill(0), n = new Array(7).fill(0);
      for (const d of base) { sum[weekday(d)] += a[d]; n[weekday(d)] += 1; }
      const raw = a.map((v, d) => v / (sum[weekday(d)] / n[weekday(d)]));
      index[c][b] = raw.map((_, d) => {
        const w = [d - 2, d - 1, d, d + 1, d + 2].filter((j) => j >= 0 && j < days && (j >= cut[c]) === (d >= cut[c]));
        return r2(w.reduce((s, j) => s + raw[j], 0) / w.length);
      });
    }
  }
  const perDay = (c, b, from, to) => { let s = 0; for (let d = from; d <= to; d += 1) s += counts[c][b][d]; return s / (to - from + 1); };
  return { days, first, cut, index, check: { deHeavyBase: perDay("DE", "h", base[0], first - 1), deHeavyAfter: perDay("DE", "h", first, days - 1) } };
}

/** "2026-11-02" as the slides print it: "2.11." / "2 Nov"; with the year "4.11.2026" / "4 Nov 2026". */
export function dayLabel(iso, lang, year = false) {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (lang === "de") return `${d}.${m}.${year ? y : ""}`;
  const mon = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1];
  return `${d} ${mon}${year ? ` ${y}` : ""}`;
}
/** A number as the slides print it: grouping and decimal comma for German. */
export function num(n, lang, digits = 0) {
  return new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-GB", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
}

/** The eight sources as strata, top to bottom, with their tables in the kit. */
export const STRATA = [
  { id: "ads", tables: ["meta_ads_daily", "google_ads_daily"], glyphs: ["meta", "search"], hatch: "diag" },
  { id: "web", tables: ["web_funnel_daily"], glyphs: ["web"], hatch: "dots" },
  { id: "shop", tables: ["products", "orders", "order_lines"], glyphs: ["shop"], hatch: "brick" },
  { id: "courier", tables: ["courier_services", "shipments"], glyphs: ["courier"], hatch: "dash" },
  { id: "stock", tables: ["stock_daily"], glyphs: ["stock"], hatch: "vert" },
  { id: "pay", tables: ["payments_hourly"], glyphs: ["pay"], hatch: "cross" },
  { id: "support", tables: ["tickets"], glyphs: ["support"], hatch: "wave" },
  { id: "log", tables: ["change_log"], glyphs: ["log"], hatch: "ring" },
];

/** The depth of the block in world units: the eight strata stack to it, each as thick as log10 of its rows. */
export const DEPTH = 368;
/** The strata with their rows and their top and floor (world y, ground 0, down negative): thickness = log10(rows). */
export function layStrata(rows) {
  const logs = rows.map((n) => Math.log10(Math.max(2, n)));
  const sum = logs.reduce((a, b) => a + b, 0);
  const edges = logs.reduce((acc, l) => [...acc, acc[acc.length - 1] - (DEPTH * l) / sum], [0]);
  return rows.map((n, k) => ({ ...STRATA[k], rows: n, top: Math.round(edges[k] * 10) / 10, bot: k === rows.length - 1 ? -DEPTH : Math.round(edges[k + 1] * 10) / 10 }));
}

let cachedKey;
export function deckData(lang) {
  const key = (cachedKey ??= answerKey());
  const { x, line } = key;
  const get = (k) => must(x[k], `expected.json ${k}`);
  const at = (k) => must(line[k], `line of ${k}`);
  const files = kitFiles(lang);
  const prompt = (id) => kitFile(lang, `prompts/${id}.md`).replace(/\n$/, "");
  const prompts = Object.fromEntries(["setup", "step1", "step2", "step3", "step4", "step5", "withheld", "connector"].map((id) => [id, prompt(id)]));
  const dataFiles = Object.keys(files).filter((p) => p.startsWith("data/")).map((p) => p.slice(5)).sort();
  if (dataFiles.length !== get("kit.data_files")) throw new Error(`deck data: ${dataFiles.length} data files, expected.json says ${get("kit.data_files")}`);
  const tickets = parseCsvObjects(kitFile(lang, "data/tickets.csv"));
  const ticket = must(tickets.find((t) => t.ticket_id === get("planted.ticket_id")), "the planted ticket");
  const courier = parseCsvObjects(kitFile(lang, "data/courier_services.csv"));
  const changeLog = parseCsvObjects(kitFile(lang, "data/change_log.csv"));
  const sources = kitFile("en", "sources-2026-11-29.md");
  for (const proof of CLOUDFLARE.proof) if (!sources.includes(proof)) throw new Error(`deck data: the kit's sources file lost "${proof}"`);
  const digest = kitFile(lang, `samples/digest-${get("digest.de_first_flag_asof")}.html`);
  const series = worldSeries(lang, x);
  if (Math.abs(series.check.deHeavyBase - get("join.de_heavy_per_day_base")) > 0.06 || Math.abs(series.check.deHeavyAfter - get("join.de_heavy_per_day_after")) > 0.06) {
    throw new Error(`deck data: the world series (${series.check.deHeavyBase.toFixed(2)} to ${series.check.deHeavyAfter.toFixed(2)}) differ from the key`);
  }
  const row = (country, band, from) => must(courier.find((r) => r.country === country && r.weight_band === band && r.valid_from === from), `courier row ${country} ${band} ${from}`);
  const deHeavy = row("DE", "over_2kg", get("courier.de_heavy_valid_from"));
  const atHeavy = row("AT", "over_2kg", get("prediction.at_valid_from"));
  const nlHeavy = row("NL", "over_2kg", get("prediction.nl_row_changed"));
  const rowsOf = (s) => s.tables.reduce((sum, t) => sum + get(`rows.${t}`), 0);
  const deployDay = get("log.first_after");
  const de = lang === "de";
  const day = (iso, year = false) => dayLabel(iso, lang, year);
  const days = (r) => (de ? `${r.days_min} bis ${r.days_max} Tage` : `${r.days_min} to ${r.days_max} days`);
  const share = (n) => num(Math.round(n), lang);

  /** The placeholders deck-copy.json uses ({name}); every value is computed here. */
  const vars = {
    num: "07",
    date: day("2026-12-10", true),
    people: COMPANY.people,
    city: COMPANY.city,
    tables: get("kit.table_count"),
    tablesWord: de ? "Zwölf" : "Twelve",
    files: get("kit.data_files"),
    sources: STRATA.length,
    drop: share(get("problem.de_drop_pct")),
    firstLow: day(get("problem.first_low_day")),
    lastDay: day(get("data.last_day")),
    firstDay: day(get("data.first_day")),
    ticket: get("planted.ticket_id"),
    ticketDay: day(ticket.created_at, true),
    ticketDayShort: day(ticket.created_at),
    deploy: day(deployDay),
    heavyBase: share(get("join.de_heavy_per_day_base")),
    heavyAfter: share(get("join.de_heavy_per_day_after")),
    kg: get("rules.weight_split_g") / 1000,
    deDays: days(deHeavy),
    deFrom: day(deHeavy.valid_from),
    atDays: days(atHeavy),
    atFrom: day(atHeavy.valid_from),
    nlDays: days(nlHeavy),
    nlFrom: day(nlHeavy.valid_from),
    topShare: share(get("pareto.top_share_pct")),
    atBase: share(get("prediction.at_heavy_per_day_base")),
    atAfter: share(get("prediction.at_heavy_per_day_after")),
    saved: share(get("money.de_saved_eur_per_day")),
    lost: share(get("money.de_lost_orders_per_day")),
    lostEur: share(get("money.de_lost_revenue_eur_per_day")),
    flagDay: day(get("digest.de_first_flag_asof")),
    hypCount: get("hyp.count"),
    logEntries: get("log.entries"),
    window: get("rules.change_window_days"),
    cfDate: day(CLOUDFLARE.date, true),
    cfRead: day(CLOUDFLARE.read, true),
    cfChange: CLOUDFLARE.change,
    cfStart: CLOUDFLARE.start,
    cfImpact: CLOUDFLARE.impact,
    cfEnd: CLOUDFLARE.end,
    cfQuote: CLOUDFLARE.quote,
    cfLimit: CLOUDFLARE.limit,
    cfUsed: CLOUDFLARE.used,
    stand: day("2026-11-29", true),
    lineCause: at("cause.source"),
    lineOrders: at("rows.orders"),
    lineS1: at("problem.first_low_day"),
    lineS2: at("log.first_after"),
    lineS3: at("test.supported"),
    lineS4: at("pareto.top_segment"),
    lineAt: at("prediction.at_first_low_day"),
    lineNl: at("prediction.nl_falls"),
    lineHeavy: at("join.de_heavy_per_day_after"),
    lineMoney: at("money.de_lost_orders_per_day"),
    lineFlag: at("digest.de_first_flag_asof"),
    causeSource: get("cause.source"),
    platform: share(get("platform.reported_pct_of_orders")),
  };
  const sheetText = kitFile(lang, "paper/rca-sheet.md");
  const head = (re, what) => must(re.exec(sheetText)?.[1], `rca-sheet: ${what}`);
  const sheet = {
    title: head(/^# (.+)$/m, "title"),
    box0: head(/^## ((?:Feld|Box) 0)\b/m, "box 0"),
    box1: head(/^## ((?:Feld|Box) 1)\b/m, "box 1"),
    box2: head(/^## ((?:Feld|Box) 2)\b/m, "box 2"),
    strip: head(/^## (Streifen|Strip)\b/m, "strip"),
    transfer: must(/^# (.+)$/m.exec(kitFile(lang, "paper/transfer-sheet.md"))?.[1], "transfer-sheet title"),
  };
  return {
    lang,
    sheet,
    dayLabel: (iso) => dayLabel(iso, lang),
    x,
    line,
    vars,
    prompts,
    dataFiles,
    ticket: { id: ticket.ticket_id, created: ticket.created_at, body: de ? ticket.body : ticket.body_en, days: days(deHeavy) },
    courier: { de: deHeavy, at: atHeavy, nl: nlHeavy },
    changeLog,
    digest,
    series,
    strata: layStrata(STRATA.map(rowsOf)),
    day: (k) => dayIndex(get(k)),
    dayOf: dayIndex,
    deployDay: dayIndex(deployDay),
    get,
  };
}
