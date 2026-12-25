/** Keeps a number and its unit on one line: "3 Euro", "8:15 Uhr". */
export function keepUnits(text: string): string {
  return text.replace(
    /(\d) (?=(?:Euro|Cent|Uhr|Minuten|Prisen|g|ml)\b)/g,
    "$1\u00a0",
  );
}
