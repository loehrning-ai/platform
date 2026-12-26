"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { SITE_BUTTON } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import { cn } from "@/lib/utils";

import { planKey, useStored } from "../components/store";
import { COLUMNS, HIGHEST, MONDAY, SHEETS, type DefinitionId } from "./eine-frage-zahlen";

const ANSWERS = [
  { id: "bestellt", person: "Jana" },
  { id: "eingetragen", person: "Mehmet" },
  { id: "verschickt", person: "Ines" },
] as const satisfies readonly { readonly id: DefinitionId; readonly person: string }[];

const COPY = {
  de: {
    legend: "Drei Antworten auf die Frage",
    said: (euros: string) => `„${euros} Euro“`,
    why: "Warum?",
    meaning: { bestellt: "am Montag bestellt", eingetragen: "am Montag eingetragen", verschickt: "am Montag verschickt" },
    query: ["SELECT SUM(wert)", "FROM berichte.bestellungen", (id: DefinitionId) => `WHERE DATE(${id}_am)`, "  = '2026-12-14'"],
    queryName: "Die Abfrage in BigQuery",
    orders: "Bestellungen am Montag",
    days: [["Mo", "Montag"], ["Di", "Dienstag"], ["Mi", "Mittwoch"], ["Do", "Donnerstag"], ["Fr", "Freitag"], ["Mo", "Montag"]],
    after: "danach",
    note: {
      bestellt: () => "Blau ist alles, was am Montag bestellt wurde.",
      eingetragen: (later: number) => `${later} blaue Zettel trägt Mehmet erst am Dienstag ein.`,
      verschickt: (later: number) => `Kofi packt bis 15 Uhr. ${later} blaue Zettel gehen erst am Dienstag raus.`,
    },
    fix: "Das gilt ab jetzt für alle",
    same: "Jetzt sagen alle dasselbe.",
    saved: "Der Satz steht in deinem Plan.",
    kept: "In deinem Plan steht schon ein eigener Satz. Der bleibt.",
    again: "Noch einmal",
    sentence: {
      bestellt: "Verkauft ist eine Bestellung an dem Tag, an dem sie eingeht. Listenpreis, ohne Umsatzsteuer.",
      eingetragen: "Verkauft ist eine Bestellung an dem Tag, an dem sie im System steht. Listenpreis, ohne Umsatzsteuer.",
      verschickt: "Verkauft ist eine Bestellung an dem Tag, an dem sie das Lager verlässt. Listenpreis, ohne Umsatzsteuer.",
    },
  },
  en: {
    legend: "Three answers to the question",
    said: (euros: string) => `“${euros} euros”`,
    why: "Why?",
    meaning: { bestellt: "ordered on Monday", eingetragen: "entered on Monday", verschickt: "shipped on Monday" },
    query: ["SELECT SUM(value)", "FROM reports.orders", (id: DefinitionId) => `WHERE DATE(${{ bestellt: "ordered", eingetragen: "entered", verschickt: "shipped" }[id]}_at)`, "  = '2026-12-14'"],
    queryName: "The query in BigQuery",
    orders: "orders on Monday",
    days: [["Mon", "Monday"], ["Tue", "Tuesday"], ["Wed", "Wednesday"], ["Thu", "Thursday"], ["Fri", "Friday"], ["Mon", "Monday"]],
    after: "after",
    note: {
      bestellt: () => "Blue is everything that was ordered on Monday.",
      eingetragen: (later: number) => `Mehmet only gets to ${later} of the blue slips on Tuesday.`,
      verschickt: (later: number) => `Kofi packs until 3 pm. ${later} blue slips leave on Tuesday.`,
    },
    fix: "This counts for everybody now",
    same: "Now everybody says the same.",
    saved: "The sentence is in your plan.",
    kept: "Your plan already holds a sentence of your own. It stays.",
    again: "Once more",
    sentence: {
      bestellt: "An order is sold on the day it arrives. List price, without VAT.",
      eingetragen: "An order is sold on the day it is in the system. List price, without VAT.",
      verschickt: "An order is sold on the day it leaves the warehouse. List price, without VAT.",
    },
  },
} as const;

const OURS: readonly string[] = [...Object.values(COPY.de.sentence), ...Object.values(COPY.en.sentence)];

