"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n/locale";
import { SIMULATOR_COPY } from "../simulator-copy";
import { CopyButton } from "./copy-button";
import { TEXT_BUTTON } from "./field-classes";

/** A ready text for the visitor's own AI chat, which asks for the steps and answers in lines. */
export function Interview({ locale }: { readonly locale: Locale }) {
  const copy = SIMULATOR_COPY[locale].interview;
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={TEXT_BUTTON}>
        {copy.title}
      </button>
      {open ? (
        <div className="mt-2">
          <p className="max-w-[60ch] leading-relaxed">{copy.lead}</p>
          <pre
            tabIndex={0}
            className="mt-4 max-h-80 overflow-y-auto whitespace-pre-wrap rounded-md border border-foreground/45 bg-[#f3f2ee] p-4 font-sans leading-relaxed outline-none [overflow-wrap:anywhere] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-foreground"
          >
            {copy.prompt}
          </pre>
          <div className="mt-4">
            <CopyButton text={() => copy.prompt} label={copy.copy} done={copy.copied} failed={copy.failed} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
