"use client";

import { useMemo } from "react";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import type { CrmData } from "../data/types";
import { APP_COPY } from "./app-copy";
import { callsToday, reasons, type Call } from "./calls";
import { DraftPane } from "./draft";
import { Split } from "./split";
import { wrongMerges } from "./state";
import { changeShape, customerShape, shape } from "./transition";
import type { AppState } from "./use-app-state";

/** How many calls the Slack message explains; the others are only named. */
const EXPLAINED = 3;

export function CallsView({
  data,
  state,
  slack,
  mail,
  onOpenCustomer,
  locale,
}: {
  readonly data: CrmData;
  readonly state: AppState;
  /** Whether the list also goes to Slack every morning. */
  readonly slack: boolean;
  readonly mail: boolean;
  readonly onOpenCustomer?: (customerId: string) => void;
  readonly locale: Locale;
}) {
  const copy = APP_COPY[locale].calls;
  const calls = useMemo(() => callsToday(data, locale), [data, locale]);
  const { callPane, released } = state;
  const wanted = typeof callPane === "object" ? callPane.customerId : null;
  const wrong = wrongMerges(state.answers)[0];
  const nameOf = (id: string) => state.original.customers.find((customer) => customer.id === id)?.name ?? "";
  const showSlack = slack && (callPane === "slack" || !mail);
  const open = !mail || showSlack ? null : (calls.find((call) => call.customerId === wanted) ?? calls[0] ?? null);

  return (
    <Split
      instead={open !== null && callPane !== "list"}
      paneKey={open ? `${open.customerId} ${released[open.customerId] ?? ""}` : "slack"}
      paneClass={cx(
        open && !released[open.customerId] ? "bg-[var(--crm-acid)]" : "bg-white",
        open && callPane === "list" && "@max-[44rem]/win:hidden",
      )}
      pane={
        showSlack ? (
          <SlackMessage calls={calls} mail={mail} locale={locale} />
        ) : open ? (
          <DraftPane
            key={open.customerId}
            call={open}
            data={data}
            state={state}
            onBack={() => changeShape(() => state.setCallPane("list"))}
            locale={locale}
          />
        ) : null
      }
      list={
        <>
          <header className="flex-none px-5 pt-5 @min-[42rem]/list:px-7">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#121212] pb-3">
              <h3 className="font-headline text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.01em]">{copy.title}</h3>
              <span className="tabular-nums text-[#4f4640]">{copy.count(calls.length)}</span>
            </div>
            {wrong ? (
              <div className="border-b border-[var(--crm-hair)] pb-1 pt-3 font-bold leading-[1.4]">
                <p className="text-[#b73a15]">{copy.missing(nameOf(wrong.lost), nameOf(wrong.kept))}</p>
                <button
                  type="button"
                  onClick={() => changeShape(() => state.split(wrong.question))}
                  className="min-h-11 cursor-pointer text-[#2747b5] underline decoration-1 underline-offset-[5px] hover:decoration-[3px]"
                >
                  {APP_COPY[locale].wrong.split}
                </button>
              </div>
            ) : null}
          </header>
          <ol className="crm-scroll-wide relative px-5 pb-3 @min-[42rem]/list:px-7 @min-[44rem]/win:flex-1">
            {calls.map((call) => (
              <li key={call.customerId} {...shape(customerShape(call.customerId))}>
                <CallRow
                  call={call}
                  opened={open?.customerId === call.customerId}
                  mail={mail}
                  released={released[call.customerId]}
                  onOpen={
                    mail
                      ? () => changeShape(() => state.setCallPane({ customerId: call.customerId }))
                      : onOpenCustomer && (() => onOpenCustomer(call.customerId))
                  }
                  locale={locale}
                />
              </li>
            ))}
            {calls.length === 0 ? <li className="pt-4">{copy.none}</li> : null}
          </ol>
          {mail && slack && !showSlack ? (
            <div className="flex-none border-t border-[#121212] px-5 @min-[42rem]/list:px-7">
              <button
                type="button"
                onClick={() => changeShape(() => state.setCallPane("slack"))}
                className="inline-flex min-h-12 cursor-pointer items-center font-bold text-[#2747b5] underline decoration-1 underline-offset-[5px] hover:decoration-[3px]"
              >
                {copy.showSlack}
              </button>
            </div>
          ) : null}
        </>
      }
    />
  );
}

