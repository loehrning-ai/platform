"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";

import type { Locale } from "@/lib/i18n/locale";
import { cn } from "@/lib/utils";

import "./stage.css";

import { BANDS, type Band } from "./bands";
import { clamp, createView } from "./camera";
import { advance, CHANGE_TIME, paintStage, type Snapshot } from "./render";
import { SCENES, type SceneId } from "./scenes";
import { SLIP_COUNT } from "./scenes/poses";
import { canvasSurface, svgSurface } from "./surface";
import type { Camera, Params, Shape, StageContext, StageScene } from "./types";

/** In a box this high for its width, orders run from top to bottom. */
const TALL_FROM = 0.72;
const TALL_BELOW = 820;

/** Degrees the board turns while the page scrolls past it. */
const DRIFT = 4;

const shapeOf = (width: number, height: number, fill: boolean): Shape =>
  (fill ? height / width > TALL_FROM : width < TALL_BELOW) ? "tall" : "wide";
const NO_PARAMS: Params = {};

/** Charts are seen from straight above and stay still. */
const turned = (camera: Camera, degrees: number): Camera => ({ ...camera, yaw: camera.yaw + degrees * clamp((85 - camera.pitch) / 40) });

const quiet = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function stillPicture(scene: StageScene, frame: number, band: Band, locale: Locale, params: Params) {
  const width = 1200;
  const height = width * scene.ratio.wide;
  const surface = svgSurface();
  const chosen = scene.frames[frame]!;
  const snapshot = advance(null, chosen, chosen.settle, SLIP_COUNT, { shape: "wide", params });
  paintStage(surface, snapshot, { width, height, ratio: scene.ratio.wide, locale, ...BANDS[band], plain: true });
  return surface.markup();
}

export interface SlipStageProps {
  readonly scene: SceneId;
  /** Which picture of the scene is shown. A change moves everything over. */
  readonly frame: number;
  readonly band: Band;
  readonly locale: Locale;
  /** Says what the picture shows, for people who cannot see it. */
  readonly alt: string;
  /** Values a frame reads while it stands, for example a slider. */
  readonly params?: Params;
  readonly className?: string;
  /**
   * Takes the height of its box instead of the scene's own shape. Padding on
   * the left then keeps a strip free for text, with the board behind it.
   */
  readonly fill?: boolean;
  /** Called with the number of the order when someone points at its slip. */
  readonly onPick?: (index: number) => void;
}

/**
 * The board with the 312 orders of a week. It moves when `frame` changes and
 * comes to rest by itself, and in a story it turns a little with the scroll;
 * it never runs on its own. With reduced motion it
 * shows each picture at once.
 */
