"use client";

import { useId } from "react";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { LIMITS, STEP_MODES, usesAi, type Step, type StepMode, type Workflow } from "../model";
import { cleanPersonName, cleanStepName, tidy } from "../parse";
import { decimal, percent } from "../results/format";
import { SIMULATOR_COPY } from "../simulator-copy";
import type { Answers, AnswersByStep } from "../suggest";
import { FIELD, HINT, TEXT_BUTTON } from "./field-classes";
import { ModeHelper } from "./mode-helper";
import { NumberField } from "./number-field";
import { NameInput } from "./text-input";

/** The colours of the stage: people on sky, the machine in acid, a rule in neither. */
const MODE_GROUND: Readonly<Record<StepMode, string>> = {
  person: "bg-[#cfecfe]",
  approve: "bg-brand-acid",
  sample: "bg-brand-acid",
  alone: "bg-brand-acid",
  rule: "bg-[#ece5d8]",
};

const COLUMNS = "lg:grid-cols-[minmax(22rem,2.2fr)_repeat(5,minmax(6.75rem,1fr))]";

export interface StepActions {
  readonly edit: (id: string, over: Partial<Omit<Step, "id">>) => void;
  readonly move: (id: string, by: -1 | 1) => void;
  readonly remove: (id: string) => void;
  readonly answer: (id: string, answers: Answers) => void;
  readonly open: (id: string | null) => void;
}

/** What the chosen mode means here, in numbers. */
function cost(step: Step, workflow: Workflow, locale: Locale): string {
  const words = SIMULATOR_COPY[locale].modeCost;
  switch (step.mode) {
    case "person":
      return words.work(step.who, decimal(step.minutes, locale, 2));
    case "approve":
      return words.check(step.checker, decimal(step.checkMinutes, locale, 2));
    case "sample":
      return words.sample(step.checker, percent(workflow.sampleShare, locale));
    default:
      return words[step.mode];
  }
}

/**
 * The steps as rows. From lg up every row shows its five choices side by side
 * under one shared heading. Below that a row is one line that opens in place,
 * one at a time.
 */
export function StepRows({
  workflow,
  answers,
  open,
  locale,
  actions,
}: {
  readonly workflow: Workflow;
  readonly answers: AnswersByStep;
  readonly open: string | null;
  readonly locale: Locale;
  readonly actions: StepActions;
}) {
  const { modes, editor } = SIMULATOR_COPY[locale];
  return (
    <div>
      <div aria-hidden="true" className={cx("sticky top-[var(--nav-h)] z-10 hidden items-end bg-white pt-3 lg:grid", COLUMNS)}>
        <p className="pb-3 font-bold">{editor.step}</p>
        {STEP_MODES.map((mode) => (
          <p key={mode} className="px-3 pb-3 leading-snug">
            <span className="block text-base font-bold leading-snug">{modes[mode].name}</span>
            <span className={cx(HINT, "mt-0.5 block leading-snug")}>{modes[mode].effect}</span>
          </p>
        ))}
      </div>
      <ol className="border-b border-foreground">
        {workflow.steps.map((step, i) => (
          <StepRow
            key={step.id}
            step={step}
            place={i}
            workflow={workflow}
            answers={answers[step.id] ?? {}}
            open={open === step.id}
            locale={locale}
            actions={actions}
          />
        ))}
      </ol>
    </div>
  );
}

