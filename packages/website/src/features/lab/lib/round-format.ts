/** One round of one task: what each app answered, word for word. */

export type LabVerdict = "richtig" | "falsch" | "nicht möglich";

const VERDICTS: readonly LabVerdict[] = ["richtig", "falsch", "nicht möglich"];

export interface LabRun {
  readonly app: string;
  /** The model name the app showed, or "nicht angezeigt". */
  readonly model: string;
  readonly run: number;
  /** ISO date and time of the chat, for example 2027-01-12T18:40. */
  readonly at: string;
  readonly verdict: LabVerdict;
  /** One sentence. Required for everything that is not "richtig". */
  readonly reason: string;
  readonly answer: string;
}

export interface LabRound {
  readonly testedFrom: string;
  readonly testedTo: string;
  readonly rules: string;
  /** The finding in one or two sentences, weakness included. */
  readonly summary: string;
  readonly runs: readonly LabRun[];
}

export interface LabAppResult {
  readonly app: string;
  readonly runs: readonly LabRun[];
  readonly right: number;
  readonly counted: number;
  /** Runs the app did not accept at all. */
  readonly blocked: number;
}

function text(value: unknown, field: string, where: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`content/lab/${where}: "${field}" is missing`);
  }
  return value;
}

export function parseRound(value: unknown, where: string): LabRound {
  const round = value as Record<string, unknown>;
  if (!Array.isArray(round?.runs) || round.runs.length === 0) {
    throw new Error(`content/lab/${where}: "runs" is empty`);
  }
  return {
    testedFrom: text(round.testedFrom, "testedFrom", where),
    testedTo: text(round.testedTo, "testedTo", where),
    rules: text(round.rules, "rules", where),
    summary: text(round.summary, "summary", where),
    runs: round.runs.map((entry: Record<string, unknown>, index) => {
      const at = `${where}, run ${index + 1}`;
      const verdict = entry.verdict as LabVerdict;
      if (!VERDICTS.includes(verdict)) {
        throw new Error(
          `content/lab/${at}: "verdict" must be one of ${VERDICTS.join(", ")}`,
        );
      }
      if (!Number.isInteger(entry.run)) {
        throw new Error(`content/lab/${at}: "run" must be a whole number`);
      }
      return {
        app: text(entry.app, "app", at),
        model: text(entry.model, "model", at),
        run: entry.run as number,
        at: text(entry.at, "at", at),
        verdict,
        reason:
          verdict === "richtig"
            ? String(entry.reason ?? "")
            : text(entry.reason, "reason", at),
        answer: text(entry.answer, "answer", at),
      };
    }),
  };
}

/**
 * Groups the runs by app, in the order the file lists them. A run that could
 * not happen (upload refused, limit reached) is shown but not counted.
 */
export function resultsByApp(round: LabRound): readonly LabAppResult[] {
  const apps = [...new Set(round.runs.map((run) => run.app))];
  return apps.map((app) => {
    const runs = round.runs
      .filter((run) => run.app === app)
      .sort((a, b) => a.run - b.run);
    const counted = runs.filter((run) => run.verdict !== "nicht möglich");
    return {
      app,
      runs,
      right: counted.filter((run) => run.verdict === "richtig").length,
      counted: counted.length,
      blocked: runs.length - counted.length,
    };
  });
}
