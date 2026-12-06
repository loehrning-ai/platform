// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { kitFile } from "../../../../scripts/workshop08/deck-src/data.mjs";

/**
 * Every prompt of the Workshop 08 deck is the prompt of the built kit zip, byte for byte: five live slides (step 1 to 5)
 * and five appendix pages show prompts/step1.md to prompts/step5.md of their edition's zip, in the window (data-prompt-part
 * "full") with the file name beside it. No slide shows a prompt the kit does not have, none shortens one, none lives in two
 * versions. A change in the kit changes the deck by `node scripts/workshop08/deck-src/build.mjs`; this test reads the built pages.
 */

const root = resolve(process.cwd(), "public", "workshops", "apps-mit-claude-ausliefern");
const STEPS = ["step1", "step2", "step3", "step4", "step5"];

describe.each([
  { lang: "de" as const, file: "slides.html" },
  { lang: "en" as const, file: "en/slides.html" },
])("W08 deck prompts, $lang edition", ({ lang, file }) => {
  const doc = new DOMParser().parseFromString(readFileSync(resolve(root, file), "utf8"), "text/html");
  const prompts = Array.from(doc.querySelectorAll("[data-prompt]"));

  it("shows ten prompt cards: one on each live slide and one on each step appendix page, nothing else", () => {
    expect(prompts.map((p) => p.closest("section")?.id)).toEqual([...STEPS, ...STEPS.map((s) => `a-${s}`)].sort((a, b) => (doc.getElementById(a)!.compareDocumentPosition(doc.getElementById(b)!) & 4 ? -1 : 1)));
    expect(doc.querySelectorAll(".prompt-body").length).toBe(10);
  });

  it.each(STEPS)("shows %s exactly as the kit zip has it, with its file name", (step) => {
    const name = `prompts/${step}.md`;
    const kit = (kitFile(lang, name) as string).replace(/\n$/, "");
    expect(kit.length).toBeGreaterThan(200);
    for (const id of [step, `a-${step}`]) {
      const card = doc.getElementById(id)?.querySelector(`[data-prompt="${name}"]`);
      expect(card, id).not.toBeNull();
      expect(card?.getAttribute("data-prompt-part")).toBe("full");
      expect(card?.textContent, id).toBe(kit);
      const window = card?.closest(".cw, .w8-prompt, section");
      expect(Array.from(window?.querySelectorAll("[data-prompt-file]") ?? []).map((n) => (n.textContent ?? "").trim())).toContain(name);
    }
  });

  it("shows no prompt of its own beyond the kit's: no 'Prompt' card without a data-prompt", () => {
    for (const p of prompts) expect(p.getAttribute("data-prompt")).toMatch(/^prompts\/step[1-5]\.md$/);
    expect(doc.querySelectorAll(".prompt-body:not([data-prompt])").length).toBe(0);
  });
});
