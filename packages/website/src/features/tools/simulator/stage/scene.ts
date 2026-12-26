/**
 * The whole picture at one moment, without React and without a canvas. The
 * same moment gives the same picture, so the slider, the replay and a still
 * all agree. Counts come from the engine; only the way a sheet travels comes
 * from the timeline.
 */
import { draw, type Run } from "../engine";
import { DAY_MINUTES, WEEK_MINUTES, type Workflow } from "../model";
import {
  DESK,
  MACHINE,
  MAT,
  PILE,
  SHEET,
  SPOT,
  STAND,
  furniture,
  iso,
  personIndex,
  type Furniture,
  type Point,
  type StageLayout,
} from "./layout";
import { toSeconds } from "./pace";
import { SAMPLES, timelineOf, type CasePath, type Look, type PersonTrack, type Stop } from "./timeline";

export interface PileSheet {
  readonly id: number;
  readonly look: Look;
  /** Sheets below it, a fraction while one of them is being pulled out. */
  readonly below: number;
  /** Small offsets in units and radians, always the same for one case. */
  readonly dx: number;
  readonly dy: number;
  readonly turn: number;
}

export interface Pile {
  readonly step: number;
  /** Cases that wait here according to the engine. */
  readonly waiting: number;
  /** The sheets that lie there, from the bottom up. */
  readonly sheets: readonly PileSheet[];
  /** Height in sheets. */
  readonly height: number;
  /** How far the top of a full pile leans to the side, about -1 to 1. */
  readonly sway: number;
}

/** A sheet on its way through the air or along the floor. */
export interface FlyingSheet {
  readonly id: number;
  readonly look: Look;
  readonly x: number;
  /** Where its shadow falls and how high it is above that, in pixels. */
  readonly ground: number;
  readonly z: number;
  readonly turn: number;
  /** 1 on the way, smaller when it settles into its tile at the end. */
  readonly scale: number;
  /** Goes through a gate, so it is drawn below the gate's beam. */
  readonly throughGate: number;
}

export interface MachineSheet {
  readonly id: number;
  readonly step: number;
  readonly look: Look;
  /** From 0 in front of the machine to 1 on its tray. */
  readonly way: number;
}

/** A sheet in the hands of a person. It goes where the person goes. */
export interface SpotSheet {
  readonly id: number;
  readonly step: number;
  readonly who: string;
  /** The place on the desk under its middle, in pixels. */
  readonly x: number;
  readonly y: number;
  readonly look: Look;
  readonly act: "work" | "check" | "fix";
  /** How much of the work is done. */
  readonly progress: number;
  /** 0 flat on the desk, 1 held up to read. */
  readonly raised: number;
  readonly turn: number;
  /** Below 1 while its bearer changes rows. */
  readonly scale: number;
}

export interface DoneSheet {
  readonly id: number;
  readonly look: Look;
  readonly slot: number;
}

export interface Figure {
  readonly name: string;
  readonly index: number;
  /** The middle of the feet. */
  readonly x: number;
  readonly y: number;
  /** 0 gone, 1 at the desk. */
  readonly present: number;
  readonly work: number;
  readonly check: number;
  readonly fix: number;
  /** Sideways speed in units a second. */
  readonly speed: number;
  /** 1 looks to the left, as at every desk, -1 to the right, in between while turning. */
  readonly facing: number;
  /** The step whose desk is nearest. */
  readonly step: number;
}

export interface Facts {
  readonly arrived: number;
  readonly finished: number;
  readonly open: number;
  readonly waiting: number;
  /** The longest pile, or null when nothing waits. */
  readonly longest: { readonly step: number; readonly who: string; readonly count: number } | null;
  /** Minutes the oldest waiting case has been lying where it is now. */
  readonly oldest: number;
  /** Finished cases with an error nobody noticed. */
  readonly wrong: number;
  /** Cases that wait, by step. */
  readonly piles: readonly number[];
}

export interface Scene {
  readonly seconds: number;
  readonly facts: Facts;
  readonly piles: readonly Pile[];
  readonly flying: readonly FlyingSheet[];
  readonly machines: readonly MachineSheet[];
  readonly spots: readonly SpotSheet[];
  readonly done: readonly DoneSheet[];
  /** Behind the entrance, not to be seen yet. */
  readonly atDoor: readonly { readonly id: number }[];
  readonly people: readonly Figure[];
}

/** Seconds a pile takes to sink after a sheet is pulled out. */
const SINK = 0.12;