export function SlipStage({ scene: sceneId, frame, band, locale, alt, params = NO_PARAMS, className, fill = false, onPick }: SlipStageProps) {
  const scene: StageScene = SCENES[sceneId];
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [box, setBox] = useState<{ readonly shape: Shape; readonly width: number; readonly height: number; readonly left: number } | null>(null);

  // Everything the drawing loop reads lives here, outside React's renders.
  const live = useRef({
    width: 0,
    height: 0,
    left: 0,
    ratio: 1,
    shape: "wide" as Shape,
    params,
    frame,
    from: null as Snapshot | null,
    now: null as Snapshot | null,
    started: 0,
    visible: false,
    request: 0,
    drift: 0,
  });

  const drawing = useMemo(() => {
    const colours = BANDS[band];
    const draw = (time: number) => {
      const state = live.current;
      const target = canvas.current;
      const chosen = scene.frames[state.frame];
      const context = target?.getContext("2d");
      state.request = 0;
      if (!target || !context || !chosen || state.width === 0) return;
      const seconds = state.started === 0 ? 0 : (time - state.started) / 1000;
      const end = Math.max(chosen.settle, state.from ? CHANGE_TIME : 0);
      const still = quiet();
      const stageContext: StageContext = { shape: state.shape, params: state.params };
      const snapshot = advance(still ? null : state.from, chosen, still ? chosen.settle : Math.min(seconds, end), SLIP_COUNT, stageContext);
      state.now = snapshot;
      const goal = fill && !still ? Math.sin((window.scrollY / window.innerHeight) * 1.7) * DRIFT : 0;
      state.drift += (goal - state.drift) * 0.09;
      const turning = Math.abs(goal - state.drift) > 0.03;
      context.setTransform(state.ratio, 0, 0, state.ratio, 0, 0);
      context.clearRect(0, 0, state.width, state.height);
      paintStage(canvasSurface(context, state.ratio), { ...snapshot, camera: turned(snapshot.camera, state.drift) }, { width: state.width, height: state.height, left: state.left, ratio: scene.ratio[state.shape], locale, ...colours });
      if (seconds >= end) state.from = null;
      if (!still && state.visible && (seconds < end || turning)) state.request = requestAnimationFrame(draw);
    };
    const ask = () => {
      const state = live.current;
      if (state.request === 0) state.request = requestAnimationFrame(draw);
    };
    return { ask };
  }, [band, fill, locale, scene]);

  useEffect(() => {
    const box = host.current;
    const target = canvas.current;
    if (!box || !target) return;
    const state = live.current;

    const size = new ResizeObserver(([entry]) => {
      // Room on the left inside the box belongs to the text beside the board.
      const left = Math.round(entry!.contentRect.left);
      const width = left + Math.round(entry!.contentRect.width);
      const height = Math.round(entry!.contentRect.height);
      if (width === 0 || height === 0) return;
      state.ratio = Math.min(2, window.devicePixelRatio || 1);
      state.width = width;
      state.height = height;
      state.left = left;
      state.shape = shapeOf(width - left, height, fill);
      setBox({ shape: state.shape, width, height, left });
      target.width = Math.round(width * state.ratio);
      target.height = Math.round(height * state.ratio);
      drawing.ask();
    });
    size.observe(box);

    // A change waits until someone can see it.
    const sight = new IntersectionObserver(([entry]) => {
      const visible = entry!.isIntersecting;
      if (visible && !state.visible) {
        state.visible = true;
        if (state.started === 0) state.started = performance.now();
        drawing.ask();
      }
      state.visible = visible;
    }, { threshold: 0.2 });
    sight.observe(box);

    if (fill) window.addEventListener("scroll", drawing.ask, { passive: true });
    void document.fonts?.load('600 20px "Familjen Grotesk"').then(drawing.ask);
    return () => {
      size.disconnect();
      sight.disconnect();
      window.removeEventListener("scroll", drawing.ask);
      cancelAnimationFrame(state.request);
      state.request = 0;
    };
  }, [drawing, fill]);

  useEffect(() => {
    const state = live.current;
    if (state.frame === frame) return;
    state.from = state.now;
    state.frame = frame;
    state.started = state.visible ? performance.now() : 0;
    drawing.ask();
  }, [frame, drawing]);

  useEffect(() => {
    live.current.params = params;
    drawing.ask();
  }, [params, drawing]);

  const pick = (event: PointerEvent<HTMLCanvasElement>) => {
    const state = live.current;
    if (!onPick || !state.now) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const view = createView(turned(state.now.camera, state.drift), state.width, state.height, scene.ratio[state.shape], state.left);
    let best = -1;
    let nearest = Math.max(18, view.scale * 0.55);
    state.now.slips.forEach((slip, index) => {
      if ((slip.show ?? 1) < 0.5) return;
      const [sx, sy] = view.project(slip.x, slip.y, slip.z);
      const distance = Math.hypot(sx - x, sy - y);
      if (distance <= nearest) {
        nearest = distance;
        best = index;
      }
    });
    if (best >= 0) onPick(best);
  };

  const current = scene.frames[frame]!;
  const shape = box?.shape ?? "wide";
  const labels = current.labels?.({ shape, params }) ?? [];
  const ratio = scene.ratio[shape];
  const width = box?.width ?? 100;
  const height = box?.height ?? 100 * ratio;
  const view = createView(current.camera[shape], width, height, ratio, box?.left);
  // On the server only: the browser paints the same picture into the canvas.
  const still = typeof window === "undefined" ? stillPicture(scene, frame, band, locale, params) : "";

  return (
    <div
      ref={host}
      role="img"
      aria-label={alt}
      className={cn("relative w-full overflow-hidden", fill && "h-full", className)}
      style={{ aspectRatio: fill ? undefined : `1 / ${ratio}`, color: BANDS[band].ink }}
    >
      {!box && (
        <svg
          aria-hidden="true"
          viewBox={`0 0 1200 ${1200 * scene.ratio.wide}`}
          className="absolute inset-0 size-full"
          preserveAspectRatio="xMidYMid meet"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: still }}
        />
      )}
      <canvas
        ref={canvas}
        aria-hidden="true"
        onPointerUp={onPick ? pick : undefined}
        className={cn("absolute inset-0 size-full", onPick && "cursor-pointer")}
      />
      {labels.map((label) => {
        const [x, y] = view.project(...label.at);
        return (
          <span
            key={`${current.id}-${label.id}`}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute whitespace-nowrap leading-none motion-safe:animate-[stage-label_500ms_1700ms_both]",
              label.size === "name" ? "text-[1.0625rem] font-bold tabular-nums" : "text-[0.9375rem] sm:text-[1.0625rem]",
            )}
            style={{
              left: `${(x / width) * 100}%`,
              top: `${(y / height) * 100}%`,
              translate: `${label.align === "left" ? "0" : label.align === "right" ? "-100%" : "-50%"} -50%`,
            }}
          >
            {label.count !== undefined && (
              <strong className={cn("tabular-nums", label.size === "big" ? "mr-1 font-headline text-4xl font-semibold sm:text-5xl" : "font-bold")}>{label.count} </strong>
            )}
            {label.text[locale]}
          </span>
        );
      })}
    </div>
  );
}
