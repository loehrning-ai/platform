// ─── AI-Native Operator Course types ─────────────────
//
// Own separate content module, keyed by its own `ModuleId` + lesson-number
// scheme (NOT the shared `BlockId` JSON system), mirroring
// `features/courses/ai-native/lib`'s (the DIFFERENT, native German course) precedent of a
// `ModuleId`-keyed structural container. This course is net-new, so it goes
// straight into the shared `UnifiedLessonProgress`/`UnifiedCourseSlice`
// shape (`@/features/courses/progress/lib/types`) rather than inventing a parallel
// legacy-bridging schema the way `features/courses/ai-native/lib/progress.ts` did.
//
// Slug is "ai-native-operator", never "ai-native" — the native German
// "Mit KI arbeiten" (formerly AI-Native Arbeitskurs) already owns the bare "ai-native" slug
// (`src/features/courses/ai-native/lib/`, `src/app/ai-native/`). The upstream source folder
// is named `ai-native` (github.com/Mavengence/interactive-courses), which
// is exactly why this collision risk exists; every id/route/type in this
// module must stay namespaced under "ai-native-operator".

import type { BaseLesson } from "@/features/courses/core/types";
import type { Locale } from "@/lib/i18n/locale";

/**
 * 9 module ids, matching `course-data.js`'s `MODULES[].id` order exactly:
 * mindset, engineering, product, operations, talent, orgmodel, data,
 * governance, measurement.
 */
export const MODULE_IDS = [
  "mindset",
  "engineering",
  "product",
  "operations",
  "talent",
  "orgmodel",
  "data",
  "governance",
  "measurement",
] as const;

export type ModuleId = (typeof MODULE_IDS)[number];

export function isModuleId(value: unknown): value is ModuleId {
  return (
    typeof value === "string" &&
    (MODULE_IDS as readonly string[]).includes(value)
  );
}

/** Per-module lesson counts, matching `course-data.js`'s real `lessons_data.length` per module (39 total, not a 9x flat cartesian product). */
export const MODULE_LESSON_COUNTS: Record<ModuleId, number> = {
  mindset: 5,
  engineering: 5,
  product: 5,
  operations: 4,
  talent: 4,
  orgmodel: 4,
  data: 4,
  governance: 4,
  measurement: 4,
};

export const TOTAL_LESSON_COUNT: number = Object.values(
  MODULE_LESSON_COUNTS,
).reduce((a, b) => a + b, 0);

export interface AiNativeOperatorModuleMeta {
  readonly id: ModuleId;
  /** "M01".."M09", matching source `MODULES[].code`. */
  readonly code: string;
  readonly name: string;
  readonly tagline: string;
  readonly difficulty: string;
  readonly lessonCount: number;
}

/** Canonical English module copy. IDs, codes, order and lesson counts are immutable. */
export const MODULE_META: Record<ModuleId, AiNativeOperatorModuleMeta> = {
  mindset: {
    id: "mindset",
    code: "M01",
    name: "Mindset & Culture",
    tagline:
      "Choose tasks by what a mistake costs and how well you can check the result.",
    difficulty: "Foundational",
    lessonCount: 5,
  },
  engineering: {
    id: "engineering",
    code: "M02",
    name: "Engineering Practices",
    tagline:
      "Write clear specs and tests, keep parallel work apart and check every release yourself.",
    difficulty: "Core",
    lessonCount: 5,
  },
  product: {
    id: "product",
    code: "M03",
    name: "Product Building",
    tagline:
      "Decide what the model may do in your product, what happens when it fails and how you monitor it.",
    difficulty: "Core",
    lessonCount: 5,
  },
  operations: {
    id: "operations",
    code: "M04",
    name: "Operations & Workflows",
    tagline:
      "Know when a meeting is worth it, write drafts from clear briefs and sort support tickets by risk.",
    difficulty: "Foundational",
    lessonCount: 4,
  },
  talent: {
    id: "talent",
    code: "M05",
    name: "Talent & Skills",
    tagline:
      "Hire with work samples, set expectations for each role and pay for results.",
    difficulty: "Leadership",
    lessonCount: 4,
  },
  orgmodel: {
    id: "orgmodel",
    code: "M06",
    name: "Org Structure",
    tagline:
      "Decide how big a team is, who checks its work and who may approve what.",
    difficulty: "Leadership",
    lessonCount: 4,
  },
  data: {
    id: "data",
    code: "M07",
    name: "Data & Infrastructure",
    tagline:
      "Let AI search company data without anyone seeing too much or getting outdated data.",
    difficulty: "Core",
    lessonCount: 4,
  },
  governance: {
    id: "governance",
    code: "M08",
    name: "Governance & Safety",
    tagline:
      "Keep a register of your AI systems, approve changes by risk and log what agents do.",
    difficulty: "Leadership",
    lessonCount: 4,
  },
  measurement: {
    id: "measurement",
    code: "M09",
    name: "Measurement & ROI",
    tagline:
      "Measure use and results separately and compare them with a baseline from before the rollout.",
    difficulty: "Leadership",
    lessonCount: 4,
  },
};

