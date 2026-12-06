import assert from "node:assert/strict";
import { test } from "node:test";
import { CLAUDE_FACTS, CLAUDE_FACTS_READ, checkClaudeProofs, claudeFactsBlock, claudeValues } from "../workshop08/kit-gen/claude-facts.mjs";
import { FACTS_DATA, FACTS_FILE, factsBlock, renderFacts } from "../workshop08/kit-gen/facts.mjs";
import { FACTS_FILE as PLAN_FACTS_FILE, READ_DAY } from "../workshop08/kit-gen/plan.mjs";
import { buildKit, FACTS_ENTRY } from "../workshop08/kit-lib.mjs";

const words = (text) => text.trim().split(/\s+/).length;
const allQuotes = () => [...FACTS_DATA.vendor.map((fact) => [fact.id, fact.quote]), ...FACTS_DATA.case.facts.map((fact) => [fact.id, fact.quote]), ...FACTS_DATA.case2017.facts.map((fact) => [fact.id, fact.quote])];

test("every fact has a dated page, a quote of at most 25 words and a claim in both languages", () => {
  assert.equal(FACTS_DATA.read, READ_DAY);
  assert.equal(CLAUDE_FACTS_READ, READ_DAY);
  assert.equal(FACTS_FILE, `FACTS-${READ_DAY}.md`);
  assert.equal(PLAN_FACTS_FILE, FACTS_FILE);
  assert.equal(new Set(FACTS_DATA.vendor.map((fact) => fact.id)).size, FACTS_DATA.vendor.length, "duplicate fact id");
  for (const fact of FACTS_DATA.vendor) {
    assert.match(fact.id, /^(claude|hosting|login|alerts|law)-\d\d[a-d]?$/);
    // a derived row is composed of other rows and names them instead of a page and a quote
    if (fact.kind === "Fakt") assert.match(fact.url, /^https:\/\//, fact.id);
    else assert.match(fact.url, /^(https:\/\/|\(abgeleitet aus [a-z]+-\d\d)/, fact.id);
    assert.ok(fact.title && fact.quote && fact.de && fact.en, fact.id);
    assert.ok(["ja", "mittel", "selten"].includes(fact.often), fact.id);
    assert.ok(["Fakt", "abgeleitet"].includes(fact.kind), fact.id);
  }
  for (const [id, quote] of allQuotes()) assert.ok(words(quote) <= 25, `${id}: ${words(quote)} words`);
  for (const source of [...FACTS_DATA.case.sources, ...FACTS_DATA.case2017.sources]) assert.equal(source.read, READ_DAY, source.id);
  assert.equal(FACTS_DATA.eurostat.read, READ_DAY);
});

test("legal rows carry a mark and every one says to check with legal counsel", () => {
  const legal = FACTS_DATA.vendor.filter((fact) => fact.id.startsWith("law-"));
  assert.ok(legal.length >= 15);
  for (const fact of legal) assert.ok(fact.mark, `${fact.id}: no mark`);
  for (const edition of ["en", "de"]) {
    const text = renderFacts(edition);
    assert.ok(/check with your legal counsel/.test(renderFacts("en")));
    assert.ok(/Prüfe mit deiner Rechtsberatung/.test(renderFacts("de")));
    assert.ok(text.includes("## " + (edition === "de" ? "Recht (Prüfe mit deiner Rechtsberatung)" : "Law (check with your legal counsel)")));
  }
});

test("the rendered facts file holds every quote, every id and the case with its honest limits", () => {
  for (const edition of ["en", "de"]) {
    const text = renderFacts(edition);
    for (const [id, quote] of allQuotes()) {
      assert.ok(text.includes(id), `${edition}: ${id}`);
      assert.ok(text.includes(`"${quote.replace(/\\/g, "\\\\").replace(/\|/g, "\\|")}"`), `${edition}: quote of ${id}`);
    }
    assert.ok(text.includes("2026-02-26"));
    assert.ok(/AWS or Anthropic|AWS oder Anthropic/.test(text), "the case says what was not found");
    assert.ok(text.includes(FACTS_DATA.eurostat.closing[edition === "de" ? "de" : "en"]));
    assert.ok(!/[–—]/.test(text));
    assert.ok(text.endsWith("\n") && !text.endsWith("\n\n"));
  }
});

test("the case has three sources of three roles and the second case stays an appendix", () => {
  assert.deepEqual(FACTS_DATA.case.sources.map((source) => source.id), ["S1", "S2", "S3"]);
  assert.ok(FACTS_DATA.case.facts.every((fact) => FACTS_DATA.case.sources.some((source) => source.id === fact.source)));
  assert.ok(FACTS_DATA.case2017.facts.every((fact) => FACTS_DATA.case2017.sources.some((source) => source.id === fact.source)));
  assert.equal(FACTS_DATA.case2017.incidentDate, "2017-01-31");
  assert.match(FACTS_DATA.case2017.title.en, /appendix only/);
});

test("the product facts of Claude are proven by a quote in the dated file; a changed proof stops the build", () => {
  for (const edition of ["en", "de"]) checkClaudeProofs(renderFacts(edition));
  assert.equal(claudeValues()["claude.chat_max_files"], 20);
  assert.equal(claudeValues()["claude.read"], READ_DAY);
  assert.throws(() => checkClaudeProofs(renderFacts("en").replace("Up to 20 files per chat", "Up to 30 files per chat")), /lost the proof of claude\.chat_max_files/);
  assert.equal(claudeFactsBlock().proofs.chat_max_files.id, CLAUDE_FACTS.chat_max_files.id);
  const block = factsBlock();
  assert.equal(block.file, FACTS_FILE);
  assert.equal(block.vendor.length, FACTS_DATA.vendor.length);
});

test("the shipped facts file of each edition equals the rendering, and only it names vendors", () => {
  for (const edition of ["en", "de"]) {
    const { entries } = buildKit(edition);
    assert.equal(new TextDecoder().decode(entries.get(FACTS_ENTRY)), renderFacts(edition));
    const others = [...entries].filter(([file]) => file !== FACTS_ENTRY && /\.(md|txt)$/.test(file));
    for (const [file, bytes] of others) assert.ok(!/GitHub|Vercel|Google|Supabase|Anthropic/.test(new TextDecoder().decode(bytes)), file);
  }
});
