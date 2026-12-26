"use client";

import { useState } from "react";
import { DUPLICATES } from "../data/sheet";
import type { CrmData } from "../data/types";
import type { WishId } from "../model";
import { nextQuestion, withMove, type Answer, type Answers, type Move, type Moves } from "./state";

export type SortKey = "name" | "last" | "net";

export type Pane =
  | { readonly kind: "none" }
  | { readonly kind: "question" }
  /** Two different customers were merged; `all` when it happened with "accept all". */
  | { readonly kind: "wrong"; readonly question: number; readonly all: boolean }
  | { readonly kind: "answers" }
  | { readonly kind: "customer"; readonly id: string };

/**
 * What stands beside the calls: the Slack message, a customer's mail, or the
 * first mail when nobody has chosen one. "list" differs from "first" only on a
 * phone, where the mail would hide the list.
 */
export type CallPane = "slack" | "first" | "list" | { readonly customerId: string };

export interface MailEdit {
  readonly subject: string;
  readonly text: string;
}

interface Memory {
  readonly answers: Answers;
  readonly moves: Moves;
  readonly pane: Pane;
  /** The entry the list scrolls to after an answer. */
  readonly showEntry: string | null;
  readonly query: string;
  readonly sort: SortKey;
  readonly callPane: CallPane;
  readonly edits: Readonly<Record<string, MailEdit>>;
  /** Time of approval per customer. */
  readonly released: Readonly<Record<string, string>>;
  readonly releases: number;
}

const START: Memory = {
  answers: {},
  moves: [],
  pane: { kind: "none" },
  showEntry: null,
  query: "",
  sort: "net",
  callPane: "slack",
  edits: {},
  released: {},
  releases: 0,
};

/** The customer the page opens to show what the wish has added: large, and quiet for weeks. */
const EXAMPLE = "K-1004";

function afterQuestions(answers: Answers): Pane {
  return nextQuestion(answers) === null ? { kind: "none" } : { kind: "question" };
}

function wrongAmong(answers: Answers): number | null {
  const wrong = DUPLICATES.findIndex((pair, i) => !pair.same && answers[i] === "merged");
  return wrong < 0 ? null : wrong;
}

/** What a granted or withdrawn wish changes in the app. */
export function afterWishes(memory: Memory, before: ReadonlySet<WishId>, now: ReadonlySet<WishId>): Memory {
  const added = (id: WishId) => now.has(id) && !before.has(id);
  const removed = (id: WishId) => before.has(id) && !now.has(id);
  if (removed("list") || now.size === 0) return START;
  let next = memory;
  if (added("list")) next = { ...next, pane: afterQuestions(next.answers) };
  if (added("history")) {
    const hidden = wrongAmong(next.answers) !== null;
    next = { ...next, query: "", pane: { kind: "customer", id: hidden ? "K-1034" : EXAMPLE }, showEntry: hidden ? "K-1034" : EXAMPLE };
  }
  if (removed("history") && next.pane.kind === "customer") next = { ...next, pane: afterQuestions(next.answers) };
  if (removed("board")) next = { ...next, moves: [] };
  if (added("calls")) next = { ...next, callPane: "slack" };
  if (added("mail")) next = { ...next, callPane: "first" };
  if (removed("mail")) next = { ...next, callPane: "slack", edits: {}, released: {}, releases: 0 };
  return next;
}

export interface AppState extends Memory {
  /** The data before any decision, to show what a wrong merge would hide. */
  readonly original: CrmData;
  readonly answer: (question: number, answer: Answer) => void;
  readonly acceptAll: () => void;
  /** Takes a wrong merge apart and goes on. */
  readonly split: (question: number) => void;
  /** Changes an earlier answer without leaving the list of answers. */
  readonly change: (question: number, answer: Answer) => void;
  readonly setPane: (pane: Pane) => void;
  /** Leaves a message about answers and goes on with the open questions. */
  readonly goOn: () => void;
  /** Back to the list, where the customer stays in sight. */
  readonly closeCustomer: () => void;
  readonly openCustomer: (customerId: string) => void;
  readonly setQuery: (query: string) => void;
  readonly setSort: (sort: SortKey) => void;
  readonly moveOffer: (move: Move) => void;
  readonly setCallPane: (pane: CallPane) => void;
  readonly edit: (customerId: string, mail: MailEdit | null) => void;
  readonly release: (customerId: string) => void;
  readonly takeBack: (customerId: string) => void;
}

