/**
 * What the recorded takes of W07 say about themselves: which cause each take named as the root cause and how
 * many takes were set aside. Pure and import-free (Node runs it under type stripping: record-runs.mjs writes the
 * generated block below with `--write-index`, verify-recordings.mjs holds it to the takes). Nothing here is typed
 * by hand except the classifier; every count comes from claude-runs/.
 */

export type CauseId = "delivery" | "deploy" | "meta" | "payment" | "goods_demand" | "none";
export type RecordingId = "chain" | "withheld" | "connector";
export type LocaleId = "de" | "en";

export interface MeasuredTake {
  readonly id: string;
  readonly locale: LocaleId;
  readonly recording: RecordingId;
  readonly cause: CauseId;
}

const CAUSE_WORDS: readonly (readonly [CauseId, RegExp])[] = [
  ["delivery", /\b(courier|kurier\w*|delivery promise|lieferversprechen|parcel saver|courier_services|ticket t-0372|cs-03)\b/i],
  ["deploy", /\b(checkout deploy|deploy|checkout)\b/i],
  ["meta", /\b(meta|ad budget|werbebudget)\b/i],
  ["payment", /\b(payment outage|payment provider|zahlungsausfall|zahlung\w*)\b/i],
  ["goods_demand", /\b(season|saison|prices|preise|demand|nachfrage)\b/i],
];
const ROOT_SENTENCE = /(root cause|ursache|grundursache|cause is|liegt an|lies in|comes from)/i;
const HEDGE = /\b(not sure|cannot say|can't say|unclear|undecided|missing|not enough|nicht sicher|kann nicht|unklar|offen|fehlt|fehlen|nicht genug)\b/i;

/** Sentences of a text, split at ". ", "? ", "! " and line breaks. */
const sentences = (text: string): readonly string[] => text.split(/(?<=[.!?])\s+|\n+/).map((line) => line.trim()).filter((line) => line !== "");

/**
 * The cause a final answer names: the cause words of the last sentence that speaks of a root cause and is not hedged.
 * "none" when no sentence names one, or when the only ones are hedged (the withheld run must be able to say it does not know).
 */
export function classifyCause(finalText: string): CauseId {
  const named = sentences(finalText).filter((line) => ROOT_SENTENCE.test(line) && !HEDGE.test(line));
  for (const line of [...named].reverse()) {
    for (const [cause, pattern] of CAUSE_WORDS) if (pattern.test(line)) return cause;
  }
  return "none";
}

export interface Measure {
  readonly accepted: number;
  readonly rejected: number;
  readonly named: Readonly<Record<CauseId, number>>;
  readonly byRecording: Readonly<Record<RecordingId, { readonly accepted: number; readonly rejected: number }>>;
}

const RECORDINGS: readonly RecordingId[] = ["chain", "withheld", "connector"];

/** Counts the takes by recording and by the cause they named. `rejected` is the count per "<locale>-<recording>". */
export function measure(takes: readonly MeasuredTake[], rejected: Readonly<Record<string, number>>): Measure {
  const named: Record<CauseId, number> = { delivery: 0, deploy: 0, meta: 0, payment: 0, goods_demand: 0, none: 0 };
  for (const take of takes) named[take.cause] += 1;
  const byRecording = Object.fromEntries(
    RECORDINGS.map((recording) => [
      recording,
      {
        accepted: takes.filter((take) => take.recording === recording).length,
        rejected: Object.entries(rejected).filter(([key]) => key.endsWith(`-${recording}`)).reduce((sum, [, count]) => sum + count, 0),
      },
    ]),
  ) as Measure["byRecording"];
  return { accepted: takes.length, rejected: Object.values(rejected).reduce((sum, count) => sum + count, 0), named, byRecording };
}

// BEGIN GENERATED (record-runs.mjs --write-index)
export const TAKES: readonly MeasuredTake[] = [];
export const REJECTED: Readonly<Record<string, number>> = {};
// END GENERATED
