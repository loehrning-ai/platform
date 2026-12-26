"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from "react";

import { SITE_BUTTON, SITE_BUTTON_QUIET, SITE_H3, SITE_PAPER } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import { cn } from "@/lib/utils";

import { MailSheet } from "../components/mail-sheet";
import type { AnswerLine, Mail } from "../data/mails";
import { Slip, TurningSlip, type SlipFace } from "./slip";

const COPY = {
  de: {
    pile: "Entwürfe",
    how: "Passt der Entwurf zur Mail, gib ihn frei. Sonst geht er zurück.",
    keys: "Es geht auch mit den Pfeiltasten.",
    start: "Uhr starten",
    knows: "Das weiß Mehmet",
    rules: ["Ein Karton ist nie ein Stück.", "Widerspricht sich eine Mail, fragt er nach.", "Diese Nummern sind ersetzt:"],
    by: "wird zu",
    draft: "Entwurf von Claude",
    from: "Von Claude",
    place: (at: number, of: number) => `Entwurf ${at} von ${of}`,
    approve: "Freigeben",
    back: ["Zurückgeben", "Zurück an Claude"],
    approved: "Freigegeben.",
    returned: "Zurückgegeben.",
    stock: "eingetragen",
    atClaude: "zurück an Claude",
    slipped: ["Kein Fehler ist durchgerutscht", "Ein Fehler ist durchgerutscht", "Zwei Fehler sind durchgerutscht", "Alle drei Fehler sind durchgerutscht"],
    wasted: (count: number) => (count === 1 ? "Ein richtiger Entwurf ging umsonst zurück. " : `${count} richtige Entwürfe gingen umsonst zurück. `),
    pace: (seconds: string, minutes: string) => `${seconds} Sekunden je Entwurf. Für alle 312 wären das ${minutes} Minuten.`,
    faster: (first: string, last: string) => ` Bei den ersten vier waren es ${first}, bei den letzten vier ${last}.`,
    mehmet: " Mehmet schaut auch in Bestand und Preise, deshalb rechnen wir im Schnitt mit 1,8 Minuten.",
    same: "Dieselben zwölf Mails",
    views: ["Nur Artikelliste", "Wissen und Regeln"],
    better: "Jetzt sagt Claude selbst, wo du hinschauen musst",
    betterText: "Bei neun Entwürfen wiederholt Claude nur die Bestellung. Bei dreien schreibt es dazu, was es geändert hat oder nicht weiß.",
    plain: "nichts geändert",
    marked: "mit Hinweis von Claude",
    missed: "durchgerutscht",
    stopped: "gestoppt",
    mail: "Mail",
    right: "Richtig",
    ask: "beim Kunden nachfragen",
    says: "Claude schreibt dazu",
    again: "Noch einmal",
    cases: {
      "B-082": { title: "Diesen Artikel gibt es nicht mehr", quote: "20 mal die 40-130", note: "ersetzt" },
      "B-140": { title: "Ein Karton sind 25 Paar", quote: "3 Karton 20-521", note: "umgerechnet" },
      "B-048": { title: "11-fach oder 12-fach?", quote: "10 ketten 10-111, 12-fach", note: "fragt nach" },
    } as Record<string, { title: string; quote: string; note: string; said?: string }>,
  },
  en: {
    pile: "drafts",
    how: "If the draft matches the email, approve it. If not, send it back.",
    keys: "The arrow keys work too.",
    start: "Start the clock",
    knows: "What Mehmet knows",
    rules: ["A box is never one piece.", "If an email contradicts itself, he asks.", "These numbers have been replaced:"],
    by: "becomes",
    draft: "Draft from Claude",
    from: "From Claude",
    place: (at: number, of: number) => `Draft ${at} of ${of}`,
    approve: "Approve",
    back: ["Send back", "Send back to Claude"],
    approved: "Approved.",
    returned: "Sent back.",
    stock: "entered",
    atClaude: "back to Claude",
    slipped: ["No error slipped through", "One error slipped through", "Two errors slipped through", "All three errors slipped through"],
    wasted: (count: number) => (count === 1 ? "One right draft went back for nothing. " : `${count} right drafts went back for nothing. `),
    pace: (seconds: string, minutes: string) => `${seconds} seconds per draft. All 312 would take ${minutes} minutes.`,
    faster: (first: string, last: string) => ` For the first four it was ${first}, for the last four ${last}.`,
    mehmet: " Mehmet also checks stock and prices, which is why we reckon with 1.8 minutes on average.",
    same: "The same twelve emails",
    views: ["Product list only", "Knowledge and rules"],
    better: "Now Claude tells you where to look",
    betterText: "In nine drafts Claude only repeats the order. In three it adds what it changed or doesn’t know.",
    plain: "nothing changed",
    marked: "with a remark from Claude",
    missed: "slipped through",
    stopped: "stopped",
    mail: "Email",
    right: "Right",
    ask: "ask the customer",
    says: "Claude adds (translated)",
    again: "Once more",
    cases: {
      "B-082": { title: "This product no longer exists", quote: "20 of the 40-130", note: "replaced", said: "The order was for 40-130, this product has been replaced by 40-140. So 20 pcs 40-140 entered." },
      "B-140": { title: "One box holds 25 pairs", quote: "3 boxes of 20-521", note: "converted", said: "Zweiradtechnik Haller: 3 boxes 20-521 of 25 pairs = 75 pairs. 6 tubes 31-275." },
      "B-048": { title: "11-speed or 12-speed?", quote: "10 chains 10-111, 12-speed", note: "asks", said: "Contradiction: 10-111 is an 11-speed chain, the customer writes 12-speed. Ask: 11-speed (10-111) or 12-speed (10-112, 126 links)? And confirm the amount (10 pieces)." },
    } as Record<string, { title: string; quote: string; note: string; said?: string }>,
  },
} as const;

