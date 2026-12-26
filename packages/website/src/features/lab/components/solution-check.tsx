"use client";

import { useState } from "react";
import type { LabCheck } from "../lib/seal";
import { keepUnits } from "../lib/units";

/** The solution's points as a list to tick off, with a plain count. */
export function SolutionCheck({
  checks,
}: {
  readonly checks: readonly LabCheck[];
}) {
  const [ticked, setTicked] = useState<ReadonlySet<number>>(new Set());
  const total = checks.length;

  return (
    <fieldset>
      <legend className="pb-1 font-bold">
        Was hat deine KI richtig? Hak es ab.
      </legend>
      <ul>
        {checks.map((check, index) => (
          <li key={check.label} className="border-t border-hairline">
            <label className="flex min-h-12 cursor-pointer gap-3 py-3">
              <input
                type="checkbox"
                className="mt-0.5 size-6 shrink-0 cursor-pointer accent-[#205b46]"
                onChange={(event) => {
                  const next = new Set(ticked);
                  if (event.target.checked) next.add(index);
                  else next.delete(index);
                  setTicked(next);
                }}
              />
              <span>
                <span className="font-bold">{keepUnits(check.label)}</span>
                {check.why ? (
                  <span className="block text-muted-foreground">
                    {keepUnits(check.why)}
                  </span>
                ) : null}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="border-t border-hairline pt-3">
        {ticked.size === 0
          ? `Noch nichts abgehakt, ${total} Punkte sind möglich.`
          : ticked.size === total
            ? "Alles richtig. Deine KI hat die Aufgabe gelöst."
            : `${ticked.size} von ${total} Punkten ${ticked.size === 1 ? "stimmt" : "stimmen"}. Gelöst ist die Aufgabe erst, wenn alle stimmen.`}
      </p>
    </fieldset>
  );
}
