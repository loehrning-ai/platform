"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { SITE_BUTTON, SITE_BUTTON_QUIET, SITE_H1, SITE_H3 } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import { cn } from "@/lib/utils";

import { best, CAMPAIGNS, DAILY, even, move, ranked, resultOf, rounded, totalsOf, type Budgets, type Campaign, type Measure } from "./budget-model";

const COPY = {
  de: {
    captions: [
      "Umsatz am Tag, laut Google und Meta",
      "davon stehen wirklich in euren Bestellungen",
      "bleiben nach dem Einkauf der Ware",
      "übrig am Tag, nach Ware und Werbung",
    ],
    task: "Schieb die Regler. Zusammen sind es immer 120 €.",
    parts: ["doppelt gezählt", "Ware", "Werbung", "übrig"],
    budget: "Budget",
    result: { reported: "Gemeldeter Umsatz", left: "Übrig" },
    margin: "Marge",
    reveal: "Zeig, was übrig bleibt",
    optimum: "Beste Verteilung zeigen",
    again: "Von vorn",
    possible: (amount: string) => `Höchstens ${amount} sind möglich.`,
    top: "Mehr melden die beiden für 120 € nicht.",
    turn: (amount: string) => `Verteil noch einmal. Höchstens ${amount} sind möglich.`,
    gain: (amount: string) => `Gleiches Budget, ${amount} mehr am Tag als bei deiner ersten Verteilung.`,
    done: "Mehr geht nicht.",
  },
  en: {
    captions: [
      "of sales a day, according to Google and Meta",
      "really shows up in your orders",
      "left after buying the goods",
      "left per day, after goods and ads",
    ],
    task: "Move the sliders. Together they always make €120.",
    parts: ["counted twice", "goods", "ads", "left"],
    budget: "Budget",
    result: { reported: "Reported sales", left: "Left" },
    margin: "margin",
    reveal: "Show what’s left",
    optimum: "Show the best split",
    again: "Start again",
    possible: (amount: string) => `${amount} is the most you can get.`,
    top: "That’s the most the two will report for €120.",
    turn: (amount: string) => `Split it again. ${amount} is the most you can get.`,
    gain: (amount: string) => `Same budget, ${amount} a day more than with your first split.`,
    done: "That’s the maximum.",
  },
} as const;

/** The longest total bar and the ends of the bars in a row, in euros. */
const FULL = 1200;
const RANGE: Record<Measure, readonly [number, number]> = { reported: [0, 1010], left: [-68, 36] };

const BEST: Record<Measure, Budgets> = { reported: best("reported"), left: best("left") };
const MOST = { reported: totalsOf(BEST.reported).reported, left: totalsOf(BEST.left).left };

const STEP_TIME = 1500;

const euro = (value: number, locale: Locale) => {
  const whole = Math.round(value);
  const digits = Math.abs(whole).toLocaleString(locale === "de" ? "de-DE" : "en-GB");
  const sign = whole < 0 ? "−" : "";
  return locale === "de" ? `${sign}${digits}\u00a0€` : `${sign}€${digits}`;
};

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (t: number) => 1 - (1 - t) ** 3;

/** Runs a change over time and returns a way to stop it. */
function glide(time: number, onStep: (share: number) => void) {
  const start = performance.now();
  let request = 0;
  const step = (now: number) => {
    const share = Math.min(1, (now - start) / time);
    onStep(ease(share));
    if (share < 1) request = requestAnimationFrame(step);
  };
  request = requestAnimationFrame(step);
  return () => cancelAnimationFrame(request);
}

