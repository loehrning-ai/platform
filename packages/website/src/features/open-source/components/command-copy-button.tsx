"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/locale";
import { SOFTWARE_GUIDE_COPY } from "@/features/open-source/lib/display-copy";

/** How long "Kopiert" stays on the button. */
const CONFIRM_MS = 1500;

/** Clipboard API first; the selection fallback covers browsers that refuse it. */
async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      area.remove();
    }
  }
}

export function CommandCopyButton({
  command,
  label,
  locale = "de",
  className = "",
}: {
  readonly command: string;
  readonly label: string;
  readonly locale?: Locale;
  readonly className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  const copyText = SOFTWARE_GUIDE_COPY[locale];

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    const ok = await writeClipboard(command);
    window.clearTimeout(timer.current);
    setCopied(ok);
    if (ok) timer.current = window.setTimeout(() => setCopied(false), CONFIRM_MS);
  };

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={`${label}: ${copied ? copyText.copied : copyText.copy}`}
        className={`inline-flex min-h-11 min-w-[6.75rem] cursor-pointer items-center justify-center rounded-md border border-foreground bg-background px-3 text-base font-bold text-foreground outline-none transition-colors duration-150 hover:bg-foreground/8 focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transition-none ${className}`}
      >
        {copied ? copyText.copied : copyText.copy}
      </button>
      <span role="status" className="sr-only">
        {copied ? `${label}: ${copyText.copied}` : ""}
      </span>
    </>
  );
}
