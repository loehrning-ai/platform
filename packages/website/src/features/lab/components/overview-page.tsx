import Image from "next/image";
import Link from "next/link";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type { LabRound } from "../lib/round-format";
import { taskStatus } from "../lib/status";
import { LAB_TASKS, labTaskHref } from "../lib/tasks";
import { SITE_CONTAINER, SITE_H1, SITE_H3, SITE_LEAD, SITE_LINK } from "@/components/site/classes";
import "@/components/site/bands.css";

/** All eight tasks in the order of the day, with Tim's status for each. */
export function OverviewPage({
  rounds,
  locale,
}: {
  readonly rounds: Readonly<Record<string, readonly LabRound[]>>;
  readonly locale: Locale;
}) {
  return (
    <div lang="de">
      <div className={`${SITE_CONTAINER} pb-10 pt-10 lg:pb-16 lg:pt-20`}>
        <h1 className={`${SITE_H1} max-w-[17ch]`}>
          Acht Aufgaben, mit denen du deine KI prüfst
        </h1>
        <p className={`${SITE_LEAD} mt-6 max-w-[52ch] text-muted-foreground`}>
          Such dir eine aus, gib sie deiner KI und vergleiche die Antwort mit
          der Lösung. Die kostenlose Version von ChatGPT, Gemini oder Copilot
          reicht dafür.
        </p>
        <Link
          href={localizeHref("/so-teste-ich", locale)}
          prefetch={false}
          className={`${SITE_LINK} mt-4`}
        >
          So teste ich selbst
        </Link>
      </div>

      <ol className={`${SITE_CONTAINER} pb-16 lg:pb-28`}>
        {LAB_TASKS.map((task) => (
          <li key={task.slug} className="border-t border-foreground">
            <Link
              href={localizeHref(labTaskHref(task.slug), locale)}
              prefetch={false}
              className="group grid grid-cols-[4.5rem_minmax(0,1fr)] outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:-outline-offset-3 focus-visible:outline-foreground sm:grid-cols-[21rem_minmax(0,1fr)] lg:grid-cols-[29rem_minmax(0,1fr)]"
            >
              <span
                data-day={task.part}
                className="grid grid-cols-1 overflow-hidden bg-[var(--day-ground)] text-[var(--day-ink)] sm:h-44 sm:grid-cols-[7.5rem_minmax(0,1fr)] lg:h-52 lg:grid-cols-[10rem_minmax(0,1fr)]"
              >
                <span className="p-3 font-headline proportional-nums text-3xl font-semibold leading-none sm:p-4 sm:text-5xl lg:text-6xl">
                  {task.hour}{" "}
                  <span className="mt-1.5 block font-sans text-base font-normal leading-none sm:text-lg">
                    Uhr<span className="sr-only">: </span>
                  </span>
                </span>
                <Image
                  src={`/lab/papers/${task.paper.file}.webp`}
                  width={task.paper.width}
                  height={task.paper.height}
                  alt=""
                  sizes="17rem"
                  className="mt-5 hidden h-auto w-[calc(100%-1.5rem)] shadow-[0_1px_2px_rgb(18_18_18/0.14),0_6px_16px_-6px_rgb(18_18_18/0.35)] sm:block"
                />
              </span>
              <span className="block px-4 py-4 sm:px-7 sm:py-5 lg:px-10">
                <span
                  className={`${SITE_H3} block text-balance group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4 lg:text-3xl`}
                >
                  {task.question.de}
                </span>
                <span className="mt-2 block text-muted-foreground">
                  {taskStatus(task, rounds[task.slug] ?? [])}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
