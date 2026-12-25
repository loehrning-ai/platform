"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/components/werk/cx";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import {
  SITE_BUTTON,
  SITE_H3,
  SITE_LINK,
  SITE_PAPER,
} from "@/components/site/classes";
import {
  berlinOffset,
  clockLabel,
  minuteAt,
  momentAt,
  nearestTask,
  ringAngle,
  ringPoint,
  shortestWay,
  sunCovers,
} from "../lib/day";
import type { GlobeRenderer } from "../lib/globe-renderer";
import { HOME_COPY } from "../lib/home-copy";

/** What the globe shows of a task, in the page's language. */
export interface GlobeTask {
  readonly slug: string;
  readonly hour: number;
  readonly part: string;
  readonly name: string;
  readonly question: string;
  readonly href: string;
  readonly paper: {
    readonly file: string;
    readonly width: number;
    readonly height: number;
  };
}

/** What the server renders: the globe's still picture shows this time. */
const FIRST_MINUTE = 13 * 60;

/** Radii in percent of the stage: globe, ring, hour labels. */
const GLOBE = 36;
const RING = 41.5;
const LABEL = 47;

const TEXTURES = "/lab/globe";
const NARROW_STAGE = 520;
const MAX_PIXEL_RATIO = 1.5;

function berlinMinute(now: number): number {
  const utc = new Date(now);
  const minute =
    utc.getUTCHours() * 60 + utc.getUTCMinutes() + berlinOffset(now);
  return (minute + 1440) % 1440;
}

