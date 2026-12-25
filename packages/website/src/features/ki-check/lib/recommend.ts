// KI-Check — map a result to the next German core course.
//
// Deterministic, no side effects. Foundation first: if the basics are not yet
// solid, the KI-Führerschein is the entry point regardless of the other axes.
// Otherwise the check routes to the course that closes the biggest remaining
// gap, breaking ties along the learning path order.

import { getCatalogCourse } from "@/features/courses/catalog/catalog";
import { localizeCatalogCourse } from "@/features/courses/catalog/catalog-copy";
import type { CourseSlug } from "@/features/courses/core/types";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { localizedDimension } from "./localization";
import type { DimensionId, DimensionResult, KiCheckResult } from "./types";

/** Below this composite/dimension score the basics count as "not yet solid". */
export const FOUNDATION_THRESHOLD = 50;

/** Which German core course each dimension points at. */
export const DIMENSION_COURSE: Record<DimensionId, CourseSlug> = {
  grundlagen: "ki-fuehrerschein",
  urteil: "ki-und-gesellschaft",
  recht: "eu-ai-act-kurs",
  verantwortung: "eu-ai-act-kurs",
  praxis: "ai-native",
};

/** Learning-path order used to break score ties (earliest stage wins). */
const PATH_ORDER: Record<DimensionId, number> = {
  grundlagen: 0,
  urteil: 1,
  recht: 2,
  verantwortung: 3,
  praxis: 4,
};

export type RecommendationKind = "foundation" | "gap";

export interface KiCheckRecommendation {
  readonly slug: CourseSlug;
  readonly courseTitle: string;
  readonly courseHref: string;
  readonly startHref: string;
  readonly coverImage?: string;
  readonly coverImageAlt: string;
  readonly focusDimensionId: DimensionId;
  readonly focusDimensionName: string;
  readonly reasoning: string;
  readonly kind: RecommendationKind;
}

/** Why this topic. Several topics can share the lowest score. */
const WEAK_TOPIC: Record<
  Locale,
  { readonly only: string; readonly oneOf: string; readonly none: string }
> = {
  de: {
    only: "„{topic}“ ist dein schwächstes Thema.",
    oneOf: "„{topic}“ gehört zu deinen schwächsten Themen.",
    none: "Du hast in allen Themen den vollen Wert.",
  },
  en: {
    only: "“{topic}” is your weakest topic.",
    oneOf: "“{topic}” is one of your weakest topics.",
    none: "You have the full score in every topic.",
  },
};

/** What the recommended course covers. Its title stands right above. */
const COURSE_COVERS: Record<Locale, Record<DimensionId, string>> = {
  de: {
    grundlagen:
      "In diesem Kurs lernst du, wie KI arbeitet, welche Fehler sie macht und wie du sie prüfst.",
    urteil:
      "In diesem Kurs geht es um Deepfakes, um Verzerrungen und darum, wie du Quellen prüfst.",
    recht:
      "In diesem Kurs lernst du, welche Rollen, Risikoklassen und Pflichten der AI Act kennt.",
    verantwortung:
      "In diesem Kurs geht es um Datenschutz, Transparenz und Nachweise.",
    praxis:
      "Dieser Kurs zeigt dir eine Methode für Prompts, Werkzeuge und das Prüfen.",
  },
  en: {
    grundlagen:
      "This course shows how AI works, which mistakes it makes and how you check it.",
    urteil: "This course covers deepfakes, bias and how you check sources.",
    recht:
      "This course explains the roles, risk classes and duties in the AI Act.",
    verantwortung:
      "This course covers data protection, transparency and records.",
    praxis: "This course shows a method for prompts, tools and checks.",
  },
};

const FOUNDATION_REASONING: Record<Locale, string> = {
  de: "Dir fehlen noch Grundlagen. Der KI-Führerschein setzt kein Vorwissen voraus. Du lernst, wie KI arbeitet, welche Fehler sie macht, wie du Daten schützt und wie du Ergebnisse prüfst.",
  en: "You are still missing some basics. Everyday AI Literacy needs no prior knowledge. You learn how AI works, which mistakes it makes, how to protect data and how to check results.",
};

function reasoningFor(
  focus: DimensionResult,
  kind: RecommendationKind,
  dimensions: readonly DimensionResult[],
  locale: Locale,
): string {
  if (kind === "foundation") return FOUNDATION_REASONING[locale];
  const isOnlyWeakest = dimensions.every(
    ({ id, normalizedScore }) =>
      id === focus.id || normalizedScore > focus.normalizedScore,
  );
  const why =
    WEAK_TOPIC[locale][
      focus.normalizedScore >= 100 ? "none" : isOnlyWeakest ? "only" : "oneOf"
    ];
  const topic = localizedDimension(locale, focus.id).name;
  return `${why.replace("{topic}", topic)} ${COURSE_COVERS[locale][focus.id]}`;
}

function build(
  focus: DimensionResult,
  kind: RecommendationKind,
  dimensions: readonly DimensionResult[],
  locale: Locale,
): KiCheckRecommendation {
  const slug = DIMENSION_COURSE[focus.id];
  const baseCourse = getCatalogCourse(slug);
  const course = baseCourse
    ? localizeCatalogCourse(baseCourse, locale)
    : undefined;

  const title =
    course?.title ?? (locale === "de" ? "Kernkurs" : "Foundation course");

  return {
    slug,
    courseTitle: title,
    courseHref: localizeHref(course?.href ?? "/kurse", locale),
    startHref: localizeHref(course?.startHref ?? "/kurse", locale),
    coverImage: course?.coverImage,
    coverImageAlt: course?.coverImageAlt ?? "",
    focusDimensionId: focus.id,
    focusDimensionName: focus.name,
    reasoning: reasoningFor(focus, kind, dimensions, locale),
    kind,
  };
}

