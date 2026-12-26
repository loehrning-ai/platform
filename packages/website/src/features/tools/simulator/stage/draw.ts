/** Paints one lane of the stage. Everything it needs to know stands in the scene. */
import type { Workflow } from "../model";
import { INK, drawArms, drawBody, tonesOf, type Tones } from "./figure";
import {
  DESK,
  FLOOR,
  MACHINE,
  MAT,
  PILE,
  SHEET,
  furniture,
  iso,
  personIndex,
  type Point,
  type StageLayout,
} from "./layout";
import { matCorner, matGrid, matTile, pilePixels, type FlyingSheet, type Pile, type Scene, type SpotSheet } from "./scene";
import type { Look } from "./timeline";

export interface LaneColours {
  readonly floor: string;
  readonly edge: string;
  readonly shade: string;
}

/** The two grounds of the stage come from the site's bands. */
export const LANE_COLOURS: Readonly<Record<"today" | "planned", LaneColours>> = {
  today: { floor: "#cfecfe", edge: "#7ec5ee", shade: "#a9d9f5" },
  planned: { floor: "#ffd3ba", edge: "#ee9263", shade: "#f8b792" },
};

const MACHINE_TONES: Tones = { top: "#eefa9c", left: "#ddf45a", right: "#b7ce33" };
const WHITE: Tones = { top: "#ffffff", left: "#f4efe6", right: "#d8d0c2" };
const PAPER: Readonly<Record<Look, Tones>> = {
  plain: { top: "#ffffff", left: "#ebe6dc", right: "#c9c2b5" },
  mended: { top: "#ffffff", left: "#ebe6dc", right: "#c9c2b5" },
  found: { top: "#ffffff", left: "#ebe6dc", right: "#c9c2b5" },
  wrong: { top: "#d2491f", left: "#b73a15", right: "#8e2a0c" },
};
/** The writing on a sheet; a corrected one is written on in blue. */
const LINES: Readonly<Record<Look, string>> = { plain: "#bdb6aa", found: "#bdb6aa", mended: "#2747b5", wrong: "#f0a48c" };
const MENNIGE = "#b73a15";
const TURNS = 9;
const MAX_TURN = 0.12;

export class LanePainter {
  private readonly sprites = new Map<string, { image: HTMLCanvasElement; x: number; y: number }>();
  private readonly k: number;
  private readonly line: number;

  constructor(
    private readonly c: CanvasRenderingContext2D,
    private readonly layout: StageLayout,
    private readonly workflow: Workflow,
    private readonly colours: LaneColours,
    private readonly ratio: number,
    /** What stands on the machine: "KI" or "AI". */
    private readonly sign: string,
    private readonly headline: string,
  ) {
    this.k = layout.k;
    this.line = Math.max(1, 0.03 * layout.k);
  }

