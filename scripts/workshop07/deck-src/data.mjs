/**
 * Every fact the Workshop 07 deck shows, read from the two built kit zips (never from the kit sources): the answer key
 * answers/expected.json and its line numbers, the prompts byte for byte, the planted ticket, the courier rows, the change
 * log, the digest sample of 4.11., the daily series the world draws (orders per day by country and weight band, a deck
 * only series computed here from the same CSV files), the wall of every daily series a data team would have modelled, the
 * dated history (PAST) and the dated Claude facts (kit-facts.json claudeFacts), each checked against the kit's sources
 * file. must() fails the build when anything is missing.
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
/** The facts file build-kit.mjs writes next to the zips; the deck reads only its claudeFacts block. */
const FACTS_FILE = path.join(HERE, "../kit-facts.json");
/** The day of the workshop: the date on the title slide and the year {pastYears} counts to. */
const WORKSHOP_DATE = "2026-12-10";
/** The day the vendor pages of the ways in (the cost list) were read; every such line of the sources file says so. */
const WAYS_IN_READ = "2026-11-29";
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
  // re-read on 2026-11-30, word for word: "When the bad file with more than 200 features was propagated to our servers,
  // this limit was hit" (the sources file quotes the sentence up to there and dates that one line 2026-11-30)
  quoteLimit: "more than 200 features",
  readLimit: "2026-11-30",
  url: "blog.cloudflare.com/18-november-2025-outage",
  // what each figure must match in sources-<date>.md (EN), so a changed source fails the build
  proof: ["On 18 November 2025 at 11:20 UTC", "Impact starts.", "Database access control change deployed.", "every five minutes", "doubled in size", "limit is set to 200", "~60 features", "hyper-scale DDoS attack", "All services resolved. Impact ends.", "When the bad file with more than 200 features was propagated to our servers, this limit was hit\" (", "Read 2026-11-30."],
};

/**
 * How root causes were found before (slide "past" and its notes): four dated anchors and the effort they took. Every value
 * stands in one of the ten proof strings, and every proof string stands word for word in the kit's sources file (section
 * "How it was done before" / "So lief es früher"), so a changed source fails the build.
 */
export const PAST = {
  read: "2026-11-30",
  anchors: [
    { id: "H01", year: 2000, what: "RRDtool, Holt-Winters", proof: "14th Systems Administration Conference (LISA 2000)" },
    { id: "H04", year: 2015, what: "Uber Argos", proof: "November 24, 2015" },
    { id: "H05", year: 2017, what: "Facebook Prophet", proof: "February 23, 2017" },
    { id: "H07", year: 2019, what: "LinkedIn ThirdEye", proof: "January 9, 2019" },
  ],
  // the notes only: how long it took, each with the words of its quote that carry the value
  effort: {
    argosStart: { de: "September 2014", en: "September 2014", shows: "September 2014", proof: "starting in September 2014, we decided to build" },
    argosAge: { de: "einem Jahr", en: "a year", shows: "one year old", proof: "at one year old, it\u2019s accurate enough to automatically trigger pager alerts" },
    teHours: { de: "Zehntausenden Stunden", en: "tens of thousands of hours", shows: "tens of thousands of hours", proof: "We spent tens of thousands of hours iterating on use cases, designs, implementation, and algorithms" },
  },
  // facts-history section C, word for word (the apostrophe in "it’s" is the page's own)
  proof: [
    "Note that this definition treats each time series independently of all others.",
    "14th Systems Administration Conference (LISA 2000)",
    "To maintain high computational speed, the outlier detector considers each time series individually.",
    "starting in September 2014, we decided to build",
    "at one year old, it\u2019s accurate enough to automatically trigger pager alerts",
    "Analysts who can produce high quality forecasts are quite rare because forecasting is a specialized data science skill requiring substantial experience.",
    "We spent tens of thousands of hours iterating on use cases, designs, implementation, and algorithms",
    "taking several weeks to notice and diagnose a drop in page impressions",
    "When anomalies are detected, developers, analysts, and business owners can spend weeks trying to identify the root cause of the change.",
    "Anomaly detection processor detects anomalies for each single time-series.",
  ],
};

