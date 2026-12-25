import type { Metadata } from "next";
import { PageHead } from "@/components/site/page-head";
import {
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H2,
  SITE_H3,
  SITE_PAPER,
} from "@/components/site/classes";
import {
  courseExcerpt,
  CourseLanding,
  CourseLessonPlan,
  CourseNextLink,
  CourseNote,
  CourseNotes,
  CourseOutcomes,
  CoursePicture,
  CourseStart,
  finalQuizFacts,
  lessonTask,
  type CourseExcerpt,
} from "@/features/courses/components/course-landing-sections";
import { TechnicalCourseProgressBar } from "@/features/courses/components/technical-course-progress";
import type {
  ClaimCheckerProps,
  ClaimVerdict,
} from "@/features/courses/widgets/components/lab/claim-checker";
import { JsonLd, ORG_ID, SITE_URL } from "@/lib/seo/json-ld";
import {
  getAllLessons,
  getBlocks,
  getCourseConfig,
} from "@/features/courses/core/data";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { resolveFoundationCourseContentLocale } from "@/features/courses/core/localization";
import {
  buildLocaleAlternates,
  localizeHref,
  type Locale,
} from "@/lib/i18n/locale";

const COURSE_SLUG = "ki-und-gesellschaft" as const;
const COURSE_PATH = "/ki-und-gesellschaft";

interface LandingCopy {
  readonly metadata: {
    readonly title: string;
    readonly description: string;
    readonly openGraphTitle: string;
    readonly openGraphDescription: string;
  };
  readonly graph: {
    readonly home: string;
    readonly courseName: string;
    readonly description: string;
    readonly audience: string;
    readonly teaches: readonly string[];
  };
  readonly heading: string;
  readonly introduction: string;
  readonly start: string;
  readonly facts: string;
  readonly progressLabel: string;
  readonly lessonsLabel: string;
  readonly excerpt: {
    readonly heading: string;
    readonly body: string;
    readonly checksHeading: string;
    readonly show: string;
    readonly hide: string;
    readonly verdicts: Readonly<Record<ClaimVerdict, string>>;
    readonly source: (lesson: number) => string;
  };
  readonly outcomesHeading: string;
  readonly outcomes: readonly string[];
  readonly curriculumHeading: string;
  readonly curriculumIntro: string;
  readonly minutes: (count: number) => string;
  readonly quiz: (quiz: ReturnType<typeof finalQuizFacts>) => string;
  readonly nextCourse: string;
  readonly notesHeading: string;
  readonly evidenceHeading: string;
  readonly evidence: readonly string[];
  readonly limitsHeading: string;
  readonly limits: readonly string[];
}

