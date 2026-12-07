/**
 * The poster palettes ("Plakat"), the single TypeScript source for SVG
 * posters, OG images, social cards, deck covers and static generators.
 *
 * Nine scenes of three colours each (ground, ink, mid): four sampled from the
 * reference posters (Lemons, IDEA, Bloom and Autumn), Sage, taken from the
 * soft look of the Workshop 05 deck, Kraft, the brown of a supplier's
 * envelope, for Workshop 06, Tide for Workshop 07, Beacon (Leuchtfeuer: a
 * light lilac ground, a deep indigo ink and a saffron mid) for Workshop 08 and
 * Ash (Asche: a warm grey ground, a blue-black Basalt ink and one ember, Glut,
 * as the mid) for Workshop 09. The CSS twin is the
 * `.plakat-*` scopes and the `@theme static` block in `src/app/globals.css`;
 * `palettes.test.ts` keeps both equal, and `docs/plakat-pairings.md` lists
 * every pairing with its contrast ratio.
 *
 * This module has no imports on purpose: `scripts/plakat/*.mjs` load it with
 * Node's type stripping, outside the Next and Vite toolchains.
 */

/** Role values of one scene. Hex values are six-digit, lower case. */
export interface PlakatPalette {
  /** Band or cover ground. */
  readonly ground: string;
  /** The one strong pair with the ground: type, buttons, the focus ring. */
  readonly ink: string;
  /** Decorative shapes (1.9 to 3.7:1 on the ground). Never text. */
  readonly mid: string;
  /** A shape that carries meaning: 3:1 or more on the ground. */
  readonly mark: string;
  /** Text in the mid hue: 4.5:1 or more on the ground. */
  readonly accentText: string;
  /**
   * The filled scene button (`--color-scene-button`). The ink where the ink
   * is light or a clear colour; never a near-black ink such as Aubergine,
   * which reads as a black button on the site.
   */
  readonly button: string;
  /** The filled button's label (`--color-scene-button-text`): 4.5:1 or more on `button`. */
  readonly buttonText: string;
  /** The scene's ink on paper: Kopflinie, tab marker, StatRow values, lesson H1. */
  readonly line: string;
  /** Weight of the poster numeral: 700, or 400 for the light autumn "04". */
  readonly numWeight: 400 | 700;
  /** Which role colours the numeral. IDEA sets it in Himbeere (display size only). */
  readonly numRole: "ink" | "mid";
  /** Four ink dots in the poster corners (IDEA only). */
  readonly cornerDots: boolean;
  /**
   * The second data series of a result chart on Kalkweiß; the first is
   * `line`. Charts never separate the two by hue alone: see
   * docs/plakat-pairings.md, "Charts on Kalkweiß".
   */
  readonly chartAccent: string;
}

