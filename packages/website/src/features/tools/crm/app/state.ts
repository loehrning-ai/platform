/**
 * What the visitor does in the app: answers about duplicates, moved offers,
 * approved mails. It lives in memory only. The rows themselves never change;
 * every page works on a copy with these decisions applied.
 */
import type { Locale } from "@/lib/i18n/locale";
import { DUPLICATES, SHEET_CUSTOMERS, SHEET_ROWS } from "../data/sheet";
import { TODAY, type CrmData, type Offer, type OfferStage, type SheetRow } from "../data/types";

export const STAGES: readonly OfferStage[] = ["draft", "sent", "followed", "won", "lost"];

export type Answer = "merged" | "apart";
/** By position in DUPLICATES; a question without an answer is missing. */
export type Answers = Readonly<Partial<Record<number, Answer>>>;
/** An offer the visitor has laid somewhere: which column, and how many cards lie above it. */
export interface Move {
  readonly id: string;
  readonly stage: OfferStage;
  readonly index: number;
}
/** One move per offer, the latest last. */
export type Moves = readonly Move[];

export function withMove(moves: Moves, move: Move): Moves {
  return [...moves.filter(({ id }) => id !== move.id), move];
}

/** An entry of the list. A second row of the same customer has no orders of its own. */
export interface Double {
  readonly id: string;
  readonly row: SheetRow;
}

const doubleId = (customerId: string) => `${customerId}-2`;

/** The entry behind a row of the old list: a customer, or the second row of one. */
export function entryOfRow(index: number): string {
  const second = DUPLICATES.some((pair) => pair.same && pair.rows[1] === index);
  const customerId = SHEET_CUSTOMERS[index] ?? "";
  return second ? doubleId(customerId) : customerId;
}

/** Second rows that nobody has merged yet. */
export function openDoubles(answers: Answers, locale: Locale): readonly Double[] {
  return DUPLICATES.flatMap((pair, i): Double[] => {
    const row = SHEET_ROWS[locale][pair.rows[1]];
    return pair.same && answers[i] !== "merged" && row ? [{ id: doubleId(pair.customerId), row }] : [];
  });
}

export function nextQuestion(answers: Answers): number | null {
  const next = DUPLICATES.findIndex((_, i) => !answers[i]);
  return next < 0 ? null : next;
}

/** Two different customers in one entry: the merges that should not have happened. */
export function wrongMerges(answers: Answers): readonly { readonly kept: string; readonly lost: string; readonly question: number }[] {
  return DUPLICATES.flatMap((pair, question) =>
    !pair.same && answers[question] === "merged"
      ? [{ kept: pair.customerId, lost: entryOfRow(pair.rows[1]), question }]
      : [],
  );
}

/** The data as the app sees it after merging and moving. */
export function withDecisions(data: CrmData, answers: Answers, moves: Moves): CrmData {
  const into = new Map(wrongMerges(answers).map(({ kept, lost }) => [lost, kept]));
  const owner = (customerId: string) => into.get(customerId) ?? customerId;
  const stages = new Map(moves.map(({ id, stage }) => [id, stage]));
  const offers = data.offers.map((offer): Offer => {
    const stage = stages.get(offer.id) ?? offer.stage;
    // Whoever moves an offer has just dealt with it.
    const touched = stage === offer.stage ? offer.touched : TODAY;
    return { ...offer, customerId: owner(offer.customerId), stage, touched };
  });
  if (into.size === 0) return { ...data, offers };
  return {
    ...data,
    customers: data.customers.filter((customer) => !into.has(customer.id)),
    orders: data.orders.map((order) => ({ ...order, customerId: owner(order.customerId) })),
    offers,
  };
}

export interface Column<Row> {
  readonly stage: OfferStage;
  readonly rows: readonly Row[];
  readonly net: number;
}

/**
 * The columns of the board. The rows keep their order, longest without contact
 * first, except where the visitor has laid a card somewhere else.
 */
export function columns<Row extends { readonly id: string; readonly stage: OfferStage; readonly net: number }>(
  rows: readonly Row[],
  moves: Moves = [],
): readonly Column<Row>[] {
  const moved = new Set(moves.map(({ id }) => id));
  return STAGES.map((stage) => {
    const own = rows.filter((row) => row.stage === stage && !moved.has(row.id));
    for (const move of moves) {
      const row = move.stage === stage ? rows.find(({ id }) => id === move.id) : undefined;
      if (row) own.splice(Math.min(move.index, own.length), 0, row);
    }
    return { stage, rows: own, net: own.reduce((total, row) => total + row.net, 0) };
  });
}