/** 8:12, 8:15 and so on: the example day starts with the message at 8:00. */
function clock(releases: number): string {
  const minutes = 12 + releases * 3;
  return `${8 + Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

export function useAppState(original: CrmData, wishes: ReadonlySet<WishId>): AppState {
  const [memory, setMemory] = useState(() => afterWishes(START, new Set(), wishes));
  const [seen, setSeen] = useState(wishes);
  let now = memory;
  if (seen !== wishes) {
    now = afterWishes(memory, seen, wishes);
    setSeen(wishes);
    setMemory(now);
  }
  const change = (update: (memory: Memory) => Partial<Memory>) => setMemory((old) => ({ ...old, ...update(old) }));

  return {
    ...now,
    original,
    answer: (question, answer) =>
      change((old) => {
        const answers = { ...old.answers, [question]: answer };
        const pair = DUPLICATES[question];
        const wrong = pair && !pair.same && answer === "merged";
        return {
          answers,
          query: "",
          pane: wrong ? { kind: "wrong", question, all: false } : afterQuestions(answers),
          showEntry: pair?.customerId ?? null,
        };
      }),
    acceptAll: () =>
      change((old) => {
        const answers: Answers = Object.fromEntries(DUPLICATES.map((_, i) => [i, old.answers[i] ?? "merged"]));
        const wrong = wrongAmong(answers);
        const kept = wrong === null ? null : (DUPLICATES[wrong]?.customerId ?? null);
        return {
          answers,
          query: "",
          pane: wrong === null ? { kind: "none" } : { kind: "wrong", question: wrong, all: true },
          showEntry: kept,
        };
      }),
    split: (question) =>
      change((old) => {
        const answers: Answers = { ...old.answers, [question]: "apart" };
        return { answers, pane: afterQuestions(answers), query: "", showEntry: DUPLICATES[question]?.customerId ?? null };
      }),
    change: (question, answer) =>
      change((old) => ({
        answers: { ...old.answers, [question]: answer },
        showEntry: DUPLICATES[question]?.customerId ?? null,
      })),
    setPane: (pane) => change(() => ({ pane, showEntry: pane.kind === "customer" ? pane.id : null })),
    goOn: () => change((old) => ({ pane: afterQuestions(old.answers) })),
    closeCustomer: () =>
      change((old) => ({
        pane: { kind: "none" },
        showEntry: old.pane.kind === "customer" ? old.pane.id : old.showEntry,
      })),
    openCustomer: (customerId) =>
      change((old) => {
        const id = wrongAmong(old.answers) !== null && customerId === EXAMPLE ? "K-1034" : customerId;
        return {
          query: "",
          showEntry: id,
          pane: wishes.has("history") ? { kind: "customer", id } : old.pane,
        };
      }),
    setQuery: (query) => change(() => ({ query })),
    setSort: (sort) => change(() => ({ sort, showEntry: null })),
    moveOffer: (move) => change((old) => ({ moves: withMove(old.moves, move) })),
    setCallPane: (callPane) => change(() => ({ callPane })),
    edit: (customerId, mail) =>
      change((old) => {
        const { [customerId]: _, ...others } = old.edits;
        return { edits: mail ? { ...others, [customerId]: mail } : others };
      }),
    release: (customerId) =>
      change((old) => ({
        released: { ...old.released, [customerId]: clock(old.releases) },
        releases: old.releases + 1,
      })),
    takeBack: (customerId) =>
      change((old) => {
        const { [customerId]: _, ...others } = old.released;
        return { released: others };
      }),
  };
}
