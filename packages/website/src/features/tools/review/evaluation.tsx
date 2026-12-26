"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H2,
  SITE_H3,
  SITE_LEAD,
  SITE_LINK,
  SITE_PAPER,
} from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { SITE_ORIGIN } from "@/lib/seo/entity";
import { FIELDS } from "./cases";
import { REVIEW_COPY, formatTime } from "./review-copy";
import { missedFields, percentNoticed, scoreOf, type Answer, type Decision } from "./session";
import "@/components/site/bands.css";
import "./review.css";

const TEST_PATH = "/werkzeuge/fehler-finden";
const STUDY = "https://pmc.ncbi.nlm.nih.gov/articles/PMC12022076";
const SEARCH_TESTS = "https://pmc.ncbi.nlm.nih.gov/articles/PMC2701252";

/** One draft as a small sheet; a wrong one is filled and crossed out. */
function SmallSheet({ flawed }: { readonly flawed: boolean }) {
  return (
    <svg viewBox="0 0 30 40" className="w-6 sm:w-11" aria-hidden>
      <path
        d="M1 1h28v38H1z"
        fill={flawed ? "#b73a15" : "#ffffff"}
        stroke={flawed ? "#b73a15" : "#121212"}
        strokeWidth="1.5"
      />
      {flawed ? (
        <path d="m9 14 12 12m0-12L9 26" stroke="#ffffff" strokeWidth="2.5" />
      ) : (
        <path d="M6 9h11M6 15h18M6 20h18M6 25h18M16 32h8" stroke="#121212" strokeWidth="1.5" />
      )}
    </svg>
  );
}

function Pile({
  answers,
  decision,
  locale,
}: {
  readonly answers: readonly Answer[];
  readonly decision: Decision;
  readonly locale: Locale;
}) {
  const copy = REVIEW_COPY[locale].compare;
  const pile = answers
    .filter((answer) => answer.decision === decision)
    .sort((a, b) => Number(b.flawed) - Number(a.flawed));
  return (
    <div className="flex flex-col justify-end" style={{ flexGrow: pile.length, flexBasis: 0 }}>
      <div className="flex w-0 min-w-full flex-wrap gap-1 border-b border-foreground pb-2 sm:gap-1.5">
        {pile.map((answer) => (
          <SmallSheet key={answer.id} flawed={answer.flawed} />
        ))}
      </div>
      <p className="mt-2 whitespace-nowrap text-[1.0625rem]">
        {decision === "approve" ? copy.approved : copy.returned}: {pile.length}
      </p>
    </div>
  );
}

/** Both rounds as piles of small sheets and as numbers. */
export function Comparison({ rounds, locale }: { readonly rounds: readonly [readonly Answer[], readonly Answer[]]; readonly locale: Locale }) {
  const copy = REVIEW_COPY[locale].compare;
  const scores = rounds.map(scoreOf);
  return (
    <section className={`${SITE_CONTAINER} pt-14 lg:pt-20`}>
      <h2 className={SITE_H2}>{copy.title}</h2>
      <p className={`${SITE_LEAD} mt-5 max-w-[58ch]`}>{copy.verdict(scores[0], scores[1])}</p>
      <p className="mt-4 flex flex-wrap gap-x-7 gap-y-1 text-[1.0625rem]" aria-hidden>
        <span className="inline-flex items-center gap-2">
          <svg viewBox="0 0 30 40" className="h-6 w-[1.125rem]">
            <path d="M1 1h28v38H1z" fill="#b73a15" />
            <path d="m9 14 12 12m0-12L9 26" stroke="#ffffff" strokeWidth="3" />
          </svg>
          {copy.withError}
        </span>
        <span className="inline-flex items-center gap-2">
          <svg viewBox="0 0 30 40" className="h-6 w-[1.125rem]">
            <path d="M1.5 1.5h27v37h-27z" fill="#ffffff" stroke="#121212" strokeWidth="3" />
          </svg>
          {copy.withoutError}
        </span>
      </p>
      <div className="mt-8 grid gap-x-16 gap-y-12 lg:grid-cols-2">
        {rounds.map((answers, i) => (
          <div key={copy.rounds[i]} className="min-w-0">
            <h3 className={SITE_H3}>{copy.rounds[i]}</h3>
            <div className="mt-5 flex gap-x-4 sm:gap-x-6">
              <Pile answers={answers} decision="return" locale={locale} />
              <Pile answers={answers} decision="approve" locale={locale} />
            </div>
            <dl className="mt-5">
              {[
                [copy.rows.noticed, copy.of(scores[i].noticed, scores[i].errors)],
                [copy.rows.falseAlarms, String(scores[i].falseAlarms)],
                [copy.rows.time, formatTime(scores[i].msPerCase, locale)],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-x-6 border-t border-hairline py-2.5 text-lg last:border-b">
                  <dt>{label}</dt>
                  <dd className="font-bold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <p className="mt-8 max-w-[62ch] text-[1.0625rem] leading-relaxed">{copy.caution}</p>
    </section>
  );
}

function CopyButton({ text, label, locale }: { readonly text: string; readonly label: string; readonly locale: Locale }) {
  const copy = REVIEW_COPY[locale].use;
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      className={SITE_BUTTON_QUIET}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState("done");
        } catch {
          setState("failed");
        }
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setState("idle"), 2500);
      }}
    >
      <span aria-live="polite">{state === "done" ? copy.copied : state === "failed" ? copy.copyFailed : label}</span>
    </button>
  );
}

function printChecklist() {
  const root = document.documentElement;
  root.dataset.print = "review-checklist";
  window.addEventListener("afterprint", () => delete root.dataset.print, { once: true });
  window.print();
}

