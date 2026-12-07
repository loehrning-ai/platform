/**
 * Every fact the Workshop 09 deck shows, read from the two built kit zips and from kit-facts.json: the answer key
 * answers/expected.json and its line numbers, the prompts byte for byte, the planted object (messeplaner and its CNAME),
 * the dated case and vendor facts and the Eurostat rows. must() fails the build when anything is missing. Numbers reach the
 * slides only through {{key}} placeholders resolved here (the same filler the kit uses), never typed.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inspectZipArchive } from "../../../packages/website/scripts/open-source/zip-inspection.mjs";
import { lineMap } from "../kit-gen/expected-io.mjs";
import { fill as fillKit, formatDate, formatShort } from "../kit-gen/placeholders.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "../../..");
export const SLUG = "betrieb-kosten-stilllegung";
export const OUT_DIR = path.join(REPO, "packages/website/public/workshops", SLUG);
export const ZIPS = {
  en: { file: "birkenhof-close-kit.zip", root: "birkenhof-close-kit" },
  de: { file: "birkenhof-close-kit-de.zip", root: "birkenhof-close-kit-de" },
};
const FACTS_FILE = path.join(HERE, "../kit-facts.json");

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
/** The files that go into the Claude project: everything below workspace/, in the zip's order. */
export const workspaceFiles = (lang) => Object.keys(kitFiles(lang)).filter((n) => n.startsWith("workspace/")).map((n) => n.slice("workspace/".length));

/** The answer key (both zips carry the same bytes) and the line of every key in it. */
export function answerKey() {
  const text = kitFile("en", "answers/expected.json");
  if (kitFile("de", "answers/expected.json") !== text) throw new Error("deck data: the two zips carry different expected.json files");
  return { text, x: JSON.parse(text), line: lineMap(text) };
}

export const kitFacts = () => JSON.parse(readFileSync(FACTS_FILE, "utf8"));

/** The kit prompts of the five steps, byte for byte (the files of the built zip). */
export const STEPS = ["step1", "step2", "step3", "step4", "step5"];
export const promptOf = (lang, id) => kitFile(lang, `prompts/${id}.md`).replace(/\n$/, "");

const MONTHS = {
  de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};
/** "26. Februar 2024" / "26 February 2024". */
export function longDate(iso, lang) {
  const [y, m, day] = iso.slice(0, 10).split("-").map(Number);
  return lang === "de" ? `${day}. ${MONTHS.de[m - 1]} ${y}` : `${day} ${MONTHS.en[m - 1]} ${y}`;
}

/** Edition values: the English edition reads X_en where the answer key has one. */
function valuesFor(x, lang) {
  if (lang !== "en") return { ...x };
  const out = { ...x };
  for (const key of Object.keys(x)) if (key.endsWith("_en")) out[key.slice(0, -3)] = x[key];
  return out;
}

/** Every dated fact of kit-facts.json by id: vendor and law rows, the two cases, the Eurostat and survey rows. */
function factIndex(facts) {
  const f = facts.facts;
  return Object.fromEntries([...f.vendor, ...f.case.facts, ...f.caseReserve.facts, ...f.eurostat.rows, ...f.surveys.rows].map((x) => [x.id, x]));
}

/**
 * The data of one edition: values and lines of the answer key, the dated facts, the sources and the fill function
 * ({{key}}, {{line:key}}, {{key|date}}, {{key|short}}, {{key|num}}, {{key|eur}}, {{key|word}}; {{measured.x}} from the recordings).
 */
export function deckData(lang, measured = {}) {
  const key = answerKey();
  const facts = kitFacts();
  const caseDate = must(facts.facts.case.reportDate, "case report date");
  const sources = Object.fromEntries(facts.facts.case.sources.map((s) => [s.id, s]));
  const extra = {
    "case.long": longDate(caseDate, lang),
    "case.short": formatShort(caseDate, lang),
    "case.who": must(facts.facts.case.organisation, "case organisation"),
    "case.s1": formatShort(must(sources["S1-a"]?.published, "S1-a published"), lang),
    "case.s1f": formatShort(must(sources["S1-f"]?.published, "S1-f published"), lang),
    "case.s2": formatShort(must(sources["S2-a"]?.published, "S2-a published"), lang),
    "case.s2name": must(sources["S2-a"]?.outlet, "S2-a outlet"),
  };
  const values = { ...valuesFor(key.x, lang), ...extra, ...measured };
  const fill = (text) => fillKit(String(text), { values, lines: key.line, edition: lang, file: "deck-copy.json" });
  const index = factIndex(facts);
  const fact = (id) => must(index[id], `fact ${id}`);
  const data = { lang, key, values, lines: key.line, facts, index, fact, fill };
  data.date = (iso) => formatDate(iso, lang);
  data.short = (iso) => formatShort(iso, lang);
  data.read = must(values["facts.read_date"], "facts.read_date");
  data.planted = must(values["planted.app"], "planted.app");
  data.plantedName = must(values["planted.cname"], "planted.cname");
  data.prompt = (id) => promptOf(lang, id);
  /** A fact's date as a tag shows it: its page date, or the read date when the page carries none. */
  data.factDate = (id) => { const f = fact(id); return f.pageDate ? (/^\d{4}-\d{2}-\d{2}/.test(f.pageDate) ? formatShort(f.pageDate, lang) : f.pageDate) : `${lang === "de" ? "gelesen" : "read"} ${formatShort(data.read, lang)}`; };
  return data;
}

export { formatDate, formatShort };
