import { localizeHref, type Locale } from "@/lib/i18n/locale";

import { getLesson } from "../lessons";
import { lessonPath, LESSONS, STEPS } from "../program";
import { PlanSheet, type PlanStep } from "./plan-sheet";

const COLOURS = { apricot: "#ffb38a", sky: "#a9ddfc", pink: "#ffb8c8", acid: "#ddf45a", blue: "#2747b5" } as const;

/** Every plan field of the course, in the order of the lessons. */
export function DeinPlan({ locale }: { readonly locale: Locale }) {
  const steps = STEPS.map(
    (step): PlanStep => ({
      id: step.id,
      title: step.title[locale],
      colour: COLOURS[step.band as keyof typeof COLOURS],
      lessons: LESSONS.flatMap((entry, index) => {
        const plan = entry.step === step.id ? (getLesson(entry.slug)?.plan ?? []) : [];
        if (plan.length === 0) return [];
        return [
          {
            number: index + 1,
            title: entry.title[locale],
            href: localizeHref(lessonPath(entry.slug), locale),
            fields: plan.map((field) => ({ id: field.id, kind: field.kind, label: field.label[locale], unit: field.unit?.[locale], example: field.example[locale] })),
          },
        ];
      }),
    }),
  );
  // The sheet reads one stored answer per field, so another list of fields is another sheet.
  const fields = steps.flatMap((step) => step.lessons.flatMap((lesson) => lesson.fields.map((field) => field.id)));
  return <PlanSheet key={fields.join()} steps={steps} locale={locale} />;
}