/** What the engine says about minute `t`. */
export function factsAt(run: Run, workflow: Workflow, t: number): Facts {
  const piles = workflow.steps.map(() => 0);
  let arrived = 0;
  let finished = 0;
  let wrong = 0;
  let waiting = 0;
  let oldest = 0;
  for (const one of run.cases) {
    if (one.arrives > t) continue;
    arrived += 1;
    if (one.leaves <= t) {
      finished += 1;
      if (one.errors.length > 0) wrong += 1;
      continue;
    }
    const segment = one.segments.find((s) => t < s.to);
    if (segment?.kind === "wait") {
      waiting += 1;
      oldest = Math.max(oldest, t - segment.from);
      (piles[segment.step] as number) += 1;
    }
  }
  let step = 0;
  piles.forEach((count, i) => {
    if (count > (piles[step] as number)) step = i;
  });
  const count = piles[step] ?? 0;
  const doer = workflow.steps[step];
  return {
    arrived,
    finished,
    open: arrived - finished,
    waiting,
    longest: count > 0 && doer ? { step, count, who: doer.mode === "person" ? doer.who : doer.checker } : null,
    oldest,
    wrong,
    piles,
  };
}

/** The people who are not to be seen at minute `t`. Some finish a sheet after their hours are over. */
export function absentAt(run: Run, workflow: Workflow, t: number): readonly string[] {
  const seconds = toSeconds(t);
  return timelineOf(run, workflow)
    .people.filter((track) => sample(track.present, seconds) < 0.05)
    .map((track) => track.name);
}

/** The largest pile of the week. */
export function peakOf(run: Run, workflow: Workflow): number {
  let peak = 0;
  for (let t = 0; t < WEEK_MINUTES; t += 5) peak = Math.max(peak, ...factsAt(run, workflow, t).piles);
  return peak;
}

/**
 * The moment of a day that shows the plan best without moving: a high pile that
 * has landed, people at their desks and few sheets in the air.
 */
export function stillOf(lanes: readonly { readonly run: Run; readonly workflow: Workflow }[], layout: StageLayout, day: number): number {
  const moments: { minute: number; pile: number; calm: number }[] = [];
  for (let minute = day * DAY_MINUTES + 10; minute < (day + 1) * DAY_MINUTES - 5; minute += 5) {
    const scenes = lanes.map((lane) => sceneAt(lane.run, lane.workflow, layout, minute));
    const people = scenes.flatMap((scene) => scene.people);
    const here = people.filter((person) => person.present === 1).length;
    const running = people.filter((person) => Math.abs(person.speed) > 0.4).length;
    const moving = scenes.reduce((sum, scene) => sum + scene.flying.length + scene.machines.length, 0);
    // The plan's pile counts, the other lane's only when the plan has none.
    const [plan = 0, today = 0] = scenes.map((scene) => Math.max(0, ...scene.piles.map((pile) => pile.sheets.length))).reverse();
    moments.push({ minute, pile: plan + today / 100, calm: 1.6 * Math.min(2, here) - 0.3 * running - 0.12 * moving });
  }
  const highest = Math.max(1, ...moments.map((moment) => moment.pile));
  const score = (moment: (typeof moments)[number]) => (3 * moment.pile) / highest + moment.calm;
  // Never an empty picture: at least half of the day's highest pile is there.
  return moments
    .filter((moment) => moment.pile * 2 >= highest || highest <= 1)
    .reduce((best, moment) => (score(moment) > score(best) ? moment : best)).minute;
}

