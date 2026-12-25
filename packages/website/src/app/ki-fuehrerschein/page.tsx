import type { Metadata } from "next";
import { PageHead } from "@/components/site/page-head";
import {
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H2,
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
  unbroken,
  type CourseExcerpt,
} from "@/features/courses/components/course-landing-sections";
import { courseSignInNote } from "@/features/courses/components/course-sign-in-note";
import { TechnicalCourseProgressBar } from "@/features/courses/components/technical-course-progress";
import type { PiiRedactorProps } from "@/features/courses/widgets/components/lab/pii-redactor";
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

const COURSE_SLUG = "ki-fuehrerschein" as const;
const COURSE_PATH = "/ki-fuehrerschein";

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
  };
  readonly heading: string;
  readonly introduction: string;
  readonly start: string;
  readonly facts: string;
  readonly progressLabel: string;
  readonly lessonsLabel: string;
  readonly outcomesHeading: string;
  readonly outcomes: readonly string[];
  readonly excerpt: {
    readonly heading: string;
    readonly body: string;
    readonly letterLabel: string;
    readonly show: string;
    readonly hide: string;
    readonly source: (lesson: number) => string;
  };
  readonly curriculumHeading: string;
  readonly curriculumIntro: string;
  readonly minutes: (count: number) => string;
  readonly quiz: (
    quiz: ReturnType<typeof finalQuizFacts>,
  ) => string;
  readonly nextCourse: string;
  readonly notesHeading: string;
  readonly legalHeading: string;
  readonly whyBody: string;
  readonly legalCourse: string;
  readonly evidenceHeading: string;
  readonly evidence: readonly string[];
}