function ChecklistSheet({ locale }: { readonly locale: Locale }) {
  const copy = REVIEW_COPY[locale].checklist;
  return (
    <div data-print-sheet className={cx(SITE_PAPER, "max-w-[34rem] p-6 sm:p-9")}>
      <p className={SITE_H3}>{copy.sheetTitle}</p>
      <p className="mt-1 text-[1.0625rem] leading-relaxed">{copy.sheetNote}</p>
      <ol className="mt-5 border-b border-foreground">
        {FIELDS.map((field, i) => (
          <li key={field} className="flex gap-4 border-t border-foreground py-3">
            <span aria-hidden className="mt-0.5 size-6 shrink-0 border-[1.5px] border-foreground bg-white" />
            <span className="text-[1.0625rem] leading-snug">
              <span className="block font-bold">
                {i + 1} {copy.fields[field].name}
              </span>
              {copy.fields[field].hint}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-[0.9375rem]">loehrning.ai{localizeHref(TEST_PATH, locale)}</p>
    </div>
  );
}

function checklistText(locale: Locale): string {
  const copy = REVIEW_COPY[locale].checklist;
  return [
    copy.sheetTitle,
    copy.sheetNote,
    "",
    ...FIELDS.map((field, i) => `${i + 1}. ${copy.fields[field].name}: ${copy.fields[field].hint}`),
  ].join("\n");
}

/** What the result is good for: the week at work, the simulator, the team, the checklist. */
export function Evaluation({
  rounds,
  locale,
  onAgain,
}: {
  readonly rounds: readonly (readonly Answer[])[];
  readonly locale: Locale;
  readonly onAgain: () => void;
}) {
  const { work, use, checklist } = REVIEW_COPY[locale];
  const answers = rounds.flat();
  const score = scoreOf(answers);
  const percent = percentNoticed(score);
  const missed = missedFields(answers, FIELDS);
  const simulator = localizeHref(`/werkzeuge/ablauf-simulator?ablauf=angebot&gefunden=${percent}`, locale);
  const url = `${SITE_ORIGIN}${localizeHref(TEST_PATH, locale)}`;

  return (
    <>
      <section data-band="blue" id="evaluation" tabIndex={-1} className="outline-none">
        <div className={`${SITE_CONTAINER} grid gap-x-16 gap-y-10 py-14 lg:grid-cols-2 lg:py-24`}>
          <div>
            <h2 className={SITE_H2}>{work.title}</h2>
            <p className="mt-5 max-w-[56ch] text-lg leading-relaxed">{work.text(score)}</p>
            <p className="mt-4 max-w-[56ch] text-lg leading-relaxed">{work.note(score.errors)}</p>
          </div>
          <div className="lg:pt-2">
            <h3 className={SITE_H3}>{use.simulatorTitle}</h3>
            <p className="mt-3 max-w-[52ch] text-lg leading-relaxed">{use.simulatorText(percent)}</p>
            <Link href={simulator} prefetch={false} className={`${SITE_BUTTON} mt-6`}>
              {use.simulator}
            </Link>
            <h3 className={`${SITE_H3} mt-12`}>{use.copyTitle}</h3>
            <p className="mb-6 mt-3 max-w-[52ch] text-lg leading-relaxed">{use.copyText}</p>
            <CopyButton text={use.message(score, url)} label={use.copy} locale={locale} />
          </div>
        </div>
      </section>

      <section className={`${SITE_CONTAINER} py-16 lg:py-24`}>
        <h2 className={SITE_H2}>{work.studyTitle}</h2>
        <div className="mt-6 grid gap-x-16 gap-y-8 text-lg leading-relaxed lg:grid-cols-2">
          {[
            [work.study, work.studyLink, STUDY],
            [work.rare, work.rareLink, SEARCH_TESTS],
          ].map(([text, label, href]) => (
            <div key={href}>
              <p className="max-w-[58ch]">{text}</p>
              <a href={href} target="_blank" rel="noopener noreferrer" className={`${SITE_LINK} mt-2`}>
                {label}
              </a>
            </div>
          ))}
        </div>
      </section>

      <section className={`${SITE_CONTAINER} pb-16 lg:pb-24`}>
        <h2 className={SITE_H2}>{use.adviceTitle}</h2>
        {missed.length > 0 ? (
          <p className={`${SITE_LEAD} mt-5 max-w-[58ch]`}>
            {use.adviceMissed(missed.map((field) => checklist.fields[field].name))}
          </p>
        ) : null}
        <dl className="mt-8">
          {use.advice.map((item) => (
            <div
              key={item.title}
              className="grid gap-x-16 gap-y-1 border-t border-foreground py-5 last:border-b lg:grid-cols-2"
            >
              <dt className={SITE_H3}>{item.title}</dt>
              <dd className="max-w-[60ch] text-lg leading-relaxed">{item.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={`${SITE_CONTAINER} grid items-start gap-x-16 gap-y-10 pb-16 lg:grid-cols-2 lg:pb-28`}>
        <div>
          <h2 className={SITE_H2}>{use.listTitle}</h2>
          <p className="mt-5 max-w-[52ch] text-lg leading-relaxed">{use.listText}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" className={SITE_BUTTON_QUIET} onClick={printChecklist}>
              {use.print}
            </button>
            <CopyButton text={checklistText(locale)} label={use.copyList} locale={locale} />
          </div>
          <p className="mt-14 max-w-[52ch] text-lg leading-relaxed">{use.againText}</p>
          <button type="button" className={`${SITE_BUTTON_QUIET} mt-5`} onClick={onAgain}>
            {use.again}
          </button>
        </div>
        <ChecklistSheet locale={locale} />
      </section>
    </>
  );
}
