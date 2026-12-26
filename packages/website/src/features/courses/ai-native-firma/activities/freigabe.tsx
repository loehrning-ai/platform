import type { Locale } from "@/lib/i18n/locale";

import articles from "../data/articles.json";
import { mailById } from "../data/mails";
import { ApprovalDesk } from "./approval-desk";
import { compactMail } from "./compact-mail";

/**
 * Twelve short mails with what Claude Haiku 5.5 made of them. Nine drafts are
 * right in both runs. B-082 names a replaced article, B-140 orders boxes,
 * B-048 contradicts itself.
 */
const PILE = ["B-006", "B-112", "B-037", "B-082", "B-288", "B-070", "B-005", "B-140", "B-066", "B-038", "B-048", "B-055"] as const;

const REPLACED = articles.flatMap((article) => ("successor" in article && article.successor ? [[article.sku, article.successor] as const] : []));

export function Freigabe({ locale }: { readonly locale: Locale }) {
  return <ApprovalDesk locale={locale} mails={PILE.map((id) => compactMail(mailById(id, locale)))} replaced={REPLACED} />;
}
