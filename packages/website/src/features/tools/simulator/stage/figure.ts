/** The people of the stage: small paper figures with one colour each. */
import type { Figure } from "./scene";

export interface Tones {
  readonly top: string;
  readonly left: string;
  readonly right: string;
}

export const INK = "#121212";
const FACE = "#fffaf3";

/** One colour for each person, in the order of the workflow's people. */
export const PERSON_TONES: readonly Tones[] = [
  { top: "#ffd3dc", left: "#ffb8c8", right: "#ee8fa5" },
  { top: "#4a6be0", left: "#2747b5", right: "#1d3891" },
  { top: "#ffe39a", left: "#f6c74b", right: "#d79f22" },
  { top: "#4fa890", left: "#2e8570", right: "#1f6455" },
  { top: "#a583cf", left: "#8059b0", right: "#5f3f88" },
  { top: "#f3efe7", left: "#dcd5c8", right: "#b8af9f" },
  { top: "#c9854f", left: "#a8652f", right: "#824a1e" },
  { top: "#cfe08a", left: "#9db84a", right: "#768c30" },
];

const HAIR = ["#3b2a20", "#7a3f1c", "#2b2522", "#c98a2b", "#5a4a40", "#8d8378", "#3b2a20", "#a5532a"] as const;

export function tonesOf(index: number): Tones {
  return PERSON_TONES[index % PERSON_TONES.length] as Tones;
}

/** Units a figure is drawn larger than its outline below. */
const SIZE = 1.16;

type Spot = readonly [number, number];

/** Hands per pose, in units from the feet. The person looks down to the left. */
const POSES = {
  idle: [[-0.17, -0.86], [0.16, -0.82]],
  work: [[-0.62, -0.52], [-0.2, -0.56]],
  check: [[-0.95, -0.92], [-0.3, -0.62]],
} as const satisfies Record<string, readonly [Spot, Spot]>;

interface Pose {
  readonly x: number;
  readonly y: number;
  readonly alpha: number;
  readonly lean: number;
  readonly size: number;
  readonly hands: readonly [Spot, Spot];
}

function poseOf(figure: Figure, k: number, seconds: number): Pose {
  const { present, work, check, fix, speed } = figure;
  const away = 1 - present;
  const pace = Math.min(1, Math.abs(speed) / 5);
  const hop = Math.abs(Math.sin(seconds * 11)) * pace * 0.14 + Math.abs(Math.sin(away * 9)) * (present > 0 ? 0.08 : 0);
  const busy = Math.min(1, work + fix);
  const idle = Math.max(0, 1 - busy - check);
  const pen = busy * (1 - pace);
  const mix = (hand: 0 | 1, axis: 0 | 1) =>
    POSES.idle[hand][axis] * idle + POSES.work[hand][axis] * busy + POSES.check[hand][axis] * check;
  return {
    x: figure.x + away * 1.1 * k,
    y: figure.y - (away * 0.55 + hop) * k,
    alpha: Math.min(1, present * 4),
    size: SIZE * (0.8 + 0.2 * present),
    lean: -0.1 * busy - 0.02 * check + Math.max(-0.16, Math.min(0.16, speed * 0.02)),
    hands: [
      [mix(0, 0) + Math.sin(seconds * 21) * 0.07 * pen, mix(0, 1) + Math.sin(seconds * 21) * 0.035 * pen],
      [mix(1, 0), mix(1, 1)],
    ],
  };
}

function place(c: CanvasRenderingContext2D, pose: Pose, k: number) {
  c.save();
  c.globalAlpha = pose.alpha;
  c.translate(pose.x, pose.y);
  c.rotate(pose.lean);
  c.scale(k * pose.size, k * pose.size);
}

/** Body and head, drawn before the desk that hides the feet. */
export function drawBody(c: CanvasRenderingContext2D, figure: Figure, k: number, seconds: number) {
  if (figure.present <= 0.01) return;
  const pose = poseOf(figure, k, seconds);
  const tones = tonesOf(figure.index);
  const line = Math.max(1, 0.03 * k) / (k * SIZE);
  place(c, pose, k);
  c.lineWidth = line;
  c.strokeStyle = INK;
  c.lineJoin = "round";

  const body = new Path2D(
    "M-0.25 -1.17 C-0.33 -1.1 -0.38 -0.6 -0.42 -0.06 C-0.3 0.1 0.3 0.1 0.42 -0.06 C0.38 -0.6 0.33 -1.1 0.25 -1.17 C0.14 -1.27 -0.14 -1.27 -0.25 -1.17 Z",
  );
  c.fillStyle = tones.left;
  c.fill(body);
  c.save();
  c.clip(body);
  c.fillStyle = tones.right;
  c.fill(new Path2D("M0.12 -1.4 C0.2 -0.8 0.2 -0.4 0.16 0.2 L0.6 0.2 L0.6 -1.4 Z"));
  // A collar, so that the coat reads as clothes.
  c.fillStyle = FACE;
  c.fill(new Path2D("M-0.2 -1.3 L-0.06 -0.98 L0.1 -1.3 Z"));
  c.beginPath();
  c.moveTo(-0.18, -1.24);
  c.lineTo(-0.06, -0.98);
  c.lineTo(0.08, -1.24);
  c.stroke();
  c.restore();
  c.stroke(body);

  // Reading, the head follows the lines.
  const look = figure.check * Math.sin(seconds * 9) * 0.035;
  c.translate(-0.03 - 0.03 * (figure.work + figure.fix), -1.47 + 0.05 * (figure.work + figure.fix));
  drawHead(c, figure.index, look);
  c.restore();
}

