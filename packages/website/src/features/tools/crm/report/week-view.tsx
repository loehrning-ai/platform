"use client";

import { useMemo, useState, type ReactNode } from "react";
import { SITE_BUTTON_QUIET } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { APP_COPY } from "../app/app-copy";
import { day, euro } from "../app/format";
import { TODAY, type CrmData } from "../data/types";
import type { ViewProps } from "../model";
import { QUERIES, type Query, type WeekGroupRow, type WeekOfferRow } from "../queries";
import { Columns, type ColumnItem } from "./columns";
import { weekFacts, type WeekFacts } from "./facts";
import { Behind, CustomerName, DataTable, REPORT_TITLE, ReadLine, Rich, Sql, TEXT_BUTTON } from "./parts";
import { REPORT_COPY } from "./report-copy";
import { GROUPS, PLATFORMS, monthName, shortDay, signedEuro } from "./words";
import "./report.css";

export function WeekView({ data, wishes, locale, onOpenCustomer }: ViewProps) {
  const copy = REPORT_COPY[locale].week;
  const facts = useMemo(() => weekFacts(data, locale), [data, locale]);
  const { columns } = copy;
  const shared = { data, locale };
  const open = wishes.has("history") ? onOpenCustomer : undefined;

  return (
    <article className="crm-report">
      <Approval locale={locale} />
      <h3 className={cx(REPORT_TITLE, "mt-6")}>{copy.title(facts)}</h3>
      <p className="mt-1 text-[#4f4640]">{copy.byline(TODAY)}</p>

      <div className="mt-5 border-t border-[#121212]">
        <Topic
          {...shared}
          title={copy.topics.revenue}
          text={copy.revenue(facts)}
          rule={copy.rules.revenue}
          queries={[QUERIES.week]}
          chart={<WeekChart facts={facts} locale={locale} />}
        >
          <DataTable
            caption={copy.chart}
            hideCaption
            rows={facts.weeks}
            rowKey={(row) => row.monday}
            columns={[
              { label: columns.week, value: (row) => day(row.monday, locale) },
              { label: columns.orders, value: (row) => row.orders },
              { label: columns.net, value: (row) => euro(row.net, locale) },
            ]}
          />
        </Topic>

        <Topic
          {...shared}
          title={copy.topics.groups}
          text={copy.groups(facts)}
          rule={copy.rules.groups}
          queries={[QUERIES["week-groups"], QUERIES["week-orders"]]}
        >
          <DataTable<WeekGroupRow>
            caption={copy.topics.groups}
            hideCaption
            rows={facts.groups}
            rowKey={(row) => row.product_group}
            columns={[
              {
                label: columns.group,
                value: (row) => GROUPS[locale][row.product_group].name,
              },
              { label: columns.orders, value: (row) => `${row.orders}` },
              { label: columns.net, value: (row) => euro(row.net, locale) },
              {
                label: columns.usual,
                value: (row) => euro(row.usual_net, locale),
              },
              {
                label: columns.change,
                value: (row) => signedEuro(row.net - row.usual_net, locale),
              },
            ]}
          />
          <div className="mt-6">
            <DataTable
              caption={copy.allOrders}
              rows={facts.orders}
              rowKey={(row) => row.id}
              columns={[
                { label: columns.customer, value: (row) => row.name },
                {
                  label: columns.group,
                  value: (row) => GROUPS[locale][row.product_group].name,
                  text: true,
                },
                { label: columns.net, value: (row) => euro(row.net, locale) },
              ]}
            />
          </div>
        </Topic>

        <Topic
          {...shared}
          title={copy.topics.customers}
          text={copy.customers(facts)}
          rule={copy.rules.customers}
          queries={[QUERIES["week-quiet"]]}
        >
          <DataTable
            caption={copy.topics.customers}
            hideCaption
            rows={facts.quiet}
            rowKey={(row) => row.customer_id}
            columns={[
              {
                label: columns.customer,
                value: (row) => <CustomerName id={row.customer_id} name={row.name} open={open} />,
              },
              { label: columns.days, value: (row) => row.days },
              { label: columns.gap, value: (row) => Math.round(row.usual_gap) },
              { label: columns.year, value: (row) => euro(row.net, locale) },
            ]}
          />
        </Topic>

        <Topic
          {...shared}
          title={copy.topics.offers}
          text={copy.offers(facts)}
          rule={copy.rules.offers}
          queries={[QUERIES["week-offers"]]}
        >
          <DataTable<WeekOfferRow>
            caption={copy.topics.offers}
            hideCaption
            rows={facts.offers}
            rowKey={(row) => row.id}
            columns={[
              {
                label: columns.offer,
                value: (row) => (
                  <>
                    {row.name} <span className="block text-[0.9375rem] text-[#4f4640]">{row.title}</span>
                  </>
                ),
              },
              {
                label: columns.state,
                value: (row) => (row.state === "waiting" ? copy.waiting : APP_COPY[locale].stages[row.state]),
                text: true,
              },
              { label: columns.days, value: (row) => row.days },
              { label: columns.net, value: (row) => euro(row.net, locale) },
            ]}
          />
        </Topic>

        <Topic
          {...shared}
          title={copy.topics.ads}
          text={copy.ads(facts)}
          rule={copy.rules.ads}
          queries={[QUERIES["week-ads"]]}
        >
          <DataTable
            caption={copy.topics.ads}
            hideCaption
            rows={facts.ads}
            rowKey={(row) => row.platform}
            columns={[
              {
                label: columns.platform,
                value: (row) => `${PLATFORMS[row.platform]}, ${monthName(row.month, locale)}`,
              },
              { label: columns.cost, value: (row) => euro(row.cost, locale) },
              { label: columns.claimed, value: (row) => row.claimed_orders },
              { label: columns.booked, value: (row) => row.booked_orders },
            ]}
          />
        </Topic>
      </div>
    </article>
  );
}

