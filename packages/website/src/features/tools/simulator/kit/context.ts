import type { Locale } from "@/lib/i18n/locale";
import type { Comparison } from "../engine";
import { LIMITS, type Workflow } from "../model";
import { createFormat, type Format } from "./format";
import { KIT_COPY, type KitCopy } from "./kit-copy";
import { aiSteps } from "./sampling";
import { clean, skillName } from "./text";

/** What every part of the kit is made from: the cleaned plan, its numbers and the words. */
export interface KitContext {
  readonly workflow: Workflow;
  readonly comparison: Comparison;
  readonly locale: Locale;
  readonly words: KitCopy;
  readonly format: Format;
  /** The skill's name, also when the plan has no AI step. */
  readonly skill: string;
  readonly hasAi: boolean;
  /** A person's name as the pages show it. The comparison knows the raw one. */
  readonly person: (raw: string) => string;
}

function cut(text: string, length: number): string {
  const letters = Array.from(clean(text));
  return letters.length > length ? letters.slice(0, length).join("").trimEnd() : letters.join("");
}

export function createContext(raw: Workflow, comparison: Comparison, locale: Locale): KitContext {
  const words = KIT_COPY[locale];
  const person = (name: string) => cut(name, LIMITS.nameLength) || words.unnamed.person;
  const workflow: Workflow = {
    ...raw,
    name: cut(raw.name, LIMITS.nameLength) || words.unnamed.workflow,
    people: raw.people.map((one) => ({ ...one, name: person(one.name) })),
    steps: raw.steps.map((step, i) => ({
      ...step,
      name: cut(step.name, LIMITS.nameLength) || words.unnamed.step(i + 1),
      who: person(step.who),
      checker: person(step.checker || step.who),
      goodWhen: cut(step.goodWhen, LIMITS.textLength),
    })),
  };
  return {
    workflow,
    comparison,
    locale,
    words,
    format: createFormat(locale),
    skill: skillName(raw.name, locale),
    hasAi: aiSteps(workflow).length > 0,
    person,
  };
}
