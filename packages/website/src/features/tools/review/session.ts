/**
 * One run of the test: which cases lie on the desk, which of them carry their
 * error, and what the decisions add up to. Pure functions; the caller passes
 * the source of chance.
 */
import { CASES, CASE_TYPES, DESKS, DESK_OF, caseById, type Field } from "./cases";

export const CASES_PER_ROUND = 8;
/** A round has three or four errors, drawn anew each time, so that nobody can count along. */
export const ERRORS_PER_ROUND = [3, 4] as const;

export type Decision = "approve" | "return";

export interface DealtCase {
  readonly id: string;
  readonly flawed: boolean;
}

export interface Answer extends DealtCase {
  readonly decision: Decision;
  readonly ms: number;
}

export type Round = readonly DealtCase[];

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/**
 * Two rounds of eight. Both get two cases of every type, so they are about
 * equally hard. Within a round the cases lie desk by desk, in a random order.
 */
export function dealRounds(random: () => number): readonly [Round, Round] {
  const halves: [string[], string[]] = [[], []];
  for (const type of CASE_TYPES) {
    const ids = shuffle(CASES.filter((entry) => entry.type === type).map((entry) => entry.id), random);
    const half = ids.length / 2;
    halves[0].push(...ids.slice(0, half));
    halves[1].push(...ids.slice(half));
  }
  const arrange = (ids: readonly string[]): Round => {
    const errors = ERRORS_PER_ROUND[Math.floor(random() * ERRORS_PER_ROUND.length)];
    const flawed = new Set(shuffle(ids, random).slice(0, errors));
    return shuffle(DESKS, random).flatMap((desk) =>
      shuffle(ids.filter((id) => DESK_OF[caseById(id).type] === desk), random).map((id) => ({
        id,
        flawed: flawed.has(id),
      })),
    );
  };
  return [arrange(halves[0]), arrange(halves[1])];
}

export interface Score {
  readonly errors: number;
  readonly noticed: number;
  readonly missed: number;
  /** Good drafts that were sent back. */
  readonly falseAlarms: number;
  readonly msPerCase: number;
}

export function scoreOf(answers: readonly Answer[]): Score {
  const flawed = answers.filter((answer) => answer.flawed);
  const noticed = flawed.filter((answer) => answer.decision === "return").length;
  return {
    errors: flawed.length,
    noticed,
    missed: flawed.length - noticed,
    falseAlarms: answers.filter((answer) => !answer.flawed && answer.decision === "return").length,
    msPerCase: answers.length === 0 ? 0 : answers.reduce((sum, answer) => sum + answer.ms, 0) / answers.length,
  };
}

export function shareNoticed(score: Pick<Score, "errors" | "noticed">): number {
  return score.errors === 0 ? 0 : score.noticed / score.errors;
}

/** The number the simulator takes over: whole percent. */
export function percentNoticed(score: Pick<Score, "errors" | "noticed">): number {
  return Math.round(shareNoticed(score) * 100);
}

/** The fields of the errors that got through, each once, in the order of the checklist. */
export function missedFields(answers: readonly Answer[], order: readonly Field[]): readonly Field[] {
  const missed = new Set(
    answers
      .filter((answer) => answer.flawed && answer.decision === "approve")
      .map((answer) => caseById(answer.id).flaw.field),
  );
  return order.filter((field) => missed.has(field));
}

/** The stated example: the offers of the invented firm and an assumed error rate of the AI. */
export const WEEK = { offers: 45, errorRate: 0.1 } as const;

export function wrongPerWeek(score: Pick<Score, "errors" | "noticed">): {
  readonly drafted: number;
  readonly leaving: number;
} {
  const drafted = WEEK.offers * WEEK.errorRate;
  return { drafted, leaving: drafted * (1 - shareNoticed(score)) };
}