function Row({ campaign, euros, label, amount, measure, smooth, locale, onChange, row }: { readonly campaign: Campaign; readonly euros: number; readonly label: number; readonly amount: number; readonly measure: Measure; readonly smooth: boolean; readonly locale: Locale; readonly onChange: (euros: number) => void; readonly row: (element: HTMLLIElement | null) => void }) {
  const copy = COPY[locale];
  const result = resultOf(campaign, euros, measure);
  const [low, high] = RANGE[measure];
  const share = (value: number) => ((value - low) / (high - low)) * 100;
  const from = share(Math.min(0, result));
  const to = share(Math.max(0, result));
  return (
    <li ref={row} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 border-t border-foreground bg-background py-3 lg:grid-cols-[13rem_minmax(0,1fr)_4rem_5.5rem_minmax(0,1fr)] lg:py-2.5">
      <div>
        <h3 className={SITE_H3}>{campaign.name[locale]}</h3>
        <p className="text-[0.9375rem] leading-snug">
          {campaign.platform}
          {measure === "left" && <>, {copy.margin} {Math.round(campaign.margin * 100)}{locale === "de" ? "\u00a0%" : "%"}</>}
        </p>
      </div>
      <p className={cn("text-right font-headline text-[1.375rem] font-semibold tabular-nums lg:col-start-4 lg:row-start-1 lg:text-2xl", amount < 0 && "text-[#b73a15]")}>
        {euro(amount, locale)}
      </p>
      <div className="relative lg:col-start-2 lg:row-start-1">
        <span aria-hidden="true" className="absolute left-0 top-1/2 h-3 -translate-y-1/2 bg-[#ffb8c8]" style={{ width: `calc(0.75rem + (100% - 1.5rem) * ${euros / DAILY})` }} />
        <input
          type="range"
          min={0}
          max={DAILY}
          step={1}
          value={label}
          aria-label={`${campaign.name[locale]}, ${copy.budget}`}
          aria-valuetext={`${euro(label, locale)}. ${copy.result[measure]}: ${euro(amount, locale)}`}
          onChange={(event) => onChange(Number(event.target.value))}
          className="course-range relative block w-full touch-pan-y focus-visible:outline-offset-0!"
        />
      </div>
      <p className="min-w-12 text-right text-[1.0625rem] font-bold tabular-nums lg:col-start-3 lg:row-start-1">{euro(label, locale)}</p>
      <div aria-hidden="true" className="relative col-span-2 h-4 lg:col-span-1 lg:col-start-5 lg:row-start-1 lg:h-8">
        <span
          className={cn(
            "absolute inset-y-0",
            smooth && "motion-safe:transition-[left,width,background-color] motion-safe:duration-700 motion-safe:ease-out",
            measure === "reported" ? "bg-[#ffb38a]" : result < 0 ? "bg-[#b73a15]" : "bg-[#2747b5]",
          )}
          style={{ left: `${from}%`, width: `${Math.max(0.3, to - from)}%` }}
        />
        <span className={cn("absolute -inset-y-1 w-0.5 bg-foreground", smooth && "motion-safe:transition-[left] motion-safe:duration-700 motion-safe:ease-out")} style={{ left: `${share(0)}%` }} />
      </div>
    </li>
  );
}

