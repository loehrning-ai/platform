import type { View } from "./camera";
import type { Point, Surface } from "./surface";

/** The colours of the site, as paint for the pieces on the board. */
export const PAINT = {
  ink: "#121212",
  petrol: "#15323b",
  paper: "#ffffff",
  mennige: "#b73a15",
  claude: "#d8411a",
  apricot: "#ffb38a",
  orange: "#e0602f",
  amber: "#ffb81f",
  acid: "#ddf45a",
  sky: "#a9ddfc",
  pink: "#ffb8c8",
  blue: "#2747b5",
  sand: "#e9d9bd",
  grey: "#d9dcda",
} as const;

const DEEPER: Readonly<Record<string, string>> = {
  [PAINT.apricot]: "#f28d57",
  [PAINT.sky]: "#74c1f1",
  [PAINT.pink]: "#f78fa7",
  [PAINT.acid]: "#bfd838",
  [PAINT.blue]: "#7d99ff",
};

const shades = new Map<string, readonly [string, string, string]>();

/** Top, front and side of a solid: light comes from the upper left. */
export function shade(colour: string): readonly [string, string, string] {
  const known = shades.get(colour);
  if (known) return known;
  const value = Number.parseInt(colour.slice(1), 16);
  const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255];
  // Shadow sides lean towards a deep blue, so they stay clean, never grey.
  const deep = [24, 22, 74];
  const mix = (share: number) =>
    `rgb(${channels.map((c, i) => Math.round(c * (1 - share) + deep[i]! * share)).join(" ")})`;
  const light = colour === PAINT.paper ? [0.09, 0.2] : [0.15, 0.32];
  const result = [colour, mix(light[0]!), mix(light[1]!)] as const;
  shades.set(colour, result);
  return result;
}

interface Drawable {
  readonly key: number;
  readonly order: number;
  readonly draw: (surface: Surface) => void;
}

/** Where a shadow of one unit of height falls. */
const LIGHT = [0.62, -0.3] as const;

