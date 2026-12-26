import { COURSE_PATH, DECK, lessonPath, LESSONS } from "../../../src/features/courses/ai-native-firma/program";
import type { Locale } from "../../../src/lib/i18n/locale";

const LESSON_PATHS = LESSONS.map((lesson) => lessonPath(lesson.slug));

/**
 * Public routes added after the original accessibility sweep was established.
 * Both the axe and structural suites consume this registry so neither suite can
 * claim coverage that the other one does not actually execute.
 */
export const SUPPLEMENTAL_A11Y_ROUTE_GROUPS: Readonly<
  Record<string, readonly string[]>
> = {
  "Testlabor": ["/tests", "/tests/fahrplan", "/so-teste-ich"],
  "Lern-Einstieg": [
    "/einstieg",
    "/en/einstieg",
    "/ki-check",
    "/en/ki-check",
  ],
  "Kurs für die ganze Firma": [COURSE_PATH, `/en${COURSE_PATH}`],
  // Two groups, because the axe suite scans a group in one test.
  "Firmenkurs, Lektionen 1 bis 4": LESSON_PATHS.slice(0, 4),
  "Firmenkurs, Lektionen 5 bis 8": LESSON_PATHS.slice(4),
  "Präsentation": [DECK.href, `/en${DECK.href}`],
  "Referenz & Wissen": [
    "/neuigkeiten",
    "/en/neuigkeiten",
  ],
  // /login is the one dark surface (the owner-requested scene): its card
  // text is held to WCAG AA by this axe sweep, and the decorative canvas and
  // its backdrop stay aria-hidden for the structural suite.
  "Hilfe & Konto": ["/hilfe", "/en/hilfe", "/login", "/en/login"],
};

export const SUPPLEMENTAL_A11Y_ROUTE_CASES = Object.values(
  SUPPLEMENTAL_A11Y_ROUTE_GROUPS,
).flatMap((routes) =>
  routes.map((route) => ({
    route,
    locale: (route.startsWith("/en/") ? "en" : "de") as Locale,
  })),
);
