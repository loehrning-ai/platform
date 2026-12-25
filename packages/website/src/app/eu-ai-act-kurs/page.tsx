import type { Metadata } from "next";
import { PageHead } from "@/components/site/page-head";
import {
  SITE_CONTAINER,
  SITE_H2,
  SITE_H3,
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
  unbroken,
  type CourseExcerpt,
} from "@/features/courses/components/course-landing-sections";
import { courseSignInNote } from "@/features/courses/components/course-sign-in-note";
import { TechnicalCourseProgressBar } from "@/features/courses/components/technical-course-progress";
import type { BucketSortProps } from "@/features/courses/widgets/components/lab/bucket-sort";
import type { TimelineCheckProps } from "@/features/courses/widgets/components/lab/timeline-check";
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

const COURSE_SLUG = "eu-ai-act-kurs" as const;
const COURSE_PATH = "/eu-ai-act-kurs";

type QuizFacts = ReturnType<typeof finalQuizFacts>;

const LANDING_COPY = {
  de: {
    metadata: {
      title: "EU AI Act Kurs: Rollen, Risiken und Pflichten",
      description:
        "Kostenloser EU-AI-Act-Kurs: 5 Module, 10 Lektionen mit Übung, ca. 1 Std. Rolle bestimmen, Risikoklasse einordnen, Pflichtenliste erzeugen, Bußgeldrahmen rechnen.",
    },
    graph: {
      home: "Start",
      courseName: "EU AI Act Kurs: Rollen, Risiken und Pflichten",
      description:
        "Onlinekurs mit Übungen zu Rolle, Stichtagen, Risikoklasse, Pflichten, Kennzeichnung, Bußgeldern und Umsetzung der Verordnung (EU) 2024/1689 in geänderter Fassung.",
      audience:
        "Erwachsene und beruflich Verantwortliche ohne juristische Vorkenntnisse",
      teaches: [
        "Rolle und Stichtage nach der EU-KI-Verordnung bestimmen",
        "Anwendungsfälle einer Risikoklasse zuordnen und Pflichten ableiten",
        "Bußgeldrahmen einschätzen und einen KI-Inventareintrag erstellen",
      ],
    },
    // The EU AI Act course addresses the reader with "Sie" (CONTENT_GUIDE).
    heading: "Rollen, Risiken und Pflichten im EU AI Act",
    introduction:
      "In diesem Kurs bestimmen Sie für ein KI-Tool aus Ihrem Unternehmen die Risikoklasse, Ihre Rolle und Ihre Pflichten. Vorwissen in Jura oder Programmierung brauchen Sie nicht.",
    start: "Mit Lernkonto starten",
    facts:
      "Die zehn Lektionen dauern zusammen etwa eine Stunde. Der Kurs und das Lernkonto kosten nichts. Es geht um die Verordnung (EU)\u00a02024/1689 in der Fassung, die seit dem 27.\u00a0Juli\u00a02026 gilt.",
    progressLabel: "Fortschritt im EU AI Act Kurs",
    lessonsLabel: "Lektionen",
    outcomesHeading: "Das können Sie danach",
    outcomes: [
      "Sie bestimmen Ihre Rolle, auch wenn sie sich durch eine eigene Marke oder eine Änderung am System verschiebt.",
      "Sie ordnen einen Anwendungsfall mit sechs Fragen einer Risikoklasse zu.",
      "Sie haben eine Liste Ihrer Pflichten mit Artikel und Stichtag.",
      "Sie schätzen den Bußgeldrahmen nach Art. 99 ein.",
      "Sie haben einen ersten Eintrag für Ihr KI-Inventar und einen Plan für 30\u00a0Tage.",
    ],
    audience:
      "Module 1 und 2 sind für alle, die KI-Tools auswählen oder nutzen. Ab Modul 3 geht es um die Aufgaben von Datenschutz, IT, Compliance, Einkauf, Personal und Fachverantwortlichen.",
    dates: {
      heading: "Ab wann die Regeln gelten",
      source: (lesson: number) =>
        `Diese Übersicht stammt aus Lektion ${lesson}. Für Systeme, die vor einem Stichtag auf den Markt kamen, gelten eigene Übergangsregeln. Eine wesentliche Änderung kann sie beenden.`,
    },
    cases: {
      heading: "In welche Risikoklasse gehört ein System?",
      body: (lesson: number) =>
        `Das hängt davon ab, wofür Sie es einsetzen. Hier steht zu jeder Klasse ein Beispiel. In Lektion ${lesson} ordnen Sie zehn solche Fälle selbst ein.`,
    },
    curriculumHeading: "Die zehn Lektionen",
    curriculumIntro:
      "Zu jeder Lektion gehört eine Übung. Die Lektionen öffnen sich, sobald Sie mit Ihrem Lernkonto angemeldet sind.",
    minutes: (count: number) => `${count} Min.`,
    quiz: ({ questions, minutes, percent }: QuizFacts) =>
      `Nach der letzten Lektion öffnet sich ein Abschlussquiz mit ${questions} Fragen und ${minutes} Minuten Zeit. Ab ${percent} Prozent haben Sie bestanden und können Ihre Teilnahmebestätigung als PDF herunterladen.`,
    nextCourse: "Weiter zum Kurs „Mit KI arbeiten“",
    notesHeading: "Recht und Teilnahmebestätigung",
    legalHeading: "Was Artikel 4 verlangt",
    legalBody:
      "Artikel 4 gilt seit dem 2.\u00a0Februar\u00a02025. Anbieter und Betreiber von KI-Systemen müssen Maßnahmen treffen, um die KI-Kompetenz ihrer Beschäftigten zu fördern, und auch die anderer Personen, die in ihrem Auftrag mit den Systemen arbeiten. Dabei berücksichtigen sie Vorwissen, Erfahrung, Ausbildung, den Einsatzzweck und die betroffenen Personengruppen. Die Fassung, die seit dem 27.\u00a0Juli\u00a02026 gilt, verlangt nicht, dass jede einzelne Person ein bestimmtes Niveau erreicht.",
    evidenceHeading: "Was die Teilnahmebestätigung zeigt",
    evidence: [
      "Sie hält fest, dass Sie den Kurs abgeschlossen haben und wie Ihr Abschlussquiz ausgegangen ist. Sie ist nicht akkreditiert und nicht vom Server signiert.",
      "Sie belegt weder Ihre Kompetenz noch, dass Ihr Unternehmen Artikel 4 erfüllt. Ein Inventar der Systeme, geklärte Rollen, die Risikoklassen und eigene Kontrollen brauchen Sie trotzdem.",
      "Der Kurs ist keine Rechtsberatung. Rechtsangaben, die sich ändern können, wurden zuletzt am 4.\u00a0Oktober\u00a02026 geprüft.",
    ],
  },
  en: {
    metadata: {
      title: "EU AI Act Course: roles, risks, and duties",
      description:
        "Free EU AI Act course: 5 modules, 10 hands-on lessons, about 1 hour. Determine your role, classify use cases, generate your obligation list, work out the fine range.",
    },
    graph: {
      home: "Home",
      courseName: "EU AI Act Course: roles, risks, and duties",
      description:
        "Hands-on online course on role, application dates, risk class, obligations, labelling, fines, and implementation of Regulation (EU) 2024/1689 as amended.",
      audience:
        "Adults and workplace decision-makers without a legal background",
      teaches: [
        "Determine role and application dates under the EU AI Act",
        "Assign use cases to a risk class and derive the obligations",
        "Estimate the fine range and create an AI inventory entry",
      ],
    },
    heading: "Roles, risks and duties under the EU AI Act",
    introduction:
      "In this course you take one AI tool your company uses and work out its risk class, your role and your duties. You need no coding or legal background.",
    start: "Start with a learning account",
    facts:
      "The ten lessons take about an hour in total. The course and the learning account are free. The course covers Regulation (EU) 2024/1689 in the version in force since 27\u00a0July\u00a02026.",
    progressLabel: "EU AI Act Course progress",
    lessonsLabel: "lessons",
    outcomesHeading: "What you can do afterwards",
    outcomes: [
      "You determine your role, even when your own brand or a change to the system shifts it.",
      "You assign a use case to a risk class with six questions.",
      "You have a list of your duties, each with its article and deadline.",
      "You estimate the fine range under Art. 99.",
      "You have a first entry for your AI inventory and a plan for 30\u00a0days.",
    ],
    audience:
      "Modules 1 and 2 are for anyone who chooses or uses AI tools. From module 3 the course covers the work of data protection, IT, compliance, procurement, HR and business owners.",
    dates: {
      heading: "When the rules apply",
      source: (lesson: number) =>
        `This overview comes from lesson ${lesson}. Systems placed on the market before a given date have their own transitional rules. A substantial modification can end them.`,
    },
    cases: {
      heading: "Which risk class does a system belong to?",
      body: (lesson: number) =>
        `That depends on what you use it for. Here is one example for each class. In lesson ${lesson} you classify ten such cases yourself.`,
    },
    curriculumHeading: "The ten lessons",
    curriculumIntro:
      "Every lesson comes with an exercise. The lessons open once you are signed in with your learning account.",
    minutes: (count: number) => `${count} min`,
    quiz: ({ questions, minutes, percent }: QuizFacts) =>
      `After the last lesson a final quiz opens, with ${questions} questions and ${minutes} minutes to answer them. You pass with ${percent} percent and can then download your certificate of participation as a PDF.`,
    nextCourse: "Continue to Working with AI",
    notesHeading: "The law and your certificate",
    legalHeading: "What Article 4 requires",
    legalBody:
      "Article 4 has applied since 2 February 2025. Providers and deployers of AI systems must take measures to support the AI literacy of their staff and of other people who work with the systems on their behalf. In doing so they consider prior knowledge, experience, education, the purpose and the groups of people affected. The version in force since 27\u00a0July\u00a02026 does not require every single person to reach a certain level.",
    evidenceHeading: "What the certificate shows",
    evidence: [
      "It records that you completed the course and how your final quiz went. It is neither accredited nor signed by a server.",
      "It proves neither your competence nor that your company complies with Article\u00a04. You still need an inventory of your systems, clear roles, the risk classes and your own controls.",
      "The course is not legal advice. Legal statements that may change were last reviewed on 4 October 2026.",
    ],
  },
} as const satisfies Record<Locale, Record<string, unknown>>;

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
      title: copy.metadata.title,
      description: copy.metadata.description,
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
          courseWorkload: "PT1H",
          inLanguage: locale,
        },
      },
    ],
  };
}

