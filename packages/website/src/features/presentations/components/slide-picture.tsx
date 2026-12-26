"use client";

import { StillPicture } from "@/features/courses/ai-native-firma/stage/still-picture";
import type { SceneId } from "@/features/courses/ai-native-firma/stage/scenes";
import type { Locale } from "@/lib/i18n/locale";

import type { Slide } from "../types";
import { SlideText } from "./slide-text";

/** A slide that does not move, for the speaker's window and for paper. */
export function SlidePicture({ slide, scene, locale, build = 0 }: { readonly slide: Slide; readonly scene: SceneId; readonly locale: Locale; readonly build?: number }) {
  return (
    <div data-band={slide.band} className="slide-paper">
      <StillPicture scene={scene} frame={slide.frames[build]!} band={slide.band} locale={locale} alt={slide.alt[locale]} width={1280} height={720} left={530} className="absolute inset-0 size-full" />
      <SlideText slide={slide} locale={locale} build={build} />
    </div>
  );
}