const LANDING_COPY: Readonly<Record<Locale, LandingCopy>> = {
  de: {
    metadata: {
      title: "KI und Gesellschaft: Jobzahlen, Fakes und Fairness prüfen",
      description:
        "Kostenloser Kurs mit 3 Modulen, 8 Lektionen mit Übung und 40 Minuten Lernzeit. Jobschlagzeilen entschlüsseln, virale Videos prüfen, Fairness messen.",
      openGraphTitle: "KI und Gesellschaft: Zahlen, Fakes, Fairness prüfen",
      openGraphDescription:
        "Jobschlagzeilen entschlüsseln, Detektoralarme nachrechnen, Fairness-Maße vergleichen. 3 Module, 8 Lektionen mit Übung, 40 Minuten.",
    },
    graph: {
      home: "Start",
      courseName: "KI und Gesellschaft: Jobzahlen, Fakes und Fairness prüfen",
      description:
        "Onlinekurs mit Übungen zu Jobzahlen, synthetischen Medien und Fairness in datenbasierten Entscheidungen.",
      audience: "Erwachsene ohne technische Vorkenntnisse",
      teaches: [
        "Jobschlagzeilen nach Exposition, Potenzial, Prognose und gemessener Wirkung unterscheiden",
        "Virale Videos auf Herkunft und Kontext prüfen und Detektorwerte nachrechnen",
        "Fehlerraten je Gruppe lesen und den Zielkonflikt zwischen Fairness-Maßen erklären",
      ],
    },
    heading: "Jobzahlen, Fakes und Fairness prüfen",
    introduction:
      "Im Kurs KI und Gesellschaft entschlüsselst du Schlagzeilen über Jobs, prüfst ein virales Video und rechnest nach, was der Alarm eines Fake-Detektors wert ist. Technikwissen brauchst du nicht.",
    start: "Mit Lernkonto starten",
    facts:
      "Die acht Lektionen dauern zusammen etwa 40 Minuten. Der Kurs und das Lernkonto kosten nichts.",
    progressLabel: "Fortschritt in KI und Gesellschaft",
    lessonsLabel: "Lektionen",
    excerpt: {
      heading: "Stimmt dieser Beitrag?",
      body: "Er wird gerade überall geteilt. Fünf Behauptungen sind unterstrichen. Vergleiche sie mit dem, was die Prüfung ergeben hat.",
      checksHeading: "Das hat die Prüfung ergeben",
      show: "Lösung zeigen",
      hide: "Lösung verbergen",
      verdicts: {
        supported: "Belegt",
        contradicted: "Widerlegt",
        missing: "Ohne Beleg",
      },
      source: (lesson) =>
        `Diese Übung gehört zu Lektion ${lesson}. Beitrag, Orte und Ergebnisse sind erfunden.`,
    },
    outcomesHeading: "Das kannst du danach",
    outcomes: [
      "Du erkennst, was eine Schlagzeile wie „X % der Jobs“ misst: ob Technik eine Arbeit berührt, ob sie sie ersetzen könnte, was jemand vorhersagt oder was wirklich passiert ist.",
      "Du prüfst ein virales Video in fünf Schritten und meldest es an der richtigen Stelle.",
      "Du kannst erklären, warum zwei Fairness-Maße nicht zugleich gelten, und fragst nach den Fehlern je Gruppe.",
    ],
    curriculumHeading: "Lehrplan",
    curriculumIntro:
      "Zu jeder Lektion gehört eine Übung. Die Lektionen öffnen sich, sobald du mit deinem Lernkonto angemeldet bist.",
    minutes: (count) => `${count} Min.`,
    quiz: ({ questions, minutes, percent }) =>
      `Nach der letzten Lektion öffnet sich ein Abschlussquiz mit ${questions} Fragen und ${minutes} Minuten Zeit. Ab ${percent} Prozent hast du bestanden und kannst deinen Lernnachweis als PDF herunterladen.`,
    nextCourse: "Weiter zum EU AI Act",
    notesHeading: "Lernnachweis und Quellen",
    evidenceHeading: "Was der Lernnachweis festhält",
    evidence: [
      "Er dokumentiert den Abschluss dieses Kurses und das Ergebnis des lokal durchgeführten Abschlussquiz.",
      "Er ist nicht akkreditiert, nicht servergeprüft und keine amtliche oder berufliche Qualifikation.",
    ],
    limitsHeading: "Quellen und Grenzen",
    limits: [
      "Quellen und zeitabhängige Aussagen werden in den einzelnen Lektionen ausgewiesen.",
      "Der Kurs ersetzt keine Rechtsberatung und keine Prüfung eines konkreten Beschäftigungs- oder Diskriminierungsfalls.",
    ],
  },
  en: {
    metadata: {
      title: "AI and Society: check jobs figures, fakes, and fairness",
      description:
        "Free course with 3 modules, 8 hands-on lessons, and 40 minutes of study. Decode jobs headlines, verify viral videos, measure fairness.",
      openGraphTitle: "AI and Society: check numbers, fakes, and fairness",
      openGraphDescription:
        "Decode jobs headlines, work out detector alerts, compare fairness measures. 3 modules, 8 hands-on lessons, 40 minutes.",
    },
    graph: {
      home: "Home",
      courseName: "AI and Society: check jobs figures, fakes, and fairness",
      description:
        "Hands-on online course on jobs figures, synthetic media, and fairness in data-supported decisions.",
      audience: "Adults without a technical background",
      teaches: [
        "Tell exposure, potential, forecasts and measured effects apart in jobs headlines",
        "Verify viral videos by provenance and context and work out what detector scores mean",
        "Read error rates per group and explain the trade-off between fairness measures",
      ],
    },
    heading: "Check jobs figures, fakes and fairness",
    introduction:
      "In AI and Society you decode headlines about jobs, check a viral video and work out what an alert from a fake detector is worth. You need no technical background.",
    start: "Start with a learning account",
    facts:
      "The eight lessons take about 40 minutes in total. The course and the learning account are free.",
    progressLabel: "AI and Society course progress",
    lessonsLabel: "lessons",
    excerpt: {
      heading: "Is this post true?",
      body: "It is being shared everywhere. Five claims are underlined. Compare them with what the check found.",
      checksHeading: "What the check found",
      show: "Show the solution",
      hide: "Hide the solution",
      verdicts: {
        supported: "Supported",
        contradicted: "Refuted",
        missing: "No evidence",
      },
      source: (lesson) =>
        `This exercise is part of lesson ${lesson}. The post, places and results are invented.`,
    },
    outcomesHeading: "What you can do afterwards",
    outcomes: [
      "You can tell what a headline such as “X% of jobs” measures: whether technology touches a job, whether it could replace it, what someone predicts, or what actually happened.",
      "You check a viral video in five steps and report it in the right place.",
      "You can explain why two fairness measures cannot both hold, and you ask for the errors per group.",
    ],
    curriculumHeading: "Course plan",
    curriculumIntro:
      "Every lesson comes with an exercise. The lessons open once you are signed in with your learning account.",
    minutes: (count) => `${count} min`,
    quiz: ({ questions, minutes, percent }) =>
      `After the last lesson a final quiz opens, with ${questions} questions and ${minutes} minutes to answer them. You pass with ${percent} percent and can then download your completion record as a PDF.`,
    nextCourse: "Continue to the EU AI Act",
    notesHeading: "Completion record and sources",
    evidenceHeading: "What the completion record establishes",
    evidence: [
      "It records completion of this course and the result of the locally administered final quiz.",
      "It is not accredited, server-verified, or an official or professional qualification.",
    ],
    limitsHeading: "Sources and limits",
    limits: [
      "Sources and time-dependent claims are identified in the individual lessons.",
      "The course is not legal advice and does not assess a specific employment or discrimination case.",
    ],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = resolveFoundationCourseContentLocale(
    COURSE_SLUG,
    await getRequestLocale(),
  );
  const copy = LANDING_COPY[locale];
  const localizedPath = localizeHref(COURSE_PATH, locale);
  const alternates = buildLocaleAlternates(COURSE_PATH, ["de", "en"]);

  return {
    title: copy.metadata.title,
    description: copy.metadata.description,
    robots: { index: true, follow: true },
    alternates: { ...alternates, canonical: localizedPath },
    openGraph: {
      title: copy.metadata.openGraphTitle,
      description: copy.metadata.openGraphDescription,
      url: `${SITE_URL}${localizedPath}`,
      type: "website",
      locale: locale === "en" ? "en_GB" : "de_DE",
      alternateLocale: [locale === "en" ? "de_DE" : "en_GB"],
      // The share image is this route's opengraph-image.tsx (the Lemons card).
    },
  };
}

function courseGraph(locale: Locale) {
  const copy = LANDING_COPY[locale].graph;
  const localizedPath = localizeHref(COURSE_PATH, locale);
  const localizedHome = localizeHref("/", locale);
  const pageUrl = `${SITE_URL}${localizedPath}`;

  return {
    "@context": "https://schema.org" as const,
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: copy.home,
            item: `${SITE_URL}${localizedHome === "/" ? "" : localizedHome}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: copy.courseName,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "Course",
        "@id": `${pageUrl}#course`,
        url: pageUrl,
        name: copy.courseName,
        description: copy.description,
        provider: { "@id": ORG_ID },
        inLanguage: locale,
        isAccessibleForFree: true,
        educationalLevel: "Beginner",
        teaches: copy.teaches,
        audience: {
          "@type": "EducationalAudience",
          educationalRole: "student",
          audienceType: copy.audience,
        },
        hasCourseInstance: {
          "@type": "CourseInstance",
          courseMode: "online",
          courseWorkload: "PT40M",
          inLanguage: locale,
        },
      },
    ],
  };
}

