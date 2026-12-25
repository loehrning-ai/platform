import type { Metadata } from "next";
import { OverviewPage } from "@/features/lab/components/overview-page";
import { getRounds } from "@/features/lab/lib/rounds";
import { LAB_TASKS } from "@/features/lab/lib/tasks";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";

export function generateMetadata(): Metadata {
  return createPublicPageMetadata({
    title: "Acht Aufgaben, mit denen du deine KI prüfst",
    description:
      "Fahrplan, Rezept, Matheheft oder Betrugsnachricht: acht Alltagsaufgaben mit Bild, Frage und Lösung zum Ausprobieren mit ChatGPT, Gemini oder Copilot.",
    path: "/tests",
    locale: "de",
  });
}

export default async function TestsPage() {
  const locale = await getRequestLocale();
  const rounds = Object.fromEntries(
    LAB_TASKS.map((task) => [task.slug, getRounds(task.slug)]),
  );
  return <OverviewPage rounds={rounds} locale={locale} />;
}