function CallRow({
  call,
  opened,
  mail,
  released,
  onOpen,
  locale,
}: {
  readonly call: Call;
  readonly opened: boolean;
  readonly mail: boolean;
  readonly released?: string;
  readonly onOpen?: () => void;
  readonly locale: Locale;
}) {
  const copy = APP_COPY[locale].calls;
  const content = (
    <>
      <span className="block font-headline text-[1.1875rem] font-semibold leading-6">{call.name}</span>
      <span className="block text-[#4f4640]">{call.contact}</span>
      {reasons(call, locale).map((reason) => (
        <span key={reason} className="mt-1 block leading-[1.4] text-pretty">{reason}</span>
      ))}
      {mail ? (
        <span className="mt-1.5 flex items-center gap-2 text-[0.9375rem] font-bold">
          {released ? null : <span aria-hidden="true" className="crm-open-mark" />}
          {released ? copy.draftDone(released) : copy.draftOpen}
        </span>
      ) : null}
    </>
  );
  const row = "block w-full border-b border-[var(--crm-hair)] py-3 text-left";
  if (!onOpen) return <div className={row}>{content}</div>;
  return (
    <button
      type="button"
      aria-current={opened ? "true" : undefined}
      onClick={onOpen}
      className={cx(
        row,
        "cursor-pointer outline-offset-[-3px]! hover:bg-[#f3f2ee]",
        opened &&
          "@min-[44rem]/win:bg-[#d9ecf6]! @min-[44rem]/win:shadow-[-1.25rem_0_0_#d9ecf6,1.25rem_0_0_#d9ecf6]",
      )}
    >
      {content}
    </button>
  );
}

/** The message as Mehmet gets it, set in the look of this site. */
function SlackMessage({ calls, mail, locale }: { readonly calls: readonly Call[]; readonly mail: boolean; readonly locale: Locale }) {
  const copy = APP_COPY[locale].calls.slack;
  const first = calls.slice(0, EXPLAINED);
  const others = calls.slice(EXPLAINED);
  return (
    <section aria-labelledby="crm-slack" className="px-5 pb-6 pt-5 @min-[44rem]/win:px-8 @min-[44rem]/win:pt-7">
      <h3 id="crm-slack" className="font-sans font-normal text-[#4f4640]">{copy.place}</h3>
      <div className="mt-4 max-w-[46rem] border border-[#121212] px-5 py-5 @min-[44rem]/win:px-6">
        <p className="flex flex-wrap items-baseline gap-x-3">
          <span className="font-bold">{copy.from}</span>
          <span className="text-[0.9375rem] tabular-nums text-[#4f4640]">{copy.time}</span>
        </p>
        <p className="mt-2 leading-[1.5]">{copy.hello(calls.length)}</p>
        <ol className="mt-3 grid gap-3">
          {first.map((call, i) => (
            <li key={call.customerId} className="grid grid-cols-[1.5rem_minmax(0,1fr)] leading-[1.5]">
              <span className="tabular-nums">{i + 1}.</span>
              <span>
                <span className="font-bold">{call.name}</span>, {call.contact}. {reasons(call, locale).join(" ")}
              </span>
            </li>
          ))}
        </ol>
        {others.length > 0 ? (
          <p className="mt-3 leading-[1.5]">{copy.more(others.map(({ name }) => name))} {copy.end}</p>
        ) : null}
        {mail ? <p className="mt-3 leading-[1.5]">{copy.drafts}</p> : null}
      </div>
    </section>
  );
}
