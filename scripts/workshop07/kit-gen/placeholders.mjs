/**
 * Placeholders in kit prose. Nobody types a number twice: prose holds {{key}} and the build fills it from
 * expected.json.
 *
 *   {{key}}         the value as it is (an ISO date stays ISO; a list is joined with ", ")
 *   {{key|date}}    an ISO date as the edition writes it: DE "2.11.2026", EN "2 November 2026"
 *   {{key|day}}     an ISO date without the year, as people say it: DE "2.11.", EN "2 November"
 *   {{key|num}}     a number with the edition's decimal mark: DE "8,90", EN "8.90"
 *   {{line:key}}    the line of that key in answers/expected.json (line 1 is the opening brace)
 *
 * An unknown key is an error, never an empty string.
 */
const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function formatDate(iso, edition) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) throw new Error(`not an ISO date: ${iso}`);
  const [, year, month, day] = match;
  return edition === "de" ? `${Number(day)}.${Number(month)}.${year}` : `${Number(day)} ${MONTHS_EN[Number(month) - 1]} ${year}`;
}

/** An ISO date without its year, as people say it in a meeting: DE "2.11.", EN "2 November". */
export function formatDay(iso, edition) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) throw new Error(`not an ISO date: ${iso}`);
  const [, , month, day] = match;
  return edition === "de" ? `${Number(day)}.${Number(month)}.` : `${Number(day)} ${MONTHS_EN[Number(month) - 1]}`;
}

/** A number (or a numeric string such as "8.90") with the edition's decimal mark. */
export function formatNumber(value, edition) {
  const text = String(value);
  if (!/^-?\d+(\.\d+)?$/.test(text)) throw new Error(`not a number: ${text}`);
  return edition === "de" ? text.replace(".", ",") : text;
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
    if (kind === "day") return formatDay(values[key], edition);
    if (kind === "num") return formatNumber(values[key], edition);
    if (kind === "plain" || kind === "iso") return plain(values[key]);
    throw new Error(`${file}: {{${raw}}} has an unknown format "${kind}"`);
  });
}
