/**
 * What would help this workflow. Every single change is really tried: all
 * candidates are ranked by the exact expected values of the engine, and the
 * best three are then simulated, so the numbers on the page are the numbers
 * the visitor gets after pressing the button.
 */
import { errorChance, personMinutes, type Summary } from "./engine";
import { LIMITS, personAt, usesAi, type StepMode, type Workflow } from "./model";

export type Change =
  | { readonly kind: "mode"; readonly step: string; readonly mode: StepMode }
  | { readonly kind: "checker"; readonly step: string; readonly checker: string }
  | { readonly kind: "hours"; readonly person: string; readonly hoursPerDay: number }
  | { readonly kind: "check"; readonly catchRate: number }
  | { readonly kind: "aiErrors"; readonly step: string; readonly aiErrorRate: number };

export function applyChange(workflow: Workflow, change: Change): Workflow {
  const step = (id: string, over: Partial<Workflow["steps"][number]>) => ({
    ...workflow,
    steps: workflow.steps.map((one) => (one.id === id ? { ...one, ...over } : one)),
  });
  switch (change.kind) {
    case "mode":
      return step(change.step, { mode: change.mode });
    case "checker":
      return step(change.step, { checker: change.checker });
    case "aiErrors":
      return step(change.step, { aiErrorRate: change.aiErrorRate });
    case "check":
      return { ...workflow, catchRate: change.catchRate };
    case "hours":
      return {
        ...workflow,
        people: workflow.people.map((one) =>
          one.name === change.person ? { ...one, hoursPerDay: change.hoursPerDay } : one,
        ),
      };
  }
}

/** Yes or no to the questions about one step, in the order they are asked. */
export const QUESTIONS = ["rule", "judge", "severe", "acts", "tested"] as const;
export type Question = (typeof QUESTIONS)[number];
export type Answers = Readonly<Partial<Record<Question, boolean>>>;

export type AdviceReason = "rule" | "nobodyJudges" | "severe" | "acts" | "slowCheck" | "fewCases" | "undo" | "tested";
export interface Advice {
  readonly mode: StepMode;
  readonly reason: AdviceReason;
}

/** Samples say little when only a handful of cases comes in each week. */
const ENOUGH_CASES = 20;

/** The recommendation for a step, or the next question to ask. */
export function advise(answers: Answers, step: Workflow["steps"][number], casesPerWeek: number): Advice | Question {
  if (answers.rule === undefined) return "rule";
  if (answers.rule) return { mode: "rule", reason: "rule" };
  if (answers.judge === undefined) return "judge";
  if (!answers.judge) return { mode: "person", reason: "nobodyJudges" };
  if (answers.severe === undefined) return "severe";
  if (answers.severe) return { mode: "person", reason: "severe" };
  if (answers.acts === undefined) return "acts";
  if (answers.acts) return { mode: "approve", reason: "acts" };
  if (answers.tested === undefined) return "tested";
  if (answers.tested) return { mode: "alone", reason: "tested" };
  if (step.checkMinutes > step.minutes / 2) return { mode: "approve", reason: "slowCheck" };
  if (casesPerWeek < ENOUGH_CASES) return { mode: "approve", reason: "fewCases" };
  return { mode: "sample", reason: "undo" };
}

export type AnswersByStep = Readonly<Record<string, Answers | undefined>>;

function adviceFor(workflow: Workflow, answers: AnswersByStep, id: string): Advice | null {
  const step = workflow.steps.find((one) => one.id === id);
  const given = answers[id];
  if (!step || !given) return null;
  const advice = advise(given, step, workflow.casesPerWeek);
  return typeof advice === "string" ? null : advice;
}

/** How closely people look at the work. A fixed rule stands outside this order. */
const CARE: Readonly<Record<Exclude<StepMode, "rule">, number>> = { person: 3, approve: 2, sample: 1, alone: 0 };

function isStricter(mode: StepMode, than: StepMode): boolean {
  return mode !== "rule" && than !== "rule" && CARE[mode] > CARE[than];
}

/** Modes this step may move to. Less care only where the answers allow it, never by a guess. */
export function allowedModes(workflow: Workflow, answers: AnswersByStep, id: string): readonly StepMode[] {
  const step = workflow.steps.find((one) => one.id === id);
  if (!step) return [];
  const advice = adviceFor(workflow, answers, id);
  if (advice) return advice.mode === step.mode ? [] : [advice.mode];
  if (!usesAi(step.mode)) return [];
  return (["person", "approve", "sample"] as const).filter((mode) => isStricter(mode, step.mode));
}

export interface Expected {
  readonly hours: number;
  readonly wrong: number;
  readonly load: number;
  readonly tightest: string | null;
}

/** Hours, errors and the highest load without a simulation. The same values as in the engine's `Summary`. */
export function expect(workflow: Workflow): Expected {
  let right = 1;
  const minutes = new Map<string, number>();
  for (const step of workflow.steps) {
    right *= 1 - errorChance(step, workflow);
    const name = personAt(step);
    if (name !== null) minutes.set(name, (minutes.get(name) ?? 0) + personMinutes(step, workflow));
  }
  let load = 0;
  let tightest: string | null = null;
  let sum = 0;
  for (const person of workflow.people) {
    const week = (minutes.get(person.name) ?? 0) * workflow.casesPerWeek;
    sum += week;
    const own = week / (person.hoursPerDay * 300);
    if (own > load) [load, tightest] = [own, person.name];
  }
  return { hours: sum / 60, wrong: workflow.casesPerWeek * (1 - right), load, tightest };
}

