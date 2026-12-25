import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_SLUGS } from "@/features/workshops/catalog/demos";
import { compileAllCss, sample } from "@/features/workshops/demos/lib/demo-tiles/motion";
import { MAX_STORY_MS, type TileMotion } from "@/features/workshops/demos/lib/demo-tiles/types";
import { DemoTileStage } from "./demo-tile-stage";
import { TILES } from "./tiles";

const WEBSITE = join(__dirname, "../../../../../..");
const GENERATED = readFileSync(join(__dirname, "tile-scenes.css"), "utf8");
const HAND_CSS = readFileSync(join(__dirname, "demo-tile.css"), "utf8");
const HAND_RULES = HAND_CSS.replace(/\/\*[\s\S]*?\*\//g, "");

async function motionOf(slug: string): Promise<TileMotion> {
  return (await import(`../../../${slug}/demo/tile-motion.ts`)).MOTION as TileMotion;
}

describe("hub tile scenes", () => {
  it("commits the css the tracks compile to (run `bun run demo-tiles:generate`)", async () => {
    const scenes = await Promise.all(
      DEMO_SLUGS.map(async (slug, index) => ({ scene: `w0${index + 1}`, motion: await motionOf(slug) })),
    );
    expect(GENERATED).toBe(compileAllCss(scenes));
  });

  it("holds the still frame equal to the end frame, in the motion budget, on allowed properties", async () => {
    for (const slug of DEMO_SLUGS) {
      const motion = await motionOf(slug);
      expect(motion.storyMs, slug).toBeLessThanOrEqual(MAX_STORY_MS);
      for (const track of motion.tracks) {
        const last = track.keys[track.keys.length - 1];
        expect(sample(track, 1), `${slug}/${track.id}/${track.prop}`).toBe(last?.[1]);
        expect(["tx", "ty", "sx", "sy", "o", "dash"]).toContain(track.prop);
        expect(track.keys[0]?.[0], `${slug}/${track.id}`).toBe(0);
        const times = track.keys.map((key) => key[0]);
        expect(times, `${slug}/${track.id}`).toEqual([...times].sort((a, b) => a - b));
      }
    }
  });

  it("generates css with nothing but transform-like properties, no gradient, filter or colour", () => {
    expect(GENERATED).not.toMatch(/gradient|filter|blur|box-shadow|#[0-9a-f]{3,8}\b|rgb\(|transition/i);
    const properties = new Set(
      [...GENERATED.matchAll(/(?:^|[{;]\s*)([a-z-]+)\s*:/gm)].map((match) => match[1]),
    );
    for (const property of properties) {
      expect(
        [
          "translate", "scale", "opacity", "stroke-dashoffset", "transform-box", "transform-origin",
          "animation-name", "animation-duration", "animation-timing-function", "animation-fill-mode",
          "animation-play-state", "animation-delay", "--tile-t",
        ],
        `property ${property}`,
      ).toContain(property);
    }
    // Every animation rule and keyframe sits in the no-preference, screen-only query.
    const outside = GENERATED.replace(/@media screen and \(prefers-reduced-motion: no-preference\) \{[\s\S]*?\n\}/g, "");
    expect(outside).not.toMatch(/@keyframes|animation/);
  });

  it("draws every track target and no text but figures, in both languages, within the size budget", async () => {
    let total = "";
    for (const slug of DEMO_SLUGS) {
      const Tile = TILES[slug];
      const motion = await motionOf(slug);
      for (const locale of ["de", "en"] as const) {
        const markup = renderToStaticMarkup(<Tile locale={locale} />);
        total += markup;
        expect(markup, slug).toContain('aria-hidden="true"');
        expect(markup, slug).toContain('viewBox="0 0 400 300"');
        for (const id of new Set(motion.tracks.map((track) => track.id))) {
          expect(markup, `${slug} draws ${id}`).toContain(`data-t="${id}"`);
        }
        const texts = [...markup.matchAll(/<text\b[^>]*>/g)].map((match) => match[0]);
        for (const tag of texts) expect(tag, slug).toContain("dt-fig");
        expect(markup, slug).not.toMatch(/gradient|filter|<animate|<style|#[0-9a-f]{6}\b/i);
        expect(markup.length, `${slug} ${locale}`).toBeLessThan(3600);
        // Reduced motion hook for a demo hero that mounts the same tile.
        expect(renderToStaticMarkup(<Tile locale={locale} reducedMotion />)).toContain("data-reduced");
      }
    }
    expect(gzipSync(total + GENERATED + HAND_CSS).length).toBeLessThan(12 * 1024);
  });

  it("formats the figures for the language", () => {
    const Tile = TILES["ki-prognosen-einschaetzen"];
    // W01: the hook, the tool's claim against "same as last week" with the same formula.
    const de = renderToStaticMarkup(<Tile locale="de" />);
    const en = renderToStaticMarkup(<Tile locale="en" />);
    expect(de).toContain(">94,2\u00a0%<");
    expect(de).toContain(">92,6\u00a0%<");
    expect(en).toContain(">94.2\u00a0%<");
    expect(en).toContain(">92.6\u00a0%<");
    expect(de).not.toContain(">748<");
  });
});

describe("hub styles", () => {
  it("draws the pictures without filter, gradient, rounded frame or motion of their own", () => {
    expect(HAND_RULES).not.toMatch(/filter:|gradient|border-radius|box-shadow|transition|@keyframes/);
    // A picture that waits for the viewport stays blank in print and in a full-page screenshot.
    expect(HAND_RULES).not.toMatch(/content-visibility/);
    expect(HAND_RULES).toMatch(/\.dt-svg\[data-reduced\] \[data-t\]/);
  });

  it("never lets the hub import a demo component or its css", () => {
    const page = readFileSync(join(WEBSITE, "src/app/demos/page.tsx"), "utf8");
    expect(page).not.toMatch(/features\/workshops\/[a-z0-9-]+\/(?:demo|case)[\/\"]|workshops\/demos\/components\/(?!hub\/)[a-z-]+\//);
  });
});

describe("DemoTileStage", () => {
  let reduce = false;
  let fine = true;

  beforeEach(() => {
    reduce = false;
    fine = true;
    vi.useFakeTimers();
    window.matchMedia = vi.fn((query: string) => ({
      get matches() {
        return query.includes("reduce") ? reduce : fine;
      },
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })) as unknown as typeof window.matchMedia;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function renderList() {
    const { container } = render(
      <DemoTileStage label="Demos" className="grid">
        <li data-dt-tile="" className="dt-item" data-scene="w01">
          <a href="/x">one</a>
        </li>
        <li data-dt-tile="" className="dt-item" data-scene="w02">
          <a href="/y">two</a>
        </li>
      </DemoTileStage>,
    );
    return { container, tiles: Array.from(container.querySelectorAll<HTMLElement>("[data-dt-tile]")) as [HTMLElement, HTMLElement] };
  }

  it("shows the end frame until a mouse rests on a picture, then plays that one", () => {
    const { container, tiles } = renderList();
    expect(container.querySelector(".is-armed, .is-playing")).toBeNull();
    fireEvent.pointerOver(tiles[0].firstElementChild as Element);
    expect(tiles[0]).not.toHaveClass("is-playing");
    act(() => vi.advanceTimersByTime(200));
    expect(tiles[0]).toHaveClass("is-armed", "is-playing");
    expect(tiles[1]).not.toHaveClass("is-playing");
  });

  it("plays nothing for a pointer that only passes over", () => {
    const { container, tiles } = renderList();
    fireEvent.pointerOver(tiles[0]);
    act(() => vi.advanceTimersByTime(60));
    fireEvent.pointerLeave(tiles[0].parentElement as Element);
    act(() => vi.advanceTimersByTime(500));
    expect(container.querySelector(".is-playing")).toBeNull();
  });

  it("leaves the end frame alone on a touch screen and with reduced motion", () => {
    fine = false;
    const { container, tiles } = renderList();
    fireEvent.pointerOver(tiles[0]);
    act(() => vi.advanceTimersByTime(200));
    fine = true;
    reduce = true;
    fireEvent.pointerOver(tiles[1]);
    act(() => vi.advanceTimersByTime(200));
    expect(container.querySelector(".is-armed, .is-playing")).toBeNull();
  });

  it("returns to the end frame before printing", () => {
    const { container, tiles } = renderList();
    fireEvent.pointerOver(tiles[0]);
    act(() => vi.advanceTimersByTime(200));
    expect(tiles[0]).toHaveClass("is-playing");
    fireEvent(window, new Event("beforeprint"));
    expect(container.querySelector(".is-armed, .is-playing")).toBeNull();
  });
});
