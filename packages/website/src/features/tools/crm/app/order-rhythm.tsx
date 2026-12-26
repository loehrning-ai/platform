"use client";

import { useMemo, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { dayNumber, isoDay } from "../data/speichenhof";
import { TODAY, type Order } from "../data/types";
import { lastMonths } from "../queries";
import { APP_COPY } from "./app-copy";
import { GROUP_WORDS } from "./calls";
import { day, euro, shortMonth } from "./format";

/** The largest order fills this share of the height, so that the reading above it stays free. */
const TOP = 0.92;

interface Bar {
  readonly order: Order;
  /** Position between the first and the last day shown, 0 to 1. */
  readonly at: number;
  readonly height: number;
}

/**
 * Twelve months of orders on one line: every order is a stroke at its day, as
 * high as its amount. A regular customer looks like a fence, and a customer
 * who stays away leaves a gap at the right end, marked in Mennige.
 */
export function OrderRhythm({
  orders,
  quiet,
  locale,
}: {
  readonly orders: readonly Order[];
  readonly quiet: boolean;
  readonly locale: Locale;
}) {
  const copy = APP_COPY[locale].detail;
  const months = useMemo(() => lastMonths(12), []);
  const from = dayNumber(`${months[0]}-01`);
  const to = dayNumber(TODAY);
  const bars = useMemo<readonly Bar[]>(() => {
    const most = Math.max(1, ...orders.map((order) => order.net));
    return orders
      .filter((order) => dayNumber(order.date) >= from)
      .map((order) => ({
        order,
        at: (dayNumber(order.date) - from) / (to - from),
        height: Math.max(0.06, order.net / most) * TOP,
      }));
  }, [orders, from, to]);
  const [picked, setPicked] = useState<number | null>(null);
  const last = bars.at(-1);
  const current = Math.min(picked ?? bars.length - 1, bars.length - 1);
  const bar = bars[current];
  if (!last || !bar) return null;

  const read = ({ order }: Bar) =>
    `${day(order.date, locale, true)}: ${euro(order.net, locale)}, ${GROUP_WORDS[locale][order.group]}, ${copy.channel[order.channel]}`;
  const nearest = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const at = (event.clientX - box.left) / box.width;
    let best = 0;
    bars.forEach((candidate, i) => {
      if (Math.abs(candidate.at - at) < Math.abs((bars[best] as Bar).at - at)) best = i;
    });
    setPicked(best);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const next = {
      ArrowLeft: current - 1,
      ArrowDown: current - 1,
      ArrowRight: current + 1,
      ArrowUp: current + 1,
      Home: 0,
      End: bars.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setPicked(Math.min(bars.length - 1, Math.max(0, next)));
  };
  const silence = dayNumber(TODAY) - dayNumber(last.order.date);

  return (
    <div>
      <p className="min-h-6 leading-6 tabular-nums" aria-hidden="true">
        <span className="font-bold">{day(bar.order.date, locale)}</span>, {euro(bar.order.net, locale)},{" "}
        {GROUP_WORDS[locale][bar.order.group]}, {copy.channel[bar.order.channel]}
      </p>
      <div
        role="slider"
        tabIndex={0}
        aria-label={copy.chart}
        aria-valuemin={1}
        aria-valuemax={bars.length}
        aria-valuenow={current + 1}
        aria-valuetext={read(bar)}
        onPointerMove={nearest}
        onPointerDown={nearest}
        onKeyDown={onKeyDown}
        className="relative mt-2 h-[8.5rem] cursor-crosshair touch-pan-y border-b border-[#121212]"
      >
        {bars.map(({ order, at, height }, i) => (
          <span
            key={order.id}
            aria-hidden="true"
            className={cx("absolute bottom-0 w-[3px] -translate-x-1/2", i === current ? "bg-[#2747b5] w-[7px]!" : "bg-[#121212]")}
            style={{ left: `${at * 100}%`, height: `${height * 100}%` }}
          />
        ))}
        {quiet ? (
          <span
            aria-hidden="true"
            className="@container/gap absolute bottom-0 flex h-9 items-start justify-center border-x-0 border-b-[7px] border-[#b73a15] whitespace-nowrap text-[0.9375rem] font-bold leading-5 text-[#b73a15]"
            style={{ left: `calc(${last.at * 100}% + 7px)`, right: 0 }}
          >
            <span className="hidden min-w-max @min-[3rem]/gap:block">{copy.silence(silence)}</span>
          </span>
        ) : null}
      </div>
      <div aria-hidden="true" className="relative mt-1.5 h-5 text-[0.9375rem] leading-5 text-[#4f4640]">
        {/* The current month has just begun; its name would hang over the edge. */}
        {months.slice(0, -1).map((month, i) => (
          <span
            key={month}
            className={cx("absolute", i % 2 === 1 && "@max-[30rem]/pane:hidden")}
            style={{ left: `${((dayNumber(`${month}-01`) - from) / (to - from)) * 100}%` }}
          >
            {shortMonth(isoDay(dayNumber(`${month}-01`)), locale)}
          </span>
        ))}
      </div>
    </div>
  );
}
