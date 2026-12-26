/**
 * The result in plain sentences. Every sentence is chosen by what the numbers
 * say, so this file holds the cases and `sentences-copy.ts` the words.
 */
import type { Locale } from "@/lib/i18n/locale";
import { simulate, type Comparison, type PersonLoad, type Summary } from "../engine";
import { personAt, usesAi, type Workflow } from "../model";
import { PRESET_IDS, presetName } from "../presets";
import { SIMULATOR_COPY, type CaseWords } from "../simulator-copy";
import type { Change, Suggestion } from "../suggest";
import { alike, decimal, duration, pair, percent, sameDuration } from "./format";
import { PHRASES, durationPair, durationText } from "./sentences-copy";

/** "Ein Angebot" for the examples, "Ein Fall" for everything else. */
export function caseWords(workflow: Workflow, locale: Locale): CaseWords {
  const cases = SIMULATOR_COPY[locale].cases;
  const id = PRESET_IDS.find((one) => presetName(one, locale) === workflow.name);
  return cases[id ?? "other"];
}

/** Two counts of cases: whole numbers unless that would hide or invent a difference. */
export function countPair(a: number, b: number, locale: Locale): readonly [string, string] {
  if (Math.round(a) !== Math.round(b) && Math.abs(a - b) >= 0.8) return [decimal(a, locale, 0), decimal(b, locale, 0)];
  if (a >= 100 && b >= 100) return [decimal(a, locale, 0), decimal(b, locale, 0)];
  return [decimal(a, locale, 1), decimal(b, locale, 1)];
}

/** The pile grows by less than this many cases a week: too little for a number. */
const FEW = 1.5;
function growth(summary: Summary, locale: Locale): string | null {
  return summary.growsBy < FEW ? null : decimal(summary.growsBy, locale, 0);
}

function overloaded(summary: Summary): readonly PersonLoad[] {
  return summary.people.filter((person) => person.load > 1).sort((a, b) => b.load - a.load);
}

function names(people: readonly PersonLoad[], locale: Locale): string {
  const all = people.map((person) => person.name);
  const last = all.pop() ?? "";
  return all.length === 0 ? last : `${all.join(", ")} ${PHRASES[locale].and} ${last}`;
}

/** Whose desk the cases wait at, and which part of a case's time is waiting. */
export function waiting(workflow: Workflow): { readonly name: string; readonly ofWaiting: number; readonly ofTime: number } | null {
  const byName = new Map<string, number>();
  let waited = 0;
  let total = 0;
  for (const seed of [1, 102, 203, 304]) {
    for (const one of simulate(workflow, { weeks: 4, seed }).cases) {
      total += one.leaves - one.arrives;
      for (const part of one.segments) {
        if (part.kind !== "wait") continue;
        const step = workflow.steps[part.step];
        const name = step && personAt(step);
        if (!name) continue;
        waited += part.to - part.from;
        byName.set(name, (byName.get(name) ?? 0) + part.to - part.from);
      }
    }
  }
  const [first] = [...byName].sort((a, b) => b[1] - a[1]);
  if (!first || waited === 0) return null;
  return { name: first[0], ofWaiting: first[1] / waited, ofTime: waited / total };
}

export interface Story {
  /** The claim, set as the headline of the result. */
  readonly headline: string;
  readonly sentences: readonly string[];
}

/** The claim about working time and, where the claim has no number, the hours behind it. */
function hoursStory(workflow: Workflow, { today, planned }: Comparison, locale: Locale): readonly [string, ...string[]] {
  const words = PHRASES[locale];
  const before = today.hoursPerWeek;
  const now = planned.hoursPerWeek;
  const hoursToday = words.todayHours(decimal(before, locale, before < 10 ? 1 : 0));
  if (workflow.steps.every((step) => step.mode === "person")) return [words.allByHand, hoursToday];
  if (now === 0) return [words.nobodyNeeded, hoursToday];
  const [plannedText, todayText] = pair(now, before, locale);
  if (plannedText === todayText || (now > before && alike(now, before, 0.1))) {
    return [words.savesNothing, words.needsTheSame(plannedText)];
  }
  if (now > before) return [words.costsMore, words.needs(plannedText, todayText)];
  if (now > 0.9 * before) return [words.hardlySaves, words.needs(plannedText, todayText)];
  return [words.saves(plannedText, todayText)];
}

