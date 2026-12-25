import Image from "next/image";
import Link from "next/link";
import {
  SITE_BUTTON,
  SITE_CONTAINER,
  SITE_H1,
  SITE_H2,
  SITE_H3,
  SITE_LEAD,
  SITE_LINK,
  SITE_PAPER,
} from "@/components/site/classes";
import { RoundGrid } from "@/features/lab/components/round-grid";
import type { LabRound } from "@/features/lab/lib/round-format";
import {
  DAY_PARTS,
  LAB_TASKS,
  labTaskHref,
  type LabTask,
} from "@/features/lab/lib/tasks";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { TIM_ENTITY } from "@/lib/seo/entity";
import { getWorkshops } from "@/features/workshops/catalog/workshops";
import { outlinePath } from "../lib/day";
import germany from "../lib/germany.json";
import { HOME_COPY } from "../lib/home-copy";
import { letterAnchor } from "@/lib/letter-anchor";
import { DayGlobe, type GlobeTask } from "./day-globe";
import { LetterForm } from "./letter-form";
import "@/components/site/bands.css";

const GERMANY = outlinePath(germany);

/** The few fields the globe needs, so nothing else travels to the browser. */
function globeTask(task: LabTask, locale: Locale): GlobeTask {
  const { file, width, height } = task.paper;
  return {
    slug: task.slug,
    hour: task.hour,
    part: task.part,
    name: task.name[locale],
    question: task.question[locale],
    href: localizeHref(labTaskHref(task.slug), locale),
    paper: { file, width, height },
  };
}

/** A paper that sticks out of the bottom edge of its coloured band. */
function PaperLink({
  task,
  locale,
}: {
  readonly task: LabTask;
  readonly locale: Locale;
}) {
  const { paper } = task;
  return (
    <Link
      href={localizeHref(labTaskHref(task.slug), locale)}
      prefetch={false}
      className="group grid grid-cols-[minmax(0,1fr)_40%] items-end gap-5 outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:-outline-offset-3 focus-visible:outline-[var(--day-ink)] sm:flex sm:flex-col sm:items-stretch sm:justify-between sm:gap-7"
    >
      <span className="block self-start pb-6 sm:pb-0">
        <span className="block text-lg">
          {HOME_COPY[locale].hero.hour(task.hour)}
        </span>
        <span
          className={`${SITE_H3} mt-1 block text-balance group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4`}
        >
          {task.question[locale]}
        </span>
      </span>
      <span
        className="block max-h-40 overflow-hidden px-2 pt-3 sm:max-h-[17rem] sm:px-3"
        style={{ aspectRatio: `${paper.width} / ${paper.height * 0.92}` }}
      >
        <Image
          src={`/lab/papers/${paper.file}.webp`}
          width={paper.width}
          height={paper.height}
          alt=""
          sizes="(min-width: 640px) 26rem, 40vw"
          className={`${SITE_PAPER} h-auto w-full transition-transform duration-200 group-hover:-translate-y-1.5 motion-reduce:transform-none motion-reduce:transition-none`}
        />
      </span>
    </Link>
  );
}

