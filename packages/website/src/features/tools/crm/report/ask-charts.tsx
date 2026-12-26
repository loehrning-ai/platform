"use client";

/** The pictures behind the prepared questions. A customer or an offer keeps its name from one to the next. */
import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { APP_COPY } from "../app/app-copy";
import { euro, shortMonth } from "../app/format";
import { customerShape, offerShape, shape } from "../app/transition";
import { dayNumber, isoDay } from "../data/speichenhof";
import { TODAY, type OfferStage } from "../data/types";
import type {
  HalfYearCustomerRow,
  HalfYearGroupRow,
  MonthRow,
  OfferDaysRow,
  OpenOfferRow,
  QuietOrderRow,
  TopShareRow,
} from "../queries";
import { ASK_COPY, isWaiting, quietCustomers } from "./ask-copy";
import { Columns, axisStep } from "./columns";
import { sumOf } from "./facts";
import { useTip } from "./parts";
import { REPORT_COPY } from "./report-copy";
import { GROUPS, monthName, percent, plain, signedEuro } from "./words";

export const monthShape = (month: string) => `ask-month-${month.slice(-2)}`;

export interface BarItem {
  readonly key: string;
  readonly name: string;
  readonly value: number;
  readonly amount: string;
  readonly about: string;
  readonly main?: boolean;
  readonly shape: string;
}

/** Ranked bars with the amount at the tip. */
export function Bars({ items, label }: { readonly items: readonly BarItem[]; readonly label: string }) {
  const { box, on, bubble } = useTip();
  const most = Math.max(1, ...items.map((item) => item.value));
  return (
    <div ref={box} className="relative">
      <ol aria-label={label} className="crep-bars">
        {items.map((item) => (
          <li
            key={item.key}
            style={{ "--part": item.value / most } as CSSProperties}
            {...on(item.amount, `${item.name}, ${item.about}`)}
          >
            <span className={cx("crep-bars-name", item.main && "font-bold")}>{item.name}</span>
            <span className="crep-bars-track">
              <span
                aria-hidden="true"
                className="crep-mark crep-bar"
                data-main={item.main ? "" : undefined}
                {...shape(item.shape)}
              />
              <span className="crep-bars-value">{item.amount}</span>
            </span>
          </li>
        ))}
      </ol>
      {bubble}
    </div>
  );
}

/** One bar for the whole year: the three largest in blue, everybody else in sky. */
export function ShareBar({
  rows,
  customers,
  locale,
}: {
  readonly rows: readonly TopShareRow[];
  readonly customers: number;
  readonly locale: Locale;
}) {
  const { labels } = ASK_COPY[locale];
  const { box, on, bubble } = useTip();
  const total = rows[0]?.total ?? 1;
  const net = sumOf(rows, (row) => row.net);
  return (
    <div ref={box} className="relative">
      <p aria-hidden="true" className="flex items-end gap-4">
        <span
          className="flex-none font-headline text-[3.5rem] font-semibold leading-[0.9] tracking-[-0.02em]"
          style={{ minWidth: `${(net / total) * 100}%` }}
        >
          {labels.topThree(percent(net / total))}
        </span>
        <span className="pb-1 text-[#4f4640]">{labels.others(percent(1 - net / total), customers - rows.length)}</span>
      </p>
      <div aria-hidden="true" className="mt-3 flex h-16 gap-[2px]">
        {rows.map((row, i) => (
          <span
            key={row.customer_id}
            className="crep-share text-white"
            data-main=""
            style={{ width: `${(row.net / total) * 100}%` }}
            {...shape(customerShape(row.customer_id))}
            {...on(euro(row.net, locale), row.name)}
          >
            {i + 1}
          </span>
        ))}
        <span
          className="crep-share crep-share-rest"
          {...on(euro(total - net, locale), labels.others(percent(1 - net / total), customers - rows.length))}
        />
      </div>
      <ol className="mt-5 border-t border-[var(--crm-grid)]">
        {rows.map((row, i) => (
          <li key={row.customer_id} className="flex items-baseline gap-3 border-b border-[var(--crm-grid)] py-2">
            <span className="w-5 font-bold text-[var(--crm-blue)]">{i + 1}</span>
            <span className="min-w-0 flex-1">{row.name}</span>
            <span className="font-bold tabular-nums">{euro(row.net, locale)}</span>
          </li>
        ))}
      </ol>
      {bubble}
    </div>
  );
}

