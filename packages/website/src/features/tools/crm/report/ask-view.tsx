"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { SITE_BUTTON } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { APP_COPY } from "../app/app-copy";
import { day, euro } from "../app/format";
import { changeShape, customerShape } from "../app/transition";
import { TODAY, type CrmData } from "../data/types";
import type { ViewProps } from "../model";
import { QUERIES } from "../queries";
import {
  Bars,
  GroupArrows,
  LessBars,
  MonthColumns,
  OfferStacks,
  OfferTimes,
  QuietStrips,
  ShareBar,
} from "./ask-charts";
import { ASK_COPY, quietCustomers, rankedAds, type Said } from "./ask-copy";
import { Behind, CustomerName, DataTable, ReadLine, Rich, Sql, TEXT_BUTTON, type TableColumn } from "./parts";
import { QUESTION_IDS, QUESTION_QUERY, QUESTION_TEXT, findQuestion, type QuestionId } from "./questions";
import { REPORT_COPY } from "./report-copy";
import { GROUPS, PLATFORMS, monthName } from "./words";
import "./report.css";

interface Shown {
  /** Null when nothing prepared fits what was typed. */
  readonly id: QuestionId | null;
  /** True when the page chose the question for the visitor. */
  readonly near: boolean;
}

const START: QuestionId = "top-customers";

export function AskView({ data, wishes, locale, onOpenCustomer }: ViewProps) {
  const copy = ASK_COPY[locale];
  const [typed, setTyped] = useState(QUESTION_TEXT[START][locale]);
  const [shown, setShown] = useState<Shown>({ id: START, near: false });
  const field = useId();
  const hint = useId();
  const answer = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLHeadingElement>(null);

  const prepared = shown.id
    ? answerTo(shown.id, data, locale, wishes.has("history") ? onOpenCustomer : undefined)
    : null;

  const show = (next: Shown) => {
    if (next.id === shown.id && next.near === shown.near) return;
    changeShape(() => setShown(next));
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const match = findQuestion(typed);
    show(match.kind === "none" ? { id: null, near: false } : { id: match.id, near: match.kind === "near" });
  };
  const choose = (id: QuestionId) => {
    setTyped(QUESTION_TEXT[id][locale]);
    show({ id, near: false });
    // On a phone the list stands below the answer, which may have scrolled away by now.
    const top = answer.current?.getBoundingClientRect().top ?? 0;
    const edge = answer.current?.closest(".crm-scroll")?.getBoundingClientRect().top ?? 0;
    if (top < Math.max(0, edge)) answer.current?.scrollIntoView({ block: "start" });
  };

  return (
    <div className="crm-report">
      <form onSubmit={submit}>
        <h3>
          <label htmlFor={field} className="font-headline text-lg font-semibold">
            {copy.title}
          </label>
        </h3>
        <div className="mt-2 flex flex-col gap-2 @min-[34rem]/crm-report:flex-row">
          <input
            id={field}
            type="text"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            onFocus={(event) => event.target.select()}
            aria-describedby={hint}
            autoComplete="off"
            enterKeyHint="search"
            maxLength={200}
            className="min-h-14 min-w-0 flex-1 rounded-md border border-[#121212] bg-white px-4 text-lg outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#2747b5]"
          />
          <button type="submit" className={cx(SITE_BUTTON, "min-h-14 px-7")}>
            {copy.ask}
          </button>
        </div>
        <p id={hint} className="sr-only">
          {copy.hint}
        </p>
        <button
          type="button"
          className={cx(TEXT_BUTTON, "mt-2 @min-[48rem]/crm-report:hidden")}
          onClick={() => {
            list.current?.focus({ preventScroll: true });
            list.current?.scrollIntoView({ block: "start" });
          }}
        >
          {copy.toList}
        </button>
      </form>

      <div className="mt-6 grid gap-x-10 gap-y-10 @min-[48rem]/crm-report:grid-cols-[minmax(0,1fr)_15.5rem]">
        <div ref={answer} className="min-w-0 scroll-mt-4 @min-[48rem]/crm-report:min-h-[36rem]">
          <div aria-live="polite">
            {shown.id && shown.near ? (
              <p className="mb-2 text-[#4f4640]">{copy.near(QUESTION_TEXT[shown.id][locale])}</p>
            ) : null}
            <p className="max-w-[36rem] font-headline text-[clamp(1.375rem,1.1rem+1.2cqw,1.75rem)] font-semibold leading-[1.2] tracking-[-0.008em] text-pretty">
              {prepared ? prepared.said.lead : copy.none}
            </p>
            <p className="mt-2 max-w-[36rem] text-pretty">
              <Rich text={prepared ? prepared.said.more : copy.noneMore} />
            </p>
          </div>
          {shown.id && prepared ? (
            <>
              <figure className="mt-6">
                <figcaption className="mb-3 text-[0.9375rem] font-bold">{prepared.title}</figcaption>
                {prepared.picture}
              </figure>
              <div className="mt-4 border-t border-[#121212] pt-1">
                <Behind key={shown.id} label={copy.behind}>
                  <p className="mb-3 text-[#4f4640]">
                    <ReadLine query={QUERIES[QUESTION_QUERY[shown.id]]} data={data} locale={locale} />
                  </p>
                  <Sql query={QUERIES[QUESTION_QUERY[shown.id]]} />
                  <div className="mt-5">{prepared.table}</div>
                </Behind>
              </div>
            </>
          ) : null}
        </div>
        <section>
          <h4 ref={list} tabIndex={-1} className="scroll-mt-4 font-headline text-lg font-semibold outline-none">
            {copy.list}
          </h4>
          <ul className="mt-1">
            {QUESTION_IDS.map((id) => (
              <li key={id} className="border-t border-[var(--crm-grid)]">
                <button
                  type="button"
                  aria-pressed={shown.id === id}
                  onClick={() => choose(id)}
                  className={cx(
                    "flex min-h-11 w-full cursor-pointer items-center py-2 text-left text-base leading-snug text-[#2747b5] outline-none hover:underline hover:underline-offset-4 focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-0 focus-visible:outline-[#2747b5]",
                    shown.id === id && "font-bold underline decoration-2 underline-offset-4",
                  )}
                >
                  {QUESTION_TEXT[id][locale]}
                </button>
              </li>
            ))}
          </ul>
          <p className="border-t border-[var(--crm-grid)] pt-3 text-[0.9375rem] leading-snug text-[#4f4640]">
            {copy.about}
          </p>
        </section>
      </div>
    </div>
  );
}