function drawHead(c: CanvasRenderingContext2D, index: number, look: number) {
  const hair = HAIR[index % HAIR.length] as string;
  const style = index % 6;
  if (style === 1) {
    c.fillStyle = hair;
    circle(c, 0.2, -0.33, 0.14, true);
  }
  if (style === 3) {
    c.fillStyle = hair;
    const long = new Path2D("M-0.2 -0.2 C-0.1 -0.42 0.36 -0.4 0.36 -0.02 L0.36 0.3 C0.2 0.36 0 0.34 -0.02 0.28 Z");
    c.fill(long);
    c.stroke(long);
  }
  c.fillStyle = FACE;
  circle(c, 0, 0, 0.31, true);
  c.fillStyle = hair;
  const caps = [
    "M-0.27 -0.15 C-0.24 -0.44 0.24 -0.48 0.33 -0.12 C0.36 0.02 0.33 0.12 0.27 0.16 C0.2 0.06 0.2 -0.04 0.17 -0.12 C0.02 -0.1 -0.14 -0.12 -0.27 -0.15 Z",
    "M-0.3 -0.08 C-0.3 -0.4 0.28 -0.46 0.32 -0.06 C0.34 0.06 0.3 0.14 0.26 0.17 C0.24 0.02 0.12 -0.1 -0.02 -0.2 C-0.1 -0.14 -0.2 -0.1 -0.3 -0.08 Z",
    "M-0.3 -0.1 C-0.4 -0.26 -0.24 -0.42 -0.1 -0.36 C-0.02 -0.5 0.2 -0.46 0.24 -0.32 C0.4 -0.28 0.42 -0.06 0.34 0.02 C0.38 0.12 0.3 0.2 0.24 0.18 C0.22 0.06 0.22 -0.04 0.14 -0.12 C0 -0.08 -0.16 -0.06 -0.3 -0.1 Z",
    "M-0.3 -0.06 C-0.32 -0.42 0.3 -0.44 0.33 -0.04 L0.3 0.14 C0.2 0.04 0.14 -0.1 0.04 -0.18 C-0.06 -0.1 -0.2 -0.06 -0.3 -0.06 Z",
    "M0.02 -0.31 C0.24 -0.32 0.36 -0.1 0.3 0.12 C0.27 0.18 0.23 0.17 0.22 0.1 C0.22 -0.06 0.16 -0.2 0.02 -0.31 Z",
    "M-0.32 -0.1 C-0.3 -0.42 0.3 -0.44 0.33 -0.08 C0.14 -0.16 -0.14 -0.16 -0.32 -0.1 Z",
  ];
  const cap = new Path2D(caps[style] as string);
  c.fill(cap);
  c.stroke(cap);
  c.fillStyle = INK;
  circle(c, -0.17 + look, 0.03, 0.034, false);
  circle(c, 0.02 + look, 0.06, 0.034, false);
}

function circle(c: CanvasRenderingContext2D, x: number, y: number, r: number, outline: boolean) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  if (outline) c.stroke();
}

/** Arms and hands, drawn after the desk and the sheet. */
export function drawArms(c: CanvasRenderingContext2D, figure: Figure, k: number, seconds: number) {
  if (figure.present <= 0.01) return;
  const pose = poseOf(figure, k, seconds);
  const tones = tonesOf(figure.index);
  const line = Math.max(1, 0.03 * k) / (k * SIZE);
  place(c, pose, k);
  c.lineCap = "round";
  c.lineJoin = "round";
  const shoulders: readonly [Spot, Spot] = [[-0.25, -1.04], [0.24, -1.0]];
  for (const side of [1, 0] as const) {
    const [sx, sy] = shoulders[side];
    const [hx, hy] = pose.hands[side];
    const arm = new Path2D();
    arm.moveTo(sx, sy);
    // The elbow hangs below the straight line.
    arm.quadraticCurveTo((sx + hx) / 2 + (side ? 0.12 : -0.02), Math.max(sy, hy) + 0.12, hx, hy);
    c.strokeStyle = INK;
    c.lineWidth = 0.17 + 2 * line;
    c.stroke(arm);
    c.strokeStyle = side ? tones.right : tones.left;
    c.lineWidth = 0.17;
    c.stroke(arm);
    if (side === 0 && figure.work + figure.fix > 0.5 && Math.abs(figure.speed) < 1.5) {
      c.strokeStyle = INK;
      c.lineWidth = 0.05;
      c.beginPath();
      c.moveTo(hx - 0.1, hy + 0.13);
      c.lineTo(hx + 0.08, hy - 0.16);
      c.stroke();
    }
    c.fillStyle = FACE;
    c.strokeStyle = INK;
    c.lineWidth = line;
    circle(c, hx, hy, 0.085, true);
  }
  c.restore();
}
