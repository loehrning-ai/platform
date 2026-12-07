/**
 * The dated facts of the Workshop 09 kit. facts-data.json holds every vendor, legal, case and number fact with its page,
 * its quote (at most 25 words), the day it was read and, per edition, its claim. This module renders the FACTS file of
 * each edition (workspace/FACTS-<read day>.md) and the facts block of kit-facts.json. The read day comes from plan.mjs.
 * The ids are the ids of the research (c-04, p-02, h-09, d-04, C8 ...), so the deck and the notes can cite them.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FACTS_FILE, READ_DAY } from "./plan.mjs";
import { formatDate } from "./placeholders.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const FACTS_DATA = JSON.parse(readFileSync(path.join(HERE, "facts-data.json"), "utf8"));
export { FACTS_FILE };

/** The sections of the vendor and law table, in the order the file shows them. */
export const SECTIONS = ["claude", "rights", "hosting", "dns", "schedule", "law"];

const cell = (value) => String(value ?? "").replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\n/g, " ");
const table = (header, rows) => [`| ${header.map(cell).join(" | ")} |`, `|${header.map(() => "---").join("|")}|`, ...rows.map((row) => `| ${row.map(cell).join(" | ")} |`)].join("\n");
const OFTEN = { de: { ja: "ja", mittel: "mittel", selten: "selten" }, en: { ja: "often", mittel: "medium", selten: "rarely" } };
const KIND = { de: { Fakt: "Fakt", abgeleitet: "abgeleitet" }, en: { Fakt: "fact", abgeleitet: "derived" } };

const TEXT = {
  de: {
    title: (day) => `# Fakten mit Datum (gelesen am ${day})`,
    intro: [
      `Anbieter- und Rechtsfakten, gelesen am ${READ_DAY}. Anbieternamen stehen nur in dieser Datei. Die Zitate haben höchstens 25 Wörter und stehen in der Sprache der Seite.`,
      "Spalte Ändert sich oft: ja heißt Produktseite, kann sich binnen Wochen ändern; mittel heißt Dokumentation, ändert sich über Monate; selten heißt Gesetzestext, RFC oder Norm mit Datum. Spalte Art: Fakt steht so auf der Seite; abgeleitet ist aus mehreren Zeilen zusammengesetzt. Rechtszeilen tragen eine Marke: Pflicht, Empfehlung oder nicht geprüft. Für jede Rechtszeile gilt: Prüfe mit deiner Rechtsberatung.",
      "Ein Fakt ist so alt wie sein Lesedatum: Lies die Seite vor jeder Nutzung neu. Für die Übungen brauchst du diese Datei nicht; sie ist zum Nachschlagen.",
    ],
    sections: { claude: "Claude", rights: "Rechte in Claude Code", hosting: "Hosting: pausieren und löschen", dns: "DNS und Übernahme", schedule: "Geplante Aufgaben und Drift", law: "Recht (Prüfe mit deiner Rechtsberatung)" },
    header: ["Id", "Aussage", "Quelle", "Seitentitel", "Zitat", "Gelesen", "Seitenstand", "Ändert sich oft", "Art"],
    noPageDate: "kein Datum auf der Seite",
    sourceHeader: ["Id", "Rolle", "Adresse", "Veröffentlicht", "Gelesen"],
    factHeader: ["Id", "Aussage", "Quelle", "Zitat"],
    numbersHeader: ["Id", "Aussage", "Datensatz", "10 bis 49 Beschäftigte", "50 bis 249 Beschäftigte", "Erhebung", "Bezugsjahr", "Stand des Datensatzes", "Adresse", "Gelesen"],
    surveyHeader: ["Id", "Aussage", "Adresse", "Veröffentlicht", "Gelesen"],
  },
  en: {
    title: (day) => `# Dated facts (read on ${day})`,
    intro: [
      `Vendor and legal facts, read on ${READ_DAY}. Vendor names stand only in this file. Quotes have at most 25 words and stay in the language of the page.`,
      "Column Changes often: often means a product page that can change within weeks; medium means documentation that changes over months; rarely means the text of a law, an RFC or a dated standard. Column Kind: fact stands on the page as written; derived is composed from several rows. Legal rows carry a mark: Pflicht (duty), Empfehlung (recommendation) or nicht geprüft (not checked). For every legal row: check with your legal counsel.",
      "A fact is as old as its read date: read the page again before every use. The exercises do not need this file; it is for looking things up.",
    ],
    sections: { claude: "Claude", rights: "Permissions in Claude Code", hosting: "Hosting: pause and delete", dns: "DNS and takeover", schedule: "Scheduled tasks and drift", law: "Law (check with your legal counsel)" },
    header: ["Id", "Claim", "Source", "Page title", "Quote", "Read", "Page date", "Changes often", "Kind"],
    noPageDate: "no date on the page",
    sourceHeader: ["Id", "Role", "Address", "Published", "Read"],
    factHeader: ["Id", "Claim", "Source", "Quote"],
    numbersHeader: ["Id", "Claim", "Dataset", "10 to 49 employees", "50 to 249 employees", "Survey", "Reference year", "Dataset updated", "Address", "Read"],
    surveyHeader: ["Id", "Claim", "Address", "Published", "Read"],
  },
};

