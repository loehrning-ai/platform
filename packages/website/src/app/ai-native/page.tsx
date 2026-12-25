import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/site/page-head";
import {
  SITE_CONTAINER,
  SITE_H2,
  SITE_LINK,
  SITE_ROW,
  SITE_ROW_TITLE,
} from "@/components/site/classes";
import {
  courseExcerpt,
  CourseLanding,
  CourseLessonPlan,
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
import { getAiNativeTrustSignals } from "@/features/courses/ai-native/lib/content";
import {
  getCourseMeta,
  getModuleLessons,
  getModules,
} from "@/features/courses/ai-native/lib/data";
import { getGlossaryEntries } from "@/features/courses/ai-native/lib/glossary";
import { getCourseConfig } from "@/features/courses/core/data";
import { resolveFoundationCourseContentLocale } from "@/features/courses/core/localization";
import { evaluateNumber } from "@/features/courses/lesson-engine/lib/expression";
import type { CalculatorProps } from "@/features/courses/widgets/components/lab/calculator";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import {
  buildLocaleAlternates,
  localizeHref,
  type Locale,
} from "@/lib/i18n/locale";
import { JsonLd, ORG_ID, SITE_URL } from "@/lib/seo/json-ld";

type QuizFacts = ReturnType<typeof finalQuizFacts>;

const COURSE_PATH = "/ai-native";

const OPERATOR_PATH = "/kurse/open-source/ai-native-operator";

const LANDING_COPY = {
  de: {
    title: "Mit KI arbeiten: messen, absichern, belegen",
    description:
      "Kostenloser Kurs mit 4 Modulen und 9 Lektionen, je mit Übung. Netto-Zeit messen, Kontext und Werkzeugrechte begrenzen, zitierte Antworten prüfen und einen Ablauf mit Freigabe testen. Unabhängig vom Werkzeug.",
    home: "Start",
    courses: "Kurse",
    courseName: "Mit KI arbeiten",
    graphDescription:
      "Werkzeugunabhängiger Kurs zur eigenen Arbeit mit KI: Nutzen messen, Kontext und Rechte begrenzen, Quellen prüfen, Abläufe mit Freigabe absichern.",
    audience: "Berufstätige, Selbstständige und Studierende",
    teaches: [
      "Netto-Zeit einer KI-gestützten Aufgabe messen",
      "Werkzeugrechte gegen Prompt-Injection begrenzen",
      "zitierte KI-Antworten gegen Quellen prüfen",
      "einen Ablauf mit Prüfungen, Fehlerpfad und Freigabe testen",
    ],
    heading: "Mit KI arbeiten: erst messen, dann automatisieren",
    intro:
      "Du misst, ob sich KI für eine Aufgabe lohnt, und legst fest, was ein Werkzeug sehen und tun darf. Danach baust du einen Ablauf und testest ihn mit vorbereiteten Fehlern.",
    start: "Mit Lektion 1 beginnen",
    workspace: "Kursübersicht öffnen",
    facts: (minutes: number) =>
      `Die neun Lektionen dauern zusammen etwa ${minutes} Minuten. Der Kurs kostet nichts, du brauchst nur ein Lernkonto. Er gilt für jedes KI-Werkzeug.`,
    progressLabel: "Fortschritt in Mit KI arbeiten",
    lessonsLabel: "Lektionen",
    outcomesHeading: "Das kannst du danach",
    outcomes: [
      "Du misst, ob KI bei einer Aufgabe unterm Strich Zeit spart, und wählst die Aufgaben, mit denen du anfängst.",
      "Du gibst einem Werkzeug nur die Rechte, die es braucht. Eine eingeschleuste Anweisung kann dann wenig anrichten.",
      "Du prüfst zitierte Antworten an der Quelle und erkennst veraltete Notizen.",
      "Du testest einen Ablauf mit Prüfungen und Freigabe und planst einen Pilot, der ein klares Ende hat.",
    ],
    excerpt: {
      heading: "Wie lange dauert es wirklich?",
      body: ({ rework, reworkMinutes }: { rework: string; reworkMinutes: string }) =>
        `Mit KI ist der Entwurf schnell da. Dazu kommen das Prüfen und die Nacharbeit, in diesem Beispiel bei ${rework} der Durchgänge und dann ${reworkMinutes} Minuten.`,
      total: "Mit KI zusammen",
      unit: "Min.",
      saved: (minutes: string) =>
        `Übrig bleiben ${minutes} Minuten pro Durchgang.`,
      source: (lesson: number) =>
        `In Lektion ${lesson} rechnest du das mit einer eigenen Aufgabe durch.`,
    },
    curriculumHeading: "Lehrplan",
    curriculumIntro:
      "Zu jeder Lektion gehören eine Übung und zwei Fragen. Die Lektionen öffnen sich, sobald du mit deinem Lernkonto angemeldet bist.",
    minutes: (count: number) => `${count} Min.`,
    quiz: ({ questions, minutes, percent }: QuizFacts) =>
      `Nach der letzten Lektion öffnet sich ein Abschlussquiz mit ${questions} Fragen und ${minutes} Minuten Zeit. Ab ${percent} Prozent hast du bestanden und kannst deine Teilnahmebestätigung als PDF herunterladen.`,
    scopeBefore: "Dieser Kurs betrifft deine eigene tägliche Arbeit. Der Kurs ",
    scopeLink: "AI-Native Operator",
    scopeAfter: " behandelt KI auf Ebene der ganzen Organisation.",
    resourcesHeading: "Passt dazu",
    resources: [
      {
        href: "/ki-fuehrerschein",
        label: "KI-Führerschein",
        output: "Der Kurs davor. Er zeigt, welche Daten in ein KI-Tool dürfen.",
      },
      {
        href: "/ai-native/glossar",
        label: "Glossar",
        output: (terms: number) => `${terms} Begriffe aus dem Kurs, ohne Anmeldung lesbar.`,
      },
      {
        href: "/demos",
        label: "Praxisbeispiele",
        output: "Übungen aus den Workshops, mit erfundenen Daten.",
      },
    ],
    notesHeading: "Gut zu wissen",
    accessHeading: "Zugang und Übungen",
    access: [
      "Der Kurs braucht ein kostenloses Lernkonto, ohne Zahlungsdaten.",
      "Die Live-Übung nutzt ein echtes Modell, wenn der Live-Modus verfügbar ist. Sonst siehst du aufgezeichnete, als solche gekennzeichnete Beispiele.",
      "Der Kurs erklärt keine einzelnen Produkte. Wie du Werkzeuge einrichtest, steht in deren Dokumentation.",
    ],
    recordHeading: "Nachweis und Herkunft",
    record: [
      "Die lokale Teilnahmebestätigung beruht auf gespeichertem Fortschritt und Selbstprüfung und ist keine externe Prüfung, Akkreditierung oder Konformitätsbestätigung.",
    ],
  },
  en: {
    title: "Working with AI: measure, safeguard, cite",
    description:
      "Free course with 4 modules and 9 lessons, each with an exercise. Measure net time, limit context and tool permissions, check cited answers and test a workflow with approval. Whatever the tool.",
    home: "Home",
    courses: "Courses",
    courseName: "Working with AI",
    graphDescription:
      "A tool-neutral course on your own work with AI: measure the benefit, limit context and permissions, check sources, safeguard workflows with approval.",
    audience: "Professionals, independent workers and students",
    teaches: [
      "measure the net time of an AI-assisted task",
      "limit tool permissions against prompt injection",
      "check cited AI answers against sources",
      "test a workflow with checks, a fallback path and approval",
    ],
    heading: "Working with AI: measure first, then automate",
    intro:
      "You measure whether AI pays off for a task and decide what a tool may see and do. Then you build a workflow and test it with prepared errors.",
    start: "Start with lesson 1",
    workspace: "Open course hub",
    facts: (minutes: number) =>
      `The nine lessons take about ${minutes} minutes in total. The course costs nothing, all you need is a learning account. It applies to any AI tool.`,
    progressLabel: "Working with AI progress",
    lessonsLabel: "lessons",
    outcomesHeading: "What you can do afterwards",
    outcomes: [
      "You measure whether AI saves time on a task once everything is counted, and pick the tasks to start with.",
      "You give a tool only the permissions it needs, so an injected instruction can do little damage.",
      "You check cited answers at the source and spot stale notes.",
      "You test a workflow with checks and approval, and plan a pilot that has a clear end.",
    ],
    excerpt: {
      heading: "How long does it really take?",
      body: ({ rework, reworkMinutes }: { rework: string; reworkMinutes: string }) =>
        `With AI the draft is there quickly. Then come review and rework, in this example on ${rework} of runs, at ${reworkMinutes} minutes each.`,
      total: "With AI in total",
      unit: "min",
      saved: (minutes: string) => `That leaves ${minutes} minutes per run.`,
      source: (lesson: number) =>
        `In lesson ${lesson} you run the numbers on a task of your own.`,
    },
    curriculumHeading: "Course plan",
    curriculumIntro:
      "Every lesson comes with an exercise and two questions. The lessons open once you are signed in with your learning account.",
    minutes: (count: number) => `${count} min`,
    quiz: ({ questions, minutes, percent }: QuizFacts) =>
      `After the last lesson a final quiz opens, with ${questions} questions and ${minutes} minutes to answer them. You pass with ${percent} percent and can then download your certificate of participation as a PDF.`,
    scopeBefore: "This course is about your own daily work. The course ",
    scopeLink: "AI-Native Operator",
    scopeAfter: " covers AI at the level of the whole organisation.",
    resourcesHeading: "Goes well with it",
    resources: [
      {
        href: "/ki-fuehrerschein",
        label: "Everyday AI Literacy",
        output: "The course before this one. It shows which data may go into an AI tool.",
      },
      {
        href: "/ai-native/glossar",
        label: "Glossary",
        output: (terms: number) => `${terms} terms from the course, open without an account.`,
      },
      {
        href: "/demos",
        label: "Practice examples",
        output: "Workshop exercises on invented data.",
      },
    ],
    notesHeading: "Good to know",
    accessHeading: "Access and exercises",
    access: [
      "The course needs a free learning account, with no payment details.",
      "The live exercise uses a real model when live mode is available. Otherwise you see recorded examples, labelled as such.",
      "The course does not teach individual products. How to set up a tool is in its documentation.",
    ],
    recordHeading: "Record and provenance",
    record: [
      "The local completion record rests on stored progress and self-review and is not an external examination, accreditation or compliance finding.",
    ],
  },
} as const satisfies Record<Locale, Record<string, unknown>>;

export async function generateMetadata(): Promise<Metadata> {
  const locale = resolveFoundationCourseContentLocale(
    "ai-native",
    await getRequestLocale(),
  );
  const copy = LANDING_COPY[locale];
  const localizedPath = localizeHref(COURSE_PATH, locale);
  const url = `${SITE_URL}${localizedPath}`;
  const alternates = buildLocaleAlternates(COURSE_PATH, ["de", "en"]);
  return {
    title: copy.title,
    description: copy.description,
    robots: { index: true, follow: true },
    alternates: { ...alternates, canonical: localizedPath },
    openGraph: {
      title: copy.title,
      description: copy.description,
      url,
      type: "website",
      locale: locale === "en" ? "en_GB" : "de_DE",
      alternateLocale: [locale === "en" ? "de_DE" : "en_GB"],
      // The share image is this route's opengraph-image.tsx (the Lemons card).
    },
  };
}

// Breadcrumb and free Course node, as on the other three course pages. The
// trail runs Start, Kurse, this course, so /kurse is part of it.
function buildCourseJsonLd(locale: Locale) {
  const copy = LANDING_COPY[locale];
  const meta = getCourseMeta(locale);
  const localizedPath = localizeHref(COURSE_PATH, locale);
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
            item: `${SITE_URL}${localizeHref("/", locale)}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: copy.courses,
            item: `${SITE_URL}${localizeHref("/kurse", locale)}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: copy.courseName,
            item: `${SITE_URL}${localizedPath}`,
          },
        ],
      },
      {
        "@type": "Course",
        name: meta.title,
        description: copy.graphDescription,
        url: `${SITE_URL}${localizedPath}`,
        provider: { "@id": ORG_ID },
        isAccessibleForFree: true,
        inLanguage: locale,
        educationalLevel: "Intermediate",
        audience: { "@type": "Audience", audienceType: copy.audience },
        teaches: copy.teaches,
        hasCourseInstance: {
          "@type": "CourseInstance",
          courseMode: "online",
          courseWorkload: "PT1H8M",
          inLanguage: locale,
        },
      },
    ],
  };
}

