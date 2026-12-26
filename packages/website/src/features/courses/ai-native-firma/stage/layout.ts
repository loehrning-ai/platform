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
  crm: [3.6, 7],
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
  "bigquery-crm": [[8.3, -6.6], [8.3, 7], [6.4, 7]],
  "ads-shops": [[-9, 9.2], [-13.4, 9.2], [-13.4, 7.5]],
  "ads-bigquery": [[-1, 9.6], [0, 9.6], [0, 11.6], [9.5, 11.6], [9.5, -6]],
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
