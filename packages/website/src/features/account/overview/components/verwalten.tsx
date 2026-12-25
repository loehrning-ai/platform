import Link from "next/link";
import { SITE_H3, SITE_LINK, SITE_ROW } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type { AccountPageCopy } from "@/features/account/overview/lib/account-copy";
import { KONTO_SECTION_IDS } from "@/features/account/overview/lib/account-data";
import { ACCOUNT_CONTROLS_COPY } from "@/features/account/overview/lib/region-copy";
import { KONTO_TEXT, KontoSectionFrame } from "./section-frame";

/**
 * Konto verwalten: where the learner's data is, and where the controls for it
 * live.
 *
 * The region always renders, including during a progress or auth outage: a
 * learner who cannot read their record must still reach export, reset and
 * deletion. It names all three and says what each one does, then opens the
 * privacy workspace that performs them. It deliberately does not repeat the
 * controls themselves: export, reset and deletion each carry a confirmation
 * step, deletion is irreversible, and a second copy of those flows would mean
 * two places to keep correct and two places to get a deletion wrong.
 *
 * Its privacy landmark keeps an accessible name distinct from the section
 * navigation above, so a query by landmark name stays a single match.
 */
export function KontoVerwaltenSection({
  copy,
  locale,
}: {
  readonly copy: AccountPageCopy;
  readonly locale: Locale;
}) {
  const controls = ACCOUNT_CONTROLS_COPY[locale];
  const privacyHref = localizeHref("/konto/datenschutz", locale);

  return (
    <KontoSectionFrame
      id={KONTO_SECTION_IDS.verwalten}
      title={copy.sectionSettings}
      intro={controls.intro}
    >
      {/* Export, reset and deletion. Deletion says in words that it is final
          and carries the destructive colour on top. */}
      <ul className="border-b border-hairline">
        {controls.items.map((item) => (
          <li
            key={item.id}
            className="border-t border-hairline first:border-t-0"
          >
            <Link
              href={privacyHref}
              data-konto-control={item.id}
              className={cx(
                SITE_ROW,
                "min-h-11 py-5",
                item.id === "export" && "pt-0",
              )}
            >
              <span
                className={cx(
                  SITE_H3,
                  "underline decoration-1 underline-offset-[5px] group-hover:decoration-[3px]",
                  item.id === "delete" && "text-destructive",
                )}
              >
                {item.title}
              </span>{" "}
              <span className={cx(KONTO_TEXT, "mt-2 block")}>{item.body}</span>
            </Link>
          </li>
        ))}
      </ul>

      {/* Storage and legacy-export disclosure */}
      <h3 className={cx(SITE_H3, "mt-12")}>{copy.localDataHeading}</h3>
      <p className={cx(KONTO_TEXT, "mt-2")}>{copy.localDataBody}</p>

      <nav aria-label={copy.privacyNavigationLabel} className="mt-3">
        <Link
          href={privacyHref}
          className={cx(SITE_LINK, "text-[1.0625rem]")}
        >
          {copy.privacyLink}
        </Link>
      </nav>
    </KontoSectionFrame>
  );
}