export function MonthColumns({
  rows,
  label,
  locale,
  focus,
}: {
  readonly rows: readonly MonthRow[];
  readonly label: string;
  readonly locale: Locale;
  /** The months the sentence names. */
  readonly focus: readonly string[];
}) {
  // Labels side by side would run into each other, so the first month goes first.
  const [first = "", ...rest] = focus;
  const from = rows.findIndex((row) => row.month === first);
  const apart = (month: string) => Math.abs(rows.findIndex((row) => row.month === month) - from) > 2;
  const labelled = [first, ...rest.filter(apart)];
  const { orders } = REPORT_COPY[locale].week;
  return (
    <Columns
      label={label}
      locale={locale}
      items={rows.map((row, i) => ({
        key: row.month,
        label: shortMonth(`2027-${row.month.slice(-2)}-01`, locale),
        major: row.month === first || (i % 3 === 0 && apart(row.month)),
        value: row.net,
        amount: euro(row.net, locale),
        about: `${monthName(row.month, locale)}, ${orders(row.orders)}`,
        main: focus.includes(row.month),
        top: labelled.includes(row.month) ? euro(row.net, locale) : undefined,
        topMinor: row.month !== first,
        shape: monthShape(row.month),
      }))}
    />
  );
}

/** A row with a name at the left and a picture beside or, on a phone, below it. */
function Row({
  name,
  note,
  children,
}: {
  readonly name: string;
  readonly note?: string;
  readonly children: ReactNode;
}) {
  return (
    <li className="crep-row">
      <span className="leading-tight">
        <span className="font-headline text-lg font-semibold leading-tight">{name}</span>
        {note ? <span className="block text-[0.9375rem] text-[#4f4640]">{note}</span> : null}
      </span>
      {children}
    </li>
  );
}

const SPAN_DAYS = 182;

