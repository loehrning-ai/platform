import type { Locale } from "@/lib/i18n/locale";

import { BANDS, type Band } from "./bands";
import { advance, paintStage } from "./render";
import { SCENES, type SceneId } from "./scenes";
import { SLIP_COUNT } from "./scenes/poses";
import { svgSurface } from "./surface";
import type { Params, StageScene } from "./types";

export interface StillOptions {
  readonly scene: SceneId;
  readonly frame: number;
  readonly band: Band;
  readonly locale: Locale;
  readonly width: number;
  readonly height: number;
  /** Strip on the left that stays free for text. */
  readonly left?: number;
  readonly params?: Params;
  /** Leaves out small marks and the labels of charts. */
  readonly plain?: boolean;
}

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** A picture of the board after everything has come to rest, as SVG markup. */
export function stillMarkup({ scene: id, frame, band, locale, width, height, left = 0, params = {}, plain = false }: StillOptions): string {
  const scene: StageScene = SCENES[id];
  const chosen = scene.frames[frame]!;
  const shape = height / (width - left) > 0.72 && !plain ? "tall" : "wide";
  const surface = svgSurface();
  const snapshot = advance(null, chosen, chosen.settle, SLIP_COUNT, { shape, params });
  const view = paintStage(surface, snapshot, { width, height, left, ratio: scene.ratio[shape], locale, ...BANDS[band], plain });
  if (plain) return surface.markup();
  const labels = (chosen.labels?.({ shape, params }) ?? []).map((label) => {
    const [x, y] = view.project(...label.at);
    const anchor = label.align === "left" ? "start" : label.align === "right" ? "end" : "middle";
    const big = label.size === "big";
    const number = label.count === undefined ? "" : `<tspan font-weight="${big ? 600 : 700}"${big ? ' font-size="50" font-family="var(--font-headline)"' : ""}>${label.count}</tspan> `;
    const text = `<tspan font-weight="${label.size === "name" ? 700 : 400}">${escape(label.text[locale])}</tspan>`;
    return `<text x="${x.toFixed(1)}" y="${(y + (big ? 17 : 6)).toFixed(1)}" text-anchor="${anchor}" font-size="18" fill="${BANDS[band].ink}">${number}${text}</text>`;
  });
  return surface.markup() + labels.join("");
}
