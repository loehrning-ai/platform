"use client";

import { Fragment, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
} from "@/components/site/classes";
import "@/components/site/bands.css";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { nextAvailable, simulate, type Run } from "../engine";
import { DAY_MINUTES, WEEK_MINUTES, asToday, personAt, type Workflow } from "../model";
import { LANE_COLOURS, LanePainter } from "./draw";
import { STAND, arrange, furniture, labelWidth, stageLayout, type Arrangement, type StageLayout } from "./layout";
import { absentAt, factsAt, peakOf, sceneAt, stillOf, type Facts } from "./scene";
import { STAGE_COPY, type BackWords, type FactWords, type LaneId } from "./stage-copy";
import { usePlayer, type Speed } from "./use-player";

/** Both lanes and every visit get the same cases. */
const SEED = 1;
const LANES = ["today", "planned"] as const;
const BANDS = { today: "sky", planned: "apricot" } as const;

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function clockOf(minute: number): { day: number; time: string } {
  const day = Math.min(4, Math.floor(minute / DAY_MINUTES));
  const inDay = Math.floor((minute - day * DAY_MINUTES) / 5) * 5;
  return { day, time: `${9 + Math.floor(inDay / 60)}:${String(inDay % 60).padStart(2, "0")}` };
}

/** Width of the words beside a lane, with the gap to the first station. */
const WORDS = { width: 244, gap: 14 } as const;
/** Height of the words above a lane. */
const WORDS_ABOVE = 50;
const LANE_HEIGHT = { least: 232, most: 430 } as const;
/** About the same height before the window has been measured. */
const FIRST_HEIGHT = `clamp(${LANE_HEIGHT.least}px, calc(50svh - 195px), ${LANE_HEIGHT.most}px)`;
/** Above the stage stand the head of the page and its own title. */
const MOST_ABOVE = 330;

interface Size {
  readonly width: number;
  /** Where the text of the page begins. */
  readonly edge: number;
  /** What a lane may take so that both of them and the controls fit into the window. */
  readonly lane: number;
}

interface LaneData {
  readonly id: LaneId;
  readonly workflow: Workflow;
  readonly run: Run;
}

