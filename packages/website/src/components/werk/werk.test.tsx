import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ArrowGlyph, cx, WERK_FONT_SIZES } from "./index";

describe("cx", () => {
  it("keeps a type token next to a text colour", () => {
    expect(cx("text-label text-muted-foreground")).toBe("text-label text-muted-foreground");
    expect(cx("text-caption", "text-label")).toBe("text-label");
    expect(cx("text-poster text-scene-ink")).toBe("text-poster text-scene-ink");
  });

  it("registers every @theme type step as a font size", () => {
    const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
    const theme = css.slice(css.indexOf("@theme {"), css.indexOf("@theme static"));
    const steps = [...theme.matchAll(/^\s*--text-([a-z0-9-]+?):/gm)]
      .map((match) => match[1])
      .filter((name) => !name.includes("--"));
    expect(steps.length).toBeGreaterThan(0);
    expect([...WERK_FONT_SIZES].sort()).toEqual([...steps].sort());
  });
});

describe("ArrowGlyph", () => {
  it("is decorative and takes the text colour", () => {
    const { container } = render(
      <>
        <ArrowGlyph />
        <ArrowGlyph direction="external" />
        <ArrowGlyph direction="down" />
      </>,
    );
    const arrows = [...container.querySelectorAll("svg")];
    expect(arrows.map((arrow) => arrow.getAttribute("data-arrow"))).toEqual(["right", "external", "down"]);
    for (const arrow of arrows) {
      expect(arrow).toHaveAttribute("aria-hidden", "true");
      expect(arrow).toHaveAttribute("stroke", "currentColor");
    }
    // Only the arrow that navigates moves on hover.
    expect(arrows[0]).toHaveClass("arrow-nudge");
    expect(arrows[1]).not.toHaveClass("arrow-nudge");
  });
});
