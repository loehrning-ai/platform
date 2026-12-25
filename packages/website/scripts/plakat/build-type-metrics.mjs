#!/usr/bin/env node
/**
 * build-type-metrics.mjs
 *
 * Writes src/lib/plakat/type-metrics.ts, the width tables of the headlines and
 * the poster numerals:
 *
 * - the advance of every glyph that public/fonts/familjen-grotesk-v1.woff2
 *   maps, at weight 600 (the code points come from the font's own cmap table),
 *   and the kerning of every pair of title characters (letters, digits, German
 *   and French accents, title punctuation), as the browser shapes them. The
 *   headline fit rule (src/lib/plakat/fit.ts) reads these;
 * - for the poster numerals, which stay in Figtree: advance, kerning and ink of
 *   the figures 0 to 9 in public/fonts/figtree-bold-v1.woff2 and, for the light
 *   autumn numeral, public/fonts/figtree-regular-v1.woff2. The ink is kept as
 *   horizontal bands, which plakat.test.tsx uses to hold the numerals clear of
 *   neighbouring shapes.
 *
 * All faces are measured in Playwright's Chromium with canvas measureText at
 * the font's units per em, so every value is a whole font unit. opentype.js
 * and fontkit are not installed; the WOFF2 cmap is read here with Node's
 * built-in Brotli.
 *
 * `--check` is non-mutating: it measures again and exits 1 when the committed
 * file differs. Regenerate with:
 *   node scripts/plakat/build-type-metrics.mjs
 *
 * Chromium: set PLAKAT_CHROMIUM (or PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) to a
 * Chromium binary when Playwright's own download is not installed.
 */

import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliDecompressSync } from "node:zlib";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..");
const HEADLINE_FONT_LABEL = "public/fonts/familjen-grotesk-v1.woff2";
/** The weight of every headline (SITE_H1 to SITE_H3 and .poster-title). */
const HEADLINE_WEIGHT = 600;
const BOLD_FONT_LABEL = "public/fonts/figtree-bold-v1.woff2";
const REGULAR_FONT_LABEL = "public/fonts/figtree-regular-v1.woff2";
const OUTPUT_PATH = join(ROOT, "src", "lib", "plakat", "type-metrics.ts");
const OUTPUT_LABEL = "src/lib/plakat/type-metrics.ts";

/**
 * Characters whose pair kerning is recorded. Poster titles are German and
 * English sentences; this covers them with room for loanwords.
 */
const KERNING_CHARACTERS = [
  ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  ..."abcdefghijklmnopqrstuvwxyz",
  ..."0123456789",
  ..."\u00c4\u00d6\u00dc\u00e4\u00f6\u00fc\u00df",
  ..."\u00e0\u00e1\u00e2\u00e9\u00e8\u00ea\u00eb\u00ed\u00ee\u00ef\u00f3\u00f4\u00f2\u00fa\u00fb\u00f9\u00e7\u00f1",
  ..."-.,:;?!'\"()&/",
  ..."\u201e\u201c\u201d\u201a\u2018\u2019\u2026\u2013\u2014\u00b7",
];

/** Horizontal bands per figure in the ink profile. */
const INK_BANDS = 24;

const checkOnly = process.argv.includes("--check");
const unexpectedArgs = process.argv.slice(2).filter((arg) => arg !== "--check");
if (unexpectedArgs.length > 0) {
  console.error(`Unknown argument(s): ${unexpectedArgs.join(", ")}`);
  process.exit(2);
}

// ─── WOFF2: table directory and the untransformed cmap and head tables ────

const KNOWN_TAGS = [
  "cmap", "head", "hhea", "hmtx", "maxp", "name", "OS/2", "post", "cvt ", "fpgm", "glyf", "loca",
  "prep", "CFF ", "VORG", "EBDT", "EBLC", "gasp", "hdmx", "kern", "LTSH", "PCLT", "VDMX", "vhea",
  "vmtx", "BASE", "GDEF", "GPOS", "GSUB", "EBSC", "JSTF", "MATH", "CBDT", "CBLC", "COLR", "CPAL",
  "SVG ", "sbix", "acnt", "avar", "bdat", "bloc", "bsln", "cvar", "fdsc", "feat", "fmtx", "fvar",
  "gvar", "hsty", "just", "lcar", "mort", "morx", "opbd", "prop", "trak", "Zapf", "Silf", "Glat",
  "Gloc", "Feat", "Sill",
];

