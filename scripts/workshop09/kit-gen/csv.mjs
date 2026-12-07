/**
 * The one CSV parser and writer of Workshop 09. The generator, the oracle and the independent recount all
 * read and write CSV through this file and share nothing else. Plain RFC 4180: comma separated, double
 * quotes around a field that holds a comma, a quote or a line break, a quote inside a field doubled, LF line
 * ends, no comment lines.
 */

/** Text of one CSV file to an array of rows (arrays of strings). The header is row 0. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else quoted = false;
      } else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") field += ch;
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

/** Text of one CSV file to an array of objects keyed by the header. */
export function parseCsvObjects(text) {
  const [header, ...rows] = parseCsv(text);
  return rows.map((cells) => Object.fromEntries(header.map((name, index) => [name, cells[index] ?? ""])));
}

const needsQuotes = /[",\n\r]/;

function cell(value) {
  const text = value === null || value === undefined ? "" : String(value);
  return needsQuotes.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** A header and rows (arrays of values) to the text of one CSV file, LF line ends, one final line end. */
export function formatCsv(header, rows) {
  return `${[header, ...rows].map((cells) => cells.map(cell).join(",")).join("\n")}\n`;
}