export const MODULE_META_DE: Record<ModuleId, AiNativeOperatorModuleMeta> = {
  mindset: {
    id: "mindset",
    code: "M01",
    name: "Mindset und Arbeitskultur",
    tagline:
      "Aufgaben danach auswählen, was ein Fehler kostet und wie gut sich das Ergebnis prüfen lässt.",
    difficulty: "Grundlagen",
    lessonCount: 5,
  },
  engineering: {
    id: "engineering",
    code: "M02",
    name: "Technische Praxis",
    tagline:
      "Klare Vorgaben und Tests schreiben, parallele Arbeiten trennen und jede Freigabe selbst prüfen.",
    difficulty: "Kern",
    lessonCount: 5,
  },
  product: {
    id: "product",
    code: "M03",
    name: "Produktentwicklung",
    tagline:
      "Festlegen, was das Modell im Produkt tun darf, was bei einem Ausfall passiert und wie du es überwachst.",
    difficulty: "Kern",
    lessonCount: 5,
  },
  operations: {
    id: "operations",
    code: "M04",
    name: "Betrieb und Abläufe",
    tagline:
      "Wissen, wann sich eine Besprechung lohnt, Texte nach klarem Auftrag entwerfen und Tickets nach Risiko sortieren.",
    difficulty: "Grundlagen",
    lessonCount: 4,
  },
  talent: {
    id: "talent",
    code: "M05",
    name: "Personal und Kompetenzen",
    tagline:
      "Stellen mit Arbeitsproben besetzen, Erwartungen an jede Rolle klären und nach Ergebnissen bezahlen.",
    difficulty: "Führung",
    lessonCount: 4,
  },
  orgmodel: {
    id: "orgmodel",
    code: "M06",
    name: "Organisationsstruktur",
    tagline:
      "Entscheiden, wie groß ein Team ist, wer seine Arbeit prüft und wer was freigeben darf.",
    difficulty: "Führung",
    lessonCount: 4,
  },
  data: {
    id: "data",
    code: "M07",
    name: "Daten und Infrastruktur",
    tagline:
      "KI in Firmendaten suchen lassen, ohne dass jemand zu viel sieht oder veraltete Daten bekommt.",
    difficulty: "Kern",
    lessonCount: 4,
  },
  governance: {
    id: "governance",
    code: "M08",
    name: "Steuerung und Sicherheit",
    tagline:
      "Ein Register der KI-Systeme führen, Änderungen nach Risiko freigeben und protokollieren, was Agenten tun.",
    difficulty: "Führung",
    lessonCount: 4,
  },
  measurement: {
    id: "measurement",
    code: "M09",
    name: "Messung und Wirtschaftlichkeit",
    tagline:
      "Nutzung und Ergebnis getrennt messen und mit dem Stand vor der Einführung vergleichen.",
    difficulty: "Führung",
    lessonCount: 4,
  },
};

export function getModuleMeta(
  moduleId: ModuleId,
  locale: Locale = "en",
): AiNativeOperatorModuleMeta {
  return locale === "de" ? MODULE_META_DE[moduleId] : MODULE_META[moduleId];
}

/** Ordered module ids for syllabus rendering (same order as `MODULE_IDS`). */
export function orderedModuleMetas(
  locale: Locale = "en",
): readonly AiNativeOperatorModuleMeta[] {
  return MODULE_IDS.map((id) => getModuleMeta(id, locale));
}

/** Canonical English course copy. */
export interface AiNativeOperatorCourseMeta {
  readonly title: string;
  readonly subtitle: string;
  readonly outcomes: readonly string[];
}

