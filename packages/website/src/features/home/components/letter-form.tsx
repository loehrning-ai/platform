"use client";

import { useEffect, useId, useState } from "react";
import {
  SITE_BUTTON,
  SITE_H3,
  SITE_PAPER,
} from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import { TIM_ENTITY } from "@/lib/seo/entity";
import { HOME_COPY } from "../lib/home-copy";
import { letterAnchor, type LetterKind } from "@/lib/letter-anchor";

/**
 * Four reasons to write, and the letter that belongs to the chosen one. The
 * button opens the visitor's own mail program; nothing is sent from here.
 */
export function LetterForm({ locale }: { readonly locale: Locale }) {
  const copy = HOME_COPY[locale].letter;
  const [kindId, setKindId] = useState<LetterKind>("task");
  const [text, setText] = useState("");
  const field = useId();
  const kind = copy.kinds.find((entry) => entry.id === kindId) ?? copy.kinds[0];

  // "Workshop anfragen" further up links to that option's own anchor.
  useEffect(() => {
    const choose = () => {
      const chosen = copy.kinds.find(
        (entry) => `#${letterAnchor(entry.id)}` === window.location.hash,
      );
      if (chosen) setKindId(chosen.id);
    };
    choose();
    window.addEventListener("hashchange", choose);
    return () => window.removeEventListener("hashchange", choose);
  }, [copy.kinds]);

  if (!kind) return null;

  const body = [
    copy.greeting,
    "",
    `${kind.opening} ${text.trim() || "..."}${kind.end}`,
    "",
    copy.closing,
  ].join("\r\n");
  const mailto = `mailto:${TIM_ENTITY.email}?subject=${encodeURIComponent(kind.subject)}&body=${encodeURIComponent(body)}`;

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      <fieldset>
        <legend className="pb-3 text-lg">{copy.legend}</legend>
        {copy.kinds.map((entry) => (
          <label
            key={entry.id}
            className="flex cursor-pointer gap-4 border-t border-foreground py-4"
          >
            <input
              type="radio"
              id={letterAnchor(entry.id)}
              name={`${field}-kind`}
              value={entry.id}
              checked={entry.id === kind.id}
              onChange={() => setKindId(entry.id)}
              className="mt-1 size-5 shrink-0 cursor-pointer scroll-mt-[40svh] accent-foreground"
            />
            <span>
              <span className={`${SITE_H3} block`}>{entry.name}</span>
              <span className="mt-1 block max-w-[48ch] leading-relaxed">
                {entry.text}
              </span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className={`${SITE_PAPER} self-start p-6 sm:p-10`}>
        <p className="text-xl">{copy.greeting}</p>
        <label htmlFor={field} className="mt-6 block text-xl">
          {kind.opening}
        </label>
        <textarea
          id={field}
          rows={3}
          value={text}
          placeholder={kind.placeholder}
          onChange={(event) => setText(event.target.value)}
          className="mt-2 block w-full resize-y border-0 border-b-2 border-foreground bg-[#f6f5f1] p-3 text-xl leading-relaxed outline-none placeholder:text-muted focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground"
        />
        <p className="mt-6 text-xl">{copy.closing}</p>
        <a href={mailto} className={`${SITE_BUTTON} mt-8`}>
          {copy.open}
        </a>
        <p className="mt-5 leading-relaxed text-muted-foreground">
          {copy.note} {copy.direct}{" "}
          <a
            href={`mailto:${TIM_ENTITY.email}`}
            className="whitespace-nowrap text-foreground underline underline-offset-4"
          >
            {TIM_ENTITY.email}
          </a>
        </p>
      </div>
    </div>
  );
}
