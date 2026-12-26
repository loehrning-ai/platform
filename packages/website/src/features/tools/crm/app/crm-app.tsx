"use client";

import { useEffect, useMemo, useRef, type ComponentType } from "react";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import type { CrmData } from "../data/types";
import type { ViewId, ViewProps, WishId } from "../model";
import { AdsView } from "../report/ads-view";
import { AskView } from "../report/ask-view";
import { WeekView } from "../report/week-view";
import "./app.css";
import { APP_COPY } from "./app-copy";
import { CallsView } from "./calls-view";
import { CustomersView } from "./customers-view";
import { OffersView } from "./offers-view";
import { SheetView } from "./sheet-view";
import { withDecisions } from "./state";
import { WINDOW_SHAPE, changeShape, shape } from "./transition";
import { useAppState } from "./use-app-state";

export interface CrmAppProps {
  readonly data: CrmData;
  readonly wishes: ReadonlySet<WishId>;
  readonly view: ViewId;
  readonly onView: (view: ViewId) => void;
  readonly locale: Locale;
}

/** The wishes that bring a page into the app, in the order of the navigation. */
const PAGES: readonly (readonly [ViewId, readonly WishId[]])[] = [
  ["customers", ["list", "history"]],
  ["offers", ["board"]],
  ["calls", ["calls", "mail"]],
  ["ads", ["ads"]],
  ["week", ["week"]],
  ["ask", ["ask"]],
];

const REPORTS: Readonly<Partial<Record<ViewId, ComponentType<ViewProps>>>> = {
  ads: AdsView,
  week: WeekView,
  ask: AskView,
};

export function pagesFor(wishes: ReadonlySet<WishId>): readonly ViewId[] {
  if (wishes.size === 0) return ["sheet"];
  return [...PAGES.filter(([, needs]) => needs.some((id) => wishes.has(id))).map(([view]) => view), "sheet"];
}

/** The window of the example CRM. What the visitor does in it stays in memory. */
export function CrmApp({ data, wishes, view, onView, locale }: CrmAppProps) {
  const copy = APP_COPY[locale];
  const state = useAppState(data, wishes);
  const { answers, moves } = state;
  const current = useMemo(() => withDecisions(data, answers, moves), [data, answers, moves]);
  const pages = pagesFor(wishes);
  const page = pages.includes(view) ? view : (pages[0] ?? "sheet");

  const openCustomer = (customerId: string) =>
    changeShape(() => {
      state.openCustomer(customerId);
      onView("customers");
    });
  const Report = REPORTS[page];
  const report: ViewProps = { data: current, wishes, locale, onOpenCustomer: openCustomer };

  return (
    <section aria-label={copy.window} className="crm-window @container/win" data-page={page} {...shape(WINDOW_SHAPE)}>
      <TitleBar pages={pages} page={page} onPage={(next) => changeShape(() => onView(next))} locale={locale} />
      {page === "sheet" ? <SheetView locale={locale} /> : null}
      {page === "customers" ? (
        <CustomersView data={current} state={state} history={wishes.has("history")} locale={locale} />
      ) : null}
      {page === "offers" ? (
        <OffersView
          state={state}
          mail={wishes.has("mail")}
          onOpenMail={(customerId) =>
            changeShape(() => {
              state.setCallPane({ customerId });
              onView("calls");
            })
          }
          locale={locale}
        />
      ) : null}
      {page === "calls" ? (
        <CallsView
          data={current}
          state={state}
          slack={wishes.has("calls")}
          mail={wishes.has("mail")}
          onOpenCustomer={wishes.has("history") ? openCustomer : undefined}
          locale={locale}
        />
      ) : null}
      {Report ? (
        <div key={page} className="crm-scroll flex-1 px-5 pb-8 pt-5 @min-[44rem]/win:px-8 @min-[44rem]/win:pt-7">
          <Report {...report} />
        </div>
      ) : null}
    </section>
  );
}

function TitleBar({
  pages,
  page,
  onPage,
  locale,
}: {
  readonly pages: readonly ViewId[];
  readonly page: ViewId;
  readonly onPage: (view: ViewId) => void;
  readonly locale: Locale;
}) {
  const copy = APP_COPY[locale];
  const words = useRef<HTMLUListElement>(null);

  // A new page may start outside the visible part of the line on a phone.
  useEffect(() => {
    const line = words.current;
    const word = line?.querySelector<HTMLElement>("[aria-current=page]")?.parentElement;
    if (!line || !word) return;
    const left = word.offsetLeft - line.offsetLeft;
    if (left < line.scrollLeft || left + word.offsetWidth > line.scrollLeft + line.clientWidth) {
      line.scrollLeft = left - (line.clientWidth - word.offsetWidth) / 2;
    }
  }, [page, pages.length]);

  if (pages.length === 1) {
    return (
      <div className="flex h-12 flex-none items-center justify-between gap-4 border-b border-[#d4d4d4] px-4 text-[0.9375rem]">
        <span className="truncate font-bold">{copy.sheet.file}</span>
        <span className="flex-none text-[#4f4640]">{copy.sheet.program}</span>
      </div>
    );
  }
  return (
    <nav aria-label={copy.nav} className="flex h-14 flex-none items-stretch border-b border-[#121212]">
      <ul ref={words} className="crm-nav-words relative flex min-w-0 flex-1 items-stretch gap-6 overflow-x-auto px-5 @min-[44rem]/win:px-7">
        {pages.map((id) => (
          <li key={id} className={cx("flex flex-none", id === "sheet" && "@min-[44rem]/win:ml-auto")}>
            <button
              type="button"
              aria-current={id === page ? "page" : undefined}
              onClick={() => onPage(id)}
              className={cx(
                "cursor-pointer whitespace-nowrap border-y-[3px] border-t-transparent outline-offset-[-6px]!",
                id === page
                  ? "border-b-[#2747b5] font-bold"
                  : cx("border-b-transparent hover:border-b-[var(--crm-hair)]", id === "sheet" && "text-[#4f4640]"),
              )}
            >
              {copy.views[id]}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
