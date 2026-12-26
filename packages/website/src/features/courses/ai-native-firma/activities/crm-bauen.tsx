"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";

import { SITE_H3 } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import { cn } from "@/lib/utils";

import { callList, type RuleId, type Shop } from "./crm-daten";

/** So many shops stand large at the top: as many calls as fit into a morning. */
const TOP = 5;
const RULES: readonly RuleId[] = ["umsatz", "still", "gut-und-still", "offen"];

const COPY = {
  de: {
    legend: "Zuerst ruft Jana an, wer",
    rules: { umsatz: "am meisten kauft", still: "am längsten still ist", "gut-und-still": "viel kauft und still ist", offen: "auf eine Antwort wartet" },
    list: "40 Läden, nach Kundennummer",
    today: "Janas Liste für heute",
    reached: "erreicht",
    back: (name: string) => `${name}, erreicht. Zurückholen`,
    euros: (value: string) => `${value} Euro`,
    quiet: (day: string) => `still seit ${day}`,
    days: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag"],
    nothing: "keine offene Frage",
    say: {
      list: "Eine Adressliste. Sie sagt niemandem, was zu tun ist.",
      rule: "Dieselben 40 Zeilen. Erst die Regel macht daraus Janas Liste für heute.",
      call: "Von diesem Häkchen weiß kein anderes System. Dafür braucht ihr das CRM.",
    },
    top: (names: string) => `Ganz oben stehen ${names}.`,
    restart: "Von vorn",
  },
  en: {
    legend: "Jana first calls the shops that",
    rules: { umsatz: "buy the most", still: "have been quiet the longest", "gut-und-still": "buy a lot and are quiet", offen: "are waiting for an answer" },
    list: "40 shops, by customer number",
    today: "Jana’s list for today",
    reached: "reached",
    back: (name: string) => `${name}, reached. Bring back`,
    euros: (value: string) => `${value} euros`,
    quiet: (day: string) => `quiet since ${day}`,
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    nothing: "no open question",
    say: {
      list: "An address list. It tells nobody what to do.",
      rule: "The same 40 rows. Only the rule turns them into Jana’s list for today.",
      call: "No other system knows about this tick. That is what you need the CRM for.",
    },
    top: (names: string) => `At the top: ${names}.`,
    restart: "Start again",
  },
} as const;

function reason(rule: RuleId, shop: Shop, locale: Locale): string {
  const copy = COPY[locale];
  const euros = copy.euros(shop.euros.toLocaleString(locale === "de" ? "de-DE" : "en-GB"));
  const quiet = copy.quiet(copy.days[Math.floor(shop.last / 1440)]!);
  if (rule === "umsatz") return euros;
  if (rule === "still") return quiet;
  if (rule === "gut-und-still") return `${euros}, ${quiet}`;
  return shop.open.map((question) => question[locale]).join(" ") || copy.nothing;
}

interface Spot {
  readonly left: number;
  readonly top: number;
  readonly height: number;
}