/** Throws unless PAST holds together and its proofs stand in both editions' sources file (EN also "Read <day>."). */
export function checkPast(sourcesEn, sourcesDe) {
  for (const a of PAST.anchors) if (!a.proof.includes(String(a.year))) throw new Error(`deck data: PAST ${a.id} proof does not show ${a.year}`);
  for (const [k, e] of Object.entries(PAST.effort)) if (!e.proof.includes(e.shows) || !PAST.proof.includes(e.proof)) throw new Error(`deck data: PAST effort ${k} lost its proof`);
  const section = (text, heading) => {
    const at = text.indexOf(heading);
    if (at < 0) throw new Error(`deck data: the sources file lost the section "${heading}"`);
    const end = text.indexOf("\n## ", at + 3);
    return text.slice(at, end < 0 ? undefined : end);
  };
  const en = section(sourcesEn, "## How it was done before"), de = section(sourcesDe, "## So lief es früher");
  for (const proof of [...PAST.proof, ...PAST.anchors.map((a) => a.proof)]) {
    if (!en.includes(proof)) throw new Error(`deck data: the EN sources file lost "${proof}"`);
    if (!de.includes(proof)) throw new Error(`deck data: the DE sources file lost "${proof}"`);
  }
  if (!en.includes(`Read ${PAST.read}.`)) throw new Error(`deck data: the EN history section lost "Read ${PAST.read}."`);
}

/**
 * The dated product facts (Claude plans, DBHub) from kit-facts.json, each proof checked against the zip's own sources file,
 * whose name carries the day the facts were read.
 */
export function claudeFacts() {
  const facts = must(JSON.parse(readFileSync(FACTS_FILE, "utf8")).claudeFacts, "kit-facts.json claudeFacts");
  for (const key of ["read", "sources", "free_projects", "free_connectors", "chat_files", "dbhub_version", "node_min"]) must(facts[key], `claudeFacts.${key}`);
  if (facts.sources !== `sources-${facts.read}.md`) throw new Error(`deck data: claudeFacts names ${facts.sources}, read ${facts.read}`);
  for (const lang of Object.keys(ZIPS)) {
    const text = kitFile(lang, facts.sources);
    for (const [key, { proof }] of Object.entries(must(facts.proofs, "claudeFacts.proofs"))) if (!text.includes(proof)) throw new Error(`deck data: ${ZIPS[lang].file} ${facts.sources} lost the proof of ${key}`);
  }
  return facts;
}

/** Minutes from one "HH:MM" to a later one on the same day. */
const minutesBetween = (from, to) => {
  const at = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return 60 * h + m; };
  const gap = at(to) - at(from);
  if (!(gap > 0)) throw new Error(`deck data: ${to} is not after ${from}`);
  return gap;
};

/** A small count as a word, as a sentence says it ("zwei Tage", "five suspects"); a count outside the list fails the build. */
const WORDS = { de: ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"], en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"] };
const countWord = (n, lang) => must(WORDS[lang][n], `the word for ${n}`);
const capital = (w) => w.charAt(0).toUpperCase() + w.slice(1);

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

const NUM_TYPES = new Set(["INTEGER", "REAL"]);
const TIME_COLUMNS = new Set(["date", "hour", "created_at"]);
const COUNTRIES = ["DE", "AT", "NL"];

/**
 * The wall of slide "past": every daily series a data team would have modelled at Sivec, computed from the built kit zip.
 * Rule ({series}): for each of the six daily tables of tools/digest.json, every number column, split by every combination
 * of its key columns that occurs in the data (country, campaign, device, source, product). Orders are an event table: the
 * count of orders and the sum of total_eur per day, split per country and weight band (rules.weight_split_g), the six
 * segments the morning check watches. Hour is a time column, not a key. Each series carries its baseline per day: the mean
 * of the same weekday in the rules.baseline_weeks weeks before (the morning check's "usual"). The hero series (orders, DE,
 * over the split) must equal act2.heavy day by day.
 */
