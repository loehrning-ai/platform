import type { W07Copy } from "@/features/workshops/ursachen-mit-ki-finden/case/copy";

/**
 * Number, date and slot formatting for one language. No Intl, no locale lookups: the same text on the
 * server and in the browser. A minus is the real minus sign, never a dash.
 */
export interface Fmt {
  readonly t: (text: string, values?: Readonly<Record<string, string | number>>) => string;
  /** "2.11." or "2 Nov". */
  readonly date: (iso: string) => string;
  /** "2.11.2026" or "2 Nov 2026". */
  readonly dateLong: (iso: string) => string;
  /** One decimal, a decimal comma in German. */
  readonly num: (value: number, digits?: number) => string;
  /** With a sign for a change: "−55,4", "+0,2" (a zero reads "0"). */
  readonly signed: (value: number, digits?: number) => string;
  /** Whole number with a thousands separator. */
  readonly int: (value: number) => string;
  readonly days: (min: number, max: number) => string;
}

export const MINUS = "−";

export function formatter(copy: Pick<W07Copy, "locale" | "months">): Fmt {
  const de = copy.locale === "de";
  const decimal = de ? "," : ".";
  const group = de ? "." : ",";
  const num = (value: number, digits = 1): string => {
    const fixed = Math.abs(value).toFixed(digits);
    const [whole = "0", fraction] = fixed.split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, group);
    const body = fraction === undefined ? grouped : `${grouped}${decimal}${fraction}`;
    return value < 0 && Number(fixed) !== 0 ? `${MINUS}${body}` : body;
  };
  const parts = (iso: string) => {
    const [year = "", month = "1", day = "1"] = iso.split("-");
    return { year, month: Number(month), day: Number(day) };
  };
  return {
    t: (text, values = {}) => text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match)),
    date: (iso) => {
      const { month, day } = parts(iso);
      return de ? `${day}.${month}.` : `${day} ${copy.months[month - 1]}`;
    },
    dateLong: (iso) => {
      const { year, month, day } = parts(iso);
      return de ? `${day}.${month}.${year}` : `${day} ${copy.months[month - 1]} ${year}`;
    },
    num,
    signed: (value, digits = 1) => {
      const body = num(value, digits);
      return value > 0 && Number(Math.abs(value).toFixed(digits)) !== 0 ? `+${body}` : body;
    },
    int: (value) => num(Math.round(value), 0),
    days: (min, max) => (de ? `${min} bis ${max}` : `${min} to ${max}`),
  };
}
