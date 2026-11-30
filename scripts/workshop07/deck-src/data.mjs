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
  // re-read on 2026-11-30, word for word: "When the bad file with more than 200 features was propagated to our servers,
  // this limit was hit" (the sources file quotes the sentence up to there and dates that one line 2026-11-30)
  quoteLimit: "more than 200 features",
  readLimit: "2026-11-30",
  url: "blog.cloudflare.com/18-november-2025-outage",
  // what each figure must match in sources-<date>.md (EN), so a changed source fails the build
  proof: ["On 18 November 2025 at 11:20 UTC", "Impact starts.", "Database access control change deployed.", "every five minutes", "doubled in size", "limit is set to 200", "~60 features", "hyper-scale DDoS attack", "All services resolved. Impact ends.", "When the bad file with more than 200 features was propagated to our servers, this limit was hit\" (", "Read 2026-11-30."],
};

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

/**
 * The short labels of the deck's sheet cells (copy-final sheet.deckCells), in the order of the seven blocks of
 * paper/rca-sheet.md: the first guess, steps 1 to 5, the day of the decision. Each label must stand in its block's
 * heading, so a reordered or renamed sheet fails the build.
 */
const SHEET_CELLS = ["f0", "s1", "s2", "s3", "s4", "f2", "why"];
const SHEET_LABELS = {
  de: { f0: "Erster Verdacht", s1: "Schritt 1", s2: "Schritt 2", s3: "Schritt 3", s4: "Schritt 4", f2: "Schritt 5", why: "Entscheidung" },
  en: { f0: "First guess", s1: "Step 1", s2: "Step 2", s3: "Step 3", s4: "Step 4", f2: "Step 5", why: "Decision" },
};

/**
 * paper/rca-sheet.md as the deck draws it: the title, the intro, and per block (cells f0 to why) its label, its heading,
 * the fields to fill ("Erster Tag des Einbruchs") and the answer-key lines it names ("Zeile 36").
 */
