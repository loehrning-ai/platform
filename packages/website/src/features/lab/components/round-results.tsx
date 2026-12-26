import { germanDate } from "../lib/status";
import {
  resultsByApp,
  type LabAppResult,
  type LabRound,
} from "../lib/round-format";
import { SITE_H3 } from "@/components/site/classes";
import { RunMarks } from "./run-marks";

/** "1 von 1 richtig, 2 nicht möglich": a blocked run never goes unsaid. */
function score({ right, counted, blocked }: LabAppResult): string {
  if (counted === 0) return "Kein Versuch war möglich";
  const line = `${right} von ${counted} richtig`;
  return blocked === 0 ? line : `${line}, ${blocked} nicht möglich`;
}

/**
 * One round of one task: the finding, the marks per app and every answer word
 * for word. No percentages and no winner, because three runs carry neither.
 */
export function RoundResults({ round }: { readonly round: LabRound }) {
  const results = resultsByApp(round);
  const period =
    round.testedFrom === round.testedTo
      ? germanDate(round.testedTo)
      : `${germanDate(round.testedFrom)} bis ${germanDate(round.testedTo)}`;
  return (
    <section aria-label={`Runde vom ${period}`}>
      <p className="max-w-[60ch] text-lg leading-relaxed">{round.summary}</p>
      <p className="mt-2 text-muted-foreground">
        Getestet: {period}. Regeln: Version {round.rules}.
      </p>
      <ul className="mt-6 border-t border-foreground">
        {results.map((result) => (
          <li key={result.app} className="border-b border-hairline py-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <h3 className={`${SITE_H3} min-w-32`}>{result.app}</h3>
              <RunMarks verdicts={result.runs.map((run) => run.verdict)} />
              <p>{score(result)}</p>
            </div>
            {result.runs.map((run) => (
              <details key={run.run} className="mt-2">
                <summary className="flex min-h-11 cursor-pointer items-center gap-2 underline decoration-1 underline-offset-4">
                  Versuch {run.run}: {run.verdict}
                </summary>
                {run.reason ? <p className="mt-1">{run.reason}</p> : null}
                <blockquote className="mt-2 max-w-[70ch] whitespace-pre-wrap border-l-2 border-foreground pl-4">
                  {run.answer}
                </blockquote>
                <p className="mt-2 text-muted-foreground">
                  {germanDate(run.at)}, {run.at.slice(11, 16)} Uhr. Modell laut
                  App: {run.model}.
                </p>
              </details>
            ))}
          </li>
        ))}
      </ul>
      <p className="mt-4 max-w-[60ch]">
        Kein Anbieter der getesteten Apps hat für diese Runde bezahlt.
      </p>
    </section>
  );
}
