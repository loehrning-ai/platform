import type { W08Copy } from "@/lib/demo-cases/apps-mit-claude-ausliefern/copy";

/**
 * Number, date and time formatting for one language. No Intl, no locale lookups, no clock: the same text on the server and
 * in the browser. A minus is the real minus sign, never a dash. Times of the log are UTC and written "10:30".
 */
export interface Fmt {
  readonly t: (text: string, values?: Readonly<Record<string, string | number>>) => string;
  /** One decimal, a decimal comma in German. */
  readonly num: (value: number, digits?: number) => string;
  /** "10:30" from seconds since 1970 (UTC). */
  readonly time: (seconds: number) => string;
  /** Whole number. */
  readonly int: (value: number) => string;
  /** A list with "und" or "and" before the last entry. */
  readonly list: (items: readonly string[]) => string;
}

export const MINUS = "−";

export function formatter(copy: Pick<W08Copy, "locale">): Fmt {
  const de = copy.locale === "de";
  const decimal = de ? "," : ".";
  const num = (value: number, digits = 1): string => {
    const fixed = Math.abs(value).toFixed(digits);
    const [whole = "0", fraction] = fixed.split(".");
    const body = fraction === undefined ? whole : `${whole}${decimal}${fraction}`;
    return value < 0 && Number(fixed) !== 0 ? `${MINUS}${body}` : body;
  };
  const two = (value: number): string => String(value).padStart(2, "0");
  return {
    t: (text, values = {}) => text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match)),
    num,
    time: (seconds) => {
      const day = ((seconds % 86400) + 86400) % 86400;
      return `${two(Math.floor(day / 3600))}:${two(Math.floor((day % 3600) / 60))}`;
    },
    int: (value) => num(Math.round(value), 0),
    list: (items) => (items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} ${de ? "und" : "and"} ${items[items.length - 1]}`),
  };
}
