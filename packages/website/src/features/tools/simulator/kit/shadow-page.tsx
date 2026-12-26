"use client";

import { useLayoutEffect, useRef, type MouseEvent } from "react";
import { PAGE_CSS, PREVIEW_CSS, READING_CSS } from "./page-style";
import { sheetHtml, type Page } from "./pages";

type View = "paper" | "reading";

const CSS: Readonly<Record<View, string>> = {
  paper: PAGE_CSS + PREVIEW_CSS,
  reading: PAGE_CSS + READING_CSS,
};
const sheets = new Map<View, CSSStyleSheet>();

function styleSheet(view: View): CSSStyleSheet {
  let sheet = sheets.get(view);
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(CSS[view]);
    sheets.set(view, sheet);
  }
  return sheet;
}

/**
 * One page of the kit exactly as it is in the file, in a shadow root, so the
 * site's styles and the page's do not touch each other. `pages.ts` escapes
 * every word in it. `onFile` gets the path of a link to another kit file.
 */
export function ShadowPage({
  page,
  view,
  onFile,
}: {
  readonly page: Page;
  readonly view: View;
  readonly onFile?: (path: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!host.current) return;
    const root = host.current.shadowRoot ?? host.current.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [styleSheet(view)];
    root.innerHTML = sheetHtml(page);
  }, [page, view]);

  function follow(event: MouseEvent) {
    const link = event.nativeEvent.composedPath().find((node) => node instanceof HTMLAnchorElement);
    if (!(link instanceof HTMLAnchorElement) || link.target === "_blank") return;
    event.preventDefault();
    onFile?.(link.getAttribute("href") ?? "");
  }

  return <div ref={host} onClick={follow} />;
}
