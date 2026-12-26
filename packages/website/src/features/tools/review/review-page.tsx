import type { Locale } from "@/lib/i18n/locale";
import { ReviewTest } from "./review-test";

/** /werkzeuge/fehler-finden: checking AI drafts against the original. */
export function ReviewPage({ locale }: { readonly locale: Locale }) {
  return <ReviewTest locale={locale} />;
}
