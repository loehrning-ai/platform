"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import type { CrmData } from "../data/types";
import { DUPLICATES } from "../data/sheet";
import { QUERIES, isQuiet, type CustomerRow } from "../queries";
import { APP_COPY } from "./app-copy";
import { ago } from "./calls";
import { AnswersPane, QuestionPane, WrongPane } from "./duplicates";
import { CustomerDetail } from "./customer-detail";
import { euro } from "./format";
import { Split, bringIntoSight } from "./split";
import { entryOfRow, nextQuestion, openDoubles, wrongMerges } from "./state";
import { changeShape, customerShape, shape } from "./transition";
import type { AppState, Pane, SortKey } from "./use-app-state";

export interface Entry {
  readonly id: string;
  readonly name: string;
  readonly city: string;
  readonly contact: string;
  readonly email: string;
  readonly days: number | null;
  readonly net: number;
  readonly quiet: boolean;
  /** A question about this entry is still open. */
  readonly asked: boolean;
  /** False for the second row of a customer, which has no orders of its own. */
  readonly real: boolean;
}

const plain = (text: string) =>
  text
    .toLowerCase()
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i");

/** Every word has to start somewhere in the entry, in any order. */
export function matches(entry: Pick<Entry, "name" | "city" | "contact" | "email">, query: string): boolean {
  const text = plain(`${entry.name} ${entry.city} ${entry.contact} ${entry.email}`);
  return plain(query)
    .split(/\s+/)
    .every((word) => text.includes(word));
}

const byName = (a: Entry, b: Entry) => a.name.localeCompare(b.name, "de");
const SORTS: Readonly<Record<SortKey, (a: Entry, b: Entry) => number>> = {
  name: byName,
  last: (a, b) => (a.days ?? Infinity) - (b.days ?? Infinity) || byName(a, b),
  net: (a, b) => b.net - a.net || byName(a, b),
};

export function useEntries(data: CrmData, state: AppState, locale: Locale): readonly Entry[] {
  const { answers } = state;
  return useMemo(() => {
    const asked = new Set(DUPLICATES.flatMap((pair, i) => (answers[i] ? [] : pair.rows.map(entryOfRow))));
    const customers = QUERIES.customers.run(data).map(
      (row: CustomerRow): Entry => ({
        id: row.id,
        name: row.name,
        city: row.city,
        contact: row.contact,
        email: row.email,
        days: row.days_since,
        net: row.net,
        quiet: isQuiet(row),
        asked: asked.has(row.id),
        real: true,
      }),
    );
    const doubles = openDoubles(answers, locale).map(
      ({ id, row }): Entry => ({
        id,
        name: row.name,
        city: row.city.trim(),
        contact: row.contact,
        email: row.email,
        days: null,
        net: 0,
        quiet: false,
        asked: asked.has(id),
        real: false,
      }),
    );
    return [...customers, ...doubles];
  }, [data, answers, locale]);
}

