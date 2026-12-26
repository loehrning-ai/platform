import articles from "../data/articles.json";
import type { Locale } from "@/lib/i18n/locale";

import { mailById } from "../data/mails";
import { OrderEntry } from "./order-entry";

/** A clear mail, one with a box and one with a habit: each needs more to know. */
const CASES = ["B-117", "B-028", "B-018"] as const;

export function DreiBestellungen({ locale }: { readonly locale: Locale }) {
  return (
    <OrderEntry
      locale={locale}
      mails={CASES.map((id) => mailById(id, locale))}
      articles={articles.map((article) => ({ sku: article.sku, name: article[locale] }))}
    />
  );
}
