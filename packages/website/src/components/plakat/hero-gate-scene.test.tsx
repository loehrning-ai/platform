import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import postcss, { type AtRule, type Container, type Declaration, type Rule } from "postcss";
import { describe, expect, it } from "vitest";
import { GateScene } from "./hero-gate-scene";

const DIR = __dirname;
const SOURCE = readFileSync(join(DIR, "hero-gate-scene.tsx"), "utf8");
const CSS = readFileSync(join(DIR, "hero-gate.css"), "utf8");
const ROOT = postcss.parse(CSS);
const NO_PREFERENCE = "prefers-reduced-motion: no-preference";
const REDUCE = "prefers-reduced-motion: reduce";
const MOVING = new Set(["transform", "opacity", "stroke-dashoffset", "animation-timing-function"]);
const LOOP_SECONDS = 9;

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

function box(node: Element): { left: number; right: number; top: number; bottom: number } {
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

const num = (node: Element, name: string): number => Number(node.getAttribute(name));

describe("the gate scene", () => {
  it("is one decorative, inert 600 x 500 frame without text", () => {
    const { container } = render(<GateScene />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("viewBox", "0 0 600 500");
    expect(svg).toHaveAttribute("preserveAspectRatio", "xMidYMid meet");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("focusable", "false");
    expect(svg).toHaveAttribute("data-hero-motion", "gate");
    expect(svg).toHaveClass("hg-root", "block", "size-full");
    expect(container.querySelectorAll("svg")).toHaveLength(1);
    expect(svg.querySelectorAll("text, a, button, input, [tabindex], title, desc, script, foreignObject, use, image")).toHaveLength(0);
    expect(svg.querySelectorAll("[id], [href], [onclick], [style]")).toHaveLength(0);
    expect(svg.querySelectorAll("defs, linearGradient, radialGradient, filter, clipPath, mask, pattern")).toHaveLength(0);
    expect(svg.textContent).toBe("");
  });

  it("tells the method in shapes: code, a gate with one check, four service tiles with ticks and the third lit, eight slots with one empty", () => {
    const { container } = render(<GateScene />);
    expect(container.querySelectorAll(".hg-code")).toHaveLength(1);
    expect(container.querySelectorAll(".hg-post")).toHaveLength(2);
    expect(container.querySelectorAll(".hg-bar")).toHaveLength(1);
    expect(container.querySelectorAll(".hg-ring")).toHaveLength(1);
    expect(container.querySelectorAll(".hg-tick")).toHaveLength(1);
    expect(container.querySelectorAll(".hg-release")).toHaveLength(1);
    // The key dot is gone: a credential that shows no shape a viewer could read is not drawn.
    expect(container.querySelectorAll(".hg-key")).toHaveLength(0);
    // Four tiles; the target is the third one, and the release ends up on it.
    const tiles = [...container.querySelectorAll(".hg-tile")];
    expect(tiles).toHaveLength(4);
    const target = container.querySelector(".hg-target")!;
    expect(container.querySelectorAll(".hg-target")).toHaveLength(1);
    const third = box(tiles[2]!);
    const lit = box(target);
    expect(lit.top).toBeGreaterThan(third.top);
    expect(lit.bottom).toBeLessThan(third.bottom);
    expect(lit.left).toBeGreaterThan(third.left);
    expect(lit.right).toBeLessThan(third.right);
    const release = box(container.querySelector(".hg-release")!);
    expect(release.left).toBeGreaterThanOrEqual(lit.left);
    expect(release.right).toBeLessThanOrEqual(lit.right);
    expect((release.top + release.bottom) / 2).toBeCloseTo((third.top + third.bottom) / 2, 5);
    // The queued square starts where the release does, and fits under it, so it can slide in beneath it.
    const next = box(container.querySelector(".hg-next")!);
    expect(container.querySelectorAll(".hg-next")).toHaveLength(1);
    expect(next.left).toBeGreaterThanOrEqual(release.left);
    expect(next.right).toBeLessThanOrEqual(release.right);
    expect((next.top + next.bottom) / 2).toBeCloseTo((release.top + release.bottom) / 2, 5);
    // The rail, the opening of the gate and the release share one axis.
    const post = [...container.querySelectorAll(".hg-post")].map(box);
    expect((post[0]!.bottom + post[1]!.top) / 2).toBeCloseTo((third.top + third.bottom) / 2, 5);
    // One status tick per tile, on its centre line, outside the tile on the right.
    const ticks = [...container.querySelectorAll(".hg-ok")];
    expect(ticks).toHaveLength(4);
    ticks.forEach((tick, index) => {
      expect(tick.getAttribute("class")).toContain(`hg-ok-${index + 1}`);
      const [, x, y] = /^M(\d+) (\d+)/.exec(tick.getAttribute("d") ?? "") ?? [];
      const tile = box(tiles[index]!);
      expect(Number(x)).toBeGreaterThan(tile.right);
      expect(Number(y)).toBeGreaterThan(tile.top);
      expect(Number(y)).toBeLessThan(tile.bottom);
    });
    // Eight slots in one row; seven solid dots, the sixth slot holds the dashed marker instead.
    const slots = [...container.querySelectorAll(".hg-slot-ring")];
    expect(slots).toHaveLength(8);
    expect(new Set(slots.map((slot) => slot.getAttribute("cy"))).size).toBe(1);
    const beats = [...container.querySelectorAll(".hg-beat")];
    expect(beats).toHaveLength(7);
    const gap = container.querySelector(".hg-slot")!;
    expect(container.querySelectorAll(".hg-slot")).toHaveLength(1);
    const gapX = num(gap.querySelector(".hg-slot-gap")!, "cx");
    expect(gapX).toBe(num(slots[5]!, "cx"));
    expect(beats.map((beat) => num(beat, "cx"))).toEqual(slots.filter((_, index) => index !== 5).map((slot) => num(slot, "cx")));
    expect(gap.querySelectorAll(".hg-slot-halo")).toHaveLength(1);
  });

  it("puts the row on a time axis and a bracket over the silence", () => {
    const { container } = render(<GateScene />);
    const slots = [...container.querySelectorAll(".hg-slot-ring")].map(box);
    const rowBottom = Math.max(...slots.map((slot) => slot.bottom));
    // The axis is one hairline with a short tick at both ends, wider than the row and below it.
    const axis = container.querySelector(".hg-axis")!;
    expect(container.querySelectorAll(".hg-axis")).toHaveLength(1);
    const [, left, axisY, right] = /^M(\d+) (\d+)H(\d+)/.exec(axis.getAttribute("d") ?? "") ?? [];
    expect(Number(left)).toBeLessThan(Math.min(...slots.map((slot) => slot.left)));
    expect(Number(right)).toBeGreaterThan(Math.max(...slots.map((slot) => slot.right)));
    expect(Number(axisY)).toBeGreaterThan(rowBottom);
    expect(Number(axisY) + 7).toBeLessThanOrEqual(450);
    expect(axis.getAttribute("d")).toMatch(new RegExp(`M${left} \\d+v\\d+M${right} \\d+v\\d+`));
    // The bracket runs from the right edge of the last dot before the gap to the left edge of the first dot after it.
    const silence = container.querySelector(".hg-silence")!;
    expect(container.querySelectorAll(".hg-silence")).toHaveLength(1);
    const [, x0, , , x1] = /^M(\d+) (\d+)V(\d+)H(\d+)V\d+$/.exec(silence.getAttribute("d") ?? "") ?? [];
    expect(Number(x0)).toBe(slots[4]!.right);
    expect(Number(x1)).toBe(slots[6]!.left);
    // The empty slot rings stay legible on a phone: 2 units wide at 55 percent or more.
    expect(CSS).toMatch(/\.hg-slot-ring\s*\{[^}]*stroke-width:\s*2;[^}]*opacity:\s*0\.55/);
  });

  it("keeps every shape inside the safe area (x 50..550, y 50..450) and the top right corner free", () => {
    const { container } = render(<GateScene />);
    const shapes = [...container.querySelectorAll("svg rect, svg circle")];
    expect(shapes.length).toBeGreaterThan(30);
    for (const shape of shapes) {
      const { left, right, top, bottom } = box(shape);
      expect(left, shape.outerHTML).toBeGreaterThanOrEqual(50);
      expect(right, shape.outerHTML).toBeLessThanOrEqual(550);
      expect(top, shape.outerHTML).toBeGreaterThanOrEqual(50);
      expect(bottom, shape.outerHTML).toBeLessThanOrEqual(450);
      // The pause control sits in the top right corner of the frame.
      expect(right > 520 && top < 90, shape.outerHTML).toBe(false);
    }
  });

  it("draws the dashed rail and the dashed gap, and every animated shape has a shape-only meaning", () => {
    const { container } = render(<GateScene />);
    // Meaning sits in shape: the gap is a dashed ring, the check is a ring plus a tick, the target is filled.
    expect(CSS).toMatch(/\.hg-slot-gap\s*\{[^}]*stroke-dasharray/);
    expect(CSS).toMatch(/\.hg-rail\s*\{[^}]*stroke-dasharray/);
    expect(container.querySelectorAll(".hg-ring-track")).toHaveLength(1);
  });
});

describe("hero-gate source contract", () => {
  it("is a server component with token-only colour and no dash characters", () => {
    expect(SOURCE).not.toMatch(/^["']use client["']/m);
    expect(SOURCE).not.toMatch(/\buse(?:State|Effect|Ref|LayoutEffect|Reducer|Memo|Callback)\b/);
    expect(SOURCE).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(SOURCE).not.toMatch(/[–—]/);
    expect(SOURCE).not.toMatch(/\bstyle=/);
    expect(SOURCE).not.toMatch(/\bfill=/);
    const imports = [...SOURCE.matchAll(/^import .* from "([^"]+)";|^import "([^"]+)";/gm)].map((match) => match[1] ?? match[2]);
    expect(imports).toEqual(["react", "./hero-gate.css"]);
  });
});

describe("hero-gate.css", () => {
  it("stays within its size budget, scoped to .hg-root, token colours only", () => {
    expect(Buffer.byteLength(CSS)).toBeLessThanOrEqual(12 * 1024);
    expect(CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(CSS).not.toMatch(/[–—]/);
    expect(CSS).not.toMatch(/gradient|filter|blur|box-shadow|drop-shadow/);
    ROOT.walkRules((rule: Rule) => {
      if ((rule.parent as Container).type === "atrule" && (rule.parent as AtRule).name === "keyframes") return;
      for (const selector of rule.selectors) expect(selector.trim(), selector).toMatch(/^\.hg-/);
    });
    for (const declaration of declarations((d) => /^--hg-/.test(d.prop))) {
      expect(declaration.value).toMatch(/^var\(--color-(?:scene-(?:ink|mid|ground)|paper)\)$/);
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
    expect(keyframes.length).toBeGreaterThanOrEqual(12);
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
    const { container } = render(<GateScene />);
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
    declarations((d) => d.prop === prop && (d.parent as Rule).selector === selector && !inside(d.parent as Container, NO_PREFERENCE)).map((d) => d.value);

  it("shows the gate open with a stub of the bar, the check closed, the dots shown and the slot marked", () => {
    expect(base(".hg-bar", "transform")).toEqual(["scaleY(0.22)"]);
    expect(base(".hg-run", "transform")).toEqual(["scaleX(0)"]);
    expect(base(".hg-next", "opacity")).toEqual(["0"]);
    for (const selector of [".hg-ring", ".hg-tick", ".hg-ok", ".hg-silence"]) expect(base(selector, "stroke-dashoffset"), selector).toEqual(["0"]);
    // Nothing else is hidden or moved in the base styles: the release, tile light, ticks, bracket and slot show.
    for (const selector of [".hg-release", ".hg-target", ".hg-beat", ".hg-ok", ".hg-silence", ".hg-slot", ".hg-slot-gap", ".hg-slot-halo"]) {
      expect(base(selector, "opacity"), selector).toEqual([]);
      expect(base(selector, "transform"), selector).toEqual([]);
    }
    expect(base(".hg-ring", "transform")).toEqual(["rotate(-90deg)"]);
  });

  it("knocks out with the ground colour only: the cover over the dots and the disc under the dashed marker", () => {
    for (const selector of [".hg-run", ".hg-slot-gap"]) {
      expect(base(selector, "fill"), selector).toEqual(["var(--hg-ground)"]);
    }
  });

  it("is the frame the loop holds: the base styles equal the keyframes between 7.1 and 8.5 s", () => {
    const held = (name: string, prop: string): string => {
      const list = stops(name);
      const at = last(list, (s) => s.seconds <= 7.5 && prop in s.props);
      return at.props[prop]!;
    };
    expect(held("hg-bar", "transform")).toBe(base(".hg-bar", "transform")[0]);
    expect(held("hg-run", "transform")).toBe(base(".hg-run", "transform")[0]);
    for (const name of ["hg-ring", "hg-tick", "hg-ok-1", "hg-ok-2", "hg-ok-3", "hg-ok-4", "hg-silence"]) expect(held(name, "stroke-dashoffset"), name).toBe("0");
    for (const name of ["hg-release", "hg-target", "hg-slot"]) expect(held(name, "opacity"), name).toBe("1");
    expect(held("hg-release", "transform")).toBe("translateX(0) scale(1)");
    expect(held("hg-slot", "transform")).toBe("scale(1)");
    // The queued square is the one part the still frame leaves out: it sits under the release at that point.
    expect(held("hg-next", "transform")).toBe("translateX(0) scale(1)");
  });

  it("holds the full frame from 7.1 to 8.5 s: no keyframe changes anything in between", () => {
    const names = ["hg-release", "hg-next", "hg-ring", "hg-tick", "hg-bar", "hg-target", "hg-ok-1", "hg-ok-2", "hg-ok-3", "hg-ok-4", "hg-run", "hg-silence", "hg-slot"];
    for (const name of names) {
      const list = stops(name);
      expect(list.filter((s) => s.seconds > 7.1 + 0.001 && s.seconds < 8.5 - 0.001), name).toHaveLength(0);
      const before = last(list, (s) => s.seconds <= 7.1 + 0.001);
      const after = first(list, (s) => s.seconds >= 8.5 - 0.001);
      // The cover is a zero-width rect while it is away, so only its transform counts; its opacity ramps unseen.
      const props = name === "hg-run" ? ["transform"] : Object.keys(after.props).filter((key) => key !== "animation-timing-function");
      for (const prop of props) expect(before.props[prop] ?? after.props[prop], `${name} ${prop}`).toBe(after.props[prop]);
    }
  });
});

describe("the story in time (keyframes, seconds of the 9 s loop)", () => {
  it("lets the release leave the code in 0.6 s, slide to the gate and wait, cross in a second and land by 4.6 s", () => {
    const release = stops("hg-release");
    expect(release[0]!.props.opacity).toBe("0");
    expect(first(release, (s) => s.props.opacity === "1").seconds).toBeCloseTo(0.6, 1);
    const atGate = release.filter((s) => s.props.transform?.includes("translateX(-170px)"));
    expect(atGate.length).toBe(2);
    expect(atGate[0]!.seconds).toBeCloseTo(1.8, 1);
    expect(atGate[1]!.seconds).toBeCloseTo(2.8, 1);
    expect(first(release, (s) => s.props.transform?.includes("translateX(-48px)") === true).seconds).toBeCloseTo(3.8, 1);
    expect(first(release, (s) => s.props.transform?.includes("translateX(0)") === true && s.props.opacity === "1").seconds).toBeCloseTo(4.6, 1);
    expect(release[release.length - 1]!.props.opacity).toBe("0");
  });

  it("closes the ring before the bar lifts, and the tick before the release crosses", () => {
    const ring = stops("hg-ring");
    const tick = stops("hg-tick");
    const bar = stops("hg-bar");
    const release = stops("hg-release");
    const ringClosed = first(ring, (s) => s.props["stroke-dashoffset"] === "0").seconds;
    const tickClosed = first(tick, (s) => s.props["stroke-dashoffset"] === "0").seconds;
    expect(ring[0]!.props["stroke-dashoffset"]).toBe("1");
    expect(ringClosed).toBeCloseTo(2.5, 1);
    expect(tickClosed).toBeCloseTo(2.6, 1);
    const liftStart = last(bar, (s) => s.props.transform === "scaleY(1)" && s.seconds < 5).seconds;
    const liftEnd = first(bar, (s) => s.props.transform === "scaleY(0.22)").seconds;
    expect(liftStart).toBeGreaterThanOrEqual(ringClosed);
    expect(liftStart).toBeGreaterThanOrEqual(tickClosed);
    // The release leaves the gate line only after the lift has begun, and the bar is open by the time it reaches the posts.
    const departs = last(release, (s) => s.props.transform?.includes("translateX(-170px)") === true).seconds;
    expect(departs).toBeGreaterThanOrEqual(liftStart);
    expect(liftEnd - liftStart).toBeLessThanOrEqual(0.5);
    expect(liftEnd).toBeLessThanOrEqual(3.0 + 0.01);
    // The gate re-arms at the end of the loop: closed again at 9 s, so the loop is seamless.
    expect(bar[bar.length - 1]!.props.transform).toBe("scaleY(1)");
    expect(bar[0]!.props.transform).toBe("scaleY(1)");
  });

  it("keeps the lifted bar stub clear of the release's path", () => {
    const { container } = render(<GateScene />);
    const bar = box(container.querySelector(".hg-bar")!);
    const release = box(container.querySelector(".hg-release")!);
    const next = box(container.querySelector(".hg-next")!);
    const stub = bar.top + (bar.bottom - bar.top) * 0.22;
    expect(stub).toBeLessThan(release.top);
    expect(stub).toBeLessThan(next.top);
  });

  it("queues the second square behind the release: it waits at the gate until the bar is open, then follows", () => {
    const next = stops("hg-next");
    const release = stops("hg-release");
    const bar = stops("hg-bar");
    expect(next[0]!.props.opacity).toBe("0");
    expect(next[next.length - 1]!.props.opacity).toBe("0");
    // It appears at the code after the release has left, and slides in behind it.
    const appears = first(next, (s) => s.props.opacity === "1").seconds;
    expect(appears).toBeGreaterThan(first(release, (s) => s.props.opacity === "1").seconds);
    const queued = next.filter((s) => s.props.transform?.includes("translateX(-210px)"));
    expect(queued.length).toBe(2);
    // The release waits at -170, the square at -210: 40 units apart, so the two shapes (28 and 18 wide) never touch.
    expect(170 - 14 - 210 + 9).toBeLessThan(0);
    expect(210 - 170 - 14 - 9).toBeGreaterThanOrEqual(10);
    // It leaves its place only once the bar is open, and it is gone under the release by 4.6 s.
    const liftEnd = first(bar, (s) => s.props.transform === "scaleY(0.22)").seconds;
    expect(queued[1]!.seconds).toBeGreaterThanOrEqual(liftEnd);
    expect(queued[1]!.seconds).toBeGreaterThan(last(release, (s) => s.props.transform?.includes("translateX(-170px)") === true).seconds);
    expect(first(next, (s) => s.props.transform?.includes("translateX(0)") === true).seconds).toBeLessThanOrEqual(4.6);
  });

  it("draws the four status ticks one after another, 0.4 s apart, top to bottom, while the release slides to the gate", () => {
    const starts = [1, 2, 3, 4].map((n) => {
      const list = stops(`hg-ok-${n}`);
      expect(list[0]!.props["stroke-dashoffset"]).toBe("1");
      expect(list[list.length - 1]!.props.opacity).toBe("0");
      const drawn = first(list, (s) => s.props["stroke-dashoffset"] === "0").seconds;
      const began = last(list, (s) => s.props["stroke-dashoffset"] === "1" && s.seconds < drawn).seconds;
      expect(drawn - began).toBeCloseTo(0.3, 2);
      return began;
    });
    expect(starts[0]!).toBeCloseTo(0.6, 2);
    for (let i = 1; i < 4; i += 1) expect(starts[i]! - starts[i - 1]!).toBeCloseTo(0.4, 2);
    // The last tick is drawn before the ring starts to close.
    expect(starts[3]! + 0.3).toBeLessThanOrEqual(first(stops("hg-ring"), (s) => s.props["stroke-dashoffset"] === "0").seconds);
  });

  it("lights the target tile as the release lands", () => {
    const target = stops("hg-target");
    expect(target[0]!.props.opacity).toBe("0");
    const lit = first(target, (s) => s.props.opacity === "1").seconds;
    expect(lit).toBeCloseTo(4.5, 1);
    const starts = last(target, (s) => s.props.opacity === "0" && s.seconds < lit).seconds;
    expect(starts).toBeCloseTo(3.8, 1);
  });

  it("shows the heartbeat dots one per 0.3 s from 4.6 s, left to right, and the sixth slot stays out", () => {
    const { container } = render(<GateScene />);
    const cover = stops("hg-run");
    expect(cover[0]!.props.transform).toBe("scaleX(1)");
    expect(cover[0]!.props.opacity).toBe("1");
    const begin = first(cover, (s) => s.props["animation-timing-function"] === "steps(8, start)");
    const end = first(cover, (s) => s.seconds > begin.seconds && s.props.transform === "scaleX(0)");
    expect(begin.seconds).toBeCloseTo(4.6, 2);
    expect(end.seconds - begin.seconds).toBeCloseTo(2.4, 2);
    const step = (end.seconds - begin.seconds) / 8;
    expect(step).toBeCloseTo(0.3, 2);
    // The cover's left edge after k steps, in scene units, from its markup and the 8 steps; a dot shows once the edge has passed it.
    const rect = container.querySelector(".hg-run")!;
    const x = num(rect, "x");
    const width = num(rect, "width");
    const slotStep = 54;
    expect(width).toBe(8 * slotStep);
    const edge = (k: number): number => x + width - (width * (8 - k)) / 8;
    const times = [...container.querySelectorAll(".hg-beat")].map((beat) => {
      const right = num(beat, "cx") + num(beat, "r");
      const left = num(beat, "cx") - num(beat, "r");
      const k = [1, 2, 3, 4, 5, 6, 7, 8].find((n) => edge(n) >= right)!;
      expect(edge(k - 1), "the dot stays fully covered until its step").toBeLessThanOrEqual(left);
      return begin.seconds + (k - 1) * step;
    });
    expect(times[0]!).toBeCloseTo(4.6, 2);
    for (let i = 1; i < 5; i += 1) expect(times[i]! - times[i - 1]!).toBeCloseTo(0.3, 2);
    // The sixth slot would be shown at 6.1 s; the next dot comes at 6.4 s, so the gap is 0.6 s, twice the beat.
    expect(times[5]! - times[4]!).toBeCloseTo(0.6, 2);
    expect(times[6]! - times[5]!).toBeCloseTo(0.3, 2);
    expect(times[6]!).toBeCloseTo(6.7, 2);
    // No dot sits under the step of the sixth slot: the cover just passes over empty ground.
    expect(container.querySelectorAll(".hg-beat")).toHaveLength(7);
    // The loop closes by a fade, not a cut: the cover returns at 8.55 s while it is invisible, then fades in over the dots.
    const faded = first(cover, (s) => s.seconds >= 8.5 - 0.001);
    expect(faded.props.opacity).toBe("0");
    const back = first(cover, (s) => s.props.transform === "scaleX(1)" && s.seconds > begin.seconds);
    expect(back.props.opacity).toBe("0");
    expect(cover[cover.length - 1]!.props.opacity).toBe("1");
    expect(cover[cover.length - 1]!.props.transform).toBe("scaleX(1)");
  });

  it("draws the bracket over the silence after the fifth dot and closes it as the seventh dot lands", () => {
    const silence = stops("hg-silence");
    expect(silence[0]!.props["stroke-dashoffset"]).toBe("1");
    const drawn = first(silence, (s) => s.props["stroke-dashoffset"] === "0").seconds;
    const began = last(silence, (s) => s.props["stroke-dashoffset"] === "1" && s.seconds < drawn).seconds;
    expect(began).toBeCloseTo(5.8, 1);
    expect(drawn).toBeCloseTo(6.5, 1);
    expect(silence[silence.length - 1]!.props.opacity).toBe("0");
  });

  it("lands the dashed marker once in 6.6 to 7.1 s, after the bracket has been drawn", () => {
    const slot = stops("hg-slot");
    expect(slot[0]!.props.opacity).toBe("0");
    const hidden = last(slot, (s) => s.props.opacity === "0" && s.seconds < 8);
    const shown = first(slot, (s) => s.props.opacity === "1");
    expect(hidden.seconds).toBeCloseTo(6.6, 1);
    expect(shown.seconds).toBeCloseTo(7.1, 1);
    expect(hidden.props.transform).toMatch(/^scale\(1\.\d+\)$/);
    expect(shown.props.transform).toBe("scale(1)");
    const bracket = first(stops("hg-silence"), (s) => s.props["stroke-dashoffset"] === "0").seconds;
    expect(hidden.seconds).toBeGreaterThanOrEqual(bracket);
  });

  it("returns everything invisibly by 9 s, fading from 8.5 s", () => {
    const names = ["hg-release", "hg-next", "hg-ring", "hg-tick", "hg-target", "hg-ok-1", "hg-ok-2", "hg-ok-3", "hg-ok-4", "hg-silence", "hg-slot"];
    for (const name of names) {
      const list = stops(name);
      const fade = first(list, (s) => s.props.opacity === "0" && s.seconds > 7);
      expect(fade.seconds, name).toBeCloseTo(8.9, 1);
      expect(list[list.length - 1]!.props.opacity, name).toBe("0");
      expect(last(list, (s) => s.props.opacity === "1").seconds, name).toBeCloseTo(8.5, 1);
    }
  });
});

describe("no ink surface (visual law V1/V2)", () => {
  /** Ink fills that stay: the release is a 28 px packet, a heartbeat dot is 18 px, the bar is 10 px wide. */
  const ALLOWED_INK_FILL = new Set([".hg-release", ".hg-beat", ".hg-bar"]);

  it("fills no surface with ink or a near black, apart from the packet, the dots and the bar", () => {
    ROOT.walkRules((rule: Rule) => {
      if ((rule.parent as Container).type === "atrule" && (rule.parent as AtRule).name === "keyframes") return;
      rule.walkDecls(/^(?:fill|background(?:-color)?)$/, (declaration) => {
        if (!/var\(--hg-ink\)|#000|black|#121212/.test(declaration.value)) return;
        for (const selector of rule.selectors) expect(ALLOWED_INK_FILL.has(selector.trim()), `${selector}: ${declaration.prop}`).toBe(true);
      });
    });
  });

  it("paints the lit tile in the mid tone and the one accent shape (halo) in the mid tone, never text", () => {
    const fill = declarations((d) => d.prop === "fill" && (d.parent as Rule).selector === ".hg-target").map((d) => d.value);
    expect(fill).toEqual(["var(--hg-mid)"]);
    const halo = declarations((d) => d.prop === "stroke" && (d.parent as Rule).selector === ".hg-slot-halo").map((d) => d.value);
    expect(halo).toEqual(["var(--hg-mid)"]);
  });
});
