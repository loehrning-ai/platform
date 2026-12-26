import type { Point, Surface } from "./surface";
import { PAINT, type Painter } from "./solids";
import type { SlipPose, Tone } from "./types";

export const SLIP_WIDTH = 0.6;
export const SLIP_HEIGHT = 0.8;

const FILL: Record<Tone, string> = {
  paper: PAINT.paper,
  draft: PAINT.paper,
  right: PAINT.paper,
  open: PAINT.amber,
  wrong: PAINT.mennige,
};

const RAD = Math.PI / 180;
const EDGE = "rgb(24 22 74 / 0.42)";

export function drawSlip(painter: Painter, pose: SlipPose, plain = false) {
  const show = pose.show ?? 1;
  if (show <= 0.02) return;
  const { project, near } = painter.view;
  const zoom = painter.view.scaleAt(pose.x, pose.y, pose.z);
  const size = (pose.scale ?? 1) * Math.min(1, show);
  const w = (SLIP_WIDTH * size) / 2;
  const h = (SLIP_HEIGHT * size) / 2;
  const cos = Math.cos((pose.turn ?? 0) * RAD);
  const sin = Math.sin((pose.turn ?? 0) * RAD);
  const flat = Math.cos((pose.tilt ?? 0) * RAD);
  const rise = Math.sin((pose.tilt ?? 0) * RAD);
  // u runs along the short edge, v from the head of the sheet to its foot.
  const spot = (u: number, v: number): readonly [number, number, number] => {
    const across = u * w;
    const along = v * h * flat;
    return [pose.x + across * cos - along * sin, pose.y + across * sin + along * cos, Math.max(0, pose.z + (1 - v) * h * rise)];
  };
  const at = (u: number, v: number): Point => project(...spot(u, v));
  const tone = pose.tone ?? "paper";
  const width = SLIP_WIDTH * size * zoom;

  if (pose.z > 0.05 || (pose.tilt ?? 0) > 2) {
    painter.castShadow([spot(-1, -1), spot(1, -1), spot(1, 1), spot(-1, 1)]);
  }

  painter.add(near(pose.x, pose.y, pose.z) + 0.5 + (pose.lift ?? 0), (surface: Surface) => {
    surface.poly([at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], FILL[tone], EDGE, Math.min(1.2, Math.max(0.5, width * 0.035)));
    if (width < 7 || (plain && tone === "paper")) return;
    const stroke = Math.max(1, width * 0.075);
    if (tone === "wrong") {
      surface.line([at(-0.42, -0.34), at(0.42, 0.34)], PAINT.paper, stroke * 1.5);
      surface.line([at(0.42, -0.34), at(-0.42, 0.34)], PAINT.paper, stroke * 1.5);
      return;
    }
    if (tone === "right") {
      surface.line([at(-0.46, 0.04), at(-0.12, 0.36), at(0.48, -0.36)], PAINT.blue, stroke * 1.6);
      return;
    }
    if (tone === "open") {
      surface.line(
        [at(-0.32, -0.34), at(-0.12, -0.55), at(0.18, -0.55), at(0.34, -0.32), at(0.22, -0.08), at(0, 0.06), at(0, 0.24)],
        PAINT.ink,
        stroke * 1.2,
      );
      const dot = at(0, 0.55);
      surface.circle(dot[0], dot[1], stroke * 0.85, PAINT.ink);
      return;
    }
    if (tone === "draft") surface.poly([at(-1, -1), at(1, -1), at(1, -0.62), at(-1, -0.62)], PAINT.blue);
    if (width < 10 || plain) return;
    const top = tone === "draft" ? -0.3 : -0.55;
    surface.line([at(-0.66, top), at(0.1, top)], PAINT.ink, stroke * 0.8, 0.75);
    surface.line([at(-0.66, top + 0.38), at(0.66, top + 0.38)], PAINT.ink, stroke * 0.7, 0.34);
    surface.line([at(-0.66, top + 0.72), at(0.5, top + 0.72)], PAINT.ink, stroke * 0.7, 0.34);
  });
}
