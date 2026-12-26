"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { day, euro } from "../app/format";
import type { AdPlatform } from "../data/types";
import type { ViewProps } from "../model";
import { QUERIES } from "../queries";
import { adsFacts, type AdsFacts, type Campaign } from "./facts";
import { Behind, DataTable, REPORT_PART, REPORT_TITLE, ReadLine, Rich, SourceLink, Sql, useTip } from "./parts";
import { REPORT_COPY } from "./report-copy";
import { PLATFORMS } from "./words";
import "./report.css";

type Mode = "claimed" | "booked";

const SLIP: Readonly<Record<AdPlatform, string>> = {
  google: "var(--crm-sky)",
  meta: "var(--crm-apricot)",
};
/** Long enough to see the full sheets before most of them turn empty. */
const FIRST_LOOK_MS = 1100;

export function AdsView({ data, locale }: ViewProps) {
  const copy = REPORT_COPY[locale].ads;
  const facts = useMemo(() => adsFacts(data, locale), [data, locale]);
  const brand = facts.platforms.flatMap((platform) => platform.campaigns).find((row) => row.campaign_id === "g-brand");

  return (
    <div className="crm-report">
      <h3 className={REPORT_TITLE}>{copy.title}</h3>
      <p className="mt-2 max-w-[44rem] text-lg leading-snug text-pretty">
        <Rich text={copy.answer(facts)} />
      </p>
      <Slips facts={facts} locale={locale} />
      <div className="mt-10">
        <CampaignTable facts={facts} locale={locale} />
      </div>

      <div className="mt-10 grid gap-x-10 gap-y-8 @min-[40rem]/crm-report:grid-cols-2">
        <section>
          <h4 className={REPORT_PART}>{copy.whyTitle}</h4>
          {copy.why.map(({ text, source }) => (
            <p key={source.href} className="mt-2 text-pretty">
              {text} <SourceLink source={source} />
            </p>
          ))}
        </section>
        <section>
          <h4 className={REPORT_PART}>{copy.limitTitle}</h4>
          <p className="mt-2 text-pretty">{copy.known(facts, brand)}</p>
          <p className="mt-2 text-pretty">{copy.limit}</p>
        </section>
      </div>

      <section className="mt-10 bg-[var(--crm-acid)] p-5 @min-[40rem]/crm-report:p-7">
        <h4 className={REPORT_PART}>{copy.planTitle}</h4>
        <ol className="mt-3 border-t border-[#121212]">
          {copy.plan(facts).map(({ title, text }) => (
            <li
              key={title}
              className="gap-x-8 border-b border-[#121212] py-3 last:border-b-0 last:pb-0 @min-[40rem]/crm-report:grid @min-[40rem]/crm-report:grid-cols-2"
            >
              <p className="font-bold text-pretty">{title}</p>
              <p className="text-pretty">{text}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="mt-6">
        <h4 className={REPORT_PART}>{copy.personTitle}</h4>
        <p className="mt-2 max-w-[44rem] text-pretty">{copy.person}</p>
        <p className="mt-2 max-w-[44rem] text-pretty">
          {copy.google.text} <SourceLink source={copy.google.source} />
        </p>
      </section>

      <div className="mt-6 border-t border-[#121212] pt-2">
        <Behind label={copy.evidence}>
          <p className="mb-4 max-w-[44rem] text-pretty">{copy.evidenceRule}</p>
          <DataTable
            caption={copy.evidence}
            hideCaption
            rowKey={(row) => row.id}
            rows={facts.platforms.flatMap(({ campaigns }) =>
              campaigns.flatMap((row) => row.booked.map((order) => ({ ...order, campaign: row.name }))),
            )}
            columns={[
              { label: copy.order.customer, value: (row) => row.name },
              { label: copy.order.date, value: (row) => day(row.date, locale) },
              {
                label: copy.order.campaign,
                value: (row) => row.campaign,
                text: true,
              },
              { label: copy.order.net, value: (row) => euro(row.net, locale) },
            ]}
          />
          <p className="my-4 text-[#4f4640]">
            <ReadLine query={QUERIES.ads} data={data} locale={locale} />
          </p>
          <Sql query={QUERIES.ads} />
        </Behind>
      </div>
    </div>
  );
}

/** Every claimed order is a sheet of paper. The ones without an order in the books turn empty. */
function Slips({ facts, locale }: { readonly facts: AdsFacts; readonly locale: Locale }) {
  const copy = REPORT_COPY[locale].ads;
  const [mode, setMode] = useState<Mode>("claimed");
  const [touched, setTouched] = useState(false);
  const { box, on, bubble } = useTip();

  useEffect(() => {
    if (touched) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setMode("booked"), still ? 0 : FIRST_LOOK_MS);
    return () => window.clearTimeout(timer);
  }, [touched]);

  const slots = Math.max(...facts.platforms.flatMap(({ campaigns }) => campaigns.map((row) => row.claimed_orders)));
  const press = (next: Mode) => {
    setTouched(true);
    setMode(next);
  };
  let line = 0;

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b border-[#121212] pb-4">
        <p className="flex min-w-0 items-end gap-4" aria-live={touched ? "polite" : "off"}>
          <span className="min-w-[2ch] font-headline text-[4.5rem] font-semibold leading-[0.82] tracking-[-0.03em]">
            {mode === "claimed" ? facts.claimed : facts.booked}
          </span>
          <span className="max-w-[19rem] leading-snug text-pretty">
            {mode === "claimed" ? copy.allClaimed : copy.allBooked(facts.claimed)}
          </span>
        </p>
        <div role="group" aria-label={copy.mode} className="flex">
          {(["claimed", "booked"] as const).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              onClick={() => press(id)}
              className={cx(
                "min-h-11 cursor-pointer border border-[#2747b5] px-4 font-bold outline-none first:rounded-l-md last:-ml-px last:rounded-r-md focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#2747b5]",
                mode === id ? "bg-[#2747b5] text-white" : "bg-white text-[#2747b5] hover:bg-[#2747b5]/8",
              )}
            >
              {copy[id]}
            </button>
          ))}
        </div>
      </div>

      <div ref={box} className="relative">
        {facts.platforms.map((platform) => (
          <section key={platform.id} aria-label={PLATFORMS[platform.id]} className="pt-4">
            <h4 className="font-bold">{PLATFORMS[platform.id]}</h4>
            {platform.campaigns.map((row) => (
              <CampaignSlips
                key={row.campaign_id}
                row={row}
                slots={slots}
                empty={mode === "booked"}
                delay={90 * line++}
                color={SLIP[platform.id]}
                tip={on}
                locale={locale}
              />
            ))}
          </section>
        ))}
        {bubble}
      </div>
      <Legend mode={mode} locale={locale} />
    </div>
  );
}