export function CustomersView({
  data,
  state,
  history,
  locale,
}: {
  readonly data: CrmData;
  readonly state: AppState;
  /** Whether customers can be opened. */
  readonly history: boolean;
  readonly locale: Locale;
}) {
  const copy = APP_COPY[locale].customers;
  const entries = useEntries(data, state, locale);
  const { query, sort, pane, showEntry } = state;
  const list = useRef<HTMLOListElement>(null);
  const shown = useMemo(
    () => entries.filter((entry) => matches(entry, query)).sort(SORTS[sort]),
    [entries, query, sort],
  );

  // Part of the same change of shape, so a merged row lands where it can be seen.
  const isNarrowBeside = pane.kind !== "none";
  useLayoutEffect(() => {
    const row = showEntry && list.current?.querySelector<HTMLElement>(`[data-entry="${showEntry}"]`);
    // On a narrow window the question above the list has to stay in sight.
    if (row && !(isNarrowBeside && list.current?.scrollHeight === list.current?.clientHeight)) bringIntoSight(row);
  }, [showEntry, isNarrowBeside]);

  const openQuestions = DUPLICATES.filter((_, i) => !state.answers[i]).length;
  const wrong = wrongMerges(state.answers)[0];
  const opened = pane.kind === "customer" ? pane.id : null;

  return (
    <Split
      instead={pane.kind === "customer"}
      inParts={pane.kind === "question"}
      paneKey={pane.kind === "customer" ? pane.id : pane.kind}
      paneClass={pane.kind === "question" ? "bg-[var(--crm-acid)]" : "bg-white"}
      pane={paneOf(pane, { data, state, locale })}
      list={
        <>
          <div className="flex-none px-5 pt-4 @min-[42rem]/list:px-7 @min-[42rem]/list:pt-5">
            <div className="flex items-baseline gap-4 border-b border-[#121212]">
              <input
                type="search"
                value={query}
                onChange={(event) => state.setQuery(event.target.value)}
                placeholder={copy.search}
                aria-label={copy.search}
                className="h-12 min-w-0 flex-1 bg-transparent font-headline text-xl font-semibold outline-none placeholder:font-sans placeholder:text-[1.0625rem] placeholder:font-normal placeholder:text-[#5d5650] focus-visible:shadow-[0_3px_0_-1px_#2747b5] [&::-webkit-search-cancel-button]:appearance-none"
              />
              <span aria-live="polite" className="flex-none tabular-nums text-[#4f4640]">
                {copy.count(shown.length, entries.length)}
              </span>
            </div>
            <Notes
              questions={pane.kind === "question" ? 0 : openQuestions}
              wrong={pane.kind === "wrong" ? null : (wrong && entries.find(({ id }) => id === wrong.kept)?.name) || null}
              onQuestions={() => changeShape(() => state.setPane({ kind: "question" }))}
              onSplit={() => wrong && changeShape(() => state.split(wrong.question))}
              onAnswers={() => changeShape(() => state.setPane({ kind: "answers" }))}
              answered={openQuestions === 0 && pane.kind === "none"}
              locale={locale}
            />
            <SortRow sort={sort} onSort={(key) => changeShape(() => state.setSort(key))} locale={locale} />
          </div>
          <ol ref={list} className="crm-scroll-wide relative px-5 pb-4 @min-[42rem]/list:px-7 @min-[44rem]/win:flex-1">
            {shown.map((entry) => (
              <li key={entry.id} data-entry={entry.id} {...shape(customerShape(entry.id))}>
                <EntryRow
                  entry={entry}
                  opened={opened === entry.id}
                  marksQuiet={history}
                  onOpen={
                    history && entry.real
                      ? () => changeShape(() => state.setPane({ kind: "customer", id: entry.id }))
                      : undefined
                  }
                  locale={locale}
                />
              </li>
            ))}
          </ol>
          {shown.length === 0 ? <p className="px-5 pt-5 @min-[42rem]/list:px-7">{copy.none(query)}</p> : null}
        </>
      }
    />
  );
}

function paneOf(
  pane: Pane,
  props: { readonly data: CrmData; readonly state: AppState; readonly locale: Locale },
) {
  const { data, state, locale } = props;
  switch (pane.kind) {
    case "question": {
      const question = nextQuestion(state.answers);
      return question === null ? null : (
        <QuestionPane
          question={question}
          onAnswer={state.answer}
          onAll={state.acceptAll}
          locale={locale}
        />
      );
    }
    case "wrong":
      return <WrongPane pane={pane} original={state.original} state={state} locale={locale} />;
    case "answers":
      return <AnswersPane state={state} locale={locale} />;
    case "customer":
      return (
        <CustomerDetail
          key={pane.id}
          customerId={pane.id}
          data={data}
          onBack={() => changeShape(state.closeCustomer)}
          locale={locale}
        />
      );
    case "none":
      return null;
  }
}

const NOTE_LINK =
  "inline-flex min-h-11 cursor-pointer items-center text-left font-bold text-[#2747b5] underline decoration-1 underline-offset-[5px] hover:decoration-[3px]";

function Notes({
  questions,
  wrong,
  answered,
  onQuestions,
  onSplit,
  onAnswers,
  locale,
}: {
  readonly questions: number;
  readonly wrong: string | null;
  readonly answered: boolean;
  readonly onQuestions: () => void;
  readonly onSplit: () => void;
  readonly onAnswers: () => void;
  readonly locale: Locale;
}) {
  const copy = APP_COPY[locale];
  if (questions > 0) {
    return (
      <button type="button" className={cx(NOTE_LINK, "mt-2 gap-2.5")} onClick={onQuestions}>
        <span aria-hidden="true" className="crm-open-mark" />
        {copy.customers.questionsLeft(questions)}
      </button>
    );
  }
  if (wrong) {
    return (
      <p className="mt-2 flex flex-wrap items-center gap-x-4 font-bold text-[#b73a15]">
        {copy.wrong.line(wrong)}
        <button type="button" className={NOTE_LINK} onClick={onSplit}>
          {copy.wrong.split}
        </button>
      </p>
    );
  }
  if (answered) {
    return (
      <button type="button" className={cx(NOTE_LINK, "mt-2 font-normal")} onClick={onAnswers}>
        {copy.customers.questionsDone}
      </button>
    );
  }
  return null;
}

