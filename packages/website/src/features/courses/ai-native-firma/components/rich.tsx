import Link from "next/link";
import type { ReactNode } from "react";

import { localizeHref, type Locale } from "@/lib/i18n/locale";

const PATTERN = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;

const LINK = "font-bold underline decoration-1 underline-offset-[3px] outline-none hover:decoration-2 focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--day-ink,#121212)]";

/** Text with **bold**, `code` and [links](/path), nothing else. */
export function Rich({ text, locale }: { readonly text: string; readonly locale: Locale }) {
  const parts: ReactNode[] = [];
  let end = 0;
  for (const match of text.matchAll(PATTERN)) {
    if (match.index > end) parts.push(text.slice(end, match.index));
    const [whole, bold, code, label, href] = match;
    const key = match.index;
    if (bold) parts.push(<strong key={key} className="font-bold">{bold}</strong>);
    else if (code) parts.push(<code key={key} className="rounded-sm bg-[var(--day-ink,#121212)]/8 px-1 py-0.5 text-[0.92em]">{code}</code>);
    else if (href!.startsWith("http")) parts.push(<a key={key} href={href} className={LINK}>{label}</a>);
    else parts.push(<Link key={key} href={localizeHref(href!, locale)} className={LINK}>{label}</Link>);
    end = match.index + whole.length;
  }
  if (end < text.length) parts.push(text.slice(end));
  return <>{parts}</>;
}
