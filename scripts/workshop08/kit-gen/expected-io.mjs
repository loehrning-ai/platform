/**
 * expected.json is a flat object with dotted keys, one key per line, in a stable order, so "Zeile N" in
 * answers/expected.json and on the slides is stable. formatExpected writes it; lineOf says on which line a key sits (line 1 is the brace).
 */
export function formatExpected(values) {
  const keys = Object.keys(values);
  const body = keys.map((key, index) => `  ${JSON.stringify(key)}: ${JSON.stringify(values[key])}${index < keys.length - 1 ? "," : ""}`);
  return `{\n${body.join("\n")}\n}\n`;
}

/** {key: line number} for a text written by formatExpected. */
export function lineMap(text) {
  const map = {};
  text.split("\n").forEach((line, index) => {
    const match = /^ {2}("(?:[^"\\]|\\.)*"): /.exec(line);
    if (match) map[JSON.parse(match[1])] = index + 1;
  });
  return map;
}
