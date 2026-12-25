"use client";

import { useEffect, useState } from "react";

export interface TocItem {
  readonly id: string;
  readonly label: string;
  readonly children?: readonly Omit<TocItem, "children">[];
}

/** The header's height plus its margin, when the browser reports no value (tests). */
const FALLBACK_READ_LINE = 80;

/**
 * The article's contents: a plain list on a phone, beside the text and
 * following it from lg. The links are ordinary fragment links, so they work
 * without JavaScript and each one can be copied to cite a section. The part
 * on screen is bold and carries aria-current.
 */
export function ArticleToc({
  label,
  items,
}: {
  readonly label: string;
  readonly items: readonly TocItem[];
}) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const ids = items.flatMap((item) => [
      item.id,
      ...(item.children ?? []).map((child) => child.id),
    ]);
    const update = () => {
      const padding = Number.parseFloat(
        window.getComputedStyle(document.documentElement).scrollPaddingTop,
      );
      const readLine =
        (Number.isFinite(padding) ? padding : FALLBACK_READ_LINE) + 48;
      let current: string | null = null;
      for (const id of ids) {
        const target = document.getElementById(id);
        if (target && target.getBoundingClientRect().top <= readLine) {
          current = id;
        }
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  const link = (item: Omit<TocItem, "children">) => (
    <a
      href={`#${item.id}`}
      aria-current={active === item.id ? "location" : undefined}
      className="art-toc__link"
    >
      {item.label}
    </a>
  );

  return (
    <nav aria-label={label} className="art-toc">
      <p className="font-bold">{label}</p>
      <ol role="list" className="mt-2">
        {items.map((item) => (
          <li key={item.id}>
            {link(item)}
            {item.children ? (
              <ol role="list" className="art-toc__sub">
                {item.children.map((child) => (
                  <li key={child.id}>{link(child)}</li>
                ))}
              </ol>
            ) : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}
