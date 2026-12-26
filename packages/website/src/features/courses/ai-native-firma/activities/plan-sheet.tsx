"use client";

import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";

import { SITE_BUTTON, SITE_BUTTON_QUIET, SITE_H3, SITE_PAPER } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import { cn } from "@/lib/utils";

import { CopyButton } from "../components/copy-button";
import { planKey, useStored } from "../components/store";
import type { PlanField } from "../lessons/types";
import "./plan-sheet.css";

export interface SheetField {
  readonly id: string;
  readonly kind: PlanField["kind"];
  readonly label: string;
  readonly unit?: string;
  readonly example: string;
}

export interface PlanStep {
  readonly id: string;
  readonly title: string;
  readonly colour: string;
  readonly lessons: readonly { readonly number: number; readonly title: string; readonly href: string; readonly fields: readonly SheetField[] }[];
}

const COPY = {
  de: {
    firm: "Eure Firma",
    hours: "Stunden Arbeit pro Woche",
    lesson: (number: number) => `Lektion ${number}`,
    mine: (count: number, all: number) => `${count} von ${all} Zeilen sind von dir.`,
    pale: "Helle Zeilen sind das Beispiel von Speichenhof.",
    print: "Drucken oder PDF",
    copy: "Als Text kopieren",
    next: "Weiter ausfüllen",
    legend: "Helle Schrift: Beispiel der erfundenen Firma Speichenhof",
    open: "offen",
    plan: "Plan",
  },
  en: {
    firm: "Your company",
    hours: "hours of work per week",
    lesson: (number: number) => `Lesson ${number}`,
    mine: (count: number, all: number) => `${count} of ${all} lines are yours.`,
    pale: "Pale lines are the example of Speichenhof.",
    print: "Print or PDF",
    copy: "Copy as text",
    next: "Next empty line",
    legend: "Pale text: example of the invented company Speichenhof",
    open: "open",
    plan: "Plan",
  },
} as const;

/** The three fields of lesson 1 from which the hours are worked out. */
const NAME = "ablauf";
const COUNT = "faelle";
const MINUTES = "minuten";
const FIRM = "firma";
const LENGTH = { text: 160, long: 600, number: 9 } as const;

/** Reads "1.200", "1,200" and "5,9" the way people write them. */
function numberOf(text: string): number | null {
  const plain = text.replace(/\s/g, "").replace(/[.,](?=\d{3}(\D|$))/g, "").replace(",", ".");
  const value = Number(plain);
  return plain !== "" && Number.isFinite(value) && value >= 0 ? value : null;
}

const pageKeys = { subscribe: () => () => {}, server: () => "" };

/** Every stored answer in one string that only changes when an answer does. */
function useAnswers(ids: readonly string[]) {
  const values: Record<string, string> = {};
  // The list of fields never changes while a sheet stands: its key holds the list.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  for (const id of ids) values[id] = (useStored(planKey(id))[0] ?? "").trim();
  return values;
}

function Line({ id, kind, example, label, className }: { readonly id: string; readonly kind: PlanField["kind"]; readonly example: string; readonly label?: string; readonly className?: string }) {
  const [stored, set] = useStored(planKey(id));
  const value = stored ?? "";
  return (
    <span className={cn("plan-grow", className)}>
      <span aria-hidden="true">{value || example}{value.endsWith("\n") ? " " : ""}</span>
      <textarea
        id={`sheet-${id}`}
        rows={1}
        cols={1}
        value={value}
        placeholder={example}
        aria-label={label}
        maxLength={LENGTH[kind]}
        inputMode={kind === "number" ? "decimal" : undefined}
        spellCheck={false}
        onChange={(event) => set(kind === "long" ? event.target.value : event.target.value.replace(/\n/g, " "))}
        onKeyDown={(event) => {
          if (event.key === "Enter" && kind !== "long") event.preventDefault();
        }}
      />
    </span>
  );
}

function FieldOnSheet({ field, span }: { readonly field: SheetField; readonly span: number }) {
  return (
    <label className="plan-field" style={span > 1 ? { gridColumn: `span ${span}` } : undefined}>
      <span className="plan-label">{field.label}</span>
      {field.kind === "number" ? (
        <span className="plan-figure">
          <Line id={field.id} kind={field.kind} example={field.example} />
          {field.unit && <span className="text-[1.0625rem]">{field.unit}</span>}
        </span>
      ) : (
        <Line id={field.id} kind={field.kind} example={field.example} className="plan-answer" />
      )}
    </label>
  );
}

/** The narrowest sheet on which everything fits on one page of A4. */
function widthForOnePage(desk: HTMLElement) {
  const copy = desk.cloneNode(true) as HTMLElement;
  copy.classList.add("plan-measure");
  for (const element of copy.querySelectorAll("[id]")) element.removeAttribute("id");
  copy.setAttribute("aria-hidden", "true");
  document.body.append(copy);
  let width = 960;
  for (; width < 1600; width += 20) {
    copy.style.width = `${width}px`;
    if (copy.firstElementChild!.getBoundingClientRect().height <= width * 1.41) break;
  }
  copy.remove();
  return width;
}

