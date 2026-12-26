"use client";

import { useId } from "react";
import { SITE_BUTTON, SITE_CONTAINER, SITE_H2, SITE_H3, SITE_LEAD } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import type { Summary } from "../engine";
import { LIMITS } from "../model";
import { cleanStepName, parseWorkflowText } from "../parse";
import { encodeWorkflow } from "../share";
import { SIMULATOR_COPY } from "../simulator-copy";
import type { AnswersByStep } from "../suggest";
import { Assumptions } from "./assumptions";
import { CopyButton } from "./copy-button";
import { FIELD, TEXT_BUTTON } from "./field-classes";
import { Interview } from "./interview";
import { LinesField } from "./lines-field";
import { NumberField } from "./number-field";
import { PeopleFields } from "./people-fields";
import { addPerson, addStep, changeText, changeWorkflow, editStep, moveStep, removePerson, removeStep, setHours, type Draft } from "./state";
import { StepRows, type StepActions } from "./step-rows";
import { NameInput } from "./text-input";

/**
 * Everything about the workflow that can be changed: the steps as text, the
 * people, who does what, and the assumptions. With `onStart` it is the first
 * page of an empty workflow, before anything has been simulated.
 */
export function Editor({
  draft,
  answers,
  open,
  planned,
  locale,
  onDraft,
  onAnswers,
  onOpen,
  onReset,
  onStart,
}: {
  readonly draft: Draft;
  readonly answers: AnswersByStep;
  /** The step whose details are open. */
  readonly open: string | null;
  readonly planned: Summary | null;
  readonly locale: Locale;
  readonly onDraft: (change: (draft: Draft) => Draft) => void;
  readonly onAnswers: (id: string, answers: AnswersByStep[string]) => void;
  readonly onOpen: (id: string | null) => void;
  readonly onReset?: () => void;
  readonly onStart?: () => void;
}) {
  const id = useId();
  const { editor: copy, share } = SIMULATOR_COPY[locale];
  const { workflow } = draft;
  const hasSteps = workflow.steps.length > 0;
  const typedSteps = parseWorkflowText(draft.text, { somebody: copy.somebody }).steps.length;
  const change = (next: (draft: Draft) => Draft["workflow"]) =>
    onDraft((now) => changeWorkflow(now, next(now), locale));

  const actions: StepActions = {
    edit: (step, over) => change((now) => editStep(now, step, over)),
    move: (step, by) => change((now) => moveStep(now.workflow, step, by)),
    remove: (step) => {
      change((now) => removeStep(now, step));
      onOpen(null);
    },
    answer: onAnswers,
    open: onOpen,
  };

  return (
    <section aria-labelledby={`${id}-title`} className={cx(SITE_CONTAINER, onStart ? "pb-16 pt-4 lg:pb-24" : "pb-14 pt-16 lg:pb-20 lg:pt-28")}>
      <div className="grid gap-x-16 gap-y-3 lg:grid-cols-2">
        <h2 id={`${id}-title`} className={SITE_H2}>
          {onStart ? copy.ownTitle : copy.title}
        </h2>
        <div>
          <p className={cx(SITE_LEAD, "max-w-[46ch] text-muted-foreground")}>{onStart ? copy.ownLead : copy.lead}</p>
          {onReset ? (
            <button type="button" className={TEXT_BUTTON} onClick={onReset}>
              {copy.reset}
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-8 grid gap-x-16 gap-y-10 lg:mt-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div>
          <LinesField
            text={draft.text}
            locale={locale}
            empty={typedSteps === 0 && hasSteps}
            onChange={(text) => onDraft((now) => changeText(now, text, locale))}
          />
          <div className="mt-3">
            <Interview locale={locale} />
          </div>
        </div>
        <div className="space-y-7">
          <div className="flex flex-wrap gap-x-8 gap-y-5">
            <div className="min-w-0 grow">
              <label htmlFor={`${id}-name`} className="block font-bold">
                {copy.name}
              </label>
              <NameInput
                id={`${id}-name`}
                value={workflow.name}
                clean={cleanStepName}
                live
                maxLength={LIMITS.nameLength}
                onChange={(name) => change((now) => ({ ...now.workflow, name }))}
                className={cx(FIELD, "mt-1.5 w-full")}
              />
            </div>
            <NumberField
              label={copy.cases}
              value={workflow.casesPerWeek}
              {...LIMITS.casesPerWeek}
              whole
              locale={locale}
              onChange={(casesPerWeek) => change((now) => ({ ...now.workflow, casesPerWeek }))}
            />
          </div>
          {hasSteps ? (
            <PeopleFields
              workflow={workflow}
              planned={planned}
              locale={locale}
              onHours={(name, hours) => change((now) => setHours(now.workflow, name, hours))}
              onAdd={(name) => {
                const next = addPerson(draft, name);
                if (next) change(() => next);
                return next !== null;
              }}
              onRemove={(name) => change((now) => removePerson(now.workflow, name))}
            />
          ) : null}
        </div>
      </div>

      {hasSteps ? (
        <div className="mt-14 lg:mt-20">
          <h3 className={SITE_H3}>{copy.modesTitle}</h3>
          <p className="mb-6 mt-2 max-w-[60ch] leading-relaxed">{copy.modesLead}</p>
          <StepRows workflow={workflow} answers={answers} open={open} locale={locale} actions={actions} />
          {workflow.steps.length < LIMITS.steps.max ? (
            <button
              type="button"
              className={cx(TEXT_BUTTON, "mt-2")}
              onClick={() => {
                const added = addStep(draft, copy.newStep, copy.somebody);
                if (!added) return;
                change(() => added.workflow);
                onOpen(added.id);
              }}
            >
              {copy.addStep}
            </button>
          ) : null}
        </div>
      ) : null}

      {onStart ? (
        <div className="mt-10">
          <button type="button" className={SITE_BUTTON} aria-disabled={!hasSteps} onClick={hasSteps ? onStart : undefined}>
            {copy.start}
          </button>
          {hasSteps ? null : <p className="mt-3 text-muted-foreground">{copy.startHint}</p>}
        </div>
      ) : (
        <>
          <div className="mt-14 lg:mt-20">
            <Assumptions
              workflow={workflow}
              locale={locale}
              onChange={(rates) => change((now) => ({ ...now.workflow, ...rates }))}
            />
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <CopyButton
              text={() => {
                const { origin, pathname } = window.location;
                return `${origin}${pathname}#${encodeWorkflow(workflow)}`;
              }}
              label={share.copy}
              done={share.copied}
              failed={share.failed}
            />
            <p className="max-w-[58ch] leading-relaxed text-muted-foreground">{share.text}</p>
          </div>
        </>
      )}
    </section>
  );
}
