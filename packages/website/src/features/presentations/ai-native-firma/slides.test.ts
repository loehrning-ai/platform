import { describe, expect, it } from "vitest";

import { SCENES } from "@/features/courses/ai-native-firma/stage/scenes";

import { SLIDES } from "./slides";

describe("presentation: what it means to become AI native", () => {
  it("uses only pictures that exist in the scene of the presentation", () => {
    for (const { id, frames } of SLIDES) {
      expect(frames.length, id).toBeGreaterThan(0);
      for (const frame of frames) expect(SCENES.vortrag.frames[frame], `${id} ${frame}`).toBeDefined();
    }
  });

  it("has every text in both languages and without a dash", () => {
    const text = JSON.stringify(SLIDES);

    expect(text.match(/"de":/g)).toHaveLength(text.match(/"en":/g)!.length);
    expect(text).not.toMatch(/"(?:de|en)":"\s*"/);
    expect(text).not.toMatch(/[\u2013\u2014]/);
  });
});