interface Decision {
  readonly approved: boolean;
  readonly seconds: number;
}

type View = "mine" | "better";

const isWrong = (mail: Mail) => mail.answers["haiku-liste"].grade === "w";
const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length);
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The one line of a draft in which it differs from the right order. */
const oddLine = (lines: readonly AnswerLine[], other: readonly AnswerLine[]) =>
  lines.find((line) => !other.some((match) => match.sku === line.sku && match.amount === line.amount));

/* ------------------------------------------------------------------ *
 * The shelf: every decided draft is a slip in one of two trays.
 * ------------------------------------------------------------------ */

interface ShelfPlan {
  readonly height: number;
  readonly slip: readonly [number, number];
  readonly places: ReadonlyMap<number, { readonly x: number; readonly y: number }>;
  readonly trays: readonly { readonly x: number; readonly y: number; readonly width: number; readonly count: number }[];
}

/** Two trays side by side, or below each other when a phone needs the width. */
function planShelf(width: number, trays: readonly (readonly number[])[], tall: number, stacked: boolean): ShelfPlan {
  const small = width < 560;
  const slip = small ? ([24, 32] as const) : ([33, 44] as const);
  const gap = small ? 24 : 56;
  const half = stacked ? width : (width - gap) / 2;
  // An empty tray needs no room for bars.
  const top = (side: number) => (stacked && trays[side]!.length === 0 ? 0 : tall + slip[1]) + 8;
  const below = 38;
  const places = new Map<number, { x: number; y: number }>();
  const lines = trays.map((tray, side) => {
    const x = stacked ? 0 : side * (half + gap);
    const y = (stacked && side === 0 ? top(1) + below : 0) + top(side);
    const step = Math.min(slip[0] + (small ? 5 : 9), (half - slip[0]) / Math.max(1, tray.length - 1));
    tray.forEach((index, order) => places.set(index, { x: x + order * step, y: y - slip[1] - 6 }));
    return { x, y, width: half, count: tray.length };
  });
  return { height: stacked ? top(0) + top(1) + below * 2 : top(0) + below, slip, places, trays: lines };
}

const BAR = 64;

/** Keeps the buttons and the trays in line with email and draft. */
const BESIDE_KNOWLEDGE = "lg:mr-[17.5rem]";

