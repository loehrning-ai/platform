/**
 * W07 static guards: what the visitor picks stays in the tab and is not stored at all (no browser storage, no
 * network call), no <details> hides content, no clock or randomness, the css stays inside .w07 and off the
 * glass, the client never loads the kit (the server page hands it plain data), the copy names only slots the
 * demo fills, and the accent colour stays on the cause.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const here = path.join(process.cwd(), "src/features/workshops/ursachen-mit-ki-finden/demo");
const lib = path.join(process.cwd(), "src/features/workshops/ursachen-mit-ki-finden/case");
const read = (dir: string) =>
  readdirSync(dir)
    .filter((name) => /\.(tsx?|css)$/.test(name) && !name.includes(".test."))
    .map((name) => ({ name, text: readFileSync(path.join(dir, name), "utf8") }));
const sources = [...read(here), ...read(lib)];
const client = read(here).filter(({ name }) => /^(demo|panels|digest|scenes|section|glyphs|dock-caption|morning-check)\.tsx$|^(fmt|geometry|claim|morning)\.ts$/.test(name));

describe("W07 demo, static guards", () => {
  it("sends nothing anywhere", () => {
    for (const { name, text } of sources) expect(text, name).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|<form\b[^>]*action=/);
  });

  it("uses no browser storage, no clock and no randomness in the client files", () => {
    for (const { name, text } of sources) expect(text, name).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie/);
    for (const { name, text } of client) expect(text, name).not.toMatch(/Date\.now|new Date\(\)|Math\.random|setInterval|performance\.now/);
  });

  it("keeps the kit and the server-only copy out of the client files", () => {
    expect(client.length).toBeGreaterThan(6);
    for (const { name, text } of client) {
      const imports = [...text.matchAll(/^import (type )?[^;]*? from "([^"]+)";$/gm)];
      for (const match of imports) {
        const [, type, from] = match;
        if (/ursachen-mit-ki-finden\/case\/(kit|copy)$/.test(from as string)) expect(type, `${name} imports a value from ${from}`).toBe("type ");
        expect(from, name).not.toMatch(/node:|claude-scenes|demo-takehome/);
      }
    }
  });

  it("uses no <details> and scopes every css rule under .w07", () => {
    for (const { name, text } of sources) expect(text, name).not.toMatch(/<details|<summary/);
    const css = readFileSync(path.join(here, "w07.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const selectors = [...css.matchAll(/(^|})\s*([^{}@]+)\{/g)].map((match) => (match[2] as string).trim()).filter((sel) => !/^(from|to|\d+%)$/.test(sel));
    expect(selectors.length).toBeGreaterThan(40);
    for (const selector of selectors) {
      for (const part of selector.split(",")) expect(part.trim(), part).toMatch(/^\.w07/);
    }
    expect(css).not.toMatch(/backdrop-filter|gradient/);
  });

  it("uses the accent colour only on the cause", () => {
    const css = readFileSync(path.join(here, "w07.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((match) => /koralle/.test(match[2] as string) && !/^\s*\.w07\s*$/.test(match[1] as string));
    for (const match of rules) expect((match[1] as string).trim(), match[2]).toMatch(/root|supported|readout\[data-snapped\]/);
  });

  it("names only slots the demo fills", async () => {
    const { COPY } = await import("@/features/workshops/ursachen-mit-ki-finden/case/copy");
    const known = new Set(["n", "pct", "short", "rows", "date", "layer", "low", "drop", "base", "after", "entries", "first", "nl", "share", "light", "lost", "carts", "stockout", "ticket", "heavy", "pts", "before", "daysBefore", "daysAfter", "passBefore", "passAfter", "min", "max", "service", "days", "cost", "oldService", "oldDays", "change", "a", "b", "c", "sources", "country", "text", "size", "subject", "tables", "table", "code", "segments", "segment", "fresh", "total", "parts", "unsure", "missing", "alerts"]);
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
