/** The people of the stage: small figures, each in the colour of their desks. */
import { lookOf, type PersonLook } from "./looks";
import type { Figure } from "./scene";

export interface Tones {
  readonly top: string;
  readonly left: string;
  readonly right: string;
}

export const INK = "#121212";
const SHOE = "#f7f1e6";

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

export function tonesOf(index: number): Tones {
  return PERSON_TONES[index % PERSON_TONES.length] as Tones;
}

/** Units a figure is drawn larger than its outline below, which is about two units high. */
const SIZE = 1.24;
/** Ground covered by one step of each leg, in units. */
const STRIDE = 1.9;

type Spot = readonly [number, number];

/** Hands per pose, in units from the feet. The person looks down to the left. */
const POSES = {
  idle: [[-0.27, -0.84], [0.27, -0.82]],
  work: [[-0.62, -0.5], [-0.22, -0.53]],
  check: [[-0.94, -0.84], [-0.33, -0.62]],
} as const satisfies Record<string, readonly [Spot, Spot]>;

const HIP = -0.94;
const SHOULDER = -1.4;

interface Pose {
  readonly x: number;
  readonly y: number;
  readonly alpha: number;
  readonly lean: number;
  readonly size: number;
  /** 0 stands, 1 walks with full strides. */
  readonly pace: number;
  /** Where in a stride the left leg is, 0 to 1. */
  readonly stride: number;
  readonly hands: readonly [Spot, Spot];
}

function poseOf(figure: Figure, k: number, seconds: number): Pose {
  const { present, work, check, fix, speed } = figure;
  const away = 1 - present;
  // Who comes or goes takes a step or two while fading.
  const pace = Math.min(1, Math.abs(speed) / 3 + (present > 0 ? Math.min(1, away * 5) : 0));
  const ground = Math.abs(figure.x) / k + away * 1.6;
  const stride = (((speed < 0 ? -ground : ground) / STRIDE) % 1 + 1) % 1;
  const busy = Math.min(1, work + fix);
  const idle = Math.max(0, 1 - busy - check);
  const pen = busy * (1 - pace);
  // Each arm swings against its leg; the far one goes back behind the body and stops there.
  const swing = Math.cos(stride * 2 * Math.PI) * 0.2 * pace * idle;
  const mix = (hand: 0 | 1, axis: 0 | 1) =>
    POSES.idle[hand][axis] * idle + POSES.work[hand][axis] * busy + POSES.check[hand][axis] * check;
  return {
    x: figure.x + away * 1.1 * k,
    y: figure.y - away * 0.55 * k,
    alpha: Math.min(1, present * 4),
    size: SIZE * (0.85 + 0.15 * present),
    lean: -0.1 * busy - 0.02 * check - Math.min(0.1, Math.abs(speed) * 0.012),
    pace,
    stride,
    hands: [
      [mix(0, 0) + Math.min(0.06, swing) + Math.sin(seconds * 21) * 0.07 * pen, mix(0, 1) + Math.sin(seconds * 21) * 0.035 * pen],
      [mix(1, 0) - swing, mix(1, 1)],
    ],
  };
}

function place(c: CanvasRenderingContext2D, figure: Figure, pose: Pose, k: number) {
  c.save();
  c.globalAlpha = pose.alpha;
  c.translate(pose.x, pose.y);
  c.rotate(figure.facing < 0 ? -pose.lean : pose.lean);
  // Seen from the side for a moment while turning round.
  const across = Math.max(0.8, Math.abs(figure.facing)) * (figure.facing < 0 ? -1 : 1);
  c.scale(k * pose.size * across, k * pose.size);
}

function lineOf(k: number): number {
  return Math.max(1, 0.03 * k) / (k * SIZE);
}