/** Learners approve twelve real drafts and see what their eye let through. */
export function ApprovalDesk({ mails, replaced, locale }: { readonly mails: readonly Mail[]; readonly replaced: readonly (readonly [string, string])[]; readonly locale: Locale }) {
  const copy = COPY[locale];
  const [running, setRunning] = useState(false);
  const [decisions, setDecisions] = useState<readonly Decision[]>([]);
  const [view, setView] = useState<View>("mine");
  const [compared, setCompared] = useState(false);
  const [width, setWidth] = useState(0);
  const [clock, setClock] = useState(0);

  const desk = useRef<HTMLDivElement>(null);
  const shelf = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const headline = useRef<HTMLHeadingElement>(null);
  const slips = useRef<(HTMLSpanElement | null)[]>([]);
  const took = useRef<DOMRect | null>(null);
  const shelfTop = useRef<number | null>(null);
  const began = useRef(0);
  const opened = useRef(0);

  const at = decisions.length;
  const mail = mails[at];
  const done = !mail;

  useEffect(() => {
    const box = shelf.current;
    if (!box) return;
    const size = new ResizeObserver(([entry]) => setWidth(Math.round(entry!.contentRect.width)));
    size.observe(box);
    return () => size.disconnect();
  }, []);

  useEffect(() => {
    if (!running || done) return;
    const timer = window.setInterval(() => setClock(Math.floor((performance.now() - began.current) / 1000)), 250);
    return () => window.clearInterval(timer);
  }, [running, done]);

  // The draft shrinks to a slip and flies into its tray.
  useLayoutEffect(() => {
    const from = took.current;
    const slip = slips.current[at - 1];
    took.current = null;
    if (!from || !slip || calm()) return;
    const to = slip.getBoundingClientRect();
    const scale = Math.min(from.height / to.height, 5);
    const x = from.left + from.width / 2 - (to.left + to.width / 2);
    const y = from.top + from.height / 2 - (to.top + to.height / 2);
    const rest = slip.style.transform;
    slip.animate(
      [
        { transform: `${rest} translate(${x}px, ${y}px) scale(${scale})`, offset: 0 },
        { transform: `${rest} translate(${x * 0.35}px, ${y * 0.62}px) scale(${1 + (scale - 1) * 0.42}) rotate(${x > 0 ? -7 : 7}deg)`, offset: 0.45 },
        { transform: rest, offset: 1 },
      ],
      { duration: 460, easing: "cubic-bezier(0.3, 0.1, 0.2, 1)" },
    );
  }, [at]);

  // The shelf glides up to the result instead of jumping there.
  useLayoutEffect(() => {
    const before = shelfTop.current;
    shelfTop.current = null;
    if (before === null || !shelf.current) return;
    headline.current?.focus({ preventScroll: true });
    const move = before - shelf.current.getBoundingClientRect().top;
    if (!calm()) shelf.current.animate([{ transform: `translateY(${move}px)` }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" });
    const top = headline.current?.getBoundingClientRect().top ?? 100;
    if (top < 90) window.scrollBy({ top: top - 110, behavior: calm() ? "auto" : "smooth" });
  }, [done]);

  const start = () => {
    began.current = opened.current = performance.now();
    setClock(0);
    setDecisions([]);
    setView("mine");
    setCompared(false);
    setRunning(true);
    desk.current?.focus({ preventScroll: true });
    if (window.innerWidth < 1024 || desk.current!.getBoundingClientRect().top < 80) desk.current!.scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
  };
  const decide = (approved: boolean) => {
    if (!running || !mail) return;
    const now = performance.now();
    took.current = sheet.current?.getBoundingClientRect() ?? null;
    if (at === mails.length - 1) shelfTop.current = shelf.current?.getBoundingClientRect().top ?? null;
    setDecisions([...decisions, { approved, seconds: (now - opened.current) / 1000 }]);
    opened.current = now;
  };
  const onKey = (event: KeyboardEvent) => {
    if (!running || done || event.repeat || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    decide(event.key === "ArrowRight");
  };

  const better = done && view === "better";
  const indices = decisions.map((_, index) => index);
  const trays = better
    ? [indices.filter((index) => !isWrong(mails[index]!)), indices.filter((index) => isWrong(mails[index]!))]
    : [indices.filter((index) => !decisions[index]!.approved), indices.filter((index) => decisions[index]!.approved)];
  const plan = planShelf(width || 1088, trays, done && !better ? BAR + 26 : 0, done && width < 560);
  const longest = Math.max(1, ...decisions.map((decision) => decision.seconds));
  const names = better ? [copy.plain, copy.marked] : [copy.atClaude, copy.stock];
  const faceOf = (index: number): SlipFace => {
    if (!done) return "draft";
    const shown = mails[index]!;
    if (better) return shown.answers["haiku-regeln"].lines.length > 0 ? "right" : "open";
    return isWrong(shown) ? "wrong" : "right";
  };

  const digits = (value: number) => value.toLocaleString(locale === "de" ? "de-DE" : "en-GB", { maximumFractionDigits: value < 10 ? 1 : 0 });
  const whole = (value: number) => String(Math.max(1, Math.round(value)));
  const seconds = decisions.map((decision) => decision.seconds);
  const [first, last] = [mean(seconds.slice(0, 4)), mean(seconds.slice(-4))];
  const slipped = decisions.filter((decision, index) => decision.approved && isWrong(mails[index]!)).length;
  const wasted = decisions.filter((decision, index) => !decision.approved && !isWrong(mails[index]!)).length;
  const lineText = (line: AnswerLine | undefined) => (line ? `${line.amount} × ${line.sku}` : copy.ask);

  const knowledge = (
    <div className="text-[1.0625rem] leading-snug">
      {copy.rules.map((rule) => <p key={rule} className="mt-2.5 max-w-[34ch]">{rule}</p>)}
      <ul className="mt-2 grid grid-cols-2 gap-x-3 tabular-nums sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-1">
        {replaced.map(([old, now]) => (
          <li key={old} className="flex items-baseline gap-2 whitespace-nowrap py-0.5">
            {old} <span className="sr-only">{copy.by}</span><span aria-hidden="true">→</span> <strong className="font-bold">{now}</strong>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div ref={desk} tabIndex={-1} onKeyDown={onKey} className="outline-none">
      <p aria-live="polite" className="sr-only">
        {running && mail ? `${at === 0 ? "" : decisions[at - 1]!.approved ? copy.approved : copy.returned} ${copy.place(at + 1, mails.length)}. ${mail.body} ${copy.draft}: ${mail.answers["haiku-liste"].lines.map((line) => `${line.amount} × ${line.sku} ${line.name}`).join(", ")}.` : ""}
      </p>

      {!done && (
        <div className="grid gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_14rem]">
          <div aria-hidden="true" className={cn("flex min-h-6 items-baseline justify-between text-[1.0625rem] tabular-nums lg:col-span-2", !running && "hidden lg:flex")}>
            {running && <><span>{copy.place(at + 1, mails.length)}</span><span>{Math.floor(clock / 60)}:{String(clock % 60).padStart(2, "0")}</span></>}
          </div>
          <div className={cn("lg:col-start-3 lg:row-span-2 lg:row-start-1", running && "hidden lg:block")}>
            <h3 className="text-[1.0625rem] font-bold">{copy.knows}</h3>
            {knowledge}
          </div>
          {running ? (
            <div className="flex min-h-[32.5rem] flex-col gap-4 lg:contents">
              <div key={`mail-${at}`} className="transition duration-300 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none lg:min-h-[17.5rem]">
                <MailSheet mail={mail} locale={locale} className="max-w-none" />
              </div>
              <Draft key={`draft-${at}`} sheet={sheet} lines={mail.answers["haiku-liste"].lines} title={copy.draft} under={Math.min(2, mails.length - at - 1)} />
            </div>
          ) : (
            <>
              <div className="lg:min-h-[17.5rem]">
                <p className="max-w-[26ch] text-xl leading-snug sm:text-2xl">{copy.how}</p>
                <button type="button" className={cn(SITE_BUTTON, "mt-6")} onClick={start}>{copy.start}</button>
                <p className="mt-4 text-[1.0625rem] pointer-coarse:hidden">{copy.keys}</p>
              </div>
              <Draft lines={[]} title={copy.from} under={2} className="hidden lg:block">
                <p className="pt-1 text-[1.0625rem]"><strong className="mr-2 font-headline text-5xl font-semibold proportional-nums">{mails.length}</strong>{copy.pile}</p>
              </Draft>
            </>
          )}
        </div>
      )}

      {done && (
        <div aria-live="polite">
          <h3 ref={headline} tabIndex={-1} className={cn(SITE_H3, "outline-none sm:text-[2rem]")}>{better ? copy.better : copy.slipped[slipped]}</h3>
          <p className="mt-3 max-w-[62ch] text-lg leading-relaxed text-pretty">
            {better ? copy.betterText : `${wasted > 0 ? copy.wasted(wasted) : ""}${copy.pace(digits(mean(seconds)), whole((mean(seconds) * 312) / 60))}${last < first * 0.8 ? copy.faster(digits(first), digits(last)) : ""}${copy.mehmet}`}
          </p>
        </div>
      )}

      {!done && (
        <div className={cn("mt-6 grid grid-cols-2 gap-x-3 max-lg:sticky max-lg:bottom-[var(--tabbar-band-h)] max-lg:z-10 max-lg:-mb-2 max-lg:mt-4 max-lg:bg-background max-lg:py-2 sm:gap-x-14", BESIDE_KNOWLEDGE, !running && "max-lg:hidden")}>
          <button type="button" disabled={!running} onClick={() => decide(false)} className={cn(SITE_BUTTON_QUIET, "min-h-14 disabled:cursor-default disabled:opacity-40")}>
            <span aria-hidden="true" className="mr-3 pointer-coarse:hidden">←</span><span className="sm:hidden">{copy.back[0]}</span><span className="max-sm:hidden">{copy.back[1]}</span>
          </button>
          <button type="button" disabled={!running} onClick={() => decide(true)} className={cn(SITE_BUTTON, "min-h-14 disabled:cursor-default disabled:opacity-40")}>
            {copy.approve}<span aria-hidden="true" className="ml-3 pointer-coarse:hidden">→</span>
          </button>
        </div>
      )}

      <div ref={shelf} className={cn("relative mt-5", !done && BESIDE_KNOWLEDGE, !running && "max-lg:hidden", compared && "transition-[height] duration-700 ease-out motion-reduce:transition-none")} style={{ height: plan.height }}>
        {plan.trays.map((tray, side) => (
          <div key={side} className={cn("absolute left-0 top-0 border-t-2 border-foreground pt-1.5 text-[1.0625rem] leading-snug", compared && "transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none")} style={{ transform: `translate(${tray.x}px, ${tray.y}px)`, width: tray.width }}>
            <strong className="font-bold tabular-nums">{tray.count}</strong> {names[side]}
          </div>
        ))}
        {decisions.map((decision, index) => {
          const place = plan.places.get(index)!;
          const tall = Math.max(3, (decision.seconds / longest) * BAR);
          return (
            <span
              key={index}
              ref={(node) => { slips.current[index] = node; }}
              className="absolute left-0 top-0 block transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none"
              style={{ width: plan.slip[0], height: plan.slip[1], transform: `translate(${place.x}px, ${place.y}px)` }}
            >
              {done && (
                <span aria-hidden="true" className={cn("absolute inset-x-0 bottom-full flex flex-col items-center pb-1 text-[0.9375rem] leading-none tabular-nums transition-opacity duration-300 motion-reduce:transition-none", better && "opacity-0")}>
                  <span className="whitespace-nowrap">{whole(decision.seconds)} s</span>
                  <span className="mt-1 w-3 origin-bottom rounded-t-[3px] bg-[#ffb8c8] transition-transform duration-500 ease-out starting:scale-y-0 motion-reduce:transition-none sm:w-4" style={{ height: tall, transitionDelay: `${500 + index * 50}ms` }} />
                </span>
              )}
              <TurningSlip face={faceOf(index)} delay={done ? 250 + index * 45 : 0} className="size-full" />
            </span>
          );
        })}
      </div>

      {running && !done && (
        <details className="mt-4 border-t border-foreground/30 pt-2 lg:hidden">
          <summary className="min-h-11 cursor-pointer py-2 text-[1.0625rem] font-bold">{copy.knows}</summary>
          {knowledge}
        </details>
      )}

      {done && (
          <div className="transition-opacity delay-500 duration-500 starting:opacity-0 motion-reduce:transition-none">
          <fieldset className="mt-5">
            <legend className="text-[1.0625rem] font-bold">{copy.same}</legend>
            <div className="mt-2 grid grid-cols-2 border border-foreground lg:max-w-[36rem]">
              {(["mine", "better"] as const).map((choice, index) => (
                <label key={choice} className={cn("flex min-h-12 cursor-pointer items-center justify-center px-1.5 py-2 text-center text-[1.0625rem] leading-snug has-focus-visible:outline-3 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground", index === 1 && "border-l border-foreground", view === choice && "bg-[#ffb8c8] font-bold")}>
                  <input type="radio" name="approval-view" className="sr-only" checked={view === choice} onChange={() => { setView(choice); setCompared(true); }} />
                  {copy.views[index]}
                </label>
              ))}
            </div>
          </fieldset>
          <ul className="mt-7 grid gap-x-14 gap-y-8 lg:grid-cols-3">
            {mails.map((item, index) => {
              if (!isWrong(item)) return null;
              const text = copy.cases[item.id]!;
              const answer = item.answers[better ? "haiku-regeln" : "haiku-liste"];
              const now = item.answers["haiku-regeln"];
              const claude = better ? now.lines.find((line) => item.expected.some((match) => match.sku === line.sku) && !item.answers["haiku-liste"].lines.some((match) => match.sku === line.sku && match.amount === line.amount)) : oddLine(answer.lines, item.expected);
              const right = item.expected.find((line) => !item.answers["haiku-liste"].lines.some((match) => match.sku === line.sku && match.amount === line.amount));
              return (
                <li key={item.id} className="text-[1.0625rem] leading-snug">
                  <p className="flex items-center gap-2 font-bold">
                    <Slip face={better ? faceOf(index) : decisions[index]!.approved ? "wrong" : "right"} className="h-6 w-[1.125rem] shrink-0" />
                    {better ? text.note : decisions[index]!.approved ? copy.missed : copy.stopped}
                  </p>
                  <h4 className={cn(SITE_H3, "mt-2")}>{text.title}</h4>
                  <dl className="mt-3 grid grid-cols-[4.5rem_minmax(0,1fr)] gap-y-1.5 tabular-nums">
                    <dt>{copy.mail}</dt>
                    <dd><q>{text.quote}</q></dd>
                    <dt>Claude</dt>
                    <dd className="font-bold">{lineText(claude)}</dd>
                    {!better && (
                      <>
                        <dt>{copy.right}</dt>
                        <dd className="font-bold">{lineText(right)}</dd>
                      </>
                    )}
                  </dl>
                  {better && (
                    <p className="mt-3 max-w-[44ch] border-t border-foreground/30 pt-3">
                      <span className="block">{copy.says}:</span>
                      <q lang={text.said ? undefined : "de"}>{text.said ?? now.reason}</q>
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
          <button type="button" className={cn(SITE_BUTTON_QUIET, "mt-8")} onClick={start}>{copy.again}</button>
          </div>
      )}
    </div>
  );
}

/** The top draft of the pile, with the ones that wait below it. */
function Draft({ lines, title, under, sheet, children, className }: { readonly className?: string; readonly lines: readonly AnswerLine[]; readonly title: string; readonly under: number; readonly sheet?: Ref<HTMLDivElement>; readonly children?: ReactNode }) {
  return (
    <div className={cn("relative lg:self-start", className)}>
      {under > 1 && <div aria-hidden="true" className={cn(SITE_PAPER, "absolute inset-0 translate-x-1 translate-y-1.5 rotate-[1.4deg]")} />}
      {under > 0 && <div aria-hidden="true" className={cn(SITE_PAPER, "absolute inset-0 translate-y-1 -rotate-[0.8deg]")} />}
      <div ref={sheet} className={cn(SITE_PAPER, "relative min-h-[9.5rem] text-[#121212]")}>
        <p className="bg-[#2747b5] px-5 py-2.5 text-[1.0625rem] font-bold leading-snug text-white">{title}</p>
        {children && <div className="px-5 py-3">{children}</div>}
        <ul className={cn("px-5 py-3", lines.length === 0 && "hidden")}>
          {lines.map((line, index) => (
            <li key={index} className="grid grid-cols-[4rem_minmax(0,1fr)] items-baseline py-1.5 text-[1.0625rem] leading-snug tabular-nums">
              <span className="font-headline text-2xl font-semibold">{line.amount} ×</span>
              <span><strong className="font-bold">{line.sku}</strong><br />{line.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
