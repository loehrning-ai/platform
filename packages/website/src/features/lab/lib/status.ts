import type { LabRound } from "./round-format";
import type { LabTask } from "./tasks";

const DATE = new Intl.DateTimeFormat("de-DE", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** "12. Januar 2027" for an ISO date or date and time. */
export function germanDate(iso: string): string {
  return DATE.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}

/** One line that says whether Tim has tested the task himself. */
export function taskStatus(
  task: LabTask,
  rounds: readonly LabRound[],
): string {
  const latest = rounds[0];
  if (latest) return `Von mir getestet am ${germanDate(latest.testedTo)}`;
  return task.firstRound
    ? "Kommt in meiner ersten Runde dran"
    : "Noch nicht von mir getestet";
}
