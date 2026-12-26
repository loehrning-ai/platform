"use client";

import { useMemo } from "react";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import type { CrmData } from "../data/types";
import { QUERIES, isQuiet } from "../queries";
import { APP_COPY } from "./app-copy";
import { ago, every } from "./calls";
import { euro } from "./format";
import { MailAddress } from "./mail-address";
import { OrderRhythm } from "./order-rhythm";
import { customerShape, spareShape } from "./transition";

const OWNERS: Readonly<Record<string, string>> = { Jana: "Jana Reuter", Mehmet: "Mehmet Aydin" };

export function CustomerDetail({
  customerId,
  data,
  onBack,
  locale,
}: {
  readonly customerId: string;
  readonly data: CrmData;
  readonly onBack: () => void;
  readonly locale: Locale;
}) {
  const copy = APP_COPY[locale].detail;
  const row = useMemo(() => QUERIES.customers.run(data).find(({ id }) => id === customerId), [data, customerId]);
  const orders = useMemo(() => data.orders.filter((order) => order.customerId === customerId), [data, customerId]);
  const offers = useMemo(
    () => QUERIES.offers.run(data, { locale }).filter((offer) => offer.customer_id === customerId),
    [data, customerId, locale],
  );
  if (!row) return null;
  const quiet = isQuiet(row);

  return (
    <article aria-labelledby="crm-customer" className="@container/pane max-w-[60rem] px-5 pb-8 pt-3 @min-[44rem]/win:px-8 @min-[44rem]/win:pt-7">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-11 cursor-pointer items-center font-bold text-[#2747b5] underline decoration-1 underline-offset-[5px] hover:decoration-[3px] @min-[44rem]/win:hidden"
      >
        {copy.back}
      </button>
      <div {...spareShape(customerShape(row.id))}>
        <h3 id="crm-customer" className="font-headline text-[2rem] font-semibold leading-[1.08] tracking-[-0.012em] text-balance @min-[44rem]/win:text-[2.375rem]">
          {row.name}
        </h3>
        <p className="mt-2 leading-6 text-[#4f4640]">
          {copy.kind[row.kind]}, {row.city}. {row.contact}, {copy.care(OWNERS[row.owner] ?? row.owner)}.
          <br />
          <MailAddress address={row.email} />
        </p>
      </div>

      {row.days_since !== null ? (
        <p className="mt-6 font-headline text-[1.375rem] font-semibold leading-[1.25] tracking-[-0.005em] text-balance">
          <span className={cx("block", quiet && "text-[#b73a15]")}>{copy.last(ago(row.days_since, locale))}</span>
          {row.usual_gap !== null ? <span className="block">{copy.usual(every(row.usual_gap, locale))}</span> : null}
        </p>
      ) : (
        <p className="mt-6">{copy.noOrders}</p>
      )}

      {row.orders > 0 ? (
        <div className="mt-5">
          <OrderRhythm orders={orders} quiet={quiet} locale={locale} />
          <p className="mt-3 tabular-nums text-[#4f4640]">
            {copy.year(row.orders, euro(row.net, locale))}. {copy.pick}
          </p>
        </div>
      ) : null}

      <h4 className="mt-7 border-b border-[#121212] pb-2 font-headline text-[1.375rem] font-semibold">{copy.offers}</h4>
      {offers.length === 0 ? (
        <p className="pt-3">{copy.noOffers}</p>
      ) : (
        <ul>
          {offers.map((offer) => (
            <li
              key={offer.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 border-b border-[var(--crm-hair)] py-3 leading-6"
            >
              <span className="font-bold">{offer.title}</span>
              <span className="text-right font-bold tabular-nums">{euro(offer.net, locale)}</span>
              <span className="col-span-2 text-[#4f4640]">
                {APP_COPY[locale].stages[offer.stage]}, {copy.contact(ago(offer.days, locale))}. {offer.id}
              </span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
