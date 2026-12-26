"use client";

import { useEffect, useState } from "react";
import type { Comparison } from "../engine";
import { asToday, type Workflow } from "../model";
import { applyChange, rank, type AnswersByStep, type Suggestion } from "../suggest";
import { comparisonOf, summaryOf } from "./summary";

export interface Outcome {
  /** The workflow these numbers belong to. It may be a moment behind the editor. */
  readonly workflow: Workflow;
  readonly comparison: Comparison;
}

export interface Help {
  readonly workflow: Workflow;
  readonly suggestions: readonly Suggestion[];
}

/** Quick typing is waited out, a tap still feels immediate. */
const SETTLE_MS = 140;
const pause = () => new Promise((resolve) => window.setTimeout(resolve, 0));

/** Numbers and suggestions for the workflow in the editor, computed after the page has painted. */
export function useResults(
  workflow: Workflow,
  answers: AnswersByStep,
  first: { readonly outcome: Outcome; readonly help: Help },
): { readonly outcome: Outcome; readonly help: Help } {
  const [outcome, setOutcome] = useState(first.outcome);
  const [help, setHelp] = useState(first.help);

  useEffect(() => {
    if (workflow.steps.length === 0) return;
    const timer = window.setTimeout(
      () => setOutcome((now) => (now.workflow === workflow ? now : { workflow, comparison: comparisonOf(workflow) })),
      SETTLE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [workflow]);

  useEffect(() => {
    let stopped = false;
    const { workflow: settled, comparison } = outcome;
    void (async () => {
      const suggestions: Suggestion[] = [];
      for (const one of rank(settled, asToday(settled), answers)) {
        await pause();
        if (stopped) return;
        suggestions.push({ ...one, before: comparison.planned, after: summaryOf(applyChange(settled, one.change)) });
      }
      if (!stopped) setHelp({ workflow: settled, suggestions });
    })();
    return () => {
      stopped = true;
    };
  }, [outcome, answers]);

  return { outcome, help };
}
