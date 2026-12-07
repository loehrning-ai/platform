import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildKit, kitFacts, SKILL_NAMES, sha256 } from "../workshop09/kit-lib.mjs";
import { VENDOR_NAMES } from "../workshop09/verify-kit.mjs";

const skillPath = (name) => new URL(`../../packages/website/content/skills/${name}/SKILL.md`, import.meta.url);
const split = (text) => {
  const [, front, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  return { front: Object.fromEntries(front.split("\n").map((line) => [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 2)])), body };
};
const read = (edition) => readFileSync(skillPath(SKILL_NAMES[edition]), "utf8");
/** The outline of a skill body: the heading levels and the number of list items and numbered steps under each. */
const outline = (body) => body.split(/^## /m).map((section) => [(section.match(/^- /gm) ?? []).length, (section.match(/^\d+\. /gm) ?? []).length]);

test("each learner kit names the actual skill archive and hashes the matching authored skill", () => {
  const builds = Object.keys(SKILL_NAMES).map((edition) => buildKit(edition));
  const facts = JSON.parse(kitFacts(builds));
  for (const { edition, entries } of builds) {
    const skill = SKILL_NAMES[edition];
    const source = readFileSync(skillPath(skill));
    assert.ok(source.toString("utf8").split("\n").includes(`name: ${skill}`));
    assert.equal(facts.editions[edition].skill, skill);
    assert.equal(facts.editions[edition].skillSha256, sha256(source));
    assert.ok(new TextDecoder().decode(entries.get("START-HERE.md")).includes(`\`${skill}\``), `${edition}: START-HERE names ${skill}`);
  }
  assert.equal(facts.skill, SKILL_NAMES.de);
});

test("the two skills are editions of one text: own language, the same outline, short descriptions", () => {
  const en = split(read("en"));
  const de = split(read("de"));
  assert.equal(en.front.name, "decommission-check");
  assert.equal(de.front.name, "stilllegung-pruefen");
  for (const front of [en.front, de.front]) {
    assert.ok(front.description.length <= 200, `${front.name}: description has ${front.description.length} characters`);
    assert.ok(front.description.length >= 80);
    assert.ok(!/claude|anthropic/i.test(front.name));
  }
  assert.ok(/[äöüß]/.test(de.front.description) && /[äöüß]/.test(de.body), "the German edition is German");
  assert.deepEqual(outline(en.body), outline(de.body));
  assert.equal((en.body.match(/^## /gm) ?? []).length, (de.body.match(/^## /gm) ?? []).length);
});

test("the skill carries the rules of the workshop", () => {
  const en = read("en");
  const de = read("de");
  for (const text of [en, de]) {
    assert.ok(Buffer.byteLength(text) <= 64 * 1024);
    assert.ok(text.split("\n").length <= 60);
    // the eight steps of the order
    assert.equal((text.match(/^\d\. /gm) ?? []).length, 8);
  }
  for (const phrase of ["cost per active person", "four rings", "A person carries them out", "You delete, pause and change nothing that runs", "Pausing is not saving", "dry run", "typed confirmation", "A yes in chat does not replace that person", "wait one TTL", "Deleting a project often deletes its backups too", "field by field", "check with your legal counsel", "do not guess a number"]) assert.ok(en.toLowerCase().includes(phrase.toLowerCase()), `en: ${phrase}`);
  for (const label of ["- Changes:", "- Back:", "- Check:"]) assert.ok(en.includes(label), `en: ${label}`);
  for (const phrase of ["Kosten pro aktiver Person", "vier Ringe", "Eine Person führt sie aus", "Du löschst, pausierst und änderst nichts, was läuft", "Pausieren heißt nicht sparen", "Probelauf", "getippter Bestätigung", "Ein Ja im Chat ersetzt diese Person nicht", "eine TTL warten", "löscht oft seine Backups mit", "Feld für Feld", "Prüfe mit deiner Rechtsberatung", "rätst keine Zahl"]) assert.ok(de.toLowerCase().includes(phrase.toLowerCase()), `de: ${phrase}`);
  for (const label of ["- Ändert:", "- Zurück:", "- Prüfe:"]) assert.ok(de.includes(label), `de: ${label}`);
});

test("the skill names no vendor, shows no key and keeps the copy rules", () => {
  for (const edition of Object.keys(SKILL_NAMES)) {
    const text = read(edition);
    for (const vendor of VENDOR_NAMES) assert.ok(!new RegExp(`(?<![\\p{L}])${vendor}(?![\\p{L}])`, "iu").test(text), `${edition}: ${vendor}`);
    assert.ok(!/(sk-[A-Za-z0-9]{10,}|AKIA[0-9A-Z]{12,}|-----BEGIN|curl [^\n]*\|\s*(ba)?sh|[A-Z_]*TOKEN\s*=)/.test(text), edition);
    assert.ok(!/[‒–—―]/.test(text), `${edition}: dash`);
    assert.ok(!/(konform|compliant|Freitag|Friday|dringend|\burgent|Deadline|Countdown|Stempel|\bstamp\b|\bscores?\b|Punkte\b|Überraschung|surprise|\bChef\b|\bboss\b)/i.test(text), `${edition}: banned word`);
    assert.ok(!/^#{1,6}\s.*\?\s*$/m.test(text), `${edition}: question heading`);
    assert.ok(!/\b(vote|voting|poll|show of hands|Abstimmung|abstimmen|Handzeichen)\b/i.test(text), `${edition}: vote`);
  }
  assert.ok(!/\b(fuer|ueber|koennen|zurueck|pruefe|loeschen|aendern|naechste|Schluessel)\b/.test(read("de").replace(/^name: .*$/m, "")), "de: ASCII umlaut");
  assert.ok(!/\b(du|dein|deine)\b/i.test(read("en")), "en: no German address");
  assert.ok(!/\bSie\b/.test(read("de")), "de: du-form only");
});