export function sheetOf(lang, text, transferText) {
  const title = must(/^# (.+)$/m.exec(text)?.[1], "rca-sheet: title");
  const parts = text.split(/^## /m);
  const intro = must(parts[0].split("\n").find((l) => l && !l.startsWith("#")), "rca-sheet: intro");
  const blocks = parts.slice(1);
  if (blocks.length !== SHEET_CELLS.length) throw new Error(`deck data: rca-sheet has ${blocks.length} blocks, the deck draws ${SHEET_CELLS.length}`);
  const cells = Object.fromEntries(SHEET_CELLS.map((id, k) => {
    const [heading, ...body] = blocks[k].split("\n");
    const label = SHEET_LABELS[lang][id];
    if (!heading.toLowerCase().includes(label.toLowerCase())) throw new Error(`deck data: rca-sheet block ${k + 1} "${heading}" is not "${label}"`);
    const fields = body.filter((l) => l.includes("______")).map((l) => l.replace(/\s*\(.*$/, "").replace(/[:\s]*_{3,}.*$/, "").trim());
    const lines = [...body.join("\n").matchAll(/(?:Zeile|line) (\d+)/g)].map((m) => Number(m[1]));
    return [id, { label, heading, fields, lines }];
  }));
  const transfer = must(/^# (.+)$/m.exec(transferText)?.[1], "transfer-sheet title");
  // box0, box1, box2 and strip are the round 4 names, kept until the slides read cells (box1 was step 3's box)
  return { title, intro, cells, transfer, box0: cells.f0.label, box1: cells.s3.label, box2: cells.f2.label, strip: cells.s1.label };
}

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
 * Act 4 (slides 20 to 24): the data health of the three samples of 4.11. (main, missing, stale), each line and subject read from
 * the kit's own e-mail and checked against expected.json; the uncertain row; the exit codes; the kit's CONNECT.md headings; the
 * notes; the room's source plan (paper/strata-plan.md). Nothing here is typed: a kit change that breaks a line fails the build.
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
  const plan = must(files["paper/strata-plan.md"], "paper/strata-plan.md").split("\n");
  const cells = (l) => l.split("|").slice(1, -1).map((s) => s.trim());
  const rowAt = plan.findIndex((l) => l.startsWith("| ") && !l.includes("---"));
  const lines = plan.filter((l) => l && !l.startsWith("|") && !l.startsWith("#"));
  const meetingsLine = must(lines.find((l) => /^(?:Besprechungen und Tickets|Meetings and tickets):/.test(l)), "strata-plan meetings heading");
  const prompt = must(files["prompts/on-alert.md"], "prompts/on-alert.md").split("\n");
  // the alarm of SCHEDULING.md, quoted: the digest with --alert-exit, the gate, and the search it starts
  const sched = must(files["SCHEDULING.md"], "SCHEDULING.md");
  const schedule = { digest: must(/(tools\/daily_digest\.py --as-of "\$day" --alert-exit)/.exec(sched)?.[1], "SCHEDULING.md alert line"), gate: must(/(if \[ "\$code" -ge 2 \])/.exec(sched)?.[1], "SCHEDULING.md gate"), claude: must(/(claude -p --bare --mcp-config [\w.-]+)/.exec(sched)?.[1], "SCHEDULING.md claude line") };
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
    onAlert: { file: "prompts/on-alert.md", rules: prompt.filter((l) => /^\d\. /.test(l)).map((l) => must(/^\d\. ([^:]+):/.exec(l)?.[1], "on-alert rule")) },
    plan: { title: must(/^# (.+)$/.exec(plan[0])?.[1], "strata-plan title"), intro: lines[0], head: cells(plan[rowAt]), example: cells(plan[rowAt + 2]), blanks: plan.filter((l) => l.startsWith("| ______")).length, meetingsHeading: meetingsLine.slice(0, meetingsLine.indexOf(":") + 1), meetingsQuestion: meetingsLine.slice(meetingsLine.indexOf(":") + 1).trim(), meetings: must(lines.find((l) => l.startsWith("Sivec:")), "strata-plan meetings line"), monday: lines[lines.length - 1] },
  };
}

let cachedKey;
export function deckData(lang) {
  const key = (cachedKey ??= answerKey());
  const { x, line } = key;
  const get = (k) => must(x[k], `expected.json ${k}`);
  const at = (k) => must(line[k], `line of ${k}`);
  const files = kitFiles(lang);
  const prompt = (id) => kitFile(lang, `prompts/${id}.md`).replace(/\n$/, "");
  const prompts = Object.fromEntries(["setup", "step1", "step2", "step3", "step4", "step5", "meetings", "withheld", "connector"].map((id) => [id, prompt(id)]));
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
    date: day("2026-12-10", true),
    people: COMPANY.people,
    city: COMPANY.city,
    tables: get("kit.table_count"),
    tablesWord: capital(countWord(get("kit.table_count"), lang)),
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
  };
  const notes = meetingNotes(lang, get);
  const sheet = sheetOf(lang, kitFile(lang, "paper/rca-sheet.md"), kitFile(lang, "paper/transfer-sheet.md"));
  // the answer-key lines the deck prints are the lines the paper names, block by block
  const onSheet = { s1: vars.lineS1, s2: vars.lineS2, why: vars.lineWhy };
  for (const [id, n] of Object.entries(onSheet)) if (!sheet.cells[id].lines.includes(n)) throw new Error(`deck data: rca-sheet ${id} does not name line ${n}`);
  for (const n of [vars.lineS3, vars.lineS4]) if (!sheet.cells.s4.lines.includes(n)) throw new Error(`deck data: rca-sheet step 4 does not name line ${n}`);
  if (!sheet.cells.f2.lines.includes(vars.lineAt) || !sheet.cells.f2.lines.includes(vars.lineNl)) throw new Error("deck data: rca-sheet step 5 lost its lines");
  if (!sheet.cells.f0.lines.includes(vars.lineCause)) throw new Error("deck data: rca-sheet first guess lost its line");
  return {
    lang,
    system: systemData(lang, get, files),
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
    notes,
    digest,
    series,
    strata: layStrata(STRATA.map(rowsOf)),
    day: (k) => dayIndex(get(k)),
    dayOf: dayIndex,
    deployDay: dayIndex(deployDay),
    get,
    act2: act2Data(lang, get),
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
