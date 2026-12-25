/**
 * The Claude scene of W07: no scene while no take exists; with takes, every recording follows the format and the honesty
 * rules, belongs to its edition and names only prompts of the scene. The hashes against the kit live in
 * workshops/ursachen-mit-ki-finden/verify-recordings.mjs (it runs in kit-check.mjs); this test holds the page's side.
 */
import { describe, expect, it } from "vitest";
import { answerFromTimeline, validateRecording } from "@/features/workshops/demos/lib/claude-runs";
import { SCENE } from "./claude-runs";
import { REJECTED, TAKES } from "./measured";

describe("W07 Claude scene", () => {
  it("is null exactly when no take is accepted", () => {
    expect(SCENE === null).toBe(TAKES.length === 0);
    if (SCENE) expect(SCENE.recordings.map((recording) => recording.id).sort()).toEqual(TAKES.map((take) => take.id).sort());
  });

  it("holds only valid recordings that ended cleanly and are not edited", () => {
    for (const recording of SCENE?.recordings ?? []) {
      expect(validateRecording(recording), recording.id).toEqual([]);
      expect(recording.edited).toBe(false);
      expect(answerFromTimeline(recording.timeline)).toBe(recording.final_text);
    }
  });

  it("lists every recording under exactly one prompt of its own language and counts the rejected takes", () => {
    if (!SCENE) {
      expect(REJECTED).toEqual({});
      return;
    }
    const listed = SCENE.prompts.flatMap((prompt) => [...prompt.withSkill, ...prompt.withoutSkill]);
    expect(listed.sort()).toEqual(SCENE.recordings.map((recording) => recording.id).sort());
    for (const prompt of SCENE.prompts) {
      for (const id of [...prompt.withSkill, ...prompt.withoutSkill]) expect(id.startsWith(`${prompt.locale}-${prompt.id}-`)).toBe(true);
      expect(prompt.rejected ?? 0).toBe(REJECTED[`${prompt.locale}-${prompt.id}`] ?? 0);
    }
  });
});
