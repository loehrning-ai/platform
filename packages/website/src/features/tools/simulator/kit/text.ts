/**
 * Everything the visitor typed is untrusted text. It passes `clean` once and
 * then the escape of the format it lands in: HTML, Markdown, YAML or CSV.
 */
import type { Locale } from "@/lib/i18n/locale";

/** One line of visible text: no control characters, no invisible format characters, single spaces. */
export function clean(text: string): string {
  return text
    .normalize("NFC")
    .replace(/[\p{Cf}\p{Cs}]/gu, "")
    .replace(/[\p{Cc}\p{Z}]+/gu, " ")
    .trim();
}

const HTML_ENTITIES: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function html(text: string): string {
  return text.replace(/[&<>"']/g, (sign) => HTML_ENTITIES[sign] as string);
}

/**
 * Visitor text inside SKILL.md, always in the middle of a line. Signs that
 * could open a tag, code, a table cell or a placeholder are swapped for
 * harmless ones instead of escaped, because people read this file in Notepad.
 * Claude Code treats "$1" as an argument and "!`...`" as a command to run.
 */
export function markdown(text: string): string {
  return text
    .replace(/\$\s?(?=\d)/g, "USD ")
    .replace(/\$/g, "")
    .replace(/`/g, "'")
    .replace(/</g, "‹")
    .replace(/>/g, "›")
    .replace(/\|/g, "/")
    .replace(/[\\*[\]]/g, (sign) => `\\${sign}`)
    .replace(/(^|[^\p{L}\p{N}])_|_(?=[^\p{L}\p{N}]|$)/gu, (match) => match.replace("_", "\\_"));
}

/** Visitor text inside the double-quoted `description`: nothing left that YAML could read as an escape. */
export function yamlWords(text: string): string {
  return text
    .replace(/\$\s?(?=\d)/g, "USD ")
    .replace(/["\\<>`$]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Excel runs a cell that starts with one of these as a formula, also inside quotes. */
const FORMULA_START = /^[=+\-@＝＋－＠]/;

export function csvCell(value: string): string {
  const text = clean(value);
  return `"${(FORMULA_START.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
}

/** UTF-8 with BOM, semicolons and CRLF: a double click in German Excel shows columns and umlauts. */
export function csvFile(rows: readonly (readonly string[])[]): string {
  return `\uFEFF${rows.map((row) => row.map(csvCell).join(";")).join("\r\n")}\r\n`;
}

const TRANSLITERATE: Readonly<Record<string, string>> = {
  ä: "ae", ö: "oe", ü: "ue", ß: "ss", æ: "ae", œ: "oe", ø: "o", å: "a", ł: "l", đ: "d", ð: "d", þ: "th", "&": " ",
};

/** Words YAML reads as something else than text, and names Windows refuses for a folder. */
const RESERVED =
  /^(?:true|false|null|yes|no|on|off|y|n|con|prn|aux|nul|(?:com|lpt)\d)$/;

const SKILL_NAME_LENGTH = 64;

/** The skill's name and folder: a-z, 0-9 and single hyphens, 1 to 64 characters. */
export function skillName(workflowName: string, locale: Locale): string {
  const prefix = locale === "de" ? "ablauf" : "workflow";
  let slug = clean(workflowName)
    .toLowerCase()
    .replace(/[äöüßæœøåłđðþ&]/g, (sign) => TRANSLITERATE[sign] ?? "")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-");
  // The two names are reserved. Removing one can join letters to a new one, so repeat.
  while (/claude|anthropic/.test(slug)) slug = slug.replace(/claude|anthropic/g, "-");
  slug = slug.replace(/-+/g, "-").replace(/^-|-$/g, "");
  if (slug === "") return `${prefix}-${locale === "de" ? "vorbereiten" : "preparation"}`;
  if (!/^[a-z]/.test(slug) || RESERVED.test(slug)) slug = `${prefix}-${slug}`;
  if (slug.length <= SKILL_NAME_LENGTH) return slug;
  const cut = slug.slice(0, SKILL_NAME_LENGTH + 1);
  const end = cut.lastIndexOf("-");
  return cut.slice(0, end > 20 ? end : SKILL_NAME_LENGTH).replace(/-$/, "");
}
