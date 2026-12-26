"use client";

import { SITE_BUTTON_QUIET, SITE_H3 } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import type { Step, StepMode } from "../model";
import { SIMULATOR_COPY } from "../simulator-copy";
import { QUESTIONS, advise, type Answers } from "../suggest";
import { HINT, TEXT_BUTTON } from "./field-classes";

/** A few yes or no questions about one step, one after the other, and what follows from them. */
export function ModeHelper({
  step,
  casesPerWeek,
  answers,
  locale,
  onAnswer,
  onApply,
}: {
  readonly step: Step;
  readonly casesPerWeek: number;
  readonly answers: Answers;
  readonly locale: Locale;
  readonly onAnswer: (answers: Answers) => void;
  readonly onApply: (mode: StepMode) => void;
}) {
  const copy = SIMULATOR_COPY[locale].advice;
  const modes = SIMULATOR_COPY[locale].modes;
  const next = advise(answers, step, casesPerWeek);
  const given = QUESTIONS.filter((question) => answers[question] !== undefined);

  return (
    <div>
      <h4 className={SITE_H3}>{copy.title}</h4>
      {given.length === 0 ? <p className="mt-1 max-w-[52ch]">{copy.lead}</p> : null}
      {given.length > 0 ? (
        <dl aria-label={copy.answered} className="mt-3 border-b border-foreground/25">
          {given.map((question) => (
            <div key={question} className="flex justify-between gap-6 border-t border-foreground/25 py-2">
              <dt className={HINT}>{copy.questions[question]}</dt>
              <dd className="shrink-0 font-bold">{answers[question] ? copy.yes : copy.no}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <div aria-live="polite" className="mt-4">
        {typeof next === "string" ? (
          <>
            <p className="max-w-[52ch] text-lg font-bold leading-snug">{copy.questions[next]}</p>
            <div className="mt-3 flex gap-3">
              {([true, false] as const).map((answer) => (
                <button
                  key={`${next}-${answer}`}
                  type="button"
                  className={`${SITE_BUTTON_QUIET} min-w-24 bg-white`}
                  onClick={() => onAnswer({ ...answers, [next]: answer })}
                >
                  {answer ? copy.yes : copy.no}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p className="text-lg font-bold leading-snug">{copy.result(modes[next.mode].name)}</p>
            <p className="mt-1.5 max-w-[56ch] leading-relaxed">{copy.reasons[next.reason]}</p>
            {next.mode === step.mode ? <p className="mt-2 font-bold">{copy.already}</p> : null}
          </>
        )}
      </div>
      {given.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
          {typeof next !== "string" && next.mode !== step.mode ? (
            <button type="button" className={`${SITE_BUTTON_QUIET} bg-white`} onClick={() => onApply(next.mode)}>
              {copy.apply}
            </button>
          ) : null}
          <button type="button" className={TEXT_BUTTON} onClick={() => onAnswer({})}>
            {copy.again}
          </button>
        </div>
      ) : null}
    </div>
  );
}
