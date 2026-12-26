"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

import { SITE_BUTTON_QUIET, SITE_H3 } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import { cn } from "@/lib/utils";

import { AnswerOfClaude } from "../components/answer";
import { MailSheet } from "../components/mail-sheet";
import type { Grade, Mail } from "../data/mails";
import week from "../data/week.json";
import { KIND_GROUPS } from "../stage/scenes/charts";
import { compactMail } from "./compact-mail";
import { TurningSlip, type SlipFace } from "./slip";

const SIZE = 20;
const ROUNDS = ["haiku-liste", "haiku-regeln"] as const;
type Round = (typeof ROUNDS)[number];

const COPY = {
  de: {
    presets: ["Die ersten 20", "20 zufällig", "Leeren"],
    kind: "Art der Mail",
    inWeek: "In der Woche",
    inTest: "Im Test",
    total: (at: number) => `${at} von ${SIZE}`,
    more: (kind: string) => `Eine Mail mehr: ${kind}`,
    less: (kind: string) => `Eine Mail weniger: ${kind}`,
    emptyTitle: "Dein Test ist noch leer",
    emptyText: "Nimm 20 Mails auf einen Schlag oder wähl selbst nach Art.",
    finds: ["Dein Test findet keine der vier", "Dein Test findet eine von vier", "Dein Test findet zwei von vier", "Dein Test findet drei von vier", "Dein Test findet alle vier"],
    score: (right: number, all: number) => `${right} von ${all} Antworten stimmen.`,
    misses: (count: number) => `Es fehlen noch Arten mit ${count} der 46 Fehler.`,
    complete: "Das ist gut so: Ein Test soll Fehler zeigen.",
    clean: "Mit Regeln kein falscher Eintrag",
    cleanText: "So siehst du, ob eine Änderung geholfen hat.",
    blind: (count: number) => `Zu den Arten mit ${count} der 46 Fehler sagt dein Test aber nichts.`,
    round: "Was Claude bekommt",
    rounds: ["Nur Artikelliste", "Wissen und Regeln"],
    wrong: "Die 46 falschen aus Runde 1",
    hidden: "noch nicht gefunden",
    wrongOnes: (count: number) => `${count} falsche`,
    pick: "Tipp auf einen Zettel und lies die Mail.",
    open: (id: string, grade: string) => `Mail ${id} lesen, ${grade}`,
    grades: { r: "richtig", o: "offen gelassen", w: "falsch", m: "keine Antwort" },
    right: "Richtig wäre",
    ask: "Den Kunden fragen",
    forward: "An Kollegen weiterleiten",
  },
  en: {
    presets: ["The first 20", "20 at random", "Clear"],
    kind: "Kind of email",
    inWeek: "In the week",
    inTest: "In the test",
    total: (at: number) => `${at} of ${SIZE}`,
    more: (kind: string) => `One more email: ${kind}`,
    less: (kind: string) => `One email fewer: ${kind}`,
    emptyTitle: "Your test is still empty",
    emptyText: "Take 20 emails in one go or choose them by kind.",
    finds: ["Your test finds none of the four", "Your test finds one of four", "Your test finds two of four", "Your test finds three of four", "Your test finds all four"],
    score: (right: number, all: number) => `${right} of ${all} answers are right.`,
    misses: (count: number) => `It misses the kinds behind ${count} of the 46 errors.`,
    complete: "That’s good: a test should show errors.",
    clean: "With the rules, no wrong entry",
    cleanText: "This is how you see whether a change has helped.",
    blind: (count: number) => `But your test says nothing about the kinds behind ${count} of the 46 errors.`,
    round: "What Claude gets",
    rounds: ["Product list only", "Knowledge and rules"],
    wrong: "The 46 wrong ones from round 1",
    hidden: "not found yet",
    wrongOnes: (count: number) => `${count} wrong`,
    pick: "Tap a slip to read the email.",
    open: (id: string, grade: string) => `Read email ${id}, ${grade}`,
    grades: { r: "right", o: "left open", w: "wrong", m: "no answer" },
    right: "The right entry",
    ask: "Ask the customer",
    forward: "Forward to a colleague",
  },
} as const;

const FACES: Record<Grade, SlipFace> = { r: "right", o: "open", w: "wrong", m: "faint" };
const gradeAt = (round: Round, index: number) => week.grades[round][index] as Grade;

/** The mails of every kind in the order in which they came in. */
const MEMBERS = new Map(KIND_GROUPS.map((group) => [group.id, week.kinds.flatMap((kind, index) => (kind === group.id ? [index] : []))]));

