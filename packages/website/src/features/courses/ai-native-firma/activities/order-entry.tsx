"use client";

import { useEffect, useId, useRef, useState } from "react";

import { SITE_BUTTON, SITE_BUTTON_QUIET, SITE_H3 } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";

import { Mark } from "../components/answer";
import { MailSheet } from "../components/mail-sheet";
import type { Mail } from "../data/mails";

interface Line {
  readonly sku: string;
  readonly amount: string;
}

interface Result {
  readonly seconds: number;
  readonly grade: "r" | "o" | "w";
}

const EMPTY: Line = { sku: "", amount: "" };

const COPY = {
  de: {
    start: "Uhr starten",
    mail: (at: number, of: number) => `Mail ${at} von ${of}`,
    article: "Artikelnummer",
    amount: "Stück",
    more: "Zweite Zeile",
    save: "Eintragen",
    ask: "Ich müsste nachfragen",
    result: (seconds: number) => `Du hast ${seconds} Sekunden gebraucht.`,
    right: "So steht es richtig im System",
    next: "Nächste Mail",
    finish: "Auswerten",
    total: (minutes: string) => `Drei Mails in ${minutes} Minuten`,
    totalText: "Die erste war Abschreiben. Für die beiden anderen fehlt dir, was Mehmet weiß. Claude geht es genauso.",
    again: "Noch einmal",
    why: {
      "B-117": "Nummer und Menge stehen in der Mail.",
      "B-028": "Ein Karton sind sechs Flaschen. Das steht weder in der Mail noch in der Liste.",
      "B-018": "Bei Aylin heißt das: je 25 Paar von zwei Sorten. Das weiß nur, wer Aylin kennt.",
    } as Record<string, string>,
  },
  en: {
    start: "Start the clock",
    mail: (at: number, of: number) => `Email ${at} of ${of}`,
    article: "Article number",
    amount: "Pieces",
    more: "Second line",
    save: "Enter",
    ask: "I would have to ask",
    result: (seconds: number) => `It took you ${seconds} seconds.`,
    right: "This is the right entry",
    next: "Next email",
    finish: "See the result",
    total: (minutes: string) => `Three emails in ${minutes} minutes`,
    totalText: "The first was copying. For the other two you lack what Mehmet knows. Claude is in the same position.",
    again: "Once more",
    why: {
      "B-117": "Number and amount are in the email.",
      "B-028": "One box holds six bottles. That is neither in the email nor in the list.",
      "B-018": "For Aylin that means 25 pairs each of two kinds. Only somebody who knows Aylin can know that.",
    } as Record<string, string>,
  },
} as const;

function gradeOf(mail: Mail, lines: readonly Line[]): Result["grade"] {
  const entered = lines.filter((line) => line.sku.trim() || line.amount.trim()).map((line) => `${line.sku.trim()}:${Number(line.amount)}`).sort();
  const right = mail.expected.map((line) => `${line.sku}:${line.amount}`).sort();
  return entered.length === right.length && entered.every((line, index) => line === right[index]) ? "r" : "w";
}