export function sceneAt(run: Run, workflow: Workflow, layout: StageLayout, t: number): Scene {
  const seconds = toSeconds(t);
  const timeline = timelineOf(run, workflow);
  const facts = factsAt(run, workflow, t);
  const world = new World(workflow, layout, timeline.people);

  const lying: { step: number; sheet: PileSheet; lands: number; share: number }[][] = workflow.steps.map(() => []);
  const swing = workflow.steps.map(() => 0);
  const machines: MachineSheet[] = [];
  const spots: SpotSheet[] = [];
  const done: DoneSheet[] = [];
  const atDoor: { id: number }[] = [];
  const moving: { path: CasePath; at: number; p: number }[] = [];

  for (const path of timeline.paths) {
    const { stops } = path;
    const first = stops[0];
    if (!first || seconds < first.starts) {
      if (path.arrives <= t) atDoor.push({ id: path.id });
      continue;
    }
    let at = stops.length - 1;
    while (at > 0 && (stops[at] as Stop).starts > seconds) at -= 1;
    const stop = stops[at] as Stop;

    const left = stops[at - 1];
    if (left?.kind === "pile" && seconds < stop.starts + SINK) {
      const p = (seconds - stop.starts) / SINK;
      lying[left.step]?.push({ ...lie(path.id, left), share: (1 - p) * (1 - p) });
    }
    if (left?.kind === "pile") (swing[left.step] as number) += swingAfter(seconds - stop.starts) * 0.5;

    if (seconds < stop.lands) {
      moving.push({ path, at, p: (seconds - stop.starts) / (stop.lands - stop.starts) });
      continue;
    }
    const next = stops[at + 1];
    const stay = next ? Math.max(1e-6, next.starts - stop.lands) : Infinity;
    const been = seconds - stop.lands;
    switch (stop.kind) {
      case "pile":
        lying[stop.step]?.push({ ...lie(path.id, stop), share: 1 });
        (swing[stop.step] as number) += swingAfter(been);
        break;
      case "machine": {
        const way = Math.min(1, been / Math.min(stay, 0.34));
        machines.push({ id: path.id, step: stop.step, way, look: way > 0.5 && next ? next.look : stop.look });
        break;
      }
      case "spot": {
        const hand = world.hand(stop, seconds);
        spots.push({
          id: path.id,
          step: stop.step,
          who: stop.who,
          x: hand.x,
          y: hand.ground - hand.z,
          scale: hand.scale,
          look: stop.look,
          act: stop.act ?? "work",
          progress: next ? been / stay : 0.5,
          raised: stop.act === "check" ? 1 : 0,
          turn: turnOf(path.id) * 0.4,
        });
        break;
      }
      case "done":
        done.push({ id: path.id, look: stop.look, slot: path.slot });
        break;
      default:
        atDoor.push({ id: path.id });
        break;
    }
  }

  const piles = lying.map((entries, step): Pile => {
    entries.sort((a, b) => a.lands - b.lands || a.sheet.id - b.sheet.id);
    let height = 0;
    const sheets: PileSheet[] = [];
    for (const { sheet, share } of entries) {
      if (share === 1) sheets.push({ ...sheet, below: height });
      height += share;
    }
    // The pile sways slowly as long as the week moves on, and more when a sheet lands or leaves.
    const sway = 0.45 * Math.sin(seconds * 1.9 + step) + Math.max(-1, Math.min(1, swing[step] as number));
    return { step, waiting: facts.piles[step] ?? 0, sheets, height, sway };
  });

  const heights = piles.map((pile) => pile.height);
  const people = timeline.people.map((track) => world.figure(track, workflow, seconds));
  // Who checks holds the sheets up, one after the other; a sheet whose reader is away lies flat.
  const reading = (who: string) => {
    const reader = people.find((person) => person.name === who);
    return reader ? ease(Math.min(1, reader.check * 1.15) * reader.present ** 2) : 0;
  };
  return {
    seconds,
    facts,
    piles,
    machines,
    spots: spots.map((sheet) => (sheet.raised > 0 ? { ...sheet, raised: reading(sheet.who) } : sheet)),
    done: done.sort((a, b) => a.slot - b.slot),
    flying: moving
      .map(({ path, at, p }) => world.flight(path, at, p, heights, seconds))
      .sort((a, b) => a.ground - b.ground),
    atDoor,
    people,
  };
}

function lie(id: number, stop: Stop) {
  return {
    step: stop.step,
    lands: stop.lands,
    sheet: {
      id,
      look: stop.look,
      below: 0,
      dx: (draw(3, id, stop.step, 91) - 0.5) * 0.13,
      dy: (draw(3, id, stop.step, 92) - 0.5) * 0.13,
      turn: turnOf(id, stop.step),
    },
  };
}

function turnOf(id: number, step = 0): number {
  return (draw(3, id, step, 93) - 0.5) * 0.24;
}

/** A pile answers a sheet that lands with one short swing. */
function swingAfter(age: number): number {
  return age < 0 || age > 1.2 ? 0 : Math.exp(-age / 0.26) * Math.sin(age * 15);
}

/** From 0 at `from` to 1 at `to`. */
function rise(value: number, from: number, to: number): number {
  return ease(Math.min(1, Math.max(0, (value - from) / (to - from))));
}

function ease(p: number): number {
  return p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
}

/** Height of a pile in pixels: true up to the room there is, then growing ever slower. */
export function pilePixels(layout: StageLayout, sheets: number): number {
  const straight = (layout.pileRoom * 0.8) / layout.sheet;
  if (sheets <= straight || sheets * layout.sheet <= layout.pileRoom) return sheets * layout.sheet;
  const rest = layout.pileRoom * 0.2;
  return layout.pileRoom - rest * Math.exp((-(sheets - straight) * layout.sheet) / rest);
}

