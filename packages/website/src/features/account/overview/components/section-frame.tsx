import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { SITE_CONTAINER } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";

export const KONTO_INTRO =
  "max-w-[60ch] text-lg leading-relaxed text-muted-foreground";

/** Running text inside a section. */
export const KONTO_TEXT =
  "max-w-[62ch] text-[1.0625rem] leading-relaxed text-muted-foreground";

/**
 * SITE_H2 one step smaller: "Teilnahmebestätigungen" has to fit the left
 * column in one piece. On the narrowest phones it is hyphenated instead.
 */
export const KONTO_H2 =
  "font-headline proportional-nums text-[1.875rem] font-semibold leading-[1.1] tracking-[-0.012em] hyphens-auto break-words xl:text-[2.5rem]";

/**
 * One section of the account page: a line across the page, the heading and
 * its introduction on the left, the rows on the right.
 */
export function KontoSectionFrame({
  id,
  title,
  intro,
  children,
  ...rest
}: {
  readonly id: string;
  readonly title: string;
  readonly intro?: ReactNode;
  readonly children: ReactNode;
} & Omit<ComponentPropsWithoutRef<"section">, "id" | "title" | "children">) {
  const headingId = `${id}-heading`;
  return (
    <section
      {...rest}
      id={id}
      aria-labelledby={headingId}
      className={cx(SITE_CONTAINER, "scroll-mt-24")}
    >
      <div className="grid gap-x-16 gap-y-8 border-t border-foreground py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:py-20">
        <div>
          <h2 id={headingId} className={KONTO_H2}>
            {title}
          </h2>
          {intro ? <p className={cx(KONTO_INTRO, "mt-4")}>{intro}</p> : null}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
