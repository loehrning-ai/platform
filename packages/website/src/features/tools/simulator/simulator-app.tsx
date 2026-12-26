"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { SITE_CONTAINER, SITE_H2 } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { notifyUrlStateChanged } from "@/lib/navigation/url-state";
import { WorkflowChoice } from "./choice";
import { Editor } from "./editor/editor";
import { changeWorkflow, draftOf, emptyDraft, presetDraft, type Choice, type Draft } from "./editor/state";
import { KitPanel } from "./kit/kit-panel";
import { isPresetId, type PresetId } from "./presets";
import { Limits } from "./results/limits";
import { percent } from "./results/format";
import { ResultStrip } from "./results/result-strip";
import { Results, WhatHelps, type Applied } from "./results/results";
import { useResults, type Help, type Outcome } from "./results/use-results";
import { decodeWorkflow, encodeWorkflow, isWorkflowHash, readCatchRate } from "./share";
import { SIMULATOR_COPY } from "./simulator-copy";
import { Stage } from "./stage/stage";
import { applyChange, type Answers, type AnswersByStep } from "./suggest";

type Drafts = Readonly<Partial<Record<Choice, Draft>>>;

interface Session {
  readonly choice: Choice;
  /** One draft for each workflow the visitor has touched, so that switching back loses nothing. */
  readonly drafts: Drafts;
  /** False while an own workflow is still being written for the first time. */
  readonly started: boolean;
}

const FIRST: PresetId = "angebot";

function draftFor(choice: Choice, drafts: Drafts, locale: Locale): Draft {
  return drafts[choice] ?? (choice === "own" ? emptyDraft(locale) : presetDraft(choice, locale));
}

/** What the address asks for, or null when it asks for nothing. */
function readAddress(locale: Locale): { readonly session: Session; readonly message: string | null } | null {
  const copy = SIMULATOR_COPY[locale].head;
  const { hash, search } = window.location;
  if (isWorkflowHash(hash)) {
    const workflow = decodeWorkflow(hash);
    if (!workflow) return { session: { choice: FIRST, drafts: {}, started: true }, message: copy.brokenLink };
    return { session: { choice: "own", drafts: { own: draftOf(workflow, locale, true) }, started: true }, message: null };
  }
  const query = new URLSearchParams(search);
  const preset = query.get("ablauf");
  const catchRate = readCatchRate(query.get("gefunden"));
  if (!isPresetId(preset) && catchRate === null) return null;
  const choice: PresetId = isPresetId(preset) ? preset : FIRST;
  if (catchRate === null) return { session: { choice, drafts: {}, started: true }, message: null };
  const draft = presetDraft(choice, locale);
  return {
    session: {
      choice,
      drafts: { [choice]: changeWorkflow(draft, { ...draft.workflow, catchRate }, locale) },
      started: true,
    },
    message: copy.fromTest(percent(catchRate, locale)),
  };
}

const ADDRESS_MS = 400;