export const PLAKAT = {
  lemons: {
    ground: "#152a79", // Ultramarin
    ink: "#fceeaf", // Butter, 10.97 on Ultramarin
    mid: "#b73a15", // Mennige, 2.21: shapes only
    mark: "#fceeaf",
    accentText: "#fceeaf",
    button: "#fceeaf", // Butter fill
    buttonText: "#152a79", // Ultramarin label, 10.97
    line: "#152a79", // 11.40 on Kalkweiß
    numWeight: 700,
    numRole: "ink",
    cornerDots: false,
    chartAccent: "#b73a15", // Mennige, 5.15 on Kalkweiß
  },
  idea: {
    ground: "#ecebdd", // Kreide
    ink: "#2e4d90", // Kobalt, 6.78 on Kreide
    mid: "#c94a7f", // Himbeere, 3.67: display type and shapes
    mark: "#c94a7f",
    accentText: "#b6386f", // Himbeere tief, 4.62 on Kreide
    button: "#2e4d90", // Kobalt fill
    buttonText: "#ecebdd", // Kreide label, 6.78
    line: "#2e4d90", // 7.24 on Kalkweiß
    numWeight: 700,
    numRole: "mid",
    cornerDots: true,
    chartAccent: "#b6386f", // Himbeere tief, 4.94 on Kalkweiß; hatch mandatory
  },
  bloom: {
    ground: "#e6d3af", // Sand
    ink: "#3b1f45", // Aubergine, 9.74 on Sand
    mid: "#d1733d", // Terrakotta, 2.30: shapes only
    mark: "#3b1f45",
    accentText: "#964305", // Terrakotta tief, 4.61 on Sand
    button: "#964305", // Terrakotta tief fill, not the Aubergine ink (reads black)
    buttonText: "#fffcf5", // Bogen label, 6.61
    line: "#3b1f45", // 12.73 on Kalkweiß
    numWeight: 700,
    numRole: "ink",
    cornerDots: false,
    chartAccent: "#964305", // Terrakotta tief, 6.03 on Kalkweiß
  },
  autumn: {
    ground: "#944d44", // Rost
    ink: "#f0e1ca", // Creme, 4.80 on Rost: 17px and 400 or more only
    mid: "#e4a057", // Ocker, 2.78: decoration only
    mark: "#ebb16a", // Ocker hell, 3.24
    accentText: "#f0e1ca",
    button: "#f0e1ca", // Creme fill
    buttonText: "#944d44", // Rost label, 4.80
    line: "#944d44", // 5.49 on Kalkweiß
    numWeight: 400,
    numRole: "ink",
    cornerDots: false,
    chartAccent: "#9b5e07", // Ocker tief, 4.68 on Kalkweiß only; hatch mandatory
  },
  sage: {
    ground: "#dce6d4", // Salbei
    ink: "#1f4a38", // Tanne, 7.79 on Salbei
    mid: "#d9a441", // Bernstein, 1.75: shapes only
    mark: "#1f4a38", // the ink: Bernstein is too light for a meaningful mark
    accentText: "#97300f", // Mennige tief, 5.94 on Salbei
    button: "#1f4a38", // Tanne fill, a clear green (luminance 0.055)
    buttonText: "#fffcf5", // Bogen label, 9.78
    line: "#1f4a38", // 8.92 on Kalkweiß
    numWeight: 700,
    numRole: "ink",
    cornerDots: false,
    chartAccent: "#97300f", // Mennige tief, 6.81 on Kalkweiß; hatch mandatory
  },
  kraft: {
    ground: "#d2b48a", // Kraft
    ink: "#121212", // Druckschwarz, 9.49 on Kraft
    mid: "#b73a15", // Mennige, 2.93: shapes only
    mark: "#121212", // the ink: Mennige stays below 3:1 on Kraft
    accentText: "#82270b", // Mennige dunkel, 4.74 on Kraft
    button: "#82270b", // Mennige dunkel fill (4.74 on Kraft), not the Druckschwarz ink (reads black)
    buttonText: "#fffcf5", // Bogen label, 9.13
    line: "#121212", // 16.46 on Kalkweiß
    numWeight: 700,
    numRole: "ink",
    cornerDots: false,
    chartAccent: "#b73a15", // Mennige, 5.15 on Kalkweiß; hatch mandatory
  },
  tide: {
    ground: "#d3e0e4", // Nebel
    ink: "#14323c", // Tiefsee, 10.03 on Nebel
    mid: "#d44e29", // Koralle, 3.16 on Nebel, 3.75 on Kalkweiß: shapes only
    mark: "#14323c", // the ink: Koralle is only 3.16, and the cause stays a shape
    accentText: "#9a2f14", // Koralle tief, 5.57 on Nebel
    button: "#9a2f14", // Koralle tief fill (Bogen label 7.34), not the Tiefsee ink (reads black)
    buttonText: "#fffcf5", // Bogen label, 7.34
    line: "#14323c", // 11.89 on Kalkweiß
    numWeight: 700,
    numRole: "ink",
    cornerDots: false,
    chartAccent: "#9a2f14", // Koralle tief, 6.61 on Kalkweiß; hatch mandatory
  },
  beacon: {
    ground: "#ddd7ec", // Flieder
    ink: "#2a2160", // Tinte, 10.11 on Flieder
    mid: "#e0b21e", // Safran, 1.42 on Flieder: shapes only (the one accent is the missing slot)
    mark: "#2a2160", // the ink: Safran is far below 3:1 on Flieder
    accentText: "#8a2b12", // Ziegel tief, 6.16 on Flieder
    button: "#8a2b12", // Ziegel tief fill (Bogen label 8.42), not the Tinte ink (luminance 0.024 reads black)
    buttonText: "#fffcf5", // Bogen label, 8.42
    line: "#2a2160", // 12.59 on Kalkweiß
    numWeight: 700,
    numRole: "ink",
    cornerDots: false,
    chartAccent: "#8a2b12", // Ziegel tief, 7.68 on Kalkweiß; hatch mandatory
  },
  ash: {
    ground: "#d8d3ca", // Asche
    ink: "#1d2b33", // Basalt, 9.75 on Asche
    mid: "#e2742a", // Glut, 2.08 on Asche: shapes only (the one ember of an app switched off)
    mark: "#1d2b33", // the ink: Glut is below 3:1 on Asche
    accentText: "#8f3a0c", // Glut tief, 5.07 on Asche
    button: "#8f3a0c", // Glut tief fill (Bogen label 7.38), not the Basalt ink (luminance 0.022 reads black)
    buttonText: "#fffcf5", // Bogen label, 7.38
    line: "#1d2b33", // 12.76 on Kalkweiß
    numWeight: 700,
    numRole: "ink",
    cornerDots: false,
    chartAccent: "#8f3a0c", // Glut tief, 6.64 on Kalkweiß; hatch mandatory
  },
} as const satisfies Record<string, PlakatPalette>;

