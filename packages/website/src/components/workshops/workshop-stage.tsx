import type { ReactNode } from "react";
import Link from "next/link";
import { WorkshopMaterialLink } from "@/app/workshops/[slug]/workshop-material-link";
import { WORKSHOP_PAGE_COPY } from "@/app/workshops/workshop-copy";
import { heroMotionScene, renderHeroScene } from "@/components/plakat/hero-motion";
import {
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H2,
  SITE_H3,
  SITE_LINK,
} from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { plakatClass } from "@/lib/plakat/palettes";
import { workshopStage } from "@/lib/workshop-stage";
import type { Workshop, WorkshopMaterial } from "@/lib/workshops";
import { DETAIL_COPY } from "./detail-copy";
import { KIT_FACTS } from "./kit-facts";
import { workshopScene } from "./workshop-band";
import "./workshop-stage.css";

interface Props {
  readonly workshop: Workshop;
  readonly locale: Locale;
}

/** The kit page explains every file; the workshop page names the first ones. */
const KIT_ENTRIES_MAX = 8;

/** "Deck · 15 Folien" names the material and then says what it holds. */
function labelParts(material: WorkshopMaterial, locale: Locale): readonly [string, string | undefined] {
  const [name = material.label, detail] = material.label.split(" · ");
  return [name, detail?.replace(" + ", locale === "de" ? " und " : " and ")];
}

function facts(...parts: readonly (string | undefined)[]): string {
  return parts.filter(Boolean).join(", ");
}

/** One material: what it is, its plain facts, one action. */
function Material({
  title,
  meta,
  text,
  className,
  children,
}: {
  readonly title: string;
  readonly meta: string;
  readonly text: string;
  readonly className?: string;
  readonly children: ReactNode;
}) {
  return (
    <div className={className}>
      <h3 className={SITE_H3}>{title}</h3>
      <p className="mt-1.5 text-[1.0625rem] tabular-nums text-muted-foreground">{meta}</p>
      <p className="mt-3 max-w-[56ch] text-[1.0625rem] leading-relaxed text-pretty">{text}</p>
      {children}
    </div>
  );
}

/**
 * The workshop's material: the demo with the workshop's own animated scene as
 * its picture, the slides (or labs) and the kit (or the case) as rows beside
 * it. Everything comes from the registry (lib/workshop-stage.ts).
 *
 * Server component, zero script. Pause is a CSS-only checkbox with role
 * "switch" (WCAG 2.2.2): on, the scene returns to its finished still frame,
 * the same frame reduced motion shows. Under
 * `prefers-reduced-motion: reduce` nothing moves and the control is hidden.
 */
