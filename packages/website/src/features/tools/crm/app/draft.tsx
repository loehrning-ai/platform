"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { SITE_BUTTON, SITE_BUTTON_QUIET } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { TODAY, type CrmData } from "../data/types";
import { APP_COPY } from "./app-copy";
import { SENDER, draft, type Call } from "./calls";
import { day } from "./format";
import { MailAddress } from "./mail-address";
import { changeShape, customerShape, spareShape } from "./transition";
import type { AppState } from "./use-app-state";

/** The prepared mail. The ground is acid until a person has approved it. */
export function DraftPane({
  call,
  data,
  state,
  onBack,
  locale,
}: {
  readonly call: Call;
  readonly data: CrmData;
  readonly state: AppState;
  readonly onBack: () => void;
  readonly locale: Locale;
}) {
  const copy = APP_COPY[locale];
  const suggestion = useMemo(() => draft(call, data, locale), [call, data, locale]);
  const mail = state.edits[call.customerId] ?? suggestion;
  const time = state.released[call.customerId];
  const [editing, setEditing] = useState(false);
  const text = useRef<HTMLTextAreaElement>(null);
  const isChanged = mail.subject !== suggestion.subject || mail.text !== suggestion.text;
  const set = (change: Partial<{ subject: string; text: string }>) =>
    state.edit(call.customerId, { subject: mail.subject, text: mail.text, ...change });

  // As high as the letter: field-sizing does the same where the browser knows it.
  useLayoutEffect(() => {
    const field = text.current;
    if (!field) return;
    field.style.height = "0px";
    field.style.height = `${field.scrollHeight + 2}px`;
  }, [mail.text, editing]);

  const field = cx(
    "block w-full resize-none bg-transparent leading-[1.5] outline-none",
    editing ? "border-b border-[#2747b5] focus-visible:border-b-[3px]" : "border-b border-transparent",
  );

  return (
    <section aria-labelledby="crm-draft" className={cx("min-h-full px-5 pt-3 @min-[44rem]/win:px-8 @min-[44rem]/win:pt-7", time ? "bg-white" : "bg-[var(--crm-acid)]")}>
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-11 cursor-pointer items-center font-bold underline decoration-1 underline-offset-[5px] hover:decoration-[3px] @min-[44rem]/win:hidden"
      >
        {copy.calls.back}
      </button>
      <h3 id="crm-draft" className="font-bold">
        {time ? copy.draft.released : copy.draft.title}
      </h3>
      {time ? (
        <p className="mt-1 leading-6">
          {copy.draft.log(SENDER, day(TODAY, locale, true), time)}. {copy.draft.notSent}
        </p>
      ) : null}
      <div className="mt-4 max-w-[46rem] border border-[#121212] bg-white px-5 py-4 @min-[44rem]/win:px-6 @min-[44rem]/win:py-5">
        <dl
          className="grid gap-x-4 gap-y-1 border-b border-[var(--crm-hair)] pb-3 @min-[21rem]/win:grid-cols-[auto_minmax(0,1fr)]"
          {...spareShape(customerShape(call.customerId))}
        >
          <dt className="text-[#4f4640]">{copy.draft.to}</dt>
          <dd>
            <MailAddress address={suggestion.to} />
          </dd>
          <dt className="text-[#4f4640]">{copy.draft.subject}</dt>
          <dd className="font-bold">
            {editing ? (
              <input
                value={mail.subject}
                aria-label={copy.draft.subject}
                onChange={(event) => set({ subject: event.target.value })}
                className={field}
              />
            ) : (
              mail.subject
            )}
          </dd>
        </dl>
        {editing ? (
          <textarea
            ref={text}
            value={mail.text}
            aria-label={copy.draft.text}
            onChange={(event) => set({ text: event.target.value })}
            className={cx(field, "mt-3 overflow-hidden")}
          />
        ) : (
          <p className="mt-3 whitespace-pre-line border-b border-transparent leading-[1.5]">{mail.text}</p>
        )}
      </div>
      <div className="crm-actions flex flex-wrap items-center gap-3 py-5">
        {time ? (
          <button
            type="button"
            className={SITE_BUTTON_QUIET}
            onClick={() => changeShape(() => state.takeBack(call.customerId))}
          >
            {copy.draft.takeBack}
          </button>
        ) : (
          <>
            <button
              type="button"
              className={SITE_BUTTON}
              onClick={() =>
                changeShape(() => {
                  setEditing(false);
                  state.release(call.customerId);
                })
              }
            >
              {copy.draft.approve}
            </button>
            <button
              type="button"
              className={SITE_BUTTON_QUIET}
              onClick={() => {
                setEditing(!editing);
                if (!editing) requestAnimationFrame(() => text.current?.focus());
              }}
            >
              {editing ? copy.draft.done : copy.draft.change}
            </button>
            {isChanged ? (
              <button
                type="button"
                className="inline-flex min-h-12 cursor-pointer items-center px-2 font-bold underline decoration-1 underline-offset-[5px] hover:decoration-[3px]"
                onClick={() => state.edit(call.customerId, null)}
              >
                {copy.draft.reset}
              </button>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