  paint(scene: Scene) {
    const { c, layout, workflow, k } = this;
    c.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
    c.clearRect(0, 0, layout.width, layout.height);
    c.lineJoin = "round";
    c.lineCap = "round";

    this.floor();
    const parts = workflow.steps.map((step, i) => {
      const station = layout.stations[i + 1];
      return station ? furniture(station, step, k) : { desk: null, machine: null, gate: null };
    });
    parts.forEach(({ desk, machine, gate }) => {
      if (desk) this.shadow(desk, 0, 0, DESK.length, DESK.depth, 0.3);
      if (machine) this.shadow(machine, 0, 0, MACHINE.x, MACHINE.y, 0.45);
      if (gate) this.shadow(gate, -0.08, -0.75, 0.08, 0.75, 0.3);
    });
    for (const sheet of scene.flying) {
      const [w, h] = [(SHEET.x / 2) * sheet.scale, (SHEET.y / 2) * sheet.scale];
      c.fillStyle = this.colours.shade;
      this.path(this.rect({ x: sheet.x, y: sheet.ground }, -w, -h, w, h, 0));
      c.fill();
    }
    this.door();
    this.mat(scene);

    for (const figure of scene.people) {
      c.fillStyle = this.colours.shade;
      c.beginPath();
      c.ellipse(figure.x + 0.2 * k, figure.y, 0.6 * k * figure.present, 0.2 * k * figure.present, 0, 0, Math.PI * 2);
      c.fill();
    }
    for (const figure of scene.people) drawBody(c, figure, k, scene.seconds);

    workflow.steps.forEach((_, i) => {
      const { desk, machine, gate } = parts[i] ?? {};
      if (gate) this.gate(gate, scene, i);
      if (machine) this.machine(machine, scene, i);
      if (desk) this.desk(desk, scene, i);
    });
    for (const sheet of scene.spots) this.worked(sheet);
    for (const figure of scene.people) drawArms(c, figure, k, scene.seconds);
    for (const sheet of scene.flying) {
      if (sheet.throughGate < 0) this.flying(sheet);
    }
    for (const pile of scene.piles) this.number(pile, parts[pile.step]?.desk ?? null);
  }

