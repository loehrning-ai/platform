import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONTAINER, SITE_H2, SITE_H3 } from "@/components/site/classes";
import { PageHead } from "@/components/site/page-head";
import { books } from "@/features/books/lib/books";
import { COURSE_CATALOG } from "@/features/courses/catalog/catalog";
import { getWorkshopTimeLimitMinutes } from "@/features/courses/core/config";
import { getRounds } from "@/features/lab/lib/rounds";
import { LAB_TASKS } from "@/features/lab/lib/tasks";
import { isGatedCoursePath } from "@/lib/auth/routes";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import {
  buildLocaleAlternates,
  localizeHref,
  type Locale,
} from "@/lib/i18n/locale";
import { HELP_COPY } from "@/lib/i18n/public-info-copy";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import {
  getRuntimeFeatures,
  type RuntimeFeatures,
} from "@/lib/runtime-features";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";
import { helpText, type HelpFacts, type HelpText } from "./hilfe-copy";
import { TEXT_LINK } from "./text-layout";

const PATH = "/hilfe";
const ARTICLE_4_SOURCE =
  "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32026R1744";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const copy = HELP_COPY[locale].metadata;
  const localizedPath = localizeHref(PATH, locale);
  const metadata = createPublicPageMetadata({
    title: copy.title,
    description: copy.description,
    path: localizedPath,
    locale,
  });

  return {
    ...metadata,
    alternates: {
      ...buildLocaleAlternates(PATH, contentLocalesForPath(PATH)),
      canonical: localizedPath,
    },
    openGraph: metadata.openGraph
      ? {
          ...metadata.openGraph,
          locale: locale === "de" ? "de_DE" : "en_GB",
        }
      : metadata.openGraph,
  };
}

function helpFacts(features: RuntimeFeatures): HelpFacts {
  const accountCourses = COURSE_CATALOG.filter((course) =>
    isGatedCoursePath(course.startHref),
  ).length;
  const quizMinutes = COURSE_CATALOG.map((course) =>
    getWorkshopTimeLimitMinutes(course.slug),
  ).filter((minutes) => minutes > 0);

  return {
    tested: LAB_TASKS.some((task) => getRounds(task.slug).length > 0),
    taskCount: LAB_TASKS.length,
    courseCount: COURSE_CATALOG.length,
    accountCourses,
    openCourses: COURSE_CATALOG.length - accountCourses,
    quizMinutes: {
      min: Math.min(...quizMinutes),
      max: Math.max(...quizMinutes),
    },
    bookCount: books.length,
    account:
      features.account &&
      (features.magicLink || features.google || features.github),
    signIn: {
      google: features.google,
      github: features.github,
      email: features.magicLink,
    },
    feedbackForm: features.feedback,
    ownAi: features.agentAccess,
  };
}

/** One question or limitation: a line, the heading, the text beside it. */
const ROW =
  "grid gap-x-16 gap-y-2 border-t border-foreground py-6 lg:grid-cols-2 lg:py-8";
const ROW_TITLE = `${SITE_H3} max-w-[28ch] text-balance`;
const ROW_TEXT = "max-w-[56ch] text-lg leading-relaxed";

function HilfeContent({
  locale,
  text,
}: {
  readonly locale: Locale;
  readonly text: HelpText;
}) {
  const { limits } = text;
  const topics = [
    ...text.groups.flatMap((group) => group.questions),
    { id: "grenzen", topic: limits.topic, question: limits.question },
  ];

  return (
    <article className="pb-20 lg:pb-28">
      <PageHead
        band="sky"
        title={text.title}
        lead={text.lead}
        picture={
          <nav
            aria-label={text.indexLabel}
            data-help-topic-index
            className="min-w-0 lg:self-start lg:pt-3"
          >
            <ol className="border-b border-[var(--day-line)] min-[390px]:columns-2 min-[390px]:gap-x-4 sm:gap-x-8">
              {topics.map((item) => (
                <li
                  key={item.id}
                  className="break-inside-avoid border-t border-[var(--day-line)]"
                >
                  <Link
                    href={localizeHref(`${PATH}#${item.id}`, locale)}
                    className="flex min-h-11 items-center py-2 text-[1.0625rem] leading-snug underline-offset-4 outline-none hover:underline focus-visible:outline-3 focus-visible:outline-solid focus-visible:-outline-offset-3 focus-visible:outline-[var(--day-ink)]"
                  >
                    {item.topic}
                    <span className="sr-only">: {item.question}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        }
      />

      {text.groups.map((group) => (
        <section
          key={group.title}
          aria-label={group.title}
          className={`${SITE_CONTAINER} pt-12 lg:pt-20`}
        >
          <h2 className={SITE_H2}>{group.title}</h2>
          <div className="mt-6 lg:mt-9">
            {group.questions.map((item) => (
              <div key={item.id} id={item.id} className={ROW}>
                <h3 className={ROW_TITLE}>{item.question}</h3>
                <div className={ROW_TEXT}>{item.answer}</div>
              </div>
            ))}
          </div>
        </section>
      ))}

      <section
        id="grenzen"
        aria-labelledby="grenzen-titel"
        className={`${SITE_CONTAINER} pt-12 lg:pt-20`}
        data-limit-anchor="true"
        data-limitations-ledger
      >
        <h2 id="grenzen-titel" className={`${SITE_H2} max-w-[20ch]`}>
          {limits.question}
        </h2>
        <p className={`${ROW_TEXT} mt-4`}>
          {limits.reviewed(
            <time dateTime="2026-08-08">{limits.reviewedDate}</time>,
            <a href={ARTICLE_4_SOURCE} className={TEXT_LINK}>
              EUR-Lex
            </a>,
          )}
        </p>
        <ol className="mt-6 lg:mt-9">
          {limits.items.map((item) => (
            <li key={item.title} className={ROW}>
              <h3 className={ROW_TITLE}>{item.title}</h3>
              <p className={ROW_TEXT}>{item.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <aside className={SITE_CONTAINER}>
        <p className="border-t border-foreground pt-6 text-lg leading-relaxed">
          {text.updates}
        </p>
      </aside>
    </article>
  );
}

export default async function HilfePage() {
  const locale = await getRequestLocale();
  return (
    <HilfeContent
      locale={locale}
      text={helpText(locale, helpFacts(getRuntimeFeatures()))}
    />
  );
}