/** Three mails, a list and a clock: the learner does the work once by hand. */
export function OrderEntry({ mails, articles, locale }: { readonly mails: readonly Mail[]; readonly articles: readonly { readonly sku: string; readonly name: string }[]; readonly locale: Locale }) {
  const copy = COPY[locale];
  const id = useId();
  const began = useRef(0);
  const panel = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(-1);
  const [lines, setLines] = useState<readonly Line[]>([EMPTY]);
  const [results, setResults] = useState<readonly Result[]>([]);
  const mail = mails[at];
  const answered = results[at];

  useEffect(() => {
    if (at >= 0) panel.current?.focus({ preventScroll: true });
  }, [at]);

  const open = (next: number) => {
    began.current = performance.now();
    setLines([EMPTY]);
    setAt(next);
  };
  const answer = (grade: Result["grade"]) => {
    const seconds = Math.max(1, Math.round((performance.now() - began.current) / 1000));
    setResults([...results, { seconds, grade }]);
  };
  const change = (index: number, patch: Partial<Line>) => setLines(lines.map((line, order) => (order === index ? { ...line, ...patch } : line)));

  if (at < 0) {
    return (
      <button type="button" className={SITE_BUTTON} onClick={() => { setResults([]); open(0); }}>{copy.start}</button>
    );
  }

  if (!mail) {
    const total = results.reduce((sum, result) => sum + result.seconds, 0) / 60;
    return (
      <div ref={panel} tabIndex={-1} className="outline-none">
        <p className={SITE_H3}>{copy.total(total.toLocaleString(locale === "de" ? "de-DE" : "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 }))}</p>
        <p className="mt-3 max-w-[60ch] text-[1.0625rem] leading-relaxed sm:text-lg">{copy.totalText}</p>
        <button type="button" className={`${SITE_BUTTON_QUIET} mt-6`} onClick={() => { setResults([]); open(0); }}>{copy.again}</button>
      </div>
    );
  }

  const field = "mt-1 h-12 w-full rounded-md border border-foreground bg-background px-3 text-[1.0625rem] tabular-nums outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-60";
  return (
    <div ref={panel} tabIndex={-1} className="grid gap-x-14 gap-y-8 outline-none lg:grid-cols-2">
      <div>
        <p className="mb-3 text-[1.0625rem]">{copy.mail(at + 1, mails.length)}</p>
        <MailSheet mail={mail} locale={locale} />
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!answered) answer(gradeOf(mail, lines));
        }}
      >
        <datalist id={`${id}-articles`}>
          {articles.map((article) => <option key={article.sku} value={article.sku}>{article.name}</option>)}
        </datalist>
        {lines.map((line, index) => (
          <div key={index} className="mb-3 grid grid-cols-[minmax(0,1fr)_6rem] gap-3">
            <label className="text-[1.0625rem] font-bold">
              {copy.article}
              <input list={`${id}-articles`} value={line.sku} disabled={Boolean(answered)} autoComplete="off" className={field} onChange={(event) => change(index, { sku: event.target.value })} />
              <span className="mt-1 block min-h-6 text-[0.9375rem] font-normal">{articles.find((article) => article.sku === line.sku.trim())?.name ?? ""}</span>
            </label>
            <label className="text-[1.0625rem] font-bold">
              {copy.amount}
              <input inputMode="numeric" value={line.amount} disabled={Boolean(answered)} autoComplete="off" className={field} onChange={(event) => change(index, { amount: event.target.value.replace(/\D/g, "") })} />
            </label>
          </div>
        ))}
        {!answered ? (
          <div className="flex flex-wrap gap-3">
            <button type="submit" className={SITE_BUTTON} disabled={!lines.some((line) => line.sku && line.amount)}>{copy.save}</button>
            <button type="button" className={SITE_BUTTON_QUIET} onClick={() => answer("o")}>{copy.ask}</button>
            {lines.length < 2 && <button type="button" className="min-h-12 cursor-pointer px-2 text-[1.0625rem] font-bold underline underline-offset-4" onClick={() => setLines([...lines, EMPTY])}>{copy.more}</button>}
          </div>
        ) : (
          <div role="status" className="border-t border-foreground pt-5 text-[1.0625rem] leading-relaxed">
            <Mark grade={answered.grade} locale={locale} />
            <p className="mt-2">{copy.result(answered.seconds)}</p>
            <p className="mt-4 font-bold">{copy.right}</p>
            <ul>
              {mail.expected.map((line) => <li key={line.sku} className="tabular-nums">{line.amount} × {line.sku} {line.name}</li>)}
            </ul>
            <p className="mt-2 max-w-[52ch]">{copy.why[mail.id]}</p>
            <button type="button" className={`${SITE_BUTTON} mt-5`} onClick={() => open(at + 1)}>{at + 1 < mails.length ? copy.next : copy.finish}</button>
          </div>
        )}
      </form>
    </div>
  );
}
