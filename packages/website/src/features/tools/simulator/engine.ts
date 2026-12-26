/**
 * Discrete-event simulation of one workflow. Deterministic: the same workflow
 * and seed give the same run, and both lanes of the page ("today" and "with
 * AI") meet the same cases, because every random number belongs to a case, a
 * step and a purpose, never to the order of events.
 *
 * What the model says, in full:
 * - Cases arrive at random moments of the working week, the same number every week.
 * - A person works in two blocks a day, from 9:00 and from 13:00, takes the
 *   oldest waiting case first, does one thing at a time and pauses a case when
 *   the block ends.
 * - Work on one case takes between 40 and 160 percent of the stated minutes.
 * - AI takes two minutes for any number of cases, a fixed rule takes none.
 * - Whoever checks an AI result also corrects it. A correction costs the minutes
 *   of doing the step by hand. An error nobody notices stays in the case.
 */
import {
  AI_MINUTES,
  DAY_MINUTES,
  WEEK_MINUTES,
  asToday,
  personAt,
  type Person,
  type Step,
  type Workflow,
} from "./model";

export type SegmentKind = "wait" | "work" | "ai" | "check" | "fix";

/** One stretch of a case's life at one step. Times are working minutes since Monday 9:00 of week one. */
export interface Segment {
  readonly step: number;
  readonly kind: SegmentKind;
  readonly from: number;
  readonly to: number;
}

export interface CaseTrace {
  readonly id: number;
  readonly arrives: number;
  readonly leaves: number;
  /** Gapless and in order, from `arrives` to `leaves`. Steps done by a rule leave no segment. */
  readonly segments: readonly Segment[];
  /** Steps whose error stayed in the case. */
  readonly errors: readonly number[];
  /** Steps whose AI error a person noticed. */
  readonly caught: readonly number[];
  /** When the first error that stayed got into the case, or null. */
  readonly wrongFrom: number | null;
}

export interface Run {
  readonly weeks: number;
  readonly cases: readonly CaseTrace[];
}

/** A number in [0, 1) that depends only on its four keys. */
export function draw(seed: number, caseId: number, step: number, purpose: number): number {
  let h = 0x9e3779b9 ^ seed;
  for (const key of [caseId, step, purpose]) {
    h = Math.imul(h ^ (key + 0x7f4a7c15), 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
  }
  return (h >>> 0) / 4294967296;
}

const ARRIVAL = 1;
const HAND_TIME = 2;
const CHECK_TIME = 3;
const FIX_TIME = 4;
const PERSON_ERROR = 5;
const AI_ERROR = 6;
const NOTICED = 7;
const SAMPLED = 8;

/** The factor on the stated minutes: 0.4 to 1.6, on average 1. */
function spread(u: number): number {
  return 0.4 + 1.2 * u;
}

const EPSILON = 1e-9;

/** The first moment at or after `t` at which the person is at the desk. */
export function nextAvailable(person: Person, t: number): number {
  const block = blockLength(person);
  const day = Math.floor((t + EPSILON) / DAY_MINUTES);
  const inDay = t - day * DAY_MINUTES;
  if (inDay < block - EPSILON) return t;
  const half = DAY_MINUTES / 2;
  if (inDay < half) return day * DAY_MINUTES + half;
  if (inDay < half + block - EPSILON) return t;
  return (day + 1) * DAY_MINUTES;
}

function blockLength(person: Person): number {
  return Math.min(DAY_MINUTES / 2, (person.hoursPerDay * 60) / 2);
}

/** The clock time at which `work` minutes are done when the person starts at `t`. */
export function finishTime(person: Person, t: number, work: number): number {
  const block = blockLength(person);
  const half = DAY_MINUTES / 2;
  let at = nextAvailable(person, t);
  let left = work;
  for (;;) {
    const halfStart = Math.floor((at + EPSILON) / half) * half;
    const end = halfStart + block;
    if (at + left <= end + EPSILON) return at + left;
    left -= end - at;
    at = nextAvailable(person, end);
  }
}

interface Job {
  readonly caseId: number;
  readonly step: number;
  readonly kind: "work" | "check";
  readonly queued: number;
}

interface CaseState {
  readonly arrives: number;
  readonly segments: Segment[];
  readonly errors: number[];
  readonly caught: number[];
  wrongFrom: number | null;
  leaves: number;
}

interface Event {
  readonly at: number;
  readonly order: number;
  readonly run: () => void;
}

/** A binary heap by time, then by insertion, so equal times stay in order. */
class Agenda {
  private readonly heap: Event[] = [];
  private count = 0;

  add(at: number, run: () => void) {
    const event = { at, order: this.count++, run };
    const heap = this.heap;
    heap.push(event);
    let i = heap.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!before(event, heap[parent] as Event)) break;
      heap[i] = heap[parent] as Event;
      i = parent;
    }
    heap[i] = event;
  }

  next(): Event | undefined {
    const heap = this.heap;
    const first = heap[0];
    const last = heap.pop();
    if (first === undefined || last === undefined || heap.length === 0) return first;
    let i = 0;
    for (;;) {
      let child = 2 * i + 1;
      if (child >= heap.length) break;
      if (child + 1 < heap.length && before(heap[child + 1] as Event, heap[child] as Event)) child += 1;
      if (!before(heap[child] as Event, last)) break;
      heap[i] = heap[child] as Event;
      i = child;
    }
    heap[i] = last;
    return first;
  }
}

