import { describe, it, expect } from "vitest";
import { AI_NATIVE_URL } from "./content";

describe("ai-native content", () => {
  it("points at the free landing route", () => {
    expect(AI_NATIVE_URL).toBe("/ai-native");
  });
});