/**
 * The course's own claim check: the post as it is shared, what the check
 * found, and the solution behind a native disclosure.
 */
function PostExercise({
  excerpt,
  copy,
}: {
  readonly excerpt: CourseExcerpt<ClaimCheckerProps>;
  readonly copy: LandingCopy["excerpt"];
}) {
  const { claims, draft, sources } = excerpt.exercise.props;
  const quoteOf = (claimId: string) =>
    draft.find((segment) => segment.claimId === claimId)?.text ?? "";
  return (
    <section className={`${SITE_CONTAINER} pt-14 lg:pt-24`}>
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <h2 className={SITE_H2}>{copy.heading}</h2>
          <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-muted-foreground">
            {copy.body}
          </p>
          <blockquote
            className={`${SITE_PAPER} mt-8 px-6 py-7 text-[1.375rem] font-bold leading-[1.5] text-pretty sm:px-10 sm:py-10 sm:text-[1.75rem]`}
          >
            {draft.map((segment, index) =>
              segment.claimId ? (
                <span
                  key={index}
                  className="underline decoration-[#b73a15] decoration-[3px] underline-offset-[6px]"
                >
                  {segment.text}
                </span>
              ) : (
                segment.text
              ),
            )}
          </blockquote>
        </div>
        <div className="min-w-0">
          <h3 className={SITE_H3}>{copy.checksHeading}</h3>
          <dl className="mt-4 border-b border-border">
            {sources.map((source) => (
              <div
                key={source.id}
                className="border-t border-border py-4 text-[1.0625rem] leading-relaxed"
              >
                <dt className="font-bold">{source.label}</dt>
                <dd className="mt-1">{source.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <details className="group mt-8">
        <summary
          className={`${SITE_BUTTON_QUIET} list-none [&::-webkit-details-marker]:hidden`}
        >
          <span className="group-open:hidden">{copy.show}</span>
          <span className="hidden group-open:inline">{copy.hide}</span>
        </summary>
        <ul className="mt-7 border-b border-border">
          {claims.map((claim) => (
            <li
              key={claim.id}
              className="grid gap-x-8 gap-y-1 border-t border-border py-4 text-[1.0625rem] leading-relaxed lg:grid-cols-[minmax(0,1.1fr)_8rem_minmax(0,2fr)]"
            >
              <span className="min-w-0">{quoteOf(claim.id)}</span>
              <strong>{copy.verdicts[claim.verdict]}</strong>
              <span className="min-w-0">{claim.why}</span>
            </li>
          ))}
        </ul>
      </details>
      <p className="mt-5 text-muted-foreground">
        {copy.source(excerpt.position)}
      </p>
    </section>
  );
}

export default async function KiUndGesellschaftLandingPage() {
  const locale = resolveFoundationCourseContentLocale(
    COURSE_SLUG,
    await getRequestLocale(),
  );
  const copy = LANDING_COPY[locale];
  const lessons = getAllLessons(COURSE_SLUG, locale);
  const post = courseExcerpt<ClaimCheckerProps>(
    lessons,
    "fakes-2-1",
    "claim-checker",
  );
  const coursePath = `${COURSE_PATH}/kurs`;

  return (
    <>
      <JsonLd
        data={courseGraph(locale)}
        id="ki-und-gesellschaft-landing-jsonld"
      />
      <CourseLanding courseId={COURSE_SLUG} lang={locale}>
        {/* The band runs on below the head: the crowd stands on its lower edge. */}
        <div data-band="pink">
          <PageHead
            band="pink"
            title={copy.heading}
            titleClassName="max-w-[15ch]"
            className="[&>div]:pb-10 lg:[&>div]:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:[&>div]:pb-14"
            picture={
              <div className="min-w-0">
                <p className="max-w-[46ch] text-lg leading-relaxed text-pretty">
                  {copy.introduction}
                </p>
                <div className="mt-7">
                  <CourseStart
                    href={localizeHref(coursePath, locale)}
                    label={copy.start}
                    facts={copy.facts}
                    progress={
                      <TechnicalCourseProgressBar
                        courseSlug={COURSE_SLUG}
                        totalLessons={lessons.length}
                        label={copy.progressLabel}
                        unitLabel={copy.lessonsLabel}
                      />
                    }
                  />
                </div>
              </div>
            }
          />
          <div className={SITE_CONTAINER}>
            <CoursePicture
              slug={COURSE_SLUG}
              sizes="(min-width: 1280px) 74rem, (min-width: 640px) 94vw, 150vw"
              className="aspect-[4/3] sm:aspect-[16/7]"
            />
          </div>
        </div>

        {post ? <PostExercise excerpt={post} copy={copy.excerpt} /> : null}

        <div className={`${SITE_CONTAINER} pt-16 lg:pt-28`}>
          <CourseOutcomes
            wide
            title={copy.outcomesHeading}
            items={copy.outcomes}
          />
        </div>

        <CourseLessonPlan
          title={copy.curriculumHeading}
          intro={copy.curriculumIntro}
          modules={getBlocks(COURSE_SLUG, locale).map((block) => ({
            id: block.id,
            title: block.title,
            lessons: block.lessons.map((lesson) => ({
              id: lesson.id,
              title: lesson.title,
              task: lessonTask(lesson),
              minutes: copy.minutes(lesson.durationMinutes),
              href: localizeHref(
                `${coursePath}/${block.id}#lesson=${lesson.id}`,
                locale,
              ),
            })),
          }))}
        >
          <p>{copy.quiz(finalQuizFacts(getCourseConfig(COURSE_SLUG, locale)))}</p>
          <CourseNextLink href={localizeHref("/eu-ai-act-kurs", locale)}>
            {copy.nextCourse}
          </CourseNextLink>
        </CourseLessonPlan>

        <CourseNotes title={copy.notesHeading}>
          <CourseNote title={copy.evidenceHeading}>
            {copy.evidence.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </CourseNote>
          <CourseNote title={copy.limitsHeading}>
            {copy.limits.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </CourseNote>
        </CourseNotes>
      </CourseLanding>
    </>
  );
}
