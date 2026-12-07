/**
 * The product facts of Claude that Workshop 09 kit prose ({{claude.<key>}}) uses. They are not data of the case, so they
 * do not live in answers/expected.json. Every value carries the words of its source as the kit's dated FACTS file quotes
 * them: the build fails when a proof is missing there or no longer shows the value, so a changed vendor page cannot slip
 * through as a stale number.
 */
import { READ_DAY } from "./plan.mjs";

export const CLAUDE_FACTS_READ = READ_DAY;
const EN_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/** key: { value, proof (a quote of the FACTS file), shows (the part of the proof that is the value), id (FACTS id) }. */
export const CLAUDE_FACTS = {
  chat_max_files: { value: 20, proof: "Up to 20 files per chat", shows: "20", id: "c-06" },
  free_projects: { value: 5, proof: "Free users can create a maximum of five projects.", shows: "five", id: "c-04" },
  transcript_days: { value: 30, proof: "for 30 days by default", shows: "30", id: "c-14" },
};

/** {{claude.<key>}} values for placeholders.mjs fill(): the facts plus the read day ({{claude.read|date}}). */
export function claudeValues() {
  return { "claude.read": CLAUDE_FACTS_READ, ...Object.fromEntries(Object.entries(CLAUDE_FACTS).map(([key, fact]) => [`claude.${key}`, fact.value])) };
}

/** Throws unless every proof stands in the facts text and shows its value. */
export function checkClaudeProofs(factsText, where = "FACTS") {
  for (const [key, fact] of Object.entries(CLAUDE_FACTS)) {
    if (!factsText.includes(fact.proof)) throw new Error(`${where}: lost the proof of claude.${key}: ${fact.proof}`);
    if (!fact.proof.includes(fact.shows)) throw new Error(`claude.${key}: the proof does not show "${fact.shows}"`);
    const shown = typeof fact.value === "number" && /^[a-z]+$/.test(fact.shows) ? EN_WORDS.indexOf(fact.shows) : fact.shows;
    if (String(shown) !== String(fact.value)) throw new Error(`claude.${key}: the proof shows ${fact.shows}, the value is ${fact.value}`);
  }
}

/** The claudeFacts block of kit-facts.json. */
export function claudeFactsBlock() {
  return {
    read: CLAUDE_FACTS_READ,
    ...Object.fromEntries(Object.entries(CLAUDE_FACTS).map(([key, fact]) => [key, fact.value])),
    proofs: Object.fromEntries(Object.entries(CLAUDE_FACTS).map(([key, fact]) => [key, { id: fact.id, proof: fact.proof }])),
  };
}
