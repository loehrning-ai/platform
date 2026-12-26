"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { SITE_BUTTON, SITE_H1, SITE_H2, SITE_H3, SITE_LEAD } from "@/components/site/classes";
import type { SiteBand } from "@/components/site/page-head";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { cn } from "@/lib/utils";

import { COURSE, lessonPath, LESSONS, STEPS } from "../program";
import { SlipStage } from "../stage/slip-stage";
import { useDone } from "./store";

const SLUGS = LESSONS.map((lesson) => lesson.slug);

const COPY = {
  de: {
    start: "Erste Lektion öffnen",
    go: (at: number) => `Weiter mit Lektion ${at}`,
    again: "Plan ansehen",
    facts: "Etwa eine Stunde. Kostenlos, ohne Anmeldung.",
    minutes: "Min.",
    done: "Fertig",
    pictures: [
      "Die fertige Firma als Brett: Läden, Postfach, Claude, Slack, Warenwirtschaft, Notion, BigQuery, eigenes CRM, Google Ads, Meta und eine eigene Auswertung sind verbunden.",
      "So fängt es an: ein Postfach voller Zettel und ein Schreibtisch.",
      "Notion und BigQuery kommen dazu.",
      "Claude, Slack, das eigene CRM und die Werbung sind angeschlossen.",
      "Die 312 Bestellungen nach dem letzten Durchgang: 310 richtig, 2 offen, keine falsch.",
      "Die ganze Firma mit allen Verbindungen.",
    ],
  },
  en: {
    start: "Open the first lesson",
    go: (at: number) => `Continue with lesson ${at}`,
    again: "See your plan",
    facts: "About one hour. Free, no sign-in.",
    minutes: "min",
    done: "Done",
    pictures: [
      "The finished company as a board: shops, inbox, Claude, Slack, stock system, Notion, BigQuery, own CRM, Google Ads, Meta and an own report are connected.",
      "This is how it starts: an inbox full of slips and a desk.",
      "Notion and BigQuery join in.",
      "Claude, Slack, the own CRM and the ads are connected.",
      "The 312 orders after the last round: 310 right, 2 left open, none wrong.",
      "The whole company with all its connections.",
    ],
  },
} as const;

/**
 * The course at a glance: the finished company first, then the way there. The
 * picture and the colour of the page follow the step someone is reading.
 */
export function CourseStory({ locale }: { readonly locale: Locale }) {
  const copy = COPY[locale];
  const parts = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const done = useDone(SLUGS);
  const band: SiteBand = active === 0 ? "blue" : STEPS[active - 1]!.band;
  const next = LESSONS.findIndex((lesson) => !done.has(lesson.slug));
  const target = LESSONS[next === -1 ? LESSONS.length - 1 : next]!;

  useEffect(() => {
    const items = [...parts.current!.querySelectorAll("[data-part]")];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(items.indexOf(entry.target));
      },
      { rootMargin: "-62% 0px -37% 0px" },
    );
    for (const item of items) observer.observe(item);
    return () => observer.disconnect();
  }, []);

  return (
    <div data-band={band} className="transition-[background-color] duration-700 motion-reduce:transition-none">
      <div ref={parts} className="lg:grid lg:[--text-left:max(3rem,calc((100vw-80rem)/2+3rem))]">
        <header data-part className="px-5 pt-10 sm:px-8 lg:relative lg:z-20 lg:col-start-1 lg:row-start-1 lg:ml-[var(--text-left)] lg:flex lg:min-h-[calc(100svh-var(--nav-h))] lg:w-[29rem] lg:flex-col lg:justify-center lg:px-0 lg:py-10">
          <h1 className={SITE_H1}>{COURSE.title[locale]}</h1>
          <p className={`${SITE_LEAD} mt-6 max-w-[32ch]`}>{COURSE.summary[locale]}</p>
          <p className="mt-8">
            <Link href={localizeHref(lessonPath(target.slug), locale)} className={SITE_BUTTON}>
              {next === 0 ? copy.start : next === -1 ? copy.again : copy.go(next + 1)}
            </Link>
          </p>
          <p className="mt-4 text-[1.0625rem]">{copy.facts}</p>
        </header>
        <div className="sticky top-[var(--nav-h-compact)] z-10 h-[40svh] bg-[var(--day-ground)] transition-[background-color] duration-700 motion-reduce:transition-none lg:top-[var(--nav-h)] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-[calc(100svh-var(--nav-h))] lg:self-start lg:bg-transparent">
          <SlipStage scene="kurs" frame={active} band={band} locale={locale} alt={copy.pictures[active]!} fill className="lg:pl-[calc(var(--text-left)+30rem)]" />
        </div>
        <ol className="px-5 sm:px-8 lg:relative lg:z-20 lg:col-start-1 lg:row-start-2 lg:ml-[var(--text-left)] lg:w-[29rem] lg:px-0">
          {STEPS.map((step, index) => (
            <li key={step.id} data-part className="flex min-h-[72svh] flex-col justify-center py-12 lg:min-h-[96svh]">
              <h2 className={SITE_H2}>
                {index + 1} {step.title[locale]}
              </h2>
              <p className={`${SITE_LEAD} mt-3 max-w-[30ch]`}>{step.result[locale]}</p>
              <ul className="mt-8 border-t border-[var(--day-ink)]">
                {LESSONS.filter((lesson) => lesson.step === step.id).map((lesson) => (
                  <li key={lesson.slug} className="border-b border-[var(--day-ink)]">
                    <Link
                      href={localizeHref(lessonPath(lesson.slug), locale)}
                      className="group grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 py-4 outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[var(--day-ink)]"
                    >
                      <span className={cn(SITE_H3, "group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4")}>{lesson.title[locale]}</span>
                      <span className="text-[1.0625rem] tabular-nums">{done.has(lesson.slug) ? copy.done : `${lesson.minutes} ${copy.minutes}`}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
