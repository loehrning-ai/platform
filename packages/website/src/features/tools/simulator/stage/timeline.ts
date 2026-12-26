/**
 * Turns a simulated week into something the eye can follow. The engine moves a
 * case in no time and lets the AI answer in two minutes, which is a fiftieth of
 * a second on the stage. Here every move of a sheet gets a shortest duration in
 * seconds of normal speed, and the moves are shifted just enough to fit. A sheet
 * reaches and leaves a pile when the engine says so; what does not fit moves
 * into the flights before and after. Counting never uses these times.
 */
import { nextAvailable, type CaseTrace, type Run } from "../engine";
import { WEEK_MINUTES, type Workflow } from "../model";
import { WEEK_SECONDS, toMinute, toSeconds } from "./pace";

/**
 * - `plain`: as far as anybody can tell, right.
 * - `wrong`: carries an error nobody noticed.
 * - `found`: somebody noticed an error and is correcting it.
 * - `mended`: somebody corrected it.
 */
export type Look = "plain" | "wrong" | "found" | "mended";

export interface Stop {
  readonly kind: "door" | "gate" | "machine" | "pile" | "spot" | "done";
  readonly step: number;
  readonly act: "work" | "check" | "fix" | null;
  readonly look: Look;
  /** Whose hands the sheet is in, or "". */
  readonly who: string;
  /** When the sheet sets off for this stop and when it gets there, in seconds. */
  starts: number;
  lands: number;
}

export interface CasePath {
  readonly id: number;
  /** The true minute of its arrival. */
  readonly arrives: number;
  /** Only the stops the case reaches before the week ends. */
  readonly stops: readonly Stop[];
  /** Place in the order of finished cases, or -1. */
  slot: number;
}

/** What one person does, sampled `SAMPLES` times a second. */
export interface PersonTrack {
  readonly name: string;
  /** Step the person works at, as shares: `at[step][sample]`, adding up to 1. */
  readonly at: ReadonlyMap<number, Float32Array>;
  readonly present: Float32Array;
  readonly work: Float32Array;
  readonly check: Float32Array;
  readonly fix: Float32Array;
}

export interface Timeline {
  readonly paths: readonly CasePath[];
  readonly people: readonly PersonTrack[];
}

export const SAMPLES = 60;
const COUNT = Math.ceil(WEEK_SECONDS * SAMPLES) + 2;

/** Seconds a move takes, by where it goes. */
const FLIGHT: Readonly<Record<Stop["kind"], number>> = {
  door: 0,
  gate: 0.2,
  machine: 0.28,
  pile: 0.34,
  spot: 0.18,
  done: 0.42,
};

/** Seconds a sheet stays at least. */
const STAY: Readonly<Record<Stop["kind"], number>> = {
  door: 0.02,
  gate: 0,
  machine: 0.24,
  pile: 0,
  spot: 0.13,
  done: 0,
};
/**
 * How much it matters that a stop is reached on time. A pile counts by the
 * seconds a sheet lies there, both when it comes and when it goes.
 */
const WEIGHT: Readonly<Record<Stop["kind"], number>> = {
  door: 0.1,
  gate: 0.2,
  machine: 0.2,
  pile: 30,
  spot: 2,
  done: 1,
};

const cache = new WeakMap<Run, Timeline>();

export function timelineOf(run: Run, workflow: Workflow): Timeline {
  const known = cache.get(run);
  if (known) return known;
  // The more cases, the quicker every single move.
  const haste = Math.min(1, Math.max(0.6, (60 / Math.max(1, workflow.casesPerWeek)) ** 0.25));
  const paths = run.cases.map((one) => pathOf(one, workflow, haste));
  paths
    .flatMap((path) => {
      const last = path.stops[path.stops.length - 1];
      return last?.kind === "done" ? [{ path, lands: last.lands }] : [];
    })
    .sort((a, b) => a.lands - b.lands)
    .forEach(({ path }, slot) => {
      path.slot = slot;
    });
  const timeline = { paths, people: tracksOf(paths, workflow) };
  cache.set(run, timeline);
  return timeline;
}

