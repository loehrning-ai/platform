/**
 * The workflow simulator's data model. Plain data, no React: the editor, the
 * engine, the stage, the share link and the kit all read these types.
 */

/** Who does a step. The order is the order of the choices in the editor. */
export const STEP_MODES = ["person", "approve", "sample", "alone", "rule"] as const;

/**
 * - `person`: a person does it by hand.
 * - `approve`: AI prepares it, a person checks every case.
 * - `sample`: AI does it, a person checks some of the cases.
 * - `alone`: AI does it and nobody checks.
 * - `rule`: ordinary software follows a fixed rule, no AI.
 */
export type StepMode = (typeof STEP_MODES)[number];

export interface Step {
  /** Stable within one workflow, for React keys. */
  readonly id: string;
  /** What happens, in the visitor's words: "Preise nachschlagen". */
  readonly name: string;
  /** The `name` of the person who does it by hand. */
  readonly who: string;
  /** The `name` of the person who checks and corrects the AI's result. */
  readonly checker: string;
  /** Minutes one case takes by hand. */
  readonly minutes: number;
  readonly mode: StepMode;
  /** Minutes to check one AI result in this step. */
  readonly checkMinutes: number;
  /** Share of AI results with an error in this step, 0 to 1. */
  readonly aiErrorRate: number;
  /** How a person sees that the result is right. Free text for the kit, may be "". */
  readonly goodWhen: string;
}

export interface Person {
  readonly name: string;
  /** Hours a day this person has for this workflow, half from 9:00, half from 13:00. */
  readonly hoursPerDay: number;
}

export interface Workflow {
  readonly name: string;
  readonly casesPerWeek: number;
  readonly steps: readonly Step[];
  readonly people: readonly Person[];
  /** Share of errors a person makes when doing a step by hand, 0 to 1. */
  readonly personErrorRate: number;
  /** Share of AI errors a person notices when checking, 0 to 1. */
  readonly catchRate: number;
  /** Share of cases a person looks at in `sample` steps, 0 to 1. */
  readonly sampleShare: number;
}

/** Limits of every number the visitor can enter or a link can carry. */
export const LIMITS = {
  steps: { min: 1, max: 8 },
  casesPerWeek: { min: 1, max: 400 },
  minutes: { min: 0.5, max: 480 },
  checkMinutes: { min: 0.25, max: 240 },
  hoursPerDay: { min: 0.25, max: 8 },
  rate: { min: 0, max: 1 },
  nameLength: 60,
  textLength: 240,
} as const;

/** The simulator counts working time only: a day is 9:00 to 17:00, a week has five days. */
export const DAY_MINUTES = 480;
export const WEEK_MINUTES = DAY_MINUTES * 5;
/** Minutes the AI needs for one case. It works on any number of cases at once. */
export const AI_MINUTES = 2;

/** Defaults for a new step or workflow. They are assumptions and the page says so. */
export const DEFAULTS = {
  aiErrorRate: 0.1,
  personErrorRate: 0.03,
  catchRate: 0.4,
  sampleShare: 0.2,
  hoursPerDay: 2,
  casesPerWeek: 40,
  minutes: 10,
} as const;

/** A first guess for checking: a quarter of the time by hand, at least half a minute. */
export function defaultCheckMinutes(minutes: number): number {
  return Math.max(0.5, Math.round(minutes * 0.25 * 2) / 2);
}

/** The person this step keeps busy in its present mode, or null when nobody is needed. */
export function personAt(step: Step): string | null {
  if (step.mode === "person") return step.who;
  return step.mode === "approve" || step.mode === "sample" ? step.checker : null;
}

/** The same workflow with every step done by hand: the "today" lane. */
export function asToday(workflow: Workflow): Workflow {
  return {
    ...workflow,
    steps: workflow.steps.map((step) => ({ ...step, mode: "person" as const })),
  };
}

export function usesAi(mode: StepMode): boolean {
  return mode === "approve" || mode === "sample" || mode === "alone";
}
