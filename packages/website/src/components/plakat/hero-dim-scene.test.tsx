import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import postcss, { type AtRule, type Container, type Declaration, type Rule } from "postcss";
import { describe, expect, it } from "vitest";
import { DimScene } from "./hero-dim-scene";

const DIR = __dirname;
const SOURCE = readFileSync(join(DIR, "hero-dim-scene.tsx"), "utf8");
const CSS = readFileSync(join(DIR, "hero-dim.css"), "utf8");
const ROOT = postcss.parse(CSS);
const NO_PREFERENCE = "prefers-reduced-motion: no-preference";
const REDUCE = "prefers-reduced-motion: reduce";
const MOVING = new Set(["transform", "opacity", "stroke-dashoffset", "animation-timing-function"]);
const LOOP_SECONDS = 9;
/** The full frame holds from the arc being drawn until everything returns. */
const HOLD = { from: 7.2, to: 8.5 } as const;
const NAMES = [
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `hd9-dots-${n}`),
  "hd9-cost",
  "hd9-saved",
  "hd9-ring",
  "hd9-core",
  "hd9-cut",
  "hd9-wait",
  "hd9-gone",
  "hd9-back",
];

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

type Stop = { readonly seconds: number; readonly props: Readonly<Record<string, string>> };

/** One keyframes block as stops in seconds (percentage of the 9 s loop) with their declarations. */
function stops(name: string): Stop[] {
  const found: Stop[] = [];
  ROOT.walkAtRules("keyframes", (rule) => {
    if (rule.params !== name) return;
    rule.walkRules((stop) => {
      const props: Record<string, string> = {};
      stop.walkDecls((declaration) => {
        props[declaration.prop] = declaration.value;
      });
      for (const label of stop.selectors) found.push({ seconds: (Number.parseFloat(label) / 100) * LOOP_SECONDS, props });
    });
  });
  expect(found.length, name).toBeGreaterThan(1);
  return found.sort((a, b) => a.seconds - b.seconds);
}

const first = (list: readonly Stop[], match: (stop: Stop) => boolean): Stop => {
  const stop = list.find(match);
  expect(stop).toBeDefined();
  return stop as Stop;
};
const last = (list: readonly Stop[], match: (stop: Stop) => boolean): Stop => {
  const stop = [...list].reverse().find(match);
  expect(stop).toBeDefined();
  return stop as Stop;
};

/** When a change starts and ends: the last stop with the old value before the first stop with the new one. */
function change(name: string, prop: string, to: string, after = 0): { start: number; end: number } {
  const list = stops(name);
  const end = first(list, (s) => s.seconds > after && s.props[prop] === to).seconds;
  const start = last(list, (s) => s.seconds < end && s.props[prop] !== undefined && s.props[prop] !== to).seconds;
  return { start, end };
}

type Box = { left: number; right: number; top: number; bottom: number };
function box(node: Element): Box {
  if (node.tagName === "circle") {
    const cx = Number(node.getAttribute("cx"));
    const cy = Number(node.getAttribute("cy"));
    const r = Number(node.getAttribute("r"));
    return { left: cx - r, right: cx + r, top: cy - r, bottom: cy + r };
  }
  const x = Number(node.getAttribute("x"));
  const y = Number(node.getAttribute("y"));
  return { left: x, right: x + Number(node.getAttribute("width")), top: y, bottom: y + Number(node.getAttribute("height")) };
}
const centre = (b: Box): number => (b.left + b.right) / 2;
const height = (node: Element): number => Number(node.getAttribute("height"));

/** Start and end point of a path that opens with an absolute M and ends its first subpath on an absolute C. */
function ends(d: string): { from: [number, number]; to: [number, number] } {
  const [, x0, y0] = /^M([\d.]+) ([\d.]+)/.exec(d) ?? [];
  const curve = /C[\d. ]+? ([\d.]+) ([\d.]+)(?:M|$)/.exec(d);
  return { from: [Number(x0), Number(y0)], to: [Number(curve?.[1]), Number(curve?.[2])] };
}