export type PlakatKey = keyof typeof PLAKAT;

/** The scenes in the series order the owner sent the reference posters in. */
export const PLAKAT_KEYS = ["lemons", "idea", "bloom", "autumn", "sage", "kraft", "tide", "beacon", "ash"] as const satisfies readonly PlakatKey[];

/**
 * Poster motifs. Geometry lives in `src/lib/plakat/motifs.ts`; ids only here,
 * so the mappings below stay importable without the geometry.
 */
export const MOTIF_IDS = [
  // Workshops
  "fan",
  "pie",
  "dome",
  "leaves",
  "ledger",
  "converge",
  "roots",
  "gate",
  "taper",
  // Grundlagenpfad
  "disc",
  "pair",
  "ring",
  "steps",
  // Visuelles Lernen, Betriebsmodell (quarter and wedge are spare motifs)
  "quarter",
  "wedge",
  "halfdisc",
  // Visuelles Lernen, Daten
  "slab",
  "band",
  "sun",
] as const;

export type MotifId = (typeof MOTIF_IDS)[number];

export interface WorkshopPlakat {
  readonly plakat: PlakatKey;
  readonly motif: MotifId;
}

/**
 * Locked (Werkzeichnung v2, decision D3): one palette per workshop, nine
 * workshops, nine palettes, in the series order. The deck, the social card,
 * the OG image and the static materials read this map and no other.
 */
export const WORKSHOP_PLAKAT = {
  "ki-prognosen-einschaetzen": { plakat: "lemons", motif: "fan" },
  "geschaeftsberichte-mit-ki-lesen": { plakat: "idea", motif: "pie" },
  "datenbereitschaft-fuer-ki": { plakat: "bloom", motif: "dome" },
  "esg-berichte-mit-ki": { plakat: "autumn", motif: "leaves" },
  "audit-vorbereitung-mit-ki": { plakat: "sage", motif: "ledger" },
  "angebote-mit-ki-vergleichen": { plakat: "kraft", motif: "converge" },
  "ursachen-mit-ki-finden": { plakat: "tide", motif: "roots" },
  "apps-mit-claude-ausliefern": { plakat: "beacon", motif: "gate" },
  "betrieb-kosten-stilllegung": { plakat: "ash", motif: "taper" },
} as const satisfies Record<string, WorkshopPlakat>;

export type WorkshopPlakatSlug = keyof typeof WORKSHOP_PLAKAT;

/** A poster numeral exists only where a sequence exists (Grundlagenpfad 01 to 04). */
export type PlakatNumeral = "01" | "02" | "03" | "04" | "05";

export interface CoursePlakat {
  readonly plakat: PlakatKey;
  readonly motif: MotifId;
  readonly numeral: PlakatNumeral | null;
}

/**
 * Track palettes. Keys equal the `TechnicalCourseFrame` `courseId` values and
 * the course catalogue slugs. Colour groups by track: Grundlagenpfad is
 * Lemons with its numerals, the visual-learning courses are IDEA (operating
 * model) and Bloom (data), without numerals.
 */
