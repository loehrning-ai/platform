import type { Metadata } from "next";
import { RulesPage } from "@/features/lab/components/rules-page";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";

export function generateMetadata(): Metadata {
  return createPublicPageMetadata({
    title: "So teste ich",
    description:
      "Die Regeln, nach denen Tim Löhr KI-Apps an Alltagsaufgaben testet: feste Lösungen, kostenlose Versionen, drei Versuche, alle Antworten öffentlich.",
    path: "/so-teste-ich",
    locale: "de",
  });
}

export default async function RulesRoute() {
  return <RulesPage locale={await getRequestLocale()} />;
}