export function wallSeries(lang, d) {
  const f = kitFiles(lang), cfg = JSON.parse(must(f["tools/digest.json"], "tools/digest.json")), days = d.get("data.days"), weeks = d.get("rules.baseline_weeks");
  const rows = (t) => parseCsvObjects(must(f[`data/${t}.csv`], `data/${t}.csv`));
  const groupOf = (t) => must(d.strata.find((s) => s.tables.includes(t)), `the stratum of ${t}`).id;
  const out = [];
  const sortKeys = (a, b) => {
    const ca = COUNTRIES.indexOf(a.country ?? ""), cb = COUNTRIES.indexOf(b.country ?? "");
    if (ca !== cb) return ca - cb;
    return JSON.stringify(a).localeCompare(JSON.stringify(b));
  };
  for (const table of Object.keys(must(cfg.daily_tables, "digest.json daily_tables"))) {
    if (table === "orders") continue;
    const cols = must(cfg.tables[table], `digest.json columns of ${table}`);
    const nums = cols.filter(([n, ty]) => NUM_TYPES.has(ty) && !TIME_COLUMNS.has(n)).map(([n]) => n);
    const keys = cols.filter(([n, ty]) => ty === "TEXT" && !TIME_COLUMNS.has(n)).map(([n]) => n);
    const by = new Map();
    for (const r of rows(table)) {
      const id = keys.map((k) => r[k]).join("|");
      if (!by.has(id)) by.set(id, { key: Object.fromEntries(keys.map((k) => [k, r[k]])), v: nums.map(() => new Array(days).fill(0)) });
      const s = by.get(id), di = dayIndex(r.date);
      nums.forEach((n, j) => { s.v[j][di] += Number(r[n]); });
    }
    for (const c of [...by.values()].sort((a, b) => sortKeys(a.key, b.key))) nums.forEach((n, j) => out.push({ table, group: groupOf(table), key: c.key, metric: n, v: c.v[j] }));
  }
  // orders: count and revenue per country and weight band
  const weight = Object.fromEntries(rows("products").map((p) => [p.product_id, Number(p.weight_g)]));
  const ow = new Map();
  for (const l of rows("order_lines")) ow.set(l.order_id, (ow.get(l.order_id) ?? 0) + Number(l.qty) * weight[l.product_id]);
  const split = d.get("rules.weight_split_g");
  const seg = {};
  for (const c of COUNTRIES) for (const band of ["over_2kg", "up_to_2kg"]) seg[`${c}|${band}`] = { n: new Array(days).fill(0), eur: new Array(days).fill(0) };
  for (const o of rows("orders")) {
    const s = seg[`${o.country}|${ow.get(o.order_id) > split ? "over_2kg" : "up_to_2kg"}`], di = dayIndex(o.created_at);
    s.n[di] += 1;
    s.eur[di] += Number(o.total_eur);
  }
  // the shop row: revenue first, then the order counts; the alarm series (orders, DE, over 2 kg) closes the row, so the free
  // rest of the row carries its label and the leader to the chart
  const shop = [];
  for (const metric of ["total_eur", "orders"]) for (const c of COUNTRIES) for (const band of ["up_to_2kg", "over_2kg"]) shop.push({ table: "orders", group: "shop", key: { country: c, band }, metric, v: seg[`${c}|${band}`][metric === "orders" ? "n" : "eur"] });
  const isHero = (x) => x.metric === "orders" && x.key.country === "DE" && x.key.band === "over_2kg";
  shop.push(...shop.splice(shop.findIndex(isHero), 1));
  // the wall in the order of the strata (ads, web, shop, stock, pay); the shop group sits where the deck's shop stratum is
  const order = d.strata.map((s) => s.id);
  const all = [...out, ...shop].sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
  const fl = d.day("problem.first_low_day"), d0 = fl - 7 * weeks, last = days - 1;
  for (const s of all) {
    s.base = s.v.map((_, i) => (i < 7 * weeks ? null : Array.from({ length: weeks }, (_, w) => s.v[i - 7 * (w + 1)]).reduce((a, b) => a + b, 0) / weeks));
    s.win = s.v.slice(d0, last + 1);
    s.bwin = s.base.slice(d0, last + 1);
  }
  const hero = all.findIndex((s) => s.group === "shop" && isHero(s));
  if (hero < 0 || all[hero].v.join() !== d.act2.heavy.join()) throw new Error("deck data: the wall's hero series differs from act2.heavy");
  const groups = order.map((id) => ({ id, n: all.filter((s) => s.group === id).length })).filter((g) => g.n > 0);
  return { all, hero, groups, d0, last, fl };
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

/**
 * The meeting notes of slide 18, read from the transcripts the key lists (notes.files): per sheet its day, its title line
 * and its length in lines; the decision line and the weekly meeting's guess with their place in their transcript (share
 * of its lines). Both quoted lines must stand in their transcript exactly as the key holds them.
 */
export function meetingNotes(lang, get) {
  const en = lang === "en" ? "_en" : "";
  const sheet = (file) => {
    const lines = kitFile(lang, file).split("\n").filter((l) => l.trim() !== "");
    const iso = must(/\d{4}-\d{2}-\d{2}/.exec(file)?.[0], `the date of ${file}`);
    const title = must(/^(?:Transkript|Transcript): (.+)$/.exec(lines[0])?.[1], `the title line of ${file}`);
    return { file, iso, day: dayIndex(iso), title, lines: lines.length, text: lines };
  };
  const sheets = get("notes.files").map(sheet);
  if (sheets.length !== get("notes.meetings")) throw new Error(`deck data: ${sheets.length} transcripts, expected.json says ${get("notes.meetings")}`);
  const quoted = (fileKey, idKey, quoteKey) => {
    const s = must(sheets.find((x) => x.file === get(fileKey)), fileKey);
    const id = get(idKey), quote = get(`${quoteKey}${en}`);
    const row = s.text.findIndex((l) => l.startsWith(`[${id}]`));
    const line = must(s.text[row], `line ${id} of ${s.file}`);
    if (!line.endsWith(`: ${quote}`)) throw new Error(`deck data: ${s.file} line ${id} differs from ${quoteKey}${en}`);
    // the first sentence, cut at a full stop that ends a word (a date like 2.11. never ends the sentence)
    const first = quote.split(/(?<=[a-zäöüß]\.)\s+/)[0];
    return { sheet: sheets.indexOf(s), id, iso: s.iso, role: line.slice(id.length + 3, line.indexOf(":", id.length + 3)), quote, first, at: row / (s.lines - 1) };
  };
  const decision = quoted("notes.decision_file", "notes.decision_line_id", "notes.decision_quote");
  if (decision.role !== get("notes.decision_role")) throw new Error(`deck data: the decision line is spoken by ${decision.role}`);
  const weekly = quoted("notes.wrong_consensus_file", "notes.wrong_consensus_line_id", "notes.wrong_consensus_quote");
  return { sheets: sheets.map(({ text, ...rest }) => rest), decision, weekly };
}

/**
 * Act 4: the data health of the three samples of 4.11. (main, missing, stale), each line and subject read from the kit's own
 * e-mail and checked against expected.json; the uncertain row; the exit codes; the kit's CONNECT.md headings; the notes; the
 * schedule (time and weekdays of the cron line, the alarm that pipes known-causes.md); the seven rules of on-alert.md; the
 * file of known causes and the prompt for one's own morning check. Nothing here is typed: a kit change that breaks a line
 * fails the build.
 */
function systemData(lang, get, files) {
  const flag = get("digest.de_first_flag_asof"), sources = get("health.sources");
  const mail = (suffix) => must(files[`samples/digest-${flag}${suffix}.eml.txt`], `sample digest ${flag}${suffix}`);
  const lineOf = (text, re, what) => must(re.exec(text)?.[1], `digest sample: ${what}`);
  const state = (key, suffix) => {
    const text = mail(suffix), h = Object.fromEntries(["fresh", "missing", "late", "exit"].map((f) => [f, get(`health.${key}.${f}`)]));
    const line = lineOf(text, /^((?:Datenstand|Data status): .+)$/m, `${key} data status line`);
    for (const n of [h.fresh, sources]) if (!line.includes(String(n))) throw new Error(`digest sample ${key}: "${line}" lost ${n}`);
    return { line, subject: lineOf(text, /^Subject: (.+)$/m, `${key} subject`), fresh: h.fresh, missing: h.missing, late: h.late, exit: h.exit };
  };
  const health = { main: state("main", ""), missing: state("missing", "-missing"), stale: state("stale", "-stale") };
  const html = must(files[`samples/digest-${flag}-missing.html`], "the missing sample's HTML");
  const grey = html.slice(html.indexOf('<tr bgcolor="#e7edef">'));
  const greyRow = grey.slice(0, grey.indexOf("</td></tr>\n"));
  const uncertain = { name: lineOf(greyRow, /<strong>([^<]+)<\/strong>/, "uncertain row"), note: lineOf(greyRow, /<span style="font-size:12px">([^<]+)<\/span>/, "uncertain note"), days: [...greyRow.matchAll(/width:25%">([^<]+)<br>/g)].map((m) => m[1]), bars: [...greyRow.matchAll(/<td width="(\d+)%" bgcolor="#8fa7ae"/g)].map((m) => Number(m[1])), value: lineOf(greyRow, /text-align:right">([^<]+)<br>/, "uncertain value").trim() };
  if (uncertain.days.length !== 2 || uncertain.bars.length !== 2) throw new Error("digest sample: the uncertain row lost its two days");
  if (!uncertain.note.includes(get("health.missing.tables")[0])) throw new Error("digest sample: the uncertain row no longer names the missing source");
  const tables = STRATA.flatMap((s) => s.tables);
  if (tables.length !== sources) throw new Error(`deck data: ${tables.length} tables in the strata, expected.json says ${sources} sources`);
  const notes = Object.keys(files).filter((p) => p.startsWith("notes/")).sort();
  if (notes.length !== get("notes.meetings")) throw new Error(`deck data: ${notes.length} notes, expected.json says ${get("notes.meetings")}`);
  const connect = must(files["CONNECT.md"], "CONNECT.md").split("\n").filter((l) => l.startsWith("## ")).map((l) => l.slice(3).replace(/^\d\. /, ""));
  const prompt = must(files["prompts/on-alert.md"], "prompts/on-alert.md").split("\n");
  const rules = prompt.filter((l) => /^\d\. /.test(l)).map((l) => must(/^\d\. ([^:]+):/.exec(l)?.[1], "on-alert rule"));
  if (rules.length !== 7) throw new Error(`deck data: prompts/on-alert.md holds ${rules.length} rules, the deck shows 7`);
  if (!prompt[0].includes("known-causes.md")) throw new Error("deck data: prompts/on-alert.md no longer reads known-causes.md first");
  // the alarm of SCHEDULING.md, quoted: the digest with --alert-exit, the gate, and the search it starts
  const sched = must(files["SCHEDULING.md"], "SCHEDULING.md");
  const schedule = { digest: must(/(tools\/daily_digest\.py --as-of "\$day" --alert-exit)/.exec(sched)?.[1], "SCHEDULING.md alert line"), gate: must(/(if \[ "\$code" -ge 2 \])/.exec(sched)?.[1], "SCHEDULING.md gate"), claude: must(/(claude -p --bare --mcp-config [\w.-]+)/.exec(sched)?.[1], "SCHEDULING.md claude line"), ...cronOf(sched, lang) };
  const alarm = must(sched.split("\n").find((l) => l.includes("claude -p --bare")), "SCHEDULING.md alarm line");
  if (!alarm.includes("cat known-causes.md")) throw new Error("deck data: the alarm of SCHEDULING.md no longer pipes known-causes.md");
  const signal = Number(must(/-ge (\d+) \]/.exec(schedule.gate)?.[1], "SCHEDULING.md gate number"));
  if (signal !== get("health.exit.flagged")) throw new Error(`deck data: the gate of SCHEDULING.md wakes at ${signal}, expected.json says ${get("health.exit.flagged")}`);
  return {
    health,
    flag,
    sources,
    tables,
    uncertain,
    missing: get("health.missing.tables"),
    late: { table: get("health.stale.late_table"), lastDay: get("health.stale.last_day"), stop: get("health.stale.stop") },
    exit: Object.fromEntries(["calm", "failed", "flagged", "data"].map((f) => [f, get(`health.exit.${f}`)])),
    notes: notes.map((p) => p.slice(6)),
    connect,
    schedule,
    onAlert: { file: "prompts/on-alert.md", rules },
    knownCauses: knownCausesOf(must(files["known-causes.md"], "known-causes.md")),
    ownCheck: { file: "prompts/own-morning-check.md", first: must(files["prompts/own-morning-check.md"], "prompts/own-morning-check.md").split("\n")[0] },
  };
}

/** The weekday names a cron range is spoken with (cron counts Sunday as 0). */
const CRON_DAYS = { de: ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] };
/** The time and the weekdays of the morning check's cron line in SCHEDULING.md ("15 7 * * 1-5" is 07:15, Mon to Fri). */
function cronOf(sched, lang) {
  const m = must(/^(\d+) (\d+) \* \* (\d)-(\d) .*daily_digest\.py/m.exec(sched), "SCHEDULING.md cron line");
  const [minute, hour, from, to] = m.slice(1).map(Number);
  if (!(minute < 60 && hour < 24 && from < to && to < 7)) throw new Error(`deck data: the cron line "${m[0].slice(0, 20)}" is not a time and a weekday range`);
  return { at: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`, days: `${CRON_DAYS[lang][from]}${lang === "de" ? " bis " : " to "}${CRON_DAYS[lang][to]}` };
}

/** known-causes.md as the deck shows it: the title, the rules, the head line of the entry format, the entries heading. */
function knownCausesOf(text) {
  const lines = text.split("\n");
  const title = must(/^# (.+)$/.exec(lines[0])?.[1], "known-causes.md title");
  const intro = must(lines.find((l) => l && !l.startsWith("#")), "known-causes.md intro");
  const rules = lines.filter((l) => l.startsWith("- ") && !l.includes("<")).map((l) => l.slice(2));
  const format = lines.filter((l) => /^(## <|- [^<]+: <)/.test(l));
  const entries = must(lines.find((l) => /^## (Entries|Einträge)$/.test(l)), "known-causes.md entries heading").slice(3);
  if (rules.length < 3 || format.length < 2) throw new Error("deck data: known-causes.md lost its rules or its format");
  return { file: "known-causes.md", title, intro, rules, format, entries };
}

/** The kit files the slides show as prompts, by id: the project's instructions (setup), the live chain, the optional runs. */
export const PROMPT_FILES = {
  instructions: "project-instructions.md",
  step1: "prompts/step1.md",
  step2: "prompts/step2.md",
  step3: "prompts/step3.md",
  step4: "prompts/step4.md",
  step5: "prompts/step5.md",
  meetings: "prompts/meetings.md",
  withheld: "prompts/withheld.md",
  connector: "prompts/connector.md",
  ask: "prompts/ask.md",
};

let cachedKey;
export function deckData(lang) {
  const key = (cachedKey ??= answerKey());
  const { x, line } = key;
  const get = (k) => must(x[k], `expected.json ${k}`);
  const at = (k) => must(line[k], `line of ${k}`);
  const files = kitFiles(lang);
  // every kit text a slide shows, with the file it comes from: the project's instructions and the prompts, byte for byte
  const prompts = Object.fromEntries(Object.entries(PROMPT_FILES).map(([id, file]) => [id, { file, text: kitFile(lang, file).replace(/\n$/, "") }]));
  const dataFiles = Object.keys(files).filter((p) => p.startsWith("data/")).map((p) => p.slice(5)).sort();
  if (dataFiles.length !== get("kit.data_files")) throw new Error(`deck data: ${dataFiles.length} data files, expected.json says ${get("kit.data_files")}`);
  const tickets = parseCsvObjects(kitFile(lang, "data/tickets.csv"));
  const ticket = must(tickets.find((t) => t.ticket_id === get("planted.ticket_id")), "the planted ticket");
  const courier = parseCsvObjects(kitFile(lang, "data/courier_services.csv"));
  const changeLog = parseCsvObjects(kitFile(lang, "data/change_log.csv"));
  const cf = claudeFacts();
  const sources = kitFile("en", cf.sources);
  for (const proof of CLOUDFLARE.proof) if (!sources.includes(proof)) throw new Error(`deck data: the kit's sources file lost "${proof}"`);
  checkPast(sources, kitFile("de", cf.sources));
  if (!sources.includes(`Read ${WAYS_IN_READ}.`)) throw new Error(`deck data: the sources file has no line read on ${WAYS_IN_READ}`);
  const instructionRules = prompts.instructions.text.split("\n").filter((l) => /^\d+\. /.test(l));
  const stepPrompts = Object.keys(files).filter((p) => /^prompts\/step\d+\.md$/.test(p)).length;
  const weeklyGap = dayIndex(get("notes.wrong_consensus_date")) - dayIndex(get("digest.de_first_flag_asof"));
  if (!(weeklyGap > 0)) throw new Error("deck data: the weekly meeting is not after the first alert");
  const system = systemData(lang, get, files);
  const digest = kitFile(lang, `samples/digest-${get("digest.de_first_flag_asof")}.html`);
  const series = worldSeries(lang, x);
  if (Math.abs(series.check.deHeavyBase - get("join.de_heavy_per_day_base")) > 0.06 || Math.abs(series.check.deHeavyAfter - get("join.de_heavy_per_day_after")) > 0.06) {
    throw new Error(`deck data: the world series (${series.check.deHeavyBase.toFixed(2)} to ${series.check.deHeavyAfter.toFixed(2)}) differ from the key`);
  }
  const row = (country, band, from) => must(courier.find((r) => r.country === country && r.weight_band === band && r.valid_from === from), `courier row ${country} ${band} ${from}`);
  const deHeavy = row("DE", "over_2kg", get("courier.de_heavy_valid_from"));
  const atHeavy = row("AT", "over_2kg", get("prediction.at_valid_from"));
  const nlHeavy = row("NL", "over_2kg", get("prediction.nl_row_changed"));
  // the German heavy service before the switch: the row that ends the day before the new one starts
  const deBefore = must(courier.find((r) => r.country === "DE" && r.weight_band === "over_2kg" && r.valid_to && r.valid_to < deHeavy.valid_from && r.service_name === get("courier.de_heavy_service_before")), "courier row DE over_2kg before");
  const rowsOf = (s) => s.tables.reduce((sum, t) => sum + get(`rows.${t}`), 0);
  const deployDay = get("log.first_after");
  const de = lang === "de";
  const day = (iso, year = false) => dayLabel(iso, lang, year);
  const days = (r) => (de ? `${r.days_min} bis ${r.days_max} Tage` : `${r.days_min} to ${r.days_max} days`);
  const share = (n) => num(Math.round(n), lang);

  /** The placeholders deck-copy.json uses ({name}); every value is computed here. */
  const vars = {
    num: "07",
    date: day(WORKSHOP_DATE, true),
    people: COMPANY.people,
    city: COMPANY.city,
    tables: get("kit.table_count"),
    tablesWord: countWord(get("kit.table_count"), lang),
    tablesWordCap: capital(countWord(get("kit.table_count"), lang)),
    meetingsWord: countWord(get("notes.meetings"), lang),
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
    // the measured saving over the plan's scope (Germany and Austria), so planned and measured compare
    savedDeAt: share(get("money.de_at_saved_eur_per_day")),
    lost: share(get("money.de_lost_orders_per_day")),
    lostEur: share(get("money.de_lost_revenue_eur_per_day")),
    flagDay: day(get("digest.de_first_flag_asof")),
    hypCount: get("hyp.count"),
    hypCountWord: countWord(get("hyp.count"), lang),
    hypCountWordCap: capital(countWord(get("hyp.count"), lang)),
    flagDays: get("rules.flag_days"),
    flagDaysWord: countWord(get("rules.flag_days"), lang),
    flagPct: get("rules.flag_day_pct"),
    flagShort: get("rules.flag_orders_short"),
    logEntries: get("log.entries"),
    window: get("rules.change_window_days"),
    cfDate: day(CLOUDFLARE.date, true),
    cfRead: day(CLOUDFLARE.read, true),
    cfChange: CLOUDFLARE.change,
    cfStart: CLOUDFLARE.start,
    cfImpact: CLOUDFLARE.impact,
    cfEnd: CLOUDFLARE.end,
    cfQuote: CLOUDFLARE.quote,
    cfQuoteLimit: CLOUDFLARE.quoteLimit,
    cfReadLimit: day(CLOUDFLARE.readLimit, true),
    cfLimit: CLOUDFLARE.limit,
    cfUsed: CLOUDFLARE.used,
    // minutes from the permissions change (11:05) to the first failures (11:20): the cause came first
    cfGap: minutesBetween(CLOUDFLARE.change, CLOUDFLARE.start),
    stand: day(WAYS_IN_READ, true),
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
    // slide 18, the meeting notes: the decision, the weekly meeting's guess, the saving it planned
    decisionDay: day(get("notes.decision_date")),
    decisionRole: get("notes.decision_role"),
    decisionLine: get("notes.decision_line_id"),
    weeklyDay: day(get("notes.wrong_consensus_date")),
    leadDays: get("notes.decision_lead_days"),
    plannedSaving: share(get("notes.planned_saving_eur_per_day")),
    lineWhy: at("notes.decision_date"),
    meetings: get("notes.meetings"),
    missingTables: get("health.missing.tables").join(", "),
    missingTablesAnd: get("health.missing.tables").join(de ? " und " : " and "),
    // the minute of the decision line in its transcript ("00:03:51" is minute 3:51)
    decisionMinute: get("notes.decision_line_id").replace(/^00:0?/, ""),
    deDaysBefore: days(deBefore),
    service: deHeavy.service_name,
    // round 6: the wall of the old way ({series} is set below, from the wall), the room's prompts, the schedule
    ticketRows: get("rows.tickets"),
    weeklyGap,
    atFlagDay: day(get("digest.at_first_flag_asof")),
    sigAlarm: get("health.exit.flagged"),
    schedAt: system.schedule.at,
    schedDays: system.schedule.days,
    stepsWord: countWord(stepPrompts, lang),
    stepsWordCap: capital(countWord(stepPrompts, lang)),
    // the setup slide: the numbered rules of project-instructions.md, counted from the zip
    rulesWord: countWord(instructionRules.length, lang),
    rulesWordCap: capital(countWord(instructionRules.length, lang)),
    // how it was done before (PAST): the read day, the four anchor years, the years since the first, the effort
    pastRead: day(PAST.read, true),
    pastY1: PAST.anchors[0].year,
    pastY2: PAST.anchors[1].year,
    pastY3: PAST.anchors[2].year,
    pastY4: PAST.anchors[3].year,
    pastYears: Math.floor((Number(WORKSHOP_DATE.slice(0, 4)) - PAST.anchors[0].year) / 10) * 10,
    argosStart: PAST.effort.argosStart[lang],
    argosAge: PAST.effort.argosAge[lang],
    teHours: PAST.effort.teHours[lang],
    // the dated Claude facts (kit-facts.json claudeFacts, proofs in the sources file)
    factsRead: day(cf.read, true),
    freeProjects: cf.free_projects,
    freeConnectors: cf.free_connectors,
    chatFiles: cf.chat_files,
    dbhubVersion: cf.dbhub_version,
    nodeMin: cf.node_min,
    sourcesFile: cf.sources,
    // slide 15: the numbers that would rule a suspect out (the payment outage's day, the fall that counts)
    paymentDay: day(get("suspects.payment_date")),
    fallPct: -get("rules.fall_pct"),
    // slide 23: the change log's next row, the one the confirmed cause adds
    logId: `CH-${String(changeLog.length + 1).padStart(2, "0")}`,
  };
  const notes = meetingNotes(lang, get);
  const strata = layStrata(STRATA.map(rowsOf));
  const act2 = act2Data(lang, get);
  const wall = wallSeries(lang, { get, strata, day: (k) => dayIndex(get(k)), act2 });
  vars.series = wall.all.length;
  return {
    lang,
    system,
    dayLabel: (iso) => dayLabel(iso, lang),
    x,
    line,
    vars,
    prompts,
    dataFiles,
    ticket: { id: ticket.ticket_id, created: ticket.created_at, body: de ? ticket.body : ticket.body_en, days: days(deHeavy) },
    courier: { de: deHeavy, at: atHeavy, nl: nlHeavy },
    changeLog,
    notes,
    digest,
    series,
    wall,
    past: PAST,
    claudeFacts: cf,
    // slide 8: the skill's name (kit-facts.json) and the project's instructions as the zip ships them, one per numbered line
    skillName: must(JSON.parse(readFileSync(FACTS_FILE, "utf8")).skill, "kit-facts.json skill"),
    projectInstructions: instructionRules.map((l) => l.replace(/^\d+\. /, "")),
    strata,
    day: (k) => dayIndex(get(k)),
    dayOf: dayIndex,
    deployDay: dayIndex(deployDay),
    get,
    act2,
  };
}

/**
 * Act 2 (slides 6 to 11): what each source system shows on its own screen, one value per day from the kit's CSV files (the
 * ads platforms' own purchase counts, sessions, German orders, stock on hand, payment attempts, tickets; the change log as
 * its days), the German orders over the weight split per day with the same-weekday mean of the four weeks before each day
 * (the baseline the digest uses), and measured kit facts (the digest script's line count).
 */
export function act2Data(lang, get) {
  const f = kitFiles(lang), n = get("data.days");
  const rows = (name) => parseCsvObjects(kitFile(lang, `data/${name}.csv`));
  const daily = (list, dateOf, valueOf = () => 1) => {
    const out = new Array(n).fill(0);
    for (const r of list) { const d = dayIndex(dateOf(r)); if (d >= 0 && d < n) out[d] += valueOf(r); }
    return out;
  };
  const weight = Object.fromEntries(rows("products").map((p) => [p.product_id, Number(p.weight_g)]));
  const orderWeight = new Map();
  for (const l of rows("order_lines")) orderWeight.set(l.order_id, (orderWeight.get(l.order_id) ?? 0) + Number(l.qty) * weight[l.product_id]);
  const de = rows("orders").filter((o) => o.country === "DE");
  const heavy = daily(de.filter((o) => orderWeight.get(o.order_id) > get("rules.weight_split_g")), (o) => o.created_at);
  const weeks = get("rules.baseline_weeks");
  // the digest's baseline: the mean of the same weekday in the weeks before the day (null while fewer weeks exist)
  const base = heavy.map((_, d) => (d < 7 * weeks ? null : Array.from({ length: weeks }, (_, w) => heavy[d - 7 * (w + 1)]).reduce((a, b) => a + b, 0) / weeks));
  const digestText = must(f["tools/daily_digest.py"], "tools/daily_digest.py");
  const charts = {
    ads: daily([...rows("meta_ads_daily"), ...rows("google_ads_daily")], (r) => r.date, (r) => Number(r.purchases_reported ?? r.conversions_reported)),
    web: daily(rows("web_funnel_daily"), (r) => r.date, (r) => Number(r.sessions)),
    shop: daily(de, (o) => o.created_at),
    stock: daily(rows("stock_daily"), (r) => r.date, (r) => Number(r.on_hand)),
    pay: daily(rows("payments_hourly"), (r) => r.date, (r) => Number(r.attempts)),
    support: daily(rows("tickets"), (r) => r.created_at),
  };
  // the days from the first low day on that a series falls under the digest's rule (below flag_day_pct of its own
  // same-weekday mean of the weeks before): slide 6 ticks a panel only when its own view raised nothing
  const fl = dayIndex(get("problem.first_low_day")), pct = get("rules.flag_day_pct") / 100;
  const meanBefore = (v, d) => Array.from({ length: weeks }, (_, w) => v[d - 7 * (w + 1)]).reduce((a, b) => a + b, 0) / weeks;
  const flags = (v) => v.map((x, d) => (d >= Math.max(fl, 7 * weeks) && x < pct * meanBefore(v, d) ? d : -1)).filter((d) => d >= 0);
  return {
    charts,
    alarms: Object.fromEntries(Object.entries(charts).map(([k, v]) => [k, flags(v)])),
    heavyFlags: flags(heavy),
    logDays: rows("change_log").map((r) => dayIndex(r.changed_at)),
    heavy,
    base,
    isoOf: (i) => new Date(Date.parse(`${FIRST}T00:00:00Z`) + i * 86400000).toISOString().slice(0, 10),
    digestLines: digestText.split("\n").length - (digestText.endsWith("\n") ? 1 : 0),
  };
}