export const COURSE_PLAKAT = {
  "ki-fuehrerschein": { plakat: "lemons", motif: "disc", numeral: "01" },
  "ki-und-gesellschaft": { plakat: "lemons", motif: "pair", numeral: "02" },
  "eu-ai-act-kurs": { plakat: "lemons", motif: "ring", numeral: "03" },
  "ai-native": { plakat: "lemons", motif: "steps", numeral: "04" },
  "ai-native-operator": { plakat: "idea", motif: "halfdisc", numeral: null },
  "data-infrastructure": { plakat: "bloom", motif: "slab", numeral: null },
  "data-engineering-fundamentals": { plakat: "bloom", motif: "band", numeral: null },
  "data-science": { plakat: "bloom", motif: "sun", numeral: null },
} as const satisfies Record<string, CoursePlakat>;

export type CoursePlakatId = keyof typeof COURSE_PLAKAT;

/**
 * `TechnicalCourseFrame` ids that stay paper on purpose, with no scene and no
 * `data-plakat-page` (SPEC §3.1 and §5): the AI-Native glossary is a reading
 * surface. A frame reads its scene through `coursePlakat(courseId)` and renders
 * no scene when it returns undefined; `palettes.test.ts` fails on any other
 * unmapped id.
 */
export const UNSCENED_COURSE_IDS = ["ai-native-glossary"] as const;

/**
 * The paper and ink of the chrome, for renderers that cannot read CSS tokens
 * (Satori OG images, static generators). Equal to `--color-background`,
 * `--color-paper`, `--color-foreground`, `--color-muted-foreground` and
 * `--color-mennige` in globals.css.
 */
export const PAPER = {
  kalkweiss: "#f7f1e7",
  bogen: "#fffcf5",
  druckschwarz: "#121212",
  schiefer: "#4f4640",
  mennige: "#b73a15",
} as const;

/** Route families with a fixed scene. Workshops and courses use the maps above. */
export const ROUTE_PLAKAT = {
  home: "lemons",
  demos: "idea",
  blog: "idea",
} as const satisfies Record<string, PlakatKey>;

/**
 * The home hero's ground: "lemons" (the Ultramarin poster) or "paper", the
 * old paper hero with the ink line globe that the site keeps. There is no
 * graphit fallback: the site has no black grounds.
 */
export const HOME_SCENE: "lemons" | "paper" = "paper";

/** The class that scopes an element to a scene, e.g. `plakat-autumn`. */
export function plakatClass(key: PlakatKey): `plakat-${PlakatKey}` {
  return `plakat-${key}`;
}

export function isPlakatKey(value: string): value is PlakatKey {
  return Object.hasOwn(PLAKAT, value);
}

/** The workshop's scene and motif, or undefined for a slug without a poster. */
export function workshopPlakat(slug: string): WorkshopPlakat | undefined {
  return Object.hasOwn(WORKSHOP_PLAKAT, slug)
    ? WORKSHOP_PLAKAT[slug as WorkshopPlakatSlug]
    : undefined;
}

/** The course's scene, motif and numeral, or undefined for an unmapped id. */
export function coursePlakat(courseId: string): CoursePlakat | undefined {
  return Object.hasOwn(COURSE_PLAKAT, courseId)
    ? COURSE_PLAKAT[courseId as CoursePlakatId]
    : undefined;
}

/**
 * The workshops hub band takes the newest workshop's palette: the mapped
 * workshop with the highest catalogue number. An empty or unmapped list
 * falls back to the home scene, so the hub never renders without a scene.
 */
export function hubPlakat(
  workshops: readonly { readonly slug: string; readonly number: string }[],
): PlakatKey {
  let newest: { readonly number: number; readonly plakat: PlakatKey } | undefined;
  for (const workshop of workshops) {
    const entry = workshopPlakat(workshop.slug);
    const number = Number.parseInt(workshop.number, 10);
    if (!entry || !Number.isFinite(number)) continue;
    if (!newest || number > newest.number) newest = { number, plakat: entry.plakat };
  }
  return newest?.plakat ?? ROUTE_PLAKAT.home;
}