const LANDING_COPY: Readonly<Record<Locale, LandingCopy>> = {
  de: {
    metadata: {
      title: "KI im Alltag verstehen: kostenloser KI-Kurs auf Deutsch",
      description:
        "Kostenloser KI-Grundlagenkurs: 4 Module, 8 Lektionen mit Übung, ca. 45 Min. Lernzeit. Für Erwachsene ohne Vorkenntnisse.",
      openGraphTitle: "KI-Führerschein: Welche Daten ins KI-Tool dürfen",
      openGraphDescription:
        "4 Module, 8 Lektionen mit Übung, ca. 45 Min. Mit Lernkonto und lokal erzeugter Teilnahmebestätigung.",
    },
    graph: {
      home: "Start",
      courseName: "KI-Führerschein: Welche Daten ins KI-Tool dürfen",
      description:
        "Kostenloser Online-Grundlagenkurs zur KI-Kompetenz mit 4 Modulen, 8 Lektionen und ca. 45 Min. Lernzeit.",
      audience: "Erwachsene ohne technische Vorkenntnisse",
    },
    heading: "Welche Daten ins KI-Tool dürfen",
    introduction:
      "Im KI-Führerschein übst du, Daten einzustufen, klare Aufträge zu schreiben und eine KI-Antwort zu prüfen, bevor du sie weitergibst. Technische Vorkenntnisse brauchst du nicht.",
    start: "Mit Lernkonto starten",
    facts:
      "Die acht Lektionen dauern zusammen etwa 45 Minuten. Der Kurs und das Lernkonto kosten nichts.",
    progressLabel: "Fortschritt im KI-Führerschein",
    lessonsLabel: "Lektionen",
    outcomesHeading: "Das kannst du danach",
    outcomes: [
      "Du stufst Daten ein und weißt, welche davon in welches Tool dürfen.",
      "Du schreibst Aufträge, deren Ergebnis du prüfen kannst.",
      "Du findest Fehler in einem KI-Entwurf, indem du ihn mit den Quellen vergleichst.",
      "Du hast eine Richtlinie für dein Team geschrieben, die auf eine Seite passt.",
    ],
    excerpt: {
      heading: "Was streichst du aus diesem Brief?",
      body: "Du willst mit dem freigegebenen Assistenten deiner Firma eine Antwort entwerfen. Einige Angaben im Brief braucht er dafür nicht.",
      letterLabel: "Beschwerde einer Kundin",
      show: "Lösung zeigen",
      hide: "Lösung verbergen",
      source: (lesson) =>
        `Diese Übung gehört zu Lektion ${lesson}. Name, Firma und Nummern sind erfunden.`,
    },
    curriculumHeading: "Die acht Lektionen",
    curriculumIntro:
      "Zu jeder Lektion gehört eine Übung. Die Lektionen öffnen sich, sobald du mit deinem Lernkonto angemeldet bist.",
    minutes: (count) => `${count} Min.`,
    quiz: ({ questions, minutes, percent }) =>
      `Nach der letzten Lektion öffnet sich ein Abschlussquiz mit ${questions} Fragen und ${minutes} Minuten Zeit. Ab ${percent} Prozent hast du bestanden und kannst deine Teilnahmebestätigung als PDF herunterladen.`,
    nextCourse: "Weiter zum Kurs KI und Gesellschaft",
    notesHeading: "Recht und Teilnahmebestätigung",
    legalHeading: "Was das Gesetz verlangt",
    whyBody:
      "Artikel 4 der EU-KI-Verordnung gilt seit dem 2.\u00a0Februar\u00a02025. In der Fassung, die seit dem 27.\u00a0Juli\u00a02026 gilt, müssen Anbieter und Betreiber von KI-Systemen mit passenden Maßnahmen die KI-Kompetenz der Menschen fördern, die damit arbeiten. Dabei zählen Vorwissen, Rolle, Einsatzzweck und die betroffenen Personen. Einen bestimmten Kurs oder ein Zertifikat schreibt das Gesetz nicht vor. Dieser Kurs kann solche Maßnahmen ergänzen. Er belegt aber nicht, dass deine Firma das Gesetz einhält.",
    legalCourse: "Mehr dazu im EU AI Act Kurs",
    evidenceHeading: "Was die Teilnahmebestätigung zeigt",
    evidence: [
      "Dein Browser erstellt sie als PDF, wenn du den Kurs abgeschlossen hast. Sie ist kein rechtlicher Nachweis und keine unabhängige Prüfung deiner Kenntnisse.",
      "Setzt deine Firma ein Hochrisiko-System ein, braucht sie außerdem ein Verzeichnis ihrer KI-Systeme, eine Einstufung des Risikos und eigene Kontrollen.",
    ],
  },
  en: {
    metadata: {
      title: "Everyday AI Literacy: free foundation course",
      description:
        "Free foundation course: 4 modules, 8 hands-on lessons, about 45 minutes of study. No technical background required.",
      openGraphTitle: "Everyday AI Literacy: which data may go into an AI tool",
      openGraphDescription:
        "4 modules, 8 hands-on lessons, about 45 minutes. Includes a learning account and a locally generated certificate of participation.",
    },
    graph: {
      home: "Home",
      courseName: "Everyday AI Literacy: which data may go into an AI tool",
      description:
        "Free online foundation course on practical AI literacy with 4 modules, 8 lessons, and about 45 minutes of study.",
      audience: "Adults without a technical background",
    },
    heading: "Which data may go into an AI tool",
    introduction:
      "In Everyday AI Literacy you practise classifying data, writing clear briefs and checking an AI answer before you pass it on. You need no technical background.",
    start: "Start with a learning account",
    facts:
      "The eight lessons take about 45 minutes in total. The course and the learning account are free.",
    progressLabel: "Everyday AI Literacy progress",
    lessonsLabel: "lessons",
    outcomesHeading: "What you can do afterwards",
    outcomes: [
      "You classify data and know which of it may go into which tool.",
      "You write briefs whose results you can check.",
      "You find the errors in an AI draft by comparing it with its sources.",
      "You have written a one-page policy for your team.",
    ],
    excerpt: {
      heading: "What would you cut from this letter?",
      body: "You want to draft a reply with your company's approved assistant. It does not need every detail in the letter.",
      letterLabel: "Complaint from a customer",
      show: "Show the solution",
      hide: "Hide the solution",
      source: (lesson) =>
        `This exercise is part of lesson ${lesson}. The name, company and numbers are invented.`,
    },
    curriculumHeading: "The eight lessons",
    curriculumIntro:
      "Every lesson comes with an exercise. The lessons open once you are signed in with your learning account.",
    minutes: (count) => `${count} min`,
    quiz: ({ questions, minutes, percent }) =>
      `After the last lesson a final quiz opens, with ${questions} questions and ${minutes} minutes to answer them. You pass with ${percent} percent and can then download your certificate of participation as a PDF.`,
    nextCourse: "Continue to AI and Society",
    notesHeading: "The law and your certificate",
    legalHeading: "What the law requires",
    whyBody:
      "Article 4 of the EU AI Act has applied since 2\u00a0February\u00a02025. In the version in force since 27\u00a0July\u00a02026, providers and deployers of AI systems must take suitable measures to support the AI literacy of the people who work with them. Prior knowledge, role, purpose and the people affected all count. The law prescribes neither a particular course nor a certificate. This course can add to such measures. It does not show that your company complies with the law.",
    legalCourse: "More on this in the EU AI Act Course",
    evidenceHeading: "What the certificate shows",
    evidence: [
      "Your browser creates it as a PDF once you have completed the course. It is not legal evidence and not an independent test of your skills.",
      "If your company uses a high-risk system, it also needs an inventory of its AI systems, a risk classification and its own controls.",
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
        audience: {
          "@type": "EducationalAudience",
          educationalRole: "student",
          audienceType: copy.audience,
        },
        hasCourseInstance: {
          "@type": "CourseInstance",
          courseMode: "online",
          courseWorkload: "PT45M",
          inLanguage: locale,
        },
      },
    ],
  };
}