function timeSentences(workflow: Workflow, { today, planned }: Comparison, cases: CaseWords, locale: Locale): string[] {
  const words = PHRASES[locale];
  const number = (value: number) => decimal(value, locale);
  const late = overloaded(planned);
  const lateToday = overloaded(today);
  const [worst] = late;
  if (worst) {
    const already = lateToday.some((person) => person.name === worst.name);
    const [hours, available] = pair(worst.minutesPerWeek / 60, worst.availablePerWeek / 60, locale);
    const before = growth(today, locale);
    const now = growth(planned, locale);
    return [
      (already ? words.stillCannot : words.cannotKeepUp)(names(late, locale), late.length > 1),
      words.needed(worst.name, hours, available),
      already && before !== null && now !== null && before !== now
        ? words.pileGrowsLess(now, before, cases)
        : words.pileGrows(now, cases),
      words.noFixedTime,
    ];
  }
  const now = duration(planned.medianMinutes);
  const atOnce = planned.medianMinutes < 1 ? words.isDoneAtOnce(cases) : null;
  if (lateToday[0]) {
    return [
      words.pileStops(names(lateToday, locale), growth(today, locale), cases),
      atOnce ?? words.isDone(cases, durationText(now, locale, number, true)),
    ];
  }
  if (atOnce) return [atOnce];
  const before = duration(today.medianMinutes);
  const tight = planned.tightest && planned.tightest.load >= 0.9 ? planned.tightest : null;
  const full = tight ? [words.nearlyFull(tight.name, percent(Math.min(tight.load, 0.99), locale))] : [];
  if (sameDuration(now, before) || alike(planned.medianMinutes, today.medianMinutes, 3, 0.08)) {
    return [words.takesTheSame(cases, durationText(before, locale, number, true)), ...full];
  }
  if (planned.medianMinutes < today.medianMinutes) {
    return [words.isDone(cases, durationPair(now, before, locale, number, true)), ...full];
  }
  const where = waiting(workflow);
  const reason =
    !where || where.ofTime < 0.5
      ? ""
      : where.ofWaiting >= 0.8
        ? words.waitsForAlmostAll(where.name)
        : where.ofWaiting >= 0.5
          ? words.waitsForMost(where.name)
          : "";
  return [words.takesLonger(cases, durationPair(now, before, locale, number), reason), ...full];
}

const WEEKS_A_YEAR = 50;
/** Below this many cases a week the year is the better scale. */
const SELDOM = 1.5;

function errorSentences(workflow: Workflow, { today, planned }: Comparison, cases: CaseWords, locale: Locale): string[] {
  const words = PHRASES[locale];
  const total = decimal(workflow.casesPerWeek, locale, 0);
  const same = alike(planned.wrongPerWeek, today.wrongPerWeek, 0.05, 0.06);
  if (planned.wrongPerWeek === 0) {
    return today.wrongPerWeek === 0 ? [] : [words.noWrong(decimal(today.wrongPerWeek, locale, today.wrongPerWeek < 2 ? 1 : 0), total, cases)];
  }
  if (Math.max(planned.wrongPerWeek, today.wrongPerWeek) < SELDOM) {
    const now = decimal(planned.wrongPerWeek * WEEKS_A_YEAR, locale, 0);
    const before = decimal(today.wrongPerWeek * WEEKS_A_YEAR, locale, 0);
    return same || now === before
      ? [words.wrongAlikeYear(now, cases)]
      : [words.wrongYear(now, cases), words.wrongToday(before)];
  }
  if (same) return [words.wrongAlike(decimal(planned.wrongPerWeek, locale, 0), total, cases)];
  const [now, before] = countPair(planned.wrongPerWeek, today.wrongPerWeek, locale);
  return [words.wrong(now, total, cases), words.wrongToday(before)];
}

export function tellStory(workflow: Workflow, comparison: Comparison, locale: Locale): Story {
  const words = PHRASES[locale];
  const cases = caseWords(workflow, locale);
  const { today, planned } = comparison;
  const [headline, ...hours] = hoursStory(workflow, comparison, locale);

  if (workflow.steps.every((step) => step.mode === "person")) {
    const [late] = overloaded(today);
    const number = (value: number) => decimal(value, locale);
    const time = late
      ? [
          words.cannotToday(names(overloaded(today), locale), overloaded(today).length > 1),
          words.pileGrows(growth(today, locale), cases),
        ]
      : [words.takes(cases, durationText(duration(today.medianMinutes), locale, number))];
    return { headline, sentences: [...hours, ...time, words.tryAi] };
  }

  return {
    headline,
    sentences: [
      ...hours,
      ...timeSentences(workflow, comparison, cases, locale),
      ...errorSentences(workflow, comparison, cases, locale),
      ...(planned.hoursPerWeek === 0 && planned.wrongPerWeek > 0 ? [words.nobodyLooks] : []),
    ],
  };
}

