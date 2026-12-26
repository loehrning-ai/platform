"use client";

import Link from "next/link";

import { SITE_BUTTON } from "@/components/site/classes";
import { useStored } from "@/features/courses/ai-native-firma/components/store";
import { localizeHref, type Locale } from "@/lib/i18n/locale";

import type { Blank, Slide } from "../types";

function BlankLine({ blank, locale }: { readonly blank: Blank; readonly locale: Locale }) {
  const [value, set] = useStored(blank.key);
  return (
    <label className="slide-blank">
      <span>{blank.label[locale]}</span>
      <input type="text" maxLength={80} value={value ?? ""} onChange={(event) => set(event.target.value)} />
    </label>
  );
}

/** The words of a slide. Sizes follow the slide, so it looks the same on a projector and on paper. */
export function SlideText({ slide, locale, build, onBuild }: { readonly slide: Slide; readonly locale: Locale; readonly build: number; /** Missing where the slide is only a picture. */ readonly onBuild?: (build: number) => void }) {
  return (
    <div className="slide-text">
      <h2 className="slide-title">{slide.title[locale]}</h2>
      {slide.line && <p className="slide-line">{slide.line[locale]}</p>}
      {slide.choices && (
        <ol className="slide-choices">
          {slide.choices.map((choice, index) => (
            <li key={choice.title.de} data-chosen={index === build || undefined}>
              {onBuild ? (
                <button type="button" aria-pressed={index === build} onClick={() => onBuild(index)}>{choice.title[locale]}</button>
              ) : (
                <span>{choice.title[locale]}</span>
              )}
              <p>{choice.text[locale]}</p>
            </li>
          ))}
        </ol>
      )}
      {slide.blanks && (
        <div className="slide-blanks">
          {slide.blanks.map((blank) => <BlankLine key={blank.key} blank={blank} locale={locale} />)}
        </div>
      )}
      {slide.link && onBuild && (
        <p className="slide-link"><Link href={localizeHref(slide.link.href, locale)} className={SITE_BUTTON}>{slide.link.label[locale]}</Link></p>
      )}
    </div>
  );
}
