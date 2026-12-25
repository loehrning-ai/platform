/** @vitest-environment node */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import sharp from "sharp";
import { afterAll, describe, expect, it, vi } from "vitest";
// The card reads its font from src/fonts on the Node runtime. Any fetch that
// leaves the process (the edge-era font URL fetch failed with "Failed to
// parse URL" during the build and on the first render) fails the render and
// the suite, so the pixel tests below also prove the card needs no network or
// file URL. Only inline data: URLs pass: next/og loads its own WebAssembly
// from them. Installed before the route module is imported, so a top-level
// fetch is caught too.
const fetchGuard = vi.hoisted(() => {
  const blocked: string[] = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input);
    if (url.startsWith("data:")) return realFetch(input, init);
    blocked.push(url);
    throw new Error(`root social image must not fetch: ${url}`);
  }) as typeof fetch;
  return { blocked, realFetch };
});

const locale = vi.hoisted(() => ({ current: "de" as "de" | "en" }));
vi.mock("@/lib/i18n/request-locale", () => ({
  getRequestLocale: async () => locale.current,
}));

import * as route from "./opengraph-image";
import * as englishRoute from "./en/opengraph-image";

const { default: Image, alt, contentType, size } = route;

afterAll(() => {
  globalThis.fetch = fetchGuard.realFetch;
  expect(fetchGuard.blocked).toEqual([]);
});

const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];

function rgb(hex: string): readonly [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

const SKY = rgb("#a9ddfc");
const INK = rgb("#121212");
/** The test paper's timetable yellow. */
const BOARD = rgb("#ffd91c");

async function renderPixels(requestLocale: "de" | "en" = "de") {
  locale.current = requestLocale;
  const response = await Image();
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toBe("image/png");

  const bytes = Buffer.from(await response.arrayBuffer());
  expect([...bytes.subarray(0, 8)]).toEqual(PNG_SIGNATURE);
  expect(bytes.readUInt32BE(16)).toBe(size.width);
  expect(bytes.readUInt32BE(20)).toBe(size.height);

  const { data, info } = await sharp(bytes)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const count = (colour: readonly [number, number, number]) => {
    let pixels = 0;
    for (let offset = 0; offset < data.length; offset += info.channels) {
      if (
        data[offset] === colour[0] &&
        data[offset + 1] === colour[1] &&
        data[offset + 2] === colour[2]
      ) {
        pixels += 1;
      }
    }
    return pixels;
  };
  const at = (x: number, y: number) => {
    const offset = (y * info.width + x) * info.channels;
    return [data[offset], data[offset + 1], data[offset + 2]];
  };
  return { count, at };
}

describe("root social image", () => {
  it("shows the headline and a test paper that stay readable as a thumbnail", async () => {
    const { count, at } = await renderPixels();
    const total = size.width * size.height;

    // The noon sky is the ground, the yellow timetable the one large shape.
    expect(count(SKY)).toBeGreaterThan(total * 0.35);
    expect(count(BOARD)).toBeGreaterThan(total * 0.08);
    // The headline alone sets tens of thousands of ink pixels.
    expect(count(INK)).toBeGreaterThan(15_000);
    // The paper runs off the bottom right corner.
    expect(at(8, 8)).toEqual([...SKY]);
    expect(at(8, size.height - 8)).toEqual([...SKY]);
    expect(at(size.width - 8, size.height - 8)).toEqual([...BOARD]);
  });

  it("renders the English card for the /en mirror with the same layout", async () => {
    const [de, en] = [await renderPixels("de"), await renderPixels("en")];
    expect(en.count(INK)).toBeGreaterThan(15_000);
    expect(en.count(INK)).not.toBe(de.count(INK));
    expect(en.count(BOARD)).toBe(de.count(BOARD));
  });

  it("renders on the Node runtime and ships its font with the function", () => {
    // No edge runtime export on the card or on its generated /en mirror: the
    // default Node runtime reads the font and the paper with readFile.
    expect("runtime" in route).toBe(false);
    expect("runtime" in englishRoute).toBe(false);
    expect(englishRoute.default).toBe(Image);
    // readFile(process.cwd() + ...) is invisible to the tracer, so both
    // locale routes list both files in outputFileTracingIncludes.
    const config = readFileSync(resolve(process.cwd(), "next.config.ts"), "utf8");
    for (const routeKey of ["/opengraph-image", "/en/opengraph-image"]) {
      expect(config).toContain(
        `"${routeKey}": ["./src/fonts/FamiljenGrotesk-SemiBold.ttf", "./public/lab/papers/fahrplan.png"]`,
      );
    }
  });

  it("keeps metadata aligned with the rendered subject", () => {
    expect(size).toEqual({ width: 1200, height: 630 });
    expect(contentType).toBe("image/png");
    expect(alt).toContain("Prüf deine KI an acht Alltagsaufgaben.");
    expect(alt).toContain("Test your AI on eight everyday tasks.");
    expect(alt).toContain("loehrning.ai");
  });
});
