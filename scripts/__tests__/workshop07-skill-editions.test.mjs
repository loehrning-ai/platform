import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildKit, kitFacts, sha256 } from "../workshop07/kit-lib.mjs";

test("each learner kit names the actual skill archive and hashes the matching authored skill", () => {
  const names = { en: "root-cause-check", de: "ursachen-pruefen" };
  const builds = Object.keys(names).map((edition) => buildKit(edition));
  const facts = JSON.parse(kitFacts(builds));
  for (const { edition, entries } of builds) {
    const skill = names[edition];
    const source = readFileSync(new URL(`../../packages/website/content/skills/${skill}/SKILL.md`, import.meta.url));
    const methods = new TextDecoder().decode(entries.get("METHODS.md"));
    assert.ok(source.toString("utf8").split("\n").includes(`name: ${skill}`));
    assert.equal(facts.editions[edition].skill, skill);
    assert.equal(facts.editions[edition].skillSha256, sha256(source));
    assert.ok(methods.includes(`loehrning.ai/skills/${skill}.zip`));
    assert.ok(methods.includes(`skills/${skill}/`));
    assert.ok(methods.includes(`/${skill}`));
  }
});