function CampaignSlips({
  row,
  slots,
  empty,
  delay,
  color,
  tip,
  locale,
}: {
  readonly row: Campaign;
  readonly slots: number;
  readonly empty: boolean;
  readonly delay: number;
  readonly color: string;
  readonly tip: ReturnType<typeof useTip>["on"];
  readonly locale: Locale;
}) {
  const copy = REPORT_COPY[locale].ads;
  const text = empty ? copy.ofClaimed(row.booked_orders, row.claimed_orders) : String(row.claimed_orders);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 py-1.5 @min-[40rem]/crm-report:grid-cols-[13.5rem_minmax(0,1fr)_5rem]">
      <p className="leading-tight">
        <span className="block font-headline text-lg font-semibold leading-tight">{row.name}</span>
        <span className="block text-[0.9375rem] text-[#4f4640]">{copy.spent(euro(row.cost, locale))}</span>
      </p>
      <p className="text-right font-bold tabular-nums @min-[40rem]/crm-report:order-3">{text}</p>
      <div
        aria-hidden="true"
        className="crep-slip-row col-span-2 @min-[40rem]/crm-report:order-2 @min-[40rem]/crm-report:col-span-1"
        style={{ "--slots": slots, "--slip": color } as CSSProperties}
      >
        {Array.from({ length: row.claimed_orders }, (_, i) => {
          const order = row.booked[i];
          return (
            <span
              key={i}
              className="crep-order"
              data-empty={empty && !order ? "" : undefined}
              style={{ "--wait": `${delay + i * 22}ms` } as CSSProperties}
              {...(order
                ? tip(euro(order.net, locale), `${order.name}, ${day(order.date, locale)}`)
                : tip(copy.claimed, copy.slipOpen))}
            />
          );
        })}
      </div>
    </div>
  );
}

/** Both wordings keep their place, so nothing below moves when the sheets change. */
function Legend({ mode, locale }: { readonly mode: Mode; readonly locale: Locale }) {
  const copy = REPORT_COPY[locale].ads;
  const claimed = mode === "claimed";
  return (
    <ul className="mt-4 grid gap-x-10 gap-y-2 text-[0.9375rem] leading-snug text-[#4f4640] @min-[40rem]/crm-report:grid-cols-2">
      <li className="flex gap-3">
        <span aria-hidden="true" className="flex h-5 flex-none gap-1">
          <span className="crep-order h-5" style={{ "--slip": SLIP.google } as CSSProperties} />
          <span className="crep-order h-5" style={{ "--slip": SLIP.meta } as CSSProperties} />
        </span>
        <span className="grid *:[grid-area:1/1]">
          <span className={cx(!claimed && "invisible")}>{copy.legendClaimed}</span>
          <span className={cx(claimed && "invisible")}>{copy.legendBooked}</span>
        </span>
      </li>
      <li className={cx("flex gap-3", claimed && "invisible")}>
        <span aria-hidden="true" className="crep-order h-5 flex-none" data-empty="" />
        {copy.legendOpen}
      </li>
    </ul>
  );
}

/** More than twice the average of all campaigns. */
const isDear = (row: Campaign, facts: AdsFacts) =>
  facts.booked > 0 && (row.perOrder === null || row.perOrder > (2 * facts.cost) / facts.booked);

function CampaignTable({ facts, locale }: { readonly facts: AdsFacts; readonly locale: Locale }) {
  const copy = REPORT_COPY[locale].ads.table;
  const two = (orders: number, net: number) => (
    <>
      <span className="block">{orders}</span>
      <span className="block text-[0.9375rem] text-[#4f4640]">{euro(net, locale)}</span>
    </>
  );
  return (
    <DataTable
      caption={copy.caption}
      rows={facts.platforms.flatMap((platform) => platform.campaigns)}
      rowKey={(row) => row.campaign_id}
      columns={[
        {
          label: copy.campaign,
          value: (row) => (
            <>
              <span className="font-bold">{row.name}</span>{" "}
              <span className="block text-[0.9375rem] text-[#4f4640]">{PLATFORMS[row.platform]}</span>
            </>
          ),
        },
        { label: copy.cost, value: (row) => euro(row.cost, locale) },
        {
          label: copy.claimed,
          value: (row) => two(row.claimed_orders, row.claimed_net),
        },
        {
          label: copy.booked,
          value: (row) => two(row.booked_orders, row.booked_net),
        },
        {
          label: copy.each,
          value: (row) => (
            <span className={cx("font-bold", isDear(row, facts) && "text-[var(--crm-mennige)]")}>
              {row.perOrder === null ? copy.none : euro(row.perOrder, locale)}
            </span>
          ),
        },
      ]}
    />
  );
}