/** The daily budget is split twice: by what the platforms report, then by what is left. */
export function Budget({ locale }: { readonly locale: Locale }) {
  const copy = COPY[locale];
  const [budgets, setBudgets] = useState<Budgets>(even);
  /** How much of the bill has been taken off: 0 nothing, 3 everything. */
  const [cut, setCut] = useState(0);
  /** What is not yet counted down after a part of the bill has been taken off. */
  const [offset, setOffset] = useState(0);
  const [first, setFirst] = useState(0);
  const [smooth, setSmooth] = useState(false);
  const [spoken, setSpoken] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const rows = useRef(new Map<string, HTMLLIElement>());
  const places = useRef(new Map<string, number>());
  const running = useRef<(() => void) | null>(null);
  const buttons = useRef<HTMLDivElement>(null);
  /** A button was pressed that is about to give way to another one. */
  const passOn = useRef(false);

  const measure: Measure = cut === 3 ? "left" : "reported";
  const totals = totalsOf(budgets);
  const labels = rounded(budgets);
  const results = rounded(Object.fromEntries(CAMPAIGNS.map((campaign) => [campaign.id, resultOf(campaign, budgets[campaign.id]!, measure)])));
  const bill = [totals.reported, totals.sold, totals.sold - totals.goods, totals.left] as const;
  const amount = bill[cut]!;
  const number = amount + offset;
  const reached = MOST[measure] - (measure === "left" ? totals.left : totals.reported) < (measure === "left" ? 1 : 6);

  const stop = () => {
    running.current?.();
    running.current = null;
  };
  useEffect(() => () => running.current?.(), []);

  // The focus goes on to the button that takes the place of the pressed one.
  useEffect(() => {
    if (!passOn.current || document.activeElement !== document.body) return;
    const next = buttons.current?.querySelector<HTMLButtonElement>("button:not(:disabled)");
    if (!next) return;
    passOn.current = false;
    next.focus({ preventScroll: true });
  }, [cut, reached]);

  const remember = () => {
    for (const [id, element] of rows.current) places.current.set(id, element.getBoundingClientRect().top);
  };

  // The campaigns glide from their old place in the list to the new one.
  useLayoutEffect(() => {
    if (places.current.size === 0) return;
    const before = new Map(places.current);
    places.current.clear();
    if (calm()) return;
    for (const [id, element] of rows.current) {
      const distance = (before.get(id) ?? 0) - element.getBoundingClientRect().top;
      if (Math.abs(distance) > 1) element.animate([{ transform: `translateY(${distance}px)` }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(0.22, 0.8, 0.3, 1)" });
    }
  }, [measure]);

  // Said once the slider rests, not for every step.
  useEffect(() => {
    const timer = window.setTimeout(() => setSpoken(`${euro(amount, locale)} ${copy.captions[cut]}`), 600);
    return () => window.clearTimeout(timer);
  }, [amount, copy, cut, locale]);

  /** Takes the bill apart up to a stage, and the big number counts along. */
  const take = (from: number, to: number) => {
    setSmooth(true);
    if (to === 3) remember();
    setCut(to);
    const distance = bill[from]! - bill[to]!;
    return calm() ? undefined : glide(800, (share) => setOffset(distance * (1 - share)));
  };

  const reveal = () => {
    stop();
    passOn.current = true;
    // On a phone the button lies far below the bill that is about to change.
    if (window.innerWidth < 1024) root.current?.scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
    setFirst(totals.left);
    if (calm()) return void take(0, 3);
    const ends = [take(0, 1)];
    const timers = [1, 2].map((stage) => window.setTimeout(() => ends.push(take(stage, stage + 1)), STEP_TIME * stage));
    running.current = () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      ends.forEach((end) => end?.());
      setOffset(0);
    };
  };

  const change = (id: string, euros: number) => {
    stop();
    passOn.current = false;
    if (cut === 1 || cut === 2) {
      remember();
      setCut(3);
    }
    setSmooth(false);
    setBudgets((now) => move(now, id, euros));
  };

  const showBest = () => {
    stop();
    passOn.current = true;
    setSmooth(false);
    const from = budgets;
    const to = BEST[measure];
    if (calm()) return setBudgets(to);
    running.current = glide(900, (share) => setBudgets(Object.fromEntries(Object.keys(from).map((id) => [id, from[id]! + (to[id]! - from[id]!) * share]))));
  };

  const restart = () => {
    stop();
    passOn.current = true;
    remember();
    setSmooth(true);
    setBudgets(even());
    setCut(0);
  };

  const wide = (value: number) => `${(Math.max(0, value) / FULL) * 100}%`;
  const paid = totals.goods + DAILY;
  const fade = "motion-safe:transition-[background-color,border-color,opacity] motion-safe:duration-500";
  const [reported, sold, , left] = bill.map(Math.round) as [number, number, number, number];
  const amounts = [reported - sold, sold - DAILY - left, DAILY, left];
  const gained = Math.round(totals.left) - Math.round(first);

  return (
    <div ref={root}>
      <div className="sticky top-[var(--nav-h-compact)] z-10 -mx-5 grid gap-x-12 gap-y-3 bg-background px-5 pb-4 pt-2 sm:-mx-8 sm:px-8 lg:static lg:mx-0 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:items-end lg:px-0 lg:pb-9 lg:pt-0">
        <p>
          <span className={cn(SITE_H1, "block tabular-nums leading-none", cut === 3 && Math.round(number) < 0 && "text-[#b73a15]")}>{euro(number, locale)}</span>
          <span className="mt-1.5 block text-[1.0625rem] leading-snug lg:mt-2.5 lg:text-lg">{copy.captions[cut]}</span>
        </p>
        <div>
          <div aria-hidden="true" className="relative h-8 lg:h-12">
            <span className={cn("absolute inset-y-0 left-0 bg-[#ffb38a]", fade, cut === 3 && "opacity-0")} style={{ width: wide(totals.sold) }} />
            <span className={cn("absolute inset-y-0 border border-dashed", fade, cut === 0 ? "border-[#ffb38a] bg-[#ffb38a]" : "border-foreground bg-transparent")} style={{ left: wide(totals.sold), width: wide(totals.reported - totals.sold) }} />
            <span className={cn("absolute inset-y-0 left-0 bg-[#e9d9bd]", fade, cut < 2 && "opacity-0")} style={{ width: wide(totals.goods) }} />
            <span className={cn("absolute inset-y-0 bg-[#ffb8c8]", fade, cut < 3 && "opacity-0")} style={{ left: wide(totals.goods), width: wide(DAILY) }} />
            <span className={cn("absolute inset-y-0", fade, cut < 3 && "opacity-0", totals.left < 0 ? "bg-[#b73a15]" : "bg-[#2747b5]")} style={{ left: wide(Math.min(paid, totals.sold)), width: wide(Math.abs(totals.left)) }} />
          </div>
          <div className="relative mt-2.5 min-h-14 text-[0.9375rem] leading-snug lg:min-h-12 lg:text-[1.0625rem]">
            {cut === 0 ? (
              <p className="text-[1.0625rem] leading-snug text-pretty">{copy.task}</p>
            ) : (
              <ul className="grid grid-cols-2 gap-x-6 gap-y-1 lg:flex lg:flex-wrap lg:gap-x-8">
                {[1, 2, 3, 0].map((part) => (
                  <li key={part} className={cn("flex items-baseline gap-2 tabular-nums motion-safe:transition-opacity motion-safe:duration-500", (part === 0 ? 1 : Math.min(3, part + 1)) > cut && "opacity-0")}>
                    <span aria-hidden="true" className={cn("inline-block size-3 shrink-0", ["border border-dashed border-foreground", "bg-[#e9d9bd]", "bg-[#ffb8c8]", totals.left < 0 ? "bg-[#b73a15]" : "bg-[#2747b5]"][part])} />
                    <span>{copy.parts[part]} <strong className="whitespace-nowrap font-bold">{euro(amounts[part]!, locale)}</strong></span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="flex items-end justify-between gap-6 pb-1.5 text-[0.9375rem] lg:grid lg:grid-cols-[13rem_minmax(0,1fr)_4rem_5.5rem_minmax(0,1fr)]">
        <span className="lg:col-start-2">{copy.budget}</span>
        <span className="text-right lg:col-span-2 lg:col-start-4 lg:pl-6 lg:text-left">{copy.result[measure]}</span>
      </div>
      <ul className="border-b border-foreground">
        {ranked(measure).map((campaign) => (
          <Row
            key={campaign.id}
            campaign={campaign}
            euros={budgets[campaign.id]!}
            label={labels[campaign.id]!}
            amount={results[campaign.id]!}
            measure={measure}
            smooth={smooth}
            locale={locale}
            onChange={(euros) => change(campaign.id, euros)}
            row={(element) => {
              if (element) rows.current.set(campaign.id, element);
              else rows.current.delete(campaign.id);
            }}
          />
        ))}
      </ul>

      <div ref={buttons} className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        {cut < 3 ? (
          <button type="button" className={SITE_BUTTON} disabled={cut > 0} onClick={reveal}>{copy.reveal}</button>
        ) : (
          <>
            {!reached && <button type="button" className={SITE_BUTTON_QUIET} onClick={showBest}>{copy.optimum}</button>}
            <button type="button" className={SITE_BUTTON_QUIET} onClick={restart}>{copy.again}</button>
          </>
        )}
        <p className="max-w-[72ch] text-[1.0625rem] leading-snug text-pretty">
          {cut < 3
            ? reached ? copy.top : copy.possible(euro(MOST.reported, locale))
            : [gained > 0 && copy.gain(euro(gained, locale)), reached && copy.done, !reached && gained <= 0 && copy.turn(euro(MOST.left, locale))].filter(Boolean).join(" ")}
        </p>
      </div>
      <p aria-live="polite" className="sr-only">{spoken}</p>
    </div>
  );
}
