import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { RULES } from "../workshop08/kit-gen/plan.mjs";
import { buildKit, kitFacts, SKILL_NAMES, sha256 } from "../workshop08/kit-lib.mjs";
import { VENDOR_NAMES } from "../workshop08/verify-kit.mjs";

const skillPath = (name) => new URL(`../../packages/website/content/skills/${name}/SKILL.md`, import.meta.url);
const split = (text) => {
  const [, front, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  return { front: Object.fromEntries(front.split("\n").map((line) => [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 2)])), body };
};

test("each learner kit names the actual skill archive and hashes the matching authored skill", () => {
  const builds = Object.keys(SKILL_NAMES).map((edition) => buildKit(edition));
  const facts = JSON.parse(kitFacts(builds));
  for (const { edition } of builds) {
    const skill = SKILL_NAMES[edition];
    const source = readFileSync(skillPath(skill));
    assert.ok(source.toString("utf8").split("\n").includes(`name: ${skill}`));
    assert.equal(facts.editions[edition].skill, skill);
    assert.equal(facts.editions[edition].skillSha256, sha256(source));
  }
  assert.equal(facts.skill, SKILL_NAMES.de);
});

test("the two skills are mirrors: same body, own name and description", () => {
  const en = split(readFileSync(skillPath(SKILL_NAMES.en), "utf8"));
  const de = split(readFileSync(skillPath(SKILL_NAMES.de), "utf8"));
  assert.equal(en.front.name, "ship-check");
  assert.equal(de.front.name, "ausliefern-pruefen");
  for (const front of [en.front, de.front]) {
    assert.ok(front.description.length <= 200, `${front.name}: description has ${front.description.length} characters`);
    assert.ok(front.description.length >= 80);
    assert.ok(!/claude|anthropic/i.test(front.name));
  }
  assert.ok(/[äöüß]|Rückweg|Prüfung/.test(de.front.description), "the German description is German");
  assert.equal(en.body.split("\n").slice(2).join("\n"), de.body.split("\n").slice(2).join("\n"), "the bodies differ after the title");
  assert.notEqual(en.body.split("\n")[1], de.body.split("\n")[1]);
});

test("the skill carries the rules of the workshop and the numbers of the plan", () => {
  for (const name of Object.values(SKILL_NAMES)) {
    const text = readFileSync(skillPath(name), "utf8");
    assert.ok(Buffer.byteLength(text) <= 64 * 1024);
    assert.ok(text.split("\n").length <= 500);
    // four questions
    assert.equal((text.match(/^\d\. /gm) ?? []).length, 4);
    for (const phrase of ["exact commit", "way back", "heartbeat", "A person applies", "You never apply, delete or change anything that runs"]) assert.ok(text.includes(phrase), `${name}: ${phrase}`);
    // the three-line rule
    for (const label of ["`Changes:`", "`Way back:`", "`Check:`"]) assert.ok(text.includes(label), `${name}: ${label}`);
    // the blocking-check rule, with the numbers of plan.mjs written as words
    const words = { 5: "five minutes", 1: "one percent" };
    assert.ok(text.includes(words[RULES.block_max_min]));
    assert.ok(text.includes(words[RULES.block_max_flake_pct]));
    assert.ok(text.includes("Exactly one check may block"));
    assert.ok(text.includes("default branch does not test the commit that ships"));
    // the silence rule
    assert.equal(RULES.silence_factor, 1.5);
    assert.ok(text.includes("one and a half times the interval"));
    assert.ok(text.includes("compare the final path, not only the status"));
    // dry run, sections, no key
    assert.ok(text.includes("`--dry-run` and `--only N`"));
    assert.ok(text.includes("Never ask for a password, an API key or a token"));
    assert.ok(text.includes("Workshop 05"));
    assert.ok(text.includes("check with your legal counsel"));
  }
});

test("the skill names no vendor, shows no key and teaches nothing of the next workshop", () => {
  for (const name of Object.values(SKILL_NAMES)) {
    const text = readFileSync(skillPath(name), "utf8");
    for (const vendor of VENDOR_NAMES) assert.ok(!new RegExp(`(?<![\\p{L}])${vendor}(?![\\p{L}])`, "iu").test(text.replace(/^name: .*$/m, "")), `${name}: ${vendor}`);
    assert.ok(!/(sk-[A-Za-z0-9]{10,}|AKIA[0-9A-Z]{12,}|-----BEGIN|curl [^\n]*\|\s*(ba)?sh)/.test(text), name);
    assert.ok(!/[–—]/.test(text), `${name}: dash`);
    assert.ok(!/\b(konform|compliant|Freitag|Friday|dringend|urgent|Deadline|Countdown|Stempel|stamp|score|Punkte)\b/i.test(text), `${name}: banned word`);
    assert.ok(/Teach what belongs to the next workshop: cost per active person, agents with broad rights and shutting an app down/.test(text), "it names the boundary as a rule not to cross");
    assert.ok(!/\b(cost per active person|decommission)/i.test(text.replace(/- Teach what belongs[^\n]*/, "")), `${name}: teaches workshop 09 topics`);
  }
});
