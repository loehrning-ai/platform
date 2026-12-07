import type { W09Copy } from "@/lib/demo-cases/betrieb-kosten-stilllegung/copy";

/**
 * Number, money and date formatting for one language. No Intl, no locale lookups, no clock: the same text on the server
 * and in the browser. Money comes in whole cents and is written with two decimals and a decimal comma in German.
 */
export interface Fmt {
  readonly t: (text: string, values?: Readonly<Record<string, string | number>>) => string;
  /** 2439 to "24,39" (de) or "24.39" (en). */
  readonly eur: (cents: number) => string;
  /** A whole number with a thousands mark: "4.230" (de), "4,230" (en). */
  readonly int: (value: number) => string;
  /** "2026-09-22" to "22.9.2026" (de) or "22 September 2026" (en). */
  readonly date: (iso: string) => string;
  /** "2026-11" to "November" in the pack's language. */
  readonly month: (isoMonth: string) => string;
}

export function formatter(copy: Pick<W09Copy, "locale" | "months">): Fmt {
  const de = copy.locale === "de";
  const int = (value: number): string => String(Math.round(Math.abs(value))).replace(/\B(?=(\d{3})+(?!\d))/g, de ? "." : ",");
  const monthName = (month: number): string => copy.months[month - 1] ?? String(month);
  return {
    t: (text, values = {}) => text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match)),
    eur: (cents) => `${int(Math.floor(cents / 100))}${de ? "," : "."}${String(cents % 100).padStart(2, "0")}`,
    int,
    date: (iso) => {
      const [year = "", month = "", day = ""] = iso.split("-");
      return de ? `${Number(day)}.${Number(month)}.${year}` : `${Number(day)} ${monthName(Number(month))} ${year}`;
    },
    month: (isoMonth) => monthName(Number(isoMonth.split("-")[1])),
  };
}