/** Legs, body and head, drawn before the desk that hides the legs of whoever stands behind it. */
export function drawBody(c: CanvasRenderingContext2D, figure: Figure, k: number, seconds: number) {
  if (figure.present <= 0.01) return;
  const pose = poseOf(figure, k, seconds);
  const tones = tonesOf(figure.index);
  const look = lookOf(figure.name);
  const line = lineOf(k);
  const busy = figure.work + figure.fix;
  place(c, figure, pose, k);
  c.lineWidth = line;
  c.strokeStyle = INK;
  c.lineJoin = "round";
  c.lineCap = "round";

  drawLegs(c, pose, look, line);
  // Two small rises in every stride.
  c.translate(0, -0.05 * pose.pace * Math.abs(Math.sin(pose.stride * 2 * Math.PI)));

  const head: Spot = [-0.03 - 0.05 * busy, -1.76 + 0.05 * busy];
  if (look.style === "long" || look.style === "tail") {
    c.save();
    c.translate(...head);
    drawBackHair(c, look);
    c.restore();
  }
  c.fillStyle = look.skin;
  const neck = new Path2D("M-0.1 -1.6 L-0.1 -1.4 L0.09 -1.4 L0.09 -1.6 Z");
  c.fill(neck);
  c.stroke(neck);

  const body = new Path2D(
    "M-0.13 -1.5 C-0.26 -1.48 -0.31 -1.4 -0.31 -1.26 L-0.27 -0.86 C-0.1 -0.8 0.1 -0.8 0.27 -0.86 L0.31 -1.26 C0.31 -1.4 0.26 -1.48 0.13 -1.5 C0.06 -1.44 -0.06 -1.44 -0.13 -1.5 Z",
  );
  c.fillStyle = tones.left;
  c.fill(body);
  c.save();
  c.clip(body);
  c.fillStyle = tones.right;
  c.fill(new Path2D("M0.13 -1.6 C0.17 -1.3 0.17 -1.1 0.14 -0.7 L0.5 -0.7 L0.5 -1.6 Z"));
  c.beginPath();
  if (look.shirt) {
    c.moveTo(-0.04, -1.44);
    c.lineTo(-0.06, -0.8);
  } else {
    c.moveTo(-0.3, -0.93);
    c.quadraticCurveTo(0, -0.86, 0.3, -0.93);
  }
  c.stroke();
  c.restore();
  c.stroke(body);
  if (look.shirt) {
    c.fillStyle = tones.top;
    for (const collar of ["M-0.14 -1.52 L-0.2 -1.42 L-0.1 -1.33 L-0.03 -1.44 Z", "M0.12 -1.52 L0.16 -1.41 L0.05 -1.33 L-0.03 -1.44 Z"]) {
      const flap = new Path2D(collar);
      c.fill(flap);
      c.stroke(flap);
    }
  }

  c.translate(...head);
  // Reading, the eyes follow the lines.
  drawHead(c, look, figure.check * Math.sin(seconds * 9) * 0.03);
  c.restore();
}

/** Each foot stays on its spot of the floor for half a stride and is then carried forward. */
function drawLegs(c: CanvasRenderingContext2D, pose: Pose, look: PersonLook, line: number) {
  const reach = (STRIDE / 4 / SIZE) * pose.pace;
  for (const side of [1, 0] as const) {
    const at = (pose.stride + side / 2) % 1;
    const planted = at < 0.5;
    const along = planted ? 1 - 4 * at : -1 + 4 * (at - 0.5);
    const lift = planted ? 0 : Math.sin((at - 0.5) * 2 * Math.PI) * 0.17 * pose.pace;
    const hip = side ? 0.12 : -0.11;
    // In the figure's own direction, forward is to the left.
    const foot = hip * (1 - 0.6 * pose.pace) - along * reach;
    const y = -0.07 - lift - (side ? 0.05 * (1 - pose.pace) : 0);
    const knee: Spot = [(hip + foot) / 2 - 0.05 * pose.pace - lift * 0.9, (HIP + y) / 2 - lift * 0.3];
    const leg = new Path2D();
    leg.moveTo(hip, HIP + 0.06);
    leg.quadraticCurveTo(knee[0], knee[1], foot, y - 0.05);

    const shoe = new Path2D();
    const tip = lift * 0.9;
    shoe.ellipse(foot - 0.06, y + 0.01, 0.15, 0.075, tip, 0, Math.PI * 2);
    c.fillStyle = SHOE;
    c.fill(shoe);
    c.strokeStyle = INK;
    c.lineWidth = line;
    c.stroke(shoe);

    c.lineCap = "butt";
    c.lineWidth = 0.2 + 2 * line;
    c.stroke(leg);
    c.strokeStyle = look.trousers;
    c.lineWidth = 0.2;
    c.stroke(leg);
    c.lineCap = "round";
    c.strokeStyle = INK;
    c.lineWidth = line;
  }
  // The seat of the trousers joins both legs below the shirt.
  c.fillStyle = look.trousers;
  c.fill(new Path2D("M-0.21 -0.98 L0.22 -0.98 L0.22 -0.8 L-0.21 -0.8 Z"));
}

/** Head shapes, for a head of radius 0.26 around the origin that looks to the left. */
const CROWN = "M-0.25 -0.1 C-0.27 -0.36 0.2 -0.44 0.27 -0.1 C0.29 0 0.27 0.08 0.23 0.12 C0.18 0.07 0.17 0 0.15 -0.07";
const HAIR_SHAPES = {
  short:
    "M-0.24 -0.13 C-0.26 -0.36 0.2 -0.43 0.27 -0.1 C0.28 -0.04 0.26 0.02 0.23 0.06 C0.17 0.02 0.17 -0.06 0.14 -0.15 C0.02 -0.2 -0.12 -0.21 -0.24 -0.13 Z",
  bun: `${CROWN} C0.08 -0.1 -0.02 -0.16 -0.06 -0.2 C-0.1 -0.14 -0.18 -0.1 -0.25 -0.1 Z`,
  tail: `${CROWN} C0.02 -0.2 -0.1 -0.2 -0.25 -0.1 Z`,
  long: `${CROWN} C0.08 -0.1 -0.02 -0.18 -0.08 -0.22 C-0.12 -0.16 -0.18 -0.1 -0.25 -0.1 Z`,
  bob: "M-0.26 -0.05 C-0.33 -0.4 0.28 -0.46 0.32 -0.06 L0.33 0.18 C0.27 0.24 0.18 0.24 0.12 0.2 C0.14 0.08 0.14 0 0.11 -0.08 C-0.02 -0.08 -0.16 -0.1 -0.26 -0.05 Z",
} as const;
const BEARD =
  "M-0.23 0.13 C-0.16 0.1 -0.12 0.14 -0.06 0.14 C0.03 0.14 0.1 0.1 0.14 0 L0.2 0.02 C0.24 0.18 0.12 0.31 -0.03 0.31 C-0.14 0.31 -0.22 0.24 -0.23 0.13 Z";
