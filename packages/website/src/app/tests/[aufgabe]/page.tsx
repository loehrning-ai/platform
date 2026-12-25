import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TaskPage } from "@/features/lab/components/task-page";
import { getRounds } from "@/features/lab/lib/rounds";
import { LAB_TASKS, getLabTask, labTaskHref } from "@/features/lab/lib/tasks";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { JsonLd, SITE_URL } from "@/lib/seo/json-ld";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";

interface TaskRouteProps {
  readonly params: Promise<{ readonly aufgabe: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return LAB_TASKS.map((task) => ({ aufgabe: task.slug }));
}

export async function generateMetadata({
  params,
}: TaskRouteProps): Promise<Metadata> {
  const task = getLabTask((await params).aufgabe);
  if (!task) return {};
  return createPublicPageMetadata({
    title: task.question.de,
    description: `Eine Alltagsaufgabe zum Ausprobieren: ${task.name.de} mit ChatGPT, Gemini oder Copilot. Mit ${task.promptOnly ? "" : "Bild, "}Frage und Lösung zum Vergleichen.`,
    path: labTaskHref(task.slug),
    locale: "de",
  });
}

export default async function TaskRoute({ params }: TaskRouteProps) {
  const task = getLabTask((await params).aufgabe);
  if (!task) notFound();
  const locale = await getRequestLocale();

  return (
    <>
      <JsonLd
        id="task-breadcrumb-jsonld"
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Tests",
              item: `${SITE_URL}/tests`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: task.name.de,
              item: `${SITE_URL}${labTaskHref(task.slug)}`,
            },
          ],
        }}
      />
      <TaskPage task={task} rounds={getRounds(task.slug)} locale={locale} />
    </>
  );
}
