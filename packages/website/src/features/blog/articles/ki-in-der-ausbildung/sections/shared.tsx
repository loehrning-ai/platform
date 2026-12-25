import type { Locale } from "@/lib/i18n/locale";
import type { QuestionSheet } from "@/lib/vorlagen/question-sheet";
import { POST_COPY, type PageLanguage, type PostCopy } from "../post-copy";
import { Rich, type RichContext } from "./rich";

/** Everything a section needs: the locale, its copy and the loaded sheet. */
export interface SectionProps {
  readonly locale: Locale;
  readonly sheet: QuestionSheet;
  readonly context: RichContext;
}

export function copyFor(locale: Locale): PostCopy {
  return POST_COPY[locale];
}

/** A list of copy strings as paragraphs. */
export function Paragraphs({
  sources,
  context,
}: {
  readonly sources: readonly string[];
  readonly context: RichContext;
}) {
  return sources.map((source) => (
    <p key={source}>
      <Rich source={source} context={context} />
    </p>
  ));
}

/**
 * "in German" on the English page for a German-only link, "auf Englisch" on
 * the German page for an English-only one; nothing when the languages match.
 */
export function otherLanguageNote(
  locale: Locale,
  language: PageLanguage | undefined,
): string | null {
  if (!language || language === locale) return null;
  return POST_COPY[locale].otherLanguage[language] ?? null;
}

/** "www.gesetze-im-internet.de" -> "gesetze-im-internet.de". */
export function domainOf(href: string): string {
  return new URL(href).hostname.replace(/^www\./, "");
}
