"use client";

import { useRef, useState } from "react";
import { SITE_BUTTON, SITE_BUTTON_QUIET } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { DUPLICATES, SHEET_ROWS } from "../data/sheet";
import type { CrmData, SheetRow } from "../data/types";
import { QUERIES } from "../queries";
import { APP_COPY } from "./app-copy";
import { ago, every } from "./calls";
import { euro } from "./format";
import { MailAddress } from "./mail-address";
import { entryOfRow, type Answer } from "./state";
import { changeShape, customerShape, shape, textShape } from "./transition";
import type { AppState, Pane } from "./use-app-state";

const TITLE = "font-headline text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.01em] text-balance";
const LINK =
  "inline-flex min-h-11 cursor-pointer items-center text-left font-bold underline decoration-1 underline-offset-[5px] hover:decoration-[3px]";
const JOIN_MS = 230;

const sameText = (a: string, b: string) => {
  const clean = (text: string) => text.toLowerCase().replace(/[^a-z0-9äöüß@.]/g, "");
  return clean(a) === clean(b);
};

/** A row of the old list as a slip. What differs from the other one is bold. */
function Slip({
  row,
  other,
  index,
  locale,
}: {
  readonly row: SheetRow;
  readonly other: SheetRow;
  readonly index: number;
  readonly locale: Locale;
}) {
  const copy = APP_COPY[locale].question;
  const line = (field: "city" | "contact" | "email") =>
    cx("min-h-6 leading-6", sameText(row[field], other[field]) ? "text-[#5d5650]" : "font-bold");
  return (
    <div className="crm-slip min-w-0 border border-[#121212] bg-white px-4 pb-4 pt-3" {...shape(customerShape(entryOfRow(index)))}>
      <p className="text-[0.9375rem] text-[#5d5650]">{copy.row(index + 2)}</p>
      <p className="mt-1.5 font-headline text-xl font-semibold leading-[1.28] [overflow-wrap:anywhere]">{row.name}</p>
      <p className={cx("mt-2", line("city"))}>{row.city}</p>
      <p className={line("contact")}>{row.contact}</p>
      <p className={cx("[overflow-wrap:anywhere]", line("email"))}>
        {row.email ? <MailAddress address={row.email} /> : copy.noMail}
      </p>
      <p className={cx("mt-2 pt-2 leading-6", row.note && "border-t border-[var(--crm-hair)]")}>{row.note}</p>
    </div>
  );
}

