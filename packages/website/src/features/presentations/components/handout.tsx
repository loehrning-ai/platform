"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { SITE_BUTTON_QUIET, SITE_CONTAINER, SITE_H2, SITE_LEAD } from "@/components/site/classes";
import type { SceneId } from "@/features/courses/ai-native-firma/stage/scenes";
import type { Locale } from "@/lib/i18n/locale";

import type { Slide } from "../types";
import { SlidePicture } from "./slide-picture";

const COPY = {
  de: { heading: "Alle Folien mit Notizen", lead: "Zum Vorbereiten, Ausdrucken und Mitgeben.", open: "Folien und Notizen zeigen", print: "Drucken oder als PDF sichern", ask: "Frage an die Runde", sources: "Quellen", real: "Speichenhof ist eine erfundene Firma, die Zeiten sind angenommen. Die Antworten von Claude sind echt, vom 26. Dezember 2026. Quellen zuletzt geprüft am selben Tag." },
  en: { heading: "All slides with notes", lead: "To prepare, to print and to hand out.", open: "Show slides and notes", print: "Print or save as PDF", ask: "Question to the room", sources: "Sources", real: "Speichenhof is an invented company, and the times are assumed. Claude’s answers are real, from 26 December 2026. Sources last checked on the same day." },
} as const;

/** Every slide with what to say. The pictures are drawn when someone opens the list. */
export function Handout({ slides, scene, locale }: { readonly slides: readonly Slide[]; readonly scene: SceneId; readonly locale: Locale }) {
  const copy = COPY[locale];
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLDetailsElement>(null);

  // Also when someone prints from the browser's own menu.
  useEffect(() => {
    const before = () => flushSync(() => setOpen(true));
    window.addEventListener("beforeprint", before);
    return () => window.removeEventListener("beforeprint", before);
  }, []);

  return (
    <section className={`${SITE_CONTAINER} handout py-16 lg:py-24`} aria-labelledby="handout-heading">
      <h2 id="handout-heading" className={SITE_H2}>{copy.heading}</h2>
      <p className={`${SITE_LEAD} mt-3`}>{copy.lead}</p>
      <p className="mt-8">
        <button type="button" className={SITE_BUTTON_QUIET} onClick={() => window.print()}>{copy.print}</button>
      </p>
      <details ref={list} open={open} onToggle={(event) => setOpen(event.currentTarget.open)} className="mt-6">
        <summary className="min-h-11 cursor-pointer py-2 text-[1.0625rem] font-bold">{copy.open}</summary>
        <ol className="handout-slides">
          {slides.map((slide, index) => (
            <li key={slide.id}>
              {open ? <SlidePicture slide={slide} scene={scene} locale={locale} build={slide.frames.length - 1} /> : <h3>{slide.title[locale]}</h3>}
              <div className="handout-notes">
                <p className="handout-number tabular-nums">{index + 1}</p>
                {!open && slide.line && <p>{slide.line[locale]}</p>}
                {slide.notes.map((note) => <p key={note.de}>{note[locale]}</p>)}
                {slide.ask && <p><strong>{copy.ask}:</strong> {slide.ask[locale]}</p>}
                {slide.sources && (
                  <p>
                    {copy.sources}:{" "}
                    {slide.sources.map((source, order) => (
                      <span key={source.href}>
                        {order > 0 && " "}
                        <a href={source.href} className="underline decoration-1 underline-offset-[3px] hover:decoration-2">{source.title}</a>. {source.note[locale]}
                      </span>
                    ))}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
        <p className="max-w-[70ch] text-[1.0625rem] leading-relaxed">{copy.real}</p>
      </details>
    </section>
  );
}
