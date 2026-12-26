import type { Camera, Vec3 } from "./types";

const RAD = Math.PI / 180;

/** Distance of the eye in widths of the picture: small is dramatic. */
const EYE = 1.15;

export interface View {
  readonly project: (x: number, y: number, z: number) => readonly [number, number];
  /** Distance towards the viewer; larger is nearer. */
  readonly near: (x: number, y: number, z: number) => number;
  /** Pixels per unit where the camera looks at. */
  readonly scale: number;
  /** Pixels per unit at a point: things in front are larger. */
  readonly scaleAt: (x: number, y: number, z: number) => number;
  readonly pitch: number;
  readonly yaw: number;
}

/**
 * `ratio` is the shape the camera was set up for; it always fits in whole.
 * `left` keeps a strip for text free: the board still runs on behind it.
 */
export function createView(camera: Camera, width: number, height: number, ratio: number, left = 0): View {
  const cos = Math.cos(camera.yaw * RAD);
  const sin = Math.sin(camera.yaw * RAD);
  const flat = Math.sin(camera.pitch * RAD);
  const up = Math.cos(camera.pitch * RAD);
  const scale = Math.min((width - left) / camera.span, height / (camera.span * ratio));
  const middleX = left + (width - left) / 2;
  const middleY = height / 2;
  // The eye stands this far away. A flat chart lies at one distance, so it
  // stays undistorted, while slips that fly come towards the viewer.
  const distance = camera.span * EYE;
  const near = (x: number, y: number, z: number) =>
    ((x - camera.x) * sin + (y - camera.y) * cos) * up + z * flat;
  const zoom = (x: number, y: number, z: number) => distance / Math.max(distance * 0.25, distance - near(x, y, z));
  return {
    scale,
    pitch: camera.pitch,
    yaw: camera.yaw,
    near,
    scaleAt: (x, y, z) => scale * zoom(x, y, z),
    project: (x, y, z) => {
      const dx = x - camera.x;
      const dy = y - camera.y;
      const size = scale * zoom(x, y, z);
      return [middleX + (dx * cos - dy * sin) * size, middleY + ((dx * sin + dy * cos) * flat - z * up) * size];
    },
  };
}

export function mixCamera(a: Camera, b: Camera, t: number): Camera {
  const mix = (from: number, to: number) => from + (to - from) * t;
  return {
    x: mix(a.x, b.x),
    y: mix(a.y, b.y),
    // Zoom feels even when the span changes by factors, not by steps.
    span: a.span * Math.pow(b.span / a.span, t),
    yaw: mix(a.yaw, b.yaw),
    pitch: mix(a.pitch, b.pitch),
  };
}

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export const easeInOut = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);

/** Grows past the end and comes back, for a part that lands on the board. */
export const easeLand = (t: number) => {
  const x = clamp(t);
  const c = 1.4;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

/** Walks along the points and returns the place at `t` (0 to 1). */
export function along(points: readonly Vec3[], t: number): Vec3 {
  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1]!;
    const [bx, by] = points[i]!;
    const length = Math.hypot(bx - ax, by - ay) || 0.001;
    lengths.push(length);
    total += length;
  }
  let rest = clamp(t) * total;
  for (let i = 0; i < lengths.length; i++) {
    const length = lengths[i]!;
    if (rest <= length || i === lengths.length - 1) {
      const part = clamp(rest / length);
      const a = points[i]!;
      const b = points[i + 1]!;
      return [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part, a[2] + (b[2] - a[2]) * part];
    }
    rest -= length;
  }
  return points[points.length - 1]!;
}