export const COURSE_META: AiNativeOperatorCourseMeta = {
  title: "AI-Native Operator",
  subtitle:
    "Learn to choose, build and control workflows that use AI models and to measure what they achieve.",
  outcomes: [
    "You decide which tasks an AI model may take on.",
    "You write specs and tests, and you know when to stop or roll back a change.",
    "You settle what teams and AI agents may decide and which data they may see.",
    "You keep a register of your AI systems and show with a before and after comparison what they achieve.",
  ],
};

export const COURSE_META_DE: AiNativeOperatorCourseMeta = {
  title: "AI-Native Operator",
  subtitle:
    "Du lernst, Abläufe mit KI-Modellen auszuwählen, zu bauen und zu steuern. Außerdem misst du, was sie bringen.",
  outcomes: [
    "Du entscheidest, welche Aufgaben ein KI-Modell übernehmen darf.",
    "Du schreibst Vorgaben und Tests und weißt, wann du eine Änderung stoppst oder zurücknimmst.",
    "Du legst fest, was Teams und KI-Agenten entscheiden dürfen und welche Daten sie sehen.",
    "Du führst ein Register deiner KI-Systeme und zeigst mit einem Vorher-nachher-Vergleich, was sie bringen.",
  ],
};

export function getCourseMeta(
  locale: Locale = "en",
): AiNativeOperatorCourseMeta {
  return locale === "de" ? COURSE_META_DE : COURSE_META;
}

// ─── Callouts ────────────────────────────────────────────────────

/** Ported from `course-app.js`'s `Callout` component (quote/spec/note/warn). */
export interface AiNativeOperatorQuoteCallout {
  readonly kind: "quote";
  readonly text: string;
  readonly attr: string;
}

export interface AiNativeOperatorSpecCallout {
  readonly kind: "spec";
  readonly h: string;
  readonly lines: readonly string[];
}

export interface AiNativeOperatorNoteCallout {
  readonly kind: "note" | "warn";
  readonly h: string;
  readonly text: string;
}

export type AiNativeOperatorCallout =
  | AiNativeOperatorQuoteCallout
  | AiNativeOperatorSpecCallout
  | AiNativeOperatorNoteCallout;

// ─── Lessons ─────────────────────────────────────────────────────

export type AiNativeOperatorLessonKind = "reading" | "quiz";

/**
 * Which TIER_A widget kind renders a reading lesson's single exercise.
 * Discriminant kept on the lesson itself (in addition to `widgets`) so
 * content authoring and the widget-mapping guard test can assert the
 * fidelity claim ("23 reflect-box, 1 matrix-grid, 1 self-rate, 1 plays, 4
 * slot-fill = 30 total") directly against lesson data, independent of how
 * the reader wires `widgets`. `undefined` for quiz-kind lessons (no single
 * exercise — the lesson IS a knowledge-check).
 */
export type AiNativeOperatorExerciseKind =
  | "reflect-box"
  | "matrix-grid"
  | "slot-fill"
  | "self-rate"
  | "plays";

/**
 * AiNativeOperatorLesson: folds into the shared `BaseLesson`
 * (sections/quiz/keyConcepts/widgets) and adds this course's own
 * module-container id, lesson kind, learning objective, and optional
 * callout. `sections`/`objective` are meaningful for `kind: "reading"`
 * lessons; `kind: "quiz"` lessons carry their questions in the shared
 * `quiz: readonly LessonQuizQuestion[]` field instead (9 lessons, ~22
 * questions total, explanations authored fresh in — the
 * source has none).
 */
export interface AiNativeOperatorLesson extends BaseLesson {
  readonly moduleId: ModuleId;
  /** 1-based lesson number within its module, matching source `l.n`. */
  readonly lessonNumber: number;
  readonly kind: AiNativeOperatorLessonKind;
  readonly objective: string;
  readonly callout?: AiNativeOperatorCallout;
  readonly exerciseKind?: AiNativeOperatorExerciseKind;
}

/** Canonical progress-key scheme, matching the source's own `${moduleId}/${lessonNum}` (course-app.js:83). */
export function lessonProgressKey(
  moduleId: ModuleId,
  lessonNumber: number,
): string {
  return `${moduleId}/${lessonNumber}`;
}