/** Acid as long as nobody has approved the page. */
function Approval({ locale }: { readonly locale: Locale }) {
  const copy = REPORT_COPY[locale].week;
  const [approved, setApproved] = useState(false);
  return (
    <div
      className={cx(
        "flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-2 border px-4 py-2",
        approved ? "border-[#121212] bg-white" : "border-[var(--crm-acid)] bg-[var(--crm-acid)]",
      )}
    >
      <p aria-live="polite" className="max-w-[34rem] text-pretty">
        {approved ? copy.approved : copy.open}
      </p>
      <button
        type="button"
        className={approved ? TEXT_BUTTON : cx(SITE_BUTTON_QUIET, "min-h-11 py-1.5")}
        onClick={() => setApproved(!approved)}
      >
        {approved ? copy.takeBack : copy.approve}
      </button>
    </div>
  );
}

function Topic({
  title,
  text,
  rule,
  queries,
  chart,
  data,
  locale,
  children,
}: {
  readonly title: string;
  readonly text: string;
  readonly rule: string;
  readonly queries: readonly Query<unknown>[];
  readonly chart?: ReactNode;
  readonly data: CrmData;
  readonly locale: Locale;
  readonly children: ReactNode;
}) {
  const { shared } = REPORT_COPY[locale];
  return (
    <section className="gap-x-6 border-b border-[var(--crm-grid)] pt-4 last:border-b-0 @min-[40rem]/crm-report:grid @min-[40rem]/crm-report:grid-cols-[8.5rem_minmax(0,1fr)]">
      <h4 className="font-headline text-lg font-semibold leading-7">{title}</h4>
      <div className="min-w-0">
        <p className="max-w-[40rem] text-lg leading-7 text-pretty">
          <Rich text={text} />
        </p>
        {chart}
        <Behind label={shared.why} about={` ${title}`}>
          <p className="mb-3 max-w-[40rem] text-pretty text-[#4f4640]">{rule}</p>
          {children}
          {queries.map((query) => (
            <div key={query.id} className="mt-4">
              <p className="mb-2 text-[#4f4640]">
                <ReadLine query={query} data={data} locale={locale} />
              </p>
              <Sql query={query} />
            </div>
          ))}
        </Behind>
      </div>
    </section>
  );
}

function WeekChart({ facts, locale }: { readonly facts: WeekFacts; readonly locale: Locale }) {
  const copy = REPORT_COPY[locale].week;
  const lastIndex = facts.weeks.length - 1;
  const isMajor = (i: number) => (lastIndex - i) % 4 === 0;
  const items = facts.weeks.map((week, i): ColumnItem => ({
    key: week.monday,
    // Thirteen labels with the month in letters do not fit side by side.
    label: locale === "en" && !isMajor(i) ? String(Number(week.monday.slice(8))) : shortDay(week.monday, locale),
    major: isMajor(i),
    value: week.net,
    amount: euro(week.net, locale),
    about: `${copy.weekOf(day(week.monday, locale))}, ${copy.orders(week.orders)}`,
    main: i === lastIndex,
    top: i === lastIndex ? euro(week.net, locale) : undefined,
  }));
  return (
    <figure className="mt-5">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span className="font-bold">{copy.chart}</span>
        <span className="flex items-center gap-2 text-[0.9375rem] text-[#4f4640]">
          <span aria-hidden="true" className="w-6 flex-none border-t-2 border-dashed border-[#121212]" />
          {copy.average(euro(facts.average, locale))}
        </span>
      </figcaption>
      <Columns
        items={items}
        label={copy.chart}
        locale={locale}
        mean={{
          value: facts.average,
          from: Math.max(0, lastIndex - 8),
          to: lastIndex - 1,
        }}
      />
    </figure>
  );
}
