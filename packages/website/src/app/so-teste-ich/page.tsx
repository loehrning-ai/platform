import type { Metadata } from "next";
import { RulesPage } from "@/features/lab/components/rules-page";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";

export function generateMetadata(): Metadata {
  return createPublicPageMetadata({
    title: "So teste ich",
    description:
      "Der Plan für die erste Testrunde von Tim Löhr: feste Lösungen, kostenlose KI-Apps, drei Versuche je Aufgabe und alle Antworten öffentlich.",
    path: "/so-teste-ich",
    locale: "de",
  });
}

export default async function RulesRoute() {
  return <RulesPage locale={await getRequestLocale()} />;
}
