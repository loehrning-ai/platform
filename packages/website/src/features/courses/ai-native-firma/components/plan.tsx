"use client";

import type { Locale } from "@/lib/i18n/locale";

import type { PlanField } from "../lessons/types";
import { Rich } from "./rich";
import { planKey, useStored } from "./store";

const COPY = {
  de: { example: "Bei Speichenhof" },
  en: { example: "At Speichenhof" },
} as const;

const FIELD = "mt-2 w-full max-w-[34rem] rounded-md border border-[#121212] bg-white px-4 py-3 text-[1.0625rem] leading-normal text-[#121212] outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--day-ink,#121212)]";

function Field({ field, locale }: { readonly field: PlanField; readonly locale: Locale }) {
  const [value, set] = useStored(planKey(field.id));
  const id = `plan-${field.id}`;
  const shared = { id, value: value ?? "", "aria-describedby": `${id}-example`, className: FIELD } as const;
  return (
    <div>
      <label htmlFor={id} className="block text-lg font-bold leading-snug">{field.label[locale]}</label>
      {field.hint && <p className="mt-1 max-w-[56ch] text-[1.0625rem] leading-normal"><Rich text={field.hint[locale]} locale={locale} /></p>}
      {field.kind === "long" ? (
        <textarea {...shared} rows={3} maxLength={600} onChange={(event) => set(event.target.value)} />
      ) : field.kind === "number" ? (
        <div className="flex items-baseline gap-3">
          <input {...shared} className={`${FIELD} max-w-[9rem] tabular-nums`} type="text" inputMode="decimal" maxLength={9} onChange={(event) => set(event.target.value)} />
          {field.unit && <span className="text-[1.0625rem]">{field.unit[locale]}</span>}
        </div>
      ) : (
        <input {...shared} type="text" maxLength={160} onChange={(event) => set(event.target.value)} />
      )}
      <p id={`${id}-example`} className="mt-2 max-w-[56ch] text-[0.9375rem] leading-normal">
        {COPY[locale].example}: {field.example[locale]}
      </p>
    </div>
  );
}

/** The part of the learner's own plan that belongs to a lesson. */
export function PlanFields({ fields, locale }: { readonly fields: readonly PlanField[]; readonly locale: Locale }) {
  return (
    <div className="mt-8 space-y-8">
      {fields.map((field) => <Field key={field.id} field={field} locale={locale} />)}
    </div>
  );
}
