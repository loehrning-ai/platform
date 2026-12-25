import Image from "next/image";
import Link from "next/link";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H2,
  SITE_H3,
  SITE_LEAD,
  SITE_LINK,
} from "@/components/site/classes";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import {
  OPEN_SOURCE_ARTIFACT_CANDIDATES,
  plateNumber,
  type ProjectArtifact,
  type ToolArtifact,
} from "@/features/open-source/lib/artifacts";
import {
  CV_ENGINE_SPECIMEN_COPY,
  CV_EXAMPLE_COPY,
  OPEN_SOURCE_DETAIL_COPY,
  OPEN_SOURCE_PAGE_COPY,
  SOFTWARE_GUIDE_COPY,
  SPECIMEN_COPY,
  STAGE_NOTES,
  TOOL_FACTS_COPY,
  localizeOpenSourceArtifact,
} from "@/features/open-source/lib/display-copy";
import { toolBand } from "@/features/open-source/lib/tool-band";
import { CommandBlock } from "./command-block";
import { CV_ENGINE_DURATION_S, CV_ENGINE_TOY_P } from "./cv-engine-frame";
import { CvEngineStage, cvEngineChapters } from "./cv-engine-stage";
import { CvExampleNote, CvExamplePage, CvYamlSheet } from "./cv-example";
import { FilmStage } from "./film-stage";
import { SpecimenPlate } from "./specimen-plate";
import "@/components/site/bands.css";

type SoftwareArtifact = ToolArtifact | ProjectArtifact;

function plateCopy(title: string, locale: Locale) {
  const words = SPECIMEN_COPY[locale];
  return {
    play: words.play,
    pause: words.pause,
    again: words.again,
    ruler: words.ruler(title),
    chapters: words.chapters(title),
    scenes: words.scenes,
  };
}

/** The tool's own film with its controls, or its screenshot without one. */
export function ToolPicture({
  artifact,
  number,
  locale,
}: {
  /** Already localized. */
  readonly artifact: SoftwareArtifact;
  readonly number: string;
  readonly locale: Locale;
}) {
  const { specimen, screenshot } = artifact.guide;
  if (specimen?.kind !== "film") {
    return (
      <figure>
        <Image
          src={screenshot.src}
          alt=""
          width={screenshot.width}
          height={screenshot.height}
          sizes="(min-width: 1024px) 40rem, calc(100vw - 2.5rem)"
          className="h-auto w-full"
        />
        <figcaption className="mt-4 text-base leading-relaxed text-[var(--day-soft,#4f4640)]">
          {screenshot.alt}
        </figcaption>
      </figure>
    );
  }
  const note = STAGE_NOTES[artifact.id]?.[locale];
  return (
    // The film and its button fit on one screen together.
    <div className="lg:max-w-[max(24rem,calc(100svh-15rem))]">
      <SpecimenPlate
        id={artifact.id}
        number={Number(number)}
        title={artifact.title}
        locale={locale}
        copy={plateCopy(artifact.title, locale)}
        stage={<FilmStage id={artifact.id} film={specimen.film} />}
        endS={specimen.endS}
        beatS={specimen.beatS}
        chapters={specimen.chapters}
        caption={[specimen.film.alt, note].filter(Boolean).join(" ")}
      />
    </div>
  );
}

/** CV Engine's drawn build: what happens when a second page begins. */
export function DrawnBuild({
  artifact,
  number,
  locale,
}: {
  readonly artifact: SoftwareArtifact;
  readonly number: string;
  readonly locale: Locale;
}) {
  const cv = CV_ENGINE_SPECIMEN_COPY[locale];
  return (
    <SpecimenPlate
      id={artifact.id}
      number={Number(number)}
      title={artifact.title}
      locale={locale}
      copy={plateCopy(artifact.title, locale)}
      stage={<CvEngineStage id={artifact.id} locale={locale} />}
      endS={CV_ENGINE_DURATION_S}
      chapters={cvEngineChapters(locale)}
      caption={cv.caption}
      toy={{
        atS: CV_ENGINE_TOY_P * CV_ENGINE_DURATION_S,
        on: cv.toy,
        back: cv.toyBack,
        saidOn: cv.twoPages,
        saidBack: cv.onePage,
      }}
      aside={
        <>
          <h2 id="second-page" className={SITE_H2}>
            {cv.title}
          </h2>
          <p className="mt-5 max-w-[56ch] text-lg leading-relaxed">{cv.lead}</p>
        </>
      }
    />
  );
}