type LandingCopy = (typeof LANDING_COPY)[Locale];

/**
 * The first lesson's calculation with its own start values: one bar without
 * AI, and the steps with AI laid end to end so they add up to their total.
 */
function NetTimeFigure({
  excerpt,
  copy,
  locale,
}: {
  readonly excerpt: CourseExcerpt<CalculatorProps>;
  readonly copy: LandingCopy["excerpt"];
  readonly locale: Locale;
}) {
  const { chart, inputs, outputs } = excerpt.exercise.props;
  const language = locale === "en" ? "en-GB" : "de-DE";
  const number = (value: number) =>
    new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(value);
  const scope: Record<string, number> = Object.fromEntries(
    inputs.map((input) => [input.id, input.default]),
  );
  for (const output of outputs) {
    scope[output.id] = evaluateNumber(output.formula, scope);
  }
  const [without, ...steps] = (chart?.bars ?? []).map((bar) => ({
    label: bar.label,
    value: evaluateNumber(bar.formula, scope),
  }));
  if (!without) return null;
  const rows = [
    { ...without, from: 0, ai: false },
    ...steps.map((step, index) => ({
      ...step,
      from: steps
        .slice(0, index)
        .reduce((sum, previous) => sum + previous.value, 0),
      ai: true,
    })),
    { label: copy.total, value: scope.withAi, from: 0, ai: true },
  ];
  const longest = Math.max(...rows.map((row) => row.from + row.value));

  return (
    <section className="min-w-0">
      <h2 className={SITE_H2}>{copy.heading}</h2>
      <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-muted-foreground">
        {copy.body({
          rework: new Intl.NumberFormat(language, { style: "percent" }).format(
            scope.rework,
          ),
          reworkMinutes: number(scope.reworkMin),
        })}
      </p>
      <dl className="mt-7 border-b border-foreground">
        {rows.map((row, index) => (
          <div
            key={row.label}
            className={`grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 py-3.5 ${
              index === 0 || index === 1 || index === rows.length - 1
                ? "border-t border-foreground"
                : ""
            } ${index === 0 || index === rows.length - 1 ? "font-bold" : ""}`}
          >
            <dt className="min-w-0 text-[1.0625rem]">{row.label}</dt>
            <dd className="text-right text-[1.0625rem] tabular-nums">
              {number(row.value)} {copy.unit}
            </dd>
            <span aria-hidden="true" className="col-span-2 block h-5">
              <span
                className={`block h-full min-w-1 rounded-r-[4px] ${row.ai ? "bg-[#2747b5]" : "bg-[#827970]"}`}
                style={{
                  marginLeft: `${(row.from / longest) * 100}%`,
                  width: `${(row.value / longest) * 100}%`,
                }}
              />
            </span>
          </div>
        ))}
      </dl>
      <p className="mt-5 max-w-[56ch] text-lg leading-relaxed">
        {copy.saved(number(scope.saved))} {copy.source(excerpt.position)}
      </p>
    </section>
  );
}