function pathOf(one: CaseTrace, workflow: Workflow, haste: number): CasePath {
  const stops: Stop[] = [];
  const wanted: number[] = [];
  const add = (kind: Stop["kind"], step: number, act: Stop["act"], minute: number) => {
    if (minute > WEEK_MINUTES) return;
    const wrong = one.wrongFrom !== null && minute >= one.wrongFrom;
    const look: Look = wrong
      ? "wrong"
      : act === "fix"
        ? "found"
        : one.caught.some((caught) => caught < step || (caught === step && kind === "gate")) || (kind === "done" && one.caught.length > 0)
          ? "mended"
          : "plain";
    const doer = workflow.steps[step];
    const who = act === null ? "" : ((act === "work" ? doer?.who : doer?.checker) ?? "");
    stops.push({ kind, step, act, look, who, starts: 0, lands: 0 });
    wanted.push(toSeconds(minute));
  };

  add("door", -1, null, one.arrives);
  let next = 0;
  const passRules = (until: number, minute: number) => {
    for (; next < until; next += 1) {
      if (workflow.steps[next]?.mode === "rule") add("gate", next, null, minute);
    }
  };
  for (const { step, kind, from } of one.segments) {
    passRules(step, from);
    next = Math.max(next, step + 1);
    if (kind === "wait") add("pile", step, null, from);
    else if (kind === "ai") add("machine", step, null, from);
    else add("spot", step, kind, from);
  }
  passRules(workflow.steps.length, one.leaves);
  add("done", workflow.steps.length, null, one.leaves);

  spread(stops, wanted, haste);
  return { id: one.id, arrives: one.arrives, stops, slot: -1 };
}

/**
 * The start times closest to the wanted ones that leave every move and every
 * stay its shortest duration: an isotonic regression, solved by merging
 * neighbours that are out of order.
 */
function spread(stops: readonly Stop[], wanted: readonly number[], haste: number) {
  const flight = (i: number) => flightOf(stops, i) * haste;
  const lies = (i: number) => {
    const wait = Math.max(0, (wanted[i + 1] ?? WEEK_SECONDS) - (wanted[i] as number));
    return Math.max(0.2, Math.min(1, wait) * WEIGHT.pile);
  };
  const offset: number[] = [];
  let sum = 0;
  stops.forEach((stop, i) => {
    offset[i] = sum;
    sum += flight(i) + (carried(stops, i + 1) ? 0 : STAY[stop.kind] * haste);
  });
  const blocks: { mean: number; weight: number; size: number }[] = [];
  stops.forEach((stop, i) => {
    const fromPile = stops[i - 1]?.kind === "pile";
    const early = fromPile ? 0 : stop.kind === "pile" || stop.kind === "done" ? 1 : 0.5;
    blocks.push({
      mean: (wanted[i] as number) - flight(i) * early - (offset[i] as number),
      weight: fromPile ? lies(i - 1) : stop.kind === "pile" ? lies(i) : WEIGHT[stop.kind],
      size: 1,
    });
    for (;;) {
      const b = blocks[blocks.length - 1];
      const a = blocks[blocks.length - 2];
      if (!a || !b || a.mean <= b.mean) break;
      blocks.splice(-2, 2, {
        mean: (a.mean * a.weight + b.mean * b.weight) / (a.weight + b.weight),
        weight: a.weight + b.weight,
        size: a.size + b.size,
      });
    }
  });
  // Everything that happens before the end has come to rest at the end.
  const last = stops.length - 1;
  const latest = WEEK_SECONDS - (offset[last] as number) - flight(last);
  let i = 0;
  for (const block of blocks) {
    const base = Math.max(0, Math.min(latest, block.mean));
    for (let n = 0; n < block.size; n += 1, i += 1) {
      const stop = stops[i] as Stop;
      stop.starts = base + (offset[i] as number);
      stop.lands = stop.starts + flight(i);
    }
  }
}

function flightOf(stops: readonly Stop[], i: number): number {
  return carried(stops, i) ? 0 : FLIGHT[(stops[i] as Stop).kind];
}

/** Whether the sheet stays in the same hands: a correction after a check, or the next step of one person. */
function carried(stops: readonly Stop[], i: number): boolean {
  const who = stops[i]?.who;
  return Boolean(who) && stops[i - 1]?.who === who;
}

