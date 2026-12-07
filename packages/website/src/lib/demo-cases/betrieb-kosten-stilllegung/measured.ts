/**
 * What the recorded takes of W09 say about themselves: how many were accepted, how many were set aside, and in how many the
 * answer matched the line of the answer key the room checks, per edition and per step. Pure and import-free (Node runs it
 * under type stripping: record-runs.mjs writes the generated block below with `--write-index`, verify-recordings.mjs holds
 * it to the takes, the deck reads it for its counts). Nothing here is typed by hand: every count comes from claude-runs/.
 * The plan is three takes per step and edition: five steps, two editions, thirty takes.
 */

export type RecordingId = "step1" | "step2" | "step3" | "step4" | "step5";
export type LocaleId = "de" | "en";

export const RECORDING_IDS: readonly RecordingId[] = ["step1", "step2", "step3", "step4", "step5"];
const LOCALES: readonly LocaleId[] = ["de", "en"];

export interface MeasuredTake {
  readonly id: string;
  readonly locale: LocaleId;
  readonly recording: RecordingId;
  /** True when no number or verdict of the take differs from answers/expected.json (grade-recordings.mjs: no mismatch). */
  readonly matched: boolean;
}

export interface Count {
  readonly accepted: number;
  readonly matched: number;
  readonly rejected: number;
}

export interface Measure {
  readonly accepted: number;
  readonly rejected: number;
  readonly matched: number;
  readonly byLocale: Readonly<Record<LocaleId, Count>>;
  readonly byStep: Readonly<Record<RecordingId, Count>>;
}

/** Counts the takes; `rejected` is the count of set-aside takes per "<locale>-<recording>". */
export function measure(takes: readonly MeasuredTake[], rejected: Readonly<Record<string, number>>): Measure {
  const rejectedWhere = (match: (key: string) => boolean): number => Object.entries(rejected).filter(([key]) => match(key)).reduce((sum, [, count]) => sum + count, 0);
  const count = (pick: (take: MeasuredTake) => boolean, match: (key: string) => boolean): Count => ({
    accepted: takes.filter(pick).length,
    matched: takes.filter((take) => pick(take) && take.matched).length,
    rejected: rejectedWhere(match),
  });
  return {
    accepted: takes.length,
    rejected: rejectedWhere(() => true),
    matched: takes.filter((take) => take.matched).length,
    byLocale: Object.fromEntries(LOCALES.map((locale) => [locale, count((take) => take.locale === locale, (key) => key.startsWith(`${locale}-`))])) as Measure["byLocale"],
    byStep: Object.fromEntries(RECORDING_IDS.map((step) => [step, count((take) => take.recording === step, (key) => key.endsWith(`-${step}`))])) as Measure["byStep"],
  };
}

// BEGIN GENERATED (record-runs.mjs --write-index)
export const TAKES: readonly MeasuredTake[] = [];
export const REJECTED: Readonly<Record<string, number>> = {};
// END GENERATED
