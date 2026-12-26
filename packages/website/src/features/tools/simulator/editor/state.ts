/**
 * What the visitor is working on. The text field and the rows describe the same
 * steps: a change in one rewrites the other, and nothing chosen in the rows is
 * lost while the text is being edited.
 */
import type { Locale } from "@/lib/i18n/locale";
import { DEFAULTS, LIMITS, defaultCheckMinutes, type Person, type Step, type Workflow } from "../model";
import { cleanPersonName, freeId, mergeSteps, newStep, parseWorkflowText, withSteps, workflowText } from "../parse";
import { presetWorkflow, type PresetId } from "../presets";
import { MAX_PEOPLE } from "../share";
import { SIMULATOR_COPY } from "../simulator-copy";

export type Choice = PresetId | "own";

export interface Draft {
  readonly workflow: Workflow;
  readonly text: string;
  /** False while it is still the example as published. */
  readonly changed: boolean;
  /** Steps and people that left, so that they come back with their settings. */
  readonly goneSteps: readonly Step[];
  readonly gonePeople: readonly Person[];
}

export function draftOf(workflow: Workflow, locale: Locale, changed: boolean): Draft {
  return { workflow, text: workflowText(workflow.steps, locale), changed, goneSteps: [], gonePeople: [] };
}

export function presetDraft(id: PresetId, locale: Locale): Draft {
  return draftOf(presetWorkflow(id, locale), locale, false);
}

/** An empty page. It has no steps yet, so it must not reach the engine. */
export function emptyDraft(locale: Locale): Draft {
  return draftOf(
    {
      name: SIMULATOR_COPY[locale].editor.ownName,
      casesPerWeek: DEFAULTS.casesPerWeek,
      steps: [],
      people: [],
      personErrorRate: DEFAULTS.personErrorRate,
      catchRate: DEFAULTS.catchRate,
      sampleShare: DEFAULTS.sampleShare,
    },
    locale,
    false,
  );
}

const REMEMBERED = 24;

function remember<T>(before: readonly T[], now: readonly T[], gone: readonly T[], key: (one: T) => string): readonly T[] {
  const present = new Set(now.map(key));
  const left = before.filter((one) => !present.has(key(one)));
  const leftKeys = new Set(left.map(key));
  return [...left, ...gone.filter((one) => !present.has(key(one)) && !leftKeys.has(key(one)))].slice(0, REMEMBERED);
}

/** The draft with another workflow. `text` stays as typed when the change came from the text. */
export function changeWorkflow(draft: Draft, workflow: Workflow, locale: Locale, text?: string): Draft {
  // Leaving a field without a change must not turn an example into a changed one.
  if ((text ?? draft.text) === draft.text && JSON.stringify(workflow) === JSON.stringify(draft.workflow)) return draft;
  return {
    workflow,
    text: text ?? (workflow.steps === draft.workflow.steps ? draft.text : workflowText(workflow.steps, locale)),
    changed: true,
    goneSteps: remember(draft.workflow.steps, workflow.steps, draft.goneSteps, (step) => step.id),
    gonePeople: remember(draft.workflow.people, workflow.people, draft.gonePeople, (person) => person.name),
  };
}

export function changeText(draft: Draft, text: string, locale: Locale): Draft {
  const lines = parseWorkflowText(text, { somebody: SIMULATOR_COPY[locale].editor.somebody }).steps;
  // Without a line the last version stays: the engine needs at least one step.
  if (lines.length === 0) return { ...draft, text, changed: true };
  const steps = mergeSteps(lines, draft.workflow.steps, draft.goneSteps);
  return changeWorkflow(draft, withSteps(draft.workflow, steps, draft.gonePeople), locale, text);
}

export function editStep(draft: Draft, id: string, over: Partial<Omit<Step, "id">>): Workflow {
  const { workflow, gonePeople } = draft;
  const steps = workflow.steps.map((step): Step => {
    if (step.id !== id) return step;
    const next = { ...step, ...over };
    return {
      ...next,
      checker: over.who !== undefined && over.checker === undefined && step.checker === step.who ? over.who : next.checker,
      checkMinutes:
        over.minutes !== undefined && step.checkMinutes === defaultCheckMinutes(step.minutes)
          ? defaultCheckMinutes(over.minutes)
          : next.checkMinutes,
    };
  });
  return withSteps(workflow, steps, gonePeople);
}

export function moveStep(workflow: Workflow, id: string, by: -1 | 1): Workflow {
  const steps = [...workflow.steps];
  const from = steps.findIndex((step) => step.id === id);
  const to = from + by;
  const [step] = from >= 0 && to >= 0 && to < steps.length ? steps.splice(from, 1) : [];
  if (!step) return workflow;
  steps.splice(to, 0, step);
  return { ...workflow, steps };
}

export function removeStep(draft: Draft, id: string): Workflow {
  const steps = draft.workflow.steps.filter((step) => step.id !== id);
  return steps.length === 0 ? draft.workflow : withSteps(draft.workflow, steps, draft.gonePeople);
}

/** Adds a step at the end and gives its id, or null when eight are there. */
export function addStep(draft: Draft, name: string, somebody: string): { readonly workflow: Workflow; readonly id: string } | null {
  const { workflow, goneSteps, gonePeople } = draft;
  if (workflow.steps.length >= LIMITS.steps.max) return null;
  const id = freeId([...workflow.steps, ...goneSteps].map((step) => step.id));
  const who = workflow.steps.at(-1)?.who ?? somebody;
  return { id, workflow: withSteps(workflow, [...workflow.steps, newStep(id, name, who, DEFAULTS.minutes)], gonePeople) };
}

export function setHours(workflow: Workflow, name: string, hoursPerDay: number): Workflow {
  return { ...workflow, people: workflow.people.map((one) => (one.name === name ? { ...one, hoursPerDay } : one)) };
}

export function addPerson(draft: Draft, input: string): Workflow | null {
  const name = cleanPersonName(input);
  const { people } = draft.workflow;
  const taken = people.some((one) => one.name.toLocaleLowerCase("de") === name.toLocaleLowerCase("de"));
  if (name === "" || taken || people.length >= MAX_PEOPLE) return null;
  const known = draft.gonePeople.find((one) => one.name === name);
  return { ...draft.workflow, people: [...people, known ?? { name, hoursPerDay: DEFAULTS.hoursPerDay }] };
}

export function removePerson(workflow: Workflow, name: string): Workflow {
  if (workflow.steps.some((step) => step.who === name || step.checker === name)) return workflow;
  return { ...workflow, people: workflow.people.filter((one) => one.name !== name) };
}
