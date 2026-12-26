"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { SITE_CONTAINER, SITE_H2, SITE_H3, SITE_LEAD, SITE_LINK } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { caseById, type ReviewCase } from "./cases";
import { say, viewDoc, type Words } from "./documents";
import { REVIEW_COPY, formatTime } from "./review-copy";
import { scoreOf, type Answer } from "./session";
import { Sheet, type Marks } from "./sheet";
import "@/components/site/bands.css";

/** A sentence of a flaw, with its amounts and dates written out. */
function sentence(words: Words, locale: Locale): string {
  const view = viewDoc({ kind: "note", title: words, text: [] }, locale);
  return view.kind === "note" ? view.title.map((span) => span.text).join("") : "";
}

/** How long a returning draft travels, and the pause between two of them. */
const BACK_MS = 450;
const NEXT_MS = 140;

/** Original and draft side by side. With `flawed` the pen marks the place on both. */
function Pair({
  entry,
  flawed,
  locale,
  returning = null,
}: {
  readonly entry: ReviewCase;
  readonly flawed: boolean;
  readonly locale: Locale;
  /** The place in the row of drafts that come back, or null for a still pair. */
  readonly returning?: number | null;
}) {
  const copy = REVIEW_COPY[locale].desk;
  const { flaw } = entry;
  const originalMarks: Marks | null = flawed ? Object.fromEntries(flaw.original.map((id) => [id, "proof"])) : null;
  const draftMarks: Marks | null = flawed
    ? { ...Object.fromEntries((flaw.draft ?? []).map((id) => [id, "proof"])), [flaw.at]: "error" }
    : null;
  const delay = (returning ?? 0) * NEXT_MS;
  const timing = {
    "--review-delay": `${delay}ms`,
    "--review-pen-delay": `${returning === null ? 0 : delay + BACK_MS - 60}ms`,
  } as CSSProperties;
  return (
    <div style={timing} className="grid items-start gap-x-8 gap-y-6 lg:grid-cols-2">
      <div className="min-w-0">
        <p className="pb-1.5 text-[1.0625rem] font-bold">{copy.original}</p>
        <div className="grid gap-3">
          {entry.originals.map((doc, i) => (
            <Sheet key={i} view={viewDoc(doc, locale)} locale={locale} marks={originalMarks} />
          ))}
        </div>
      </div>
      <div className={cx("min-w-0", returning !== null && "review-back")}>
        <p className="pb-1.5 text-[1.0625rem] font-bold">{copy.draft}</p>
        <Sheet view={viewDoc(entry.draft, locale, flawed ? flaw : null)} locale={locale} marks={draftMarks} />
      </div>
    </div>
  );
}

function Explanation({ entry, locale }: { readonly entry: ReviewCase; readonly locale: Locale }) {
  return (
    <>
      <p>{sentence(entry.flaw.what, locale)}</p>
      <p className="mt-1">{sentence(entry.flaw.effect, locale)}</p>
    </>
  );
}

function AnswerRow({ answer, locale }: { readonly answer: Answer; readonly locale: Locale }) {
  const copy = REVIEW_COPY[locale];
  const [open, setOpen] = useState(false);
  const entry = caseById(answer.id);
  const wrong = answer.flawed ? answer.decision === "approve" : answer.decision === "return";
  const title = say(entry.title, locale);
  return (
    <li className="border-t border-foreground last:border-b">
      <div className="grid items-center gap-x-8 py-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.3fr)_7rem_11rem]">
        <p className="text-lg font-bold leading-snug">{title}</p>
        <p className={cx("text-[1.0625rem] leading-snug", wrong && "font-bold text-[#b73a15]")}>
          {copy.result.verdict(answer.flawed, answer.decision, copy.checklist.fields[entry.flaw.field].name)}
        </p>
        <p className="text-[1.0625rem] tabular-nums lg:text-right">{formatTime(answer.ms, locale)}</p>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={cx(SITE_LINK, "cursor-pointer text-[1.0625rem] max-lg:justify-self-start lg:justify-self-end")}
        >
          {open ? copy.result.close : copy.result.open}
          <span className="sr-only">: {title}</span>
        </button>
      </div>
      {open ? (
        <div className="pb-10 pt-2">
          <div className="max-w-[62ch] pb-6 text-[1.0625rem] leading-relaxed">
            {answer.flawed ? <Explanation entry={entry} locale={locale} /> : <p>{copy.result.nothingWrong}</p>}
          </div>
          <Pair entry={entry} flawed={answer.flawed} locale={locale} />
        </div>
      ) : null}
    </li>
  );
}

/** One round's result. The wrong drafts that went out come back, first thing on the page. */
export function RoundResult({
  answers,
  second,
  locale,
}: {
  readonly answers: readonly Answer[];
  readonly second: boolean;
  readonly locale: Locale;
}) {
  const copy = REVIEW_COPY[locale].result;
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current?.focus({ preventScroll: true });
  }, []);
  const score = scoreOf(answers);
  const missed = answers.filter((answer) => answer.flawed && answer.decision === "approve");

  return (
    <div data-band="apricot" className="overflow-x-clip">
      <div className={cx(SITE_CONTAINER, missed.length > 0 ? "pb-12 pt-8 lg:pb-16 lg:pt-10" : "py-12 lg:py-20")}>
        <h1 ref={heading} tabIndex={-1} className={`${SITE_H2} max-w-[42ch] outline-none`}>
          {copy.headline(score, second)}
        </h1>
        {missed.length === 0 ? (
          <p className={`${SITE_LEAD} mt-5 max-w-[56ch]`}>
            {copy.noneMissed} {copy.falseAlarms(score)}
          </p>
        ) : null}
        {missed.map((answer, i) => {
          const entry = caseById(answer.id);
          return (
            <article
              key={answer.id}
              className={cx("border-t border-[var(--day-ink)] pt-5", i === 0 ? "mt-6 lg:mt-7" : "mt-12 lg:mt-16")}
            >
              <div className="grid gap-x-8 gap-y-3 pb-5 lg:grid-cols-2">
                <div>
                  {i === 0 ? <h2 className={`${SITE_H3} mb-1.5`}>{copy.missedTitle(missed.length)}</h2> : null}
                  <h3 className="font-sans text-lg font-bold leading-snug tracking-normal">{say(entry.title, locale)}</h3>
                  <p className="text-[1.0625rem]">{copy.approvedAfter(formatTime(answer.ms, locale))}</p>
                </div>
                <div className="max-w-[58ch] text-[1.0625rem] leading-relaxed">
                  <Explanation entry={entry} locale={locale} />
                </div>
              </div>
              <Pair entry={entry} flawed locale={locale} returning={i} />
            </article>
          );
        })}
      </div>
    </div>
  );
}

/** All eight drafts of a round, each with its sheets to open. */
export function AnswerList({ answers, locale }: { readonly answers: readonly Answer[]; readonly locale: Locale }) {
  const copy = REVIEW_COPY[locale].result;
  const score = scoreOf(answers);
  return (
    <section className={`${SITE_CONTAINER} py-12 lg:py-20`}>
      <h2 className={SITE_H2}>{copy.listTitle}</h2>
      <p className="mt-4 max-w-[62ch] text-lg leading-relaxed">
        {score.missed > 0 ? `${copy.falseAlarms(score)} ` : ""}
        {copy.rule}
      </p>
      <ol className="mt-6 lg:mt-8">
        {answers.map((answer) => (
          <AnswerRow key={answer.id} answer={answer} locale={locale} />
        ))}
      </ol>
    </section>
  );
}
