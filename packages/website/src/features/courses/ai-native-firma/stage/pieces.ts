import type { Locale } from "@/lib/i18n/locale";

import { PLACE } from "./layout";
import { PAINT, type Painter } from "./solids";
import type { PieceId, PieceState } from "./types";

/** What is written next to a piece, in the words of the firm. */
export const PIECE_NAMES: Record<PieceId, Readonly<Record<Locale, string>>> = {
  shops: { de: "40 Radläden", en: "40 bike shops" },
  mail: { de: "Postfach", en: "Inbox" },
  desk: { de: "Schreibtisch", en: "Desk" },
  claude: { de: "Claude", en: "Claude" },
  slack: { de: "Slack", en: "Slack" },
  erp: { de: "Warenwirtschaft", en: "Stock system" },
  notion: { de: "Notion", en: "Notion" },
  bigquery: { de: "BigQuery", en: "BigQuery" },
  crm: { de: "Eigenes CRM", en: "Own CRM" },
  ads: { de: "Google Ads und Meta", en: "Google Ads and Meta" },
  auswertung: { de: "Eigene Auswertung", en: "Own report" },
};

export interface PieceInput {
  /** 0 is not there, 1 stands. */
  readonly grow: number;
  readonly ink: string;
  readonly locale: Locale;
  readonly state: PieceState;
}

type Draw = (painter: Painter, input: PieceInput) => void;

const fade = (grow: number) => Math.min(1, Math.max(0, grow * 1.6 - 0.6));

interface NamePlace {
  /** Where the name lies on the wide board. */
  readonly wide: readonly [number, number];
  /** Where it ends on the board turned for a phone. */
  readonly tall: readonly [number, number];
  readonly size?: number;
  readonly align?: "left" | "center" | "right";
  readonly tallAlign?: "left" | "right";
}

function name(painter: Painter, id: PieceId, input: PieceInput, place: NamePlace) {
  const [x, y] = painter.turned ? place.tall : place.wide;
  painter.groundText(PIECE_NAMES[id][input.locale], x, y, place.size ?? 1.05, input.ink, {
    align: painter.turned ? (place.tallAlign ?? "right") : (place.align ?? "center"),
    alpha: fade(input.grow),
  });
}

const SHOP_COLOURS = [PAINT.paper, PAINT.orange, PAINT.sand, PAINT.sky, PAINT.paper, PAINT.pink, PAINT.acid, PAINT.paper, PAINT.amber];

const shops: Draw = (painter, input) => {
  const [cx, cy] = PLACE.shops;
  for (let i = 0; i < 40; i++) {
    const column = i % 5;
    const row = Math.floor(i / 5);
    const grow = Math.min(1, Math.max(0, input.grow * 2.2 - i * 0.03));
    if (grow <= 0) continue;
    const x = cx + (column - 2) * 1.32;
    const y = cy + (row - 3.5) * 1.24;
    const height = (0.55 + ((i * 7) % 5) * 0.09) * grow;
    painter.box(x, y, 0, 0.84, 0.74, height, SHOP_COLOURS[(i * 5) % SHOP_COLOURS.length]!);
    painter.roof(x, y, height, 0.92, 0.82, 0.42 * grow, (i * 3) % 4 === 0 ? PAINT.petrol : PAINT.mennige, { lift: 0.3 });
  }
  name(painter, "shops", input, { wide: [cx, cy + 6.3], tall: [cx + 4.2, cy + 5], size: 1.15 });
};

const mail: Draw = (painter, input) => {
  const [x, y] = PLACE.mail;
  const g = input.grow;
  const wall = 0.62 * g;
  painter.box(x, y, 0, 3.1, 2.7, 0.14 * g, PAINT.petrol, { lift: -2 });
  painter.box(x, y - 1.3, 0, 3.1, 0.14, wall, PAINT.petrol, { lift: -1.2, shadow: false });
  painter.box(x - 1.48, y, 0, 0.14, 2.7, wall, PAINT.petrol, { lift: -1.1, shadow: false });
  painter.box(x + 1.48, y, 0, 0.14, 2.7, wall, PAINT.petrol, { lift: 0.9 });
  painter.box(x, y + 1.3, 0, 3.1, 0.14, wall * 0.62, PAINT.petrol, { lift: 1 });
  name(painter, "mail", input, { wide: [x, y + 2.75], tall: [x + 0.4, y + 1.9] });
};

