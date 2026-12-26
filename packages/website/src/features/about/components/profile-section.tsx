import type { ReactNode } from "react";
import { cx } from "@/components/werk/cx";
import { SITE_CONTAINER, SITE_H2 } from "@/components/site/classes";

/** One part of the CV: its title on the left, its rows on the right. */
export function ProfileSection({
  id,
  title,
  note,
  children,
  className,
}: {
  readonly id: string;
  readonly title: string;
  readonly note?: string;
  readonly children: ReactNode;
  readonly className?: string;
}) {
  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cx(
        SITE_CONTAINER,
        "grid scroll-mt-20 gap-x-16 gap-y-6 xl:grid-cols-[20rem_minmax(0,1fr)]",
        className,
      )}
    >
      <div>
        <h2 id={headingId} className={cx(SITE_H2, "lg:text-4xl")}>
          {title}
        </h2>
        {note ? (
          <p className="mt-3 max-w-[48ch] leading-relaxed text-muted-foreground">
            {note}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

/**
 * The columns every row of the CV shares: year or place, name, and what it
 * was. They stack on a phone.
 */
export const PROFILE_ROW =
  "grid gap-x-8 gap-y-1 border-t border-border py-5 sm:grid-cols-[8.5rem_minmax(0,1fr)] lg:grid-cols-[8.5rem_14rem_minmax(0,1fr)]";

export const PROFILE_ROW_SIDE =
  "text-[1.0625rem] leading-relaxed text-muted-foreground sm:row-span-2 lg:row-span-1";

export const PROFILE_ROW_TEXT =
  "max-w-[58ch] text-[1.0625rem] leading-relaxed text-muted-foreground";
