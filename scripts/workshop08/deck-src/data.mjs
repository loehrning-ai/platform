/**
 * Every fact the Workshop 08 deck shows, read from the two built kit zips and from kit-facts.json: the answer key
 * answers/expected.json and its line numbers, the prompts byte for byte, the planted object, the dated case and vendor facts
 * and the Eurostat rows. must() fails the build when anything is missing. Numbers reach the slides only through {{key}}
 * placeholders resolved here (the same filler the kit uses), never typed.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inspectZipArchive } from "../../../packages/website/scripts/open-source/zip-inspection.mjs";
import { lineMap } from "../kit-gen/expected-io.mjs";
import { fill as fillKit, formatDate, formatShort } from "../kit-gen/placeholders.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "../../..");
export const SLUG = "apps-mit-claude-ausliefern";
export const OUT_DIR = path.join(REPO, "packages/website/public/workshops", SLUG);
export const ZIPS = {
  en: { file: "birkenhof-ship-kit.zip", root: "birkenhof-ship-kit" },
  de: { file: "birkenhof-ship-kit-de.zip", root: "birkenhof-ship-kit-de" },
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
/** "26. Februar 2026" / "26 February 2026". */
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

/**
 * The data of one edition: values and lines of the answer key, the dated facts, the sources and the fill function
 * ({{key}}, {{line:key}}, {{key|date}}, {{key|short}}, {{key|time}}, {{key|word}}; {{measured.x}} from the recordings).
 */
export function deckData(lang, measured = {}) {
  const key = answerKey();
  const facts = kitFacts();
  const caseDate = must(facts.facts.case.incidentDate, "case incident date");
  const sources = Object.fromEntries(facts.facts.case.sources.map((s) => [s.id, s]));
  const extra = {
    "case.long": longDate(caseDate, lang),
    "case.s1": formatShort(must(sources.S1?.published, "S1 published"), lang),
    "case.s2": formatShort(must(sources.S2?.published, "S2 published"), lang),
  };
  const values = { ...valuesFor(key.x, lang), ...extra, ...measured };
  const fill = (text) => fillKit(String(text), { values, lines: key.line, edition: lang, file: "deck-copy.json" });
  const vendor = Object.fromEntries(facts.facts.vendor.map((f) => [f.id, f]));
  const fact = (id) => must(vendor[id], `vendor fact ${id}`);
  const caseFacts = Object.fromEntries(facts.facts.case.facts.map((f) => [f.id, f]));
  const data = { lang, key, values, lines: key.line, facts, vendor, fact, caseFacts, fill };
  data.date = (iso) => formatDate(iso, lang);
  data.short = (iso) => formatShort(iso, lang);
  data.read = must(values["facts.read_date"], "facts.read_date");
  data.planted = must(values["planted.commit"], "planted.commit");
  data.prompt = (id) => promptOf(lang, id);
  return data;
}

export { formatDate, formatShort };
