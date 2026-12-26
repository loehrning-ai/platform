/** What a person of the stage looks like. The same name always gets the same look, in both lanes. */

export type HairStyle = "bun" | "short" | "curly" | "bald" | "bob" | "long" | "tail";

export interface PersonLook {
  readonly skin: string;
  readonly hair: string;
  readonly style: HairStyle;
  readonly beard: boolean;
  readonly glasses: boolean;
  readonly trousers: string;
  /** A shirt with a collar and buttons, or a pullover. */
  readonly shirt: boolean;
}

const SKIN = ["#fbdcc6", "#f0bf98", "#dba277", "#b67a50", "#8f5c3c"] as const;
const HAIR = { black: "#33271f", dark: "#4a3528", brown: "#6b3f22", auburn: "#a3461d", blond: "#e0ab4a", grey: "#b9b2a8" } as const;
const TROUSERS = { denim: "#486b9c", sand: "#cbb384", olive: "#7f8a55", brown: "#8d6547", slate: "#7f93a8" } as const;

/** The people of Speichenhof GmbH, the invented firm of the examples. */
const FIRM: Readonly<Record<string, PersonLook>> = {
  jana: { skin: SKIN[0], hair: HAIR.auburn, style: "bun", beard: false, glasses: false, trousers: TROUSERS.sand, shirt: true },
  mehmet: { skin: SKIN[1], hair: HAIR.dark, style: "short", beard: true, glasses: false, trousers: TROUSERS.denim, shirt: false },
  tom: { skin: SKIN[0], hair: HAIR.brown, style: "bald", beard: true, glasses: false, trousers: TROUSERS.olive, shirt: true },
  kofi: { skin: SKIN[4], hair: HAIR.black, style: "curly", beard: false, glasses: false, trousers: TROUSERS.sand, shirt: true },
  petra: { skin: SKIN[1], hair: HAIR.grey, style: "bob", beard: false, glasses: true, trousers: TROUSERS.brown, shirt: false },
  ines: { skin: SKIN[2], hair: HAIR.brown, style: "long", beard: false, glasses: false, trousers: TROUSERS.denim, shirt: false },
};

const STYLES: readonly (readonly [HairStyle, beard: boolean])[] = [
  ["short", false],
  ["tail", false],
  ["short", true],
  ["bob", false],
  ["curly", false],
  ["bun", false],
  ["bald", true],
  ["long", false],
];

export function lookOf(name: string): PersonLook {
  const first = name.trim().toLowerCase().split(/\s+/)[0] ?? "";
  if (Object.hasOwn(FIRM, first)) return FIRM[first] as PersonLook;
  let hash = 0x811c9dc5;
  for (const letter of name.trim().toLowerCase()) hash = Math.imul(hash ^ (letter.codePointAt(0) ?? 0), 0x01000193);
  const pick = <T>(from: readonly T[], shift: number): T => from[((hash >>> shift) & 0xff) % from.length] as T;
  const [style, beard] = pick(STYLES, 3);
  const skin = pick(SKIN, 9);
  const dark = SKIN.indexOf(skin as (typeof SKIN)[number]) > 2;
  return {
    skin,
    hair: dark ? HAIR.black : pick(Object.values(HAIR), 15),
    style,
    beard,
    glasses: (hash >>> 22) % 4 === 0,
    trousers: pick(Object.values(TROUSERS), 20),
    shirt: ((hash >>> 13) & 1) === 1,
  };
}
