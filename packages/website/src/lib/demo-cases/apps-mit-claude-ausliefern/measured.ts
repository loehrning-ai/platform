/**
 * What the recorded takes of W08 say about themselves: how many were accepted, how many were set aside, and in how many the
 * answer of every step matched the line of the answer key the room checks. Pure and import-free (Node runs it under type
 * stripping: record-runs.mjs writes the generated block below with `--write-index`, verify-recordings.mjs holds it to the
 * takes, the deck reads it for its counts). Nothing here is typed by hand: every count comes from claude-runs/.
 */

export type RecordingId = "chain";
export type LocaleId = "de" | "en";

export interface MeasuredTake {
  readonly id: string;
  readonly locale: LocaleId;
  readonly recording: RecordingId;
  /** True when no number or verdict of the take differs from answers/expected.json (grade-recordings.mjs: no mismatch). */
  readonly matched: boolean;
}

export interface Measure {
  readonly accepted: number;
  readonly rejected: number;
  readonly matched: number;
  readonly byLocale: Readonly<Record<LocaleId, { readonly accepted: number; readonly matched: number }>>;
}

const LOCALES: readonly LocaleId[] = ["de", "en"];

/** Counts the takes; `rejected` is the count of set-aside takes per "<locale>-<recording>". */
export function measure(takes: readonly MeasuredTake[], rejected: Readonly<Record<string, number>>): Measure {
  const byLocale = Object.fromEntries(
    LOCALES.map((locale) => [locale, { accepted: takes.filter((take) => take.locale === locale).length, matched: takes.filter((take) => take.locale === locale && take.matched).length }]),
  ) as Measure["byLocale"];
  return {
    accepted: takes.length,
    rejected: Object.values(rejected).reduce((sum, count) => sum + count, 0),
    matched: takes.filter((take) => take.matched).length,
    byLocale,
  };
}

// BEGIN GENERATED (record-runs.mjs --write-index)
export const TAKES: readonly MeasuredTake[] = [];
export const REJECTED: Readonly<Record<string, number>> = {};
// END GENERATED
