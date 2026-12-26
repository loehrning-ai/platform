"use client";

import { useEffect, useRef, useState } from "react";

import { SITE_BUTTON_QUIET } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";

const COPY = {
  de: { idle: "Kopieren", done: "Kopiert", failed: "Bitte von Hand markieren" },
  en: { idle: "Copy", done: "Copied", failed: "Please select it by hand" },
} as const;

/** Copies a text and says so for two seconds. */
export function CopyButton({ text, locale, label }: { readonly text: string; readonly locale: Locale; readonly label?: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2500);
  };

  return (
    <button type="button" className={SITE_BUTTON_QUIET} onClick={copy}>
      <span aria-live="polite">{state === "idle" ? (label ?? COPY[locale].idle) : COPY[locale][state]}</span>
    </button>
  );
}