/**
 * Pick the next course. If the learner's grundlagen score is below the
 * foundation threshold, always start with the KI-Führerschein. Otherwise route
 * to the weakest remaining dimension's course.
 */
export function recommend(
  result: KiCheckResult,
  locale: Locale = "de",
): KiCheckRecommendation {
  const dimensions = result.dimensions;
  const grundlagen = dimensions.find((d) => d.id === "grundlagen");

  if (grundlagen && grundlagen.normalizedScore < FOUNDATION_THRESHOLD) {
    return build(grundlagen, "foundation", dimensions, locale);
  }

  // Grundlagen is solid enough: close the biggest remaining gap.
  const candidates = dimensions.filter((d) => d.id !== "grundlagen");
  const pool = candidates.length > 0 ? candidates : dimensions;
  const weakest = [...pool].sort((a, b) => {
    if (a.normalizedScore !== b.normalizedScore) {
      return a.normalizedScore - b.normalizedScore;
    }
    return PATH_ORDER[a.id] - PATH_ORDER[b.id];
  })[0];

  return build(weakest, "gap", dimensions, locale);
}

export interface PracticeStep {
  readonly dimensionId: DimensionId;
  readonly title: string;
  readonly body: string;
  readonly linkLabel: string;
  readonly href: string;
}

interface PracticeCopy {
  readonly title: string;
  readonly body: string;
  readonly linkLabel: string;
}

/** One open page per dimension that trains it without an account. */
const PRACTICE: Record<
  DimensionId,
  { readonly href: string } & Record<Locale, PracticeCopy>
> = {
  grundlagen: {
    href: "/tests/nachschlagen",
    de: {
      title: "Stell deiner KI eine Frage, die du nachprüfen kannst",
      body: "In dieser Aufgabe geht es um den Preis für einen neuen Personalausweis. Die richtige Antwort steht dabei, du vergleichst sie mit der Antwort deiner KI.",
      linkLabel: "Zur Aufgabe mit dem Ausweis",
    },
    en: {
      title: "Ask your AI something you can check",
      body: "This task asks what a new German ID card costs. The correct answer is on the page, and you compare it with what your AI says. The page is in German.",
      linkLabel: "Go to the ID card task",
    },
  },
  urteil: {
    href: "/tests/nachrichten",
    de: {
      title: "Such Betrugsnachrichten, erst selbst und dann mit KI",
      body: "Auf dem Blatt stehen fünf erfundene Nachrichten. Entscheide, welche Betrug sind, frag danach deine KI und vergleiche mit der Lösung.",
      linkLabel: "Zur Aufgabe mit den Nachrichten",
    },
    en: {
      title: "Look for scam messages, first yourself and then with AI",
      body: "The sheet shows five invented messages. Decide which ones are scams, then ask your AI and compare with the solution. The page is in German.",
      linkLabel: "Go to the message task",
    },
  },
  recht: {
    href: "/blog/eu-ai-act-grundlagen",
    de: {
      title: "Lies, was der EU AI Act bedeutet",
      body: "Der Artikel erklärt das Gesetz für Leute, die nicht Jura studiert haben.",
      linkLabel: "Zum Artikel über den AI Act",
    },
    en: {
      title: "Read what the EU AI Act means",
      body: "The article explains the law for people who are not lawyers.",
      linkLabel: "Go to the article on the AI Act",
    },
  },
  verantwortung: {
    href: "/demos/audit-vorbereitung-mit-ki",
    de: {
      title: "Prüf, welche Nachweise halten",
      body: "In dieser Übung liegt der Ordner einer erfundenen Firma vor dir. Du siehst, welche Papiere eine Frage belegen und welche nicht.",
      linkLabel: "Zur Übung mit dem Ordner",
    },
    en: {
      title: "Check which evidence holds up",
      body: "This exercise gives you the folder of an invented firm. You see which papers answer a question and which do not.",
      linkLabel: "Go to the folder exercise",
    },
  },
  praxis: {
    href: "/tests/mail",
    de: {
      title: "Lass deine KI eine lange Mail kürzen",
      body: "Vergleiche ihre Kurzfassung mit der Lösung. So siehst du, ob etwas Wichtiges fehlt.",
      linkLabel: "Zur Aufgabe mit der Mail",
    },
    en: {
      title: "Let your AI shorten a long email",
      body: "Compare its summary with the solution. You see whether something important is missing. The page is in German.",
      linkLabel: "Go to the email task",
    },
  },
};

/**
 * Two things to try without an account: one for the recommended topic and one
 * for the next weakest topic.
 */
export function practiceSteps(
  result: KiCheckResult,
  recommendation: KiCheckRecommendation,
  locale: Locale = "de",
): readonly PracticeStep[] {
  const second = result.gaps.find(
    ({ id }) => id !== recommendation.focusDimensionId,
  );
  return [recommendation.focusDimensionId, ...(second ? [second.id] : [])].map(
    (dimensionId) => ({
      dimensionId,
      ...PRACTICE[dimensionId][locale],
      href: localizeHref(PRACTICE[dimensionId].href, locale),
    }),
  );
}