export function HomePage({
  locale,
  latest,
}: {
  readonly locale: Locale;
  /** The newest published round of each task that has one. */
  readonly latest: Readonly<Record<string, LabRound | undefined>>;
}) {
  const copy = HOME_COPY[locale];
  const tested = LAB_TASKS.filter((task) => latest[task.slug]).map(
    (task) => task.slug,
  );

  return (
    <div>
      <DayGlobe
        locale={locale}
        tasks={LAB_TASKS.map((task) => globeTask(task, locale))}
        outline={GERMANY}
        tested={tested}
      >
        <h1 className={`${SITE_H1} max-w-[14ch]`}>{copy.hero.title}</h1>
        <p className={`${SITE_LEAD} mt-5 max-w-[44ch]`}>{copy.hero.lead}</p>
      </DayGlobe>

      <section aria-labelledby="papers-title">
        <div
          className={`${SITE_CONTAINER} grid gap-x-16 gap-y-4 pb-10 pt-16 lg:grid-cols-2 lg:pb-14 lg:pt-28`}
        >
          <h2 id="papers-title" className={SITE_H2}>
            {copy.papers.title}
          </h2>
          <p className={`${SITE_LEAD} max-w-[46ch] text-muted-foreground`}>
            {copy.papers.lead}
          </p>
        </div>
        {DAY_PARTS.map((part) => (
          <div
            key={part.id}
            data-day={part.id}
            className="bg-[var(--day-ground)] text-[var(--day-ink)]"
          >
            <div
              className={`${SITE_CONTAINER} grid gap-x-12 gap-y-6 pt-8 sm:grid-cols-2 lg:grid-cols-[13rem_minmax(0,1fr)_minmax(0,1fr)] lg:pt-12`}
            >
              <h3
                className={`${SITE_H2} sm:col-span-2 lg:col-span-1 lg:text-4xl`}
              >
                {part.name[locale]}
              </h3>
              {LAB_TASKS.filter((task) => task.part === part.id).map((task) => (
                <PaperLink key={task.slug} task={task} locale={locale} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <section
        className={`${SITE_CONTAINER} grid gap-x-16 gap-y-10 py-16 lg:grid-cols-2 lg:py-28`}
      >
        <div>
          <h2 className={SITE_H2}>{copy.round.title}</h2>
          <div className="mt-5 max-w-[54ch] space-y-4 text-lg leading-relaxed">
            {copy.round.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <Link
            href={localizeHref("/so-teste-ich", locale)}
            prefetch={false}
            className={`${SITE_LINK} mt-4`}
          >
            {copy.round.rules}
          </Link>
        </div>
        <RoundGrid
          tasks={LAB_TASKS.filter((task) => task.firstRound)}
          latest={latest}
          locale={locale}
        />
      </section>

      <section className={`${SITE_CONTAINER} pb-16 lg:pb-28`}>
        <div className="grid gap-x-16 gap-y-4 lg:grid-cols-2">
          <h2 className={SITE_H2}>{copy.workshops.title}</h2>
          <p className={`${SITE_LEAD} max-w-[46ch] text-muted-foreground`}>
            {copy.workshops.lead}
          </p>
        </div>
        <ul className="mt-10 border-b border-foreground">
          {getWorkshops(locale).map((workshop) => (
            <li key={workshop.slug} className="border-t border-foreground">
              <Link
                href={localizeHref(`/workshops/${workshop.slug}`, locale)}
                prefetch={false}
                className="group grid gap-x-16 gap-y-1 py-5 outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground lg:grid-cols-2"
              >
                <span
                  className={`${SITE_H3} group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4`}
                >
                  {workshop.title}
                </span>
                <span className="flex flex-wrap items-baseline justify-between gap-x-8 text-lg text-muted-foreground">
                  <span>{workshop.topic}</span>
                  <span>
                    {workshop.minutesLive
                      ? copy.workshops.live(workshop.minutesLive)
                      : copy.workshops.self}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <a href={`#${letterAnchor("workshop")}`} className={`${SITE_BUTTON} mt-8`}>
          {copy.workshops.ask}
        </a>
      </section>

      <section className={`${SITE_CONTAINER} pb-16 lg:pb-28`}>
        <div className="grid gap-x-16 gap-y-4 lg:grid-cols-2">
          <h2 className={SITE_H2}>{copy.apps.title}</h2>
          <p className={`${SITE_LEAD} max-w-[46ch] text-muted-foreground`}>
            {copy.apps.lead}
          </p>
        </div>
        <ul className="mt-10 grid gap-x-10 gap-y-14 lg:grid-cols-[1.6fr_1fr]">
          {copy.apps.items.map((app) => (
            <li key={app.name}>
              <Image
                src={app.image}
                width={app.width}
                height={app.height}
                alt={app.alt}
                sizes="(min-width: 1024px) 44rem, 100vw"
                className="h-auto w-full border border-hairline"
              />
              <h3 className={`${SITE_H3} mt-5`}>{app.name}</h3>
              <p className="mt-2 max-w-[52ch] text-lg leading-relaxed">
                {app.text}
              </p>
              <p className="mt-2 flex flex-wrap gap-x-7">
                <Link
                  href={localizeHref(app.href, locale)}
                  prefetch={false}
                  className={SITE_LINK}
                >
                  {app.action}
                </Link>
                <a
                  href={app.code}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={SITE_LINK}
                >
                  {copy.apps.code}
                  <span className="sr-only"> ({app.name})</span>
                </a>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-brand-acid text-foreground">
        <div className={`${SITE_CONTAINER} py-14 lg:py-24`}>
          <h2 className={SITE_H2}>{copy.letter.title}</h2>
          <div className="mt-6 lg:mt-10">
            <LetterForm locale={locale} />
          </div>
        </div>
      </section>

      <section
        className={`${SITE_CONTAINER} grid gap-x-16 gap-y-8 py-16 sm:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-2 lg:py-28`}
      >
        <Image
          src={TIM_ENTITY.portraitPath}
          width={800}
          height={800}
          alt={copy.about.portraitAlt}
          sizes="(min-width: 1024px) 34rem, (min-width: 640px) 15rem, 60vw"
          className="h-auto w-3/5 sm:w-full lg:max-w-[30rem]"
        />
        <div>
          <h2 className={SITE_H2}>{copy.about.title}</h2>
          <p className="mt-5 max-w-[54ch] text-lg leading-relaxed">
            {copy.about.text}
          </p>
          <dl className="mt-7 max-w-[34rem] border-b border-hairline">
            {copy.about.jobs.map(([years, company, role]) => (
              <div
                key={company}
                className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-x-4 border-t border-hairline py-2.5"
              >
                <dt className="text-muted-foreground">{years}</dt>
                <dd>
                  {company}, {role}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-muted-foreground">{copy.about.note}</p>
          <Link
            href={localizeHref("/ueber-mich", locale)}
            prefetch={false}
            className={`${SITE_LINK} mt-2`}
          >
            {copy.about.more}
          </Link>
        </div>
      </section>

      <p
        className={`${SITE_CONTAINER} pb-8 text-sm leading-relaxed text-muted-foreground`}
      >
        {copy.credit}
      </p>
    </div>
  );
}
