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

/** Why this field, one line per focus dimension. */
const WEAKEST: Record<Locale, Record<DimensionId, string>> = {
  de: {
    grundlagen: "„KI verstehen“ ist dein schwächstes Thema.",
    urteil: "„Kritisch einordnen“ ist dein schwächstes Thema.",
    recht: "„Regeln kennen“ ist dein schwächstes Thema.",
    verantwortung: "„Verantwortung tragen“ ist dein schwächstes Thema.",
    praxis: "„In der Arbeit anwenden“ ist dein schwächstes Thema.",
  },
  en: {
    grundlagen: "“Understand AI” is your weakest topic.",
    urteil: "“Judge outputs” is your weakest topic.",
    recht: "“Know the rules” is your weakest topic.",
    verantwortung: "“Work responsibly” is your weakest topic.",
    praxis: "“Apply AI at work” is your weakest topic.",
  },
};

/** What the recommended course covers, with the course title filled in. */
const COURSE_COVERS: Record<Locale, Record<DimensionId, string>> = {
  de: {
    grundlagen:
      "Der Kurs „{title}“ behandelt Funktionsweise, Fehlertypen und Prüfung.",
    urteil:
      "Der Kurs „{title}“ behandelt Deepfakes, Verzerrungen und Quellenprüfung.",
    recht:
      "Der Kurs „{title}“ ordnet Rollen, Risikoklassen und Pflichten des AI Act ein.",
    verantwortung:
      "Der Kurs „{title}“ behandelt Datenschutz, Transparenz und Nachweise.",
    praxis:
      "Der Kurs „{title}“ zeigt eine Methode für Prompts, Werkzeuge und Prüfung.",
  },
  en: {
    grundlagen: "{title} covers how AI works, typical errors and checks.",
    urteil: "{title} covers deepfakes, bias and source checks.",
    recht: "{title} explains the AI Act's roles, risk classes and duties.",
    verantwortung: "{title} covers data protection, transparency and records.",
    praxis: "{title} shows a method for prompts, tools and checks.",
  },
};

const FOUNDATION_REASONING: Record<Locale, string> = {
  de: "Beginne mit den Grundlagen. Der Kurs „{title}“ setzt kein Vorwissen voraus und erklärt Funktionsweise, Fehlertypen, Datenschutz und das Prüfen von Ergebnissen.",
  en: "Start with the basics. {title} needs no prior knowledge and covers how AI works, typical errors, data protection and checking output.",
};

/** With the full score everywhere, no topic is the weakest. */
function reasoningFor(
  focus: DimensionResult,
  kind: RecommendationKind,
  locale: Locale,
): string {
  if (kind === "foundation") return FOUNDATION_REASONING[locale];
  const covers = COURSE_COVERS[locale][focus.id];
  return focus.normalizedScore < 100
    ? `${WEAKEST[locale][focus.id]} ${covers}`
    : covers;
}

function build(
  focus: DimensionResult,
  kind: RecommendationKind,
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
    reasoning: reasoningFor(focus, kind, locale).replace("{title}", title),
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
    return build(grundlagen, "foundation", locale);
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

  return build(weakest, "gap", locale);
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
 * Two things to try after the course: one for the recommended field and one
 * for the next weakest field.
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