export function SimulatorApp({
  locale,
  first,
}: {
  readonly locale: Locale;
  /** The first example, computed on the server, so that hydration has nothing to calculate. */
  readonly first: { readonly outcome: Outcome; readonly help: Help };
}) {
  const copy = SIMULATOR_COPY[locale];
  const [session, setSession] = useState<Session>({ choice: FIRST, drafts: {}, started: true });
  const [message, setMessage] = useState<string | null>(null);
  const [answers, setAnswers] = useState<AnswersByStep>({});
  const [open, setOpen] = useState<string | null>(null);
  const [applied, setApplied] = useState<Applied | null>(null);
  const before = useRef<Draft | null>(null);
  const touched = useRef(false);
  const stage = useRef<HTMLDivElement>(null);

  const { choice, started } = session;
  // The published example is the same object until it is changed, so nothing is computed twice.
  const [blank] = useState(() => new Map<Choice, Draft>([[FIRST, draftOf(first.outcome.workflow, locale, false)]]));
  let draft = session.drafts[choice] ?? blank.get(choice);
  if (!draft) {
    draft = draftFor(choice, session.drafts, locale);
    blank.set(choice, draft);
  }
  const running = started || choice !== "own";
  const { outcome, help } = useResults(running ? draft.workflow : first.outcome.workflow, answers, first);

  const openAddress = useCallback(() => {
    const found = readAddress(locale);
    if (!found) return;
    touched.current = false;
    setSession(found.session);
    setMessage(found.message);
    setAnswers({});
    setOpen(null);
    setApplied(null);
  }, [locale]);

  // The page is cached for everybody, so only the browser may read the address.
  useLayoutEffect(openAddress, [openAddress]);
  useEffect(() => {
    window.addEventListener("hashchange", openAddress);
    return () => window.removeEventListener("hashchange", openAddress);
  }, [openAddress]);

  // The address follows the visitor's changes and never the other way round.
  const { workflow, changed } = draft;
  useEffect(() => {
    if (!touched.current) return;
    const timer = window.setTimeout(() => {
      const { pathname } = window.location;
      const own = changed && workflow.steps.length > 0;
      const address = own
        ? `${pathname}#${encodeWorkflow(workflow)}`
        : choice === "own"
          ? pathname
          : `${pathname}?ablauf=${choice}`;
      try {
        window.history.replaceState(null, "", address);
        notifyUrlStateChanged();
      } catch {
        // Some browsers refuse many changes in a row. The next one brings the address up to date.
      }
    }, ADDRESS_MS);
    return () => window.clearTimeout(timer);
  }, [workflow, changed, choice]);

  const changeDraft = useCallback(
    (change: (draft: Draft) => Draft) => {
      touched.current = true;
      setApplied(null);
      setSession((now) => ({
        ...now,
        drafts: {
          ...now.drafts,
          [now.choice]: change(now.drafts[now.choice] ?? blank.get(now.choice) ?? draftFor(now.choice, now.drafts, locale)),
        },
      }));
    },
    [blank, locale],
  );

  const choose = (next: Choice) => {
    touched.current = true;
    setMessage(null);
    setApplied(null);
    setOpen(null);
    setSession((now) => ({ ...now, choice: next, started: next !== "own" || (now.drafts.own?.workflow.steps.length ?? 0) > 0 }));
  };

  const reset = () => {
    setMessage(null);
    setOpen(null);
    setApplied(null);
    setSession((now) => ({ ...now, drafts: { ...now.drafts, [now.choice]: undefined } }));
  };

  const scrollTo = (element: Element | null | undefined) =>
    element?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });

  const start = () => {
    setSession((now) => ({ ...now, started: true }));
    window.requestAnimationFrame(() => {
      stage.current?.focus({ preventScroll: true });
      scrollTo(stage.current);
    });
  };

  const editor = (
    <Editor
      draft={draft}
      answers={answers}
      open={open}
      planned={running && outcome.workflow === workflow ? outcome.comparison.planned : null}
      locale={locale}
      onDraft={changeDraft}
      onAnswers={(id: string, given: Answers | undefined) => setAnswers((now) => ({ ...now, [id]: given }))}
      onOpen={setOpen}
      onReset={changed && choice !== "own" ? reset : undefined}
      onStart={running ? undefined : start}
    />
  );

  return (
    <div className="text-[1.0625rem]">
      <header className={cx(SITE_CONTAINER, "pb-6 pt-7 lg:pb-7 lg:pt-9")}>
        <div className="grid items-end gap-x-16 gap-y-3 lg:grid-cols-2">
          <h1 className={cx(SITE_H2, "max-w-[20ch]")}>{copy.head.title}</h1>
          <p className="max-w-[56ch] text-lg leading-relaxed text-pretty">{copy.head.lead}</p>
        </div>
        <div className="mt-5 lg:mt-7">
          <WorkflowChoice choice={choice} locale={locale} onChoose={choose} />
        </div>
        <div aria-live="polite">{message ? <p className="mt-4 font-bold">{message}</p> : null}</div>
      </header>

      {running ? (
        <>
          <div ref={stage} tabIndex={-1} className="outline-none">
            <h2 className="sr-only">{copy.head.week}</h2>
            <Stage workflow={outcome.workflow} locale={locale} />
          </div>
          <Results outcome={outcome} locale={locale} />
        </>
      ) : null}
      <div>
        {running ? (
          <WhatHelps
            outcome={outcome}
            help={help}
            answers={answers}
            applied={applied}
            locale={locale}
            onApply={(change, text) => {
              before.current = draft;
              changeDraft((now) => changeWorkflow(now, applyChange(now.workflow, change), locale));
              setApplied({ text, undone: false });
            }}
            onUndo={() => {
              const last = before.current;
              if (last) changeDraft(() => last);
              setApplied({ text: "", undone: true });
            }}
            onAsk={(step) => {
              setOpen(step);
              window.requestAnimationFrame(() => {
                const questions = document.getElementById(`questions-${step}`);
                questions?.focus({ preventScroll: true });
                scrollTo(window.matchMedia("(min-width: 1024px)").matches ? document.getElementById(`step-${step}`) : questions);
              });
            }}
          />
        ) : null}
        {editor}
        {running ? <ResultStrip outcome={outcome} locale={locale} onShow={() => scrollTo(stage.current)} /> : null}
      </div>
      <Limits locale={locale} />
      {running ? (
        <div data-band="acid">
          <div className={cx(SITE_CONTAINER, "py-14 lg:py-24")}>
            <KitPanel workflow={outcome.workflow} comparison={outcome.comparison} locale={locale} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