function readWoff2Tables(buffer, label) {
  if (buffer.toString("ascii", 0, 4) !== "wOF2") throw new Error(`${label} is not a WOFF2 file`);
  const numTables = buffer.readUInt16BE(12);
  const totalCompressedSize = buffer.readUInt32BE(20);
  let offset = 48;
  const readBase128 = () => {
    let value = 0;
    for (let index = 0; index < 5; index++) {
      const byte = buffer[offset++];
      value = value * 128 + (byte & 0x7f);
      if ((byte & 0x80) === 0) return value;
    }
    throw new Error("Malformed UIntBase128 in the WOFF2 table directory");
  };
  const tables = [];
  for (let index = 0; index < numTables; index++) {
    const flags = buffer[offset++];
    let tag;
    if ((flags & 0x3f) === 0x3f) {
      tag = buffer.toString("ascii", offset, offset + 4);
      offset += 4;
    } else {
      tag = KNOWN_TAGS[flags & 0x3f];
    }
    const version = (flags >> 6) & 3;
    const origLength = readBase128();
    // glyf and loca are transformed at version 0; every other table at 1 to 3.
    const transformed = tag === "glyf" || tag === "loca" ? version === 0 : version !== 0;
    const length = transformed ? readBase128() : origLength;
    tables.push({ tag, length, transformed });
  }
  const stream = brotliDecompressSync(buffer.subarray(offset, offset + totalCompressedSize));
  const byTag = new Map();
  let position = 0;
  for (const table of tables) {
    byTag.set(table.tag, { ...table, data: stream.subarray(position, position + table.length) });
    position += table.length;
  }
  return byTag;
}

/** Every code point the font maps to a real glyph (cmap formats 4 and 12). */
function mappedCodePoints(cmap) {
  const found = new Set();
  const subtables = cmap.readUInt16BE(2);
  for (let index = 0; index < subtables; index++) {
    const start = cmap.readUInt32BE(8 + index * 8);
    const format = cmap.readUInt16BE(start);
    if (format === 4) {
      const segX2 = cmap.readUInt16BE(start + 6);
      const ends = start + 14;
      const starts = ends + segX2 + 2;
      const deltas = starts + segX2;
      const rangeOffsets = deltas + segX2;
      for (let segment = 0; segment < segX2 / 2; segment++) {
        const end = cmap.readUInt16BE(ends + 2 * segment);
        const first = cmap.readUInt16BE(starts + 2 * segment);
        const delta = cmap.readInt16BE(deltas + 2 * segment);
        const rangeOffset = cmap.readUInt16BE(rangeOffsets + 2 * segment);
        for (let code = first; code <= end && code !== 0xffff; code++) {
          let glyph;
          if (rangeOffset === 0) {
            glyph = (code + delta) & 0xffff;
          } else {
            glyph = cmap.readUInt16BE(rangeOffsets + 2 * segment + rangeOffset + 2 * (code - first));
            if (glyph !== 0) glyph = (glyph + delta) & 0xffff;
          }
          if (glyph !== 0) found.add(code);
        }
      }
    } else if (format === 12) {
      const groups = cmap.readUInt32BE(start + 12);
      for (let group = 0; group < groups; group++) {
        const first = cmap.readUInt32BE(start + 16 + 12 * group);
        const last = cmap.readUInt32BE(start + 20 + 12 * group);
        const glyph = cmap.readUInt32BE(start + 24 + 12 * group);
        for (let code = first; code <= last; code++) if (glyph + (code - first) !== 0) found.add(code);
      }
    }
  }
  // Control characters are never set; C0 and C1 stay out of the table.
  return [...found].filter((code) => code >= 0x20 && (code < 0x7f || code > 0x9f)).sort((a, b) => a - b);
}

