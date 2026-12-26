"use client";

import { useId } from "react";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { FIELD } from "./editor/field-classes";
import type { Choice } from "./editor/state";
import { PRESET_IDS, presetName } from "./presets";
import { SIMULATOR_COPY } from "./simulator-copy";

/** The choice of workflow: one row of five from sm up, a select on a phone so that the stage comes sooner. */
export function WorkflowChoice({
  choice,
  locale,
  onChoose,
}: {
  readonly choice: Choice;
  readonly locale: Locale;
  readonly onChoose: (choice: Choice) => void;
}) {
  const id = useId();
  const copy = SIMULATOR_COPY[locale].head;
  const options: readonly (readonly [Choice, string])[] = [
    ...PRESET_IDS.map((preset) => [preset, presetName(preset, locale)] as const),
    ["own", copy.own] as const,
  ];
  return (
    <>
      <div className="sm:hidden">
        <label htmlFor={`${id}-select`} className="block font-bold">
          {copy.choice}
        </label>
        <select
          id={`${id}-select`}
          value={choice}
          onChange={(event) => onChoose(event.target.value as Choice)}
          className={cx(FIELD, "mt-1.5 min-h-12 w-full cursor-pointer text-lg")}
        >
          {options.map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <fieldset className="hidden sm:block">
        <legend className="sr-only">{copy.choice}</legend>
        <div className="flex divide-x divide-foreground overflow-hidden rounded-md border border-foreground">
          {options.map(([value, name]) => (
            <label
              key={value}
              className={cx(
                "relative flex min-h-12 grow cursor-pointer items-center justify-center px-2 py-2 text-center font-bold leading-tight",
                "has-focus-visible:outline-3 has-focus-visible:outline-solid has-focus-visible:-outline-offset-5 has-focus-visible:outline-foreground",
                value === choice ? "bg-brand-sky" : "hover:bg-foreground/6",
              )}
            >
              <input
                type="radio"
                name={`${id}-choice`}
                value={value}
                checked={value === choice}
                onChange={() => onChoose(value)}
                className="sr-only"
              />
              {name}
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}
