"use client";

import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { SITE_PAPER } from "@/components/site/classes";
import type { CvLiveChoice } from "@/features/open-source/lib/cv-live/compose";
import { SHEET_WIDTH_PX } from "@/features/open-source/lib/cv-live/sheet-size";

// The sheet brings the engine's record of all 192 states with it, so it
// loads only once the page comes near the screen.
const CvSheet = lazy(() =>
  import("./cv-live/cv-sheet").then((module) => ({ default: module.CvSheet })),
);

/**
 * One finished page from CV Engine, set live in its own stylesheet and
 * scaled to the width it gets. White paper until it has loaded.
 */
export function CvPage({
  choice,
  bodyHref,
  pagePx,
  label,
}: {
  readonly choice: CvLiveChoice;
  /** The engine's HTML for this state, a static file of this site. */
  readonly bodyHref: string;
  /** Height of the A4 page in the sheet's own pixels. */
  readonly pagePx: number;
  /** What the page shows, in words. */
  readonly label: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [body, setBody] = useState<string | null>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    let live = true;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        fetch(bodyHref)
          .then((response) => (response.ok ? response.text() : null))
          .then((text) => {
            if (live) setBody(text);
          })
          .catch(() => undefined);
      },
      { rootMargin: "800px" },
    );
    near.observe(box);
    const size = new ResizeObserver(() =>
      setScale(box.clientWidth / SHEET_WIDTH_PX),
    );
    size.observe(box);
    return () => {
      live = false;
      near.disconnect();
      size.disconnect();
    };
  }, [bodyHref]);

  return (
    <div
      ref={boxRef}
      role="img"
      aria-label={label}
      className={`${SITE_PAPER} relative w-full overflow-hidden`}
      style={{ aspectRatio: `${SHEET_WIDTH_PX} / ${pagePx}` }}
    >
      {body && scale > 0 ? (
        <Suspense fallback={null}>
          <div className="absolute inset-0">
            <CvSheet body={body} choice={choice} scale={scale} />
          </div>
        </Suspense>
      ) : null}
    </div>
  );
}