/** The columns of a wide list; a narrow one shows the same four facts in two lines. */
const COLUMNS = "@min-[42rem]/list:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_8rem_8.5rem] @min-[42rem]/list:gap-x-5";

function SortRow({
  sort,
  onSort,
  locale,
}: {
  readonly sort: SortKey;
  readonly onSort: (key: SortKey) => void;
  readonly locale: Locale;
}) {
  const copy = APP_COPY[locale].customers;
  const button = (key: SortKey, className?: string) => (
    <button
      type="button"
      aria-pressed={sort === key}
      onClick={() => onSort(key)}
      className={cx(
        "inline-flex min-h-11 cursor-pointer items-center whitespace-nowrap text-[0.9375rem] underline-offset-[5px] hover:underline",
        sort === key ? "font-bold text-[#2747b5]" : "text-[#4f4640]",
        className,
      )}
    >
      {copy.sort[key]}
      {key === "net" ? <span className="hidden @min-[42rem]/list:inline">&nbsp;{copy.year}</span> : null}
    </button>
  );
  return (
    <div
      role="group"
      aria-label={copy.sortBy}
      className={cx("flex justify-between gap-x-4 border-b border-[var(--crm-hair)] pt-1 @min-[42rem]/list:grid", COLUMNS)}
    >
      {button("name")}
      <span aria-hidden="true" className="hidden @min-[42rem]/list:block" />
      {button("last", "@min-[42rem]/list:justify-end")}
      {button("net", "@min-[42rem]/list:justify-end")}
    </div>
  );
}

function EntryRow({
  entry,
  opened,
  marksQuiet,
  onOpen,
  locale,
}: {
  readonly entry: Entry;
  readonly opened: boolean;
  readonly marksQuiet: boolean;
  readonly onOpen?: () => void;
  readonly locale: Locale;
}) {
  const copy = APP_COPY[locale].customers;
  const content = (
    <>
      <span
        className={cx(
          "truncate font-headline text-lg font-semibold leading-6 @min-[42rem]/list:text-[1.1875rem]",
          !entry.real && "col-span-2 @min-[42rem]/list:col-span-1",
        )}
      >
        {entry.name}
      </span>
      <span className="order-3 flex min-w-0 items-baseline gap-2 text-[#4f4640] @min-[42rem]/list:order-none">
        {entry.asked ? (
          <>
            <span aria-hidden="true" className="crm-open-mark" />
            <span className="text-[#121212]">{copy.double}</span>
          </>
        ) : (
          <span className="truncate">
            {entry.city}
            <span className="hidden @min-[42rem]/list:inline">, {entry.contact}</span>
          </span>
        )}
      </span>
      <span
        className={cx(
          "text-right tabular-nums",
          entry.quiet && marksQuiet && "font-bold text-[#b73a15]",
          !entry.real && "hidden text-[#4f4640] @min-[42rem]/list:block",
        )}
      >
        {entry.days === null ? copy.never : ago(entry.days, locale)}
      </span>
      <span className="order-4 text-right tabular-nums text-[#4f4640] @min-[42rem]/list:order-none @min-[42rem]/list:text-[#121212]">
        {entry.real ? (
          euro(entry.net, locale)
        ) : (
          <>
            <span className="@min-[42rem]/list:hidden">{copy.never}</span>
            <span className="hidden @min-[42rem]/list:inline">{euro(0, locale)}</span>
          </>
        )}
      </span>
    </>
  );
  const row = cx(
    "grid w-full grid-cols-[minmax(0,1fr)_auto] content-center items-baseline gap-x-3 border-b border-[var(--crm-hair)] py-1.5 text-left @min-[42rem]/list:min-h-[3.375rem]",
    COLUMNS,
  );
  if (!onOpen) return <div className={row}>{content}</div>;
  return (
    <button
      type="button"
      aria-current={opened ? "true" : undefined}
      onClick={onOpen}
      className={cx(
        row,
        "cursor-pointer outline-offset-[-3px]! hover:bg-[#f3f2ee]",
        opened && "bg-[#d9ecf6]! shadow-[-1.25rem_0_0_#d9ecf6,1.25rem_0_0_#d9ecf6]",
      )}
    >
      {content}
    </button>
  );
}