function prefersStillness(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Loads the globe once the page has painted and redraws it when the time or
 * the size changes. Without WebGL 2, or when the visitor saves data, the
 * still picture under the canvas stays.
 */
function useGlobe(minute: number) {
  const holder = useRef<HTMLDivElement>(null);
  const latest = useRef(minute);
  const draw = useRef<(() => void) | null>(null);

  useEffect(() => {
    latest.current = minute;
    draw.current?.();
  }, [minute]);

  useEffect(() => {
    const stage = holder.current;
    const connection = (navigator as { connection?: { saveData?: boolean } })
      .connection;
    if (!stage || connection?.saveData || !("ResizeObserver" in window)) return;

    const abort = new AbortController();
    const canvas = document.createElement("canvas");
    canvas.className = "block size-full";
    let observer: ResizeObserver | undefined;

    const start = async () => {
      const { createGlobeRenderer } = await import("../lib/globe-renderer");
      const size = stage.clientWidth < NARROW_STAGE * 0.72 ? 2048 : 4096;
      const renderer: GlobeRenderer | null = await createGlobeRenderer(
        canvas,
        {
          relief: `${TEXTURES}/relief-${size}.webp`,
          lights: `${TEXTURES}/lights-2048.webp`,
        },
        abort.signal,
      );
      if (!renderer || abort.signal.aborted) return;
      draw.current = () => {
        renderer.draw(momentAt(latest.current, Date.now()));
      };
      observer = new ResizeObserver(() => {
        const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
        canvas.width = canvas.height = Math.round(stage.clientWidth * ratio);
        draw.current?.();
      });
      observer.observe(stage);
      stage.append(canvas);
    };

    const timer = window.setTimeout(() => {
      // A missing texture or a blocked context leaves the still picture.
      start().catch(() => undefined);
    }, 60);

    return () => {
      window.clearTimeout(timer);
      abort.abort();
      observer?.disconnect();
      draw.current = null;
      canvas.remove();
    };
  }, []);

  return holder;
}

/**
 * The homepage's opening: a globe that shows where the sun stands over
 * Germany, a 24-hour ring around it, and the task that belongs to the hour.
 * Moving the sun changes the light on the globe, the paper and the colour of
 * the whole band.
 */
export function DayGlobe({
  locale,
  tasks,
  outline,
  tested,
  children,
}: {
  readonly locale: Locale;
  readonly tasks: readonly GlobeTask[];
  /** Germany's outline on a globe of radius 1. */
  readonly outline: string;
  /** Slugs of the tasks with a published round. */
  readonly tested: readonly string[];
  readonly children: React.ReactNode;
}) {
  const copy = HOME_COPY[locale].hero;
  const [minute, setMinute] = useState(FIRST_MINUTE);
  const [touched, setTouched] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const tween = useRef(0);
  const globe = useGlobe(minute);
  const task = nearestTask(tasks, minute);

  useEffect(() => {
    setMinute(berlinMinute(Date.now()));
    return () => cancelAnimationFrame(tween.current);
  }, []);

  function moveTo(target: number) {
    cancelAnimationFrame(tween.current);
    setTouched(true);
    if (prefersStillness()) {
      setMinute(target);
      return;
    }
    const from = minute;
    const way = shortestWay(from, target);
    const began = performance.now();
    const step = (time: number) => {
      const done = Math.min(1, Math.max(0, time - began) / 600);
      const eased = 1 - (1 - done) ** 3;
      setMinute((from + way * eased + 1440) % 1440);
      if (done < 1) tween.current = requestAnimationFrame(step);
    };
    tween.current = requestAnimationFrame(step);
  }

  function followPointer(event: React.PointerEvent<HTMLButtonElement>) {
    const box = stage.current?.getBoundingClientRect();
    if (!box) return;
    setMinute(
      minuteAt(
        event.clientX - box.left - box.width / 2,
        event.clientY - box.top - box.height / 2,
      ),
    );
  }

  function onSunKey(event: React.KeyboardEvent) {
    const hours = {
      ArrowRight: 1,
      ArrowUp: 1,
      ArrowLeft: -1,
      ArrowDown: -1,
      PageUp: 3,
      PageDown: -3,
    }[event.key];
    if (hours === undefined) return;
    event.preventDefault();
    moveTo((Math.round(minute / 60) * 60 + hours * 60 + 1440) % 1440);
  }

  const papers = touched ? tasks : [task];

  return (
    <section
      data-day={task.part}
      className="overflow-hidden bg-[var(--day-ground)] text-[var(--day-ink)] transition-colors duration-500 motion-reduce:transition-none"
    >
      <div className="mx-auto grid w-full max-w-[80rem] gap-x-10 px-5 pb-12 pt-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:grid-rows-[1fr_auto] lg:px-12 lg:pb-14 lg:pt-14">
        <div className="lg:self-end">{children}</div>

        <figure className="relative mx-auto mt-5 w-full max-w-[24rem] sm:max-w-[30rem] lg:row-span-2 lg:mt-0 lg:max-w-[min(41rem,calc(100svh-var(--nav-h)-8rem))]">
          <div ref={stage} className="relative aspect-square w-full select-none">
            <Image
              src={`${TEXTURES}/still.webp`}
              alt={copy.globe}
              width={720}
              height={720}
              priority
              draggable={false}
              className="absolute h-auto"
              style={{
                left: `${50 - GLOBE}%`,
                top: `${50 - GLOBE}%`,
                width: `${GLOBE * 2}%`,
              }}
            />
            <div
              ref={globe}
              aria-hidden="true"
              className="absolute"
              style={{ inset: `${50 - GLOBE}%` }}
            />
            <svg
              viewBox="-50 -50 100 100"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 size-full"
              fill="none"
              stroke="currentColor"
            >
              <circle r={RING} strokeWidth="0.25" />
              {Array.from({ length: 24 }, (_, hour) => {
                const angle = ringAngle(hour * 60);
                const x = Math.cos(angle);
                const y = -Math.sin(angle);
                const inner = RING - 1.2;
                return (
                  <path
                    key={hour}
                    strokeWidth="0.25"
                    d={`M${(x * inner).toFixed(2)} ${(y * inner).toFixed(2)}L${(x * RING).toFixed(2)} ${(y * RING).toFixed(2)}`}
                  />
                );
              })}
              <g transform={`scale(${GLOBE})`} strokeLinejoin="round">
                <path d={outline} stroke="#ffffff" strokeWidth="0.022" />
                <path d={outline} stroke="#d8411a" strokeWidth="0.011" />
              </g>
            </svg>

            <Link
              href={task.href}
              prefetch={false}
              tabIndex={-1}
              aria-hidden="true"
              className="absolute bottom-0 right-0 block"
              style={{ width: task.paper.width > 2000 ? "54%" : "40%" }}
            >
              {papers.map((entry) => (
                <Image
                  key={entry.slug}
                  src={`/lab/papers/${entry.paper.file}.webp`}
                  width={entry.paper.width}
                  height={entry.paper.height}
                  alt=""
                  sizes="(min-width: 1024px) 20rem, 13rem"
                  draggable={false}
                  className={cx(
                    SITE_PAPER,
                    "h-auto w-full",
                    entry.slug !== task.slug && "hidden",
                  )}
                />
              ))}
            </Link>

            {tasks.map((entry) => {
              const label = ringPoint(entry.hour * 60, LABEL);
              return (
                <span key={entry.slug} className="contents">
                  <button
                    type="button"
                    onClick={() => moveTo(entry.hour * 60)}
                    aria-label={`${copy.hour(entry.hour)}: ${entry.name}`}
                    aria-pressed={entry.slug === task.slug}
                    // The sun lies over this stop, so Tab goes to the sun,
                    // which already reads out the same task or the next one.
                    tabIndex={sunCovers(minute, entry.hour * 60) ? -1 : 0}
                    className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:-outline-offset-4 focus-visible:outline-[var(--day-ink)]"
                    style={ringPoint(entry.hour * 60, RING)}
                  >
                    <span
                      className={cx(
                        "size-3.5 rounded-full border-2 border-[var(--day-ink)] sm:size-4",
                        tested.includes(entry.slug)
                          ? "bg-[var(--day-ink)]"
                          : "bg-[var(--day-ground)]",
                      )}
                    />
                  </button>
                  <span
                    aria-hidden="true"
                    // On a phone the ring is so small that the sun would cut
                    // the number in half. The hour stands below the globe.
                    className={cx(
                      "pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-[0.9375rem] font-bold leading-none sm:text-lg",
                      sunCovers(minute, entry.hour * 60) && "max-sm:hidden",
                    )}
                    style={label}
                  >
                    {entry.hour}
                  </span>
                </span>
              );
            })}

            <button
              type="button"
              role="slider"
              aria-label={copy.sun}
              aria-valuemin={0}
              aria-valuemax={1439}
              aria-valuenow={Math.floor(minute)}
              aria-valuetext={`${clockLabel(minute)}, ${task.name}`}
              className="absolute grid size-14 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none place-items-center rounded-full outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-[var(--day-ink)] active:cursor-grabbing"
              style={ringPoint(minute, RING)}
              onKeyDown={onSunKey}
              onPointerDown={(event) => {
                cancelAnimationFrame(tween.current);
                setTouched(true);
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                  followPointer(event);
                }
              }}
            >
              <span className="size-8 rounded-full bg-[#ffb81f] shadow-[0_0_0_4px_#ffffff,0_2px_10px_2px_rgb(18_18_18/0.3)] sm:size-9" />
            </button>
          </div>
        </figure>

        <div className="mt-7 lg:mt-9 lg:self-start">
          <p className="text-lg">{copy.hour(task.hour)}</p>
          <p className={`${SITE_H3} mt-1 min-h-[2.4em] max-w-[24ch] sm:min-h-0`}>
            {task.question}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link
              href={task.href}
              prefetch={false}
              className={SITE_BUTTON}
            >
              {copy.open}
            </Link>
            <Link
              href={localizeHref("/tests", locale)}
              prefetch={false}
              className={SITE_LINK}
            >
              {copy.all}
            </Link>
          </div>
          <p className="mt-6 max-w-[46ch] leading-relaxed text-[var(--day-soft)]">
            {tested.length === 0
              ? copy.legendNone
              : copy.legendSome(tested.length)}
          </p>
        </div>
      </div>
    </section>
  );
}
