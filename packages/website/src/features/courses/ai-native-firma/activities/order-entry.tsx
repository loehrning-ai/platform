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

/** In these mails something is missing that only Mehmet knows. */
const TO_ASK: ReadonlySet<string> = new Set(["B-028", "B-018"]);

const COPY = {
  de: {
    start: "Uhr starten",
    mail: (at: number, of: number) => `Mail ${at} von ${of}`,
    article: "Artikelnummer",
    amount: "Stück",
    more: "Zweite Zeile",
    save: "Eintragen",
    ask: "Ich müsste nachfragen",
    asked: "Richtig, dass du fragst.",
    result: (seconds: number) => `Du hast ${seconds} ${seconds === 1 ? "Sekunde" : "Sekunden"} gebraucht.`,
    right: "So steht es richtig im System",
    next: "Nächste Mail",
    finish: "Auswerten",
    total: (seconds: number) => `Drei Mails in ${seconds < 120 ? `${seconds} Sekunden` : `${clock(seconds)} Minuten`}`,
    totalText: "Du hast nur abgetippt. Mehmet sucht dazu den Kunden, prüft den Bestand und klärt Lücken, deshalb rechnen wir mit 6 Minuten. Bei zwei der drei Mails fehlt dir, was er weiß. Claude geht es genauso.",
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
    article: "Product number",
    amount: "Pieces",
    more: "Add a line",
    save: "Enter",
    ask: "I’d have to ask",
    asked: "Right to ask.",
    result: (seconds: number) => `It took you ${seconds} ${seconds === 1 ? "second" : "seconds"}.`,
    right: "This is the right entry",
    next: "Next email",
    finish: "See the result",
    total: (seconds: number) => `Three emails in ${seconds < 120 ? `${seconds} seconds` : `${clock(seconds)} minutes`}`,
    totalText: "You only typed. Mehmet also looks up the customer, checks the stock and clears up gaps, which is why we reckon with 6 minutes. For two of the three emails you lack what he knows. So does Claude.",
    again: "Once more",
    why: {
      "B-117": "Number and amount are in the email.",
      "B-028": "One box holds six bottles. That’s neither in the email nor in the list.",
      "B-018": "For Aylin that means 25 pairs each of two kinds. Only somebody who knows Aylin can know that.",
    } as Record<string, string>,
  },
} as const;

/** 74 seconds as 1:14. */
function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function gradeOf(mail: Mail, lines: readonly Line[]): Result["grade"] {
  const entered = lines.filter((line) => line.sku.trim() || line.amount.trim()).map((line) => `${line.sku.trim()}:${Number(line.amount)}`).sort();
  const right = mail.expected.map((line) => `${line.sku}:${line.amount}`).sort();
  return entered.length === right.length && entered.every((line, index) => line === right[index]) ? "r" : "w";
}

const since = (began: number) => Math.floor((performance.now() - began) / 1000);
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const narrow = () => window.matchMedia("(width < 64rem)").matches;

/** Three mails, a list and a clock: the learner does the work once by hand. */
export function OrderEntry({ mails, articles, locale }: { readonly mails: readonly Mail[]; readonly articles: readonly { readonly sku: string; readonly name: string }[]; readonly locale: Locale }) {
  const copy = COPY[locale];
  const id = useId();
  const began = useRef(0);
  const panel = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const onward = useRef<HTMLButtonElement>(null);
  const secondLine = useRef<HTMLInputElement>(null);
  const [at, setAt] = useState(-1);
  const [seconds, setSeconds] = useState(0);
  const [lines, setLines] = useState<readonly Line[]>([EMPTY]);
  const [results, setResults] = useState<readonly Result[]>([]);
  const mail = mails[at];
  const answered = results[at];

  const running = mail !== undefined && answered === undefined;

  // Every new mail starts at the top of a phone, the fields right below it.
  useEffect(() => {
    if (at < 0) return;
    panel.current?.focus({ preventScroll: true });
    if (narrow()) panel.current?.scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
  }, [at]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSeconds(since(began.current)), 200);
    return () => window.clearInterval(timer);
  }, [running, at]);

  // The pressed button is gone now, so the focus goes on to the next one.
  useEffect(() => {
    if (!answered) return;
    onward.current?.focus({ preventScroll: true });
    status.current?.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });
  }, [answered]);

  useEffect(() => {
    if (lines.length > 1) secondLine.current?.focus();
  }, [lines.length]);

  const open = (next: number) => {
    began.current = performance.now();
    setSeconds(0);
    setLines([EMPTY]);
    setAt(next);
  };
  const answer = (grade: Result["grade"]) => {
    setResults([...results, { seconds: Math.max(1, since(began.current)), grade }]);
  };
  const change = (index: number, patch: Partial<Line>) => setLines(lines.map((line, order) => (order === index ? { ...line, ...patch } : line)));

  if (at < 0) {
    return (
      <button type="button" className={SITE_BUTTON} onClick={() => { setResults([]); open(0); }}>{copy.start}</button>
    );
  }

  if (!mail) {
    const total = results.reduce((sum, result) => sum + result.seconds, 0);
    return (
      <div ref={panel} tabIndex={-1} className="outline-none lg:min-h-[33rem]">
        <p className={SITE_H3}>{copy.total(total)}</p>
        <p className="mt-3 max-w-[60ch] text-[1.0625rem] leading-relaxed sm:text-lg">{copy.totalText}</p>
        <button type="button" className={`${SITE_BUTTON_QUIET} mt-6`} onClick={() => { setResults([]); open(0); }}>{copy.again}</button>
      </div>
    );
  }

  const field = "mt-1 h-12 w-full rounded-md border border-foreground bg-background px-3 text-[1.0625rem] tabular-nums outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-60";
  return (
    <div ref={panel} tabIndex={-1} className="grid gap-x-14 gap-y-8 outline-none lg:min-h-[33rem] lg:grid-cols-2 lg:content-start">
      <div>
        <p className="mb-3 flex max-w-[30rem] justify-between gap-4 text-[1.0625rem]">
          {copy.mail(at + 1, mails.length)}
          <strong role="timer" className="font-bold tabular-nums">{clock(answered ? answered.seconds : seconds)}</strong>
        </p>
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
              <input ref={index === 1 ? secondLine : undefined} list={`${id}-articles`} value={line.sku} disabled={Boolean(answered)} autoComplete="off" className={field} onChange={(event) => change(index, { sku: event.target.value })} />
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
          <div ref={status} role="status" className="scroll-mb-4 max-lg:scroll-mb-[calc(var(--tabbar-band-h)+1rem)] border-t border-foreground pt-5 text-[1.0625rem] leading-relaxed">
            <Mark grade={answered.grade} locale={locale} />
            <p className="mt-2">{answered.grade === "o" && TO_ASK.has(mail.id) && `${copy.asked} `}{copy.result(answered.seconds)}</p>
            <p className="mt-4 font-bold">{copy.right}</p>
            <ul>
              {mail.expected.map((line) => <li key={line.sku} className="tabular-nums">{line.amount} × {line.sku} {line.name}</li>)}
            </ul>
            <p className="mt-2 max-w-[52ch]">{copy.why[mail.id]}</p>
            <button ref={onward} type="button" className={`${SITE_BUTTON} mt-5`} onClick={() => open(at + 1)}>{at + 1 < mails.length ? copy.next : copy.finish}</button>
          </div>
        )}
      </form>
    </div>
  );
}
