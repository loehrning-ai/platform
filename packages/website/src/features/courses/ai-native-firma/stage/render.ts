import type { Locale } from "@/lib/i18n/locale";

import { clamp, createView, easeInOut, easeLand, easeOut, mixCamera, type View } from "./camera";
import { PEOPLE_COLOURS, ROADS } from "./layout";
import { PIECES } from "./pieces";
import { drawSlip } from "./slips";
import { Painter } from "./solids";
import type { Point, Surface } from "./surface";
import type { Camera, PersonId, PieceId, PieceState, RoadId, SlipPose, StageContext, StageFrame, StageLine } from "./types";

/** Everything the picture shows at one moment. */
export interface Snapshot {
  readonly camera: Camera;
  readonly pieces: ReadonlyMap<PieceId, number>;
  readonly roads: ReadonlyMap<RoadId, number>;
  readonly people: ReadonlyMap<PersonId, { readonly x: number; readonly y: number; readonly z: number; readonly size: number }>;
  readonly slips: readonly SlipPose[];
  readonly state: PieceState;
  readonly lines: readonly StageLine[];
  /** How far the labels and lines of the frame have appeared. */
  readonly ink: number;
}

/** Seconds a change of frame takes for the camera and for one slip. */
const CAMERA_TIME = 2.1;
const SLIP_TIME = 1.35;
const SLIP_SPREAD = 1;
export const CHANGE_TIME = SLIP_TIME + SLIP_SPREAD + 0.1;

const PAPER: SlipPose = { x: 0, y: 0, z: 0, show: 0 };
const scatter = (index: number) => ((index * 7919) % 997) / 997;

function mixPose(from: SlipPose, to: SlipPose, index: number, seconds: number): SlipPose {
  const start = (index / 312) * SLIP_SPREAD * 0.7 + scatter(index) * SLIP_SPREAD * 0.3;
  const t = easeInOut((seconds - start) / SLIP_TIME);
  if (t >= 1) return to;
  const a = (from.show ?? 1) <= 0 ? { ...to, show: 0 } : from;
  const b = (to.show ?? 1) <= 0 ? { ...a, show: 0 } : to;
  const mix = (x: number, y: number) => x + (y - x) * t;
  const distance = Math.hypot(b.x - a.x, b.y - a.y);
  const arc = Math.sin(Math.PI * t) * Math.min(3.2, distance * 0.28);
  // Take the short way round when the slip turns.
  const turnA = a.turn ?? 0;
  const turnB = b.turn ?? 0;
  const turn = (((turnB - turnA + 540) % 360) + 360) % 360 - 180;
  return {
    x: mix(a.x, b.x),
    y: mix(a.y, b.y),
    z: mix(a.z, b.z) + arc,
    turn: turnA + turn * t + Math.sin(Math.PI * t) * (scatter(index) - 0.5) * Math.min(70, distance * 14),
    tilt: mix(a.tilt ?? 0, b.tilt ?? 0) + Math.sin(Math.PI * t) * Math.min(38, distance * 7),
    scale: mix(a.scale ?? 1, b.scale ?? 1),
    tone: t < 0.5 ? a.tone : b.tone,
    show: mix(from.show ?? 1, to.show ?? 1),
    lift: arc > 0.4 ? 3 : (t < 0.5 ? a.lift : b.lift),
  };
}

const mixValue = (a: number | undefined, b: number | undefined, t: number, rest: number) =>
  (a ?? rest) + ((b ?? rest) - (a ?? rest)) * t;

function mixState(a: PieceState, b: PieceState, t: number): PieceState {
  if (t >= 1) return b;
  return {
    barrier: mixValue(a.barrier, b.barrier, t, 0),
    notes: mixValue(a.notes, b.notes, t, 1),
    cards: mixValue(a.cards, b.cards, t, 1),
    bars: b.bars?.map((value, i) => mixValue(a.bars?.[i], value, t, 0)),
  };
}

