"use client";

import { useMemo } from "react";

import { stillMarkup, type StillOptions } from "./still";

/** The board as a picture that does not move, sharp at every size and on paper. */
export function StillPicture({ alt, className, ...options }: StillOptions & { readonly alt: string; readonly className?: string }) {
  const { scene, frame, band, locale, width, height, left } = options;
  const markup = useMemo(() => stillMarkup({ scene, frame, band, locale, width, height, left }), [scene, frame, band, locale, width, height, left]);
  return <svg role="img" aria-label={alt} viewBox={`0 0 ${width} ${height}`} className={className} dangerouslySetInnerHTML={{ __html: markup }} />;
}
