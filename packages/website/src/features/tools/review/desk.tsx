"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { SITE_H3 } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { SiteBand } from "@/components/site/page-head";
import type { Locale } from "@/lib/i18n/locale";
import { DESK_OF, FIELDS, caseById, type Desk } from "./cases";
import { say, viewDoc } from "./documents";
import { REVIEW_COPY } from "./review-copy";
import type { DealtCase, Decision } from "./session";
import { Sheet } from "./sheet";
import "@/components/site/bands.css";

const BAND_OF: Readonly<Record<Desk, SiteBand>> = { mehmet: "sky", ines: "acid", tom: "pink" };

/** The length of `review-approve` and `review-return` in review.css. */
const LEAVE_MS = 240;

const WIDE = "mx-auto w-full max-w-[88rem] px-4 sm:px-8 lg:px-12";

/** Counts the time a case lies on the desk. It stands still while the tab is hidden. */
function useStopwatch(): { readonly restart: () => void; readonly read: () => number } {
  const spent = useRef(0);
  const since = useRef<number | null>(null);
  const pause = useCallback(() => {
    if (since.current !== null) spent.current += performance.now() - since.current;
    since.current = null;
  }, []);
  useEffect(() => {
    const onChange = () => {
      pause();
      if (!document.hidden) since.current = performance.now();
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, [pause]);
  const restart = useCallback(() => {
    spent.current = 0;
    since.current = performance.now();
  }, []);
  const read = useCallback(() => {
    const running = since.current === null ? 0 : performance.now() - since.current;
    return spent.current + running;
  }, []);
  return { restart, read };
}

function Checklist({
  locale,
  ticked,
  onTick,
}: {
  readonly locale: Locale;
  readonly ticked: ReadonlySet<string>;
  readonly onTick: (field: string) => void;
}) {
  const copy = REVIEW_COPY[locale].checklist;
  return (
    <fieldset className="min-w-0">
      <legend className="pb-1.5 text-[1.0625rem] font-bold">{copy.title}</legend>
      <ol className="grid grid-cols-2 gap-x-4 border-t border-[var(--day-ink)] sm:grid-cols-3 xl:grid-cols-1">
        {FIELDS.map((field, i) => (
          <li key={field} className="border-b border-[var(--day-line)]">
            <label className="flex min-h-11 cursor-pointer items-start gap-2 py-2.5 leading-snug">
              <input
                type="checkbox"
                checked={ticked.has(field)}
                onChange={() => onTick(field)}
                className="mt-px size-5 shrink-0 accent-[#b73a15] outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--day-ink)]"
              />
              <span className="min-w-0 text-[0.9375rem] sm:text-base">
                <span className="font-bold hyphens-auto">
                  {i + 1} {copy.fields[field].name}
                </span>
                <span className="hidden text-[0.9375rem] xl:block">{copy.fields[field].hint}</span>
              </span>
            </label>
          </li>
        ))}
      </ol>
      <p className="hidden pt-2 text-[0.9375rem] xl:pointer-fine:block">{copy.keys}</p>
    </fieldset>
  );
}

function DecisionButton({
  label,
  keys,
  keyWord,
  or,
  shortcuts,
  onClick,
}: {
  readonly label: string;
  readonly keys: readonly [string, string];
  readonly keyWord: string;
  readonly or: string;
  readonly shortcuts: string;
  readonly onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-keyshortcuts={shortcuts}
      onClick={onClick}
      className="flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-md border-2 border-[#121212] bg-white px-2 py-2 text-[1.0625rem] font-bold leading-tight text-[#121212] outline-none hover:bg-[var(--color-sky-sheet)] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-[#121212] sm:text-lg"
    >
      {label}
      <span aria-hidden className="hidden text-[0.9375rem] font-normal lg:pointer-fine:block">
        {keyWord} {keys[0]} {or} {keys[1]}
      </span>
    </button>
  );
}

function Pane({
  title,
  shown,
  children,
}: {
  readonly title: string;
  /** Below lg only one of the two panes is on screen. */
  readonly shown: boolean;
  readonly children: ReactNode;
}) {
  return (
    <section className={cx("min-w-0", !shown && "max-lg:hidden")}>
      <h2 className="pb-1.5 font-sans text-[1.0625rem] font-bold tracking-normal">{title}</h2>
      {children}
    </section>
  );
}

/** The desk: original and draft, side by side or in turn, and two answers. */
export function Desk({
  locale,
  dealt,
  number,
  count,
  checklist,
  onDecide,
}: {
  readonly locale: Locale;
  readonly dealt: DealtCase;
  readonly number: number;
  readonly count: number;
  readonly checklist: boolean;
  readonly onDecide: (decision: Decision, ms: number) => void;
}) {
  const copy = REVIEW_COPY[locale].desk;
  const entry = caseById(dealt.id);
  const desk = DESK_OF[entry.type];
  const { restart, read } = useStopwatch();
  const heading = useRef<HTMLHeadingElement>(null);
  const [leaving, setLeaving] = useState<Decision | null>(null);
  const [pane, setPane] = useState<"original" | "draft">("original");
  const scroll = useRef({ original: 0, draft: 0 });
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());

  // The parent gives every case its own key, so this runs once per case.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current?.focus({ preventScroll: true });
    restart();
  }, [restart]);

  useLayoutEffect(() => {
    window.scrollTo({ top: scroll.current[pane], behavior: "instant" });
  }, [pane]);

  const decide = (decision: Decision) => {
    if (leaving) return;
    const ms = read();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onDecide(decision, ms);
      return;
    }
    setLeaving(decision);
    window.setTimeout(() => onDecide(decision, ms), LEAVE_MS);
  };

  const tick = (field: string) =>
    setTicked((now) => {
      const next = new Set(now);
      if (!next.delete(field)) next.add(field);
      return next;
    });

  const show = (next: "original" | "draft") => {
    scroll.current[pane] = window.scrollY;
    setPane(next);
  };

  // The keys work while the focus is inside the desk (WCAG 2.1.4).
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === "arrowright" || key === copy.approveKeys[0].toLowerCase()) {
      event.preventDefault();
      decide("approve");
    } else if (key === "arrowleft" || key === copy.sendBackKeys[0].toLowerCase()) {
      event.preventDefault();
      decide("return");
    } else if (checklist && /^[1-6]$/.test(key)) {
      tick(FIELDS[Number(key) - 1]);
    }
  };

  const draftMotion = leaving === null ? "review-lay" : leaving === "approve" ? "review-approve" : "review-return";
  const columns = checklist
    ? "lg:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_13.5rem]"
    : "lg:grid-cols-2 xl:max-w-[70rem]";

  return (
    <div
      data-band={BAND_OF[desk]}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className="flex min-h-[calc(100svh-var(--nav-h-compact)-var(--tabbar-band-h))] flex-col overflow-x-clip outline-none lg:min-h-[calc(100svh-var(--nav-h))]"
    >
      <div className={cx(WIDE, "grow pb-6 pt-4 lg:pt-6")}>
        <div className={cx("mx-auto", !checklist && "xl:max-w-[70rem]")}>
          <h1 ref={heading} tabIndex={-1} className="outline-none">
            <span className={cx(SITE_H3, "block max-sm:text-xl")}>{say(entry.title, locale)}</span>
            <span className="sr-only">. </span>
            <span className="mt-0.5 block font-sans text-[1.0625rem] font-normal leading-snug tracking-normal">{copy.place(number, count, desk)}</span>
          </h1>
        </div>
        <div className={cx("mx-auto mt-3 grid items-start gap-x-8 gap-y-4 lg:mt-4", columns)}>
          {checklist ? (
            <div className="lg:col-span-2 xl:order-last xl:col-span-1">
              <Checklist locale={locale} ticked={ticked} onTick={tick} />
            </div>
          ) : null}
          <Pane title={copy.original} shown={pane === "original"}>
            <div className={cx("grid gap-3", leaving ? "review-clear" : "review-lay")}>
              {entry.originals.map((doc, i) => (
                <Sheet key={i} view={viewDoc(doc, locale)} locale={locale} />
              ))}
            </div>
          </Pane>
          <Pane title={copy.draft} shown={pane === "draft"}>
            <div className={cx("relative z-10", draftMotion)}>
              <Sheet view={viewDoc(entry.draft, locale, dealt.flawed ? entry.flaw : null)} locale={locale} />
            </div>
          </Pane>
        </div>
      </div>
      <div className="sticky bottom-[var(--tabbar-band-h)] z-20 border-t border-[var(--day-ink)] bg-[var(--day-ground)] lg:bottom-0">
        <div className={cx(WIDE, "py-2.5 lg:py-3")}>
          <div
            role="group"
            aria-label={copy.show}
            className="mb-2.5 grid grid-cols-2 overflow-hidden rounded-md border border-[#121212] lg:hidden"
          >
            {(["original", "draft"] as const).map((side) => (
              <button
                key={side}
                type="button"
                aria-pressed={pane === side}
                onClick={() => show(side)}
                className="min-h-11 cursor-pointer text-[1.0625rem] outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:-outline-offset-3 focus-visible:outline-[#121212] aria-pressed:bg-white aria-pressed:font-bold"
              >
                {side === "original" ? copy.showOriginal : copy.showDraft}
              </button>
            ))}
          </div>
          <div className={cx("mx-auto grid items-center gap-x-8", columns)}>
            <p className="hidden text-right text-lg font-bold lg:block">{copy.decide}</p>
            <div className="grid grid-cols-2 gap-3">
              <DecisionButton
                label={copy.sendBack}
                keys={copy.sendBackKeys}
                keyWord={copy.key}
                or={copy.or}
                shortcuts={`${copy.sendBackKeys[0]} ArrowLeft`}
                onClick={() => decide("return")}
              />
              <DecisionButton
                label={copy.approve}
                keys={copy.approveKeys}
                keyWord={copy.key}
                or={copy.or}
                shortcuts={`${copy.approveKeys[0]} ArrowRight`}
                onClick={() => decide("approve")}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
