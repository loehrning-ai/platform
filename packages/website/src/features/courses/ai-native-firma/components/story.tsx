"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import type { SiteBand } from "@/components/site/page-head";
import { SITE_H2 } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import { cn } from "@/lib/utils";

import type { Story as StoryData } from "../lessons/types";
import type { Mail } from "../data/mails";
import { SlipStage } from "../stage/slip-stage";
import { AnswerOfClaude } from "./answer";
import { GuessInput, GuessRecall } from "./guess";
import { MailSheet } from "./mail-sheet";
import { Rich } from "./rich";
import { WeekFilm } from "./week-film";

/** From this width on the board fills the screen and the text lies on it. */
const DESK = "(min-width: 64rem)";

/**
 * The board stays in view while the text passes by. The step nearest the
 * reading line decides which picture is shown, so everything works by
 * scrolling, by keyboard and with a screen reader, where it is a plain list.
 */
export function Story({ story, band, locale, mails, children }: { readonly story: StoryData; readonly band: SiteBand; readonly locale: Locale; readonly mails: Readonly<Record<string, Mail>>; /** The head of the lesson, beside the first picture. */ readonly children: ReactNode }) {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const items = [...(list.current?.children ?? [])];
    const wide = window.matchMedia(DESK);
    let observer: IntersectionObserver | null = null;
    const watch = () => {
      observer?.disconnect();
      const line = wide.matches ? 58 : 76;
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) if (entry.isIntersecting) setActive(items.indexOf(entry.target));
        },
        { rootMargin: `-${line}% 0px -${99 - line}% 0px` },
      );
      for (const item of items) observer.observe(item);
    };
    watch();
    wide.addEventListener("change", watch);
    return () => {
      observer?.disconnect();
      wide.removeEventListener("change", watch);
    };
  }, []);

  const params = useMemo(() => ({ at }), [at]);
  const film = useCallback((next: number) => setAt(next), []);
  const step = story.steps[active]!;
  const guesses = new Map(story.steps.flatMap((item) => (item.guess ? [[item.guess.id, item.guess] as const] : [])));

  return (
    <section data-band={band} className="relative">
      <div className="lg:grid lg:[--text-left:max(3rem,calc((100vw-80rem)/2+3rem))]">
        <div className="px-5 pt-6 sm:px-8 lg:relative lg:z-20 lg:col-start-1 lg:row-start-1 lg:ml-[var(--text-left)] lg:flex lg:min-h-[calc(100svh-var(--nav-h))] lg:w-[27rem] lg:flex-col lg:px-0 lg:pb-16 lg:pt-10">
          {children}
        </div>
        <div className="sticky top-[var(--nav-h-compact)] z-10 h-[44svh] bg-[var(--day-ground)] lg:top-[var(--nav-h)] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-[calc(100svh-var(--nav-h))] lg:self-start">
          <SlipStage scene={story.scene} frame={step.frame} band={band} locale={locale} alt={step.alt[locale]} params={params} fill className="lg:pl-[calc(var(--text-left)+29rem)]" />
        </div>
        <ol ref={list} className="px-5 sm:px-8 lg:relative lg:z-20 lg:col-start-1 lg:row-start-2 lg:ml-[var(--text-left)] lg:w-[27rem] lg:px-0">
          {story.steps.map((item, index) => {
            const mail = item.mail ? mails[item.mail.id] : undefined;
            return (
              <li key={index} className="flex min-h-[62svh] flex-col justify-center py-10 lg:min-h-[92svh]">
                <h2 className={cn(SITE_H2, "max-w-[16ch] lg:text-[2.625rem]")}>{item.title[locale]}</h2>
                <p className="mt-4 max-w-[34ch] text-lg leading-relaxed text-pretty sm:text-xl">
                  <Rich text={item.text[locale]} locale={locale} />
                </p>
                {item.guess && <GuessInput guess={item.guess} locale={locale} />}
                {item.recall && guesses.has(item.recall) && <GuessRecall guess={guesses.get(item.recall)!} locale={locale} />}
                {item.film && <WeekFilm mode={item.film} at={at} onChange={film} locale={locale} />}
                {mail && (
                  <div className="mt-7">
                    <MailSheet mail={mail} locale={locale} />
                    {item.mail?.setup && <AnswerOfClaude answer={mail.answers[item.mail.setup]} locale={locale} className="mt-4" />}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