/**
 * The course's own redaction exercise. The solution opens without a script,
 * and the letter then crosses out the details the assistant does not need.
 */
function LetterExercise({
  excerpt,
  copy,
}: {
  readonly excerpt: CourseExcerpt<PiiRedactorProps>;
  readonly copy: LandingCopy["excerpt"];
}) {
  const { segments } = excerpt.exercise.props;
  return (
    <section className="group/letter min-w-0">
      <h2 className={SITE_H2}>{copy.heading}</h2>
      <p className="mt-3 max-w-[58ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
        {copy.body}
      </p>
      <blockquote
        aria-label={copy.letterLabel}
        className={`${SITE_PAPER} mt-6 px-6 py-7 text-xl leading-[1.7] text-pretty sm:px-10 sm:py-10 sm:text-[1.375rem]`}
      >
        {segments.map((segment, index) =>
          segment.pii ? (
            <span
              key={index}
              className="break-words decoration-[#b73a15] decoration-[3px] group-has-[details[open]]/letter:line-through"
            >
              {segment.text}
            </span>
          ) : (
            segment.text
          ),
        )}
      </blockquote>
      <details className="group mt-7">
        <summary
          className={`${SITE_BUTTON_QUIET} list-none [&::-webkit-details-marker]:hidden`}
        >
          <span className="group-open:hidden">{copy.show}</span>
          <span className="hidden group-open:inline">{copy.hide}</span>
        </summary>
        <dl className="mt-6 border-b border-border">
          {segments.map((segment, index) =>
            segment.pii ? (
              <div
                key={index}
                className="grid gap-x-8 gap-y-1 border-t border-border py-3 text-[1.0625rem] leading-relaxed sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]"
              >
                <dt className="min-w-0 break-words font-bold">{segment.text}</dt>
                <dd>{segment.pii}</dd>
              </div>
            ) : null,
          )}
        </dl>
      </details>
      <p className="mt-5 text-muted-foreground">{copy.source(excerpt.position)}</p>
    </section>
  );
}

export default async function KiFuehrerscheinLandingPage() {
  const locale = resolveFoundationCourseContentLocale(
    COURSE_SLUG,
    await getRequestLocale(),
  );
  const copy = LANDING_COPY[locale];
  const lessons = getAllLessons(COURSE_SLUG, locale);
  const letter = courseExcerpt<PiiRedactorProps>(
    lessons,
    "daten-1-2",
    "pii-redactor",
  );
  const coursePath = `${COURSE_PATH}/kurs`;

  return (
    <>
      <JsonLd data={courseGraph(locale)} id="ki-fuehrerschein-landing-jsonld" />
      <CourseLanding courseId={COURSE_SLUG} lang={locale}>
        <PageHead
          band="acid"
          title={copy.heading}
          titleClassName="max-w-[13ch]"
          lead={copy.introduction}
          picture={
            <CoursePicture
              slug={COURSE_SLUG}
              sizes="(min-width: 1024px) 60rem, 130vw"
              className="aspect-[4/3] lg:aspect-square"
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
          className={`${SITE_CONTAINER} grid gap-x-16 gap-y-14 pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:pt-24`}
        >
          <CourseOutcomes title={copy.outcomesHeading} items={copy.outcomes} />
          {letter ? (
            <LetterExercise excerpt={letter} copy={copy.excerpt} />
          ) : null}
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
          <p>
            {unbroken(
              copy.quiz(finalQuizFacts(getCourseConfig(COURSE_SLUG, locale))),
            )}
          </p>
          <CourseNextLink href={localizeHref("/ki-und-gesellschaft", locale)}>
            {copy.nextCourse}
          </CourseNextLink>
        </CourseLessonPlan>

        <CourseNotes title={copy.notesHeading}>
          <CourseNote title={copy.legalHeading}>
            <p>{copy.whyBody}</p>
            <CourseNextLink href={localizeHref("/eu-ai-act-kurs", locale)}>
              {copy.legalCourse}
            </CourseNextLink>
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