/** Tiles of the mat at the end: columns and rows that hold a week's cases. */
export function matGrid(cases: number): { readonly columns: number; readonly rows: number } {
  const columns = Math.max(3, Math.ceil(Math.sqrt(cases * 1.25)));
  return { columns, rows: Math.max(2, Math.ceil(cases / columns)) };
}

/** Middle of a tile in units, from the mat's back corner. Rows fill from the back. */
export function matTile(cases: number, slot: number): Point {
  const { columns, rows } = matGrid(cases);
  const row = Math.floor(slot / columns);
  return { x: ((row + 0.5) / rows) * MAT, y: (1 - ((slot % columns) + 0.5) / columns) * MAT };
}

/** Size of a tile against a sheet. */
function tileScale(cases: number): number {
  return Math.min(1, MAT / matGrid(cases).rows / SHEET.x);
}

export function matCorner(layout: StageLayout): Point {
  const end = layout.stations[layout.stations.length - 1];
  return { x: end?.x ?? 0, y: (end?.y ?? 0) - 0.36 * layout.k };
}

interface Place {
  readonly x: number;
  readonly ground: number;
  readonly z: number;
  readonly row: number;
}

class World {
  private readonly k: number;
  private readonly furniture: readonly Furniture[];

  constructor(
    private readonly workflow: Workflow,
    private readonly layout: StageLayout,
    private readonly people: readonly PersonTrack[],
  ) {
    this.k = layout.k;
    this.furniture = workflow.steps.map((step, i) => {
      const station = layout.stations[i + 1];
      return station ? furniture(station, step, layout.k) : { desk: null, machine: null, gate: null };
    });
  }

  private spot(corner: Point | null | undefined, x: number, y: number, z: number, row: number): Place {
    const p = iso(this.k, x, y);
    return { x: (corner?.x ?? 0) + p.x, ground: (corner?.y ?? 0) + p.y, z: z * this.k, row };
  }

  /** Where the person holds a sheet at this moment. */
  hand(stop: Stop, seconds: number): Place & { readonly scale: number } {
    const track = this.people.find((person) => person.name === stop.who);
    const feet = track ? this.position(track, seconds) : { x: 0, y: 0, row: 0, whole: 1 };
    const place = this.spot(feet, SPOT.x - STAND.x, SPOT.y - STAND.y, DESK.height, feet.row);
    // Whoever walks to the right carries the sheet on that side.
    const facing = track ? this.facing(track, seconds) : 1;
    return { ...place, x: feet.x + (place.x - feet.x) * facing, scale: feet.whole };
  }

  private speed(track: PersonTrack, seconds: number): number {
    const here = this.position(track, seconds);
    const before = this.position(track, seconds - 0.03);
    return here.row === before.row ? (here.x - before.x) / 0.03 / this.k : 0;
  }

  /** Where a sheet enters or leaves a stop. */
  private place(path: CasePath, stop: Stop, leaving: boolean, heights: readonly number[], seconds: number): Place {
    const { stations } = this.layout;
    const own = this.furniture[stop.step];
    const row = stations[stop.step + 1]?.row ?? 0;
    switch (stop.kind) {
      case "door": {
        const door = stations[0];
        return this.spot(door && { x: door.x, y: door.y }, 0.1, 0.35, 1.05, 0);
      }
      case "gate":
        return this.spot(own?.gate, 0, 0, 0.62, row);
      case "machine":
        return leaving
          ? this.spot(own?.machine, MACHINE.x + 0.3, MACHINE.y / 2, MACHINE.slot, row)
          : this.spot(own?.machine, -0.42, MACHINE.y / 2, MACHINE.slot, row);
      case "pile": {
        const lift = leaving ? 0 : pilePixels(this.layout, heights[stop.step] ?? 0);
        const place = this.spot(own?.desk, PILE.x, PILE.y, DESK.height, row);
        return { ...place, z: place.z + lift };
      }
      case "spot":
        return this.hand(stop, seconds);
      case "done": {
        const tile = matTile(this.workflow.casesPerWeek, Math.max(0, path.slot));
        return this.spot(matCorner(this.layout), tile.x, tile.y, 0.08, stations[stations.length - 1]?.row ?? 0);
      }
    }
  }

