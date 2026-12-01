import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import postcss, { type AtRule, type Container, type Declaration, type Rule } from "postcss";
import { describe, expect, it } from "vitest";
import { NODE, PLATES, ROOTS, RootsScene, SAG, SEAM_Y, SOURCES, STREAM_STEP, THREAD, TILE, TIPS } from "./hero-roots-scene";

const DIR = __dirname;
const SOURCE = readFileSync(join(DIR, "hero-roots-scene.tsx"), "utf8");
const CSS = readFileSync(join(DIR, "hero-roots.css"), "utf8");
const ROOT = postcss.parse(CSS);
const NO_PREFERENCE = "prefers-reduced-motion: no-preference";
const REDUCE = "prefers-reduced-motion: reduce";
const MOVING = new Set(["transform", "opacity", "stroke-dashoffset", "animation-timing-function"]);

function inside(node: Container | undefined, media: string): boolean {
  for (let parent = node; parent; parent = parent.parent as Container | undefined) {
    if (parent.type === "atrule" && (parent as AtRule).name === "media" && (parent as AtRule).params.includes(media)) return true;
  }
  return false;
}

function declarations(match: (declaration: Declaration) => boolean): Declaration[] {
  const found: Declaration[] = [];
  ROOT.walkDecls((declaration) => {
    if (match(declaration)) found.push(declaration);
  });
  return found;
}

/** Base (still frame) declarations of one selector: outside every media block and keyframe. */
function still(selector: string, prop: string): string[] {
  return declarations(
    (d) =>
      d.prop === prop &&
      (d.parent as Rule).type === "rule" &&
      (d.parent as Rule).selectors.map((s) => s.trim()).includes(selector) &&
      !inside(d.parent as Container, "prefers-reduced-motion"),
  ).map((d) => d.value);
}

/** Absolute points of a path that uses only M, L, H, V, C, S, Q and Z. */
function points(d: string): [number, number][] {
  expect(d, d).not.toMatch(/[a-y]/);
  const found: [number, number][] = [];
  let x = 0;
  let y = 0;
  for (const [, command, args] of d.matchAll(/([MLHVCSQZ])([^MLHVCSQZ]*)/g)) {
    const numbers = (args ?? "").trim() === "" ? [] : args!.trim().split(/[\s,]+/).map(Number);
    if (command === "H") for (const value of numbers) found.push([(x = value), y]);
    else if (command === "V") for (const value of numbers) found.push([x, (y = value)]);
    else for (let index = 0; index + 1 < numbers.length; index += 2) found.push([(x = numbers[index]!), (y = numbers[index + 1]!)]);
  }
  return found;
}

