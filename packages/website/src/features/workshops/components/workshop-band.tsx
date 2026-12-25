import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { PosterArt } from "@/components/plakat/poster-art";
import { SITE_CONTAINER, SITE_H1, SITE_LEAD, SITE_LINK } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import { posterTitleStyle } from "@/lib/plakat/fit";
import { plakatClass, workshopPlakat, type WorkshopPlakat } from "@/lib/plakat/palettes";
import "./workshop-band.css";

/**
 * A workshop without a registered poster still gets a scene;
 * palettes.test.ts keeps every published workshop mapped.
 */
const FALLBACK_SCENE: WorkshopPlakat = { plakat: "lemons", motif: "fan" };

export function workshopScene(slug: string): WorkshopPlakat {
  return workshopPlakat(slug) ?? FALLBACK_SCENE;
}

/** A word this short fits every phone in headline size ("Gradba-Pro", "KI-Prognosen"). */
const SHORT_WORD = 12;

/**
 * A hyphenated word stays whole ("Audit-Vorbereitung", "Gradba-Pro") where it
 * has the room, so a balanced headline never opens with half of it. On the
 * smallest phones it may break; `longWord` says from which width it no longer
 * does.
 */
export function wholeWords(
  text: string,
  longWord = "@min-[21rem]:whitespace-nowrap lg:whitespace-nowrap",
): ReactNode {
  return text.split(" ").map((word, index) => (
    <Fragment key={index}>
      {index > 0 ? " " : null}
      {word.includes("-") ? (
        <span
          className={word.length <= SHORT_WORD ? "whitespace-nowrap" : longWord}
        >
          {word}
        </span>
      ) : (
        word
      )}
    </Fragment>
  ));
}

/**
 * The one coloured band of a workshop page: the title and the first actions
 * on the ground of the workshop's own poster, the poster itself large beside
 * them, running off the band's right and bottom edges. Below lg the poster
 * lies under the text, in its wide format.
 */
export function WorkshopBand({
  slug,
  titleId,
  title,
  subtitle,
  back,
  lead,
  children,
}: {
  readonly slug: string;
  readonly titleId: string;
  readonly title: string;
  /** Second, smaller line of the h1 ("Titel: Untertitel"). */
  readonly subtitle?: string;
  readonly back: { readonly href: string; readonly label: string; readonly aria: string; readonly nav: string };
  readonly lead: string;
  readonly children?: ReactNode;
}) {
  const scene = workshopScene(slug);
  return (
    <header
      data-cover-band=""
      data-workshop-band=""
      data-plakat={scene.plakat}
      className={cx(plakatClass(scene.plakat), "relative overflow-hidden")}
    >
      <div className={cx(SITE_CONTAINER, "relative z-10")}>
        <div className="@container pt-4 pb-6 lg:w-[58%] lg:pt-8 lg:pb-20">
          <nav aria-label={back.nav}>
            <Link href={back.href} aria-label={back.aria} data-cover-back="" className={SITE_LINK}>
              {back.label}
            </Link>
          </nav>
          <h1
            id={titleId}
            // The longest word sets the upper limit, so a German compound
            // never runs past its column on a small phone (lib/plakat/fit.ts).
            className={cx(
              SITE_H1,
              "mt-6 [--text-poster:clamp(2.5rem,1.7rem+3.1vw,4.5rem)] text-[length:min(var(--text-poster),calc(100cqi/var(--fit,0.01)))] leading-[1.02] lg:mt-12",
            )}
            style={posterTitleStyle(title)}
          >
            {wholeWords(title)}
            {subtitle ? (
              <>
                {/* The colon of "Titel: Untertitel" is read, never drawn. */}
                <span className="sr-only">:</span>{" "}
                <span data-title-subtitle="" className="mt-4 block text-[1.375rem] leading-snug tracking-normal">
                  {subtitle}
                </span>
              </>
            ) : null}
          </h1>
          <p className={cx(SITE_LEAD, "mt-6 max-w-[46ch]")}>{lead}</p>
          {children}
        </div>
      </div>
      <div
        aria-hidden="true"
        data-band-art=""
        // The top quarter of every poster is bare ground, so on a phone it
        // slides under the text and the shapes follow the last line closely.
        className="-mt-[min(20vw,7rem)] h-[min(80vw,28rem)] lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:h-auto lg:w-[44%]"
      >
        <PosterArt
          plakat={scene.plakat}
          motif={scene.motif}
          format="portrait"
          cornerDots={false}
          preserveAspectRatio="xMaxYMax meet"
        />
      </div>
    </header>
  );
}
