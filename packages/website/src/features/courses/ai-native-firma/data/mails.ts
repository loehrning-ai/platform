import type { Locale } from "@/lib/i18n/locale";

import articles from "./articles.json";
import customers from "./customers.json";
import german from "./orders-de.json";
import english from "./orders-en.json";
import runs from "./runs.json";
import week from "./week.json";

/**
 * The 312 mails with what Claude answered. About 200 KB: pages read it on the
 * server, and the explorer loads it only when someone opens a mail.
 */

export type Grade = "r" | "o" | "w" | "m";
export type RunId = "haiku-liste" | "opus-liste" | "haiku-wissen" | "haiku-regeln";

export interface AnswerLine {
  readonly amount: number | null;
  readonly sku: string | null;
  readonly name: string;
}

export interface MailAnswer {
  readonly grade: Grade;
  readonly lines: readonly AnswerLine[];
  /** Claude's own words, only in the last run, always German. */
  readonly reason?: string;
}

export interface Mail {
  readonly id: string;
  readonly index: number;
  readonly kind: string;
  readonly subject: string;
  readonly body: string;
  readonly from: string;
  readonly action: string;
  /** What a careful person would have entered. */
  readonly expected: readonly AnswerLine[];
  readonly answers: Readonly<Record<RunId, MailAnswer>>;
}

interface RawAnswer {
  readonly lines?: readonly (readonly [string | null, number | null])[];
  readonly reason?: string;
}

const RUNS: readonly RunId[] = ["haiku-liste", "opus-liste", "haiku-wissen", "haiku-regeln"];
const names = new Map(articles.map((article) => [article.sku, article]));
const shops = new Map(customers.map((customer) => [customer.id, customer]));

export function mailAt(index: number, locale: Locale): Mail {
  const order = (locale === "de" ? german : english)[index]!;
  const shop = shops.get(order.customer);
  const lines = (list: RawAnswer["lines"]): AnswerLine[] =>
    (list ?? []).map(([sku, amount]) => ({ sku, amount, name: (sku && names.get(sku)?.[locale]) ?? "" }));
  const answers = Object.fromEntries(
    RUNS.map((run) => {
      const raw = (runs as unknown as Record<RunId, readonly (RawAnswer | null)[]>)[run][index];
      return [run, { grade: week.grades[run][index] as Grade, lines: lines(raw?.lines), reason: raw?.reason }];
    }),
  ) as unknown as Record<RunId, MailAnswer>;
  return {
    id: order.id,
    index,
    kind: order.kind,
    subject: order.subject,
    body: order.body,
    from: shop ? `${shop.person}, ${shop.shop}` : "",
    action: order.expect.action,
    expected: lines((order.expect as { lines?: RawAnswer["lines"] }).lines),
    answers,
  };
}

export const mailById = (id: string, locale: Locale) => mailAt(week.ids.indexOf(id), locale);