/** Status, where it runs, licence, language and revision, as sentences. */
export function ToolFacts({
  artifact,
  locale,
  className = "",
}: {
  readonly artifact: SoftwareArtifact;
  readonly locale: Locale;
  readonly className?: string;
}) {
  const copy = TOOL_FACTS_COPY[locale];
  const link =
    "underline decoration-1 underline-offset-4 outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[var(--day-ink,#121212)]";
  return (
    <p
      className={`max-w-[62ch] text-base leading-relaxed text-[var(--day-soft,#4f4640)] ${className}`}
    >
      <span>{copy.statuses[artifact.guide.status]}</span>{" "}
      {copy.delivery[artifact.delivery]} {copy.language(artifact.language)}{" "}
      {copy.licenseBefore}
      <a href={artifact.license.href} className={link}>
        {artifact.license.licenseId ?? copy.license}
      </a>
      . {copy.revisionBefore}
      <a
        href={artifact.source.revisionHref}
        target="_blank"
        rel="noopener noreferrer"
        className={`${link} font-mono text-[0.9375rem]`}
      >
        {artifact.source.revision.slice(0, 7)}
        <span className="sr-only">
          {OPEN_SOURCE_PAGE_COPY[locale].externalTab}
        </span>
      </a>
      .
    </p>
  );
}

/** Try it (if there is a route), read the guide, read the code. */
function ToolActions({
  artifact,
  locale,
  className = "",
}: {
  readonly artifact: SoftwareArtifact;
  readonly locale: Locale;
  readonly className?: string;
}) {
  const copy = OPEN_SOURCE_PAGE_COPY[locale];
  const about = <span className="sr-only">{`: ${artifact.title}`}</span>;
  const tryHref =
    artifact.delivery === "internal-route" ? artifact.launchHref : undefined;
  return (
    <div
      className={`flex flex-wrap items-center gap-x-6 gap-y-3 ${className}`}
    >
      {tryHref ? (
        <Link href={localizeHref(tryHref, locale)} className={SITE_BUTTON}>
          {copy.actions.tryIt}
          {about}
        </Link>
      ) : null}
      <Link
        href={localizeHref(artifact.href, locale)}
        className={SITE_BUTTON_QUIET}
      >
        {copy.actions.guide}
        {about}
      </Link>
      <a
        href={artifact.source.href}
        target="_blank"
        rel="noopener noreferrer"
        className={SITE_LINK}
      >
        {copy.actions.source}
        <span className="sr-only">{`: ${artifact.title}${copy.externalTab}`}</span>
      </a>
    </div>
  );
}

function RunText({
  artifact,
  locale,
}: {
  readonly artifact: SoftwareArtifact;
  readonly locale: Locale;
}) {
  const copy = OPEN_SOURCE_DETAIL_COPY[locale];
  return (
    <>
      <h3 className={SITE_H3}>{copy.oneCommand}</h3>
      <p className="mt-3 max-w-[56ch] text-[1.0625rem] leading-relaxed">
        {copy.oneCommandLead} {artifact.guide.quickstart?.note}
      </p>
    </>
  );
}

interface EntryProps {
  readonly artifact: SoftwareArtifact;
  readonly number: string;
  readonly locale: Locale;
}

/** A tool with a film: the film large, everything else beside it. */
function FilmEntry({ artifact, number, locale }: EntryProps) {
  const titleId = `nr-${number}-title`;
  const { quickstart } = artifact.guide;
  return (
    <article
      aria-labelledby={titleId}
      data-band={toolBand(artifact.id)}
    >
      <div
        className={`${SITE_CONTAINER} grid gap-x-16 gap-y-9 py-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:py-20`}
      >
        <header className="lg:col-start-2">
          <h2 id={titleId} className={SITE_H2}>
            {artifact.title}
          </h2>
          <p className={`${SITE_LEAD} mt-4 max-w-[46ch]`}>
            {artifact.description}
          </p>
          <ToolActions artifact={artifact} locale={locale} className="mt-6" />
        </header>
        <div className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <ToolPicture artifact={artifact} number={number} locale={locale} />
        </div>
        <div className="min-w-0 lg:col-start-2">
          {quickstart ? (
            <>
              <RunText artifact={artifact} locale={locale} />
              <div className="mt-5">
                <CommandBlock
                  command={quickstart.command}
                  label={SOFTWARE_GUIDE_COPY[locale].copyCommand(artifact.title)}
                  locale={locale}
                />
              </div>
            </>
          ) : null}
          <ToolFacts artifact={artifact} locale={locale} className="mt-6" />
        </div>
      </div>
    </article>
  );
}