/** Every order is a stroke at its day. The silence since the last one is drawn in Mennige. */
export function QuietStrips({
  rows,
  label,
  locale,
}: {
  readonly rows: readonly QuietOrderRow[];
  readonly label: string;
  readonly locale: Locale;
}) {
  const { labels } = ASK_COPY[locale];
  const today = dayNumber(TODAY);
  const at = (iso: string) => ((dayNumber(iso) - (today - SPAN_DAYS)) / SPAN_DAYS) * 100;
  const months = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(Date.UTC(Number(TODAY.slice(0, 4)), Number(TODAY.slice(5, 7)) - 1 - i, 1));
    return day.toISOString().slice(0, 10);
  }).filter((iso) => at(iso) >= 0 && at(iso) < 92);
  return (
    <div>
      <ol aria-label={label}>
        {quietCustomers(rows).map((customer) => {
          const dates = rows.filter((row) => row.customer_id === customer.customer_id).map((row) => row.date);
          const last = dates.at(-1) ?? isoDay(today);
          return (
            <Row key={customer.customer_id} name={customer.name} note={labels.every(Math.round(customer.usual_gap))}>
              <span
                className="relative block h-[3.75rem] border-b border-[#121212]"
                {...shape(customerShape(customer.customer_id))}
              >
                <span className="sr-only">{labels.days(customer.days)}</span>
                {dates.map((date) => (
                  <span
                    key={date}
                    aria-hidden="true"
                    className="absolute bottom-0 h-8 w-[3px] -translate-x-1/2 bg-[#121212]"
                    style={{ left: `${at(date)}%` }}
                  />
                ))}
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 h-[7px] bg-[var(--crm-mennige)]"
                  style={{ left: `calc(${at(last)}% + 5px)`, right: 0 }}
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-9 right-0 font-bold leading-5 whitespace-nowrap text-[var(--crm-mennige)]"
                >
                  {labels.days(customer.days)}
                </span>
              </span>
            </Row>
          );
        })}
      </ol>
      <div aria-hidden="true" className="crep-row border-0! py-0!">
        <span />
        <span className="relative block h-6 text-[0.9375rem] leading-6 text-[#4f4640]">
          {months.map((iso) => (
            <span
              key={iso}
              className="absolute top-0 border-l border-[#8b857f] pl-1 leading-5"
              style={{ left: `${at(iso)}%` }}
            >
              {shortMonth(iso, locale)}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}

/** The outline is the half-year before, the colour what is left of it. */
export function LessBars({
  rows,
  label,
  locale,
}: {
  readonly rows: readonly HalfYearCustomerRow[];
  readonly label: string;
  readonly locale: Locale;
}) {
  const { labels } = ASK_COPY[locale];
  const { box, on, bubble } = useTip();
  const most = Math.max(1, ...rows.map((row) => row.net_before));
  return (
    <div ref={box} className="relative">
      <ol aria-label={label}>
        {rows.map((row) => (
          <Row key={row.customer_id} name={row.name}>
            <span className="flex items-center gap-3">
              <span
                className="block h-9 flex-none border-[1.5px] border-[#8b857f]"
                style={{
                  width: `calc((100% - 6rem) * ${row.net_before / most})`,
                }}
                {...on(labels.fromTo(euro(row.net_before, locale), euro(row.net_after, locale)), row.name)}
              >
                <span
                  aria-hidden="true"
                  className="crep-mark -m-[1.5px] h-9 border-[1.5px] border-[#121212]"
                  style={{
                    width: `calc(${(row.net_after / row.net_before) * 100}% + 1.5px)`,
                  }}
                  {...shape(customerShape(row.customer_id))}
                />
              </span>
              <span className="font-bold whitespace-nowrap tabular-nums">
                <span aria-hidden="true">{signedEuro(row.net_after - row.net_before, locale)}</span>
                <span className="sr-only">{`${labels.before} ${euro(row.net_before, locale)}, ${labels.after} ${euro(row.net_after, locale)}`}</span>
              </span>
            </span>
          </Row>
        ))}
      </ol>
      <p aria-hidden="true" className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[0.9375rem] text-[#4f4640]">
        <span className="flex items-center gap-2">
          <span className="crep-mark h-4 w-6 border-[1.5px] border-[#121212]" />
          {labels.after}
        </span>
        <span className="flex items-center gap-2">
          <span className="h-4 w-6 border-[1.5px] border-[#8b857f]" />
          {labels.before}
        </span>
      </p>
      {bubble}
    </div>
  );
}

/** From one half-year to the next: the arrow shows where a group went. */
export function GroupArrows({
  rows,
  label,
  locale,
}: {
  readonly rows: readonly HalfYearGroupRow[];
  readonly label: string;
  readonly locale: Locale;
}) {
  const { box, on, bubble } = useTip();
  const { labels } = ASK_COPY[locale];
  const most = Math.max(1, ...rows.flatMap((row) => [row.net_before, row.net_after]));
  const step = axisStep(most);
  const top = Math.ceil(most / step) * step;
  const lines = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  return (
    <div ref={box} className="crep-arrows relative">
      <ol aria-label={label}>
        {rows.map((row, i) => {
          const change = row.net_after - row.net_before;
          const [from, to] = [(row.net_before / top) * 100, (row.net_after / top) * 100];
          return (
            <li
              key={row.product_group}
              className="crep-arrow-row"
              {...on(
                labels.fromTo(euro(row.net_before, locale), euro(row.net_after, locale)),
                GROUPS[locale][row.product_group].name,
              )}
            >
              <span className="font-headline text-lg font-semibold leading-tight">
                {GROUPS[locale][row.product_group].name}
              </span>
              <span aria-hidden="true" className="crep-arrow-track">
                {lines.map((line) => (
                  <span key={line} className="crep-arrow-line" style={{ left: `${(line / top) * 100}%` }} />
                ))}
                <span
                  className="crep-arrow"
                  data-main={i === 0 ? "" : undefined}
                  data-down={change < 0 ? "" : undefined}
                  style={{
                    left: `${Math.min(from, to)}%`,
                    width: `${Math.abs(to - from)}%`,
                  }}
                />
              </span>
              <span className={cx("text-right tabular-nums", i === 0 && "font-bold")}>
                <span aria-hidden="true">{signedEuro(change, locale)}</span>
                <span className="sr-only">{`${labels.before} ${euro(row.net_before, locale)}, ${labels.after} ${euro(row.net_after, locale)}`}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <div aria-hidden="true" className="crep-arrow-row py-0!">
        <span />
        <span className="relative block h-6 text-[0.9375rem] leading-6 text-[#4f4640]">
          {lines.map((line) => (
            <span
              key={line}
              className={cx(
                "absolute top-0 whitespace-nowrap",
                line === 0 ? "" : line === top ? "-translate-x-full" : "-translate-x-1/2",
              )}
              style={{ left: `${(line / top) * 100}%` }}
            >
              {line === top ? euro(line, locale) : plain(line, locale)}
            </span>
          ))}
        </span>
        <span />
      </div>
      {bubble}
    </div>
  );
}

const OPEN_STAGES = ["draft", "sent", "followed"] as const satisfies readonly OfferStage[];

/** Offers lie on each other like sheets, each as high as its amount. */
export function OfferStacks({
  rows,
  label,
  locale,
}: {
  readonly rows: readonly OpenOfferRow[];
  readonly label: string;
  readonly locale: Locale;
}) {
  const { box, on, bubble } = useTip();
  const { labels } = ASK_COPY[locale];
  const { stages } = APP_COPY[locale];
  return (
    <div ref={box} className="relative">
      <ol aria-label={label} className="grid grid-cols-3 gap-x-3 @min-[30rem]/crm-report:gap-x-5">
        {OPEN_STAGES.map((stage) => {
          const own = rows.filter((row) => row.stage === stage);
          return (
            <li key={stage} data-stage={stage} className="flex flex-col">
              <ol className="flex flex-1 flex-col justify-end gap-[3px]">
                {own.map((row) => (
                  <li
                    key={row.id}
                    className="crep-sheet"
                    data-waiting={isWaiting(row) ? "" : undefined}
                    style={{ "--k": row.net / 1000 } as CSSProperties}
                    {...shape(offerShape(row.id))}
                    {...on(euro(row.net, locale), `${row.name}, ${row.title}`)}
                  >
                    <span className="crep-sheet-name">{row.name}</span>
                    <span className="crep-sheet-net" data-small={row.net < 1300 ? "" : undefined}>
                      {euro(row.net, locale)}
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-[3px] border-t border-[#121212] pt-2 leading-snug">
                <span className="block font-headline text-lg font-semibold leading-tight">{stages[stage]}</span>
                <span className="block font-bold tabular-nums">
                  {euro(
                    sumOf(own, (row) => row.net),
                    locale,
                  )}
                </span>
                <span className="block text-[0.9375rem] text-[#4f4640]">{labels.offers(own.length)}</span>
              </p>
            </li>
          );
        })}
      </ol>
      {rows.some(isWaiting) ? (
        <p className="mt-4 flex items-center gap-2 text-[0.9375rem] text-[#4f4640]">
          <span aria-hidden="true" className="h-[7px] w-6 flex-none bg-[var(--crm-mennige)]" />
          {labels.waiting}
        </p>
      ) : null}
      {bubble}
    </div>
  );
}

/** Each won offer as a line from the day it went out to the day it became an order. */
export function OfferTimes({
  rows,
  label,
  locale,
}: {
  readonly rows: readonly OfferDaysRow[];
  readonly label: string;
  readonly locale: Locale;
}) {
  const { labels } = ASK_COPY[locale];
  const top = Math.max(28, Math.ceil(Math.max(...rows.map((row) => row.days)) / 7) * 7);
  const weeks = Array.from({ length: top / 7 + 1 }, (_, i) => i * 7);
  return (
    <div>
      <ol aria-label={label}>
        {rows.map((row) => (
          <Row key={row.id} name={row.name} note={row.title}>
            <span className="relative mr-16 block h-12">
              {weeks.map((week) => (
                <span
                  key={week}
                  aria-hidden="true"
                  className="absolute inset-y-[-0.75rem] border-l border-[var(--crm-grid)]"
                  style={{ left: `${(week / top) * 100}%` }}
                />
              ))}
              <span
                className="crep-time"
                style={{ width: `${(row.days / top) * 100}%` }}
                {...shape(offerShape(row.id))}
              />
              <span
                className="absolute top-1/2 -translate-y-1/2 bg-white px-1 font-bold whitespace-nowrap"
                style={{ left: `calc(${(row.days / top) * 100}% + 0.75rem)` }}
              >
                {labels.days(row.days)}
              </span>
            </span>
          </Row>
        ))}
      </ol>
      <div aria-hidden="true" className="crep-row border-0! py-0!">
        <span />
        <span className="relative mr-16 block h-6 text-[0.9375rem] leading-6 text-[#4f4640]">
          {weeks.map((week) => (
            <span key={week} className="absolute -translate-x-1/2" style={{ left: `${(week / top) * 100}%` }}>
              {week}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}
