import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { SITE_H2, SITE_H3, SITE_LINK } from "@/components/site/classes";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type {
  ProjectArtifact,
  SoftwareArtifactProcedure,
  SoftwareArtifactStep,
  ToolArtifact,
} from "@/features/open-source/lib/artifacts";
import {
  localizeOpenSourceArtifact,
  SOFTWARE_GUIDE_COPY,
} from "@/features/open-source/lib/display-copy";
import { CommandBlock } from "./command-block";

const TEXT = "max-w-[60ch] text-[1.0625rem] leading-relaxed";
/** 44px to tap, without pushing the lines around it apart. */
const LINK = `${SITE_LINK} -my-2`;

/** One part of the guide: its heading left, what to know or do right. */
function Part({
  id,
  title,
  children,
}: {
  readonly id: string;
  readonly title: string;
  readonly children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-x-16 gap-y-5 border-t border-foreground py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-12"
    >
      <h2 id={id} className={`${SITE_H2} max-w-[16ch] lg:text-4xl`}>
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** An internal route goes through the locale, everything else in a new tab. */
function GuideLink({
  href,
  locale,
  children,
}: {
  readonly href: string;
  readonly locale: Locale;
  readonly children: ReactNode;
}) {
  if (!href.startsWith("https://")) {
    return (
      <Link href={localizeHref(href, locale)} className={LINK}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={LINK}
    >
      {children}
      <span className="sr-only">
        {SOFTWARE_GUIDE_COPY[locale].externalTab}
      </span>
    </a>
  );
}

/** Steps in the order they are done, so they are numbered. */
function Steps({
  steps,
  locale,
}: {
  readonly steps: readonly SoftwareArtifactStep[];
  readonly locale: Locale;
}) {
  const copy = SOFTWARE_GUIDE_COPY[locale];
  return (
    <ol className="mt-8 space-y-8">
      {steps.map((step, index) => (
        <li key={step.title} className="min-w-0">
          <h3 className={SITE_H3}>
            {steps.length > 1 ? `${index + 1}. ` : null}
            {step.title}
          </h3>
          <p className={`${TEXT} mt-2`}>{step.detail}</p>
          {step.command ? (
            <div className="mt-4">
              <CommandBlock
                command={step.command}
                label={copy.copyCommand(step.title)}
                locale={locale}
              />
            </div>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

function Procedure({
  id,
  title,
  procedure,
  locale,
}: {
  readonly id: string;
  readonly title: string;
  readonly procedure: SoftwareArtifactProcedure;
  readonly locale: Locale;
}) {
  return (
    <Part id={id} title={title}>
      <p className={TEXT}>{procedure.summary}</p>
      <Steps steps={procedure.steps} locale={locale} />
    </Part>
  );
}

/** The complete guide of a tool, from what it needs to what it cannot do. */
export function SoftwareArtifactGuide({
  artifact,
  locale = "de",
}: {
  readonly artifact: ToolArtifact | ProjectArtifact;
  readonly locale?: Locale;
}) {
  const displayArtifact = localizeOpenSourceArtifact(artifact, locale);
  const { guide } = displayArtifact;
  const { formula } = guide;
  const copy = SOFTWARE_GUIDE_COPY[locale];
  const idPrefix = `${displayArtifact.kind}-${displayArtifact.slug}`;

  return (
    <div className="border-b border-foreground">
      {formula ? (
        <Part id={`${idPrefix}-formula`} title={copy.howItWorks}>
          <p className={TEXT}>
            {copy.input}
            <code className="font-mono">{formula.input}</code>.{" "}
            {formula.process}. {copy.outputBefore}
            {formula.output}.
          </p>
        </Part>
      ) : null}

      <Part id={`${idPrefix}-prerequisites`} title={copy.prerequisites}>
        <ul className="space-y-4">
          {guide.prerequisites.map((prerequisite) => (
            <li key={prerequisite.label} className={TEXT}>
              <p className="font-bold">
                {prerequisite.href ? (
                  <GuideLink href={prerequisite.href} locale={locale}>
                    {prerequisite.label}
                  </GuideLink>
                ) : (
                  prerequisite.label
                )}
              </p>
              <p className="mt-0.5">{prerequisite.detail}</p>
            </li>
          ))}
        </ul>
      </Part>

      <Procedure
        id={`${idPrefix}-installation`}
        title={copy.installation}
        procedure={guide.installation}
        locale={locale}
      />
      <Procedure
        id={`${idPrefix}-usage`}
        title={copy.usage}
        procedure={guide.usage}
        locale={locale}
      />

      <Part id={`${idPrefix}-integration`} title={copy.integration}>
        <p className={TEXT}>{guide.integration.summary}</p>
        <p className={`${TEXT} mt-3`}>
          {copy.integrationTargets}:{" "}
          {guide.integration.targets.map((target, index) => (
            <Fragment key={target}>
              {index > 0 ? ", " : null}
              <span>{target}</span>
            </Fragment>
          ))}
          .
        </p>
        <Steps steps={guide.integration.steps} locale={locale} />
      </Part>

      <Part id={`${idPrefix}-data-flow`} title={copy.dataFlow}>
        {/* One fact per line, so nobody has to dig through a long paragraph. */}
        <ul className={`${TEXT} list-disc space-y-2 pl-5`}>
          {dataFlowFacts(guide.dataFlow).map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
      </Part>

      <Part id={`${idPrefix}-limits`} title={copy.limits}>
        <p className={TEXT}>{guide.statusNote}</p>
      </Part>

      <Part id={`${idPrefix}-next`} title={copy.documentation}>
        <ul className="space-y-4">
          <li className={TEXT}>
            <GuideLink href={guide.documentation.href} locale={locale}>
              {guide.documentation.label}
            </GuideLink>
          </li>
          {guide.relatedLearning.map((related) => (
            <li key={related.href} className={TEXT}>
              <GuideLink href={related.href} locale={locale}>
                {related.title}
              </GuideLink>
              <p className="mt-0.5">{related.description}</p>
            </li>
          ))}
        </ul>
      </Part>
    </div>
  );
}

/**
 * The data-flow statement split into its sentences and semicolon clauses,
 * one fact per list item. A period inside a token ("127.0.0.1",
 * "DEPLOY.md") is no break: a sentence ends at a period followed by a space
 * and a capital.
 */
export function dataFlowFacts(text: string): readonly string[] {
  return text
    .split(/(?<=\.)\s+(?=\p{Lu})|;\s+/u)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const sentence = part.charAt(0).toLocaleUpperCase() + part.slice(1);
      return /[.!?)]$/.test(sentence) ? sentence : `${sentence}.`;
    });
}