/** The picture of `frame` at `seconds`, on its way from `from`. */
export function advance(
  from: Snapshot | null,
  frame: StageFrame,
  seconds: number,
  count: number,
  context: StageContext,
): Snapshot {
  const goal = frame.camera[context.shape];
  const move = from ? easeInOut(seconds / CAMERA_TIME) : 1;

  const pieces = new Map<PieceId, number>();
  const wanted = new Set(frame.pieces ?? []);
  let fresh = 0;
  for (const id of frame.pieces ?? []) {
    const before = from?.pieces.get(id) ?? (from ? 0 : 1);
    if (before >= 1) pieces.set(id, 1);
    else pieces.set(id, before + (1 - before) * easeLand((seconds - 0.25 - 0.16 * fresh++) / 0.8));
  }
  for (const [id, before] of from?.pieces ?? []) {
    if (wanted.has(id)) continue;
    const rest = before * (1 - easeOut(seconds / 0.55));
    if (rest > 0.01) pieces.set(id, rest);
  }

  const roads = new Map<RoadId, number>();
  const wantedRoads = new Set(frame.roads ?? []);
  let freshRoads = 0;
  for (const id of frame.roads ?? []) {
    const before = from?.roads.get(id) ?? (from ? 0 : 1);
    if (before >= 1) roads.set(id, 1);
    else roads.set(id, before + (1 - before) * easeInOut((seconds - 0.7 - 0.12 * freshRoads++) / 0.8));
  }
  for (const [id, before] of from?.roads ?? []) {
    if (wantedRoads.has(id)) continue;
    const rest = before * (1 - easeOut(seconds / 0.4));
    if (rest > 0.01) roads.set(id, rest);
  }

  const people = new Map<PersonId, { x: number; y: number; z: number; size: number }>();
  const names = Object.keys(frame.people ?? {}) as PersonId[];
  names.forEach((id, order) => {
    const [x, y] = frame.people![id]!;
    const before = from?.people.get(id);
    if (!from) people.set(id, { x, y, z: 0, size: 1 });
    else if (!before) people.set(id, { x, y, z: 0, size: easeLand((seconds - 0.5 - order * 0.14) / 0.6) });
    else {
      const t = easeInOut((seconds - 0.2) / 1.2);
      const distance = Math.hypot(x - before.x, y - before.y);
      // A piece moves in hops, one for about two fields.
      const hops = Math.max(1, Math.round(distance / 2.2));
      const jump = distance > 0.05 && t < 1 ? Math.abs(Math.sin(Math.PI * t * hops)) * 0.9 : 0;
      people.set(id, { x: before.x + (x - before.x) * t, y: before.y + (y - before.y) * t, z: jump, size: Math.max(before.size, easeLand(seconds / 0.6)) });
    }
  });
  for (const [id, before] of from?.people ?? []) {
    if (names.includes(id)) continue;
    const size = before.size * (1 - easeOut(seconds / 0.4));
    if (size > 0.02) people.set(id, { ...before, size });
  }

  const slips: SlipPose[] = [];
  for (let i = 0; i < count; i++) {
    const target = frame.pose(i, seconds, context);
    slips.push(from ? mixPose(from.slips[i] ?? PAPER, target, i, seconds) : target);
  }

  return {
    camera: from ? mixCamera(from.camera, goal, move) : goal,
    pieces,
    roads,
    people,
    slips,
    state: mixState(from?.state ?? {}, frame.state?.(seconds, context) ?? {}, from ? easeInOut(seconds / 1.2) : 1),
    lines: frame.lines?.(context) ?? [],
    ink: from ? clamp((seconds - 1.6) / 0.5) : 1,
  };
}

export interface PaintOptions {
  readonly width: number;
  readonly height: number;
  /** Strip at the left that stays free for text. */
  readonly left?: number;
  /** Height divided by width for which the cameras of the scene are set up. */
  readonly ratio: number;
  readonly locale: Locale;
  /** The ink of the band, for lettering and lines. */
  readonly ink: string;
  /** The colour of the band the board stands on. */
  readonly ground: string;
  readonly dark: boolean;
  /** Leaves out the small lines on the slips, for a light still picture. */
  readonly plain?: boolean;
}

function drawRoad(painter: Painter, points: readonly (readonly [number, number])[], grow: number, colour: string) {
  const width = 0.52;
  const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i]![0], y - points[i]![1]));
  let rest = lengths.reduce((sum, length) => sum + length, 0) * grow;
  const { project } = painter.view;
  const plates: Point[][] = [];
  for (let i = 0; i < lengths.length && rest > 0; i++) {
    const [ax, ay] = points[i]!;
    const [bx, by] = points[i + 1]!;
    const length = lengths[i]!;
    const part = Math.min(1, rest / length);
    rest -= length;
    const cx = ax + (bx - ax) * part;
    const cy = ay + (by - ay) * part;
    const half = width / 2;
    const joinA = i > 0 ? half : 0;
    const joinB = i < lengths.length - 1 && part === 1 ? half : 0;
    const ux = (bx - ax) / length;
    const uy = (by - ay) / length;
    const corner = (x: number, y: number, side: number, out: number): Point =>
      project(x + ux * out - uy * half * side, y + uy * out + ux * half * side, 0);
    plates.push([corner(ax, ay, 1, -joinA), corner(cx, cy, 1, joinB), corner(cx, cy, -1, joinB), corner(ax, ay, -1, -joinA)]);
  }
  painter.onGround((surface) => surface.shapes(plates, colour));
}

export function paintStage(surface: Surface, snapshot: Snapshot, options: PaintOptions): View {
  const view = createView(snapshot.camera, options.width, options.height, options.ratio, options.left);
  const painter = new Painter(view, options.ground);
  const road = options.dark ? "rgb(255 255 255 / 0.26)" : "rgb(255 255 255 / 0.62)";
  for (const [id, grow] of snapshot.roads) drawRoad(painter, ROADS[id], grow, road);

  for (const line of snapshot.lines) {
    const from = view.project(...line.from);
    const to = view.project(...line.to);
    painter.onGround((target) =>
      target.line([from, to], options.ink, line.weight ?? 1.5, snapshot.ink, line.dashed ? [2, 6] : undefined),
    );
  }

  for (const [id, grow] of snapshot.pieces) {
    PIECES[id](painter, { grow: Math.max(0, grow), ink: options.ink, locale: options.locale, state: snapshot.state });
  }
  for (const [id, person] of snapshot.people) {
    painter.pawn(person.x, person.y, person.z, PEOPLE_COLOURS[id], person.size);
  }
  for (const slip of snapshot.slips) drawSlip(painter, slip, options.plain);
  painter.paint(surface, options.dark ? 0.34 : 0.17);
  return view;
}