/** All answers of the course on one sheet, to change, print and copy. */
export function PlanSheet({ steps, locale }: { readonly steps: readonly PlanStep[]; readonly locale: Locale }) {
  const copy = COPY[locale];
  const desk = useRef<HTMLDivElement>(null);
  const visited = useRef<HTMLElement | null>(null);
  const fields = steps.flatMap((step) => step.lessons.flatMap((lesson) => lesson.fields));
  const answers = useAnswers([FIRM, ...fields.map((field) => field.id)]);
  const today = useSyncExternalStore(pageKeys.subscribe, () => new Date().toLocaleDateString(locale === "de" ? "de-DE" : "en-GB", { day: "numeric", month: "long", year: "numeric" }), pageKeys.server);

  const byId = (id: string) => fields.find((field) => field.id === id);
  const name = byId(NAME);
  const own = [answers[COUNT], answers[MINUTES]];
  const sample = [byId(COUNT)?.example, byId(MINUTES)?.example];
  // Either both numbers are the learner's or both are the example.
  const used = own.some(Boolean) ? own : sample;
  const [count, minutes] = used.map((text) => numberOf(text ?? ""));
  const hours = count === null || count === undefined || minutes === null || minutes === undefined ? null : (count * minutes) / 60;
  const hoursText = hours === null ? "?" : hours.toLocaleString(locale === "de" ? "de-DE" : "en-GB", { maximumFractionDigits: hours < 100 ? 1 : 0 });
  const hoursAreMine = own.every(Boolean) && hours !== null;
  const filled = fields.filter((field) => answers[field.id]).length;

  useEffect(() => {
    const element = desk.current;
    if (!element) return;
    const title = document.title;
    const before = () => {
      element.style.setProperty("--plan-fit", `${widthForOnePage(element)}px`);
      document.title = `${copy.plan}: ${answers[NAME] || name?.example || ""}`;
    };
    const after = () => {
      document.title = title;
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, [answers, copy, name]);

  const nextPale = () => {
    const pale = [...(desk.current?.querySelectorAll("textarea") ?? [])].filter((field) => field.value.trim() === "" && field.id !== `sheet-${FIRM}`);
    // The button itself has the focus now, so the last line is remembered.
    const target = pale.find((field) => visited.current && visited.current.compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING) ?? pale[0];
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  const line = (field: SheetField) => {
    const answer = answers[field.id];
    return `${field.label}${field.label.endsWith("?") ? "" : ":"} ${answer ? [answer, field.unit].filter(Boolean).join(" ") : copy.open}`;
  };
  const asText = [
    [answers[NAME] || copy.open, answers[FIRM], hoursAreMine && `${hoursText} ${copy.hours}`].filter(Boolean).join("\n"),
    ...steps.flatMap((step, index) => {
      const lines = step.lessons.flatMap((lesson) => lesson.fields.filter((field) => field.id !== NAME).map(line));
      return lines.length > 0 ? [[`${index + 1}. ${step.title}`, ...lines].join("\n")] : [];
    }),
  ].join("\n\n");

  return (
    <div className="grid gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,60rem)_minmax(0,1fr)]">
      {/* The margin belongs to this page only: a rule in the stylesheet would reach every page of the course. */}
      <style>{"@page{size:A4 portrait;margin:0}"}</style>
      <div className="xl:sticky xl:top-[calc(var(--nav-h)+2rem)] xl:order-2 xl:self-start">
        <p className={cn(SITE_H3, "text-pretty")}>{copy.mine(filled, fields.length)}</p>
        {filled < fields.length && <p className="mt-2 text-[1.0625rem] leading-snug">{copy.pale}</p>}
        <div className="mt-5 flex flex-wrap gap-3 xl:flex-col xl:items-stretch">
          <button type="button" className={SITE_BUTTON} onClick={() => window.print()}>{copy.print}</button>
          <CopyButton text={asText} label={copy.copy} locale={locale} />
          {filled < fields.length && <button type="button" className={SITE_BUTTON_QUIET} onClick={nextPale}>{copy.next}</button>}
        </div>
      </div>

      <div ref={desk} className="plan-desk min-w-0" onFocus={(event) => { if (event.target instanceof HTMLTextAreaElement) visited.current = event.target; }}>
        <div className={cn(SITE_PAPER, "plan-sheet")}>
          <div className="plan-top text-[1.0625rem]">
            <span className="plan-head block"><Line id={FIRM} kind="text" example="Speichenhof GmbH" label={copy.firm} /></span>
            <span>{today}</span>
          </div>
          <div className="plan-top mt-6 mb-10 items-end gap-y-6 max-xl:grid">
            {name && <div className="plan-head plan-title"><Line id={NAME} kind="text" example={name.example} label={name.label} /></div>}
            <p aria-live="polite">
              <span className="plan-number block tabular-nums" style={hoursAreMine ? undefined : { color: "var(--plan-soft)" }}>{hoursText}</span>
              <span className="mt-2 block text-[0.9375rem] leading-snug">{copy.hours}</span>
            </p>
          </div>
          {steps.map((step, index) => step.lessons.length > 0 && (
            <section key={step.id} className="plan-step" style={{ "--plan-colour": step.colour } as CSSProperties}>
              {step.lessons.map((lesson, order) => {
                const shown = lesson.fields.filter((field) => field.id !== NAME);
                return (
                  <div key={lesson.number} className="plan-lesson">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 lg:block">
                      {order === 0 && <h3 className="font-headline text-[1.375rem] font-semibold leading-tight">{index + 1} {step.title}</h3>}
                      <Link href={lesson.href} title={lesson.title} className="plan-screen -my-2 inline-block py-2 text-[0.9375rem] leading-[1.3] underline decoration-1 underline-offset-[3px] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground">
                        {copy.lesson(lesson.number)}
                      </Link>
                    </div>
                    <div className="plan-fields">
                      {shown.map((field) => <FieldOnSheet key={field.id} field={field} span={shown.length < 3 && field.kind === "long" ? 2 : 1} />)}
                    </div>
                  </div>
                );
              })}
            </section>
          ))}
          <p className="mt-auto flex justify-between gap-6 pt-4 text-[0.9375rem]">
            <span style={{ color: "var(--plan-soft)" }}>{filled < fields.length ? copy.legend : ""}</span>
            <span>loehrning.ai</span>
          </p>
        </div>
      </div>
    </div>
  );
}
