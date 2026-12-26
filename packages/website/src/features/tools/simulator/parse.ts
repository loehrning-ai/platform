/**
 * Reads a workflow that somebody typed or pasted, one step per line:
 * "Anfrage lesen, Mehmet, 6 Min". Lenient on purpose: it never refuses a line,
 * it fills what is missing and leaves a note that the editor shows.
 */
import type { Locale } from "@/lib/i18n/locale";
import { decimal } from "./results/format";
import { DEFAULTS, LIMITS, defaultCheckMinutes, type Person, type Step, type Workflow } from "./model";

export type NoteKind =
  | "noPerson"
  | "noMinutes"
  | "minutesRaised"
  | "minutesLowered"
  | "nameCut"
  | "pronoun"
  | "tooMany";

export interface ParsedLine {
  /** Position in the text, from 0. */
  readonly line: number;
  readonly name: string;
  readonly who: string;
  readonly minutes: number;
  readonly notes: readonly NoteKind[];
}

export interface ParsedText {
  /** At most eight steps. */
  readonly steps: readonly ParsedLine[];
  /** Lines after the eighth step, by position. */
  readonly ignored: readonly number[];
}

const NUMBER = String.raw`\d+(?:[.,]\d+)?|\d*[½¼¾]`;
const UNITS: readonly (readonly [RegExp, number])[] = [
  [/^(?:sek(?:unden?)?|sec(?:onds?)?|s)$/i, 1 / 60],
  [/^(?:min(?:uten?|utes?|s)?|m|'|′)$/i, 1],
  [/^(?:std|stunden?|h|hrs?|hours?)$/i, 60],
  [/^(?:tage?|days?|d)$/i, 480],
];
const UNIT = String.raw`sek(?:unden?)?|sec(?:onds?)?|min(?:uten?|utes?|s)?|std|stunden?|hrs?|hours?|tage?|days?|[hms'′]`;
/** One amount with its unit, a range ("5 bis 10 Min") included. */
const AMOUNT = new RegExp(
  String.raw`(${NUMBER})(?:\s*(?:-|\u2013|bis|to)\s*(${NUMBER}))?\s*(${UNIT})(?![\p{L}\p{N}])\.?`,
  "giu",
);
const BARE = new RegExp(String.raw`^(?:ca\.?|etwa|about|around|~)?\s*(${NUMBER})(?:\s*(?:-|\u2013|bis|to)\s*(${NUMBER}))?$`, "iu");
const HALF_HOUR = /(?:eine?\s+)?halbe\s+stunde|half\s+an\s+hour/giu;
const QUARTER_HOUR = /(?:eine?\s+)?viertelstunde|quarter\s+of\s+an\s+hour/giu;
const FILLER = /\b(?:ca\.?|etwa|ungefähr|rund|circa|about|around|approx\.?|je|pro\s+fall|per\s+case|each)\s*$|~\s*$/iu;

/** "1,5", "1.5", "½" and "1½" as a number. */
function amount(text: string): number {
  const fraction = { "½": 0.5, "¼": 0.25, "¾": 0.75 }[text.slice(-1)];
  if (fraction !== undefined) return Number(text.slice(0, -1) || 0) + fraction;
  return Number(text.replace(",", "."));
}

function middle(from: string, to: string | undefined): number {
  return to === undefined ? amount(from) : (amount(from) + amount(to)) / 2;
}

/** The minutes a piece of text names and what is left of it, or null when it names none. */
function takeMinutes(part: string): { readonly minutes: number; readonly rest: string } | null {
  const text = part.replace(HALF_HOUR, "30 min").replace(QUARTER_HOUR, "15 min");
  const bare = BARE.exec(text.trim());
  if (bare) return { minutes: middle(bare[1] as string, bare[2]), rest: "" };

  const found = [...text.matchAll(AMOUNT)];
  if (found.length === 0) return null;
  let minutes = 0;
  let rest = text;
  for (const match of found) {
    const factor = UNITS.find(([pattern]) => pattern.test(match[3] as string))?.[1] ?? 1;
    minutes += middle(match[1] as string, match[2]) * factor;
    rest = rest.replace(match[0], " ");
  }
  return { minutes, rest: tidy(rest.replace(/[()[\]]/g, " ")).replace(FILLER, "").trim() };
}

/** One line of visible characters. Invisible and direction-changing ones go. */
export function tidy(text: string): string {
  return text.replace(/[\p{C}\s]+/gu, " ").trim();
}

/** The name of a step as it may stand in the text: no separators of other kinds. */
export function cleanStepName(text: string): string {
  return tidy(text.replace(/[;|\t]/g, ","))
    .slice(0, LIMITS.nameLength)
    .trim();
}

/** The name of a person: no commas, because they separate the parts of a line. */
export function cleanPersonName(text: string): string {
  return tidy(text.replace(/[,;|()\t]/g, " "))
    .slice(0, LIMITS.nameLength)
    .trim();
}

const LIST_MARK = /^\s*(?:[-\u2013•·*>]+\s+|(?:schritt|step)\s*\d{1,2}\s*[:.)-]\s*|\d{1,2}\s*[.):]\s+|[a-h]\)\s+)+/iu;
const HEADING = /^(?:(?:nr|no|#)\W+)?(?:schritt|step|name|arbeitsschritt|was|what)\W+.*(?:min|dauer|zeit|time|duration)/iu;
const RULE_LINE = /^[\s|:=_`~*-]*$/u;
const PRONOUN = /^(?:ich|mir|wir|me|i|we|du|you|selbst|myself)$/iu;

function split(line: string): string[] {
  // A bracket that holds the person and the time counts as a separator.
  const open = line.replace(/\(([^()]*\d[^()]*)\)\s*$/u, ", $1");
  const separator = open.includes("\t")
    ? /\t+/
    : open.includes("|")
      ? /\|/
      : open.includes(";")
        ? /;/
        : /,(?!\d)|(?<!\d),/;
  let parts = open.split(separator);
  if (parts.length === 1) parts = open.split(/\s+(?:[\u2013\u2014-]{1,2}|:)\s+|:\s+/u);
  return parts.map(tidy).filter((part) => part !== "");
}

export interface ParseWords {
  /** Stands in for a person nobody named: "Person A". */
  readonly somebody: string;
}

export function parseWorkflowText(text: string, words: ParseWords): ParsedText {
  const steps: ParsedLine[] = [];
  const ignored: number[] = [];
  /** The first spelling of a name wins, so "mehmet" and "Mehmet" are one person. */
  const spelling = new Map<string, string>();

  text.split(/\r\n|\r|\n/).forEach((raw, line) => {
    const content = raw.replace(LIST_MARK, "").replace(/\*\*/g, "");
    if (RULE_LINE.test(content) || (HEADING.test(content) && !/\d/.test(content))) return;
    if (steps.length >= LIMITS.steps.max) {
      ignored.push(line);
      return;
    }
    const notes: NoteKind[] = [];
    const parts = split(content);

    let minutes: number | null = null;
    for (let i = parts.length - 1; i >= 0 && minutes === null; i -= 1) {
      const taken = takeMinutes(parts[i] as string);
      if (!taken || (i === 0 && taken.rest === "" && parts.length > 1)) continue;
      minutes = taken.minutes;
      if (taken.rest === "") parts.splice(i, 1);
      else parts[i] = taken.rest;
    }
    if (minutes === null || !Number.isFinite(minutes) || minutes <= 0) {
      minutes = DEFAULTS.minutes;
      notes.push("noMinutes");
    } else if (minutes < LIMITS.minutes.min) {
      minutes = LIMITS.minutes.min;
      notes.push("minutesRaised");
    } else if (minutes > LIMITS.minutes.max) {
      minutes = LIMITS.minutes.max;
      notes.push("minutesLowered");
    }
    minutes = Math.round(minutes * 100) / 100;

    let who = parts.length > 1 ? cleanPersonName(parts.pop() as string) : "";
    const full = tidy(parts.join(", "));
    const name = cleanStepName(full);
    if (name === "") return;
    if (full.length > LIMITS.nameLength) notes.push("nameCut");
    if (who === "") {
      who = steps.at(-1)?.who ?? words.somebody;
      notes.push("noPerson");
    } else if (PRONOUN.test(who)) {
      notes.push("pronoun");
    }
    const key = who.toLocaleLowerCase("de");
    who = spelling.get(key) ?? who;
    spelling.set(key, who);

    steps.push({ line, name, who, minutes, notes });
  });

  return { steps, ignored };
}

/** The same steps as text. `parseWorkflowText` reads it back unchanged. */
export function workflowText(steps: readonly Step[], locale: Locale): string {
  const unit = locale === "de" ? "Min" : "min";
  return steps.map((step) => `${step.name}, ${step.who}, ${decimal(step.minutes, locale, 2)} ${unit}`).join("\n");
}

/** The first free id of the form "s1". */
export function freeId(taken: Iterable<string>): string {
  const used = new Set(taken);
  let n = 1;
  while (used.has(`s${n}`)) n += 1;
  return `s${n}`;
}

export function newStep(id: string, name: string, who: string, minutes: number): Step {
  return {
    id,
    name,
    who,
    checker: who,
    minutes,
    mode: "person",
    checkMinutes: defaultCheckMinutes(minutes),
    aiErrorRate: DEFAULTS.aiErrorRate,
    goodWhen: "",
  };
}

/** Changes what the text says about a step and keeps the choices made in the rows. */
function rewrite(step: Step, line: ParsedLine): Step {
  return {
    ...step,
    name: line.name,
    who: line.who,
    checker: step.checker === step.who ? line.who : step.checker,
    minutes: line.minutes,
    checkMinutes:
      step.checkMinutes === defaultCheckMinutes(step.minutes)
        ? defaultCheckMinutes(line.minutes)
        : step.checkMinutes,
  };
}

/** True when one name is an edited version of the other: two thirds of it are the same at its ends. */
function akin(a: string, b: string): boolean {
  const longest = Math.max(a.length, b.length);
  const shortest = Math.min(a.length, b.length);
  let start = 0;
  while (start < shortest && a[start] === b[start]) start += 1;
  let end = 0;
  while (end < shortest - start && a.at(-1 - end) === b.at(-1 - end)) end += 1;
  return start + end >= longest * 0.65;
}

/**
 * Gives every line its step. A line with a known name keeps that step wherever
 * it moved, `removed` steps included, so cutting a line and pasting it lower
 * down loses nothing. A line edited in place takes the step that stood there.
 * A pasted workflow takes nothing over from the one it replaces.
 */
export function mergeSteps(
  lines: readonly ParsedLine[],
  before: readonly Step[],
  removed: readonly Step[] = [],
): readonly Step[] {
  const pool = [...before];
  const same = (a: string, b: string) => a.toLocaleLowerCase("de") === b.toLocaleLowerCase("de");
  const found: (Step | undefined)[] = lines.map((line) => {
    const at = pool.findIndex((step) => same(step.name, line.name));
    return at < 0 ? undefined : pool.splice(at, 1)[0];
  });

  const place = new Map(before.map((step, i) => [step.id, i]));
  const oneLineChanged = found.filter((step) => step === undefined).length === 1;
  lines.forEach((line, i) => {
    if (found[i]) return;
    const back = removed.find((step) => same(step.name, line.name) && !found.includes(step) && !place.has(step.id));
    if (back) {
      found[i] = back;
      return;
    }
    const previous = found.slice(0, i).findLast((step) => step && place.has(step.id));
    const next = found.slice(i + 1).find((step) => step && place.has(step.id));
    const from = previous ? (place.get(previous.id) as number) : -1;
    const to = next ? (place.get(next.id) as number) : before.length;
    const at = pool.findIndex((step) => {
      const here = place.get(step.id) as number;
      return here > from && here < to && (oneLineChanged || akin(step.name, line.name));
    });
    if (at >= 0) found[i] = pool.splice(at, 1)[0];
  });

  const ids = [...before, ...removed].map((step) => step.id);
  return lines.map((line, i) => {
    const step = found[i];
    if (step) return rewrite(step, line);
    const id = freeId(ids);
    ids.push(id);
    return newStep(id, line.name, line.who, line.minutes);
  });
}

/**
 * The workflow with other steps. Everybody a step names is in `people`; hours
 * come from the workflow or from `known`. People without a step stay only if
 * they had none before, because then the visitor added them by hand.
 */
export function withSteps(workflow: Workflow, steps: readonly Step[], known: readonly Person[] = []): Workflow {
  const named = (list: readonly Step[]) => new Set(list.flatMap((step) => [step.who, step.checker]));
  const was = named(workflow.steps);
  const now = named(steps);
  const kept = workflow.people.filter((person) => now.has(person.name) || !was.has(person.name));
  const missing = [...now].filter((name) => !kept.some((person) => person.name === name));
  return {
    ...workflow,
    steps,
    people: [
      ...kept,
      ...missing.map(
        (name) => known.find((person) => person.name === name) ?? { name, hoursPerDay: DEFAULTS.hoursPerDay },
      ),
    ],
  };
}
