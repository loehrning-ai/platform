"use client";

import { useEffect, useState } from "react";
import { SITE_BUTTON, SITE_CONTAINER, SITE_H2, SITE_LINK } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import { Desk } from "./desk";
import { Comparison, Evaluation } from "./evaluation";
import { REVIEW_COPY } from "./review-copy";
import { AnswerList, RoundResult } from "./round-result";
import { dealRounds, type Answer, type Decision, type Round } from "./session";
import { StartScreen } from "./start";

interface Session {
  readonly rounds: readonly [Round, Round];
  /** The round on the desk or, once all its cases are decided, in the result. */
  readonly round: 0 | 1;
  readonly answers: readonly [readonly Answer[], readonly Answer[]];
  /** The visitor skipped round two. */
  readonly stopped: boolean;
}

const newSession = (): Session => ({
  rounds: dealRounds(Math.random),
  round: 0,
  answers: [[], []],
  stopped: false,
});

/** The whole test. Its state lives in this component and nowhere else. */
export function ReviewTest({ locale }: { readonly locale: Locale }) {
  const copy = REVIEW_COPY[locale].result;
  const [session, setSession] = useState<Session | null>(null);
  const stopped = session?.stopped ?? false;

  useEffect(() => {
    if (!stopped) return;
    const target = document.getElementById("evaluation");
    target?.scrollIntoView();
    target?.focus({ preventScroll: true });
  }, [stopped]);

  if (!session) return <StartScreen locale={locale} onStart={() => setSession(newSession())} />;

  const { round, rounds, answers } = session;
  const done = answers[round];
  const next = rounds[round][done.length];

  if (next) {
    const decide = (decision: Decision, ms: number) =>
      setSession((now) => {
        if (!now) return now;
        const added = [...now.answers[now.round], { ...next, decision, ms }];
        return { ...now, answers: now.round === 0 ? [added, now.answers[1]] : [now.answers[0], added] };
      });
    return (
      <Desk
        key={next.id}
        locale={locale}
        dealt={next}
        number={done.length + 1}
        count={rounds[round].length}
        checklist={round === 1}
        onDecide={decide}
      />
    );
  }

  const evaluate = round === 1 || stopped;
  return (
    <div>
      <RoundResult key={round} answers={done} second={round === 1} locale={locale} />
      {round === 1 ? <Comparison rounds={answers} locale={locale} /> : null}
      <AnswerList key={`list-${round}`} answers={done} locale={locale} />
      {evaluate ? (
        <Evaluation
          rounds={round === 1 ? answers : [answers[0]]}
          locale={locale}
          onAgain={() => setSession(newSession())}
        />
      ) : (
        <section data-band="sky">
          <div className={`${SITE_CONTAINER} grid gap-x-16 gap-y-6 py-14 lg:grid-cols-2 lg:py-24`}>
            <h2 className={SITE_H2}>{copy.nextTitle}</h2>
            <div>
              <p className="max-w-[56ch] text-lg leading-relaxed">{copy.nextText}</p>
              <button
                type="button"
                className={`${SITE_BUTTON} mt-7`}
                onClick={() => setSession({ ...session, round: 1 })}
              >
                {copy.nextButton}
              </button>
              <p className="mt-3">
                <button
                  type="button"
                  className={`${SITE_LINK} cursor-pointer text-[1.0625rem]`}
                  onClick={() => setSession({ ...session, stopped: true })}
                >
                  {copy.stop}
                </button>
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