/** Slips per row of a column, on a phone and from there on. */
const ROW = { tall: 5, wide: 6 } as const;
/** Room between two days, in slips. */
const GAP = 1.1;
const units = (row: number) => COLUMNS * row + (COLUMNS - 1) * GAP;
const place = (row: number, [day, rank]: readonly [number, number]) => [day * (row + GAP) + (rank % row), Math.floor(rank / row)] as const;
const CHART = {
  "--tall": `calc(100cqw / ${units(ROW.tall)})`,
  "--wide": `calc(100cqw / ${units(ROW.wide)})`,
  "--tall-rows": Math.ceil(HIGHEST / ROW.tall),
  "--wide-rows": Math.ceil(HIGHEST / ROW.wide),
} as CSSProperties;

/** Counts from the old number to the new one, at once with reduced motion. */
function Count({ value, locale }: { readonly value: number; readonly locale: Locale }) {
  const [shown, setShown] = useState(value);
  const now = useRef(value);
  useEffect(() => {
    const from = now.current;
    if (from === value) return;
    const time = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 600;
    const start = performance.now();
    let request = requestAnimationFrame(function step(at) {
      const part = time === 0 ? 1 : Math.min(1, (at - start) / time);
      now.current = Math.round(from + (value - from) * (1 - (1 - part) ** 3));
      setShown(now.current);
      if (part < 1) request = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(request);
  }, [value]);
  return <>{shown.toLocaleString(locale === "de" ? "de-DE" : "en-GB")}</>;
}

/** Three people, three numbers, one table. The learner decides which counts. */
export function EineFrage({ locale }: { readonly locale: Locale }) {
  const copy = COPY[locale];
  const [choice, setChoice] = useState<DefinitionId>("bestellt");
  const [seen, setSeen] = useState<readonly DefinitionId[]>(["bestellt"]);
  const [fixed, setFixed] = useState(false);
  const [plan, setPlan] = useStored(planKey("definition"));
  const own = Boolean(plan?.trim()) && !OURS.includes(plan!);
  const monday = MONDAY[choice];

  const choose = (id: DefinitionId) => {
    setChoice(id);
    setFixed(false);
    if (!seen.includes(id)) setSeen([...seen, id]);
  };
  const fix = () => {
    setFixed(true);
    if (!own) setPlan(copy.sentence[choice]);
  };

  return (
    <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:grid-rows-[auto_1fr] lg:gap-y-6">
      <fieldset>
        <legend className="sr-only">{copy.legend}</legend>
        {ANSWERS.map(({ id, person }) => {
          const open = seen.includes(id);
          return (
            <label
              key={id}
              className={cn(
                "grid min-h-20 cursor-pointer grid-cols-[4.25rem_minmax(0,1fr)] content-center items-baseline border-t border-foreground px-3 py-3 transition-colors duration-200 last-of-type:border-b has-focus-visible:relative has-focus-visible:outline-3 has-focus-visible:outline-solid has-focus-visible:outline-foreground sm:grid-cols-[5.25rem_minmax(0,1fr)] sm:px-4 lg:min-h-24",
                fixed || choice === id ? "bg-[#a9ddfc]" : "hover:bg-[#a9ddfc]/25",
              )}
            >
              <input type="radio" name="definition" className="sr-only" checked={choice === id} onChange={() => choose(id)} />
              <span className="text-[1.0625rem] font-bold">{person}</span>
              <span>
                <span className="block whitespace-nowrap font-headline text-[1.75rem] font-semibold leading-tight tabular-nums">
                  <SaidEuros value={MONDAY[fixed ? choice : id].euros} locale={locale} />
                </span>
                <span className={cn("mt-0.5 block text-[1.0625rem] leading-snug", !open && !fixed && "underline underline-offset-4")}>
                  {fixed ? copy.meaning[choice] : open ? copy.meaning[id] : copy.why}
                </span>
              </span>
            </label>
          );
        })}
      </fieldset>

      <div className="flex flex-col lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <p aria-hidden="true" className="leading-none">
          <span className="font-headline text-5xl font-semibold tabular-nums sm:text-6xl"><Count value={monday.orders} locale={locale} /></span>{" "}
          <span className="ml-1 text-lg">{copy.orders}</span>
        </p>
        <Week choice={choice} locale={locale} />
        <p className="mt-5 min-h-[3.25em] text-[1.0625rem] leading-relaxed text-pretty sm:min-h-0" aria-live="polite">
          <span className="sr-only">{monday.orders} {copy.orders}. </span>
          {copy.note[choice](monday.later)}
        </p>
        <div className="mt-6 flex min-h-20 flex-wrap items-center gap-x-6 sm:min-h-12 lg:mt-auto lg:pt-5">
          <button
            type="button"
            className={fixed ? "order-last min-h-11 cursor-pointer text-[1.0625rem] font-bold underline underline-offset-4 outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground" : SITE_BUTTON}
            onClick={fixed ? () => setFixed(false) : fix}
          >
            {fixed ? copy.again : copy.fix}
          </button>
          <p role="status" className="text-[1.0625rem] leading-relaxed">
            {fixed && <><strong className="font-bold">{copy.same}</strong> {own ? copy.kept : copy.saved}</>}
          </p>
        </div>
      </div>

      <div>
        <p className="text-[1.0625rem] font-bold">{copy.queryName}</p>
        <pre className="mt-2 font-mono text-[0.9375rem] leading-7">
          {copy.query.map((line, index) =>
            typeof line === "string" ? (
              <span key={index} className="block px-1.5">{line}</span>
            ) : (
              <mark key={index} className="block w-fit bg-[#a9ddfc] px-1.5 font-bold text-foreground">{line(choice)}</mark>
            ),
          )}
        </pre>
      </div>
    </div>
  );
}

function SaidEuros({ value, locale }: { readonly value: number; readonly locale: Locale }) {
  const [before, after] = COPY[locale].said("|").split("|");
  return (
    <>
      <span className="sr-only">{COPY[locale].said(value.toLocaleString(locale === "de" ? "de-DE" : "en-GB"))}</span>
      <span aria-hidden="true">{before}<Count value={value} locale={locale} />{after}</span>
    </>
  );
}

/** Every order as a slip in the day it counts for. */
function Week({ choice, locale }: { readonly choice: DefinitionId; readonly locale: Locale }) {
  const copy = COPY[locale];
  return (
    <div aria-hidden="true" className="mt-6 [container-type:inline-size]">
      <div
        style={CHART}
        className="relative h-[calc(var(--u)*var(--rows)*1.32)] [--rows:var(--tall-rows)] [--u:var(--tall)] sm:[--rows:var(--wide-rows)] sm:[--u:var(--wide)]"
      >
        {SHEETS.map((sheet) => {
          const [tx, ty] = place(ROW.tall, sheet.places[choice]);
          const [wx, wy] = place(ROW.wide, sheet.places[choice]);
          return (
            <span
              key={sheet.index}
              style={{ "--tx": tx, "--ty": ty, "--wx": wx, "--wy": wy, transitionDelay: `${(sheet.places[choice][1] % 30) * 7}ms` } as CSSProperties}
              className={cn(
                "absolute bottom-0 left-0 before:absolute before:left-[18%] before:top-[24%] before:h-px before:w-[38%] before:bg-[#121212]/70 after:absolute after:left-[18%] after:top-[48%] after:h-px after:w-[60%] after:bg-[#121212]/30 h-[calc(var(--u)*1.1)] w-[calc(var(--u)*0.82)] border border-[#121212]/55 [--x:var(--tx)] [--y:var(--ty)] [transform:translate(calc(var(--x)*var(--u)),calc(var(--y)*var(--u)*-1.32))] sm:[--x:var(--wx)] sm:[--y:var(--wy)] motion-safe:transition-transform motion-safe:duration-[600ms] motion-safe:ease-[cubic-bezier(0.22,0.8,0.3,1)]",
                sheet.monday ? "z-10 bg-[#a9ddfc]" : "bg-white",
              )}
            />
          );
        })}
      </div>
      <div className="mt-2 flex justify-between">
        {copy.days.map(([short, long], day) => (
          <span key={day} className={cn("w-[14.2%] border-t-2 border-foreground pt-1.5 text-[0.9375rem] leading-tight sm:text-[1.0625rem]", day === 0 && "font-bold")}>
            <span className="sm:hidden">{short}</span>
            <span className="hidden sm:inline">{long}</span>
            {day === COLUMNS - 1 && <span className="block">{copy.after}</span>}
          </span>
        ))}
      </div>
    </div>
  );
}