const desk: Draw = (painter, input) => {
  const [x, y] = PLACE.desk;
  const g = input.grow;
  const h = 0.9 * g;
  painter.box(x - 1.75, y, 0, 0.26, 1.7, h, PAINT.sand, { lift: -1 });
  painter.box(x + 1.45, y, 0, 0.9, 1.7, h, PAINT.sand, { lift: -0.8 });
  painter.box(x, y, h, 4.1, 2.1, 0.12 * g, PAINT.orange, { lift: -0.6 });
  // The screen with the stock system he types into.
  painter.box(x + 0.35, y - 0.62, h + 0.12 * g, 0.5, 0.2, 0.22 * g, PAINT.ink, { shadow: false, lift: -0.2 });
  painter.box(x + 0.35, y - 0.62, h + 0.34 * g, 1.35, 0.1, 0.84 * g, PAINT.ink, { shadow: false, lift: -0.1 });
};

const claude: Draw = (painter, input) => {
  const [x, y] = PLACE.claude;
  const g = input.grow;
  const height = 2.35 * g;
  painter.box(x, y, 0, 3, 3.5, 0.12 * g, PAINT.claude, { lift: -3 });
  painter.box(x, y - 1.45, 0.12 * g, 1.5, 0.6, height, PAINT.claude, { lift: -1.6 });
  painter.box(x, y + 1.45, 0.12 * g, 1.5, 0.6, height, PAINT.claude, { lift: 1.2 });
  painter.box(x, y, 0.12 * g + height, 1.5, 3.5, 0.72 * g, PAINT.claude, { lift: 1.6 });
  name(painter, "claude", input, { wide: [x, y + 3.1], tall: [x + 0.4, y + 2.4], size: 1.3 });
};

const slack: Draw = (painter, input) => {
  const [x, y] = PLACE.slack;
  const g = input.grow;
  const open = input.state.barrier ?? 0;
  painter.box(x, y, 0, 1.9, 3.9, 0.12 * g, PAINT.pink, { lift: -3 });
  painter.box(x, y - 1.45, 0.12 * g, 0.62, 0.62, 1.4 * g, PAINT.pink, { lift: -0.4 });
  painter.box(x, y + 1.45, 0.12 * g, 0.5, 0.5, 0.72 * g, PAINT.pink, { lift: 0.4 });
  // The bar turns around the back post; six pieces keep its stripes flat.
  const angle = open * 1.25;
  const parts = 6;
  const reach = 3.05;
  const { project, near } = painter.view;
  for (let i = 0; i < parts; i++) {
    const from = (i / parts) * reach;
    const to = ((i + 1) / parts) * reach;
    const at = (distance: number, side: number) =>
      project(
        x,
        y - 1.45 + Math.cos(angle) * distance - Math.sin(angle) * side,
        (0.92 + Math.sin(angle) * distance + Math.cos(angle) * side) * g,
      );
    const corners = [at(from, 0.15), at(to, 0.15), at(to, -0.15), at(from, -0.15)] as const;
    painter.add(near(x, y - 1.45 + Math.cos(angle) * from, 0.9 + Math.sin(angle) * from) + 1.4, (surface) =>
      surface.poly(corners, i % 2 === 0 ? PAINT.ink : PAINT.paper),
    );
  }
  painter.castShadow([
    [x, y - 1.45, 0.9 * g],
    [x, y - 1.45 + Math.cos(angle) * reach, (0.9 + Math.sin(angle) * reach) * g],
    [x, y - 1.45 + Math.cos(angle) * reach, (0.6 + Math.sin(angle) * reach) * g],
    [x, y - 1.45, 0.6 * g],
  ]);
  name(painter, "slack", input, { wide: [x - 0.7, y + 3.1], tall: [x + 0.1, y + 2.5], size: 1.3 });
};

const erp: Draw = (painter, input) => {
  const [x, y] = PLACE.erp;
  const g = input.grow;
  // Open racks towards the front, so arriving orders stay visible.
  painter.box(x, y, 0, 5, 4.6, 0.14 * g, PAINT.sand, { lift: -5 });
  painter.box(x, y - 2.2, 0.14 * g, 5, 0.2, 2.75 * g, PAINT.orange, { lift: -3 });
  painter.box(x + 2.4, y, 0.14 * g, 0.2, 4.6, 2.75 * g, PAINT.orange, { lift: -2.4 });
  const crates = [PAINT.paper, PAINT.sky, PAINT.amber, PAINT.pink, PAINT.petrol, PAINT.acid, PAINT.paper];
  for (let level = 0; level < 2; level++) {
    const floor = (0.14 + level * 1.28) * g;
    if (level > 0) painter.box(x + 0.1, y - 1.6, floor - 0.1 * g, 4.4, 1, 0.1 * g, PAINT.mennige, { lift: -2.2 + level * 0.2, shadow: false });
    for (let i = 0; i < 4; i++) {
      const size = 0.74 + ((i * 3 + level) % 3) * 0.09;
      painter.box(x - 1.65 + i * 1.12, y - 1.6, floor, size, 0.8, size * 0.92 * g, crates[(i + level * 3) % crates.length]!, { lift: -2 + level * 0.3 + i * 0.02, shadow: false });
    }
  }
  name(painter, "erp", input, { wide: [x, y + 3.55], tall: [x + 0.4, y + 2.8] });
};

