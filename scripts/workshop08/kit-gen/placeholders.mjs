/**
 * Placeholders in kit prose and in the deck. Nobody types a number twice: text holds {{key}} and the build fills
 * it from answers/expected.json.
 *
 *   {{key}}         the value as it is (an ISO date stays ISO; a list is joined with ", ")
 *   {{key|date}}    an ISO date as the edition writes it: DE "6.12.2026", EN "6 December 2026"
 *   {{key|short}}   an ISO date in its short form: DE "6.12.2026", EN "6 Dec 2026"
 *   {{key|day}}     an ISO date without the year, as people say it: DE "30.11.", EN "30 November"
 *   {{key|time}}    the clock time of an ISO time stamp (UTC), hours and minutes: "09:50"
 *   {{key|num}}     a number with the edition's decimal mark: DE "0,4", EN "0.4"
 *   {{key|word}}    a small whole number spelled out (1 to 20: DE "zehn", EN "ten"), or a code of the answer key in
 *                   the edition's language (DE "Container-Dienst", EN "container service"); a code without a form is
 *                   an error. A number at the start of a sentence is capitalised by the caller.
 *   {{key|spell}}   the same as word for whole numbers (kept for the decks of the other workshops)
 *   {{line:key}}    the line of that key in answers/expected.json (line 1 is the opening brace)
 *
 * An unknown key is an error, never an empty string.
 */
const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_EN_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function isoParts(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) throw new Error(`not an ISO date: ${iso}`);
  return match.slice(1).map(Number);
}

export function formatDate(iso, edition) {
  const [year, month, day] = isoParts(iso);
  return edition === "de" ? `${day}.${month}.${year}` : `${day} ${MONTHS_EN[month - 1]} ${year}`;
}

export function formatShort(iso, edition) {
  const [year, month, day] = isoParts(iso);
  return edition === "de" ? `${day}.${month}.${year}` : `${day} ${MONTHS_EN_SHORT[month - 1]} ${year}`;
}

/** An ISO date without its year, as people say it in a meeting: DE "30.11.", EN "30 November". */
export function formatDay(iso, edition) {
  const [, month, day] = isoParts(iso);
  return edition === "de" ? `${day}.${month}.` : `${day} ${MONTHS_EN[month - 1]}`;
}

/** Hours and minutes of an ISO time stamp such as 2026-11-30T09:50:00Z. */
export function formatTime(iso) {
  const match = /T(\d{2}):(\d{2})/.exec(iso);
  if (!match) throw new Error(`not an ISO time stamp: ${iso}`);
  return `${match[1]}:${match[2]}`;
}

/** A number (or a numeric string such as "0.4") with the edition's decimal mark. */
export function formatNumber(value, edition) {
  const text = String(value);
  if (!/^-?\d+(\.\d+)?$/.test(text)) throw new Error(`not a number: ${text}`);
  return edition === "de" ? text.replace(".", ",") : text;
}

const SPELL = {
  en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"],
  de: ["null", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn", "zwanzig"],
};

export function formatSpell(value, edition) {
  const word = SPELL[edition === "de" ? "de" : "en"][Number(value)];
  if (!Number.isInteger(Number(value)) || word === undefined) throw new Error(`no spelled form for ${value}`);
  return word;
}

/** The words of every code the answer key uses as a value, per edition. */
export const WORDS = {
  de: {
    web_platform: "Webplattform", postgres: "Postgres", container_service: "Container-Dienst", container_job: "Container-Job",
    eu_named: "EU-Region ausdrücklich", commit_then_promote: "geprüfter Commit, dann freigeben", migration_by_person: "Migrationsskript, von einer Person angewendet", schedule: "Zeitplan",
    reads: "liest", drafts: "entwirft", builds_new: "baut etwas Neues", changes_running: "ändert Laufendes", deletes_data: "löscht Daten", changes_access: "ändert Zugriff",
    true: "ja", false: "nein",
  },
  en: {
    web_platform: "web platform", postgres: "Postgres", container_service: "container service", container_job: "container job",
    eu_named: "EU region chosen explicitly", commit_then_promote: "checked commit, then promote", migration_by_person: "migration script, applied by a person", schedule: "schedule",
    reads: "reads", drafts: "drafts", builds_new: "builds something new", changes_running: "changes what runs", deletes_data: "deletes data", changes_access: "changes access",
    true: "yes", false: "no",
  },
};

export function formatWord(value, edition) {
  const lang = edition === "de" ? "de" : "en";
  const one = (word) => {
    if (typeof word === "number" || /^\d+$/.test(String(word))) return formatSpell(word, edition);
    if (!(String(word) in WORDS[lang])) throw new Error(`no ${lang} word for "${word}"`);
    return WORDS[lang][String(word)];
  };
  return (Array.isArray(value) ? value : [value]).map(one).join(", ");
}

function plain(value) {
  if (Array.isArray(value)) return value.join(", ");
  return String(value);
}

export const PLACEHOLDER = /\{\{\s*([^{}]+?)\s*\}\}/g;

/** Every key a text uses, as {raw, key, kind}. */
export function placeholdersIn(text) {
  return [...text.matchAll(PLACEHOLDER)].map((match) => {
    const raw = match[1];
    if (raw.startsWith("line:")) return { raw, key: raw.slice(5), kind: "line" };
    const [key, format] = raw.split("|");
    return { raw, key, kind: format ?? "plain" };
  });
}

export function fill(text, { values, lines, edition, file = "?" }) {
  return text.replace(PLACEHOLDER, (_whole, raw) => {
    const { key, kind } = placeholdersIn(`{{${raw}}}`)[0];
    if (kind === "line") {
      if (!(key in lines)) throw new Error(`${file}: {{${raw}}} names a key that is not in expected.json`);
      return String(lines[key]);
    }
    if (!(key in values)) throw new Error(`${file}: {{${raw}}} names a key that is not in expected.json`);
    if (kind === "date") return formatDate(values[key], edition);
    if (kind === "short") return formatShort(values[key], edition);
    if (kind === "day") return formatDay(values[key], edition);
    if (kind === "time") return formatTime(values[key]);
    if (kind === "num") return formatNumber(values[key], edition);
    if (kind === "word" || kind === "spell") return formatWord(values[key], edition);
    if (kind === "plain" || kind === "iso") return plain(values[key]);
    throw new Error(`${file}: {{${raw}}} has an unknown format "${kind}"`);
  });
}
