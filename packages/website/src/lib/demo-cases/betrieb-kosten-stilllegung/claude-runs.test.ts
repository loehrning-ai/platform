/**
 * The Claude scene of W09: no scene while no take exists; with takes, every recording follows the format and the honesty
 * rules, belongs to its edition and its step, names the skill of its edition, and names only prompts of the scene. The
 * hashes against the kit live in scripts/workshop09/verify-recordings.mjs (it runs in kit-check.mjs); this test holds the
 * page's side.
 */
import { describe, expect, it } from "vitest";
import { answerFromTimeline, validateRecording } from "@/lib/claude-runs";
import { SCENE } from "./claude-runs";
import { RECORDING_IDS, REJECTED, TAKES } from "./measured";

describe("W09 Claude scene", () => {
  it("is null exactly when no take is accepted", () => {
    expect(SCENE === null).toBe(TAKES.length === 0);
    if (SCENE) expect(SCENE.recordings.map((recording) => recording.id).sort()).toEqual(TAKES.map((take) => take.id).sort());
  });

  it("holds only valid recordings that ended cleanly, are not edited and name the skill of their edition", () => {
    for (const recording of SCENE?.recordings ?? []) {
      expect(validateRecording(recording), recording.id).toEqual([]);
      expect(recording.edited).toBe(false);
      expect(recording.skill_name, recording.id).toBe(recording.locale === "de" ? "stilllegung-pruefen" : "decommission-check");
      expect(answerFromTimeline(recording.timeline)).toBe(recording.final_text);
      expect(RECORDING_IDS).toContain(recording.prompt_id);
    }
  });

  it("lists every recording under exactly one prompt of its own language and step and counts the rejected takes", () => {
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