describe("the roots scene", () => {
  it("is one decorative, inert 600 x 500 frame without text, defs or use", () => {
    const { container } = render(<RootsScene />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("viewBox", "0 0 600 500");
    expect(svg).toHaveAttribute("preserveAspectRatio", "xMidYMid meet");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("focusable", "false");
    expect(svg).toHaveAttribute("data-hero-motion", "roots");
    expect(svg).toHaveClass("hr-root", "block", "size-full");
    expect(svg.querySelectorAll("text, a, button, input, [tabindex], title, desc, script, foreignObject, use, image")).toHaveLength(0);
    expect(svg.querySelectorAll("[id], [href], [onclick], [style], [fill], [stroke]")).toHaveLength(0);
    expect(svg.querySelectorAll("defs, linearGradient, radialGradient, filter, clipPath, mask, pattern, symbol")).toHaveLength(0);
    expect(svg.textContent).toBe("");
  });

  it("tells the method: five sources pour into one block, the left ground sags, five roots, one traced to the seam", () => {
    const { container } = render(<RootsScene />);
    // Five streams, five packet shapes, five source tiles; four of them fall quiet together.
    const streams = [...container.querySelectorAll(".hr-stream")];
    expect(streams).toHaveLength(5);
    expect(new Set(SOURCES.map((source) => source.shape)).size).toBe(5);
    expect(container.querySelectorAll(".hr-source .hr-tile")).toHaveLength(5);
    expect(container.querySelectorAll(".hr-source .hr-glyph")).toHaveLength(5);
    expect(container.querySelectorAll(".hr-quiet .hr-source")).toHaveLength(4);
    // The block: three plates of ground, the first one sags; four strata in the cut face.
    expect(container.querySelectorAll(".hr-plate")).toHaveLength(3);
    expect(container.querySelectorAll(".hr-sag")).toHaveLength(1);
    expect(container.querySelector(".hr-plate")).toHaveClass("hr-sag");
    expect(container.querySelectorAll(".hr-band")).toHaveLength(4);
    expect(container.querySelectorAll(".hr-hatch")).toHaveLength(4);
    expect(container.querySelectorAll(".hr-join .hr-hatch")).toHaveLength(2);
    expect(container.querySelectorAll(".hr-ghost")).toHaveLength(1);
    // Four suspects with hollow tips, one traced root, one filled node on one seam.
    expect(container.querySelectorAll(".hr-roots .hr-suspect")).toHaveLength(4);
    expect(container.querySelectorAll(".hr-roots .hr-tip")).toHaveLength(4);
    expect(container.querySelectorAll(".hr-thread")).toHaveLength(1);
    expect(container.querySelectorAll(".hr-node")).toHaveLength(1);
    expect(container.querySelectorAll(".hr-seam")).toHaveLength(1);
  });

  it("ends the traced root on the node, and the node on the seam between stratum 2 and stratum 3", () => {
    const thread = points(THREAD);
    expect(thread.at(-1)).toEqual([NODE[0], NODE[1]]);
    expect(NODE[1]).toBe(SEAM_Y);
    const { container } = render(<RootsScene />);
    const bands = [...container.querySelectorAll(".hr-band")];
    const second = bands[1]!;
    expect(Number(second.getAttribute("y")) + Number(second.getAttribute("height"))).toBe(SEAM_Y);
    expect(Number(bands[2]!.getAttribute("y"))).toBe(SEAM_Y);
    // Every root starts at the same head under the sagging plate; the thread too.
    const heads = [...ROOTS, THREAD].map((d) => points(d)[0]);
    expect(new Set(heads.map((head) => head!.join(" "))).size).toBe(1);
    const [left, right] = PLATES[0]!;
    expect(heads[0]![0]).toBeGreaterThan(80 + left);
    expect(heads[0]![0]).toBeLessThan(80 + right);
    // The suspects end on hollow tips, never on the seam.
    ROOTS.forEach((root, index) => expect(points(root).at(-1)).toEqual([...TIPS[index]!]));
    for (const tip of TIPS) expect(tip[1]).not.toBe(SEAM_Y);
  });

  it("keeps every shape inside the safe area and leaves the top-right corner free for the pause control", () => {
    const { container } = render(<RootsScene />);
    const boxes: [number, number, number, number][] = [];
    for (const rect of container.querySelectorAll("rect")) {
      const x = Number(rect.getAttribute("x"));
      const y = Number(rect.getAttribute("y"));
      boxes.push([x, y, x + Number(rect.getAttribute("width")), y + Number(rect.getAttribute("height"))]);
    }
    for (const circle of container.querySelectorAll("circle")) {
      const [cx, cy, r] = ["cx", "cy", "r"].map((name) => Number(circle.getAttribute(name))) as [number, number, number];
      boxes.push([cx - r, cy - r, cx + r, cy + r]);
    }
    for (const path of container.querySelectorAll(".hr-root > path:not(.hr-stream), .hr-block path:not(.hr-hatch), .hr-roots path")) {
      for (const [x, y] of points(path.getAttribute("d")!)) boxes.push([x, y, x, y]);
    }
    // The streams: lane plus half a packet, from the first packet to the last.
    for (const source of SOURCES) boxes.push([source.lane - 6, 110, source.lane + 6, 116 + 6 * STREAM_STEP + 6]);
    expect(boxes.length).toBeGreaterThan(40);
    for (const [x0, y0, x1, y1] of boxes) {
      expect(x0).toBeGreaterThanOrEqual(50);
      expect(y0).toBeGreaterThanOrEqual(50);
      expect(x1).toBeLessThanOrEqual(550);
      expect(y1).toBeLessThanOrEqual(450);
      // Pause control: about 53 units at a desktop stage, 74 on a phone, above the 25 unit crop.
      expect(x1 <= 500 || y0 >= 120, `${x0} ${y0} ${x1} ${y1}`).toBe(true);
    }
    // The tiles are as tall as the longest stream jump, so a hidden packet never shows above a tile.
    expect(TILE.size).toBeGreaterThanOrEqual(2 * STREAM_STEP);
  });

  it("stays within the SVG budget", () => {
    expect(Buffer.byteLength(renderToStaticMarkup(<RootsScene />))).toBeLessThanOrEqual(20 * 1024);
  });
});

describe("hero-roots source contract", () => {
  it("is a server component with token-only colour and no dash characters", () => {
    expect(SOURCE).not.toMatch(/^["']use client["']/m);
    expect(SOURCE).not.toMatch(/\buse(?:State|Effect|Ref|LayoutEffect|Reducer|Memo|Callback)\b/);
    expect(SOURCE).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(SOURCE).not.toMatch(/[–—]/);
    expect(SOURCE).not.toMatch(/\bstyle=/);
    expect(SOURCE).not.toMatch(/\bfill=/);
    const imports = [...SOURCE.matchAll(/^import .* from "([^"]+)";|^import "([^"]+)";/gm)].map((match) => match[1] ?? match[2]);
    expect(imports).toEqual(["react", "./hero-roots.css"]);
  });
});

describe("hero-roots.css", () => {
  it("stays within its size budget, scoped to .hr-root, token colours only", () => {
    expect(Buffer.byteLength(CSS)).toBeLessThanOrEqual(12 * 1024);
    expect(CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(CSS).not.toMatch(/[–—]/);
    expect(CSS).not.toMatch(/gradient|filter|blur|box-shadow|drop-shadow/);
    ROOT.walkRules((rule: Rule) => {
      if ((rule.parent as Container).type === "atrule" && (rule.parent as AtRule).name === "keyframes") return;
      for (const selector of rule.selectors) expect(selector.trim(), selector).toMatch(/^\.hr-/);
    });
    const tokens = declarations((d) => /^--hr-/.test(d.prop));
    expect(tokens).toHaveLength(4);
    for (const declaration of tokens) expect(declaration.value).toMatch(/^var\(--color-(?:scene-(?:ink|mid|ground)|paper)\)$/);
  });

  it("keeps every animation and keyframe under no-preference, with a reduce block that stops everything", () => {
    const moving = declarations((declaration) => /^(?:animation|transition)/.test(declaration.prop) && !inside(declaration.parent as Container, REDUCE));
    expect(moving.length).toBeGreaterThanOrEqual(10);
    for (const declaration of moving) expect(inside(declaration.parent as Container, NO_PREFERENCE)).toBe(true);
    const keyframes: AtRule[] = [];
    ROOT.walkAtRules("keyframes", (rule) => {
      keyframes.push(rule);
    });
    expect(keyframes.length).toBeGreaterThanOrEqual(10);
    for (const rule of keyframes) expect(inside(rule.parent as Container, NO_PREFERENCE), rule.params).toBe(true);
    const reduce: AtRule[] = [];
    ROOT.walkAtRules("media", (rule) => {
      if (rule.params.includes(REDUCE)) reduce.push(rule);
    });
    expect(reduce).toHaveLength(1);
    expect(reduce[0]!.toString()).toMatch(/animation:\s*none\s*!important/);
    expect(reduce[0]!.toString()).toMatch(/transition:\s*none\s*!important/);
  });

  it("loops on 9 seconds after one 0.6 second intro, with keyframe stops in order", () => {
    const loops = declarations((d) => d.prop === "animation" && inside(d.parent as Container, NO_PREFERENCE));
    const intro = loops.filter((d) => !/infinite/.test(d.value));
    expect(intro.map((d) => d.value)).toEqual([expect.stringMatching(/^hr-assemble 0\.6s .* both$/)]);
    for (const declaration of loops.filter((d) => /infinite/.test(d.value))) expect(declaration.value).toMatch(/^hr-[a-z0-9-]+ 9s linear infinite$/);
    ROOT.walkAtRules("keyframes", (rule) => {
      const stops = rule.nodes!.flatMap((node) => (node as Rule).selector.split(",").map((s) => s.trim()));
      const values = stops.map((stop) => (stop === "from" ? 0 : stop === "to" ? 100 : Number.parseFloat(stop)));
      for (let index = 1; index < values.length; index += 1) expect(values[index]!, rule.params).toBeGreaterThanOrEqual(values[index - 1]!);
      expect(values.at(-1), rule.params).toBe(100);
    });
  });

  it("moves only transform, opacity and stroke-dashoffset, on at most 16 elements, without will-change beyond 4", () => {
    ROOT.walkAtRules("keyframes", (rule) => {
      rule.walkDecls((declaration) => {
        expect(MOVING.has(declaration.prop), `${rule.params}: ${declaration.prop}`).toBe(true);
      });
    });
    const animated = new Set<string>();
    ROOT.walkRules((rule) => {
      if (rule.some((node) => node.type === "decl" && node.prop === "animation") && inside(rule, NO_PREFERENCE)) {
        for (const selector of rule.selectors) animated.add(selector.trim());
      }
    });
    const { container } = render(<RootsScene />);
    const nodes = [...container.querySelectorAll("svg *")].filter((node) => [...animated].some((selector) => node.matches(selector)));
    expect(nodes.length).toBeGreaterThanOrEqual(11);
    expect(nodes.length).toBeLessThanOrEqual(16);
    expect(declarations((d) => d.prop === "will-change").length).toBeLessThanOrEqual(4);
  });

  it("moves every stream by whole packet steps, so the restart of a stream is invisible", () => {
    ROOT.walkAtRules("keyframes", (rule) => {
      if (!/^hr-stream-\d$/.test(rule.params)) return;
      rule.walkDecls("transform", (declaration) => {
        const shift = Number(/translateY\((-?\d+(?:\.\d+)?)(?:px)?\)/.exec(declaration.value)![1]);
        expect(Math.abs(shift) % STREAM_STEP, `${rule.params}: ${declaration.value}`).toBe(0);
      });
    });
  });

  it("draws the finished story as the still frame: sag, suspects, thread, node, seam, four quiet streams", () => {
    expect(still(".hr-sag", "transform")).toEqual([`translateY(${SAG}px)`]);
    expect(still(".hr-quiet", "opacity")).toEqual(["0.3"]);
    for (const index of [2, 3, 4, 5]) expect(declarations((d) => d.prop === "opacity" && (d.parent as Rule).selector?.includes(`.hr-stream-${index}`) && !inside(d.parent as Container, "prefers-reduced-motion")).map((d) => d.value)).toEqual(["0.26"]);
    expect(still(".hr-stream-1", "opacity")).toEqual([]);
    // Nothing of the story is hidden, unscaled or undrawn outside the motion block.
    for (const selector of [".hr-thread", ".hr-node", ".hr-seam", ".hr-roots", ".hr-suspect", ".hr-tip", ".hr-ghost"]) {
      for (const value of still(selector, "opacity")) expect(Number(value), selector).toBeGreaterThanOrEqual(0.6);
      expect(still(selector, "transform"), selector).toEqual([]);
      expect(still(selector, "stroke-dashoffset"), selector).toEqual([]);
    }
  });

  it("keeps the accent for the cause: only the traced root, the node and the seam use the mid colour", () => {
    const users = new Set<string>();
    ROOT.walkDecls((declaration) => {
      if (declaration.value.includes("var(--hr-mid)")) for (const selector of (declaration.parent as Rule).selectors) users.add(selector.trim());
    });
    expect([...users].sort()).toEqual([".hr-node", ".hr-seam", ".hr-thread"]);
  });

  it("fills no surface with ink: only packets and dots, and the two side faces as a light shade", () => {
    const allowed = new Map([
      [".hr-stream", 1],
      [".hr-hatch-1", 1],
      [".hr-face-side", 0.1],
      [".hr-plate-side", 0.1],
    ]);
    ROOT.walkRules((rule: Rule) => {
      if ((rule.parent as Container).type === "atrule" && (rule.parent as AtRule).name === "keyframes") return;
      rule.walkDecls("fill", (declaration) => {
        if (!declaration.value.includes("var(--hr-ink)")) return;
        for (const selector of rule.selectors) {
          expect(allowed.has(selector.trim()), selector).toBe(true);
          const opacity = rule.nodes.find((node) => node.type === "decl" && node.prop === "fill-opacity") as Declaration | undefined;
          expect(Number(opacity?.value ?? 1), selector).toBeLessThanOrEqual(allowed.get(selector.trim())!);
        }
      });
    });
  });
});
