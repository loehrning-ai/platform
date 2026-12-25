import Link from "next/link";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { LAB_APPS, RUNS_PER_APP } from "../lib/apps";
import { resultsByApp, type LabRound } from "../lib/round-format";
import { labTaskHref, type LabTask } from "../lib/tasks";
import { RunMarks } from "./run-marks";

const COPY = {
  de: {
    caption: "Drei Aufgaben, drei Apps, je drei Durchläufe",
    task: "Aufgabe",
  },
  en: {
    caption: "Three tasks, three apps, three runs each",
    task: "Task",
  },
} as const;

/**
 * The first round as a table with one circle per run. The circles are empty
 * until a round is published, so the table never claims more than exists.
 */
export function RoundGrid({
  tasks,
  latest,
  locale,
}: {
  readonly tasks: readonly LabTask[];
  readonly latest: Readonly<Record<string, LabRound | undefined>>;
  readonly locale: Locale;
}) {
  const copy = COPY[locale];
  return (
    <table className="w-full self-start border-collapse text-left">
      <caption className="pb-3 text-left text-base text-muted-foreground">
        {copy.caption}
      </caption>
      <thead>
        <tr className="border-b border-foreground">
          <th scope="col" className="py-2 pr-3 font-bold">
            <span className="sr-only">{copy.task}</span>
          </th>
          {LAB_APPS.map((app) => (
            <th
              key={app.name}
              scope="col"
              className="py-2 pr-2 text-[0.9375rem] font-bold last:pr-0 sm:text-base"
            >
              {app.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {tasks.map((task) => {
          const round = latest[task.slug];
          const results = round ? resultsByApp(round) : [];
          return (
            <tr key={task.slug} className="border-b border-hairline">
              <th scope="row" className="py-1.5 pr-3 font-normal leading-snug">
                <Link
                  href={localizeHref(labTaskHref(task.slug), locale)}
                  prefetch={false}
                  className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-4 hover:decoration-[3px]"
                >
                  {task.name[locale]}
                </Link>
              </th>
              {LAB_APPS.map((app) => {
                const runs = results.find((r) => r.app === app.name)?.runs;
                return (
                  <td key={app.name} className="py-1.5 pr-2 last:pr-0">
                    <RunMarks
                      verdicts={
                        runs?.map((run) => run.verdict) ??
                        Array.from({ length: RUNS_PER_APP }, () => "offen")
                      }
                    />
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