const CARD_COLOURS = [PAINT.paper, PAINT.pink, PAINT.paper, PAINT.amber, PAINT.sky, PAINT.paper, PAINT.acid, PAINT.paper, PAINT.orange];

const notion: Draw = (painter, input) => {
  const [x, y] = PLACE.notion;
  const g = input.grow;
  const filled = input.state.notes ?? 1;
  painter.box(x, y, 0, 4.4, 1.8, 0.5 * g, PAINT.sky, { lift: -1 });
  for (let i = 0; i < 13; i++) {
    const up = Math.min(1, Math.max(0, filled * 13 - i)) * g;
    if (up <= 0) continue;
    const height = (1.05 + ((i * 5) % 4) * 0.17) * up;
    painter.box(x - 1.92 + i * 0.32, y, 0.5 * g, 0.12, 1.4, height, CARD_COLOURS[i % CARD_COLOURS.length]!, { lift: i * 0.01, shadow: i % 3 === 0 });
  }
  name(painter, "notion", input, { wide: [x - 2.6, y + 0.4], tall: [x + 0.4, y - 1.4], size: 1.3, align: "right", tallAlign: "left" });
};

const bigquery: Draw = (painter, input) => {
  const [x, y] = PLACE.bigquery;
  const g = input.grow;
  const layers = [PAINT.blue, PAINT.blue, PAINT.blue];
  layers.forEach((colour, i) => {
    painter.drum(x, y, i * 0.74 * g, 2.1, 0.6 * g, colour, { lift: i * 0.4 - 1 });
    if (i < 2) painter.drum(x, y, (i * 0.74 + 0.6) * g, 2.1, 0.14 * g, PAINT.paper, { lift: i * 0.4 - 0.9, shadow: false });
  });
  name(painter, "bigquery", input, { wide: [x, y + 3.05], tall: [x + 0.4, y - 2.6], size: 1.2, tallAlign: "left" });
};

const crm: Draw = (painter, input) => {
  const [x, y] = PLACE.crm;
  const g = input.grow;
  const filled = input.state.cards ?? 1;
  painter.box(x, y, 0, 5.2, 3.6, 0.5 * g, PAINT.acid, { lift: -2 });
  for (let i = 0; i < 40; i++) {
    const up = Math.min(1, Math.max(0, filled * 44 - i)) * g;
    if (up <= 0) continue;
    const column = i % 8;
    const row = Math.floor(i / 8);
    const colour = [PAINT.paper, PAINT.paper, PAINT.sky, PAINT.paper, PAINT.pink, PAINT.paper, PAINT.paper, PAINT.amber][(i * 3 + row) % 8]!;
    painter.box(x - 2.17 + column * 0.62, y - 1.36 + row * 0.68, 0.5 * g, 0.48, 0.52, 0.12 * up, colour, { shadow: false, lift: 0.5 });
  }
  name(painter, "crm", input, { wide: [x, y + 3.05], tall: [x + 0.4, y + 2.3] });
};

const ads: Draw = (painter, input) => {
  const [cx, cy] = PLACE.ads;
  const g = input.grow;
  (["Google Ads", "Meta"] as const).forEach((label, i) => {
    const x = cx - 1.9 + i * 3.9;
    const y = cy + i * 0.5;
    painter.box(x - 1, y, 0, 0.16, 0.16, 1 * g, PAINT.ink, { lift: -0.4 });
    painter.box(x + 1, y, 0, 0.16, 0.16, 1 * g, PAINT.ink, { lift: -0.4 });
        painter.box(x, y, 1 * g, 3.3, 0.22, 1.5 * g, PAINT.apricot);
    painter.frontText(label, x, y + 0.11, 1 * g + 0.52 * g, 0.62, PAINT.ink, painter.view.near(x, y, 1.75) + 1, "center", fade(g));
  });
};

export const REPORT_BARS = [0.32, 0.46, 0.4, 0.62, 0.78, 1] as const;

const auswertung: Draw = (painter, input) => {
  const [x, y] = PLACE.auswertung;
  const g = input.grow;
  painter.box(x, y, 0, 4.8, 1.9, 0.3 * g, PAINT.paper, { lift: -1.4 });
  const bars = input.state.bars ?? REPORT_BARS;
  bars.forEach((value, i) => {
    painter.box(x - 1.9 + i * 0.76, y, 0.3 * g, 0.52, 1.2, Math.max(0.05, value * 2.8) * g, PAINT.blue, { lift: i * 0.01 });
  });
  name(painter, "auswertung", input, { wide: [x, y + 2.1], tall: [x + 2.4, y + 1.4], size: 0.95 });
};

export const PIECES: Record<PieceId, Draw> = { shops, mail, desk, claude, slack, erp, notion, bigquery, crm, ads, auswertung };