/** The four kinds that Claude entered wrongly in round 1, with their mails. */
const FAILING = KIND_GROUPS.map((group) => ({ ...group, wrong: MEMBERS.get(group.id)!.filter((index) => gradeAt("haiku-liste", index) === "w") })).filter((group) => group.wrong.length > 0);

/** Twenty different mails; the same seed always gives the same ones. */
function draw(seed: number): number[] {
  let state = seed;
  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const all = week.ids.map((_, index) => index);
  for (let i = 0; i < SIZE; i++) {
    const j = i + Math.floor(next() * (all.length - i));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return all.slice(0, SIZE).sort((a, b) => a - b);
}

type Reader = (index: number, locale: Locale) => Mail;
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The learner picks twenty old mails and sees which errors the test finds. */
export function TestBench({ locale }: { readonly locale: Locale }) {
  const copy = COPY[locale];
  const [test, setTest] = useState<readonly number[]>([]);
  const [draws, setDraws] = useState(0);
  const [round, setRound] = useState<Round>("haiku-liste");
  const [open, setOpen] = useState<number | null>(null);
  const [mail, setMail] = useState<Mail | null>(null);
  const reader = useRef<Reader | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  /** On a phone a tapped slip brings its mail up; an added one does not. */
  const tapped = useRef(false);
  const row = useRef(new Map<number, HTMLButtonElement>());

  useEffect(() => {
    if (open === null) return;
    let current = true;
    const show = async () => {
      reader.current ??= (await import("../data/mails")).mailAt;
      if (current) setMail(compactMail(reader.current(open, locale)));
    };
    void show();
    return () => {
      current = false;
    };
  }, [open, locale]);

  const comeUp = () => {
    tapped.current = false;
    if (window.matchMedia("(width < 64rem)").matches) sheet.current?.scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" });
  };
  useEffect(() => {
    if (tapped.current && mail) comeUp();
  }, [mail]);
  const read = (index: number) => {
    if (index === open) return comeUp();
    tapped.current = true;
    setOpen(index);
  };

  const chosen = (kind: string) => test.filter((index) => week.kinds[index] === kind);
  const change = (next: readonly number[]) => {
    for (const index of test) if (!next.includes(index)) drop(row.current.get(index));
    const added = next.filter((index) => !test.includes(index));
    const error = added.find((index) => gradeAt(round, index) === "w");
    if (error !== undefined) setOpen(error);
    else if (open !== null && !next.includes(open)) setOpen(null);
    setTest(next);
  };
  const add = (kind: string) => {
    const next = MEMBERS.get(kind)!.find((index) => !test.includes(index));
    if (next === undefined) return;
    if (test.length < SIZE) return change([...test, next]);
    // A full test swaps: the biggest group gives one mail away.
    const from = KIND_GROUPS.map((group) => ({ id: group.id, list: chosen(group.id) })).filter((group) => group.id !== kind).sort((a, b) => b.list.length - a.list.length)[0]!;
    const out = from.list[from.list.length - 1];
    if (out !== undefined) change([...test.filter((index) => index !== out), next]);
  };
  const remove = (kind: string) => {
    const list = chosen(kind);
    change(test.filter((index) => index !== list[list.length - 1]));
  };

  const found = new Set(FAILING.filter((group) => group.wrong.some((index) => test.includes(index))).map((group) => group.id));
  const missed = FAILING.filter((group) => !found.has(group.id));
  const right = test.filter((index) => gradeAt(round, index) === "r").length;
  const after = round === "haiku-regeln";
  const title = test.length === 0 ? copy.emptyTitle : after ? copy.clean : copy.finds[found.size];
  const unseen = missed.reduce((sum, group) => sum + group.wrong.length, 0);
  const rest = test.length === 0 ? copy.emptyText : after
    ? unseen > 0 ? copy.blind(unseen) : copy.cleanText
    : unseen > 0 ? copy.misses(unseen) : copy.complete;
  // The fullest row decides how far the slips stand apart, in every row.
  const gaps = Math.max(1, ...KIND_GROUPS.map((group) => chosen(group.id).length - 1));
  const shown = open !== null && mail?.index === open ? mail : null;
  const answer = shown?.answers[round];

  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_21rem] lg:grid-rows-[auto_auto_1fr] lg:gap-x-10 xl:grid-cols-[minmax(0,1fr)_25rem] xl:gap-x-14">
      <div className="max-lg:contents">
        <div className="flex flex-wrap items-center gap-2 max-lg:order-1 sm:gap-3">
          <button type="button" className={cn(SITE_BUTTON_QUIET, "px-4 sm:px-5")} onClick={() => change(week.ids.slice(0, SIZE).map((_, index) => index))}>{copy.presets[0]}</button>
          <button type="button" className={cn(SITE_BUTTON_QUIET, "px-4 sm:px-5")} onClick={() => { change(draw(draws + 3)); setDraws(draws + 1); }}>{copy.presets[1]}</button>
          {test.length > 0 && <button type="button" className="min-h-12 cursor-pointer px-2 text-[1.0625rem] font-bold underline underline-offset-4" onClick={(event) => { (event.currentTarget.previousElementSibling as HTMLElement).focus({ preventScroll: true }); change([]); }}>{copy.presets[2]}</button>}
        </div>
        <div aria-live="polite" className="max-lg:order-2 max-lg:sticky max-lg:top-[var(--nav-h-compact)] max-lg:z-10 max-lg:-mx-5 max-lg:border-b max-lg:border-foreground max-lg:bg-background max-lg:px-5 max-lg:py-3 max-lg:sm:-mx-8 max-lg:sm:px-8 lg:mt-6">
          <p className={SITE_H3}>{title}</p>
          <p className="mt-1.5 text-[1.0625rem] leading-snug text-pretty">{test.length > 0 && <strong className="font-bold">{copy.score(right, test.length)} </strong>}{rest}</p>
        </div>
      </div>

      <fieldset disabled={test.length === 0} className="disabled:opacity-40 max-lg:order-4 lg:self-end">
        <legend className="text-[1.0625rem] font-bold">{copy.round}</legend>
        <div className="mt-2 grid grid-cols-2 border border-foreground">
          {ROUNDS.map((choice, index) => (
            <label key={choice} className={cn("flex min-h-12 cursor-pointer items-center justify-center px-1.5 py-2 text-center text-[1.0625rem] leading-snug has-focus-visible:outline-3 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground", index === 1 && "border-l border-foreground", round === choice && "bg-[#ddf45a] font-bold")}>
              <input type="radio" name="test-round" className="sr-only" checked={round === choice} onChange={() => setRound(choice)} />
              {copy.rounds[index]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="max-lg:order-3">
        <div aria-hidden="true" className="flex items-baseline justify-between gap-4 border-b border-foreground pb-2 text-[1.0625rem] lg:grid lg:grid-cols-[14rem_8.5rem_minmax(0,1fr)] lg:gap-0 xl:grid-cols-[12.5rem_6.5rem_8.5rem_minmax(0,1fr)]">
          <span>{copy.kind}</span>
          <span className="max-xl:hidden">{copy.inWeek}</span>
          <span className="lg:text-center">{copy.inTest}</span>
          <strong className="hidden text-right font-bold tabular-nums lg:block">{copy.total(test.length)}</strong>
        </div>
        <ul style={{ "--gaps": gaps } as CSSProperties}>
          {KIND_GROUPS.map((group) => {
            const name = group.text[locale];
            const list = chosen(group.id);
            const all = MEMBERS.get(group.id)!.length;
            return (
              <li key={group.id} className="grid min-h-[3.75rem] grid-cols-[minmax(0,1fr)_8.5rem] items-center border-b border-foreground/25 py-1 text-[1.0625rem] leading-snug lg:min-h-12 lg:grid-cols-[14rem_8.5rem_minmax(0,1fr)] xl:grid-cols-[12.5rem_6.5rem_8.5rem_minmax(0,1fr)] lg:py-0">
                <span className={cn("max-lg:self-end", list.length === 0 && "max-lg:row-span-2 max-lg:self-center")}>{name}<span className="ml-2 tabular-nums xl:hidden">({all})</span></span>
                <span className="tabular-nums max-xl:hidden">{all}</span>
                <span className="flex items-center justify-between max-lg:col-start-2 max-lg:row-span-2 max-lg:row-start-1">
                  <Step label={copy.less(name)} sign="−" disabled={list.length === 0} onClick={() => remove(group.id)} />
                  <strong className="min-w-6 text-center font-bold tabular-nums">{list.length}</strong>
                  <Step label={copy.more(name)} sign="+" disabled={list.length === all || list.length === SIZE} onClick={() => add(group.id)} />
                </span>
                <span className={cn("flex h-8 items-center lg:pl-5", list.length === 0 && "max-lg:hidden")}>
                  {list.map((index, order) => {
                    const grade = gradeAt(round, index);
                    return (
                      <PickedSlip
                        key={index}
                        face={FACES[grade]}
                        order={order}
                        active={open === index}
                        label={copy.open(week.ids[index]!, copy.grades[grade])}
                        hold={(node) => { if (node) row.current.set(index, node); else row.current.delete(index); }}
                        onClick={() => read(index)}
                      />
                    );
                  })}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="max-lg:order-5 lg:col-start-1 lg:row-start-3">
        <p className="text-[1.0625rem] font-bold">{copy.wrong}</p>
        <ul className="mt-1.5 space-y-1 text-[1.0625rem] leading-snug">
          {FAILING.map((group) => (
            <li key={group.id} className="grid grid-cols-[11.5rem_minmax(0,1fr)] items-center">
              <span className={cn(found.has(group.id) && "font-bold")}>{found.has(group.id) ? group.text[locale] : copy.hidden}</span>
              <span role="img" aria-label={copy.wrongOnes(group.wrong.length)} className="flex flex-wrap gap-0.5">
                {group.wrong.map((index, order) => (
                  <TurningSlip key={index} face={!found.has(group.id) ? "faint" : after ? FACES[gradeAt(round, index)] : "wrong"} delay={order * 18} small className="h-[0.6875rem] w-2" />
                ))}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Beside the table the mail starts at its top, on a phone it comes last. */}
      <div ref={sheet} aria-live="polite" className="lg:col-start-2 lg:row-span-2 lg:row-start-2 max-lg:order-6 max-lg:scroll-mt-32 max-lg:border-t max-lg:border-foreground max-lg:pt-5">
        {!shown || !answer ? (
          <p className="text-[1.0625rem]">{copy.pick}</p>
        ) : (
          <div key={shown.id} className="transition duration-300 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none">
            <MailSheet mail={shown} locale={locale} />
            <div className={cn("mt-4", answer.grade !== "r" && "grid grid-cols-2 gap-x-6")}>
              <AnswerOfClaude answer={answer} locale={locale} />
              {answer.grade !== "r" && (
                <div className="text-[1.0625rem] leading-normal">
                  <p className="font-bold">{copy.right}</p>
                  {shown.expected.length > 0 ? (
                    <ul className="mt-2 space-y-1">
                      {shown.expected.map((line) => <li key={line.sku} className="tabular-nums">{line.amount} × {line.sku} {line.name}</li>)}
                    </ul>
                  ) : (
                    <p className="mt-2">{shown.action === "rueckfrage" ? copy.ask : copy.forward}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Without the rules Claude could not ask: it only left a gap, so "asks" would be wrong here. */

function Step({ sign, label, disabled, onClick }: { readonly sign: string; readonly label: string; readonly disabled: boolean; readonly onClick: () => void }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className="flex size-11 cursor-pointer items-center justify-center rounded-md text-2xl leading-none outline-none hover:bg-foreground/8 focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-foreground disabled:cursor-default disabled:opacity-25 disabled:hover:bg-transparent">
      <span aria-hidden="true">{sign}</span>
    </button>
  );
}

/** Lets a slip fall out of its row after the test has changed. */
function drop(node: HTMLButtonElement | undefined) {
  if (!node || calm()) return;
  const box = node.getBoundingClientRect();
  const ghost = node.cloneNode(true) as HTMLElement;
  ghost.setAttribute("aria-hidden", "true");
  ghost.tabIndex = -1;
  Object.assign(ghost.style, { position: "fixed", left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`, pointerEvents: "none", zIndex: "5" });
  document.body.append(ghost);
  ghost.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(34px) rotate(14deg)", opacity: 0 }], { duration: 380, easing: "ease-in" }).onfinish = () => ghost.remove();
}

/** One mail of the test: it slides in as a draft and turns to its grade. */
function PickedSlip({ face, order, active, label, hold, onClick }: { readonly face: SlipFace; readonly order: number; readonly active: boolean; readonly label: string; readonly hold: (node: HTMLButtonElement | null) => void; readonly onClick: () => void }) {
  const button = useRef<HTMLButtonElement | null>(null);
  const [graded, setGraded] = useState(false);
  const place = useRef(order);

  useLayoutEffect(() => {
    const wait = place.current * 28;
    if (!calm()) button.current?.animate([{ transform: "translateX(-5rem)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380, delay: wait, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "backwards" });
    const timer = window.setTimeout(() => setGraded(true), calm() ? 0 : wait + 260);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <span className="w-[min(1.875rem,calc((100%_-_1.5rem)/var(--gaps)))] shrink-0 last:w-6">
      <button
        ref={(node) => { button.current = node; hold(node); }}
        type="button"
        aria-label={label}
        aria-pressed={active}
        onClick={onClick}
        className={cn("relative block h-8 w-6 cursor-pointer outline-none transition-transform duration-200 after:absolute after:inset-x-0 after:-bottom-[0.3125rem] after:h-0.5 after:origin-left after:scale-x-0 after:bg-foreground after:transition-transform after:duration-200 hover:z-10 hover:-translate-y-0.5 focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-foreground motion-reduce:transition-none", active && "z-10 after:scale-x-100")}
      >
        <TurningSlip face={graded ? face : "draft"} className="size-full" />
      </button>
    </span>
  );
}