/** How long cases wait at this load, up to a factor: flat at first, steep near 1, growing beyond. */
function pressure(load: number): number {
  const most = 8;
  return load < 1 ? Math.min(most, (load * load) / (1 - load)) : most + 10 * (load - 1);
}

const WEIGHTS = { hours: 1, wrong: 0.5, pressure: 0.12 };
const WORTH_SAYING = 0.04;

function gain(before: Expected, after: Expected, scale: Expected): number {
  return (
    (WEIGHTS.hours * (before.hours - after.hours)) / Math.max(1, scale.hours) +
    (WEIGHTS.wrong * (before.wrong - after.wrong)) / Math.max(1, scale.wrong) +
    WEIGHTS.pressure * (pressure(before.load) - pressure(after.load))
  );
}

function candidates(workflow: Workflow, answers: AnswersByStep): readonly Change[] {
  const changes: Change[] = [];
  for (const step of workflow.steps) {
    for (const mode of allowedModes(workflow, answers, step.id)) changes.push({ kind: "mode", step: step.id, mode });
    if (step.mode === "approve" || step.mode === "sample") {
      for (const person of workflow.people) {
        if (person.name !== step.checker) changes.push({ kind: "checker", step: step.id, checker: person.name });
      }
    }
    if (usesAi(step.mode) && step.aiErrorRate >= 0.02) {
      changes.push({ kind: "aiErrors", step: step.id, aiErrorRate: Math.round(step.aiErrorRate * 500) / 1000 });
    }
  }
  if (workflow.steps.some((step) => step.mode === "approve" || step.mode === "sample") && workflow.catchRate < 0.9) {
    changes.push({ kind: "check", catchRate: Math.min(0.9, Math.round((workflow.catchRate + 0.2) * 100) / 100) });
  }
  const { load, tightest } = expect(workflow);
  const person = workflow.people.find((one) => one.name === tightest);
  const byHand = workflow.steps.every((step) => step.mode === "person");
  if (person && (!byHand || load > 0.9)) {
    const enough = Math.ceil(((person.hoursPerDay * load) / 0.8) * 2) / 2;
    const hoursPerDay = Math.min(LIMITS.hoursPerDay.max, Math.max(enough, person.hoursPerDay + 0.5));
    if (hoursPerDay > person.hoursPerDay) changes.push({ kind: "hours", person: person.name, hoursPerDay });
  }
  return changes;
}

export interface Ranked {
  readonly change: Change;
  /** Follows from the visitor's answers about the step. More care than planned comes first, whatever it costs. */
  readonly advised: boolean;
}

/** The changes worth showing, best first: one of each kind, two for the modes. */
export function rank(workflow: Workflow, today: Workflow, answers: AnswersByStep = {}): readonly Ranked[] {
  const before = expect(workflow);
  const scale = expect(today);
  const all = candidates(workflow, answers).map((change) => {
    const after = expect(applyChange(workflow, change));
    const step = change.kind === "mode" ? workflow.steps.find((one) => one.id === change.step) : undefined;
    const answered = change.kind === "mode" && adviceFor(workflow, answers, change.step) !== null;
    const stricter = change.kind === "mode" && step !== undefined && isStricter(change.mode, step.mode);
    const first = answered && stricter ? 2 : answered && after.hours < before.hours ? 1 : 0;
    return { change, first, gain: gain(before, after, scale) };
  });
  all.sort((a, b) => b.first - a.first || b.gain - a.gain);

  const shown: Ranked[] = [];
  const steps = new Set<string>();
  const count = (kind: Change["kind"]) => shown.filter((one) => one.change.kind === kind).length;
  for (const { change, first, gain: worth } of all) {
    if (shown.length === 3) break;
    if (first === 0 && worth < WORTH_SAYING) continue;
    if (first === 0 && count(change.kind) >= (change.kind === "mode" ? 2 : 1)) continue;
    if (change.kind === "mode") {
      if (steps.has(change.step)) continue;
      steps.add(change.step);
    }
    shown.push({ change, advised: first > 0 });
  }
  return shown;
}

export interface Suggestion extends Ranked {
  readonly before: Summary;
  readonly after: Summary;
}

/** The ranked changes with their simulated effect. `summary` may remember what it has computed. */
export function suggest(
  workflow: Workflow,
  today: Workflow,
  answers: AnswersByStep,
  summary: (workflow: Workflow) => Summary,
): readonly Suggestion[] {
  const before = summary(workflow);
  return rank(workflow, today, answers).map((one) => ({
    ...one,
    before,
    after: summary(applyChange(workflow, one.change)),
  }));
}

/** The step where people still spend the most time and nobody has answered the questions yet. */
export function stepToAskAbout(workflow: Workflow, answers: AnswersByStep): string | null {
  let best: string | null = null;
  let most = 0;
  for (const step of workflow.steps) {
    if (step.mode === "rule" || adviceFor(workflow, answers, step.id)) continue;
    const minutes = personMinutes(step, workflow);
    if (minutes > most) [most, best] = [minutes, step.id];
  }
  return best;
}