function StepRow({
  step,
  place,
  workflow,
  answers,
  open,
  locale,
  actions,
}: {
  readonly step: Step;
  readonly place: number;
  readonly workflow: Workflow;
  readonly answers: Answers;
  readonly open: boolean;
  readonly locale: Locale;
  readonly actions: StepActions;
}) {
  const id = useId();
  const { modes, editor } = SIMULATOR_COPY[locale];
  const toggle = () => actions.open(open ? null : step.id);

  return (
    <li id={`step-${step.id}`} className="scroll-mt-24 border-t border-foreground">
      <h3 className="lg:sr-only">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-body`}
          onClick={toggle}
          className="flex w-full cursor-pointer items-baseline justify-between gap-x-4 py-3.5 text-left font-sans outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground lg:hidden"
        >
          <span className="min-w-0">
            <span className="block text-lg font-bold leading-snug [overflow-wrap:anywhere]">{step.name}</span>
            {open ? null : (
              <span className={cx(HINT, "mt-0.5 block font-normal [overflow-wrap:anywhere]")}>
                {modes[step.mode].name}: {cost(step, workflow, locale)}
              </span>
            )}
          </span>
          <span className="shrink-0 text-[1.0625rem] font-bold underline decoration-1 underline-offset-[5px]">
            {open ? editor.less : editor.change}
          </span>
        </button>
        <span className="hidden lg:inline">{step.name}</span>
      </h3>

      <div id={`${id}-body`} className={cx("lg:grid", COLUMNS, !open && "hidden")}>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-3 gap-y-2 pb-5 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-center lg:py-4 lg:pr-5">
          <label htmlFor={`${id}-name`} className="col-span-full font-bold lg:sr-only">
            {editor.stepName}
          </label>
          <NameInput
            id={`${id}-name`}
            value={step.name}
            clean={cleanStepName}
            live
            maxLength={LIMITS.nameLength}
            onChange={(name) => actions.edit(step.id, { name })}
            className={cx(FIELD, "col-span-full w-full font-bold")}
          />
          <div className="min-w-0">
            <label htmlFor={`${id}-who`} className="block font-bold lg:sr-only">
              {editor.who}
            </label>
            <NameInput
              id={`${id}-who`}
              value={step.who}
              clean={cleanPersonName}
              list={`${id}-people`}
              maxLength={LIMITS.nameLength}
              onChange={(who) => {
                const known = workflow.people.find((one) => one.name.toLocaleLowerCase("de") === who.toLocaleLowerCase("de"));
                actions.edit(step.id, { who: known?.name ?? who });
              }}
              className={cx(FIELD, "mt-1.5 w-full lg:mt-0")}
            />
            <datalist id={`${id}-people`}>
              {workflow.people.map((person) => (
                <option key={person.name} value={person.name} />
              ))}
            </datalist>
          </div>
          <div>
            <span aria-hidden="true" className="block font-bold lg:hidden">
              {editor.minutes}
            </span>
            <NumberField
              label={editor.minutes}
              labelHidden
              unit={editor.minutesUnit}
              value={step.minutes}
              {...LIMITS.minutes}
              locale={locale}
              onChange={(value) => actions.edit(step.id, { minutes: value })}
              className="mt-1.5 lg:mt-0"
            />
          </div>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`${id}-more`}
            onClick={toggle}
            className={cx(TEXT_BUTTON, "hidden justify-self-end pl-2 lg:inline-flex")}
          >
            {open ? editor.less : editor.more}
            <span className="sr-only">, {editor.moreOf(step.name)}</span>
          </button>
        </div>

        <fieldset className="contents">
          <legend className="sr-only">{editor.modeOf(step.name)}</legend>
          {STEP_MODES.map((mode) => {
            const chosen = step.mode === mode;
            return (
              <label
                key={mode}
                className={cx(
                  "relative flex cursor-pointer gap-3 border-t border-hairline px-3 py-3 lg:flex-col lg:gap-2 lg:border-l lg:border-t-0 lg:py-4",
                  "has-focus-visible:z-10 has-focus-visible:outline-3 has-focus-visible:outline-solid has-focus-visible:-outline-offset-3 has-focus-visible:outline-foreground",
                  chosen ? cx(MODE_GROUND[mode], "shadow-[inset_0_0_0_2px_#121212]") : "hover:bg-foreground/5",
                )}
              >
                <input
                  type="radio"
                  name={`${id}-mode`}
                  value={mode}
                  checked={chosen}
                  onChange={() => actions.edit(step.id, { mode })}
                  className="mt-0.5 size-5 shrink-0 cursor-pointer accent-foreground outline-none lg:mt-3"
                />
                <span className="lg:hidden">
                  <span className="block font-bold leading-snug">{modes[mode].name}</span>
                  <span className="mt-0.5 block text-[0.9375rem] leading-snug">
                    {chosen ? cost(step, workflow, locale) : modes[mode].effect}
                  </span>
                </span>
                <span className="hidden text-[0.9375rem] leading-snug [overflow-wrap:anywhere] lg:block">
                  <span className="sr-only">{modes[mode].name}. </span>
                  {chosen ? <span className="font-bold">{cost(step, workflow, locale)}</span> : null}
                </span>
              </label>
            );
          })}
        </fieldset>
      </div>

      {open ? (
        <div id={`${id}-more`} className="border-t border-foreground/25 bg-[#f3f2ee] px-4 py-6 sm:px-6 lg:py-8">
          <div className="grid gap-x-14 gap-y-9 lg:grid-cols-2">
            <div className="space-y-6">
              {usesAi(step.mode) ? (
                <div className="flex flex-wrap gap-x-6 gap-y-5">
                  {step.mode === "alone" ? null : (
                    <>
                      <div>
                        <label htmlFor={`${id}-checker`} className="block font-bold">
                          {editor.checker}
                        </label>
                        <select
                          id={`${id}-checker`}
                          value={step.checker}
                          onChange={(event) => actions.edit(step.id, { checker: event.target.value })}
                          className={cx(FIELD, "mt-1.5 max-w-56 cursor-pointer")}
                        >
                          {workflow.people.map((person) => (
                            <option key={person.name}>{person.name}</option>
                          ))}
                        </select>
                      </div>
                      <NumberField
                        label={editor.checkMinutes}
                        unit={editor.minutesUnit}
                        value={step.checkMinutes}
                        {...LIMITS.checkMinutes}
                        step={0.5}
                        locale={locale}
                        onChange={(checkMinutes) => actions.edit(step.id, { checkMinutes })}
                      />
                    </>
                  )}
                  <NumberField
                    label={editor.aiErrors}
                    unit={editor.percentUnit}
                    value={Math.round(step.aiErrorRate * 1000) / 10}
                    min={0}
                    max={100}
                    locale={locale}
                    onChange={(value) => actions.edit(step.id, { aiErrorRate: Math.round(value * 10) / 1000 })}
                  />
                </div>
              ) : null}
              <div>
                <label htmlFor={`${id}-good`} className="block font-bold">
                  {editor.good}
                </label>
                <textarea
                  id={`${id}-good`}
                  rows={2}
                  maxLength={LIMITS.textLength}
                  defaultValue={step.goodWhen}
                  key={step.goodWhen}
                  aria-describedby={`${id}-good-hint`}
                  onBlur={(event) => actions.edit(step.id, { goodWhen: tidy(event.target.value).slice(0, LIMITS.textLength) })}
                  className={cx(FIELD, "mt-1.5 block w-full resize-y leading-relaxed")}
                />
                <p id={`${id}-good-hint`} className={cx(HINT, "mt-1.5")}>
                  {editor.goodHint}
                </p>
              </div>
              <div className="flex flex-wrap gap-x-7">
                <button type="button" className={TEXT_BUTTON} disabled={place === 0} onClick={() => actions.move(step.id, -1)}>
                  {editor.up}
                </button>
                <button
                  type="button"
                  className={TEXT_BUTTON}
                  disabled={place === workflow.steps.length - 1}
                  onClick={() => actions.move(step.id, 1)}
                >
                  {editor.down}
                </button>
                <button
                  type="button"
                  className={TEXT_BUTTON}
                  disabled={workflow.steps.length === 1}
                  onClick={() => actions.remove(step.id)}
                >
                  {editor.removeStep}
                </button>
              </div>
            </div>
            <div id={`questions-${step.id}`} tabIndex={-1} className="scroll-mt-28 outline-none">
              <ModeHelper
                step={step}
                casesPerWeek={workflow.casesPerWeek}
                answers={answers}
                locale={locale}
                onAnswer={(next) => actions.answer(step.id, next)}
                onApply={(mode) => actions.edit(step.id, { mode })}
              />
            </div>
          </div>
        </div>
      ) : null}
    </li>
  );
}