function before(a: Event, b: Event): boolean {
  return a.at < b.at || (a.at === b.at && a.order < b.order);
}

/** Simulates `weeks` weeks of arrivals and runs on until every case is done. */
export function simulate(workflow: Workflow, options: { readonly weeks: number; readonly seed: number }): Run {
  const { weeks, seed } = options;
  const { steps } = workflow;
  const agenda = new Agenda();
  const cases: CaseState[] = [];
  const desks = new Map(
    workflow.people.map((person) => [person.name, { person, busy: false, waiting: [] as Job[] }]),
  );

  const perWeek = Math.round(workflow.casesPerWeek);
  const arrivals: number[] = [];
  for (let week = 0; week < weeks; week += 1) {
    for (let n = 0; n < perWeek; n += 1) {
      arrivals.push((week + draw(seed, week * perWeek + n, 0, ARRIVAL)) * WEEK_MINUTES);
    }
  }
  arrivals.sort((a, b) => a - b);

  const segment = (caseId: number, step: number, kind: SegmentKind, from: number, to: number) => {
    if (to > from) cases[caseId]?.segments.push({ step, kind, from, to });
  };
  const leaveWrong = (caseId: number, step: number, at: number) => {
    const state = cases[caseId] as CaseState;
    state.errors.push(step);
    state.wrongFrom ??= at;
  };

  function enter(caseId: number, index: number, at: number) {
    const step = steps[index];
    const state = cases[caseId] as CaseState;
    if (step === undefined) {
      state.leaves = at;
      return;
    }
    if (step.mode === "rule") return enter(caseId, index + 1, at);
    if (step.mode === "person") return queue({ caseId, step: index, kind: "work", queued: at }, step);

    const done = at + AI_MINUTES;
    segment(caseId, index, "ai", at, done);
    agenda.add(done, () => {
      const looked =
        step.mode === "approve" ||
        (step.mode === "sample" && draw(seed, caseId, index, SAMPLED) < workflow.sampleShare);
      if (looked) return queue({ caseId, step: index, kind: "check", queued: done }, step);
      if (draw(seed, caseId, index, AI_ERROR) < step.aiErrorRate) leaveWrong(caseId, index, done);
      enter(caseId, index + 1, done);
    });
  }

  function queue(job: Job, step: Step) {
    const name = personAt(step) ?? "";
    const desk = desks.get(name);
    if (!desk) throw new Error(`simulate: nobody called ${JSON.stringify(name)} in this workflow`);
    desk.waiting.push(job);
    if (!desk.busy) sitDown(name, job.queued);
  }

  /** The person takes the oldest case, or comes back at the start of the next block. */
  function sitDown(name: string, at: number) {
    const desk = desks.get(name);
    if (!desk || desk.waiting.length === 0) return;
    desk.busy = true;
    const start = nextAvailable(desk.person, at);
    if (start > at + EPSILON) {
      agenda.add(start, () => sitDown(name, start));
      return;
    }
    let oldest = 0;
    desk.waiting.forEach((job, i) => {
      if (job.caseId < (desk.waiting[oldest] as Job).caseId) oldest = i;
    });
    const job = desk.waiting.splice(oldest, 1)[0] as Job;
    const step = steps[job.step] as Step;
    segment(job.caseId, job.step, "wait", job.queued, at);

    const free = (then: number) => {
      desk.busy = false;
      enter(job.caseId, job.step + 1, then);
      if (!desk.busy) sitDown(name, then);
    };

    if (job.kind === "work") {
      const end = finishTime(desk.person, at, step.minutes * spread(draw(seed, job.caseId, job.step, HAND_TIME)));
      segment(job.caseId, job.step, "work", at, end);
      agenda.add(end, () => {
        if (draw(seed, job.caseId, job.step, PERSON_ERROR) < workflow.personErrorRate) {
          leaveWrong(job.caseId, job.step, end);
        }
        free(end);
      });
      return;
    }

    const checked = finishTime(
      desk.person,
      at,
      step.checkMinutes * spread(draw(seed, job.caseId, job.step, CHECK_TIME)),
    );
    segment(job.caseId, job.step, "check", at, checked);
    agenda.add(checked, () => {
      const wrong = draw(seed, job.caseId, job.step, AI_ERROR) < step.aiErrorRate;
      if (!wrong) return free(checked);
      if (draw(seed, job.caseId, job.step, NOTICED) >= workflow.catchRate) {
        leaveWrong(job.caseId, job.step, checked);
        return free(checked);
      }
      (cases[job.caseId] as CaseState).caught.push(job.step);
      const fixed = finishTime(
        desk.person,
        checked,
        step.minutes * spread(draw(seed, job.caseId, job.step, FIX_TIME)),
      );
      segment(job.caseId, job.step, "fix", checked, fixed);
      agenda.add(fixed, () => free(fixed));
    });
  }

  arrivals.forEach((at, id) => {
    cases.push({ arrives: at, leaves: at, segments: [], errors: [], caught: [], wrongFrom: null });
    agenda.add(at, () => enter(id, 0, at));
  });
  for (let event = agenda.next(); event; event = agenda.next()) event.run();

  return { weeks, cases: cases.map((state, id) => ({ id, ...state })) };
}