function vendorRow(fact, lang, t) {
  const kind = fact.mark ?? KIND[lang][fact.kind];
  return [fact.id, fact[lang], fact.url, fact.title, `"${fact.quote}"`, READ_DAY, fact.pageDate ?? t.noPageDate, OFTEN[lang][fact.often], kind];
}

function caseBlock(block, lang, t) {
  const out = [`## ${block.title[lang]}`, "", block.honesty[lang], ""];
  out.push(table(t.sourceHeader, block.sources.map((s) => [s.id, `${s.role[lang]} (${s.outlet})`, s.url, s.published, s.read])), "");
  out.push(table(t.factHeader, block.facts.map((f) => [f.id, f[lang], f.source, `"${f.quote}"`])), "");
  return out;
}

/** The text of workspace/FACTS-<read day>.md in one edition. */
export function renderFacts(edition) {
  const lang = edition === "de" ? "de" : "en";
  const t = TEXT[lang];
  const out = [t.title(formatDate(READ_DAY, edition)), "", ...t.intro.flatMap((paragraph) => [paragraph, ""])];
  for (const section of SECTIONS) {
    const rows = FACTS_DATA.vendor.filter((fact) => fact.section === section).map((fact) => vendorRow(fact, lang, t));
    out.push(`## ${t.sections[section]}`, "", table(t.header, rows), "");
  }
  out.push(...caseBlock(FACTS_DATA.case, lang, t), ...caseBlock(FACTS_DATA.caseReserve, lang, t));
  const e = FACTS_DATA.eurostat;
  out.push(`## ${e.title[lang]}`, "", e.scope[lang], "", table(t.numbersHeader, e.rows.map((r) => [r.id, r[lang], r.dataset, r.pct_10_49, r.pct_50_249, r.survey, r.reference, r.updated, r.url, e.read])), "");
  const s = FACTS_DATA.surveys;
  out.push(`## ${s.title[lang]}`, "", table(t.surveyHeader, s.rows.map((r) => [r.id, r[lang], r.url, r.published, READ_DAY])), "", e.closing[lang], "");
  return `${out.join("\n").trimEnd()}\n`;
}

/** The facts block of kit-facts.json: every fact once, in both languages. */
export function factsBlock() {
  return { read: READ_DAY, file: FACTS_FILE, vendor: FACTS_DATA.vendor, case: FACTS_DATA.case, caseReserve: FACTS_DATA.caseReserve, eurostat: FACTS_DATA.eurostat, surveys: FACTS_DATA.surveys };
}