function hull(points: readonly Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Point, a: Point, b: Point) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: readonly Point[]) => {
    const chain: Point[] = [];
    for (const point of list) {
      while (chain.length > 1 && cross(chain[chain.length - 2]!, chain[chain.length - 1]!, point) <= 0) chain.pop();
      chain.push(point);
    }
    chain.pop();
    return chain;
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

export interface BoxOptions {
  /** Light falls on the face towards x, for boards that turn to the viewer. */
  readonly lit?: boolean;
  /** Added to the drawing order, for boxes that stand on or in others. */
  readonly lift?: number;
  readonly shadow?: boolean;
}

/**
 * Collects solids, slips and shadows and paints them from back to front. All
 * solids are upright boxes, drums and roofs, which is enough for a board and
 * keeps the order right without a depth buffer.
 */
export class Painter {
  /** On the board turned for a phone, lettering runs along the other axis. */
  readonly turned: boolean;
  private readonly drawables: Drawable[] = [];
  private readonly shadows: Point[][] = [];
  private readonly grounds: ((surface: Surface) => void)[] = [];

  constructor(
    readonly view: View,
    /** The colour of the band. A piece of the same colour gets a deeper one. */
    private readonly ground: string,
  ) {
    this.turned = view.yaw > 45;
  }

  paintFor(colour: string) {
    return colour === this.ground ? (DEEPER[colour] ?? colour) : colour;
  }

  add(key: number, draw: (surface: Surface) => void) {
    this.drawables.push({ key, order: this.drawables.length, draw });
  }

  onGround(draw: (surface: Surface) => void) {
    this.grounds.push(draw);
  }

  /** `points` are corners as x, y and height above the ground. */
  castShadow(points: readonly (readonly [number, number, number])[], convex = true) {
    const flat = points.map(([x, y, z]) => this.view.project(x + LIGHT[0] * z, y + LIGHT[1] * z, 0));
    this.shadows.push(convex ? hull(flat) : (flat as Point[]));
  }

  box(x: number, y: number, z: number, w: number, d: number, h: number, colour: string, options: BoxOptions = {}) {
    if (h <= 0.001 || w <= 0.001 || d <= 0.001) return;
    const { project, near } = this.view;
    const shades = shade(this.paintFor(colour));
    const top = shades[0];
    const [front, side] = options.lit ? [shades[2], shades[0]] : [shades[1], shades[2]];
    const x0 = x - w / 2;
    const x1 = x + w / 2;
    const y0 = y - d / 2;
    const y1 = y + d / 2;
    const z1 = z + h;
    const a = project(x0, y0, z1);
    const b = project(x1, y0, z1);
    const c = project(x1, y1, z1);
    const e = project(x0, y1, z1);
    const bl = project(x1, y0, z);
    const cl = project(x1, y1, z);
    const el = project(x0, y1, z);
    this.add(near(x, y, z + h / 2) + (options.lift ?? 0), (surface) => {
      surface.poly([b, c, cl, bl], side);
      surface.poly([e, c, cl, el], front);
      surface.poly([a, b, c, e], top);
    });
    if (options.shadow !== false) {
      this.castShadow([
        [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z],
        [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1],
      ]);
    }
  }

  drum(x: number, y: number, z: number, radius: number, h: number, colour: string, options: BoxOptions = {}) {
    if (h <= 0.001 || radius <= 0.001) return;
    const { project, near } = this.view;
    const [top, front, side] = shade(this.paintFor(colour));
    const steps = 32;
    const rim = (height: number) =>
      Array.from({ length: steps }, (_, i) => {
        const angle = (i / steps) * Math.PI * 2;
        return project(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, height);
      });
    const upper = rim(z + h);
    const lower = rim(z);
    const body = hull([...upper, ...lower]);
    // The side away from the light starts where the drum turns from it.
    const middle = project(x, y, z + h);
    const dark = hull([...upper, ...lower].filter(([px]) => px > middle[0] + radius * this.view.scaleAt(x, y, z + h) * 0.35));
    this.add(near(x, y, z + h / 2) + (options.lift ?? 0), (surface) => {
      surface.poly(body, front);
      if (dark.length > 2) surface.poly(dark, side);
      surface.poly(upper, top);
    });
    if (options.shadow !== false) {
      const ring = (height: number) =>
        Array.from({ length: 16 }, (_, i) => {
          const angle = (i / 16) * Math.PI * 2;
          return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, height] as const;
        });
      this.castShadow([...ring(z), ...ring(z + h)]);
    }
  }

  /** A roof with its ridge along x. */
  roof(x: number, y: number, z: number, w: number, d: number, h: number, colour: string, options: BoxOptions = {}) {
    if (h <= 0.001) return;
    const { project, near } = this.view;
    const [top, front, side] = shade(this.paintFor(colour));
    const x0 = x - w / 2;
    const x1 = x + w / 2;
    const y0 = y - d / 2;
    const y1 = y + d / 2;
    const r0 = project(x0, y, z + h);
    const r1 = project(x1, y, z + h);
    const back = [project(x0, y0, z), project(x1, y0, z)] as const;
    const fore = [project(x0, y1, z), project(x1, y1, z)] as const;
    this.add(near(x, y, z + h / 2) + (options.lift ?? 0), (surface) => {
      surface.poly([back[0], back[1], r1, r0], top);
      surface.poly([back[1], fore[1], r1], side);
      surface.poly([fore[0], fore[1], r1, r0], front);
    });
    if (options.shadow !== false) {
      this.castShadow([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y, z + h], [x1, y, z + h]]);
    }
  }

  /** A person as a game piece. */
  pawn(x: number, y: number, z: number, colour: string, size = 1, lift = 0) {
    if (size <= 0.02) return;
    const { project, near } = this.view;
    const scale = this.view.scaleAt(x, y, z);
    const [top, , side] = shade(this.paintFor(colour));
    const foot = 0.42 * size;
    const neck = 0.17 * size;
    const height = 1.15 * size;
    const flat = Math.sin((this.view.pitch * Math.PI) / 180);
    const base = project(x, y, z);
    const collar = project(x, y, z + height);
    const head = project(x, y, z + height + 0.26 * size);
    const ellipse = (centre: Point, radius: number): Point[] =>
      Array.from({ length: 20 }, (_, i) => {
        const angle = (i / 20) * Math.PI * 2;
        return [centre[0] + Math.cos(angle) * radius * scale, centre[1] + Math.sin(angle) * radius * scale * flat];
      });
    const body = hull([...ellipse(base, foot), ...ellipse(collar, neck)]);
    const dark = hull([...ellipse(base, foot), ...ellipse(collar, neck)].filter(([px]) => px > base[0] + neck * 0.35 * scale));
    this.add(near(x, y, z + height / 2) + 0.2 + lift, (surface) => {
      surface.poly(body, top);
      surface.poly(dark, side);
      surface.circle(head[0], head[1], 0.36 * size * scale, top);
    });
    const ring = (radius: number, h: number) =>
      Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, h] as const;
      });
    this.castShadow([...ring(foot, z), ...ring(0.3 * size, z + height + 0.26 * size)]);
  }

  /** Lettering painted on the ground. */
  groundText(text: string, x: number, y: number, size: number, fill: string, options: { align?: "left" | "center" | "right"; alpha?: number } = {}) {
    const { project } = this.view;
    const at = project(x, y, 0);
    const right = this.turned ? project(x, y - size, 0) : project(x + size, y, 0);
    const down = this.turned ? project(x + size, y, 0) : project(x, y + size, 0);
    this.onGround((surface) =>
      surface.text(text, {
        at,
        right: [right[0] - at[0], right[1] - at[1]],
        down: [down[0] - at[0], down[1] - at[1]],
        fill,
        align: options.align ?? "center",
        alpha: options.alpha ?? 1,
      }),
    );
  }

  /** Lettering on the face towards the viewer: y, or x on the turned board. */
  frontText(text: string, x: number, y: number, z: number, size: number, fill: string, key: number, align: "left" | "center" | "right" = "center", alpha = 1) {
    const { project } = this.view;
    const at = project(x, y, z);
    const right = this.turned ? project(x, y - size, z) : project(x + size, y, z);
    const down = project(x, y, z - size);
    this.add(key, (surface) =>
      surface.text(text, {
        at,
        right: [right[0] - at[0], right[1] - at[1]],
        down: [down[0] - at[0], down[1] - at[1]],
        fill,
        align,
        alpha,
      }),
    );
  }

  paint(surface: Surface, shadow: number) {
    for (const draw of this.grounds) draw(surface);
    surface.shapes(this.shadows, "#18164a", shadow);
    this.drawables.sort((a, b) => a.key - b.key || a.order - b.order);
    for (const drawable of this.drawables) drawable.draw(surface);
  }
}
