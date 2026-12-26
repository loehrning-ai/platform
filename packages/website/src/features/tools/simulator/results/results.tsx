"use client";

import { useEffect, useMemo, useRef } from "react";
import { SITE_BUTTON_QUIET, SITE_CONTAINER, SITE_H2, SITE_H3, SITE_LEAD } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { HINT, TEXT_BUTTON } from "../editor/field-classes";
import type { Summary } from "../engine";
import { SIMULATOR_COPY } from "../simulator-copy";
import { stepToAskAbout, type AnswersByStep, type Change } from "../suggest";
import { decimal, pair, percent } from "./format";
import { changeText, countPair, effectSentences, nothingGained, tellStory } from "./sentences";
import { PHRASES, durationCell } from "./sentences-copy";
import type { Help, Outcome } from "./use-results";

export interface Applied {
  readonly text: string;
  readonly undone: boolean;
}

/** What came out, in sentences first, then in a small table. */
export function Results({ outcome, locale }: { readonly outcome: Outcome; readonly locale: Locale }) {
  const { workflow, comparison } = outcome;
  const story = useMemo(() => tellStory(workflow, comparison, locale), [workflow, comparison, locale]);

  return (
    <section aria-labelledby="result-title" className={cx(SITE_CONTAINER, "pt-14 lg:pt-20")}>
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]">
        <div>
          <h2 id="result-title" className={SITE_H2}>
            {story.headline}
          </h2>
          <p className={cx(SITE_LEAD, "mt-5 max-w-[56ch]")}>{story.sentences.join(" ")}</p>
        </div>
        <ResultTable outcome={outcome} locale={locale} />
      </div>
    </section>
  );
}

function ResultTable({ outcome, locale }: { readonly outcome: Outcome; readonly locale: Locale }) {
  const { today, planned } = outcome.comparison;
  const copy = SIMULATOR_COPY[locale].result;
  const number = (value: number) => decimal(value, locale);
  const [hoursPlanned, hoursToday] = pair(planned.hoursPerWeek, today.hoursPerWeek, locale);
  const [wrongPlanned, wrongToday] = countPair(planned.wrongPerWeek, today.wrongPerWeek, locale);
  const time = (summary: Summary, minutes: number) =>
    (summary.tightest?.load ?? 0) > 1 ? copy.noDuration : durationCell(minutes, locale, number);
  const busiest = ({ tightest }: Summary) =>
    tightest ? copy.load(tightest.name, percent(tightest.load, locale)) : copy.nobody;
  const rows = [
    [copy.rows.hours, copy.hours(hoursToday), copy.hours(hoursPlanned)],
    [copy.rows.median, time(today, today.medianMinutes), time(planned, planned.medianMinutes)],
    [copy.rows.slow, time(today, today.slowMinutes), time(planned, planned.slowMinutes)],
    [copy.rows.wrong, wrongToday, wrongPlanned],
    [copy.rows.load, busiest(today), busiest(planned)],
  ] as const;

  return (
    <div>
      <table className="w-full table-fixed border-b border-foreground text-left">
        <caption className="sr-only">{copy.tableCaption}</caption>
        <thead>
          <tr>
            <td className="w-[34%]" />
            <th scope="col" className="bg-[#cfecfe] px-2.5 py-2.5 sm:px-3 font-bold">
              {copy.today}
            </th>
            <th scope="col" className="bg-[#ffd3ba] px-2.5 py-2.5 sm:px-3 font-bold">
              {copy.planned}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, now, then]) => (
            <tr key={label} className="border-t border-foreground align-top">
              <th scope="row" className="py-3 pr-3 text-[0.9375rem] font-normal leading-snug hyphens-auto ">
                {label}
              </th>
              <td className="px-2.5 py-3 leading-snug [overflow-wrap:anywhere] sm:px-3">{now}</td>
              <td className="px-2.5 py-3 font-bold leading-snug [overflow-wrap:anywhere] sm:px-3">{then}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={cx(HINT, "mt-3")}>{copy.note}</p>
    </div>
  );
}