/** Said when the plan with AI saves next to nothing, is no quicker and finds no more errors. */
export function nothingGained(workflow: Workflow, { today, planned }: Comparison, locale: Locale): string | null {
  const steps = workflow.steps.filter((step) => usesAi(step.mode));
  if (steps.length === 0) return null;
  const relief = (today.tightest?.load ?? 0) > 1 && planned.growsBy < today.growsBy * 0.8;
  if (
    relief ||
    planned.hoursPerWeek <= 0.9 * today.hoursPerWeek ||
    (planned.growsBy === 0 && planned.medianMinutes < 0.8 * today.medianMinutes) ||
    planned.wrongPerWeek < 0.9 * today.wrongPerWeek
  ) {
    return null;
  }
  const words = PHRASES[locale];
  const checked = steps.filter((step) => step.mode !== "alone");
  const checking = checked.reduce((sum, step) => sum + step.checkMinutes, 0);
  const doing = checked.reduce((sum, step) => sum + step.minutes, 0);
  return [words.nothingGained, ...(checking > doing ? [words.checkingLonger] : checking > 0.6 * doing ? [words.checkingAsLong] : []), words.leaveIt].join(" ");
}

export interface ChangeText {
  readonly title: string;
  /** What has to be true for it, or null. */
  readonly note: string | null;
}

export function changeText(workflow: Workflow, change: Change, locale: Locale): ChangeText {
  const words = PHRASES[locale].change;
  const number = (value: number) => decimal(value, locale, 2);
  const step = "step" in change ? workflow.steps.find((one) => one.id === change.step) : undefined;
  const name = step?.name ?? "";
  switch (change.kind) {
    case "mode": {
      if (change.mode === "person") return { title: words.person(name, step?.who ?? ""), note: null };
      if (change.mode === "alone" || change.mode === "rule") return { title: words[change.mode](name), note: null };
      return { title: words[change.mode](name, step?.checker ?? ""), note: null };
    }
    case "checker":
      return { title: words.checker(name, change.checker, step?.checker ?? ""), note: words.checkerNote(change.checker) };
    case "hours": {
      const before = workflow.people.find((one) => one.name === change.person)?.hoursPerDay ?? 0;
      return {
        title: words.hours(change.person, number(change.hoursPerDay), number(before)),
        note: words.hoursNote(change.person),
      };
    }
    case "check":
      return { title: words.check, note: words.checkNote(percent(change.catchRate, locale), percent(workflow.catchRate, locale)) };
    case "aiErrors":
      return {
        title: words.aiErrors(name),
        note: words.aiErrorsNote(number(change.aiErrorRate * 100), number((step?.aiErrorRate ?? 0) * 100)),
      };
  }
}

/** The effect of one suggestion, what gets better first, what gets worse last. */
export function effectSentences(workflow: Workflow, { before, after }: Suggestion, locale: Locale): readonly string[] {
  const words = PHRASES[locale].effect;
  const cases = caseWords(workflow, locale);
  const number = (value: number) => decimal(value, locale);
  const better: string[] = [];
  const worse: string[] = [];
  const grew = (before.tightest?.load ?? 0) > 1;
  const grows = (after.tightest?.load ?? 0) > 1;
  const now = duration(after.medianMinutes);
  const then = duration(before.medianMinutes);

  if (grew && !grows) {
    better.push(words.pileStops, words.faster(cases, durationText(now, locale, number, true)));
  } else if (!grew && grows) {
    worse.push(words.pileStarts(after.tightest?.name ?? ""));
  } else if (grew && grows) {
    const [to, from] = countPair(after.growsBy, before.growsBy, locale);
    if (after.growsBy < 0.95 * before.growsBy && to !== from) better.push(words.pileSlower(to, from, cases));
  } else if (!sameDuration(now, then) && !alike(after.medianMinutes, before.medianMinutes, 5, 0.08)) {
    if (after.medianMinutes < before.medianMinutes) better.push(words.faster(cases, durationPair(now, then, locale, number, true)));
    else worse.push(words.slower(cases, durationPair(now, then, locale, number)));
  }
  if (!alike(after.wrongPerWeek, before.wrongPerWeek, 0.02, 0.03)) {
    const yearly = Math.max(after.wrongPerWeek, before.wrongPerWeek) < SELDOM;
    const scale = yearly ? WEEKS_A_YEAR : 1;
    const [to, from] = countPair(after.wrongPerWeek * scale, before.wrongPerWeek * scale, locale);
    if (to !== from) {
      if (after.wrongPerWeek < before.wrongPerWeek) better.push(words.fewerWrong(to, from, cases, yearly));
      else worse.push(words.moreWrong(to, from, cases, yearly));
    }
  }
  if (!alike(after.hoursPerWeek, before.hoursPerWeek, 0.2, 0.02)) {
    const [to, from] = pair(after.hoursPerWeek, before.hoursPerWeek, locale);
    if (to !== from) {
      if (after.hoursPerWeek < before.hoursPerWeek) better.push(words.lessWork(to, from));
      else worse.push(words.moreWork(to, from));
    }
  }
  const all = [...better, ...worse];
  return all.length > 0 ? all : [words.little];
}
