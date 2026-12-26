"use client";

import { useId, useState } from "react";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { decimal } from "../results/format";
import { SIMULATOR_COPY } from "../simulator-copy";
import { FIELD, HINT } from "./field-classes";

/** "1,5", "1.5" and " 2 " as numbers, anything else as null. */
export function readNumber(text: string): number | null {
  const clean = text.trim().replace(",", ".");
  return /^\d*\.?\d+$|^\d+\.$/.test(clean) ? Number(clean) : null;
}

/**
 * A number as text with the decimal comma of the language. A valid value counts
 * at once; an impossible one stays in the field with a sentence below it until
 * the visitor leaves, then the last valid value comes back. The arrow keys
 * change it by `step`.
 */
export function NumberField({
  label,
  labelHidden = false,
  unit,
  value,
  min,
  max,
  step = 1,
  whole = false,
  locale,
  onChange,
  describedBy,
  className,
}: {
  readonly label: string;
  readonly labelHidden?: boolean;
  readonly unit?: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step?: number;
  readonly whole?: boolean;
  readonly locale: Locale;
  readonly onChange: (value: number) => void;
  readonly describedBy?: string;
  readonly className?: string;
}) {
  const id = useId();
  const copy = SIMULATOR_COPY[locale].field;
  const [typed, setTyped] = useState<string | null>(null);
  const number = (one: number) => decimal(one, locale, 2);
  const entered = typed === null ? value : readNumber(typed);
  const problem =
    entered === null ? copy.invalid : entered < min || entered > max ? copy.range(number(min), number(max)) : null;

  const commit = (next: number) => onChange(whole ? Math.round(next) : Math.round(next * 100) / 100);
  const nudge = (by: number) => {
    const next = Math.min(max, Math.max(min, Math.round((value + by * step) * 100) / 100));
    setTyped(null);
    commit(next);
  };

  return (
    <div className={className}>
      <label htmlFor={id} className={labelHidden ? "sr-only" : "block font-bold"}>
        {label}
      </label>
      <span className={cx("flex items-center gap-2", !labelHidden && "mt-1.5")}>
        <input
          id={id}
          type="text"
          inputMode={whole ? "numeric" : "decimal"}
          autoComplete="off"
          value={typed ?? number(value)}
          aria-invalid={problem ? true : undefined}
          aria-describedby={[problem ? `${id}-problem` : null, describedBy].filter(Boolean).join(" ") || undefined}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => {
            const text = event.target.value.slice(0, 8);
            setTyped(text);
            const next = readNumber(text);
            if (next !== null && next >= min && next <= max) commit(next);
          }}
          onBlur={() => setTyped(null)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
            event.preventDefault();
            nudge(event.key === "ArrowUp" ? 1 : -1);
          }}
          className={cx(FIELD, "w-[4.75rem] shrink-0 text-right tabular-nums", problem && "border-brand-orange")}
        />
        {unit ? <span aria-hidden="true">{unit}</span> : null}
      </span>
      {problem ? (
        <span id={`${id}-problem`} role="alert" className={cx(HINT, "mt-1 block text-brand-orange")}>
          {problem}
        </span>
      ) : null}
    </div>
  );
}