/** One to three changes with their computed effect, and the step worth a few questions. */
export function WhatHelps({
  outcome,
  help,
  answers,
  applied,
  locale,
  onApply,
  onUndo,
  onAsk,
}: {
  readonly outcome: Outcome;
  readonly help: Help;
  readonly answers: AnswersByStep;
  readonly applied: Applied | null;
  readonly locale: Locale;
  readonly onApply: (change: Change, text: string) => void;
  readonly onUndo: () => void;
  readonly onAsk: (step: string) => void;
}) {
  const copy = SIMULATOR_COPY[locale].help;
  const { workflow, comparison } = outcome;
  const nothing = nothingGained(workflow, comparison, locale);
  const little = PHRASES[locale].effect.little;
  const shown = help.suggestions
    .map((one) => ({
      ...one,
      text: changeText(help.workflow, one.change, locale),
      effect: effectSentences(help.workflow, one, locale),
    }))
    .filter((one) => one.advised || one.effect[0] !== little);
  const asked = stepToAskAbout(workflow, answers);
  const step = workflow.steps.find((one) => one.id === asked);

  // The pressed button is gone once the list is computed anew, so the message takes the focus.
  const said = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (applied) said.current?.focus({ preventScroll: true });
  }, [applied]);

  return (
    <section aria-labelledby="help-title" className={cx(SITE_CONTAINER, "pt-14 lg:pt-20")}>
      <div className="grid gap-x-16 gap-y-2 lg:grid-cols-2">
        <h2 id="help-title" className={SITE_H2}>
          {copy.title}
        </h2>
        <p className={cx(SITE_LEAD, "max-w-[46ch] text-muted-foreground")}>{copy.lead}</p>
      </div>
      <div ref={said} tabIndex={-1} aria-live="polite" className="outline-none">
        {applied ? (
          <p className="mt-6 flex flex-wrap items-center gap-x-5 bg-[#d9ecf6] px-4 py-2 leading-snug">
            <span>{applied.undone ? copy.undone : copy.applied(applied.text)}</span>
            {applied.undone ? null : (
              <button type="button" className={TEXT_BUTTON} onClick={onUndo}>
                {copy.undo}
              </button>
            )}
          </p>
        ) : null}
      </div>
      {nothing ? <p className="mt-6 max-w-[56ch] text-lg font-bold leading-relaxed sm:text-xl">{nothing}</p> : null}
      {shown.length === 0 && !nothing ? <p className="mt-6 text-lg">{copy.none}</p> : null}
      <ol className="mt-7 border-b border-foreground">
        {shown.map((one) => (
          <li
            key={JSON.stringify(one.change)}
            className="grid gap-x-16 gap-y-3 border-t border-foreground py-5 lg:grid-cols-2 lg:py-6"
          >
            <div>
              <h3 className={cx(SITE_H3, "max-w-[30ch] text-balance [overflow-wrap:anywhere]")}>{one.text.title}</h3>
              {one.text.note || one.advised ? (
                <p className="mt-1.5 max-w-[48ch] leading-relaxed text-muted-foreground">
                  {one.advised ? copy.advised : one.text.note}
                </p>
              ) : null}
            </div>
            <div className="flex flex-col items-start justify-between gap-x-8 gap-y-4 sm:flex-row">
              <p className="max-w-[40ch] text-lg leading-relaxed">{one.effect.join(" ")}</p>
              <button
                type="button"
                className={cx(SITE_BUTTON_QUIET, "shrink-0")}
                onClick={() => onApply(one.change, one.text.title)}
              >
                {copy.apply}
                <span className="sr-only">: {one.text.title}</span>
              </button>
            </div>
          </li>
        ))}
        {step ? (
          <li className="grid items-start gap-x-16 gap-y-3 border-t border-foreground py-5 lg:grid-cols-2 lg:py-6">
            <p className="max-w-[48ch] leading-relaxed [overflow-wrap:anywhere]">{copy.ask(step.name)}</p>
            <button type="button" className={cx(TEXT_BUTTON, "-my-2 justify-self-start")} onClick={() => onAsk(step.id)}>
              {copy.askAction}
            </button>
          </li>
        ) : null}
      </ol>
    </section>
  );
}
