"use client";

import { useEffect, useRef, useState } from "react";
import { SITE_BUTTON_QUIET } from "@/components/site/classes";
import { openSolution, type LabSolution } from "../lib/seal";
import { germanDate } from "../lib/status";
import { keepUnits } from "../lib/units";
import { SolutionCheck } from "./solution-check";

/**
 * The solution behind a native details element. The page carries it sealed and
 * reads it when the reader opens it, so an AI app that fetches the page for its
 * user finds no answer in the text.
 */
export function SealedSolution({
  sealed,
  mail,
}: {
  readonly sealed: string;
  /** Mail link for an answer that was wrong. */
  readonly mail: string;
}) {
  const details = useRef<HTMLDetailsElement>(null);
  const [solution, setSolution] = useState<LabSolution>();

  function reveal() {
    if (details.current?.open) {
      setSolution((known) => known ?? openSolution(sealed));
    }
  }

  // Someone may open it before this script is ready.
  useEffect(() => {
    if (details.current?.open) setSolution(openSolution(sealed));
  }, [sealed]);

  return (
    <details ref={details} onToggle={reveal} className="group">
      <summary
        className={`${SITE_BUTTON_QUIET} list-none [&::-webkit-details-marker]:hidden`}
      >
        <span className="group-open:hidden">Lösung zeigen</span>
        <span className="hidden group-open:inline">Lösung verbergen</span>
      </summary>
      <noscript>
        <p className="mt-5">
          Dein Browser muss JavaScript erlauben, damit du die Lösung sehen
          kannst.
        </p>
      </noscript>
      {solution ? (
        <>
          <p className="mt-5 text-xl font-bold leading-relaxed">
            <mark className="box-decoration-clone bg-brand-acid px-1.5 py-0.5 text-foreground">
              {keepUnits(solution.answer)}
            </mark>
          </p>
          {solution.sources ? (
            <p className="mt-4">
              Stand: {germanDate(solution.sources.checkedOn)}. Quellen:{" "}
              {solution.sources.links.map((source, index) => (
                <span key={source.href}>
                  {index > 0 ? " und " : null}
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4"
                  >
                    {source.label}
                    <span className="sr-only">
                      {" "}
                      (öffnet in einem neuen Tab)
                    </span>
                  </a>
                </span>
              ))}
              .
            </p>
          ) : null}
          <div className="mt-6">
            <SolutionCheck checks={solution.checks} />
          </div>
          <p className="mt-5">
            Lag deine KI daneben?{" "}
            <a
              href={mail}
              className="font-bold underline decoration-1 underline-offset-4 hover:decoration-[3px]"
            >
              Schick mir ihre Antwort
            </a>
            .
          </p>
        </>
      ) : null}
    </details>
  );
}