// ─── Measurement in Chromium ───────────────────────────────────────────────

async function launchChromium() {
  const require = createRequire(join(ROOT, "package.json"));
  const { chromium } = require("@playwright/test");
  const candidates = [
    process.env.PLAKAT_CHROMIUM,
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    chromium.executablePath(),
  ].filter(Boolean);
  const executablePath = candidates.find((path) => existsSync(path));
  if (!executablePath) {
    throw new Error(
      "No Chromium found. Set PLAKAT_CHROMIUM to a Chromium binary or install Playwright's Chromium.",
    );
  }
  return chromium.launch({ executablePath });
}

async function measure(headline, bold, regular) {
  const browser = await launchChromium();
  try {
    const page = await browser.newPage();
    await page.setContent("<!doctype html><html><body></body></html>");
    return await page.evaluate(
      async ({ headline, bold, regular, pairChars, bandCount }) => {
        const loadFace = async (family, data, weight) => {
          const bytes = Uint8Array.from(atob(data), (character) => character.charCodeAt(0));
          const face = new FontFace(family, bytes.buffer, { weight });
          await face.load();
          document.fonts.add(face);
        };
        await loadFace("MetricsHeadline", headline.base64, "400 700");
        await loadFace("MetricsBold", bold.base64, "700");
        await loadFace("MetricsRegular", regular.base64, "400");
        const context = document.createElement("canvas").getContext("2d");
        /** Advances of `characters` and the kerning of every pair of `pairs`. */
        const widthsOf = (font, characters, pairs) => {
          context.font = font;
          const width = (text) => context.measureText(text).width;
          const advances = {};
          for (const character of characters) advances[character] = Math.round(width(character));
          const kerning = {};
          for (const first of pairs) {
            for (const second of pairs) {
              const delta = Math.round(width(first + second) - width(first) - width(second));
              if (delta !== 0) kerning[first + second] = delta;
            }
          }
          return { advances, kerning };
        };
        const size = bold.unitsPerEm;
        // Ink of each figure: draw it at the full em size, scan the alpha
        // channel row by row, and fold the rows into bands of left and right
        // extents. Units: font units, x from the pen, y from the baseline
        // (negative above it).
        const pad = Math.round(size * 0.25);
        const canvas = document.createElement("canvas");
        canvas.width = size * 2;
        canvas.height = size * 2;
        const ink = canvas.getContext("2d", { willReadFrequently: true });
        const inkOf = (font) => {
          ink.font = font;
          const figureInk = {};
          for (const figure of "0123456789") {
            ink.clearRect(0, 0, canvas.width, canvas.height);
            ink.fillStyle = "#000";
            const baseline = pad + size;
            ink.fillText(figure, pad, baseline);
            const { data } = ink.getImageData(0, 0, canvas.width, canvas.height);
            const rows = [];
            for (let y = 0; y < canvas.height; y++) {
              let left = -1;
              let right = -1;
              for (let x = 0; x < canvas.width; x++) {
                if (data[(y * canvas.width + x) * 4 + 3] > 0) {
                  if (left < 0) left = x;
                  right = x + 1;
                }
              }
              if (left >= 0) rows.push([y, left, right]);
            }
            const top = rows[0][0];
            const bottom = rows[rows.length - 1][0] + 1;
            const bands = [];
            for (let band = 0; band < bandCount; band++) {
              const from = top + Math.floor(((bottom - top) * band) / bandCount);
              const to = top + Math.floor(((bottom - top) * (band + 1)) / bandCount);
              const inBand = rows.filter(([y]) => y >= from && y < to);
              if (inBand.length === 0) continue;
              bands.push([
                from - baseline,
                to - baseline,
                Math.min(...inBand.map(([, left]) => left)) - pad,
                Math.max(...inBand.map(([, , right]) => right)) - pad,
              ]);
            }
            figureInk[figure] = bands;
          }
          return figureInk;
        };
        const headlineWidths = widthsOf(
          `${headline.weight} ${headline.unitsPerEm}px "MetricsHeadline"`,
          headline.characters,
          pairChars,
        );
        // The numerals: the bold ones, and the light autumn one at 400.
        const boldFont = `700 ${size}px "MetricsBold"`;
        const regularFont = `400 ${size}px "MetricsRegular"`;
        return {
          headline: headlineWidths,
          bold: { ...widthsOf(boldFont, "0123456789", "0123456789"), ink: inkOf(boldFont) },
          regular: { ...widthsOf(regularFont, "0123456789", "0123456789"), ink: inkOf(regularFont) },
        };
      },
      { headline, bold, regular, pairChars: KERNING_CHARACTERS, bandCount: INK_BANDS },
    );
  } finally {
    await browser.close();
  }
}

