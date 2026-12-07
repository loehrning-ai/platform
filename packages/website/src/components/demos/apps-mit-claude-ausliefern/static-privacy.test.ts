/**
 * W08 static guards: what the visitor picks stays in the tab and is not stored at all (no browser storage, no network
 * call), no <details> hides content, no clock or randomness, the css stays inside .w08 and off the glass, the client
 * never loads the kit or the server-only copy (the server page hands it plain data), the copy names only slots the
 * demo fills, and the accent colour stays on what is flagged. The own scene keeps numbers only: no text field exists.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const here = path.join(process.cwd(), "src/components/demos/apps-mit-claude-ausliefern");
const lib = path.join(process.cwd(), "src/lib/demo-cases/apps-mit-claude-ausliefern");
const read = (dir: string) =>
  readdirSync(dir)
    .filter((name) => /\.(tsx?|css)$/.test(name) && !name.includes(".test."))
    .map((name) => ({ name, text: readFileSync(path.join(dir, name), "utf8") }));
const sources = [...read(here), ...read(lib)];
const client = read(here).filter(({ name }) => /^(demo|digest|scenes|scenes-run|dock-caption)\.tsx$|^fmt\.ts$/.test(name));

describe("W08 demo, static guards", () => {
  it("sends nothing anywhere", () => {
    for (const { name, text } of sources) expect(text, name).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|<form\b[^>]*action=/);
  });

  it("uses no browser storage, no clock and no randomness in the client files", () => {
    for (const { name, text } of sources) expect(text, name).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie/);
    for (const { name, text } of [...client, ...read(lib).filter(({ name }) => /^(model|csv)\.ts$/.test(name))]) expect(text, name).not.toMatch(/Date\.now|new Date\(\)|Math\.random|setInterval|performance\.now/);
  });

  it("has no text field: the own scene takes numbers from sliders and keeps no name", () => {
    for (const { name, text } of client) expect(text, name).not.toMatch(/<input\b|<textarea\b|contentEditable|\.value\b/);
  });

  it("keeps the kit and the server-only copy out of the client files", () => {
    expect(client.length).toBeGreaterThanOrEqual(5);
    for (const { name, text } of client) {
      const imports = [...text.matchAll(/^import (type )?[^;]*? from "([^"]+)";$/gm)];
      for (const match of imports) {
        const [, type, from] = match;
        if (/demo-cases\/apps-mit-claude-ausliefern\/(kit|copy)$/.test(from as string)) expect(type, `${name} imports a value from ${from}`).toBe("type ");
        expect(from, name).not.toMatch(/node:|claude-scenes|demo-takehome/);
      }
    }
  });

  it("uses no <details> and scopes every css rule under .w08", () => {
    for (const { name, text } of sources) expect(text, name).not.toMatch(/<details|<summary/);
    const css = readFileSync(path.join(here, "w08.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const selectors = [...css.matchAll(/(^|})\s*([^{}@]+)\{/g)].map((match) => (match[2] as string).trim()).filter((sel) => !/^(from|to|\d+%)$/.test(sel));
    expect(selectors.length).toBeGreaterThan(40);
    for (const selector of selectors) {
      for (const part of selector.split(",")) expect(part.trim(), part).toMatch(/^\.w08/);
    }
    expect(css).not.toMatch(/backdrop-filter|gradient/);
  });

  it("uses the accent colour only on what is flagged", () => {
    const css = readFileSync(path.join(here, "w08.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((match) => /ziegel/.test(match[2] as string) && !/^\s*\.w08\s*$/.test(match[1] as string));
    expect(rules.length).toBeGreaterThan(0);
    for (const match of rules) expect((match[1] as string).trim(), match[2]).toMatch(/\[data-flag\]/);
  });

  it("names only slots the demo fills", async () => {
    const { COPY } = await import("@/lib/demo-cases/apps-mit-claude-ausliefern/copy");
    const known = new Set(["account", "commit", "digest", "event", "factor", "fail", "file", "line", "matched", "misses", "n", "name", "names", "ok", "open", "path", "revision", "service", "silence", "size", "state", "status", "text", "time", "verdict", "who"]);
    const walk = (value: unknown, trail: string): void => {
      if (typeof value === "string") {
        for (const slot of value.matchAll(/\{(\w+)\}/g)) expect(known.has(slot[1] as string), `${trail}: {${slot[1]}}`).toBe(true);
      } else if (Array.isArray(value)) value.forEach((entry, index) => walk(entry, `${trail}[${index}]`));
      else if (value && typeof value === "object") for (const [key, entry] of Object.entries(value)) walk(entry, `${trail}.${key}`);
    };
    walk(COPY.de, "de");
    walk(COPY.en, "en");
  });
});
