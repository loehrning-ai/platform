"use client";

import Link from "next/link";
import { SITE_H3, SITE_LINK } from "@/components/site/classes";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type { Workflow } from "../model";
import { SIMULATOR_COPY } from "../simulator-copy";
import { HINT } from "./field-classes";
import { NumberField } from "./number-field";

type Rates = Pick<Workflow, "personErrorRate" | "catchRate" | "sampleShare">;

/** The three shares that hold for the whole workflow. */
export function Assumptions({
  workflow,
  locale,
  onChange,
}: {
  readonly workflow: Workflow;
  readonly locale: Locale;
  readonly onChange: (rates: Partial<Rates>) => void;
}) {
  const copy = SIMULATOR_COPY[locale].assumptions;
  const unit = SIMULATOR_COPY[locale].editor.percentUnit;
  const fields = [
    { key: "personErrorRate", label: copy.personErrors, hint: copy.personErrorsHint },
    { key: "catchRate", label: copy.caught, hint: copy.caughtHint },
    { key: "sampleShare", label: copy.samples, hint: copy.samplesHint },
  ] as const;

  return (
    <div>
      <h3 className={SITE_H3}>{copy.title}</h3>
      <p className="mt-2 max-w-[60ch] leading-relaxed">{copy.lead}</p>
      <div className="mt-5 grid border-b border-foreground md:grid-cols-3 md:gap-x-10">
        {fields.map(({ key, label, hint }) => (
          <div key={key} className="border-t border-foreground py-4 md:pb-6">
            <NumberField
              label={label}
              unit={unit}
              value={Math.round(workflow[key] * 1000) / 10}
              min={0}
              max={100}
              locale={locale}
              describedBy={`rate-${key}`}
              onChange={(value) => onChange({ [key]: Math.round(value * 10) / 1000 })}
            />
            <p id={`rate-${key}`} className={`${HINT} mt-2 max-w-[38ch]`}>
              {hint}
            </p>
            {key === "catchRate" ? (
              <Link href={localizeHref("/werkzeuge/fehler-finden", locale)} prefetch={false} className={`${SITE_LINK} mt-1`}>
                {copy.measure}
              </Link>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