interface Prepared {
  readonly said: Said;
  readonly title: string;
  readonly picture: ReactNode;
  readonly table: ReactNode;
}

function answerTo(
  id: QuestionId,
  data: CrmData,
  locale: Locale,
  open: ((customerId: string) => void) | undefined,
): Prepared {
  const { say, charts, labels } = ASK_COPY[locale];
  const orders = REPORT_COPY[locale].week.orders;
  const money = (value: number) => euro(value, locale);
  const table = <Row,>(
    caption: string,
    rows: readonly Row[],
    rowKey: (row: Row) => string,
    columns: readonly TableColumn<Row>[],
  ) => <DataTable caption={caption} rows={rows} rowKey={rowKey} columns={columns} />;
  const options = { locale };
  const customer = (row: { readonly customer_id: string; readonly name: string }) => (
    <CustomerName id={row.customer_id} name={row.name} open={open} />
  );

  switch (id) {
    case "top-customers": {
      const rows = QUERIES["ask-top-customers"].run(data);
      return {
        said: say.topCustomers(rows),
        title: charts.customers,
        picture: (
          <Bars
            label={charts.customers}
            items={rows.map((row, i) => ({
              key: row.customer_id,
              name: row.name,
              value: row.net,
              amount: money(row.net),
              about: orders(row.orders),
              main: i === 0,
              shape: customerShape(row.customer_id),
            }))}
          />
        ),
        table: table(charts.customers, rows, (row) => row.customer_id, [
          { label: labels.customer, value: customer },
          { label: labels.orders, value: (row) => row.orders },
          { label: labels.net, value: (row) => money(row.net) },
        ]),
      };
    }
    case "top-share": {
      const rows = QUERIES["ask-top-share"].run(data);
      return {
        said: say.topShare(rows, data.customers.length),
        title: charts.share,
        picture: <ShareBar rows={rows} customers={data.customers.length} locale={locale} />,
        table: table(charts.share, rows, (row) => row.customer_id, [
          { label: labels.customer, value: customer },
          { label: labels.net, value: (row) => money(row.net) },
        ]),
      };
    }
    case "months": {
      const rows = QUERIES["ask-months"].run(data);
      const best = [...rows].sort((a, b) => b.net - a.net)[0];
      const first = data.orders.reduce((least, order) => (order.date < least ? order.date : least), TODAY);
      return {
        said: say.months(rows, first),
        title: charts.months,
        picture: (
          <MonthColumns
            rows={rows}
            label={charts.months}
            locale={locale}
            focus={[best?.month ?? "", rows.at(-1)?.month ?? ""]}
          />
        ),
        table: table(charts.months, rows, (row) => row.month, [
          {
            label: labels.month,
            value: (row) => `${monthName(row.month, locale)} ${row.month.slice(0, 4)}`,
          },
          { label: labels.orders, value: (row) => row.orders },
          { label: labels.net, value: (row) => money(row.net) },
        ]),
      };
    }
    case "quiet": {
      const rows = QUERIES["ask-quiet"].run(data);
      return {
        said: say.quiet(rows),
        title: charts.quiet,
        picture: <QuietStrips rows={rows} label={charts.quiet} locale={locale} />,
        table: table(charts.quiet, quietCustomers(rows), (row) => row.customer_id, [
          { label: labels.customer, value: customer },
          { label: labels.silent, value: (row) => row.days },
          {
            label: labels.usual,
            value: (row) => labels.days(Math.round(row.usual_gap)),
          },
          { label: labels.net, value: (row) => money(row.net_year) },
        ]),
      };
    }
    case "slower": {
      const rows = QUERIES["ask-slower"].run(data);
      return {
        said: say.slower(rows),
        title: charts.slower,
        picture: <LessBars rows={rows} label={charts.slower} locale={locale} />,
        table: table(charts.slower, rows, (row) => row.customer_id, [
          { label: labels.customer, value: customer },
          { label: labels.before, value: (row) => money(row.net_before) },
          { label: labels.after, value: (row) => money(row.net_after) },
        ]),
      };
    }
    case "groups": {
      const rows = QUERIES["ask-groups"].run(data);
      return {
        said: say.groups(rows),
        title: charts.groups,
        picture: <GroupArrows rows={rows} label={charts.groups} locale={locale} />,
        table: table(charts.groups, rows, (row) => row.product_group, [
          {
            label: labels.group,
            value: (row) => GROUPS[locale][row.product_group].name,
          },
          { label: labels.before, value: (row) => money(row.net_before) },
          { label: labels.after, value: (row) => money(row.net_after) },
        ]),
      };
    }
    case "tyres": {
      const rows = QUERIES["ask-tyres"].run(data);
      const [first, second] = [...rows].sort((a, b) => b.net - a.net);
      return {
        said: say.tyres(rows),
        title: charts.tyres,
        picture: (
          <MonthColumns
            rows={rows}
            label={charts.tyres}
            locale={locale}
            focus={[first?.month ?? "", second?.month ?? ""]}
          />
        ),
        table: table(charts.tyres, rows, (row) => row.month, [
          { label: labels.month, value: (row) => monthName(row.month, locale) },
          { label: labels.orders, value: (row) => row.orders },
          { label: labels.net, value: (row) => money(row.net) },
        ]),
      };
    }
    case "open-offers": {
      const rows = QUERIES["ask-open-offers"].run(data, options);
      return {
        said: say.openOffers(rows),
        title: charts.offers,
        picture: <OfferStacks rows={rows} label={charts.offers} locale={locale} />,
        table: table(charts.offers, rows, (row) => row.id, [
          {
            label: labels.offer,
            value: (row) => <OfferName name={row.name} title={row.title} />,
          },
          {
            label: labels.stage,
            value: (row) => APP_COPY[locale].stages[row.stage],
            text: true,
          },
          { label: labels.silent, value: (row) => row.days },
          { label: labels.net, value: (row) => money(row.net) },
        ]),
      };
    }
    case "offer-days": {
      const rows = QUERIES["ask-offer-days"].run(data, options);
      return {
        said: say.offerDays(rows),
        title: charts.days,
        picture: rows.length > 0 ? <OfferTimes rows={rows} label={charts.days} locale={locale} /> : null,
        table: table(charts.days, rows, (row) => row.id, [
          {
            label: labels.offer,
            value: (row) => <OfferName name={row.name} title={row.title} />,
          },
          { label: labels.offerDay, value: (row) => day(row.created, locale) },
          {
            label: APP_COPY[locale].stages.won,
            value: (row) => day(row.won, locale),
          },
          { label: labels.net, value: (row) => money(row.net) },
        ]),
      };
    }
    case "ads": {
      const rows = QUERIES.ads.run(data, options);
      return {
        said: say.ads(rows),
        title: charts.ads,
        picture: (
          <Bars
            label={charts.ads}
            items={rankedAds(rows).map((row, i) => ({
              key: row.campaign_id,
              name: row.name,
              value: row.each,
              amount: money(row.each),
              about: `${PLATFORMS[row.platform]}, ${orders(row.booked_orders)}`,
              main: i === 0,
              shape: `campaign-${row.campaign_id}`,
            }))}
          />
        ),
        table: table(charts.ads, rows, (row) => row.campaign_id, [
          { label: labels.campaign, value: (row) => row.name },
          { label: labels.cost, value: (row) => money(row.cost) },
          { label: labels.orders, value: (row) => row.booked_orders },
          {
            label: labels.each,
            value: (row) =>
              row.booked_orders > 0 ? money(row.cost / row.booked_orders) : REPORT_COPY[locale].ads.table.none,
          },
        ]),
      };
    }
  }
}

function OfferName({ name, title }: { readonly name: string; readonly title: string }) {
  return (
    <>
      {name} <span className="block text-[0.9375rem] text-[#4f4640]">{title}</span>
    </>
  );
}