  flight(path: CasePath, at: number, p: number, heights: readonly number[], seconds: number): FlyingSheet {
    const from = path.stops[at - 1] as Stop;
    const to = path.stops[at] as Stop;
    const a = this.place(path, from, true, heights, to.starts);
    const b = this.place(path, to, false, heights, seconds);
    // A gate does not stop the sheet: fast in the middle, slow at both ends.
    const intoGate = to.kind === "gate";
    const outOfGate = from.kind === "gate";
    const q =
      intoGate && outOfGate ? p : intoGate ? p * p : outOfGate ? 1 - (1 - p) * (1 - p) : ease(p);
    const slides = from.kind === "pile";
    const far = a.row === b.row ? Math.hypot(b.x - a.x, b.ground - a.ground) : 0;
    const arc = slides ? 0.12 * this.k : intoGate || outOfGate ? 0 : Math.min(1.5 * this.k, Math.max(0.35 * this.k, far * 0.22));
    // Off the right edge and in again on the left, like the next line of a text.
    const wraps = a.row !== b.row;
    const first = q < 0.5;
    const edge = this.layout.width + this.k;
    const x = !wraps ? a.x + (b.x - a.x) * q : first ? a.x + (edge - a.x) * 2 * q : -this.k + (b.x + this.k) * (2 * q - 1);
    const turn = (stop: Stop) => (stop.kind === "pile" ? turnOf(path.id, stop.step) : 0);
    return {
      id: path.id,
      look: to.look,
      x,
      ground: wraps ? (first ? a.ground : b.ground) : a.ground + (b.ground - a.ground) * q,
      z: a.z + (b.z - a.z) * q + arc * 4 * q * (1 - q),
      turn: turn(from) * (1 - q) + turn(to) * q + (slides ? 0 : Math.sin(q * Math.PI) * turnOf(path.id, 40) * 1.6),
      scale: to.kind === "done" ? 1 + (tileScale(this.workflow.casesPerWeek) - 1) * q * q : 1,
      throughGate: intoGate ? to.step : outOfGate ? from.step : -1,
    };
  }

  /** Who walks to the right looks to the right and turns to the desk on the last steps, unless running past it. */
  private facing(track: PersonTrack, seconds: number): number {
    const speed = this.speed(track, seconds);
    if (speed <= 0) return 1;
    const { x, row } = this.position(track, seconds);
    const stand = iso(this.k, STAND.x, STAND.y).x;
    let away = Infinity;
    for (const [step] of track.at) {
      const desk = this.furniture[step]?.desk;
      if (desk && this.layout.stations[step + 1]?.row === row) away = Math.min(away, Math.abs(desk.x + stand - x) / this.k);
    }
    return 1 - 2 * rise(speed, 0, 2) * Math.max(rise(away, 0.3, 1.3), rise(speed, 26, 38));
  }

  figure(track: PersonTrack, workflow: Workflow, seconds: number): Figure {
    const here = this.position(track, seconds);
    const speed = this.speed(track, seconds);
    return {
      name: track.name,
      index: personIndex(workflow, track.name),
      x: here.x,
      y: here.y,
      step: here.step,
      present: sample(track.present, seconds) * here.whole,
      work: sample(track.work, seconds),
      check: sample(track.check, seconds),
      fix: sample(track.fix, seconds),
      speed,
      facing: this.facing(track, seconds),
    };
  }

  /** Between two rows nobody walks through the picture: they leave one and enter the other. */
  private position(track: PersonTrack, seconds: number) {
    const stand = iso(this.k, STAND.x, STAND.y);
    const rows = new Map<number, { x: number; y: number; share: number; step: number; most: number }>();
    for (const [index, share] of track.at) {
      const part = sample(share, seconds);
      const desk = this.furniture[index]?.desk;
      if (!desk) continue;
      const row = this.layout.stations[index + 1]?.row ?? 0;
      const sum = rows.get(row) ?? { x: 0, y: desk.y + stand.y, share: 0, step: index, most: 0 };
      sum.x += part * (desk.x + stand.x);
      sum.share += part;
      if (part > sum.most) {
        sum.most = part;
        sum.step = index;
      }
      rows.set(row, sum);
    }
    let best = { x: 0, y: 0, share: 1, step: 0, row: 0 };
    let most = 0;
    for (const [row, sum] of rows) {
      if (sum.share <= most) continue;
      most = sum.share;
      best = { x: sum.x / sum.share, y: sum.y, share: sum.share, step: sum.step, row };
    }
    return { ...best, whole: Math.min(1, Math.max(0, (best.share - 0.5) * 2.6)) };
  }
}

function sample(values: Float32Array, seconds: number): number {
  const at = Math.min(values.length - 1.001, Math.max(0, seconds * SAMPLES));
  const i = Math.floor(at);
  const a = values[i] as number;
  return a + ((values[i + 1] as number) - a) * (at - i);
}