const CURLS: readonly (readonly [number, number, number])[] = [
  [-0.19, -0.17, 0.09], [-0.09, -0.26, 0.1], [0.04, -0.28, 0.1], [0.16, -0.22, 0.1], [0.24, -0.1, 0.09], [0.24, 0.02, 0.07],
];

function drawBackHair(c: CanvasRenderingContext2D, look: PersonLook) {
  const back = new Path2D(
    look.style === "long"
      ? "M-0.02 -0.3 C0.3 -0.36 0.36 -0.08 0.33 0.1 C0.44 0.2 0.38 0.32 0.42 0.42 C0.36 0.52 0.2 0.5 0.12 0.46 C-0.02 0.5 -0.1 0.42 -0.06 0.3 Z"
      : "M0.12 -0.2 C0.3 -0.32 0.46 -0.16 0.42 0.04 C0.4 0.18 0.44 0.28 0.36 0.38 C0.28 0.26 0.3 0.1 0.2 0 Z",
  );
  c.fillStyle = look.hair;
  c.fill(back);
  c.stroke(back);
}

function drawHead(c: CanvasRenderingContext2D, look: PersonLook, reading: number) {
  const { style } = look;
  c.fillStyle = look.hair;
  if (style === "bun") circle(c, 0.15, -0.31, 0.12, true);
  if (style === "curly") for (const [x, y, r] of CURLS) circle(c, x, y, r, true);
  c.fillStyle = look.skin;
  circle(c, 0, 0, 0.26, true);
  if (style === "curly") {
    // The inner edges of the curls lie on the forehead without a line.
    c.fillStyle = look.hair;
    for (const [x, y, r] of CURLS) circle(c, x * 0.9, y * 0.9, r * 0.86, false);
  }
  if (look.beard) {
    const beard = new Path2D(BEARD);
    c.fillStyle = look.hair;
    c.fill(beard);
    c.stroke(beard);
  }
  if (style !== "curly" && style !== "bald") {
    const cap = new Path2D(HAIR_SHAPES[style]);
    c.fillStyle = look.hair;
    c.fill(cap);
    c.stroke(cap);
  }
  if (style !== "bob" && style !== "long") {
    c.fillStyle = look.skin;
    circle(c, 0.15, 0.03, 0.055, true);
  }
  c.fillStyle = INK;
  const eyes: readonly Spot[] = [[-0.16 + reading, 0], [-0.01 + reading, 0.02]];
  for (const [x, y] of eyes) circle(c, x, y, 0.032, false);
  if (look.glasses) {
    c.beginPath();
    for (const [x, y] of eyes) {
      c.moveTo(x - reading + 0.075, y);
      c.arc(x - reading, y, 0.075, 0, Math.PI * 2);
    }
    c.moveTo(0.065, 0.02);
    c.lineTo(0.17, 0);
    c.stroke();
  }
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
  const look = lookOf(figure.name);
  const line = lineOf(k);
  const busy = figure.work + figure.fix;
  place(c, figure, pose, k);
  c.lineCap = "round";
  c.lineJoin = "round";
  for (const side of [1, 0] as const) {
    const [sx, sy]: Spot = side ? [0.25, SHOULDER + 0.02] : [-0.24, SHOULDER];
    const [hx, hy] = pose.hands[side];
    const arm = new Path2D();
    arm.moveTo(sx, sy);
    // The elbow hangs below the straight line.
    arm.quadraticCurveTo((sx + hx) / 2 + (side ? 0.08 : -0.04), (sy + hy) / 2 + 0.12 * busy + 0.16 * figure.check, hx, hy);
    c.strokeStyle = INK;
    c.lineWidth = 0.15 + 2 * line;
    c.stroke(arm);
    c.strokeStyle = side ? tones.right : tones.left;
    c.lineWidth = 0.15;
    c.stroke(arm);
    if (side === 0 && busy > 0.5 && pose.pace < 0.5) {
      c.strokeStyle = INK;
      c.lineWidth = 0.045;
      c.beginPath();
      c.moveTo(hx - 0.1, hy + 0.13);
      c.lineTo(hx + 0.08, hy - 0.16);
      c.stroke();
    }
    c.fillStyle = look.skin;
    c.strokeStyle = INK;
    c.lineWidth = line;
    circle(c, hx, hy, 0.078, true);
  }
  c.restore();
}
