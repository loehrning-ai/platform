import { getCourseAccess } from "@/features/courses/catalog/access";
import type { Locale } from "@/lib/i18n/locale";

const SIGN_IN_OFF: Readonly<Record<Locale, string>> = {
  de: "Die Anmeldung ist hier zurzeit nicht verfügbar, die Lektionen lassen sich also nicht öffnen.",
  en: "Sign-in isn't available here at the moment, so the lessons cannot be opened.",
};

/**
 * The sentence a course page adds to its start block where the course needs an
 * account and this deployment has no sign-in. Server only: it reads the same
 * public access facts as /kurse.
 */
export function courseSignInNote(
  courseSlug: string,
  locale: Locale,
): string | undefined {
  return getCourseAccess()[courseSlug] === "unavailable"
    ? SIGN_IN_OFF[locale]
    : undefined;
}