/** Seconds a person needs to come to the desk or to leave it. */
const WALK_IN = 0.26;

/** People follow the sheets in their hands, so both always agree; when they are there says the engine. */
function tracksOf(paths: readonly CasePath[], workflow: Workflow): PersonTrack[] {
  const jobs = new Map<string, { step: number; act: "work" | "check" | "fix"; from: number; to: number }[]>();
  for (const { stops } of paths) {
    stops.forEach(({ who, act, step, lands }, i) => {
      if (act === null) return;
      const list = jobs.get(who) ?? [];
      if (list.length === 0) jobs.set(who, list);
      list.push({ step, act, from: lands, to: stops[i + 1]?.starts ?? WEEK_SECONDS });
    });
  }

  return workflow.people.flatMap((person): PersonTrack[] => {
    const list = jobs.get(person.name);
    if (!list) return [];
    list.sort((a, b) => a.from - b.from);

    const at = new Map<number, Float32Array>();
    const line = (step: number) => {
      const known = at.get(step);
      if (known) return known;
      const fresh = new Float32Array(COUNT);
      at.set(step, fresh);
      return fresh;
    };
    const acts = { work: new Float32Array(COUNT), check: new Float32Array(COUNT), fix: new Float32Array(COUNT) };
    const taken = new Float32Array(COUNT);
    const lastStep = new Int16Array(COUNT).fill(-1);
    for (const job of list) {
      const from = job.from * SAMPLES;
      const to = job.to * SAMPLES;
      for (let i = Math.floor(from); i < to && i < COUNT; i += 1) {
        const part = Math.min(i + 1, to) - Math.max(i, from);
        (line(job.step)[i] as number) += part;
        (acts[job.act][i] as number) += part;
        (taken[i] as number) += part;
        lastStep[i] = job.step;
      }
    }
    // With nothing to do the person stays where the last case was.
    let stay = list[0]?.step ?? 0;
    for (let i = 0; i < COUNT; i += 1) {
      // Two sheets can overlap for a moment. A person has one place and two hands.
      const much = taken[i] as number;
      if (much > 1) {
        for (const share of at.values()) (share[i] as number) /= much;
        for (const act of Object.values(acts)) (act[i] as number) /= much;
      }
      (line(stay)[i] as number) += Math.max(0, 1 - (taken[i] as number));
      if ((lastStep[i] as number) >= 0) stay = lastStep[i] as number;
    }

    const present = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i += 1) {
      const minute = toMinute(i / SAMPLES);
      present[i] = minute < WEEK_MINUTES && nextAvailable(person, minute) <= minute ? 1 : 0;
      if (present[i] === 0) for (const act of Object.values(acts)) act[i] = 0;
    }

    return [
      {
        name: person.name,
        at: new Map([...at].map(([step, share]) => [step, blur(share, 0.085)])),
        present: ramp(present),
        work: blur(acts.work, 0.05),
        check: blur(acts.check, 0.05),
        fix: blur(acts.fix, 0.05),
      },
    ];
  });
}

/** Three moving averages in a row, close to a bell curve. */
function blur(values: Float32Array, seconds: number): Float32Array {
  const reach = Math.max(1, Math.round(seconds * SAMPLES));
  let current = values;
  for (let pass = 0; pass < 3; pass += 1) {
    const out = new Float32Array(current.length);
    let sum = 0;
    const read = (i: number) => current[Math.min(current.length - 1, Math.max(0, i))] as number;
    for (let i = -reach; i <= reach; i += 1) sum += read(i);
    for (let i = 0; i < out.length; i += 1) {
      out[i] = sum / (2 * reach + 1);
      sum += read(i + reach + 1) - read(i - reach);
    }
    current = out;
  }
  return current;
}

/** The person walks in before the block begins and leaves after it. */
function ramp(present: Float32Array): Float32Array {
  const step = 1 / (WALK_IN * SAMPLES);
  const out = Float32Array.from(present);
  for (let i = 1; i < out.length; i += 1) out[i] = Math.max(out[i] as number, (out[i - 1] as number) - step);
  for (let i = out.length - 2; i >= 0; i -= 1) out[i] = Math.max(out[i] as number, (out[i + 1] as number) - step);
  return out;
}
