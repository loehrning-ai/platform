import { summarize, type Comparison, type Summary } from "../engine";
import { asToday, type Workflow } from "../model";

const KEPT = 120;
const known = new Map<string, Summary>();

/**
 * `summarize` with a memory. A summary takes up to a second for hundreds of
 * cases a week, and renaming a step or undoing a change must not cost that.
 */
export function summaryOf(workflow: Workflow): Summary {
  const key = JSON.stringify([
    workflow.casesPerWeek,
    workflow.personErrorRate,
    workflow.catchRate,
    workflow.sampleShare,
    workflow.people.map((one) => [one.name, one.hoursPerDay]),
    workflow.steps.map((one) => [one.who, one.checker, one.minutes, one.mode, one.checkMinutes, one.aiErrorRate]),
  ]);
  const found = known.get(key);
  if (found) return found;
  const summary = summarize(workflow);
  if (known.size >= KEPT) known.delete(known.keys().next().value as string);
  known.set(key, summary);
  return summary;
}

/** The same values as the engine's `compare`. */
export function comparisonOf(workflow: Workflow): Comparison {
  return { today: summaryOf(asToday(workflow)), planned: summaryOf(workflow) };
}
