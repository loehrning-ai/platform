/**
 * How much checking is enough. The rule is Dodge's CSP-1 (1943): check every
 * case until `RUN_LENGTH` in a row are without error, then check a random
 * share, and go back to every case after the first error.
 */
import { personAt, usesAi, type Step, type Workflow } from "../model";

const DOUBT = 0.05;

/** Cases in a row without error after which, with 95 percent confidence, the error rate is below `rate`. */
export function cleanRunFor(rate: number): number {
  return Math.ceil(Math.log(DOUBT) / Math.log(1 - rate));
}

/** The highest error rate a run of clean cases still allows, when the checker notices only a share of the errors. */
export function rateAfter(run: number, catchRate: number): number {
  return catchRate <= 0 ? 1 : Math.min(1, (1 - DOUBT ** (1 / run)) / catchRate);
}

export const TARGET_RATE = 0.05;
export const RUN_LENGTH = cleanRunFor(TARGET_RATE);
export const TEST_CASES = 20;

/** About three months. A run that takes longer never ends in practice. */
export const LONG_WEEKS = 13;

export interface RunTime {
  readonly rate: number;
  readonly run: number;
  readonly weeks: number;
}

export function runTimes(casesPerWeek: number): readonly RunTime[] {
  return [0.1, TARGET_RATE, 0.02].map((rate) => {
    const run = cleanRunFor(rate);
    return { rate, run, weeks: run / casesPerWeek };
  });
}

/** Who looks at the AI's results of this step while every case is still checked. */
export function firstChecker(step: Step): string {
  return personAt(step) ?? (step.checker || step.who);
}

/** Steps the plan does not check in every case. They start with a full check, too. */
export function lighterSteps(workflow: Workflow): readonly Step[] {
  return workflow.steps.filter(
    (step) => step.mode === "alone" || (step.mode === "sample" && workflow.sampleShare < 1),
  );
}

/** Hours a week the full check costs at the start, on top of the plan. */
export function extraHoursAtStart(workflow: Workflow): number {
  const minutes = lighterSteps(workflow).reduce((sum, step) => {
    const check = step.checkMinutes + step.aiErrorRate * workflow.catchRate * step.minutes;
    return sum + check * (step.mode === "sample" ? 1 - workflow.sampleShare : 1);
  }, 0);
  return (minutes * workflow.casesPerWeek) / 60;
}

/** The chance that the first `RUN_LENGTH` checks of this step pass without a find. */
export function chanceOfRun(step: Step, workflow: Workflow): number {
  return (1 - step.aiErrorRate * workflow.catchRate) ** RUN_LENGTH;
}

export function aiSteps(workflow: Workflow): readonly Step[] {
  return workflow.steps.filter((step) => usesAi(step.mode));
}
