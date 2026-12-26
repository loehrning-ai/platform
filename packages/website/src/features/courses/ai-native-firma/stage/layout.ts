import type { PersonId, PieceId, RoadId, Vec3 } from "./types";

/**
 * Where everything stands. Orders run along x, from the shops to the
 * warehouse. What Claude needs to know lies behind that line, what grows out
 * of the data in front of it and at its end.
 */
export const PLACE = {
  shops: [-13.4, 0.4],
  mail: [-6.4, 0],
  desk: [0, 0],
  claude: [0, 0],
  slack: [5.6, 0],
  erp: [12.4, 0],
  notion: [-1.6, -7.4],
  bigquery: [6.4, -8],
  crm: [3.6, 7.6],
  ads: [-5, 9],
  auswertung: [14, -8.8],
} as const satisfies Record<PieceId, readonly [number, number]>;

export const ROADS: Record<RoadId, readonly (readonly [number, number])[]> = {
  "shops-mail": [[-9.9, 0], [-8.1, 0]],
  "mail-claude": [[-4.7, 0], [-1.6, 0]],
  "claude-slack": [[1.6, 0], [4.3, 0]],
  "slack-erp": [[6.9, 0], [9.8, 0]],
  "notion-claude": [[-0.6, -6.3], [-0.6, -1.9]],
  "bigquery-claude": [[4.1, -8], [2.6, -8], [2.6, -3.4], [0.6, -3.4], [0.6, -1.9]],
  "erp-bigquery": [[11, -2.5], [11, -3.8], [6.4, -3.8], [6.4, -5.7]],
  "bigquery-auswertung": [[8.7, -8.4], [11.4, -8.4]],
  "bigquery-crm": [[8.6, -6.6], [8.6, 7.6], [6.4, 7.6]],
  "ads-shops": [[-9, 9.2], [-13.4, 9.2], [-13.4, 7.5]],
  "ads-bigquery": [[-1, 9.6], [0, 9.6], [0, 12], [9.8, 12], [9.8, -6.6], [8.4, -6.6]],
};

export const PEOPLE_COLOURS: Record<PersonId, string> = {
  jana: "#b73a15",
  mehmet: "#2747b5",
  petra: "#15323b",
  ines: "#ffb81f",
  tom: "#e0602f",
  kofi: "#121212",
};

/** Heights on which slips can lie. */
export const TRAY_FLOOR = 0.16;
export const DESK_TOP = 1.02;

export const vec = (place: readonly [number, number], z = 0): Vec3 => [place[0], place[1], z];

export interface NamePlace {
  /** Where the name lies, counted from the middle of the piece. */
  readonly wide: readonly [number, number];
  /** Where it ends on the board turned for a phone. */
  readonly tall: readonly [number, number];
  readonly size: number;
  readonly align: "left" | "center" | "right";
  readonly tallAlign: "left" | "right";
}

/** How much room a piece takes: half its width and depth, and its height. */
export const PIECE_SIZE: Record<PieceId, Vec3> = {
  shops: [3.1, 4.8, 1.7],
  mail: [1.6, 1.4, 1.6],
  desk: [2.1, 1.1, 2.1],
  claude: [1.5, 1.75, 3.3],
  slack: [1, 2, 1.6],
  erp: [2.5, 2.3, 2.9],
  notion: [2.2, 0.9, 2.2],
  bigquery: [2.1, 2.1, 2.2],
  crm: [2.6, 1.8, 0.6],
  ads: [3.6, 0.7, 2.5],
  auswertung: [2.4, 1, 3.1],
};

/** The desk has no name of its own, the two boards for ads carry theirs. */
export const NAME_PLACE: Partial<Record<PieceId, NamePlace>> = {
  shops: { wide: [0, 6.3], tall: [4.2, 5], size: 1.15, align: "center", tallAlign: "right" },
  mail: { wide: [0, 2.75], tall: [2.5, 1.4], size: 1.05, align: "center", tallAlign: "right" },
  claude: { wide: [0, 3.1], tall: [2.9, 1.75], size: 1.3, align: "center", tallAlign: "right" },
  slack: { wide: [-0.7, 3.1], tall: [1.9, 2.9], size: 1.3, align: "center", tallAlign: "right" },
  erp: { wide: [0, 3.55], tall: [3.5, 2.3], size: 1.05, align: "center", tallAlign: "right" },
  notion: { wide: [-2.6, 0.4], tall: [3.2, 0.9], size: 1.3, align: "right", tallAlign: "left" },
  bigquery: { wide: [-1, 3.05], tall: [3.1, -0.9], size: 1.2, align: "center", tallAlign: "left" },
  crm: { wide: [0, 3.05], tall: [3.5, 1.8], size: 1.05, align: "center", tallAlign: "right" },
  auswertung: { wide: [0, 2.1], tall: [3.2, 0.2], size: 0.95, align: "center", tallAlign: "right" },
};