/** CV Engine: the file and the page it becomes lie side by side on the band. */
function CvEntry({ artifact, number, locale }: EntryProps) {
  const titleId = `nr-${number}-title`;
  const copy = CV_EXAMPLE_COPY[locale];
  const { quickstart } = artifact.guide;
  const caption = "mb-4 text-lg font-bold leading-snug";
  return (
    <article aria-labelledby={titleId}>
      <header
        className={`${SITE_CONTAINER} grid gap-x-16 gap-y-4 pb-10 pt-14 lg:grid-cols-2 lg:pb-14 lg:pt-24`}
      >
        <h2 id={titleId} className={SITE_H2}>
          {artifact.title}
        </h2>
        <div>
          <p className={`${SITE_LEAD} max-w-[46ch]`}>{artifact.description}</p>
          <ToolActions artifact={artifact} locale={locale} className="mt-6" />
        </div>
      </header>
      <div data-band={toolBand(artifact.id)}>
        <div
          className={`${SITE_CONTAINER} grid gap-x-10 gap-y-10 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:py-16`}
        >
          <div className="flex min-w-0 flex-col">
            <h3 className={caption}>{copy.input}</h3>
            {/* As tall as the page beside it; on a phone a short excerpt. */}
            <div className="relative h-80 lg:h-auto lg:flex-1">
              <CvYamlSheet locale={locale} className="absolute inset-0" />
            </div>
          </div>
          <div className="min-w-0">
            <h3 className={caption}>{copy.output}</h3>
            <CvExamplePage locale={locale} />
          </div>
          <CvExampleNote locale={locale} className="lg:col-start-2" />
        </div>
      </div>
      <div
        className={`${SITE_CONTAINER} grid gap-x-16 gap-y-6 pt-12 lg:grid-cols-2 lg:pt-16`}
      >
        <div className="min-w-0">
          {quickstart ? <RunText artifact={artifact} locale={locale} /> : null}
          <ToolFacts artifact={artifact} locale={locale} className="mt-6" />
        </div>
        {quickstart ? (
          <div className="min-w-0">
            <CommandBlock
              command={quickstart.command}
              label={SOFTWARE_GUIDE_COPY[locale].copyCommand(artifact.title)}
              locale={locale}
            />
          </div>
        ) : null}
      </div>
    </article>
  );
}

/**
 * All tools, newest first, each across the full width with its real output.
 * Anchor numbers come from the append-only candidate order.
 */
export function ToolWall({
  artifacts,
  locale,
  order = OPEN_SOURCE_ARTIFACT_CANDIDATES,
}: {
  readonly artifacts: readonly SoftwareArtifact[];
  readonly locale: Locale;
  readonly order?: readonly { readonly id: string }[];
}) {
  const plates = plateEntries(artifacts, order);
  return (
    <ol
      aria-label={OPEN_SOURCE_PAGE_COPY[locale].wall}
      data-entry-count={plates.length}
    >
      {plates.map(({ artifact: registryArtifact, number }) => {
        const artifact = localizeOpenSourceArtifact(registryArtifact, locale);
        const Entry =
          artifact.guide.specimen?.kind === "drawn" ? CvEntry : FilmEntry;
        return (
          <li key={artifact.id} id={`nr-${number}`} className="scroll-mt-20">
            <Entry artifact={artifact} number={number} locale={locale} />
          </li>
        );
      })}
    </ol>
  );
}

/** Tools with their numbers, newest first. */
export function plateEntries(
  artifacts: readonly SoftwareArtifact[],
  order: readonly { readonly id: string }[] = OPEN_SOURCE_ARTIFACT_CANDIDATES,
) {
  return artifacts
    .map((artifact) => ({ artifact, number: plateNumber(artifact.id, order) }))
    .sort((a, b) => b.number.localeCompare(a.number));
}
