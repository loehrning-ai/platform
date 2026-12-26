"use client";

import { useId, useState } from "react";
import { cx } from "@/components/werk/cx";
import { SITE_BUTTON_QUIET } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import type { Summary } from "../engine";
import { LIMITS, type Workflow } from "../model";
import { percent } from "../results/format";
import { SIMULATOR_COPY } from "../simulator-copy";
import { FIELD, HINT, TEXT_BUTTON } from "./field-classes";
import { NumberField } from "./number-field";

/** Everybody in the workflow with the hours they have for it and how full those are with the plan. */
export function PeopleFields({
  workflow,
  planned,
  locale,
  onHours,
  onAdd,
  onRemove,
}: {
  readonly workflow: Workflow;
  /** The numbers of the plan, or null before the first run. */
  readonly planned: Summary | null;
  readonly locale: Locale;
  readonly onHours: (name: string, hours: number) => void;
  /** False when the name is empty or taken. */
  readonly onAdd: (name: string) => boolean;
  readonly onRemove: (name: string) => void;
}) {
  const id = useId();
  const copy = SIMULATOR_COPY[locale].editor;
  const [adding, setAdding] = useState<string | null>(null);
  const add = () => {
    if (adding !== null && onAdd(adding)) setAdding(null);
  };

  return (
    <div role="group" aria-labelledby={`${id}-title`}>
      <p id={`${id}-title`} className="font-bold">
        {copy.people}
      </p>
      <p className={cx(HINT, "mt-1 max-w-[46ch]")}>{copy.peopleHint}</p>
      <ul className="mt-3 border-b border-hairline">
        {workflow.people.map((person) => {
          const load = planned?.people.find((one) => one.name === person.name)?.load;
          const used = workflow.steps.some((step) => step.who === person.name || step.checker === person.name);
          return (
            <li
              key={person.name}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 border-t border-hairline py-2.5"
            >
              <span className="min-w-0">
                <span className="block font-bold leading-snug [overflow-wrap:anywhere]">{person.name}</span>
                {load === undefined ? null : (
                  <span className={cx(HINT, "block leading-snug", load > 1 && "font-bold text-brand-orange")}>
                    {load === 0
                      ? copy.notNeeded
                      : (load > 1 ? copy.busyTooMuch : copy.busy)(percent(load, locale))}
                  </span>
                )}
                {used ? null : (
                  <button type="button" className={TEXT_BUTTON} onClick={() => onRemove(person.name)}>
                    <span className="sr-only">{copy.remove(person.name)}</span>
                    <span aria-hidden="true">{copy.removeShort}</span>
                  </button>
                )}
              </span>
              <NumberField
                label={copy.hoursFor(person.name)}
                labelHidden
                unit={copy.hoursUnit}
                value={person.hoursPerDay}
                {...LIMITS.hoursPerDay}
                step={0.5}
                locale={locale}
                onChange={(hours) => onHours(person.name, hours)}
              />
            </li>
          );
        })}
      </ul>
      {adding === null ? (
        <button type="button" className={cx(TEXT_BUTTON, "mt-1")} onClick={() => setAdding("")}>
          {copy.addPerson}
        </button>
      ) : (
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor={`${id}-new`} className="block font-bold">
              {copy.newPerson}
            </label>
            <input
              id={`${id}-new`}
              type="text"
              autoComplete="off"
              // The field replaces the button that was just pressed.
              autoFocus
              value={adding}
              maxLength={LIMITS.nameLength}
              onChange={(event) => setAdding(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") add();
                if (event.key === "Escape") setAdding(null);
              }}
              className={cx(FIELD, "mt-1.5 w-44")}
            />
          </div>
          <button type="button" className={SITE_BUTTON_QUIET} onClick={add}>
            {copy.add}
          </button>
        </div>
      )}
    </div>
  );
}