const EASE = "cubic-bezier(0.22, 0.8, 0.3, 1)";
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The same 40 rows under four rules, and the one field a CRM adds. */
export function CrmBauen({ locale }: { readonly locale: Locale }) {
  const copy = COPY[locale];
  const id = useId();
  const list = useRef<HTMLOListElement>(null);
  const before = useRef<ReadonlyMap<string, Spot> | null>(null);
  const focus = useRef<number | null>(null);
  const [rule, setRule] = useState<RuleId | null>(null);
  const [called, setCalled] = useState<readonly string[]>([]);
  const [ticked, setTicked] = useState<string | null>(null);
  const shops = callList(rule, called);

  const rows = () => [...(list.current?.children ?? [])] as HTMLElement[];
  const nameOf = (row: HTMLElement) => row.querySelector<HTMLElement>("[data-name]")!;

  /** Remembers where every name stands, then changes the list. */
  const change = (next: () => void) => {
    before.current = new Map(
      rows().map((row) => {
        const { left, top, height } = nameOf(row).getBoundingClientRect();
        return [row.dataset.shop!, { left, top, height }];
      }),
    );
    next();
  };

  // Every row starts where it stood and moves to its new place.
  useLayoutEffect(() => {
    const old = before.current;
    before.current = null;
    if (old && !calm()) {
      rows().forEach((row, order) => {
        const name = nameOf(row);
        const inner = row.firstElementChild as HTMLElement;
        for (const moving of [inner, name]) for (const animation of moving.getAnimations()) animation.cancel();
        const from = old.get(row.dataset.shop!);
        const to = name.getBoundingClientRect();
        if (!from) return;
        const timing = { duration: 650, delay: Math.min(order, 12) * 14, easing: EASE, fill: "backwards" } as const;
        inner.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: "none" }], timing);
        name.animate([{ transform: `scale(${from.height / to.height})` }, { transform: "none" }], timing);
        row.querySelector("[data-more]")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 330 + order * 40, fill: "backwards" });
      });
    }
    if (focus.current !== null) {
      rows()[focus.current]?.querySelector("input")?.focus({ preventScroll: true });
      focus.current = null;
    }
  }, [rule, called]);

  const call = (shop: string, order: number) => {
    if (ticked) return;
    setTicked(shop);
    window.setTimeout(() => {
      focus.current = order;
      change(() => {
        setTicked(null);
        setCalled((shops) => [...shops, shop]);
      });
    }, calm() ? 0 : 380);
  };

  const state = called.length > 0 ? "call" : rule ? "rule" : "list";
  return (
    <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.3fr)]">
      <div className="flex flex-col">
        <fieldset>
          <legend className="pb-3 text-[1.0625rem] font-bold">{copy.legend}</legend>
          {RULES.map((option) => (
            <label
              key={option}
              className={cn(
                "flex min-h-14 cursor-pointer items-center border-t border-foreground px-3 py-2 text-lg leading-snug transition-colors duration-200 last-of-type:border-b has-focus-visible:relative has-focus-visible:outline-3 has-focus-visible:outline-solid has-focus-visible:outline-foreground sm:px-4",
                rule === option ? "bg-[#ffb8c8] font-bold" : "hover:bg-[#ffb8c8]/30",
              )}
            >
              <input type="radio" name="rule" className="sr-only" checked={rule === option} onChange={() => change(() => setRule(option))} />
              {copy.rules[option]}
            </label>
          ))}
        </fieldset>
        <p aria-live="polite" className={cn(SITE_H3, "mt-6 min-h-[3.6em] max-w-[24ch] text-pretty lg:mt-7")}>
          {copy.say[state]}
          {rule && <span className="sr-only"> {copy.top(shops.slice(0, TOP).map((shop) => shop.name).join(", "))}</span>}
        </p>
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-4 pb-3 text-[1.0625rem] font-bold">
          <p id={`${id}-list`}>{rule === null ? copy.list : copy.today}</p>
          {called.length > 0 && (
            <button
              type="button"
              className="-my-3 min-h-11 cursor-pointer underline underline-offset-4 outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-foreground"
              onClick={() => change(() => { setRule(null); setCalled([]); })}
            >
              {copy.restart}
            </button>
          )}
        </div>
        <ol ref={list} aria-labelledby={`${id}-list`} className="grid grid-cols-2 content-start gap-x-4 border-t border-foreground sm:grid-cols-4 lg:min-h-[35.5rem]">
          {shops.map((shop, order) => {
            const done = called.includes(shop.id);
            const large = rule !== null && order < TOP && !done;
            return (
              <li
                key={shop.id}
                data-shop={shop.id}
                className={
                  large
                    ? "relative z-10 col-span-full flex min-h-[3.9rem] items-center border-b border-foreground py-2.5 sm:py-1.5"
                    : cn(rule === null ? "pt-3 leading-snug" : "text-[0.9375rem] leading-[1.7rem]", rule !== null && order < TOP + 4 && (order < TOP + 2 ? "mt-4" : "sm:mt-4"))
                }
              >
                <div className={cn("min-w-0", large && "grid w-full items-center gap-x-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]")}>
                  <div className="min-w-0">
                    {done ? (
                      <button type="button" aria-label={copy.back(shop.name)} className="flex w-full cursor-pointer items-center gap-1.5 text-left outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-foreground" onClick={() => change(() => setCalled(called.filter((other) => other !== shop.id)))}>
                        <span data-name className="origin-top-left truncate">{shop.name}</span>
                        <Tick on className="h-4" />
                      </button>
                    ) : (
                      <span data-name className={cn("block w-fit max-w-full origin-top-left truncate", large ? "font-headline text-[1.375rem] font-semibold leading-tight sm:text-2xl sm:leading-tight" : rule === null && "text-[0.9375rem] font-bold leading-snug sm:text-base")}>
                        {shop.name}
                      </span>
                    )}
                    {(large || rule === null) && <span className={cn("block truncate leading-snug", large ? "text-[1.0625rem]" : "hidden text-[0.9375rem] sm:block")}>{shop.person}</span>}
                  </div>
                  {large && (
                    <div data-more className="mt-1 flex items-center justify-between gap-x-4 sm:mt-0">
                      <span className="text-[1.0625rem] leading-snug text-pretty">{reason(rule, shop, locale)}</span>
                      <label className="-my-1 flex min-h-11 shrink-0 cursor-pointer items-center gap-2 text-[1.0625rem] font-bold has-focus-visible:outline-3 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground">
                        <input type="checkbox" className="sr-only" aria-label={`${shop.name} ${copy.reached}`} checked={ticked === shop.id} onChange={() => call(shop.id, order)} />
                        <Tick on={ticked === shop.id} className="h-7" />
                        {copy.reached}
                      </label>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

/** The slip from the stage as a box to tick. */
function Tick({ on, className }: { readonly on: boolean; readonly className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 18 24" className={cn("w-auto shrink-0", className)}>
      <rect x="0.75" y="0.75" width="16.5" height="22.5" fill="#ffffff" stroke="#121212" strokeWidth="1.25" />
      <path d="M4 12.5 7.6 16.5 14 8" pathLength={1} fill="none" stroke="#2747b5" strokeWidth="2.6" className="[stroke-dasharray:1] motion-safe:transition-[stroke-dashoffset] motion-safe:duration-300" style={{ strokeDashoffset: on ? 0 : 1 }} />
    </svg>
  );
}