export default async function AiNativePage() {
  const locale = resolveFoundationCourseContentLocale(
    "ai-native",
    await getRequestLocale(),
  );
  const copy = LANDING_COPY[locale];
  const meta = getCourseMeta(locale);
  const modules = await Promise.all(
    getModules(locale).map(async (module) => ({
      ...module,
      lessons: await getModuleLessons(module.id, locale),
    })),
  );
  // Lessons include their exercise, so the module minutes are the course time.
  const courseMinutes =
    Math.round(
      modules.reduce((sum, module) => sum + module.durationMinutes, 0) / 10,
    ) * 10;
  const netTime = courseExcerpt<CalculatorProps>(
    modules.flatMap((module) => module.lessons),
    "messen-1-1",
    "calculator",
  );
  const terms = getGlossaryEntries(locale).length;

  return (
    <>
      <JsonLd data={buildCourseJsonLd(locale)} id="ai-native-landing-jsonld" />
      <CourseLanding courseId="ai-native" lang={locale}>
        {/* From lg the picture fills the band's right side to the page edge. */}
        <PageHead
          band="apricot"
          title={copy.heading}
          titleClassName="max-w-[15ch]"
          lead={copy.intro}
          className="relative max-lg:[&>div]:pb-0"
          picture={
            <div className="max-lg:-mx-5 max-lg:sm:-mx-8 lg:absolute lg:inset-y-0 lg:right-0 lg:w-[43%]">
              <CoursePicture
                slug="ai-native"
                sizes="(min-width: 1024px) 100rem, 180vw"
                className="aspect-[4/3] lg:aspect-auto lg:h-full"
              />
            </div>
          }
        >
          <CourseStart
            href={localizeHref("/ai-native/kurs/modul_1/messen-1-1", locale)}
            label={copy.start}
            secondary={{
              href: localizeHref("/ai-native/kurs", locale),
              label: copy.workspace,
            }}
            facts={copy.facts(courseMinutes)}
            progress={
              <TechnicalCourseProgressBar
                courseSlug="ai-native"
                totalLessons={meta.totalLessons}
                label={copy.progressLabel}
                unitLabel={copy.lessonsLabel}
              />
            }
          />
        </PageHead>

        <div
          className={`${SITE_CONTAINER} grid gap-x-16 gap-y-14 pt-14 lg:grid-cols-2 lg:pt-24`}
        >
          <CourseOutcomes title={copy.outcomesHeading} items={copy.outcomes} />
          {netTime ? (
            <NetTimeFigure
              excerpt={netTime}
              copy={copy.excerpt}
              locale={locale}
            />
          ) : null}
        </div>

        <CourseLessonPlan
          title={copy.curriculumHeading}
          intro={copy.curriculumIntro}
          modules={modules.map((module) => ({
            id: module.id,
            title: module.title,
            lessons: module.lessons.map((lesson) => ({
              id: lesson.id,
              title: lesson.title,
              task: lessonTask(lesson),
              minutes: copy.minutes(lesson.durationMinutes),
              href: localizeHref(
                `/ai-native/kurs/${module.id}/${lesson.id}`,
                locale,
              ),
            })),
          }))}
        >
          <p>
            {copy.quiz(finalQuizFacts(getCourseConfig("ai-native", locale)))}
          </p>
          <p data-course-scope className="mt-4">
            {copy.scopeBefore}
            {/* The margin keeps the 44px target from spreading the lines. */}
            <Link
              href={localizeHref(OPERATOR_PATH, locale)}
              prefetch={false}
              className={`${SITE_LINK} -my-3`}
            >
              {copy.scopeLink}
            </Link>
            {copy.scopeAfter}
          </p>
        </CourseLessonPlan>

        <section className={`${SITE_CONTAINER} pt-16 lg:pt-28`}>
          <h2 className={SITE_H2}>{copy.resourcesHeading}</h2>
          <ul className="mt-6 border-b border-foreground lg:mt-8">
            {copy.resources.map((resource) => (
              <li key={resource.href} className="border-t border-foreground">
                <Link
                  href={localizeHref(resource.href, locale)}
                  prefetch={false}
                  className={`${SITE_ROW} grid gap-x-12 gap-y-1 py-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:items-baseline`}
                >
                  <span className={SITE_ROW_TITLE}>{resource.label}</span>
                  <span className="text-lg text-muted-foreground">
                    {typeof resource.output === "function"
                      ? resource.output(terms)
                      : resource.output}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <CourseNotes title={copy.notesHeading}>
          <CourseNote title={copy.accessHeading}>
            {copy.access.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </CourseNote>
          <CourseNote title={copy.recordHeading}>
            {[...copy.record, ...getAiNativeTrustSignals(locale)].map(
              (note) => (
                <p key={note}>{note}</p>
              ),
            )}
          </CourseNote>
        </CourseNotes>
      </CourseLanding>
    </>
  );
}