function scene() {
  const { container } = render(<DimScene />);
  const blocks = [...container.querySelectorAll(".hd9-block")];
  const ghost = container.querySelector(".hd9-ghost")!;
  const columns = [...blocks, ghost].map(box).sort((a, b) => a.left - b.left);
  const gone = columns.findIndex((b) => b.left === box(ghost).left);
  const dots = [...container.querySelectorAll(".hd9-dots")];
  return { container, blocks, ghost, columns, gone, dots };
}

describe("the dim scene", () => {
  it("is one decorative, inert 600 x 500 frame without text", () => {
    const { container } = render(<DimScene />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("viewBox", "0 0 600 500");
    expect(svg).toHaveAttribute("preserveAspectRatio", "xMidYMid meet");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("focusable", "false");
    expect(svg).toHaveAttribute("data-hero-motion", "dim");
    expect(svg).toHaveClass("hd9-root", "block", "size-full");
    expect(container.querySelectorAll("svg")).toHaveLength(1);
    expect(svg.querySelectorAll("text, a, button, input, [tabindex], title, desc, script, foreignObject, use, image")).toHaveLength(0);
    expect(svg.querySelectorAll("[id], [href], [onclick], [style]")).toHaveLength(0);
    expect(svg.querySelectorAll("defs, linearGradient, radialGradient, filter, clipPath, mask, pattern")).toHaveLength(0);
    expect(svg.textContent).toBe("");
    expect(Buffer.byteLength(svg.outerHTML)).toBeLessThanOrEqual(20 * 1024);
  });

  it("draws eight app blocks in one row: seven solid, the stopped one as a dashed outline under its own block", () => {
    const { container, blocks, ghost, columns, gone } = scene();
    expect(blocks).toHaveLength(7);
    expect(container.querySelectorAll(".hd9-ghost")).toHaveLength(1);
    expect(columns).toHaveLength(8);
    expect(new Set(columns.map((b) => b.top)).size).toBe(1);
    expect(new Set(columns.map((b) => b.right - b.left)).size).toBe(1);
    const steps = columns.slice(1).map((b, i) => b.left - columns[i]!.left);
    expect(new Set(steps).size).toBe(1);
    // Not at either edge, so the eye finds it among its neighbours.
    expect(gone).toBeGreaterThan(0);
    expect(gone).toBeLessThan(7);
    // The block that leaves sits exactly on its outline: a hollow core and a solid shell.
    const shell = container.querySelector(".hd9-gone .hd9-shell")!;
    const core = container.querySelector(".hd9-gone .hd9-core")!;
    expect(container.querySelectorAll(".hd9-gone")).toHaveLength(1);
    expect(box(shell)).toEqual(box(ghost));
    expect(box(core)).toEqual(box(ghost));
    expect(CSS).toMatch(/\.hd9-ghost\s*\{[^}]*stroke-dasharray/);
  });

  it("gives every block its dots inside it, the busiest nine and the stopped one a single dot", () => {
    const { dots, columns, gone } = scene();
    expect(dots).toHaveLength(8);
    const counts = dots.map((group, index) => {
      expect(group.getAttribute("class")).toContain(`hd9-dots-${index + 1}`);
      const circles = [...group.querySelectorAll("circle")];
      for (const circle of circles) {
        const b = box(circle);
        expect(b.left).toBeGreaterThan(columns[index]!.left);
        expect(b.right).toBeLessThan(columns[index]!.right);
        expect(b.top).toBeGreaterThan(columns[index]!.top);
        expect(b.bottom).toBeLessThan(columns[index]!.bottom);
      }
      return circles.length;
    });
    expect(Math.max(...counts)).toBe(9);
    expect(counts[gone]).toBe(1);
    expect(counts.every((count) => count >= 1)).toBe(true);
  });

  it("puts a cost bar under each block on one axis; the stopped block's bar is almost as tall as the busiest one's", () => {
    const { container, columns, gone, dots } = scene();
    const bars = [...container.querySelectorAll(".hd9-bar")];
    const cost = container.querySelector(".hd9-cost")!;
    expect(bars).toHaveLength(7);
    expect(container.querySelectorAll(".hd9-cost")).toHaveLength(1);
    const all = [...bars, cost].sort((a, b) => box(a).left - box(b).left);
    all.forEach((bar, index) => {
      expect(centre(box(bar))).toBeCloseTo(centre(columns[index]!), 5);
      expect(box(bar).top).toBeGreaterThan(columns[index]!.bottom);
    });
    expect(new Set(all.map((bar) => box(bar).bottom)).size).toBe(1);
    expect(all[gone]).toBe(cost);
    const counts = dots.map((group) => group.querySelectorAll("circle").length);
    const busiest = counts.indexOf(Math.max(...counts));
    const tallest = Math.max(...all.map(height));
    expect(height(all[busiest]!)).toBe(tallest);
    const ratio = height(cost) / tallest;
    expect(ratio).toBeGreaterThanOrEqual(0.7);
    expect(ratio).toBeLessThan(0.9);
    // Other blocks with a single dot cost almost nothing: the stopped one is the odd one out.
    counts.forEach((count, index) => {
      if (count === 1 && index !== gone) expect(height(all[index]!)).toBeLessThan(tallest * 0.1);
    });
    const axis = container.querySelector(".hd9-axis")!;
    const [, ax0, ay, ax1] = /^M([\d.]+) ([\d.]+)H([\d.]+)$/.exec(axis.getAttribute("d") ?? "") ?? [];
    expect(Number(ay)).toBeGreaterThanOrEqual(box(cost).bottom);
    expect(Number(ax0)).toBeLessThan(columns[0]!.left);
    expect(Number(ax1)).toBeGreaterThan(columns[7]!.right);
  });

  it("keeps a dashed outline of the stopped block's cost bar under the accent bar, so the still frame remembers what it cost", () => {
    const { container } = render(<DimScene />);
    const cost = container.querySelector(".hd9-cost")!;
    const outline = container.querySelector(".hd9-ghost-bar")!;
    expect(container.querySelectorAll(".hd9-ghost-bar")).toHaveLength(1);
    for (const name of ["x", "y", "width", "height"]) expect(outline.getAttribute(name), name).toBe(cost.getAttribute(name));
    // Drawn first, so the rising bar covers it; never animated, so the cap of 16 animated elements holds.
    expect(outline.compareDocumentPosition(cost) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(CSS).toMatch(/\.hd9-ghost-bar,\s*\.hd9-ghost\s*\{[^}]*stroke-dasharray/);
    expect(declarations((d) => d.prop === "animation" && (d.parent as Rule).selector.includes("hd9-ghost-bar"))).toHaveLength(0);
  });

  it("keeps the smallest parts legible when the scene is scaled to about 0.6 on a phone: the card, its tick, the DNS lines, the arc", () => {
    const { container } = render(<DimScene />);
    const card = container.querySelector(".hd9-card")!;
    expect(Number(card.getAttribute("width"))).toBeGreaterThanOrEqual(28);
    expect(Number(card.getAttribute("height"))).toBeGreaterThanOrEqual(34);
    const stroke = (selector: string): number => {
      const found = declarations(
        (d) => d.prop === "stroke-width" && (d.parent as Rule).selectors.map((s) => s.trim()).includes(selector) && !inside(d.parent as Container, NO_PREFERENCE),
      );
      expect(found, selector).toHaveLength(1);
      return Number.parseFloat(found[0]!.value);
    };
    expect(stroke(".hd9-link")).toBeGreaterThanOrEqual(2.2);
    // The line that retracts is the stopped block's own: it keeps the weight of its neighbours.
    expect(stroke(".hd9-cut")).toBe(stroke(".hd9-link"));
    expect(stroke(".hd9-saved")).toBeGreaterThanOrEqual(3);
    expect(stroke(".hd9-back")).toBeGreaterThanOrEqual(5);
  });

  it("links the DNS dot to the feet of the columns with a name; each of them has a monitor ring, the stopped one included", () => {
    const { container, columns, gone } = scene();
    const dns = container.querySelector(".hd9-dns")!;
    expect(container.querySelectorAll(".hd9-dns")).toHaveLength(1);
    const dot = box(dns);
    const links = [...container.querySelectorAll(".hd9-link")];
    const cut = container.querySelector(".hd9-cut")!;
    expect(container.querySelectorAll(".hd9-cut")).toHaveLength(1);
    expect(cut.getAttribute("pathLength")).toBe("1");
    const named = [...links, cut].map((path) => {
      const { from, to } = ends(path.getAttribute("d") ?? "");
      expect(from[0]).toBe(centre(dot));
      expect(from[1]).toBe(dot.top);
      const column = columns.findIndex((b) => centre(b) === to[0]);
      expect(column).toBeGreaterThanOrEqual(0);
      expect(to[1]).toBeGreaterThan(Number(container.querySelector(".hd9-cost")!.getAttribute("y")));
      return column;
    });
    expect(named.at(-1)).toBe(gone);
    expect(new Set(named).size).toBe(named.length);
    expect(named.length).toBeGreaterThanOrEqual(4);
    expect(named.length).toBeLessThan(8);
    // A monitor ring on a stem over each named column: four stay, one lifts off.
    const probes = [...container.querySelectorAll(".hd9-probe circle")];
    const ring = container.querySelector(".hd9-ring circle")!;
    expect(probes).toHaveLength(links.length);
    expect(container.querySelectorAll(".hd9-ring")).toHaveLength(1);
    const ringed = [...probes, ring].map((circle) => columns.findIndex((b) => centre(b) === Number(circle.getAttribute("cx"))));
    expect(new Set(ringed)).toEqual(new Set(named));
    for (const circle of [...probes, ring]) expect(box(circle).bottom).toBeLessThan(columns[0]!.top);
  });

  it("keeps the saved card beside the DNS dot and the wait ring around it", () => {
    const { container } = scene();
    const dot = box(container.querySelector(".hd9-dns")!);
    const card = box(container.querySelector(".hd9-card")!);
    expect(container.querySelectorAll(".hd9-card")).toHaveLength(1);
    expect(card.top).toBeLessThan(dot.bottom);
    expect(card.bottom).toBeGreaterThan(dot.top);
    expect(dot.left - card.right).toBeGreaterThan(16);
    expect(dot.left - card.right).toBeLessThan(48);
    const tick = container.querySelector(".hd9-saved")!;
    const [, tx, ty] = /^M([\d.]+) ([\d.]+)/.exec(tick.getAttribute("d") ?? "") ?? [];
    expect(Number(tx)).toBeGreaterThan(card.left);
    expect(Number(tx)).toBeLessThan(card.right);
    expect(Number(ty)).toBeGreaterThan(card.top);
    expect(Number(ty)).toBeLessThan(card.bottom);
    const wait = container.querySelector(".hd9-wait")!;
    expect(Number(wait.getAttribute("cx"))).toBe(centre(dot));
    expect(Number(wait.getAttribute("r"))).toBeGreaterThan((dot.right - dot.left) / 2 + 4);
  });

  it("ends the arc of the way back just above the dashed outline, inside its width", () => {
    const { container, ghost } = scene();
    const back = container.querySelector(".hd9-back")!;
    expect(container.querySelectorAll(".hd9-back")).toHaveLength(1);
    const outline = box(ghost);
    const { from, to } = ends(back.getAttribute("d") ?? "");
    expect(to[0]).toBeGreaterThan(outline.left);
    expect(to[0]).toBeLessThan(outline.right);
    expect(to[1]).toBeLessThan(outline.top);
    expect(outline.top - to[1]).toBeLessThanOrEqual(10);
    expect(from[1]).toBeLessThan(to[1]);
    expect(from[1]).toBeGreaterThanOrEqual(50);
  });

  it("keeps every shape inside the safe area (x 50..550, y 50..450) and the top right corner free", () => {
    const { container } = render(<DimScene />);
    const shapes = [...container.querySelectorAll("svg rect, svg circle")];
    expect(shapes.length).toBeGreaterThan(50);
    // Absolute points of every path (M and C pairs, H and V lines); relative l steps are short and follow a checked point.
    const points: [number, number][] = [];
    for (const path of container.querySelectorAll("svg path")) {
      let at: [number, number] = [0, 0];
      for (const [, command, args] of (path.getAttribute("d") ?? "").matchAll(/([MCHVl])([^A-Za-z]*)/g)) {
        const values = (args!.match(/-?[\d.]+/g) ?? []).map(Number);
        if (command === "M" || command === "C") {
          for (let i = 0; i + 1 < values.length; i += 2) points.push((at = [values[i]!, values[i + 1]!]));
        } else if (command === "H") points.push((at = [values[0]!, at[1]]));
        else if (command === "V") points.push((at = [at[0], values[0]!]));
        else for (let i = 0; i + 1 < values.length; i += 2) points.push((at = [at[0] + values[i]!, at[1] + values[i + 1]!]));
      }
    }
    expect(points.length).toBeGreaterThan(30);
    for (const shape of shapes) {
      const { left, right, top, bottom } = box(shape);
      expect(left, shape.outerHTML).toBeGreaterThanOrEqual(50);
      expect(right, shape.outerHTML).toBeLessThanOrEqual(550);
      expect(top, shape.outerHTML).toBeGreaterThanOrEqual(50);
      expect(bottom, shape.outerHTML).toBeLessThanOrEqual(450);
      // The pause control sits in the top right corner of the frame.
      expect(right > 520 && top < 90, shape.outerHTML).toBe(false);
    }
    for (const [x, y] of points) {
      expect(x).toBeGreaterThanOrEqual(50);
      expect(x).toBeLessThanOrEqual(550);
      expect(y).toBeGreaterThanOrEqual(50);
      expect(y).toBeLessThanOrEqual(450);
      expect(x > 520 && y < 90, `${x} ${y}`).toBe(false);
    }
    // The block lifts up and to the right by 18 and 46: it stays inside the frame and clear of the corner.
    const shell = box(container.querySelector(".hd9-shell")!);
    expect(shell.top - 46).toBeGreaterThanOrEqual(50);
    expect(shell.right + 18).toBeLessThanOrEqual(520);
  });
});

describe("hero-dim source contract", () => {
  it("is a server component with token-only colour and no dash characters", () => {
    expect(SOURCE).not.toMatch(/^["']use client["']/m);
    expect(SOURCE).not.toMatch(/\buse(?:State|Effect|Ref|LayoutEffect|Reducer|Memo|Callback)\b/);
    expect(SOURCE).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(SOURCE).not.toMatch(/[\u2013\u2014]/);
    expect(SOURCE).not.toMatch(/\bstyle=/);
    expect(SOURCE).not.toMatch(/\bfill=/);
    const imports = [...SOURCE.matchAll(/^import .* from "([^"]+)";|^import "([^"]+)";/gm)].map((match) => match[1] ?? match[2]);
    expect(imports).toEqual(["react", "./hero-dim.css"]);
  });
});

describe("hero-dim.css", () => {
  it("stays within its size budget, scoped to .hd9-root, token colours only", () => {
    expect(Buffer.byteLength(CSS)).toBeLessThanOrEqual(12 * 1024);
    expect(CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(CSS).not.toMatch(/[\u2013\u2014]/);
    expect(CSS).not.toMatch(/gradient|filter|blur|box-shadow|drop-shadow/);
    ROOT.walkRules((rule: Rule) => {
      if ((rule.parent as Container).type === "atrule" && (rule.parent as AtRule).name === "keyframes") return;
      for (const selector of rule.selectors) expect(selector.trim(), selector).toMatch(/^\.hd9-/);
    });
    for (const declaration of declarations((d) => /^--hd9-/.test(d.prop))) {
      expect(declaration.value).toMatch(/^var\(--color-(?:scene-(?:ink|mid|ground)|paper)\)$/);
    }
    for (const declaration of declarations((d) => /^(?:fill|stroke)$/.test(d.prop))) {
      expect(declaration.value, declaration.toString()).toMatch(/^(?:none|var\(--hd9-(?:ink|mid|ground|paper)\))$/);
    }
  });

  it("keeps every animation and keyframe under no-preference, with a reduce block that stops everything", () => {
    const moving = declarations((declaration) => /^(?:animation|transition)/.test(declaration.prop) && !inside(declaration.parent as Container, REDUCE));
    expect(moving.length).toBeGreaterThanOrEqual(12);
    for (const declaration of moving) expect(inside(declaration.parent as Container, NO_PREFERENCE)).toBe(true);
    const keyframes: AtRule[] = [];
    ROOT.walkAtRules("keyframes", (rule) => {
      keyframes.push(rule);
    });
    expect(keyframes.map((rule) => rule.params).sort()).toEqual([...NAMES].sort());
    for (const rule of keyframes) expect(inside(rule.parent as Container, NO_PREFERENCE), rule.params).toBe(true);
    const reduce: AtRule[] = [];
    ROOT.walkAtRules("media", (rule) => {
      if (rule.params.includes(REDUCE)) reduce.push(rule);
    });
    expect(reduce).toHaveLength(1);
    expect(reduce[0]!.toString()).toMatch(/animation:\s*none\s*!important/);
    expect(reduce[0]!.toString()).toMatch(/transition:\s*none\s*!important/);
  });

  it("moves only transform, opacity and stroke-dashoffset, on 12 to 16 elements, in a 9 s loop", () => {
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
    for (const declaration of declarations((d) => d.prop === "animation" && !inside(d.parent as Container, REDUCE))) expect(declaration.value).toMatch(/\b9s linear infinite$/);
    const { container } = render(<DimScene />);
    const nodes = [...container.querySelectorAll("svg *")].filter((node) => [...animated].some((selector) => node.matches(selector)));
    expect(nodes.length).toBeGreaterThanOrEqual(12);
    expect(nodes.length).toBeLessThanOrEqual(16);
    expect(declarations((d) => d.prop === "will-change").length).toBeLessThanOrEqual(4);
    // Every keyframe percentage falls on a 0.05 s step of the loop.
    ROOT.walkAtRules("keyframes", (rule) => {
      rule.walkRules((stop) => {
        for (const label of stop.selectors) {
          const steps = (Number.parseFloat(label) / 100) * LOOP_SECONDS * 20;
          expect(Math.abs(steps - Math.round(steps)), `${rule.params} ${label}`).toBeLessThan(0.02);
        }
      });
    });
  });
});

describe("the still frame (base styles, reduced motion and the pause control)", () => {
  const base = (selector: string, prop: string): string[] =>
    declarations((d) => d.prop === prop && (d.parent as Rule).selector.split(",").map((s) => s.trim()).includes(selector) && !inside(d.parent as Container, NO_PREFERENCE)).map((d) => d.value);

  it("shows seven blocks with their dots, the dashed outline with the arc, no line from it, the tick on the card", () => {
    // Gone: the stopped block, its core, its dot, its ring, its cost bar, its line, the wait ring.
    expect(base(".hd9-gone", "opacity")).toEqual(["0"]);
    expect(base(".hd9-core", "opacity")).toEqual(["0"]);
    expect(base(".hd9-dots-6", "opacity")).toEqual(["0"]);
    expect(base(".hd9-ring", "opacity")).toEqual(["0"]);
    expect(base(".hd9-cost", "transform")).toEqual(["scaleY(0)"]);
    expect(base(".hd9-cut", "opacity")).toEqual(["0"]);
    expect(base(".hd9-cut", "stroke-dashoffset")).toEqual(["1"]);
    expect(base(".hd9-wait", "opacity")).toEqual(["0"]);
    // Shown: the tick and the arc fully drawn; the other dot groups, the outline and the card untouched.
    for (const selector of [".hd9-saved", ".hd9-back"]) expect(base(selector, "stroke-dashoffset"), selector).toEqual(["0"]);
    for (const selector of [".hd9-saved", ".hd9-back", ".hd9-dots", ".hd9-ghost", ".hd9-card", ".hd9-block", ".hd9-dns"]) {
      expect(base(selector, "transform"), selector).toEqual([]);
    }
    for (const selector of [".hd9-saved", ".hd9-back", ".hd9-dots", ".hd9-card", ".hd9-block", ".hd9-dns"]) {
      expect(base(selector, "opacity"), selector).toEqual([]);
    }
  });

  it("is the frame the loop holds: the base styles equal the keyframes from 7.2 to 8.5 s", () => {
    const held = (name: string, prop: string): string => last(stops(name), (s) => s.seconds <= 7.5 && prop in s.props).props[prop]!;
    for (const n of [1, 2, 3, 4, 5, 7, 8]) {
      expect(held(`hd9-dots-${n}`, "opacity")).toBe("1");
      expect(held(`hd9-dots-${n}`, "transform")).toBe("translateY(0)");
    }
    expect(held("hd9-dots-6", "opacity")).toBe(base(".hd9-dots-6", "opacity")[0]);
    expect(held("hd9-cost", "transform")).toBe(base(".hd9-cost", "transform")[0]);
    for (const name of ["hd9-ring", "hd9-core", "hd9-cut", "hd9-wait", "hd9-gone"]) {
      const selector = `.${name}`;
      expect(held(name, "opacity"), name).toBe(base(selector, "opacity")[0]);
    }
    expect(held("hd9-cut", "stroke-dashoffset")).toBe("1");
    for (const name of ["hd9-saved", "hd9-back"]) {
      expect(held(name, "stroke-dashoffset"), name).toBe("0");
      expect(held(name, "opacity"), name).toBe("1");
    }
  });

  it("holds the full frame from 7.2 to 8.5 s: no keyframe changes anything in between", () => {
    for (const name of NAMES) {
      const list = stops(name);
      expect(list.filter((s) => s.seconds > HOLD.from + 0.001 && s.seconds < HOLD.to - 0.001), name).toHaveLength(0);
      const before = last(list, (s) => s.seconds <= HOLD.from + 0.001);
      const after = first(list, (s) => s.seconds >= HOLD.to - 0.001);
      for (const prop of Object.keys(after.props).filter((key) => key !== "animation-timing-function")) {
        expect(before.props[prop], `${name} ${prop}`).toBe(after.props[prop]);
      }
    }
  });
});

describe("the story in time (keyframes, seconds of the 9 s loop, the order of the decommissioning)", () => {
  it("lets the dot groups flow in left to right, one every 0.15 s, from above, and all land by 1.8 s", () => {
    const starts = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
      const list = stops(`hd9-dots-${n}`);
      expect(list[0]!.props.opacity).toBe("0");
      expect(list[0]!.props.transform).toMatch(/^translateY\(-\d+px\)$/);
      const landed = change(`hd9-dots-${n}`, "opacity", "1");
      expect(landed.end - landed.start).toBeCloseTo(0.5, 2);
      expect(first(list, (s) => s.seconds === landed.end).props.transform).toBe("translateY(0)");
      expect(landed.end).toBeLessThanOrEqual(1.8);
      return landed.start;
    });
    expect(starts[0]!).toBeCloseTo(0.2, 2);
    for (let i = 1; i < 8; i += 1) expect(starts[i]! - starts[i - 1]!).toBeCloseTo(0.15, 2);
  });

  it("raises the accent cost bar after every dot has landed", () => {
    const rise = change("hd9-cost", "transform", "scaleY(1)");
    expect(stops("hd9-cost")[0]!.props.transform).toBe("scaleY(0)");
    expect(rise.start).toBeGreaterThanOrEqual(1.75);
    expect(rise.end - rise.start).toBeLessThanOrEqual(0.7);
  });

  it("saves the value, then lifts the monitor, then pauses: the dot leaves and the block hollows while the bar stays", () => {
    const saved = change("hd9-saved", "stroke-dashoffset", "0");
    const ring = change("hd9-ring", "opacity", "0");
    const dot = change("hd9-dots-6", "opacity", "0", 2);
    const core = change("hd9-core", "opacity", "0");
    const rise = change("hd9-cost", "transform", "scaleY(1)");
    expect(saved.start).toBeGreaterThanOrEqual(rise.end);
    expect(ring.start).toBeGreaterThanOrEqual(saved.end);
    expect(first(stops("hd9-ring"), (s) => s.seconds === ring.end).props.transform).toMatch(/^translateY\(-\d+px\)$/);
    expect(dot.start).toBeGreaterThanOrEqual(ring.end);
    expect(core.start).toBe(dot.start);
    // A pause barely lowers the bill: the bar is still full when the block is hollow.
    const drop = change("hd9-cost", "transform", "scaleY(0)", rise.end);
    expect(drop.start).toBeGreaterThan(core.end);
  });

  it("retracts the DNS line after the pause, waits one ring around the DNS dot, and only then deletes", () => {
    const core = change("hd9-core", "opacity", "0");
    const cut = change("hd9-cut", "stroke-dashoffset", "1");
    const wait = change("hd9-wait", "stroke-dashoffset", "0");
    const lift = change("hd9-gone", "opacity", "0");
    const drop = change("hd9-cost", "transform", "scaleY(0)", 3);
    expect(cut.start).toBeGreaterThanOrEqual(core.end);
    expect(wait.start).toBeGreaterThanOrEqual(cut.end);
    expect(wait.end - wait.start).toBeGreaterThanOrEqual(0.6);
    expect(lift.start).toBeGreaterThanOrEqual(wait.end);
    expect(drop.start).toBe(lift.start);
    expect(first(stops("hd9-gone"), (s) => s.seconds === lift.end).props.transform).toMatch(/^translate\(\d+px, -\d+px\)$/);
    // The wait ring is a moment, not a state: it fades once it has closed.
    expect(change("hd9-wait", "opacity", "0").start).toBeGreaterThanOrEqual(wait.end);
  });

  it("draws the arc of the way back once the block is gone, before the hold", () => {
    const lift = change("hd9-gone", "opacity", "0");
    const back = change("hd9-back", "stroke-dashoffset", "0");
    expect(stops("hd9-back")[0]!.props["stroke-dashoffset"]).toBe("1");
    expect(back.start).toBeGreaterThanOrEqual(lift.end);
    expect(back.end).toBeLessThanOrEqual(HOLD.from + 0.001);
  });

  it("returns everything by 9 s, fading from 8.5 s, so the loop starts with the eighth block whole", () => {
    for (const name of ["hd9-ring", "hd9-core", "hd9-cut", "hd9-gone"]) {
      const list = stops(name);
      expect(list[list.length - 1]!.props.opacity, name).toBe("1");
      expect(first(list, (s) => s.seconds >= HOLD.to - 0.001 && s.props.opacity === "1").seconds, name).toBeCloseTo(8.9, 2);
    }
    for (const name of ["hd9-saved", "hd9-back", ...[1, 2, 3, 4, 5, 7, 8].map((n) => `hd9-dots-${n}`)]) {
      const list = stops(name);
      expect(list[list.length - 1]!.props.opacity, name).toBe("0");
      expect(first(list, (s) => s.seconds > HOLD.to - 0.001 && s.props.opacity === "0").seconds, name).toBeCloseTo(8.9, 2);
    }
    expect(stops("hd9-cut").at(-1)!.props["stroke-dashoffset"]).toBe("0");
    expect(stops("hd9-gone").at(-1)!.props.transform).toBe("translate(0, 0)");
  });
});

describe("no ink surface (visual law V1/V2) and one accent", () => {
  /** Ink fills that stay: the dots are 10 px packets, the DNS dot 14 px. */
  const ALLOWED_INK_FILL = new Set([".hd9-dots", ".hd9-dns"]);

  it("fills no surface with ink or a near black, apart from the dots", () => {
    ROOT.walkRules((rule: Rule) => {
      if ((rule.parent as Container).type === "atrule" && (rule.parent as AtRule).name === "keyframes") return;
      rule.walkDecls(/^(?:fill|background(?:-color)?)$/, (declaration) => {
        if (!/var\(--hd9-ink\)|#000|black|#121212/.test(declaration.value)) return;
        for (const selector of rule.selectors) expect(ALLOWED_INK_FILL.has(selector.trim()), `${selector}: ${declaration.prop}`).toBe(true);
      });
    });
  });

  it("uses the mid tone on two shapes only, never at the same time: the cost bar, then the arc of the way back", () => {
    const mid = declarations((d) => d.value === "var(--hd9-mid)" && !inside(d.parent as Container, NO_PREFERENCE)).map((d) => `${(d.parent as Rule).selector} ${d.prop}`);
    expect(mid.sort()).toEqual([".hd9-back stroke", ".hd9-cost fill"]);
    const gone = change("hd9-cost", "transform", "scaleY(0)", 3).end;
    expect(change("hd9-back", "stroke-dashoffset", "0").start).toBeGreaterThanOrEqual(gone);
  });
});