export function QuestionPane({
  question,
  onAnswer,
  onAll,
  locale,
}: {
  readonly question: number;
  readonly onAnswer: (question: number, answer: Answer) => void;
  readonly onAll: () => void;
  readonly locale: Locale;
}) {
  const copy = APP_COPY[locale].question;
  const [joining, setJoining] = useState(false);
  const timer = useRef(0);
  const pair = DUPLICATES[question];
  const first = pair && SHEET_ROWS[locale][pair.rows[0]];
  const second = pair && SHEET_ROWS[locale][pair.rows[1]];
  if (!pair || !first || !second) return null;

  const merge = () => {
    if (joining) return;
    const finish = () => {
      changeShape(() => {
        setJoining(false);
        onAnswer(question, "merged");
      });
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    // First the two slips become one, then the one goes to its place in the list.
    setJoining(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(finish, JOIN_MS);
  };

  return (
    <section aria-labelledby="crm-question" className="bg-[var(--crm-acid)] px-5 pt-5 @min-[44rem]/win:px-8 @min-[44rem]/win:pt-7">
      <p className="tabular-nums">{copy.step(question + 1, DUPLICATES.length)}</p>
      <h3 id="crm-question" className={cx(TITLE, "mt-1")}>{copy.title}</h3>
      <p
        aria-live="polite"
        className="mt-3 min-h-[4.5rem] max-w-[38rem] leading-6 text-pretty"
        {...shape(textShape("question"))}
      >
        {pair.why[locale]} {copy.proposal}
      </p>
      <div
        className="crm-slips mt-4 grid max-w-[46rem] grid-cols-2 gap-[var(--slip-gap)] @max-[21rem]/win:grid-cols-1"
        data-joining={joining ? "" : undefined}
        {...shape(textShape("slips"))}
      >
        <Slip row={first} other={second} index={pair.rows[0]} locale={locale} />
        <Slip row={second} other={first} index={pair.rows[1]} locale={locale} />
      </div>
      <div className="crm-actions grid grid-cols-2 gap-3 pb-2 pt-5 @max-[21rem]/win:grid-cols-1 @min-[30rem]/win:flex">
        <button type="button" className={cx(SITE_BUTTON, "@max-[30rem]/win:px-2")} onClick={merge}>
          {copy.merge}
        </button>
        <button
          type="button"
          className={cx(SITE_BUTTON_QUIET, "@max-[30rem]/win:px-2")}
          onClick={() => changeShape(() => onAnswer(question, "apart"))}
        >
          {copy.apart}
        </button>
      </div>
      <button type="button" className={cx(LINK, "mb-4")} onClick={() => changeShape(onAll)}>
        {copy.all}
      </button>
    </section>
  );
}

/** What is lost when two different customers become one, computed from the untouched data. */
export function wrongFacts(original: CrmData, question: number, locale: Locale): readonly string[] {
  const copy = APP_COPY[locale].wrong;
  const pair = DUPLICATES[question];
  const rows = QUERIES.customers.run(original);
  const kept = rows.find(({ id }) => id === pair?.customerId);
  const lost = rows.find(({ id }) => pair && id === entryOfRow(pair.rows[1]));
  if (!kept || !lost) return [];
  const facts: string[] = [];
  if (lost.days_since !== null && lost.usual_gap !== null && kept.days_since !== null) {
    facts.push(
      `${copy.quiet(lost.name, lost.days_since, every(lost.usual_gap, locale))} ${copy.hidden(kept.name, ago(kept.days_since, locale))}`,
    );
  }
  const offer = original.offers.find(({ customerId, stage }) => customerId === lost.id && stage !== "won" && stage !== "lost");
  if (offer) facts.push(copy.offer(lost.name, euro(offer.net, locale), kept.name));
  return facts;
}

export function WrongPane({
  pane,
  original,
  state,
  locale,
}: {
  readonly pane: Extract<Pane, { kind: "wrong" }>;
  readonly original: CrmData;
  readonly state: AppState;
  readonly locale: Locale;
}) {
  const copy = APP_COPY[locale].wrong;
  return (
    <section aria-labelledby="crm-wrong" aria-live="polite" className="px-5 pb-6 pt-5 @min-[44rem]/win:px-8 @min-[44rem]/win:pt-7">
      <h3 id="crm-wrong" className={cx(TITLE, "text-[#b73a15]")}>{pane.all ? copy.titleAll : copy.title}</h3>
      <div className="mt-4 grid max-w-[34rem] gap-3 text-[1.125rem] leading-[1.5] text-pretty">
        {wrongFacts(original, pane.question, locale).map((fact) => (
          <p key={fact}>{fact}</p>
        ))}
        <p>{copy.evidence}</p>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className={SITE_BUTTON} onClick={() => changeShape(() => state.split(pane.question))}>
          {copy.split}
        </button>
        <button type="button" className={SITE_BUTTON_QUIET} onClick={() => changeShape(state.goOn)}>
          {copy.keep}
        </button>
      </div>
    </section>
  );
}

export function AnswersPane({ state, locale }: { readonly state: AppState; readonly locale: Locale }) {
  const copy = APP_COPY[locale].answers;
  return (
    <section aria-labelledby="crm-answers" className="px-5 pb-6 pt-5 @min-[44rem]/win:px-8 @min-[44rem]/win:pt-7">
      <h3 id="crm-answers" className={TITLE}>{copy.title}</h3>
      <ul className="mt-4 max-w-[40rem] border-t border-[#121212]">
        {DUPLICATES.map((pair, i) => {
          const answer = state.answers[i];
          const name = SHEET_ROWS[locale][pair.rows[0]]?.name ?? "";
          return (
            <li key={pair.customerId} className="flex items-center justify-between gap-4 border-b border-[var(--crm-hair)] py-1.5">
              <span>
                <span className="block font-headline text-lg font-semibold leading-snug">{name}</span>
                <span className="block text-[#4f4640]">{answer ? copy[answer] : copy.open}</span>
              </span>
              {answer ? (
                <button
                  type="button"
                  className={LINK}
                  aria-label={copy.changeFor(name)}
                  onClick={() => changeShape(() => state.change(i, answer === "merged" ? "apart" : "merged"))}
                >
                  {copy.change}
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>
      <button type="button" className={cx(SITE_BUTTON_QUIET, "mt-6")} onClick={() => changeShape(state.goOn)}>
        {copy.close}
      </button>
    </section>
  );
}
