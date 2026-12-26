import type { Locale } from "@/lib/i18n/locale";
import { cn } from "@/lib/utils";

import type { Grade, MailAnswer } from "../data/mails";

const COPY = {
  de: { r: "richtig", o: "offen", w: "falsch", m: "keine Antwort", empty: "Trägt nichts ein und lässt die Mail liegen.", noAmount: "Menge offen", noArticle: "Artikel offen", said: "Claudes Begründung" },
  en: { r: "right", o: "left open", w: "wrong", m: "no answer", empty: "Enters nothing and leaves the email.", noAmount: "amount open", noArticle: "product open", said: "Claude’s reason (it answered in German)" },
} as const;

/** The mark of an answer: the same three signs as on the slips. */
export function Mark({ grade, locale }: { readonly grade: Grade; readonly locale: Locale }) {
  return (
    <span className="inline-flex items-center gap-2 font-bold">
      <svg aria-hidden="true" viewBox="0 0 18 24" className="h-6 w-[1.125rem] shrink-0">
        <rect x="0.5" y="0.5" width="17" height="23" fill={grade === "w" ? "#b73a15" : grade === "o" ? "#ffb81f" : "#ffffff"} stroke="#121212" strokeOpacity="0.5" />
        {grade === "r" && <path d="M4 12.5 7.6 16.5 14 8" fill="none" stroke="#2747b5" strokeWidth="2.4" />}
        {grade === "w" && <path d="M5 8l8 8M13 8l-8 8" fill="none" stroke="#ffffff" strokeWidth="2.4" />}
        {grade === "o" && <path d="M6 8.5C6 5 12.5 5 12.3 8.8c-.1 2-3.3 2.2-3.3 4.7M9 17v.6" fill="none" stroke="#121212" strokeWidth="2.2" />}
      </svg>
      {COPY[locale][grade]}
    </span>
  );
}

/** What Claude wrote for one mail in one of the four runs. */
export function AnswerOfClaude({ answer, locale, className }: { readonly answer: MailAnswer; readonly locale: Locale; readonly className?: string }) {
  const copy = COPY[locale];
  return (
    <div className={cn("text-[1.0625rem] leading-normal", className)}>
      <Mark grade={answer.grade} locale={locale} />
      {answer.lines.length > 0 ? (
        <ul className="mt-2 space-y-1">
          {answer.lines.map((line, order) => (
            <li key={order} className="tabular-nums">
              {line.amount === null ? copy.noAmount : `${line.amount} ×`} {line.sku === null ? copy.noArticle : `${line.sku} ${line.name}`}
            </li>
          ))}
        </ul>
      ) : answer.grade === "m" || answer.reason ? null : (
        <p className="mt-2">{copy.empty}</p>
      )}
      {answer.reason ? (
        <p className="mt-2 max-w-[52ch]">
          {locale === "en" ? <span className="block">{copy.said}:</span> : <span className="sr-only">{copy.said}: </span>}
          <q lang="de">{answer.reason}</q>
        </p>
      ) : null}
    </div>
  );
}
