import type { Locale } from "@/lib/i18n/locale";

/** A point on the board: x and y on the ground, z upwards. */
export type Vec3 = readonly [number, number, number];

/**
 * The view on the board. `span` is the number of board units that fit into
 * the width of the picture. A pitch of 90 degrees looks straight down, so the
 * same slips can lie as a flat chart.
 */
export interface Camera {
  readonly x: number;
  readonly y: number;
  readonly span: number;
  readonly yaw: number;
  readonly pitch: number;
}

/** What has happened to an order. Each tone has its own mark, not only a colour. */
export type Tone = "paper" | "draft" | "right" | "open" | "wrong";

export interface SlipPose {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Turn on the ground, in degrees. */
  readonly turn?: number;
  /** Lift of the far edge while the slip flies or stands, in degrees. */
  readonly tilt?: number;
  readonly scale?: number;
  readonly tone?: Tone;
  /** 0 hides the slip. */
  readonly show?: number;
  /** Moves the slip up in the drawing order, for slips on or in a piece. */
  readonly lift?: number;
}

/** A wide picture reads from left to right, a tall one from top to bottom. */
export type Shape = "wide" | "tall";
export type ByShape<T> = { readonly wide: T; readonly tall: T };

export type Params = Readonly<Record<string, number>>;

export interface StageContext {
  readonly shape: Shape;
  readonly params: Params;
}

export interface StageLabel {
  readonly id: string;
  readonly at: Vec3;
  readonly text: Readonly<Record<Locale, string>>;
  /** A number in front of the text, in bold. */
  readonly count?: number;
  /** Which part of the text sits on the point. */
  readonly align?: "center" | "left" | "right";
  readonly size?: "note" | "name" | "big";
}

/** A line of a chart: an axis, a bracket or a threshold. */
export interface StageLine {
  readonly from: Vec3;
  readonly to: Vec3;
  readonly weight?: number;
  readonly dashed?: boolean;
}

/** Movement of single pieces, for example the barrier going up. */
export interface PieceState {
  /** 0 is closed, 1 is open. */
  readonly barrier?: number;
  /** Heights of the bars of the report, 0 to 1. */
  readonly bars?: readonly number[];
  /** How many cards stand in the shelf of written knowledge, 0 to 1. */
  readonly notes?: number;
  /** How many customers have a card in the CRM, 0 to 1. */
  readonly cards?: number;
}

export type PieceId =
  | "shops"
  | "mail"
  | "desk"
  | "claude"
  | "slack"
  | "erp"
  | "notion"
  | "bigquery"
  | "crm"
  | "ads"
  | "auswertung";

export type RoadId =
  | "shops-mail"
  | "mail-claude"
  | "claude-slack"
  | "slack-erp"
  | "notion-claude"
  | "bigquery-claude"
  | "erp-bigquery"
  | "bigquery-auswertung"
  | "bigquery-crm"
  | "ads-shops"
  | "ads-bigquery";

export type PersonId = "jana" | "mehmet" | "petra" | "ines" | "tom" | "kofi";

export interface StageFrame {
  readonly id: string;
  readonly camera: ByShape<Camera>;
  readonly pieces?: readonly PieceId[];
  readonly roads?: readonly RoadId[];
  readonly people?: Readonly<Partial<Record<PersonId, readonly [number, number]>>>;
  /** Seconds until everything has come to rest. */
  readonly settle: number;
  readonly pose: (index: number, seconds: number, context: StageContext) => SlipPose;
  readonly labels?: (context: StageContext) => readonly StageLabel[];
  readonly lines?: (context: StageContext) => readonly StageLine[];
  readonly state?: (seconds: number, context: StageContext) => PieceState;
}

export interface StageScene {
  readonly id: string;
  readonly frames: readonly StageFrame[];
  /** Height divided by width. */
  readonly ratio: ByShape<number>;
}
