"use client";

import { useEffect, useRef, useState } from "react";

import { SITE_BUTTON_QUIET, SITE_H3 } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import { cn } from "@/lib/utils";

import { AnswerOfClaude } from "../components/answer";
import { MailSheet } from "../components/mail-sheet";
import type { Mail } from "../data/mails";
import week from "../data/week.json";
import { SETUPS } from "../stage/scenes/charts";
import { SlipStage } from "../stage/slip-stage";

const COPY = {
  de: {
    rounds: ["Artikelliste", "Großes Modell", "Mit Wissen", "Mit Regeln"],
    choose: "Runde",
    alt: "Alle 312 Zettel, sortiert nach richtig, offen, falsch und fehlend. Über die Knöpfe lässt sich jede Mail auch ohne Tippen auf einen Zettel öffnen.",
    pick: "Tipp auf einen Zettel oder spring mit den Knöpfen von Mail zu Mail.",
    before: "Mail davor",
    after: "Mail danach",
    wrong: "Nächster Fehler",
    right: "Richtig wäre",
    none: "Hier war nichts einzutragen.",
    ask: "Nachfragen",
    forward: "Weiterleiten",
  },
  en: {
    rounds: ["Product list", "Big model", "With knowledge", "With rules"],
    choose: "Round",
    alt: "All 312 slips, sorted into right, left open, wrong and missing. The buttons open every email without tapping a slip.",
    pick: "Tap a slip or use the buttons to move from email to email.",
    before: "Previous email",
    after: "Next email",
    wrong: "Next error",
    right: "The right entry",
    none: "There was nothing to enter here.",
    ask: "Ask",
    forward: "Forward",
  },
} as const;

type Reader = (index: number, locale: Locale) => Mail;

function comeUp(node: HTMLElement | null) {
  if (window.matchMedia("(width >= 64rem)").matches) return;
  node?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

/** Every one of the 312 mails with the answer of each round. */
export function AlleMails({ locale }: { readonly locale: Locale }) {
  const copy = COPY[locale];
  const [round, setRound] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [mail, setMail] = useState<Mail | null>(null);
  const reader = useRef<Reader | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const setup = SETUPS[round]!;

  // The mails are loaded only when someone opens the first one.
  useEffect(() => {
    if (open === null) return;
    let current = true;
    const show = async () => {
      reader.current ??= (await import("../data/mails")).mailAt;
      if (current) setMail(reader.current(open, locale));
    };
    void show();
    return () => {
      current = false;
    };
  }, [open, locale]);

  // On a phone the mail lies below the slips: it comes up, its buttons on top.
  useEffect(() => {
    if (mail) comeUp(sheet.current);
  }, [mail]);

  const last = week.ids.length - 1;
  const grades = week.grades[setup];
  const nextWrong = () => {
    const from = open === null ? 0 : open + 1;
    const index = grades.indexOf("w", from);
    setOpen(index >= 0 ? index : grades.indexOf("w"));
  };
  const answer = mail?.answers[setup];

  return (
    <div>
      <fieldset>
        <legend className="text-[1.0625rem] font-bold">{copy.choose}</legend>
        <div className="mt-2 grid grid-cols-2 border border-foreground sm:grid-cols-4">
          {copy.rounds.map((name, index) => (
            <label
              key={name}
              className={cn(
                "flex min-h-12 cursor-pointer items-center justify-center border-foreground px-3 py-2 text-center text-[1.0625rem] leading-snug has-focus-visible:outline-3 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground",
                index % 2 === 1 && "border-l",
                index === 2 && "sm:border-l",
                index > 1 && "border-t sm:border-t-0",
                round === index && "bg-[#a9ddfc] font-bold",
              )}
            >
              <input type="radio" name="round" className="sr-only" checked={round === index} onChange={() => setRound(index)} />
              {name}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 lg:mt-6 lg:grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-x-14">
        {/* The outer slips stand a little inside the picture: this puts them on the edge of the text. */}
        <SlipStage
          scene="ergebnis"
          frame={round + 1}
          band="white"
          locale={locale}
          alt={copy.alt}
          marked={open ?? undefined}
          onPick={(index) => (index === open ? comeUp(sheet.current) : setOpen(index))}
          className="-mx-[3.5%] w-auto"
        />

        <div ref={sheet} className="max-lg:mt-4">
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={SITE_BUTTON_QUIET} onClick={() => setOpen(open === null ? last : (open + last) % (last + 1))}>{copy.before}</button>
            <button type="button" className={SITE_BUTTON_QUIET} onClick={() => setOpen(open === null ? 0 : (open + 1) % (last + 1))}>{copy.after}</button>
            {grades.includes("w") && <button type="button" className={SITE_BUTTON_QUIET} onClick={nextWrong}>{copy.wrong}</button>}
          </div>

          <div aria-live="polite" className="mt-6 min-h-24">
            {!mail || !answer ? (
              <p className="text-[1.0625rem]">{copy.pick}</p>
            ) : (
              <>
                <MailSheet mail={mail} locale={locale} />
                <p className={cn(SITE_H3, "mt-6")}>{copy.rounds[round]}</p>
                <AnswerOfClaude answer={answer} locale={locale} className="mt-3" />
                {answer.grade !== "r" && (
                  <div className="mt-5 border-t border-foreground/30 pt-4 text-[1.0625rem] leading-normal">
                    <p className="font-bold">{copy.right}</p>
                    {mail.expected.length > 0 ? (
                      <ul className="mt-1 space-y-1">
                        {mail.expected.map((line) => <li key={line.sku} className="tabular-nums">{line.amount} × {line.sku} {line.name}</li>)}
                      </ul>
                    ) : (
                      <p className="mt-1">{mail.action === "rueckfrage" ? copy.ask : copy.forward}. {copy.none}</p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
