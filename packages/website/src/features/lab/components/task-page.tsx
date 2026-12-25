import Image from "next/image";
import Link from "next/link";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { TIM_ENTITY } from "@/lib/seo/entity";
import { LAB_APPS } from "../lib/apps";
import type { LabRound } from "../lib/round-format";
import { taskStatus } from "../lib/status";
import { LAB_TASKS, labTaskHref, type LabTask } from "../lib/tasks";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H1,
  SITE_H2,
  SITE_H3,
  SITE_LINK,
  SITE_PAPER,
} from "@/components/site/classes";
import { CopyPrompt } from "./copy-prompt";
import { RoundResults } from "./round-results";
import { SolutionCheck } from "./solution-check";
import "@/components/site/bands.css";

function answerMail(task: LabTask): string {
  const subject = `KI lag daneben: ${task.name.de}`;
  const body = [
    "Hallo Tim,",
    "",
    `bei der Aufgabe "${task.question.de}" lag meine KI daneben.`,
    "",
    "App und Datum: ",
    "Antwort der KI: ",
    "",
    "Viele Grüße",
  ].join("\r\n");
  return `mailto:${TIM_ENTITY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function Step({
  title,
  children,
}: {
  readonly title: string;
  readonly children: React.ReactNode;
}) {
  return (
    <li className="border-t border-foreground pb-9 pt-5">
      <h2 className={SITE_H3}>{title}</h2>
      <div className="mt-3 space-y-4 text-[1.0625rem] leading-relaxed">
        {children}
      </div>
    </li>
  );
}

/** One task: the paper, the question to copy, the solution, Tim's results. */
export function TaskPage({
  task,
  rounds,
  locale,
}: {
  readonly task: LabTask;
  readonly rounds: readonly LabRound[];
  readonly locale: Locale;
}) {
  const position = LAB_TASKS.indexOf(task);
  const neighbours = [
    { label: "Aufgabe davor", task: LAB_TASKS[position - 1] },
    { label: "Aufgabe danach", task: LAB_TASKS[position + 1] },
  ];
  const { paper } = task;

  return (
    <article lang="de">
      <header
        data-day={task.part}
        className="bg-[var(--day-ground)] text-[var(--day-ink)]"
      >
        <div className={`${SITE_CONTAINER} pb-10 pt-4 sm:pb-14 lg:pt-8`}>
          <Link
            href={localizeHref("/tests", locale)}
            prefetch={false}
            className={SITE_LINK}
          >
            Alle acht Aufgaben
          </Link>
          <h1 className={`${SITE_H1} mt-5 max-w-[18ch]`}>{task.question.de}</h1>
          <p className="mt-5 text-lg">
            {task.name.de}, {task.hour} Uhr. {taskStatus(task, rounds)}.
          </p>
        </div>
      </header>

      <div
        className={`${SITE_CONTAINER} grid gap-10 pt-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16 lg:pt-14`}
      >
        <figure className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)] lg:self-start">
          <Image
            src={`/lab/papers/${paper.file}.webp`}
            width={paper.width}
            height={paper.height}
            alt={paper.alt}
            priority
            sizes="(min-width: 1024px) 38rem, calc(100vw - 2.5rem)"
            className={`${SITE_PAPER} mx-auto h-auto max-h-[calc(100svh-var(--nav-h)-7rem)] w-auto max-w-full`}
          />
          <figcaption className="mt-4 text-center text-base text-muted-foreground">
            Alles auf diesem Blatt ist erfunden.
          </figcaption>
        </figure>

        <ol>
          {task.promptOnly ? null : (
            <Step title="1. Speichere das Bild">
              <p>Lade es danach in deiner KI hoch.</p>
              <a
                href={`/lab/papers/${paper.file}.png`}
                download={`loehrning-${task.slug}.png`}
                className={SITE_BUTTON}
              >
                Bild speichern
              </a>
            </Step>
          )}
          <Step
            title={
              task.promptOnly
                ? "1. Kopiere die Frage"
                : "2. Kopiere die Frage dazu"
            }
          >
            {task.promptOnly ? (
              <p>Für diese Aufgabe brauchst du kein Bild.</p>
            ) : null}
            <blockquote className="border-l-2 border-foreground pl-4 text-lg">
              {task.prompt}
            </blockquote>
            <CopyPrompt prompt={task.prompt} />
            <p>
              Stell sie in einem neuen Chat, damit ältere Nachrichten die
              Antwort nicht verändern. Hier geht es zu{" "}
              {LAB_APPS.map((app, index) => (
                <span key={app.name}>
                  {index === 0
                    ? null
                    : index === LAB_APPS.length - 1
                      ? " und "
                      : ", "}
                  <a
                    href={app.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold underline decoration-1 underline-offset-4 hover:decoration-[3px]"
                  >
                    {app.name}
                    <span className="sr-only"> (öffnet in einem neuen Tab)</span>
                  </a>
                </span>
              ))}
              .
            </p>
          </Step>
          <Step
            title={
              task.promptOnly
                ? "2. Vergleiche mit der Lösung"
                : "3. Vergleiche mit der Lösung"
            }
          >
            <details className="group">
              <summary
                className={`${SITE_BUTTON_QUIET} list-none [&::-webkit-details-marker]:hidden`}
              >
                <span className="group-open:hidden">Lösung zeigen</span>
                <span className="hidden group-open:inline">
                  Lösung verbergen
                </span>
              </summary>
              <p className="mt-5 text-xl font-bold leading-relaxed">
                <mark className="box-decoration-clone bg-brand-acid px-1.5 py-0.5 text-foreground">
                  {task.answer}
                </mark>
              </p>
              <div className="mt-6">
                <SolutionCheck checks={task.checks} />
              </div>
              {task.sources ? (
                <p className="mt-5">
                  Quellen für die Lösung:{" "}
                  {task.sources.map((source, index) => (
                    <span key={source.href}>
                      {index > 0 ? ", " : null}
                      <a
                        href={source.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-4"
                      >
                        {source.label}
                        <span className="sr-only">
                          {" "}
                          (öffnet in einem neuen Tab)
                        </span>
                      </a>
                    </span>
                  ))}
                  .
                </p>
              ) : null}
              <p className="mt-5">
                Lag deine KI daneben?{" "}
                <a
                  href={answerMail(task)}
                  className="font-bold underline decoration-1 underline-offset-4 hover:decoration-[3px]"
                >
                  Schick mir ihre Antwort
                </a>
                .
              </p>
            </details>
          </Step>
          <li className="border-t border-foreground pb-9 pt-5">
            <h2 className={SITE_H3}>Tipp für den Alltag</h2>
            <p className="mt-3 text-[1.0625rem] leading-relaxed">
              {task.habit}
            </p>
            {task.warning ? (
              <p className="mt-3 text-[1.0625rem] font-bold leading-relaxed">
                {task.warning}
              </p>
            ) : null}
          </li>
        </ol>
      </div>

      <section className={`${SITE_CONTAINER} pt-8 lg:pt-14`}>
        <h2 className={SITE_H2}>Meine Ergebnisse</h2>
        <div className="mt-5">
          {rounds.length === 0 ? (
            <p className="max-w-[60ch] text-lg leading-relaxed">
              {task.firstRound
                ? "Diese Aufgabe ist für meine erste Runde geplant. Danach stehen hier die Antworten von ChatGPT, Gemini und Copilot im Wortlaut. "
                : "Diese Aufgabe habe ich noch nicht getestet. Für die erste Runde sind drei andere geplant. "}
              <Link
                href={localizeHref("/so-teste-ich", locale)}
                prefetch={false}
                className="underline underline-offset-4"
              >
                So teste ich
              </Link>
            </p>
          ) : (
            <div className="space-y-14">
              {rounds.map((round) => (
                <RoundResults key={round.testedTo} round={round} />
              ))}
            </div>
          )}
        </div>
      </section>

      <nav
        aria-label="Weitere Aufgaben"
        className={`${SITE_CONTAINER} mt-14 grid gap-px pb-16 sm:grid-cols-2 lg:mt-20 lg:pb-24`}
      >
        {neighbours.map(({ label, task: other }) =>
          other ? (
            <Link
              key={label}
              href={localizeHref(labTaskHref(other.slug), locale)}
              prefetch={false}
              data-day={other.part}
              className="group block bg-[var(--day-ground)] p-6 text-[var(--day-ink)] outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground sm:p-8"
            >
              <span className="block">
                {label}, {other.hour} Uhr
              </span>
              <span
                className={`${SITE_H3} mt-2 block group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4`}
              >
                {other.question.de}
              </span>
            </Link>
          ) : null,
        )}
      </nav>
    </article>
  );
}
