/**
 * The dated facts of the kit. facts-data.json holds every vendor, legal, case and number fact with its page, its quote
 * (at most 25 words), the day it was read and, per edition, its claim. This module renders the FACTS file of each
 * edition (workspace/FACTS-<read day>.md) and the facts block of kit-facts.json. Nothing here is typed twice: the read
 * day comes from plan.mjs.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FACTS_FILE, READ_DAY } from "./plan.mjs";
import { formatDate } from "./placeholders.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const FACTS_DATA = JSON.parse(readFileSync(path.join(HERE, "facts-data.json"), "utf8"));
export { FACTS_FILE };

const cell = (value) => String(value ?? "").replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\n/g, " ");
const table = (header, rows) => [`| ${header.map(cell).join(" | ")} |`, `|${header.map(() => "---").join("|")}|`, ...rows.map((row) => `| ${row.map(cell).join(" | ")} |`)].join("\n");
const OFTEN = { de: { ja: "ja", mittel: "mittel", selten: "selten" }, en: { ja: "often", mittel: "medium", selten: "rarely" } };

const TEXT = {
  de: {
    title: (day) => `# Fakten mit Datum (gelesen am ${day})`,
    intro: [
      `Anbieter- und Rechtsfakten, gelesen am ${READ_DAY}. Anbieternamen stehen nur in dieser Datei. Die Zitate haben höchstens 25 Wörter und stehen in der Sprache der Seite.`,
      "Spalte Ändert sich oft: ja heißt Produktseite, kann sich binnen Wochen ändern; mittel heißt Dokumentation, ändert sich über Monate; selten heißt Gesetzestext oder Vertragsfassung mit Datum. Spalte Art: Fakt steht so auf der Seite; abgeleitet ist aus mehreren Seiten zusammengesetzt. Rechtszeilen tragen eine Marke: Pflicht, Empfehlung oder nicht geprüft. Für jede Rechtszeile gilt: Prüfe mit deiner Rechtsberatung.",
      "Ein Fakt ist so alt wie sein Lesedatum: Lies die Seite vor jeder Nutzung neu.",
    ],
    sections: { B1: "Claude", B2: "Auslieferung", B3: "Anmeldung der Pipeline", B4: "Tor und Beobachtung", B5: "Recht (Prüfe mit deiner Rechtsberatung)" },
    header: ["Id", "Aussage", "Quelle", "Seitentitel", "Zitat", "Gelesen", "Seitenstand", "Ändert sich oft", "Art"],
    noPageDate: "kein Datum auf der Seite",
    caseTitle: "Fall der Folie 2 (Quellen und Fakten)",
    sourceHeader: ["Id", "Rolle", "Titel", "Adresse", "Veröffentlicht", "Gelesen"],
    factHeader: ["Id", "Aussage", "Quelle", "Zitat"],
    notPublished: "kein Veröffentlichungsdatum auf der Seite",
    numbersTitle: "Zahlen (Eurostat)",
    numbersHeader: ["Id", "Aussage", "Datensatz", "10 bis 49 Beschäftigte", "50 bis 249 Beschäftigte", "Erhebung", "Bezugsjahr", "Stand des Datensatzes", "Adresse", "Gelesen"],
  },
  en: {
    title: (day) => `# Dated facts (read on ${day})`,
    intro: [
      `Vendor and legal facts, read on ${READ_DAY}. Vendor names stand only in this file. Quotes have at most 25 words and stay in the language of the page.`,
      "Column Changes often: often means a product page that can change within weeks; medium means documentation that changes over months; rarely means the text of a law or a dated contract. Column Kind: fact stands on the page as written; derived is composed from several pages. Legal rows carry a mark: Pflicht (duty), Empfehlung (recommendation) or nicht geprüft (not checked). For every legal row: check with your legal counsel.",
      "A fact is as old as its read date: read the page again before every use.",
    ],
    sections: { B1: "Claude", B2: "Delivery", B3: "Pipeline login", B4: "Gate and watching", B5: "Law (check with your legal counsel)" },
    header: ["Id", "Claim", "Source", "Page title", "Quote", "Read", "Page date", "Changes often", "Kind"],
    noPageDate: "no date on the page",
    caseTitle: "Case of slide 2 (sources and facts)",
    sourceHeader: ["Id", "Role", "Title", "Address", "Published", "Read"],
    factHeader: ["Id", "Claim", "Source", "Quote"],
    notPublished: "no publication date on the page",
    numbersTitle: "Numbers (Eurostat)",
    numbersHeader: ["Id", "Claim", "Dataset", "10 to 49 employees", "50 to 249 employees", "Survey", "Reference year", "Dataset updated", "Address", "Read"],
  },
};
/** Section keys of the text table (TEXT.sections) and the id prefix of their facts. */
const SECTION_PREFIX = { B1: "claude", B2: "hosting", B3: "login", B4: "alerts", B5: "law" };
const KIND = { de: { Fakt: "Fakt", abgeleitet: "abgeleitet" }, en: { Fakt: "fact", abgeleitet: "derived" } };

function vendorRow(fact, lang, t) {
  const kind = fact.mark ?? KIND[lang][fact.kind];
  const note = fact.note ? ` ${fact.note[lang]}` : "";
  return [fact.id, `${fact[lang]}${note}`, fact.url, fact.title, `"${fact.quote}"`, READ_DAY, fact.pageDate ?? t.noPageDate, OFTEN[lang][fact.often], kind];
}

/** The text of workspace/FACTS-<read day>.md in one edition. */
export function renderFacts(edition) {
  const lang = edition === "de" ? "de" : "en";
  const t = TEXT[lang];
  const out = [t.title(formatDate(READ_DAY, edition)), "", ...t.intro.flatMap((paragraph) => [paragraph, ""])];
  for (const section of ["B1", "B2", "B3", "B4", "B5"]) {
    const prefix = SECTION_PREFIX[section];
    const rows = FACTS_DATA.vendor.filter((fact) => fact.id.startsWith(`${prefix}-`)).map((fact) => vendorRow(fact, lang, t));
    out.push(`## ${t.sections[section]}`, "", table(t.header, rows), "");
  }
  for (const key of ["case", "case2017"]) {
    const block = FACTS_DATA[key];
    out.push(`## ${key === "case" ? t.caseTitle : block.title[lang]}`, "");
    if (key === "case") out.push(block.honesty[lang], "");
    out.push(table(t.sourceHeader, block.sources.map((s) => [s.id, `${s.role[lang]}${s.outlet ? ` (${s.outlet})` : ""}`, s.title, s.url, s.published ?? t.notPublished, s.read])), "");
    out.push(table(t.factHeader, block.facts.map((f) => [f.id, f[lang], f.source, `"${f.quote}"`])), "");
  }
  const e = FACTS_DATA.eurostat;
  out.push(`## ${t.numbersTitle}`, "", e.scope[lang], "", table(t.numbersHeader, e.rows.map((r) => [r.id, r[lang], r.dataset, r.pct_10_49, r.pct_50_249, r.survey, r.reference, r.updated, r.url, e.read])), "", e.closing[lang], "");
  return `${out.join("\n").trimEnd()}\n`;
}

/** The facts block of kit-facts.json: every fact once, in both languages. */
export function factsBlock() {
  return { read: READ_DAY, file: FACTS_FILE, vendor: FACTS_DATA.vendor, case: FACTS_DATA.case, case2017: FACTS_DATA.case2017, eurostat: FACTS_DATA.eurostat };
}
