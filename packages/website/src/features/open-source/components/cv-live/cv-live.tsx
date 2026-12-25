"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_PAPER,
} from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import {
  CV_LIVE_DENSITIES,
  CV_LIVE_LANGUAGES,
  CV_LIVE_TEMPLATES,
  composeCvYaml,
  type CvLiveChoice,
} from "@/features/open-source/lib/cv-live/compose";
import { CV_LIVE_COPY, type CvLiveCopy } from "@/features/open-source/lib/cv-live/copy";
import {
  CV_LIVE_DATA,
  CV_LIVE_MAX_STATIONS,
  cvLiveChoiceFromSearch,
  cvLiveDefaultChoice,
  cvLiveState,
  type CvLiveState,
} from "@/features/open-source/lib/cv-live/live-data";
import { CV_LIVE_ENGINE, CV_LIVE_SHORT_REVISION } from "@/features/open-source/lib/cv-live/pin";
import {
  cvLiveAdvice,
  cvLiveChangedLines,
  type CvLiveChange as Change,
} from "@/features/open-source/lib/cv-live/story";
import { SHEET_WIDTH_PX } from "@/features/open-source/lib/cv-live/sheet-size";
import { toolBand } from "@/features/open-source/lib/tool-band";
import { CvSheet, type SheetMeasure } from "./cv-sheet";
import { CvLiveTakeHome } from "./cv-take-home";
import "@/components/site/bands.css";

const PAGE_PX = CV_LIVE_DATA.pagePx;
/** The gauge runs to a quarter page past the edge. */
const GAUGE_MAX_PX = PAGE_PX * 1.25;

const FOCUS =
  "focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-[var(--day-ink,#121212)]";
/** A button that cannot be used now: no fill, still readable. */
const OFF =
  "disabled:cursor-not-allowed disabled:border disabled:border-[var(--day-line)] disabled:bg-transparent disabled:text-[var(--day-soft)]";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const bodyCache = new Map<string, Promise<string>>();
function loadBody(key: string): Promise<string> {
  let pending = bodyCache.get(key);
  if (!pending) {
    pending = fetch(CV_LIVE_DATA.bodies[key].href).then((response) => {
      if (!response.ok) throw new Error(`${response.status} for ${key}`);
      return response.text();
    });
    pending.catch(() => bodyCache.delete(key));
    bodyCache.set(key, pending);
  }
  return pending;
}

function sameChoice(a: CvLiveChoice, b: CvLiveChoice): boolean {
  return (
    a.lang === b.lang &&
    a.template === b.template &&
    a.density === b.density &&
    a.stations === b.stations
  );
}