export function Stage({ workflow, locale }: { readonly workflow: Workflow; readonly locale: Locale }) {
  const copy = STAGE_COPY[locale];
  const stage = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const canvases = useRef<Partial<Record<LaneId, HTMLCanvasElement | null>>>({});
  const painters = useRef<Partial<Record<LaneId, (minute: number) => void>>>({});
  const [size, setSize] = useState<Size | null>(null);
  const [chosen, setChosen] = useState<LaneId>("planned");

  const lanes = useMemo((): readonly LaneData[] => {
    const today = asToday(workflow);
    return [
      { id: "today", workflow: today, run: simulate(today, { weeks: 1, seed: SEED }) },
      { id: "planned", workflow, run: simulate(workflow, { weeks: 1, seed: SEED }) },
    ];
  }, [workflow]);

  const peak = useMemo(() => Math.max(...lanes.map((lane) => peakOf(lane.run, lane.workflow))), [lanes]);

  const labels = useMemo(
    () => workflow.steps.map((step) => ({ name: step.name, who: copy.who(step) })),
    [workflow.steps, copy],
  );

  // The first picture is a telling moment on Wednesday. It stays while the
  // visitor edits the steps and is chosen anew for another example.
  const subject = workflow.steps[0]?.id ?? "";
  const open = () => ({
    subject,
    minute: stillOf(lanes, stageLayout({ width: 1280, labels, peak, compact: false, height: 260 }), 2),
  });
  const [opening, setOpening] = useState(open);
  if (opening.subject !== subject) setOpening(open());
  const still = opening.minute;

  const beside = size ? size.edge + WORDS.width + WORDS.gap : 0;
  const form = size ? arrange(size.width, beside, workflow.steps.length) : "beside";
  const both = form !== "single";
  const layout = useMemo(
    () =>
      size &&
      stageLayout({
        width: size.width,
        left: form === "beside" ? beside : undefined,
        labels,
        peak,
        compact: form === "single",
        height: size.lane - (form === "above" ? WORDS_ABOVE : 0),
      }),
    [size, form, beside, labels, peak],
  );

  const paint = useCallback((minute: number) => {
    for (const id of LANES) painters.current[id]?.(minute);
    if (slider.current) {
      slider.current.value = String(minute);
      const { day, time } = clockOf(minute);
      slider.current.setAttribute("aria-valuetext", copy.clock(copy.days[day] ?? "", time));
    }
  }, [copy]);
  const player = usePlayer(still, stage, paint);
  const { now } = player;

  useBrowserLayoutEffect(() => {
    const element = stage.current;
    const bar = controls.current;
    if (!element || !bar) return;
    const measure = () => {
      const width = element.clientWidth;
      const place = element.getBoundingClientRect();
      const button = bar.querySelector("button")?.getBoundingClientRect();
      const above = Math.min(MOST_ABOVE, place.top + window.scrollY);
      const below = bar.offsetHeight + (Number.parseFloat(getComputedStyle(bar).bottom) || 0);
      const room = Math.floor((window.innerHeight - above - below) / 2);
      const next: Size = {
        width,
        edge: Math.round((button?.left ?? place.left) - place.left),
        // On a phone the height of the window changes while scrolling, and one lane is shown at a time.
        lane: width < 640 ? LANE_HEIGHT.least : Math.min(LANE_HEIGHT.most, Math.max(LANE_HEIGHT.least, room)),
      };
      setSize((old) => (old && old.width === next.width && old.edge === next.edge && old.lane === next.lane ? old : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useBrowserLayoutEffect(() => {
    if (!layout) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const current = painters.current;
    for (const lane of lanes) {
      const canvas = canvases.current[lane.id];
      const context = canvas?.getContext("2d");
      if (!canvas || !context) continue;
      canvas.width = Math.round(layout.width * ratio);
      canvas.height = Math.round(layout.height * ratio);
      const headline = getComputedStyle(document.documentElement).getPropertyValue("--font-headline") || "sans-serif";
      const painter = new LanePainter(context, layout, lane.workflow, LANE_COLOURS[lane.id], ratio, copy.sign, headline);
      current[lane.id] = (minute) => painter.paint(sceneAt(lane.run, lane.workflow, layout, minute));
    }
    paint(now());
    // The numbers on the piles are set in the headline face.
    let alive = true;
    void document.fonts?.ready.then(() => alive && paint(now()));
    return () => {
      alive = false;
      for (const id of LANES) delete current[id];
    };
  }, [layout, lanes, both, chosen, copy, paint, now]);

  const { minute, playing, touched } = player;
  const facts = Object.fromEntries(
    lanes.map((lane) => [lane.id, factsAt(lane.run, lane.workflow, minute)]),
  ) as Record<LaneId, Facts>;
  const { day, time } = clockOf(minute);
  const clock = copy.clock(copy.days[day] ?? "", time);
  const sentence = (id: LaneId) => {
    const words = (facts: readonly FactWords[]) => facts.map((fact) => fact.join(" ")).join(" ");
    return `${copy.lanes[id]}: ${words([copy.waiting(facts[id])])}. ${words(copy.finished(facts[id]))}.`;
  };
  // The text for screen readers stands still while the week plays.
  const text = `${clock}. ${LANES.map(sentence).join(" ")}`;
  const [said, setSaid] = useState(text);
  useEffect(() => {
    if (!playing) setSaid(text);
  }, [playing, text]);

  const button = playing ? copy.pause : !touched ? copy.play : minute >= WEEK_MINUTES ? copy.again : copy.resume;
  const shown = both ? LANES : LANES.filter((id) => id === chosen);

  return (
    <div ref={stage} role="group" aria-label={copy.label} data-stage="" className="w-full">
      <p className="sr-only">{said}</p>

      {!both && (
        <div role="group" aria-label={copy.laneChoice} className="grid grid-cols-2">
          {LANES.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === chosen}
              onClick={() => setChosen(id)}
              data-band={id === chosen ? BANDS[id] : undefined}
              className={cx(
                "min-h-16 cursor-pointer px-4 py-2.5 text-left outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:-outline-offset-4 focus-visible:outline-foreground",
                id !== chosen && "border-b border-foreground bg-white text-foreground",
              )}
            >
              <span className="block font-headline text-2xl font-semibold leading-tight">{copy.lanes[id]}</span>
              <span className="block text-[0.9375rem] leading-snug tabular-nums">
                {copy.waitingShort(facts[id].waiting)}
              </span>
            </button>
          ))}
        </div>
      )}

      {shown.map((id) => {
        const lane = lanes.find((one) => one.id === id) as LaneData;
        return (
          <section key={id} data-band={BANDS[id]} aria-label={copy.lanes[id]} className="relative overflow-clip">
            <div
              className={cx(
                SITE_CONTAINER,
                form === "beside" && "pointer-events-none absolute inset-x-0 top-5 z-[1]",
                form === "above" && "relative z-[1] flex h-[50px] items-baseline gap-x-6 pt-4",
                form === "single" && "pt-3.5 max-sm:px-4",
              )}
            >
              {both && (
                <h3
                  className={cx(
                    "font-headline font-semibold leading-none tracking-[-0.012em]",
                    form === "beside" ? "mb-3 text-4xl" : "min-w-[5.75rem] text-3xl",
                  )}
                >
                  {copy.lanes[id]}
                </h3>
              )}
              <LaneFacts facts={facts[id]} locale={locale} form={form} />
            </div>
            <div className="relative" style={{ height: layout?.height ?? FIRST_HEIGHT }}>
              <canvas
                ref={(node) => {
                  canvases.current[id] = node;
                }}
                aria-hidden="true"
                className="absolute inset-0 block size-full"
              />
              {layout && (
                <Labels layout={layout} lane={lane} facts={facts[id]} minute={minute} locale={locale} compact={!both} />
              )}
            </div>
          </section>
        );
      })}

      {/* Stays at the lower edge of the window, above the tab bar of a phone, until the whole stage is in view. */}
      <div ref={controls} className="sticky bottom-[var(--tabbar-band-h)] z-10 bg-white lg:bottom-0">
        <div className={cx(SITE_CONTAINER, "grid grid-cols-[minmax(0,1fr)] items-center gap-x-6 pb-2 pt-2.5 max-sm:px-4 sm:grid-cols-[auto_minmax(0,1fr)] lg:grid-cols-[auto_15.75rem_minmax(0,1fr)]")}>
          <div className="contents max-sm:flex max-sm:items-center max-sm:gap-x-4">
            <button type="button" onClick={player.toggle} className={cx(SITE_BUTTON, "min-w-[11.5rem] max-sm:min-w-0 max-sm:grow max-sm:px-2")}>
              {button}
            </button>
            <p className="whitespace-nowrap font-headline text-2xl font-semibold leading-tight tabular-nums max-sm:w-[7.75rem] max-sm:text-xl">
              <span className="sm:hidden">{copy.clock(copy.shortDays[day] ?? "", time)}</span>
              <span className="max-sm:hidden">{clock}</span>
            </p>
          </div>
          <div className="sm:max-lg:col-span-2">
            <Week sliderRef={slider} first={still} day={day} locale={locale} onScrub={player.scrub} onHold={player.hold} />
          </div>
        </div>
      </div>
      <div className={cx(SITE_CONTAINER, "flex flex-wrap items-center gap-x-10 gap-y-4 pt-4 max-sm:px-4")}>
        <p className="grow basis-[24rem] text-[1.0625rem] leading-snug text-muted-foreground max-sm:basis-full">
          {copy.legend}
        </p>
        <div className="flex items-center gap-3">
          <SpeedChoice speed={player.speed} onChange={player.setSpeed} locale={locale} />
          <button type="button" onClick={player.restart} className={cx(SITE_BUTTON_QUIET, "max-[360px]:px-3")}>
            {copy.restart}
          </button>
        </div>
      </div>
    </div>
  );
}

function LaneFacts({
  facts,
  locale,
  form,
}: {
  readonly facts: Facts;
  readonly locale: Locale;
  readonly form: Arrangement;
}) {
  const copy = STAGE_COPY[locale];
  const words = (fact: readonly FactWords[]) =>
    fact.map(([strong, rest]) => (
      <span key={rest}>
        <strong className="text-xl font-bold leading-none">{strong}</strong> {rest}{" "}
      </span>
    ));
  // Two lines are reserved for the first fact and nothing follows the second, so nothing moves while the week plays.
  return (
    <div
      className={cx("text-[1.0625rem] leading-[1.4] tabular-nums", form === "above" && "flex grow gap-x-6")}
      style={form === "beside" ? { width: WORDS.width } : undefined}
    >
      <p className={cx(form === "above" ? "min-w-[20rem]" : "mb-1.5", form === "beside" && "min-h-[2.8em]")}>
        {words(copy.finished(facts))}
      </p>
      <p className={cx(form === "single" && "min-h-[2.8em]")}>{words([copy.waiting(facts)])}</p>
    </div>
  );
}

/** Names under the stations and, for each person who is away, when they return. */
function Labels({
  layout,
  lane,
  facts,
  minute,
  locale,
  compact,
}: {
  readonly layout: StageLayout;
  readonly lane: LaneData;
  readonly facts: Facts;
  readonly minute: number;
  readonly locale: Locale;
  readonly compact: boolean;
}) {
  const copy = STAGE_COPY[locale];
  const { steps, people } = lane.workflow;
  const away = new Map<number, BackWords>();
  const absent = absentAt(lane.run, lane.workflow, minute);
  for (const person of people) {
    if (!absent.includes(person.name)) continue;
    const back = minute >= WEEK_MINUTES ? minute + 1 : nextAvailable(person, minute);
    if (back <= minute) continue;
    // One note a person, at the desk where most cases wait.
    let desk = -1;
    steps.forEach((step, i) => {
      if (personAt(step) !== person.name) return;
      if (desk < 0 || (facts.piles[i] ?? 0) > (facts.piles[desk] ?? 0)) desk = i;
    });
    const text =
      back >= WEEK_MINUTES
        ? copy.backMonday
        : Math.floor(back / DAY_MINUTES) > Math.floor(minute / DAY_MINUTES)
          ? copy.backTomorrow
          : copy.backAtOne;
    if (desk >= 0) away.set(desk, text);
  }

  return (
    <>
      {layout.stations.map((station) => {
        const step = steps[station.step];
        const note = away.get(station.step);
        const desk = step && furniture(station, step, layout.k).desk;
        const width = labelWidth(station.width, compact);
        const name = step ? step.name : station.kind === "door" ? copy.door : copy.done;
        // Only a word that does not fit is divided.
        const long = name.split(/[\s-]/).some((word) => word.length * 8.6 > width);
        return (
          <Fragment key={`${station.kind}${station.step}`}>
          {!compact && note && desk && (
            // Where the person would stand.
            <p
              className="absolute -translate-x-1/2 -translate-y-full whitespace-nowrap text-center text-[0.9375rem] leading-[1.2]"
              style={{ left: desk.x + (STAND.x - STAND.y + 0.1) * layout.k, top: desk.y - 0.36 * layout.k }}
            >
              {note[0]}
              <br />
              {note[1]}
            </p>
          )}
          <div
            className="absolute text-center text-[0.9375rem] leading-[1.25]"
            style={{ left: station.x - width / 2, top: station.labelTop, width }}
          >
            <p
              className={cx("line-clamp-2 break-words font-bold", long && "hyphens-auto", !compact && "text-base leading-[1.2]")}
            >
              {name}
            </p>
            {step && <p className="line-clamp-2 break-words">{copy.who(step)}</p>}
            {compact && note && <p className="whitespace-nowrap">{note.join(" ")}</p>}
          </div>
          </Fragment>
        );
      })}
    </>
  );
}

function Week({
  sliderRef,
  first,
  day,
  locale,
  onScrub,
  onHold,
}: {
  readonly sliderRef: React.RefObject<HTMLInputElement | null>;
  readonly first: number;
  readonly day: number;
  readonly locale: Locale;
  readonly onScrub: (minute: number) => void;
  readonly onHold: (held: boolean) => void;
}) {
  const copy = STAGE_COPY[locale];
  const start = useRef(first);
  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    const by = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10, PageUp: 240, PageDown: -240 }[event.key];
    if (by === undefined) return;
    event.preventDefault();
    const value = Number(event.currentTarget.value);
    // Page Up and Page Down go to the next 9:00 or 13:00.
    onScrub(Math.abs(by) === 240 ? (by > 0 ? Math.floor(value / 240) + 1 : Math.ceil(value / 240) - 1) * 240 : value + by);
  }
  return (
    <div>
      <input
        ref={sliderRef}
        type="range"
        min={0}
        max={WEEK_MINUTES}
        step="any"
        defaultValue={start.current}
        aria-label={copy.slider}
        onChange={(event) => onScrub(Number(event.currentTarget.value))}
        onKeyDown={onKeyDown}
        onPointerDown={() => onHold(true)}
        onPointerUp={() => onHold(false)}
        onPointerCancel={() => onHold(false)}
        className={cx(
          "block h-11 w-full cursor-pointer touch-pan-y appearance-none bg-transparent outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground",
          "[&::-webkit-slider-runnable-track]:h-0.5 [&::-webkit-slider-runnable-track]:bg-foreground",
          "[&::-webkit-slider-thumb]:-mt-[13px] [&::-webkit-slider-thumb]:size-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-foreground [&::-webkit-slider-thumb]:bg-[#ffb81f]",
          "[&::-moz-range-track]:h-0.5 [&::-moz-range-track]:bg-foreground",
          "[&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-foreground [&::-moz-range-thumb]:bg-[#ffb81f]",
        )}
      />
      <ol aria-hidden="true" className="-mt-3 mx-3.5 grid grid-cols-5 text-[0.9375rem] leading-tight">
        {copy.days.map((name, i) => (
          <li key={name} className={cx("border-l border-foreground pl-1.5 pt-3", i === day && "font-bold", i === 4 && "border-r")}>
            <span className="sm:max-lg:hidden xl:hidden">{copy.shortDays[i]}</span>
            <span className="hidden sm:max-lg:inline xl:inline">{name}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function SpeedChoice({
  speed,
  onChange,
  locale,
}: {
  readonly speed: Speed;
  readonly onChange: (speed: Speed) => void;
  readonly locale: Locale;
}) {
  const copy = STAGE_COPY[locale];
  const name = useId();
  return (
    <fieldset className="flex items-center">
      <legend className="sr-only">{copy.speed}</legend>
      {([1, 3] as const).map((value) => (
        <label
          key={value}
          className={cx(
            "inline-flex min-h-12 cursor-pointer items-center border border-foreground px-4 text-[1.0625rem] has-focus-visible:outline-3 has-focus-visible:outline-solid has-focus-visible:outline-offset-3 has-focus-visible:outline-foreground",
            value === 1 ? "rounded-l-md" : "-ml-px rounded-r-md",
            speed === value ? "bg-[var(--color-sky-sheet)] font-bold" : "bg-white",
          )}
        >
          <input
            type="radio"
            name={name}
            checked={speed === value}
            onChange={() => onChange(value)}
            className="sr-only"
          />
          {value === 1 ? copy.normal : copy.fast}
        </label>
      ))}
    </fieldset>
  );
}