  private path(points: readonly Point[]) {
    const { c } = this;
    c.beginPath();
    points.forEach((p, i) => (i === 0 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y)));
    c.closePath();
  }

  /** Corners of a level rectangle, given in units from `at`. */
  private rect(at: Point, x0: number, y0: number, x1: number, y1: number, z: number): Point[] {
    return (
      [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ] as const
    ).map(([x, y]) => this.at(at, x, y, z));
  }

  private at(origin: Point, x: number, y: number, z: number): Point {
    const p = iso(this.k, x, y, z);
    return { x: origin.x + p.x, y: origin.y + p.y };
  }

  private box(at: Point, x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, tones: Tones) {
    const { c } = this;
    const face = (points: Point[], colour: string) => {
      this.path(points);
      c.fillStyle = colour;
      c.fill();
      c.stroke();
    };
    c.strokeStyle = INK;
    c.lineWidth = this.line;
    face([this.at(at, x0, y1, z0), this.at(at, x1, y1, z0), this.at(at, x1, y1, z1), this.at(at, x0, y1, z1)], tones.left);
    face([this.at(at, x1, y0, z0), this.at(at, x1, y1, z0), this.at(at, x1, y1, z1), this.at(at, x1, y0, z1)], tones.right);
    face(this.rect(at, x0, y0, x1, y1, z1), tones.top);
  }

  private floor() {
    const { c, layout, k } = this;
    for (const row of layout.rows) {
      c.fillStyle = this.colours.floor;
      const left = layout.beside ? row.left : 0;
      c.fillRect(left, row.y - FLOOR.back * k, layout.width - left, (FLOOR.back + FLOOR.front) * k);
      c.fillStyle = this.colours.edge;
      c.fillRect(left, row.y + FLOOR.front * k, layout.width - left, FLOOR.thickness * k);
    }
  }

  /** The light comes from the left, so a shadow falls to the right. */
  private shadow(at: Point, x0: number, y0: number, x1: number, y1: number, length: number) {
    const { c } = this;
    c.fillStyle = this.colours.shade;
    this.path([
      this.at(at, x0, y0, 0),
      this.at(at, x0 + length, y0 - length, 0),
      this.at(at, x1 + length, y0 - length, 0),
      this.at(at, x1 + length, y1 - length, 0),
      this.at(at, x1, y1, 0),
      this.at(at, x0, y1, 0),
    ]);
    c.fill();
  }

  private door() {
    const door = this.layout.stations[0];
    if (!door) return;
    const { c } = this;
    const at = { x: door.x, y: door.y };
    this.shadow(at, -0.2, -0.3, 0, 1.05, 0.5);
    this.box(at, -0.2, -0.3, 0, 1.05, 0, 2.7, WHITE);
    const panel = (y0: number, y1: number, z0: number, z1: number) => {
      this.path([this.at(at, 0, y0, z0), this.at(at, 0, y1, z0), this.at(at, 0, y1, z1), this.at(at, 0, y0, z1)]);
    };
    c.strokeStyle = INK;
    c.lineWidth = this.line * 0.8;
    panel(-0.16, 0.91, 0, 2.52);
    c.fillStyle = WHITE.top;
    c.fill();
    c.stroke();
    for (const [z0, z1] of [[1.36, 2.32], [0.18, 0.84]] as const) {
      panel(0.0, 0.75, z0, z1);
      c.fillStyle = WHITE.left;
      c.fill();
      c.stroke();
    }
    // The letter slot.
    panel(0.1, 0.65, 1.02, 1.17);
    c.fillStyle = INK;
    c.fill();
  }

  private mat(scene: Scene) {
    const { c, workflow, layout } = this;
    const at = matCorner(layout);
    const cases = workflow.casesPerWeek;
    const { columns, rows } = matGrid(cases);
    this.box(at, 0, 0, MAT, MAT, 0, 0.08, { top: this.colours.shade, left: this.colours.edge, right: this.colours.edge });
    const gap = Math.min(0.035, 0.16 / columns);
    const w = MAT / rows / 2 - gap;
    const h = MAT / columns / 2 - gap;
    // The empty tiles of the week stay visible.
    c.beginPath();
    for (let i = 1; i < columns; i += 1) {
      const [a, b] = [this.at(at, 0.03, (i / columns) * MAT, 0.08), this.at(at, MAT - 0.05, (i / columns) * MAT, 0.08)];
      c.moveTo(a.x, a.y);
      c.lineTo(b.x, b.y);
    }
    for (let i = 1; i < rows; i += 1) {
      const [a, b] = [this.at(at, (i / rows) * MAT, 0.03, 0.08), this.at(at, (i / rows) * MAT, MAT - 0.05, 0.08)];
      c.moveTo(a.x, a.y);
      c.lineTo(b.x, b.y);
    }
    c.strokeStyle = this.colours.edge;
    c.lineWidth = 1;
    c.stroke();
    c.strokeStyle = INK;
    c.lineWidth = Math.min(0.8, 0.16 * w * this.k);
    for (const wrong of [false, true]) {
      c.beginPath();
      for (const sheet of scene.done) {
        if ((sheet.look === "wrong") !== wrong) continue;
        const tile = matTile(cases, sheet.slot);
        this.rect(at, tile.x - w, tile.y - h, tile.x + w, tile.y + h, 0.08).forEach((p, i) =>
          i === 0 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y),
        );
        c.closePath();
      }
      c.fillStyle = wrong ? MENNIGE : "#ffffff";
      c.fill();
      c.stroke();
    }
  }

  private gate(at: Point, scene: Scene, step: number) {
    const { c } = this;
    this.box(at, -0.08, -0.72, 0.08, -0.56, 0, 1.3, WHITE);
    for (const sheet of scene.flying) {
      if (sheet.throughGate === step) this.flying(sheet);
    }
    this.box(at, -0.08, 0.56, 0.08, 0.72, 0, 1.3, WHITE);
    this.box(at, -0.1, -0.86, 0.1, 0.86, 1.2, 1.62, WHITE);
    // The beam is a ruler.
    c.beginPath();
    for (let i = 1; i < 12; i += 1) {
      const y = 0.86 - (i * 1.72) / 12;
      const a = this.at(at, 0.1, y, 1.62);
      const b = this.at(at, 0.1, y, i % 3 === 0 ? 1.4 : 1.5);
      c.moveTo(a.x, a.y);
      c.lineTo(b.x, b.y);
    }
    c.strokeStyle = INK;
    c.lineWidth = this.line * 0.8;
    c.stroke();
  }

  private machine(at: Point, scene: Scene, step: number) {
    const { c, k } = this;
    const { x: mx, y: my, height, slot, tray } = MACHINE;
    const inside = scene.machines
      .filter((sheet) => sheet.step === step)
      .map((sheet) => ({ ...sheet, x: -0.42 + sheet.way * (mx + 0.72) }));
    const strip = (x0: number, x1: number, look: Look) => {
      this.path(this.rect(at, x0, my / 2 - SHEET.y / 2, x1, my / 2 + SHEET.y / 2, slot));
      c.fillStyle = PAPER[look].top;
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = this.line;
      c.stroke();
    };
    for (const { x, look } of inside) if (x - SHEET.x / 2 < 0) strip(x - SHEET.x / 2, Math.min(0.1, x + SHEET.x / 2), look);

    this.box(at, 0, 0, mx, my, 0, height, MACHINE_TONES);
    this.box(at, mx, 0.1, mx + tray, my - 0.1, slot - 0.1, slot - 0.03, MACHINE_TONES);

    // A long window on the left, where the sheets are seen passing.
    const pane = (x0: number, x1: number, z0: number, z1: number) =>
      this.path([this.at(at, x0, my, z0), this.at(at, x1, my, z0), this.at(at, x1, my, z1), this.at(at, x0, my, z1)]);
    pane(0.12, mx - 0.12, slot + 0.12, slot + 0.42);
    c.fillStyle = "#66751a";
    c.fill();
    for (const { x, look } of inside) {
      const x0 = Math.max(0.12, x - 0.2);
      const x1 = Math.min(mx - 0.12, x + 0.2);
      if (x1 <= x0) continue;
      pane(x0, x1, slot + 0.16, slot + 0.38);
      c.fillStyle = PAPER[look].top;
      c.fill();
    }
    pane(0.12, mx - 0.12, slot + 0.12, slot + 0.42);
    c.strokeStyle = INK;
    c.lineWidth = this.line;
    c.stroke();
    // The slot the finished sheets come out of.
    this.path([this.at(at, mx, 0.12, slot), this.at(at, mx, my - 0.12, slot), this.at(at, mx, my - 0.12, slot + 0.1), this.at(at, mx, 0.12, slot + 0.1)]);
    c.fillStyle = INK;
    c.fill();
    for (const { x, look } of inside) {
      if (x + SHEET.x / 2 > mx) strip(Math.max(mx, x - SHEET.x / 2), x + SHEET.x / 2, look);
    }

    const base = this.at(at, 0.14, my, 0.14);
    c.save();
    c.transform(1, 0.5, 0, 1, base.x, base.y);
    c.font = `600 ${0.48 * k}px ${this.headline}`;
    c.fillStyle = INK;
    c.fillText(this.sign, 0, 0);
    c.restore();
  }

  private desk(at: Point, scene: Scene, step: number) {
    const { workflow } = this;
    const own = workflow.steps[step];
    if (!own) return;
    const index = personIndex(workflow, own.mode === "person" ? own.who : own.checker);
    const tones = tonesOf(index);
    const top = DESK.height;
    this.box(at, 0.08, 0.08, DESK.length - 0.08, DESK.depth - 0.08, 0, top - 0.1, tones);
    this.box(at, 0, 0, DESK.length, DESK.depth, top - 0.1, top, tones);

    const pile = scene.piles[step];
    if (pile) this.pile(at, pile);
  }

  /** The sheet in front of the person: written on, held up to read, or corrected. */
  private worked(sheet: SpotSheet) {
    const { c, k, layout } = this;
    const thick = Math.min(layout.sheet, 0.15 * k);
    if (sheet.scale <= 0.05) return;
    if (sheet.raised < 0.02) {
      this.sheet(sheet.x, sheet.y, sheet.turn, sheet.look, thick, c, sheet.scale);
      if (sheet.look === "found") {
        const left = 1 - sheet.progress;
        this.path(this.rect({ x: sheet.x, y: sheet.y - thick }, -0.28, -0.4, -0.28 + 0.56 * left, 0.4, 0));
        c.fillStyle = MENNIGE;
        c.fill();
      }
      return;
    }
    const r = sheet.raised;
    // Lifted by its far edge until it stands in front of the reader's face.
    const w = SHEET.x / 2;
    const near = { y: -SHEET.y / 2 + 0.2 * r, z: 0.14 * r };
    const far = { y: near.y + SHEET.y * (1 - r) + 0.12 * r, z: 1.04 * r };
    this.path([
      this.at(sheet, -w, near.y, near.z),
      this.at(sheet, w, near.y, near.z),
      this.at(sheet, w, far.y, far.z),
      this.at(sheet, -w, far.y, far.z),
    ]);
    c.fillStyle = PAPER[sheet.look].top;
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = this.line;
    c.stroke();
    // Held up, the sheet shows its blank back.
    const visible = 1 - 1.8 * r;
    if (visible <= 0 || k < 20) return;
    c.beginPath();
    for (let i = 0; i < 5; i += 1) {
      const q = 0.15 + i * 0.14;
      const [y, z] = [near.y + (far.y - near.y) * q, near.z + (far.z - near.z) * q];
      const [a, b] = [this.at(sheet, -w * 0.72, y, z), this.at(sheet, i === 4 ? 0 : w * 0.72, y, z)];
      c.moveTo(a.x, a.y);
      c.lineTo(b.x, b.y);
    }
    c.save();
    c.globalAlpha = visible;
    c.strokeStyle = LINES[sheet.look];
    c.lineWidth = Math.max(0.8, 0.03 * k);
    c.stroke();
    c.restore();
  }

  private pile(at: Point, pile: Pile) {
    const { layout, k } = this;
    if (pile.sheets.length === 0) return;
    const base = this.at(at, PILE.x, PILE.y, DESK.height);
    let drawn = -Infinity;
    pile.sheets.forEach((sheet, i) => {
      const y = pilePixels(layout, sheet.below);
      const last = i === pile.sheets.length - 1;
      // In a very high pile the sheets lie closer than two pixels; most are skipped,
      // whatever they look like, so the share of red stays true.
      if (!last && y - drawn < 1.9) return;
      drawn = y;
      const dx = (sheet.dx - sheet.dy) * k + this.swing(pile, y);
      const dy = ((sheet.dx + sheet.dy) / 2) * k;
      this.sprite(base.x + dx, base.y + dy - y, sheet.turn, sheet.look, layout.sheet);
    });
  }

  /** How far a pile leans at a height of `y` pixels: little at the bottom, most at the top. */
  private swing(pile: Pile, y: number): number {
    const share = y / this.layout.pileRoom;
    return pile.sway * share * share * 0.4 * this.k;
  }

  private flying({ x, ground, z, turn, look, scale }: FlyingSheet) {
    this.sheet(x, ground - z, turn, look, Math.min(this.layout.sheet, 0.15 * this.k) * scale, this.c, scale);
  }

  private number(pile: Pile, desk: Point | null) {
    const count = Math.round(pile.height);
    if (!desk || count < 3) return;
    const { c, layout, k } = this;
    const at = this.at(desk, PILE.x, PILE.y, DESK.height);
    const top = pilePixels(layout, pile.height);
    const size = Math.min(42, 0.72 * k + 4 + 1.6 * Math.min(count, 8));
    c.font = `600 ${size}px ${this.headline}`;
    c.textAlign = "center";
    c.fillStyle = INK;
    c.fillText(String(count), at.x + this.swing(pile, top), at.y - top - 0.46 * k - 6);
    c.textAlign = "start";
  }

  /** One sheet: a flat block of paper, `x` and `y` the middle of its underside. */
  private sheet(x: number, y: number, turn: number, look: Look, thick: number, c = this.c, scale = 1) {
    const { k } = this;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    const corner = (sx: number, sy: number, z: number): Point => {
      const p = iso(k, sx * cos - sy * sin, sx * sin + sy * cos);
      return { x: x + p.x, y: y + p.y - z };
    };
    const w = (SHEET.x / 2) * scale;
    const h = (SHEET.y / 2) * scale;
    const tones = PAPER[look];
    const polygon = (points: readonly Point[]) => {
      c.beginPath();
      points.forEach((p, i) => (i === 0 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y)));
      c.closePath();
    };
    polygon([corner(-w, h, 0), corner(w, h, 0), corner(w, h, thick), corner(-w, h, thick)]);
    c.fillStyle = tones.left;
    c.fill();
    polygon([corner(w, h, 0), corner(w, -h, 0), corner(w, -h, thick), corner(w, h, thick)]);
    c.fillStyle = tones.right;
    c.fill();
    const top = [corner(-w, -h, thick), corner(w, -h, thick), corner(w, h, thick), corner(-w, h, thick)];
    polygon(top);
    c.fillStyle = tones.top;
    c.fill();

    if (k * scale >= 20) {
      c.beginPath();
      for (let i = 0; i < 5; i += 1) {
        const ly = -h + (0.14 + i * 0.13) * scale;
        const a = corner(-w * 0.72, ly, thick);
        const b = corner(i === 4 ? 0 : w * 0.72, ly, thick);
        c.moveTo(a.x, a.y);
        c.lineTo(b.x, b.y);
      }
      c.strokeStyle = LINES[look];
      c.lineWidth = Math.max(0.8, 0.03 * k);
      c.stroke();
    }

    // A thick case is a bundle of pages.
    if (thick >= 7) {
      c.beginPath();
      for (const z of [thick * 0.36, thick * 0.68]) {
        for (const [i, p] of [corner(-w, h, z), corner(w, h, z), corner(w, -h, z)].entries()) {
          if (i === 0) c.moveTo(p.x, p.y);
          else c.lineTo(p.x, p.y);
        }
      }
      c.strokeStyle = tones.right;
      c.lineWidth = 1;
      c.stroke();
    }

    polygon([corner(-w, -h, thick), corner(w, -h, thick), corner(w, -h, 0), corner(w, h, 0), corner(-w, h, 0), corner(-w, h, thick)]);
    c.strokeStyle = INK;
    c.lineWidth = Math.min(this.line, 0.3 * thick + 0.2);
    c.stroke();
  }

  /** The same sheet from a small stock of ready pictures: piles hold hundreds. */
  private sprite(x: number, y: number, turn: number, look: Look, thick: number) {
    const step = Math.max(0, Math.min(TURNS - 1, Math.round(((turn / MAX_TURN + 1) / 2) * (TURNS - 1))));
    const key = `${look}${step}`;
    let sprite = this.sprites.get(key);
    if (!sprite) {
      const image = document.createElement("canvas");
      const half = 0.95 * this.k + 2;
      const up = 0.5 * this.k + thick + 2;
      image.width = Math.ceil(2 * half * this.ratio);
      image.height = Math.ceil((up + 0.5 * this.k + 2) * this.ratio);
      const c = image.getContext("2d");
      if (!c) return;
      c.scale(this.ratio, this.ratio);
      c.lineJoin = "round";
      c.lineCap = "round";
      this.sheet(half, up, ((step / (TURNS - 1)) * 2 - 1) * MAX_TURN, look, thick, c);
      sprite = { image, x: half, y: up };
      this.sprites.set(key, sprite);
    }
    this.c.drawImage(
      sprite.image,
      x - sprite.x,
      // On whole pixels the edges of the sheets stay sharp while the pile sways.
      Math.round((y - sprite.y) * this.ratio) / this.ratio,
      sprite.image.width / this.ratio,
      sprite.image.height / this.ratio,
    );
  }
}