// ─── Output ────────────────────────────────────────────────────────────────

/** A TypeScript string literal with ASCII escapes, so the file stays ASCII. */
function literal(text) {
  let out = '"';
  for (const character of text) {
    const code = character.codePointAt(0);
    if (character === '"' || character === "\\") out += `\\${character}`;
    else if (code >= 0x20 && code < 0x7f) out += character;
    else out += `\\u${code.toString(16).padStart(4, "0")}`;
  }
  return `${out}"`;
}

function inkBlock(figureInk) {
  return Object.entries(figureInk)
    .map(
      ([figure, bands]) =>
        `  ${literal(figure)}: [\n${bands.map((band) => `    [${band.join(", ")}],`).join("\n")}\n  ],`,
    )
    .join("\n");
}

function numberBlock(values) {
  return Object.entries(values)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, value]) => `  ${literal(key)}: ${value},`)
    .join("\n");
}

/** Every glyph of the headline face, in code point order. */
function advanceBlock(advances) {
  return Object.entries(advances)
    .sort(([a], [b]) => a.codePointAt(0) - b.codePointAt(0))
    .map(([character, value]) => `  ${literal(character)}: ${value},`)
    .join("\n");
}

function render({ headlineFace, boldFace, regularFace, headline, bold, regular }) {
  return `// Generated by scripts/plakat/build-type-metrics.mjs. Do not edit by hand.
// Headlines: ${HEADLINE_FONT_LABEL} at ${HEADLINE_WEIGHT}. Poster numerals: ${BOLD_FONT_LABEL}
// and ${REGULAR_FONT_LABEL}. Measured in Chromium with canvas measureText
// at each font's units per em, so every value is a whole font unit. Regenerate with
//   node scripts/plakat/build-type-metrics.mjs
// and check with --check. src/lib/plakat/fit.ts reads the headline table.

/** sha256 of the measured headline face; fit.test.ts compares it with the file on disk. */
export const HEADLINE_FONT_SHA256 = ${literal(headlineFace.sha256)};

/** The weight the headline table was measured at. */
export const HEADLINE_WEIGHT = ${HEADLINE_WEIGHT};

/** Font units per em of the headline face: divide an advance or a kerning value by this for em. */
export const HEADLINE_UNITS_PER_EM = ${headlineFace.unitsPerEm};

/** Advance width of every glyph the headline face maps, in font units. */
export const HEADLINE_ADVANCES: Readonly<Record<string, number>> = {
${advanceBlock(headline.advances)}
};

/**
 * Pair kerning between title characters, in font units, as Chromium shapes
 * the pair (negative tightens). Pairs not listed are 0.
 */
export const HEADLINE_KERNING: Readonly<Record<string, number>> = {
${numberBlock(headline.kerning)}
};

/** sha256 of ${BOLD_FONT_LABEL}, the poster numerals (weight 700). */
export const BOLD_FONT_SHA256 = ${literal(boldFace.sha256)};

/** Font units per em of both numeral faces. */
export const UNITS_PER_EM = ${boldFace.unitsPerEm};

/**
 * hhea ascender and descender in font units (the descender is negative).
 * Text renderers without a DOM (Satori in OG images) place the baseline
 * from these, so og.tsx uses them to set a numeral on a poster.
 */
export const BOLD_ASCENDER = ${boldFace.ascender};
export const BOLD_DESCENDER = ${boldFace.descender};

/** Advance of each bold figure, in font units. */
export const BOLD_FIGURE_ADVANCES: Readonly<Record<string, number>> = {
${numberBlock(bold.advances)}
};

/** Pair kerning between bold figures, in font units. Pairs not listed are 0. */
export const BOLD_FIGURE_KERNING: Readonly<Record<string, number>> = {
${numberBlock(bold.kerning)}
};

/**
 * Ink of each bold figure as ${INK_BANDS} horizontal bands [top, bottom, left, right]
 * in font units: x from the pen position, y from the baseline (negative
 * above it). plakat.test.tsx checks numeral clearance against it.
 */
export const BOLD_FIGURE_INK: Readonly<
  Record<string, readonly (readonly [number, number, number, number])[]>
> = {
${inkBlock(bold.ink)}
};

/** sha256 of ${REGULAR_FONT_LABEL}, the light autumn numeral (weight 400). */
export const REGULAR_FONT_SHA256 = ${literal(regularFace.sha256)};

/** Advance of each regular (400) figure, in font units. */
export const REGULAR_FIGURE_ADVANCES: Readonly<Record<string, number>> = {
${numberBlock(regular.advances)}
};

/** Pair kerning between regular (400) figures, in font units. Pairs not listed are 0. */
export const REGULAR_FIGURE_KERNING: Readonly<Record<string, number>> = {
${numberBlock(regular.kerning)}
};

/** Ink of each regular (400) figure, in the same bands as BOLD_FIGURE_INK. */
export const REGULAR_FIGURE_INK: Readonly<
  Record<string, readonly (readonly [number, number, number, number])[]>
> = {
${inkBlock(regular.ink)}
};
`;
}