function Segmented<T extends string>({
  legend,
  name,
  options,
  value,
  labelOf,
  onChange,
}: {
  readonly legend: string;
  readonly name: string;
  readonly options: readonly T[];
  readonly value: T;
  readonly labelOf?: (option: T) => string;
  readonly onChange: (next: T) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-base font-bold">{legend}</legend>
      <div className="flex flex-wrap overflow-hidden rounded-md border border-[var(--day-ink)]">
        {options.map((option) => {
          const active = option === value;
          return (
            <label
              key={option}
              className={`relative inline-flex min-h-11 flex-auto cursor-pointer items-center justify-center px-2.5 text-base has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-solid has-[:focus-visible]:-outline-offset-3 has-[:focus-visible]:outline-[var(--day-ink)] ${
                active
                  ? "bg-white font-bold underline decoration-2 underline-offset-4"
                  : "hover:bg-white/50"
              }`}
            >
              <input
                type="radio"
                name={name}
                value={option}
                checked={active}
                onChange={() => onChange(option)}
                className="sr-only"
              />
              {labelOf ? labelOf(option) : option}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/**
 * What the program says about the page on screen. The bar fills to where the
 * text ends and turns red past the end of the page. Numbers never count:
 * they switch to the engine's value at once.
 */
function Readout({
  state,
  textPx,
  locale,
}: {
  readonly state: CvLiveState;
  readonly textPx: number;
  readonly locale: Locale;
}) {
  const copy = CV_LIVE_COPY[locale];
  const failed = state.exitCode === 1;
  const detail = !failed
    ? copy.textEnds(state.mainPx, PAGE_PX, locale)
    : state.gate === "clipped"
      ? copy.clipped(Math.round(state.naturalPx - PAGE_PX))
      : state.overflowSection && state.overflowSection !== "(unknown)"
        ? copy.overflowAt(state.overflowSection)
        : copy.overflowUnknown;
  const edgeAt = (PAGE_PX / GAUGE_MAX_PX) * 100;
  const ink = (Math.min(textPx, PAGE_PX) / GAUGE_MAX_PX) * 100;
  const over =
    (Math.min(Math.max(0, textPx - PAGE_PX), GAUGE_MAX_PX - PAGE_PX) / GAUGE_MAX_PX) * 100;
  const fill = "motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-out";
  return (
    <div
      role="status"
      aria-live="polite"
      data-cv-status={failed ? "exit-1" : "exit-0"}
      className="flex flex-col gap-2"
    >
      <p
        className={`font-headline text-3xl font-semibold leading-none proportional-nums ${
          failed ? "text-[var(--day-button-hover)]" : ""
        }`}
      >
        {copy.pages(Math.max(1, state.pages))}
      </p>
      <div aria-hidden="true" data-cv-gauge="" className="relative mt-1.5 h-2 bg-white">
        <div
          className={`absolute inset-y-0 left-0 bg-[var(--day-ink)] ${fill}`}
          style={{ width: `${ink}%` }}
        />
        <div
          className={`absolute inset-y-0 bg-[var(--day-button)] ${fill}`}
          style={{ left: `${edgeAt}%`, width: `${over}%` }}
        />
        <div
          className="absolute -inset-y-1.5 w-0.5 bg-[var(--day-ink)]"
          style={{ left: `calc(${edgeAt}% - 1px)` }}
        />
      </div>
      <p className="mt-1 text-pretty text-base leading-snug">{detail}</p>
      <p className="flex flex-wrap gap-x-4 font-mono text-[0.9375rem] leading-snug">
        <span>$ build.py</span> <b>exit {state.exitCode}</b>
      </p>
    </div>
  );
}

/**
 * The A4 sheet and, once the text is too long, the part of page two below it. The frame grows
 * with the spill, so the overflowing lines appear as the zone opens.
 */
function SheetFrame({
  body,
  choice,
  scale,
  spillPx,
  animate,
  onMeasured,
}: {
  readonly body: string;
  readonly choice: CvLiveChoice;
  readonly scale: number;
  readonly spillPx: number;
  readonly animate: boolean;
  readonly onMeasured?: (measure: SheetMeasure) => void;
}) {
  const grow = "motion-safe:transition-[height] motion-safe:duration-300 motion-safe:ease-out";
  return (
    <div
      className={`relative ${grow}`}
      style={{ width: SHEET_WIDTH_PX * scale, height: (PAGE_PX + spillPx) * scale }}
    >
      <div
        aria-hidden="true"
        className={`absolute left-0 top-0 ${SITE_PAPER}`}
        style={{ width: SHEET_WIDTH_PX * scale, height: PAGE_PX * scale }}
      />
      <div
        aria-hidden="true"
        data-cv-spill={spillPx > 0 ? "" : undefined}
        className={`absolute left-0 border-x border-b border-dashed border-[#b73a15] bg-white ${grow} ${
          spillPx > 0 ? "" : "invisible"
        }`}
        style={{ top: PAGE_PX * scale, width: SHEET_WIDTH_PX * scale, height: spillPx * scale }}
      />
      {/* The sheet is laid out at LAYOUT_ZOOM times its size; its layout box
          must not widen the page. */}
      <div className="absolute inset-0 overflow-hidden">
        <CvSheet
          body={body}
          choice={choice}
          scale={scale}
          animate={animate}
          onMeasured={onMeasured}
        />
      </div>
      <div
        aria-hidden="true"
        data-cv-edge=""
        className={`absolute left-0 h-0.5 bg-[#b73a15] ${spillPx > 0 ? "" : "invisible"}`}
        style={{ top: PAGE_PX * scale - 1, width: SHEET_WIDTH_PX * scale }}
      />
    </div>
  );
}

/** The page at 96 dpi, the size WeasyPrint sets it; pans on a phone. */
function ZoomDialog({
  open,
  onClose,
  body,
  choice,
  spillPx,
  copy,
}: {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly body: string;
  readonly choice: CvLiveChoice;
  readonly spillPx: number;
  readonly copy: CvLiveCopy;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);
  return (
    <dialog
      ref={dialog}
      data-cv-zoom=""
      aria-labelledby="cv-zoom-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-white p-0 text-foreground backdrop:bg-white/80 sm:m-auto sm:h-[min(92dvh,72rem)] sm:w-[min(92vw,56rem)] sm:border sm:border-foreground"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-border py-2 pl-4 pr-2">
          <h2 id="cv-zoom-title" className="text-[1.0625rem] font-bold">
            {copy.zoomTitle}
          </h2>
          <button type="button" onClick={onClose} className={SITE_BUTTON_QUIET}>
            {copy.close}
          </button>
        </div>
        <div
          tabIndex={0}
          role="region"
          aria-label={copy.zoomTitle}
          className={`min-h-0 flex-1 overflow-auto overscroll-contain p-4 outline-none focus-visible:-outline-offset-3 ${FOCUS}`}
        >
          {open ? (
            <div className="mx-auto w-fit">
              <SheetFrame body={body} choice={choice} scale={1} spillPx={spillPx} animate={false} />
            </div>
          ) : null}
        </div>
      </div>
    </dialog>
  );
}

/**
 * The cv.yaml for the state on screen, with the lines the last change
 * touched marked and scrolled into view: the cause beside the effect.
 */
function YamlPane({
  yaml,
  marked,
  copy,
}: {
  readonly yaml: string;
  readonly marked: [number, number] | null;
  readonly copy: CvLiveCopy;
}) {
  const box = useRef<HTMLDivElement>(null);
  const lines = yaml.replace(/\n$/, "").split("\n");
  const first = marked?.[0] ?? null;
  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const row =
      first === null ? null : node.querySelector<HTMLElement>(`[data-line="${first}"]`);
    const top = row ? Math.max(0, row.offsetTop - node.clientHeight / 4) : 0;
    node.scrollTo({ top, behavior: reducedMotion() ? "auto" : "smooth" });
  }, [first, yaml]);
  return (
    <figure className="min-w-0" data-cv-yaml-pane="">
      <figcaption className="mb-3 text-base leading-snug">
        <b className="block">{copy.yamlPane}</b>
        {copy.yamlPaneNote}
      </figcaption>
      <div
        ref={box}
        tabIndex={0}
        role="region"
        aria-label={copy.yamlPane}
        className={`relative h-56 overflow-auto overscroll-contain py-3 font-mono text-[0.9375rem] leading-6 outline-none focus-visible:outline-offset-2 lg:h-64 ${SITE_PAPER} ${FOCUS}`}
      >
        <pre className="min-w-max">
          {lines.map((line, index) => {
            const on = marked !== null && index >= marked[0] && index <= marked[1];
            return (
              <span
                key={index}
                data-line={index}
                data-marked={on ? "" : undefined}
                className={`block pr-3 ${on ? "bg-[var(--day-ground)] font-bold" : ""}`}
              >
                <span
                  aria-hidden="true"
                  className="mr-3 inline-block w-9 select-none text-right font-normal text-[var(--day-soft)]"
                >
                  {index + 1}
                </span>
                {line || " "}
              </span>
            );
          })}
        </pre>
      </div>
    </figure>
  );
}

export function CvLive({
  locale,
  initialBody,
  children,
}: {
  readonly locale: Locale;
  /** The default state's body, rendered on the server so the first paint needs no fetch. */
  readonly initialBody: string;
  /** The page's heading and lead; they stand above the controls. */
  readonly children: ReactNode;
}) {
  const copy = CV_LIVE_COPY[locale];
  const defaults = cvLiveDefaultChoice(locale === "en" ? "en" : "de");
  const [target, setTarget] = useState<{ choice: CvLiveChoice; change: Change }>({
    choice: defaults,
    change: null,
  });
  const [shown, setShown] = useState<{ choice: CvLiveChoice; body: string; change: Change }>({
    choice: defaults,
    body: initialBody,
    change: null,
  });
  const [measure, setMeasure] = useState<SheetMeasure | null>(null);
  const [scale, setScale] = useState(0.3);
  const [zoomed, setZoomed] = useState(false);
  const cellRef = useRef<HTMLDivElement>(null);
  const choice = target.choice;
  const state = cvLiveState(shown.choice);
  const wanted = cvLiveState(choice);

  // Deep links (`?vorlage=…&dichte=…&sprache=…&stationen=…`) are read once.
  useEffect(() => {
    const linked = cvLiveChoiceFromSearch(window.location.search, defaults);
    if (!sameChoice(linked, defaults)) setTarget({ choice: linked, change: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let live = true;
    loadBody(cvLiveState(target.choice).body)
      .then((body) => {
        if (live) setShown({ choice: target.choice, body, change: target.change });
      })
      .catch(() => undefined);
    // Warm the next tap.
    if (target.choice.stations < CV_LIVE_MAX_STATIONS) {
      loadBody(
        cvLiveState({ ...target.choice, stations: target.choice.stations + 1 }).body,
      ).catch(() => undefined);
    }
    return () => {
      live = false;
    };
  }, [target]);

  // The sheet takes the width its cell gives it, up to the real A4 size.
  useEffect(() => {
    const cell = cellRef.current;
    if (!cell) return;
    const fit = () =>
      setScale(Math.max(0.15, Math.min(cell.clientWidth / SHEET_WIDTH_PX, 1)));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(cell);
    return () => observer.disconnect();
  }, []);

  const restart = useCallback(
    () =>
      setTarget((current) => ({
        choice: cvLiveDefaultChoice(current.choice.lang),
        change: null,
      })),
    [],
  );

  // r and Shift+R start over, as in every deck and demo on this site. Not
  // while a choice, a field or the full-size page has the keyboard.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "r" && event.key !== "R") return;
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if (event.defaultPrevented) return;
      if (document.querySelector("dialog[open]")) return;
      const focused = event.target as HTMLElement | null;
      if (
        focused?.closest(
          "input, textarea, select, [contenteditable], fieldset, [role='radiogroup'], [role='slider'], [role='tablist']",
        )
      )
        return;
      event.preventDefault();
      restart();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [restart]);

  // The address follows the choice, so a state can be shared as a link.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.set("vorlage", choice.template);
    params.set("dichte", choice.density);
    params.set("sprache", choice.lang);
    params.set("stationen", String(choice.stations));
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}?${params.toString()}${window.location.hash}`,
    );
  }, [choice]);

  const update = (patch: Partial<CvLiveChoice>, change: Change) =>
    setTarget((current) => ({ choice: { ...current.choice, ...patch }, change }));

  // A measurement counts only for the state it was taken on.
  const current = measure?.key === state.key ? measure : null;
  const textPx = current?.mainPx ?? state.mainPx;
  const spill = Math.max(0, textPx - PAGE_PX);
  const yaml = composeCvYaml(CV_LIVE_DATA.base[shown.choice.lang], shown.choice);
  const marked = cvLiveChangedLines(yaml, shown.choice, shown.change);
  const loading = !sameChoice(choice, shown.choice);
  const advice = cvLiveAdvice(state, copy);
  const pageFull = wanted.exitCode === 1;
  const canAdd = !pageFull && choice.stations < CV_LIVE_MAX_STATIONS;

  // After "one more job", bring the A4 edge into view once, so the effect of
  // the tap is on screen; the button beside it stays in view.
  const followed = useRef<string | null>(null);
  useEffect(() => {
    if (!current || shown.change !== "more" || followed.current === current.key) return;
    followed.current = current.key;
    // Below lg the sheet sits right above the button already.
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    const edge = cellRef.current?.querySelector("[data-cv-edge]");
    if (!edge) return;
    const bottom = edge.getBoundingClientRect().bottom + Math.min(spill * scale, 160) + 32;
    if (bottom > window.innerHeight) {
      window.scrollBy({
        top: bottom - window.innerHeight,
        behavior: reducedMotion() ? "auto" : "smooth",
      });
    }
  }, [current, shown.change, spill, scale]);

  return (
    <>
      <div data-band={toolBand("tool:cv-engine")}>
        <section
          data-cv-live=""
          data-state={state.key}
          data-exit={state.exitCode}
          data-engine-main-px={state.mainPx}
          data-engine-natural-px={state.naturalPx}
          data-measured-state={current?.key}
          data-measured-main-px={current ? current.mainPx.toFixed(1) : undefined}
          data-measured-natural-px={current ? current.naturalPx.toFixed(1) : undefined}
          aria-busy={loading}
          aria-label={copy.title}
          className={`${SITE_CONTAINER} grid gap-x-10 gap-y-7 pb-12 pt-4 [grid-template-areas:'head'_'controls'_'sheet'_'readout'_'lever'_'advice'_'yaml'] sm:grid-cols-[minmax(0,1fr)_13rem] sm:[grid-template-areas:'head_head'_'controls_controls'_'sheet_readout'_'lever_lever'_'advice_advice'_'yaml_yaml'] lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:pb-20 lg:pt-8 lg:[grid-template-areas:'left_sheet'] xl:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] xl:gap-x-16`}
        >
          <div className="contents lg:flex lg:flex-col lg:gap-7 lg:[grid-area:left]">
            <div className="min-w-0 [grid-area:head]">{children}</div>

            <div className="flex min-w-0 flex-col gap-4 [grid-area:controls]">
              <Segmented
                legend={copy.controls.template}
                name="cv-template"
                options={CV_LIVE_TEMPLATES}
                value={choice.template}
                onChange={(template) => update({ template }, "template")}
              />
              <div className="grid gap-4 min-[30rem]:grid-cols-2">
                <Segmented
                  legend={copy.controls.density}
                  name="cv-density"
                  options={CV_LIVE_DENSITIES}
                  value={choice.density}
                  onChange={(density) => update({ density }, "density")}
                />
                <Segmented
                  legend={copy.controls.lang}
                  name="cv-lang"
                  options={CV_LIVE_LANGUAGES}
                  value={choice.lang}
                  labelOf={(lang) => copy.langNames[lang]}
                  onChange={(lang) => update({ lang }, "lang")}
                />
              </div>
            </div>

            <div className="min-w-0 self-start [grid-area:readout] lg:self-stretch">
              <Readout state={state} textPx={textPx} locale={locale} />
            </div>

            <div className="flex flex-wrap gap-2 [grid-area:lever]">
              <button
                type="button"
                data-cv-more=""
                disabled={!canAdd}
                onClick={(event) => {
                  event.currentTarget.blur();
                  update(
                    { stations: Math.min(CV_LIVE_MAX_STATIONS, choice.stations + 1) },
                    "more",
                  );
                }}
                className={`${SITE_BUTTON} ${OFF} basis-full flex-wrap gap-x-2`}
              >
                {pageFull ? copy.pageFull : canAdd ? copy.more : copy.full}
                <span className="font-normal">
                  ({copy.stationsCount(choice.stations, CV_LIVE_MAX_STATIONS)})
                </span>
              </button>
              <button
                type="button"
                data-cv-less=""
                disabled={choice.stations === 0}
                onClick={(event) => {
                  event.currentTarget.blur();
                  update({ stations: Math.max(0, choice.stations - 1) }, "less");
                }}
                className={`${SITE_BUTTON_QUIET} ${OFF} flex-auto`}
              >
                {copy.less}
              </button>
              <button
                type="button"
                data-cv-restart=""
                onClick={restart}
                aria-keyshortcuts="r Shift+R"
                title={copy.keyHint}
                className={`${SITE_BUTTON_QUIET} flex-auto`}
              >
                {copy.restart}
              </button>
            </div>

            <p
              aria-live="polite"
              data-cv-advice=""
              className="min-h-[3.25rem] max-w-[56ch] text-pretty text-[1.0625rem] font-bold leading-normal [grid-area:advice]"
            >
              {advice}
            </p>

            <div className="min-w-0 [grid-area:yaml]">
              <YamlPane yaml={yaml} marked={marked} copy={copy} />
            </div>
          </div>

          <div ref={cellRef} className="min-w-0 [grid-area:sheet] lg:pt-4">
            {/* The page is a picture of the PDF, outside the button so its text
                never becomes the button's name; the button lies over it. The
                height is reserved until the sheet knows its size. */}
            <div className="relative pb-12">
              <div style={{ aspectRatio: `${SHEET_WIDTH_PX} / ${PAGE_PX}` }}>
                <SheetFrame
                  body={shown.body}
                  choice={shown.choice}
                  scale={scale}
                  spillPx={spill}
                  animate
                  onMeasured={setMeasure}
                />
              </div>
              <button
                type="button"
                data-cv-zoom-open=""
                aria-haspopup="dialog"
                aria-label={`${copy.zoom}. ${copy.sheetLabel(shown.choice.template, shown.choice.density)}`}
                onClick={() => setZoomed(true)}
                className={`group absolute inset-0 flex cursor-zoom-in items-end outline-none focus-visible:outline-offset-4 ${FOCUS}`}
              >
                <span className="flex min-h-11 items-center text-[1.0625rem] font-bold underline decoration-1 underline-offset-[5px] group-hover:decoration-[3px]">
                  {copy.zoom}
                </span>
              </button>
            </div>
            {spill > 0 ? (
              <p aria-hidden="true" className="text-base leading-snug">
                {copy.page2}
              </p>
            ) : null}
          </div>
        </section>
      </div>

      <ZoomDialog
        open={zoomed}
        onClose={() => setZoomed(false)}
        body={shown.body}
        choice={shown.choice}
        spillPx={spill}
        copy={copy}
      />

      <div className={`${SITE_CONTAINER} py-14 lg:py-24`}>
        <CvLiveTakeHome locale={locale} state={state} yaml={yaml} />
        <div className="mt-8 max-w-[62ch] space-y-3 text-base leading-relaxed text-muted-foreground lg:mt-10">
          <p>{copy.privacy}</p>
          <p>
            {copy.provenance(CV_LIVE_SHORT_REVISION, CV_LIVE_DATA.states.length)}{" "}
            <a
              href={CV_LIVE_ENGINE.pullRequestHref}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-foreground"
            >
              {copy.pullRequest(CV_LIVE_ENGINE.pullRequest)}
              <span className="sr-only">{copy.newTab}</span>
            </a>
          </p>
        </div>
      </div>
    </>
  );
}
