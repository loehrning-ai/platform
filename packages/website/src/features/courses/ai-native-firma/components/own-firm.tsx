import { SITE_CONTAINER, SITE_H2, SITE_H3 } from "@/components/site/classes";
import type { SiteBand } from "@/components/site/page-head";
import type { Locale } from "@/lib/i18n/locale";

import type { Lesson } from "../lessons/types";
import { CopyButton } from "./copy-button";
import { PlanFields } from "./plan";
import { Rich } from "./rich";

const COPY = {
  de: { plan: "Dein Plan", kept: "Bleibt in diesem Browser. Am Ende des Kurses wird daraus eine Seite.", read: "Auftrag lesen" },
  en: { plan: "Your plan", kept: "Stays in this browser. At the end of the course it becomes one page.", read: "Read the prompt" },
} as const;

/** The way back to the learner's own work: short steps and the plan. */
export function OwnFirm({ lesson, band, locale }: { readonly lesson: Lesson; readonly band: SiteBand; readonly locale: Locale }) {
  const copy = COPY[locale];
  const { heading, steps, prompt } = lesson.own;
  return (
    <section data-band={band} aria-labelledby="own-heading">
      <div className={`${SITE_CONTAINER} grid gap-x-20 gap-y-14 py-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:py-24`}>
        <div>
          <h2 id="own-heading" className={`${SITE_H2} max-w-[16ch]`}>{heading[locale]}</h2>
          <ol className="mt-10 space-y-8">
            {steps.map((step, index) => (
              <li key={index} className="grid grid-cols-[2.5rem_minmax(0,1fr)] sm:grid-cols-[3.5rem_minmax(0,1fr)]">
                <span aria-hidden="true" className={`${SITE_H3} tabular-nums`}>{index + 1}</span>
                <div>
                  <h3 className={SITE_H3}>{step.title[locale]}</h3>
                  <p className="mt-1.5 max-w-[46ch] text-[1.0625rem] leading-relaxed text-pretty sm:text-lg">
                    <Rich text={step.text[locale]} locale={locale} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
          {prompt && (
            <div className="mt-10 sm:pl-14">
              <CopyButton text={prompt.text[locale]} label={prompt.label[locale]} locale={locale} />
              <details className="mt-3">
                <summary className="min-h-11 cursor-pointer py-2 text-[1.0625rem] font-bold">{copy.read}</summary>
                <p className="mt-3 max-w-[60ch] whitespace-pre-line text-[1.0625rem] leading-relaxed">{prompt.text[locale]}</p>
              </details>
            </div>
          )}
        </div>
        <div>
          <h3 className={SITE_H3}>{copy.plan}</h3>
          <p className="mt-1.5 text-[1.0625rem] leading-relaxed">{copy.kept}</p>
          <PlanFields fields={lesson.plan} locale={locale} />
        </div>
      </div>
    </section>
  );
}