/** Reads a face and the tables its metrics come from. */
function readFace(label) {
  const bytes = readFileSync(join(ROOT, label));
  const tables = readWoff2Tables(bytes, label);
  const plain = (tag) => {
    const table = tables.get(tag);
    if (!table || table.transformed) throw new Error(`${label}: expected an untransformed ${tag} table`);
    return table.data;
  };
  const hhea = plain("hhea");
  return {
    base64: bytes.toString("base64"),
    sha256: createHash("sha256").update(bytes).digest("hex"),
    unitsPerEm: plain("head").readUInt16BE(18),
    ascender: hhea.readInt16BE(4),
    descender: hhea.readInt16BE(6),
    codePoints: mappedCodePoints(plain("cmap")),
  };
}

const headlineFace = readFace(HEADLINE_FONT_LABEL);
const boldFace = readFace(BOLD_FONT_LABEL);
const regularFace = readFace(REGULAR_FONT_LABEL);
if (boldFace.unitsPerEm !== regularFace.unitsPerEm) {
  throw new Error("The two numeral faces must share their units per em.");
}
const missing = KERNING_CHARACTERS.filter((character) => !headlineFace.codePoints.includes(character.codePointAt(0)));
if (missing.length > 0) throw new Error(`${HEADLINE_FONT_LABEL} does not map: ${missing.join(" ")}`);

const measured = await measure(
  {
    base64: headlineFace.base64,
    unitsPerEm: headlineFace.unitsPerEm,
    weight: HEADLINE_WEIGHT,
    characters: headlineFace.codePoints.map((code) => String.fromCodePoint(code)),
  },
  { base64: boldFace.base64, unitsPerEm: boldFace.unitsPerEm },
  { base64: regularFace.base64 },
);
const output = render({ headlineFace, boldFace, regularFace, ...measured });
const summary = `${headlineFace.codePoints.length} headline glyphs, ${Object.keys(measured.headline.kerning).length} kerning pairs`;

if (checkOnly) {
  const current = existsSync(OUTPUT_PATH) ? readFileSync(OUTPUT_PATH, "utf8") : "";
  if (current !== output) {
    console.error(`${OUTPUT_LABEL} is stale. Run: node scripts/plakat/build-type-metrics.mjs`);
    process.exit(1);
  }
  console.log(`${OUTPUT_LABEL} is up to date (${summary}).`);
} else {
  writeFileSync(OUTPUT_PATH, output);
  console.log(`Wrote ${OUTPUT_LABEL}: ${summary}.`);
}
