"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { TEXT_LINK } from "@/components/site/text-layout";
import { SITE_BUTTON, SITE_H2, SITE_LINK } from "@/components/site/classes";
import {
  localizeHref,
  parseLocalePathname,
  type Locale,
} from "@/lib/i18n/locale";
import { FEEDBACK_COPY } from "@/lib/i18n/public-info-copy";
import { FEEDBACK_PAGE_COPY } from "@/features/feedback/feedback-copy";

type Category = "inhalt" | "technik" | "lernweg" | "sonstiges";
type Status = "idle" | "sending" | "success" | "error" | "rate-limit";

function feedbackContextPath(): string | undefined {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return undefined;
  }

  try {
    const referrer = new URL(document.referrer);
    const parsedPath = parseLocalePathname(referrer.pathname);
    if (
      referrer.origin === window.location.origin &&
      parsedPath.valid &&
      parsedPath.pathname !== "/feedback"
    ) {
      return referrer.pathname;
    }
  } catch {
    // Direct visits and privacy-restricted referrers intentionally have no
    // inferred content context.
  }

  return undefined;
}

function renderErrorWithMailto(text: string) {
  const [before, after = ""] = text.split("tim@loehrning.ai");
  return (
    <>
      {before}
      <a
        href="mailto:tim@loehrning.ai"
        className={TEXT_LINK}
      >
        tim@loehrning.ai
      </a>
      {after}
    </>
  );
}

export function FeedbackForm({ locale = "de" }: { readonly locale?: Locale }) {
  const copy = FEEDBACK_COPY[locale].form;
  const page = FEEDBACK_PAGE_COPY[locale];
  const [category, setCategory] = useState<Category>("inhalt");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [validationError, setValidationError] = useState<string | null>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  // The form and its focused button are gone once the message is stored.
  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const isValid = message.trim().length >= 10;
  const numberFormatter = new Intl.NumberFormat(
    locale === "de" ? "de-DE" : "en-GB",
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (status === "sending") return;

    if (!isValid) {
      setValidationError(copy.validationError);
      messageRef.current?.focus();
      return;
    }

    setValidationError(null);
    setStatus("sending");

    // The API remains an unprefixed machine endpoint. Only a same-origin
    // pathname is retained; query strings and fragments can carry private data.
    const contextUrl = feedbackContextPath();

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          message: message.trim(),
          contextUrl,
        }),
      });

      if (response.status === 429) {
        setStatus("rate-limit");
        return;
      }

      if (!response.ok) {
        setStatus("error");
        return;
      }

      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="border-t border-foreground pt-6"
      >
        <h2 ref={successRef} tabIndex={-1} className={`${SITE_H2} outline-none`}>
          {copy.successTitle}
        </h2>
        <p className="mt-4 max-w-[56ch] text-lg leading-relaxed">
          {copy.successBody}
        </p>
        <Link
          href={localizeHref("/neuigkeiten", locale)}
          className={`${SITE_LINK} mt-4 text-[1.0625rem]`}
        >
          {page.updates}
        </Link>
      </div>
    );
  }

  const requestError =
    status === "rate-limit"
      ? copy.rateLimitError
      : status === "error"
        ? copy.genericError
        : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-8" noValidate>
      <fieldset>
        <legend className="pb-3 text-lg font-bold">
          {copy.categoryLegend}
        </legend>
        <div className="border-b border-foreground">
          {copy.categories.map((item) => {
            const chosen = category === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setCategory(item.value)}
                aria-pressed={chosen}
                className={`flex min-h-12 w-full cursor-pointer items-center gap-3.5 border-t border-foreground py-3 text-left text-[1.0625rem] leading-snug outline-none hover:underline hover:underline-offset-4 focus-visible:outline-3 focus-visible:outline-solid focus-visible:-outline-offset-3 focus-visible:outline-foreground ${chosen ? "font-bold" : ""}`}
              >
                <span
                  aria-hidden="true"
                  className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-foreground"
                >
                  {chosen ? (
                    <span className="size-2.5 rounded-full bg-foreground" />
                  ) : null}
                </span>
                <span className="min-w-0 break-words">{item.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <label htmlFor="feedback-message" className="text-lg font-bold">
            {copy.messageLabel}
          </label>
          <span
            id="feedback-message-requirement"
            className="text-base text-muted-foreground"
          >
            {copy.requirement}
          </span>
        </div>
        <textarea
          ref={messageRef}
          id="feedback-message"
          name="message"
          autoComplete="off"
          value={message}
          onChange={(event) => {
            const nextMessage = event.target.value;
            setMessage(nextMessage);
            if (validationError && nextMessage.trim().length >= 10) {
              setValidationError(null);
            }
            if (status === "error" || status === "rate-limit") {
              setStatus("idle");
            }
          }}
          rows={7}
          maxLength={2000}
          required
          minLength={10}
          aria-invalid={Boolean(validationError)}
          aria-describedby={
            validationError
              ? "feedback-message-requirement feedback-message-error feedback-message-count"
              : "feedback-message-requirement feedback-message-count"
          }
          placeholder={copy.placeholder}
          className="mt-3 block w-full resize-y rounded-md border border-foreground bg-white px-4 py-3 text-lg leading-relaxed outline-none placeholder:text-muted focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground aria-invalid:border-2 aria-invalid:border-destructive"
        />
        {validationError ? (
          <p
            id="feedback-message-error"
            role="alert"
            className="mt-3 text-[1.0625rem] font-bold text-destructive"
          >
            {validationError}
          </p>
        ) : null}
        <p
          id="feedback-message-count"
          className="mt-2 text-right text-[0.9375rem] tabular-nums text-muted-foreground"
        >
          {numberFormatter.format(message.length)} /{" "}
          {numberFormatter.format(2000)}
        </p>
        <p className="mt-2 max-w-[56ch] text-pretty text-[1.0625rem] leading-relaxed">
          {page.keepOut}
        </p>
      </div>

      {requestError ? (
        <p
          role="alert"
          aria-live="polite"
          className="max-w-[56ch] text-[1.0625rem] font-bold leading-relaxed text-destructive"
        >
          {renderErrorWithMailto(requestError)}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status === "sending"}
        className={`${SITE_BUTTON} disabled:cursor-default disabled:opacity-60`}
      >
        {status === "sending" ? copy.sending : copy.submit}
      </button>
    </form>
  );
}