export function WorkshopStage({ workshop, locale }: Props): ReactNode {
  const page = WORKSHOP_PAGE_COPY[locale].detail;
  const copy = DETAIL_COPY[locale].material;
  const { a, b } = workshopStage(workshop, locale);
  const demo = workshop.materials.find((material) => material.role === "demo");
  const scene = renderHeroScene(workshop.slug);
  const sceneKey = scene ? heroMotionScene(workshop.slug) : undefined;

  const language = (material: WorkshopMaterial) =>
    material.language === locale ? undefined : copy.language[material.language];
  const minutes = (material: WorkshopMaterial) =>
    material.minutes ? copy.minutes(material.minutes) : undefined;
  const kitFacts = b ? KIT_FACTS[b.href] : undefined;
  const kitEntries =
    b?.kind === "kit"
      ? (workshop.kit?.contents.map((item) => item.name) ?? kitFacts?.entries)?.slice(0, KIT_ENTRIES_MAX)
      : undefined;
  // What you do with the kit; its files follow as a list.
  const secondText = b?.kind === "kit" ? (workshop.kit?.lead ?? b.material.description) : b?.material.description;

  return (
    <section
      aria-labelledby="workshop-stage-heading"
      id="material"
      data-workshop-stage=""
      data-stage-scene={sceneKey ?? "none"}
      className={cx("ws-stage scroll-mt-20", SITE_CONTAINER)}
    >
      <h2 id="workshop-stage-heading" className={SITE_H2}>
        {copy.heading}
      </h2>
      <div className="mt-8 grid gap-x-16 gap-y-12 lg:mt-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          {scene ? (
            <div className="ws-frame">
              <div
                data-workshop-scene={sceneKey}
                className={cx("ws-scene", plakatClass(workshopScene(workshop.slug).plakat))}
              >
                {scene}
              </div>
              {/* One stable accessible name, so "checked" always means "paused";
                  the two labels only show what a tap will do. */}
              <label
                className={cx("ws-pause", plakatClass(workshopScene(workshop.slug).plakat))}
                data-stage-pause=""
              >
                <input
                  type="checkbox"
                  role="switch"
                  className="ws-pause-input"
                  aria-label={page.stage.pauseLabel}
                />
                <span aria-hidden="true" className="ws-pause-icon" />
                <span aria-hidden="true" className="ws-pause-off">
                  {page.stage.pauseOff}
                </span>
                <span aria-hidden="true" className="ws-pause-on">
                  {page.stage.pauseOn}
                </span>
              </label>
            </div>
          ) : null}
          {demo ? (
            <Material
              className={scene ? "mt-6" : undefined}
              title={labelParts(demo, locale).filter(Boolean).join(": ")}
              meta={facts(minutes(demo), copy.inBrowser, language(demo))}
              text={demo.description}
            >
              <WorkshopMaterialLink
                workshopSlug={workshop.slug}
                material={demo}
                className={cx(SITE_BUTTON_QUIET, "mt-5")}
              >
                {page.demoAction}
              </WorkshopMaterialLink>
            </Material>
          ) : null}
        </div>

        <div className="grid content-start gap-y-10">
          {a ? (
            <Material
              className="border-t border-foreground pt-5"
              title={a.kind === "slides" ? copy.slides : copy.lab}
              meta={facts(labelParts(a.material, locale)[1], minutes(a.material), language(a.material))}
              text={a.material.description}
            >
              <WorkshopMaterialLink
                workshopSlug={workshop.slug}
                material={a.material}
                className={cx(SITE_BUTTON_QUIET, "mt-5")}
              >
                {a.kind === "slides" ? page.stage.slides : page.stage.lab}
              </WorkshopMaterialLink>
            </Material>
          ) : null}
          {b ? (
            <Material
              className="border-t border-foreground pt-5"
              title={b.kind === "kit" ? labelParts(b.material, locale)[0] : copy.case}
              meta={
                b.kind === "kit"
                  ? facts(
                      b.material.kind.toUpperCase(),
                      b.material.sizeLabel,
                      // Said once: a text may already give the number of files.
                      kitFacts && !secondText?.includes(String(kitFacts.files))
                        ? copy.files(kitFacts.files)
                        : undefined,
                      language(b.material),
                    )
                  : facts(minutes(b.material), language(b.material))
              }
              text={secondText ?? b.material.description}
            >
              {kitEntries ? (
                <div data-stage-kit-files="">
                  <p className="mt-4 text-[1.0625rem] text-muted-foreground">{copy.contents}</p>
                  <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
                    {kitEntries.map((name) => (
                      <li
                        key={name}
                        className="border-t border-hairline py-2 font-mono text-[0.9375rem] [overflow-wrap:anywhere]"
                      >
                        {name}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-2">
                <WorkshopMaterialLink
                  workshopSlug={workshop.slug}
                  material={b.material}
                  className={SITE_BUTTON_QUIET}
                >
                  {b.kind === "kit" ? page.stage.kit : page.stage.case}
                </WorkshopMaterialLink>
                {b.kitPageHref ? (
                  <Link href={b.kitPageHref} prefetch={false} className={cx(SITE_LINK, "text-[1.0625rem]")}>
                    {copy.kitPage}
                  </Link>
                ) : null}
              </div>
            </Material>
          ) : null}
        </div>
      </div>
    </section>
  );
}
