import type { CSSProperties } from "react";
import { HEADLINE_ADVANCES, HEADLINE_KERNING, HEADLINE_UNITS_PER_EM } from "./type-metrics";

/**
 * The headline fit rule. German compounds are long, so a band headline limits
 * its size to
 *   100cqi / var(--fit)
 * where `--fit` is the em width of the title's longest unbreakable segment.
 * The component writes `--fit` inline (`posterTitleStyle()`), its column is an
 * inline-size container, and the longest word then always fits that column.
 * Used by `.poster-title` in globals.css (the book's chapter bands) and by the
 * headline of a workshop page (components/workshops/workshop-band.tsx).
 *
 * Widths come from `type-metrics.ts`, measured in Chromium from the headline
 * face, Familjen Grotesk at 600 (scripts/plakat/build-type-metrics.mjs). Pure
 * functions, no DOM: server components compute `--fit` while rendering.
 */

/** The headlines' letter-spacing, applied after every character, in em. */
export const HEADLINE_TRACKING_EM = -0.018;

/**
 * Headroom on the measured width, for rounding and for the fallback face that
 * stands in until the headline face has loaded ("Familjen Fallback" in
 * globals.css sets title words at most about 1% wider).
 */
export const HEADLINE_FIT_SAFETY = 1.03;

/** `var(--fit, 0.01)` in the size rules: the value for an empty title. */
const EMPTY_FIT = 0.01;

/** A glyph the font does not map is set in the fallback face; assume the widest glyph. */
const FALLBACK_ADVANCE = Math.max(...Object.values(HEADLINE_ADVANCES));

/**
 * Spaces where a line may break; no-break spaces (U+00A0, U+2007, U+202F)
 * are not among them. Built from a string: some transpilers turn a U+2028
 * escape inside a regex literal into a raw line separator.
 */
const BREAKING_SPACE = new RegExp(
  "[\\t\\n\\f\\r \\u1680\\u2000-\\u2006\\u2008-\\u200a\\u200b\\u2028\\u2029\\u205f\\u3000]+",
  "u",
);

/** A line may break after these: hyphen-minus, hyphen, en dash and em dash. */
const BREAK_AFTER = new Set(["-", "\u2010", "\u2013", "\u2014"]);

const SOFT_HYPHEN = "\u00ad";

/**
 * The pieces of `text` that can never be split across lines: words between
 * breaking spaces, cut again after each hyphen or dash. A soft hyphen is a
 * break too, and the piece before it then ends in a visible hyphen.
 */
export function breakSegments(text: string): string[] {
  const segments: string[] = [];
  for (const word of text.normalize("NFC").split(BREAKING_SPACE)) {
    let current = "";
    for (const character of word) {
      if (character === SOFT_HYPHEN) {
        if (current) segments.push(`${current}-`);
        current = "";
        continue;
      }
      current += character;
      if (BREAK_AFTER.has(character)) {
        segments.push(current);
        current = "";
      }
    }
    if (current) segments.push(current);
  }
  return segments;
}

/**
 * Width of a segment in em as a headline sets it: glyph advances, pair
 * kerning and the tracking after every character (Chromium adds
 * letter-spacing after the last character too).
 */
export function segmentEm(segment: string): number {
  const characters = [...segment.normalize("NFC")];
  let units = 0;
  characters.forEach((character, index) => {
    units += HEADLINE_ADVANCES[character] ?? FALLBACK_ADVANCE;
    if (index > 0) units += HEADLINE_KERNING[characters[index - 1] + character] ?? 0;
  });
  return units / HEADLINE_UNITS_PER_EM + HEADLINE_TRACKING_EM * characters.length;
}

/** The longest unbreakable segment of `text` and its width in em. */
export function longestSegment(text: string): { readonly segment: string; readonly em: number } {
  let longest = { segment: "", em: 0 };
  for (const segment of breakSegments(text)) {
    const em = segmentEm(segment);
    if (em > longest.em) longest = { segment, em };
  }
  return longest;
}

/**
 * `--fit` for a title: the em width of its longest unbreakable segment with
 * the safety headroom, rounded up to three decimals.
 */
export function fitEm(text: string): number {
  const { em } = longestSegment(text);
  if (em <= 0) return EMPTY_FIT;
  return Math.ceil(em * HEADLINE_FIT_SAFETY * 1000) / 1000;
}

/**
 * The inline style that hands `--fit` to the size rule:
 *   <h1 className="poster-title" style={posterTitleStyle(title)}>
 */
export function posterTitleStyle(text: string): CSSProperties {
  return { "--fit": String(fitEm(text)) } as CSSProperties;
}