/** Expected minutes of a person's time one case costs in this step. */
export function personMinutes(step: Step, workflow: Workflow): number {
  const checked = step.checkMinutes + step.aiErrorRate * workflow.catchRate * step.minutes;
  switch (step.mode) {
    case "person":
      return step.minutes;
    case "approve":
      return checked;
    case "sample":
      return workflow.sampleShare * checked;
    case "alone":
    case "rule":
      return 0;
  }
}

/** The chance that this step leaves an error in a case that nobody notices. */
export function errorChance(step: Step, workflow: Workflow): number {
  switch (step.mode) {
    case "person":
      return workflow.personErrorRate;
    case "approve":
      return step.aiErrorRate * (1 - workflow.catchRate);
    case "sample":
      return step.aiErrorRate * (1 - workflow.sampleShare * workflow.catchRate);
    case "alone":
      return step.aiErrorRate;
    case "rule":
      return 0;
  }
}

export interface PersonLoad {
  readonly name: string;
  /** Minutes of work a week this workflow gives the person. */
  readonly minutesPerWeek: number;
  readonly availablePerWeek: number;
  /** Work divided by available time. Above 1 the pile grows every week. */
  readonly load: number;
}

export interface Summary {
  /** Hours of people's time a week. */
  readonly hoursPerWeek: number;
  /** Cases a week that leave with an error nobody noticed. */
  readonly wrongPerWeek: number;
  readonly people: readonly PersonLoad[];
  /** The person with the highest load, or null when nobody is needed. */
  readonly tightest: PersonLoad | null;
  /** Cases a week the pile grows by, 0 while everybody keeps up. */
  readonly growsBy: number;
  /** Working minutes from arrival to finish that half of the cases stay under. */
  readonly medianMinutes: number;
  /** The same for nine of ten cases. */
  readonly slowMinutes: number;
}

const SUMMARY_WEEKS = 4;
const SUMMARY_RUNS = 25;

/**
 * Hours, errors and load are exact expected values. The two durations come
 * from 25 simulated runs of four weeks; week one only fills the desks.
 */
export function summarize(workflow: Workflow, seed = 1): Summary {
  const perCase = workflow.steps.map((step) => personMinutes(step, workflow));
  const people = workflow.people.map((person) => {
    const minutesPerWeek =
      workflow.casesPerWeek *
      workflow.steps.reduce((sum, step, i) => (personAt(step) === person.name ? sum + (perCase[i] as number) : sum), 0);
    const availablePerWeek = person.hoursPerDay * 60 * 5;
    return { name: person.name, minutesPerWeek, availablePerWeek, load: minutesPerWeek / availablePerWeek };
  });
  const tightest = people.reduce<PersonLoad | null>(
    (best, one) => (one.load > (best?.load ?? 0) ? one : best),
    null,
  );
  const right = workflow.steps.reduce((p, step) => p * (1 - errorChance(step, workflow)), 1);

  const durations: number[] = [];
  for (let run = 0; run < SUMMARY_RUNS; run += 1) {
    for (const one of simulate(workflow, { weeks: SUMMARY_WEEKS, seed: seed + run * 101 }).cases) {
      if (one.arrives >= WEEK_MINUTES) durations.push(one.leaves - one.arrives);
    }
  }
  durations.sort((a, b) => a - b);

  return {
    hoursPerWeek: people.reduce((sum, person) => sum + person.minutesPerWeek, 0) / 60,
    wrongPerWeek: workflow.casesPerWeek * (1 - right),
    people,
    tightest,
    growsBy: tightest && tightest.load > 1 ? workflow.casesPerWeek * (1 - 1 / tightest.load) : 0,
    medianMinutes: quantile(durations, 0.5),
    slowMinutes: quantile(durations, 0.9),
  };
}

function quantile(sorted: readonly number[], q: number): number {
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))] ?? 0;
}

export interface Comparison {
  readonly today: Summary;
  readonly planned: Summary;
}

export function compare(workflow: Workflow, seed = 1): Comparison {
  return { today: summarize(asToday(workflow), seed), planned: summarize(workflow, seed) };
}