type LandingCopy = (typeof LANDING_COPY)[Locale];

/** The law's dates, from the timeline exercise. */
function LawDates({
  excerpt,
  copy,
  locale,
}: {
  readonly excerpt: CourseExcerpt<TimelineCheckProps>;
  readonly copy: LandingCopy["dates"];
  readonly locale: Locale;
}) {
  const format = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "de-DE", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return (
    <section className="min-w-0">
      <h2 className={SITE_H2}>{copy.heading}</h2>
      <ol className="mt-6 border-b border-border lg:mt-8">
        {excerpt.exercise.props.milestones.map((milestone) => (
          <li
            key={milestone.id}
            className="grid gap-x-8 gap-y-1 border-t border-border py-4 leading-snug sm:grid-cols-[11rem_minmax(0,1fr)]"
          >
            <time dateTime={milestone.date} className="text-lg font-bold">
              {format.format(new Date(`${milestone.date}T00:00:00Z`))}
            </time>
            <span className="min-w-0 text-lg text-pretty">
              {unbroken(milestone.title)}
              {milestone.source ? (
                <span className="mt-1 block text-base text-muted-foreground">
                  {unbroken(milestone.source)}
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-5 max-w-[60ch] leading-relaxed text-muted-foreground">
        {copy.source(excerpt.position)}
      </p>
    </section>
  );
}

/**
 * One case for each risk class, from the sorting exercise. The other cases
 * stay in the lesson, where the reader sorts them.
 */
function RiskClasses({
  excerpt,
  copy,
}: {
  readonly excerpt: CourseExcerpt<BucketSortProps>;
  readonly copy: LandingCopy["cases"];
}) {
  const { buckets, items } = excerpt.exercise.props;
  return (
    <section data-band="blue" className="mt-16 lg:mt-28">
      <div className={`${SITE_CONTAINER} py-14 lg:py-24`}>
        <div className="grid gap-x-16 gap-y-4 lg:grid-cols-2">
          <h2 className={`${SITE_H2} max-w-[18ch]`}>{copy.heading}</h2>
          <p className="max-w-[52ch] text-lg leading-relaxed text-pretty lg:pt-2">
            {copy.body(excerpt.position)}
          </p>
        </div>
        <div className="mt-10 lg:mt-14">
          {buckets.map((bucket) => {
            const example = items.find((item) => item.bucket === bucket.id);
            return (
              <div
                key={bucket.id}
                className="grid gap-x-12 border-t border-[var(--day-line)] py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:py-8"
              >
                <div>
                  <h3 className={SITE_H3}>{bucket.label}</h3>
                  {bucket.hint ? (
                    <p className="mt-1 text-[1.0625rem] text-[var(--day-soft)]">
                      {unbroken(bucket.hint)}
                    </p>
                  ) : null}
                </div>
                {example ? (
                  <div className="mt-4 grid gap-x-12 gap-y-1.5 sm:grid-cols-2 lg:mt-0">
                    <p className="text-lg font-bold leading-snug text-pretty">
                      {example.text}
                    </p>
                    <p className="text-[1.0625rem] leading-relaxed text-[var(--day-soft)] text-pretty">
                      {unbroken(example.why)}
                    </p>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default async function EuAiActKursLandingPage() {
  const locale = resolveFoundationCourseContentLocale(
    COURSE_SLUG,
    await getRequestLocale(),
  );
  const copy = LANDING_COPY[locale];
  const lessons = getAllLessons(COURSE_SLUG, locale);
  const dates = courseExcerpt<TimelineCheckProps>(
    lessons,
    "zeitplan-1-2",
    "timeline-check",
  );
  const cases = courseExcerpt<BucketSortProps>(
    lessons,
    "risiko-2-2",
    "bucket-sort",
  );
  const coursePath = `${COURSE_PATH}/kurs`;

  return (
    <>
      <JsonLd data={courseGraph(locale)} id="eu-ai-act-landing-jsonld" />
      <CourseLanding courseId={COURSE_SLUG} lang={locale}>
        <PageHead
          title={copy.heading}
          titleClassName="max-w-[15ch]"
          lead={copy.introduction}
          picture={
            <CoursePicture
              slug={COURSE_SLUG}
              sizes="(min-width: 1024px) 56rem, 130vw"
              className="aspect-[4/3] lg:aspect-[6/5]"
            />
          }
        >
          <CourseStart
            href={localizeHref(coursePath, locale)}
            label={copy.start}
            facts={copy.facts}
            signInNote={courseSignInNote(COURSE_SLUG, locale)}
            progress={
              <TechnicalCourseProgressBar
                courseSlug={COURSE_SLUG}
                totalLessons={lessons.length}
                label={copy.progressLabel}
                unitLabel={copy.lessonsLabel}
              />
            }
          />
        </PageHead>

        <div
          className={`${SITE_CONTAINER} grid gap-x-16 gap-y-14 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:pt-16`}
        >
          <CourseOutcomes title={copy.outcomesHeading} items={copy.outcomes}>
            <p className="mt-6 max-w-[56ch] text-[1.0625rem] leading-relaxed text-pretty">
              {copy.audience}
            </p>
          </CourseOutcomes>
          {dates ? (
            <LawDates excerpt={dates} copy={copy.dates} locale={locale} />
          ) : null}
        </div>

        {cases ? <RiskClasses excerpt={cases} copy={copy.cases} /> : null}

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
          <p>
            {unbroken(
              copy.quiz(finalQuizFacts(getCourseConfig(COURSE_SLUG, locale))),
            )}
          </p>
          <CourseNextLink href={localizeHref("/ai-native", locale)}>
            {copy.nextCourse}
          </CourseNextLink>
        </CourseLessonPlan>

        <CourseNotes title={copy.notesHeading}>
          <CourseNote title={copy.legalHeading}>
            <p>{copy.legalBody}</p>
          </CourseNote>
          <CourseNote title={copy.evidenceHeading}>
            {copy.evidence.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </CourseNote>
        </CourseNotes>
      </CourseLanding>
    </>
  );
}
