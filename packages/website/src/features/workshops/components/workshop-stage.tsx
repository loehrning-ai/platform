import type { ReactNode } from "react";
import Link from "next/link";
import { WorkshopMaterialLink } from "@/features/workshops/components/workshop-material-link";
import { workshopText } from "@/features/workshops/components/workshop-copy";
import {
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H2,
  SITE_H3,
  SITE_LINK,
} from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import type { Workshop, WorkshopMaterial } from "@/features/workshops/catalog/workshops";
import { DETAIL_COPY } from "./detail-copy";
import { KIT_FACTS } from "./kit-facts";
import { KitSheet } from "./kit-sheet";
import { materialActions, type MaterialAction } from "./material-actions";

interface Props {
  readonly workshop: Workshop;
  readonly locale: Locale;
}

/** "Deck · 15 Folien" names the material and then says what it holds. */
function labelParts(material: WorkshopMaterial, locale: Locale): readonly [string, string | undefined] {
  const [name = material.label, detail] = material.label.split(" · ");
  return [name, detail?.replace(" + ", locale === "de" ? " und " : " and ")];
}

/** What a visitor reads before the click: the name, the plain facts, one or two sentences. */
function describe(
  { kind, material }: MaterialAction,
  workshop: Workshop,
  locale: Locale,
): { readonly title: string; readonly facts: string; readonly text: string } {
  const copy = DETAIL_COPY[locale].material;
  const text = workshopText(workshop, locale);
  const [name, detail] = labelParts(material, locale);
  const minutes = material.minutes ? copy.minutes(material.minutes) : undefined;
  const language = material.language === locale ? undefined : copy.language[material.language];
  const facts = (...parts: readonly (string | undefined)[]) =>
    [...parts, language].filter(Boolean).join(", ");

  switch (kind) {
    case "slides":
      return { title: copy.slides, facts: facts(detail, minutes), text: copy.slidesText };
    case "lab":
      return { title: copy.lab, facts: facts(detail, minutes), text: material.description };
    case "case":
      return { title: copy.case, facts: facts(minutes), text: material.description };
    case "demo":
      return {
        title: detail ? `${name}: ${detail}` : name,
        facts: facts(minutes, copy.inBrowser),
        text: text.demo ?? material.description,
      };
    case "kit": {
      const kit = KIT_FACTS[material.href];
      return {
        title: name,
        facts: facts(
          material.kind.toUpperCase(),
          material.sizeLabel?.replace(" ", "\u00a0"),
          kit ? copy.files(kit.files) : undefined,
        ),
        text: text.kit ?? material.description,
      };
    }
  }
}

/**
 * The workshop's material as a list, one action each, and beside it one real
 * file from the kit. Everything comes from the registry (lib/workshop-stage.ts).
 */
export function WorkshopStage({ workshop, locale }: Props): ReactNode {
  const copy = DETAIL_COPY[locale].material;

  return (
    <section
      aria-labelledby="workshop-stage-heading"
      id="material"
      data-workshop-stage=""
      className={cx("scroll-mt-20", SITE_CONTAINER)}
    >
      <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <h2 id="workshop-stage-heading" className={SITE_H2}>
            {copy.heading}
          </h2>
          <ul className="mt-8 border-b border-foreground lg:mt-10">
            {materialActions(workshop, locale).map((action) => {
              const { title, facts, text } = describe(action, workshop, locale);
              return (
                <li
                  key={action.kind}
                  data-material={action.kind}
                  className="grid gap-x-10 gap-y-5 border-t border-foreground pt-5 pb-7 sm:grid-cols-[minmax(0,1fr)_12.5rem]"
                >
                  <div>
                    <h3 className={SITE_H3}>{title}</h3>
                    <p className="mt-1.5 text-[1.0625rem] tabular-nums text-muted-foreground">{facts}</p>
                    <p className="mt-2.5 max-w-[56ch] text-[1.0625rem] leading-relaxed text-pretty">{text}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-7 gap-y-1.5 sm:flex-col sm:items-stretch sm:pt-1">
                    <WorkshopMaterialLink
                      workshopSlug={workshop.slug}
                      material={action.material}
                      className={SITE_BUTTON_QUIET}
                    >
                      {action.label}
                    </WorkshopMaterialLink>
                    {action.kitPageHref ? (
                      <Link
                        href={action.kitPageHref}
                        prefetch={false}
                        className={cx(SITE_LINK, "text-[1.0625rem] sm:self-center")}
                      >
                        {copy.kitPage}
                      </Link>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <KitSheet slug={workshop.slug} locale={locale} className="self-start lg:sticky lg:top-28" />
      </div>
    </section>
  );
}
