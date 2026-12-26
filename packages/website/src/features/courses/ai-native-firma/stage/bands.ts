import { PAINT } from "./solids";

/** The site's bands (src/components/site/bands.css) as grounds for the board. */
export const BANDS = {
  white: { ground: PAINT.paper, ink: PAINT.ink, dark: false },
  apricot: { ground: PAINT.apricot, ink: PAINT.ink, dark: false },
  sky: { ground: PAINT.sky, ink: PAINT.ink, dark: false },
  pink: { ground: PAINT.pink, ink: PAINT.ink, dark: false },
  acid: { ground: PAINT.acid, ink: PAINT.ink, dark: false },
  blue: { ground: PAINT.blue, ink: PAINT.paper, dark: true },
} as const;

export type Band = keyof typeof BANDS;
