import type { ReactNode } from "react";
import { WorkshopMaterialLink } from "@/features/workshops/components/workshop-material-link";
import { workshopText } from "@/features/workshops/components/workshop-copy";
import {
  SITE_BUTTON,
  SITE_CONTAINER,
  SITE_H2,
  SITE_H3,
} from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type { WorkshopKitStep } from "@/features/workshops/catalog/workshop-kit";
import { workshopKitMaterial, type Workshop } from "@/features/workshops/catalog/workshops";
import { ClaudeKitSetup } from "./claude-kit-setup";
import { DETAIL_COPY } from "./detail-copy";
import { KIT_PAGE_COPY, kitLead } from "./kit-copy";
import { KIT_FACTS } from "./kit-facts";
import { KitSheet } from "./kit-sheet";
import { NUMBERED_ROW } from "./numbered-row";
import { WorkshopBand, workshopScene } from "./workshop-band";

interface Props {
  readonly workshop: Workshop;
  readonly locale: Locale;
}

const BODY = "text-[1.0625rem] leading-relaxed text-pretty";
const SECTION = "pt-20 lg:pt-28";
/** Heading left, content right: the kit page's one grid. */
const SPLIT = "grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]";

/** File names break after a hyphen, inside a word only as a last resort. */
function FileName({ name }: { readonly name: string }) {
  return name
    .split("-")
    .flatMap((part, index, parts) => (index < parts.length - 1 ? [`${part}-`, <wbr key={index} />] : [part]));
}

/**
 * The kit page of a workshop: the download, what is in the zip, how to set it
 * up at home, the steps one after the other and the kit's rules. Everything
 * stands open on the page. Generic: it renders whatever `workshop.kit` holds,
 * so the next workshop adds a kit block and no page code. The zip's path and
 * size come from the workshop's kit material, and the download goes through
 * WorkshopMaterialLink, so it is counted like every other material (workshop
 * and file kind only).
 */
export function KitPage({ workshop, locale }: Props) {
  const kit = workshop.kit;
  const material = workshopKitMaterial(workshop);
  if (!kit || !material) return null;

  const copy = KIT_PAGE_COPY[locale];
  const howTo = workshopText(workshop, locale).kitHowTo ?? kit.howTo;
  const files = KIT_FACTS[material.href]?.files;
  const start = kit.contents[0]?.name;
  const setup = kit.setup ?? [copy.unzip(kit.fileName), ...(start ? [copy.openStart(start)] : [])];

  return (
    <article
      data-plakat-page={workshopScene(workshop.slug).plakat}
      data-kit-page=""
      className="pb-20 lg:pb-28"
    >
      <WorkshopBand
        slug={workshop.slug}
        titleId="kit-title"
        title={kit.title}
        back={{
          href: localizeHref(`/workshops/${workshop.slug}`, locale),
          label: copy.backToWorkshop,
          aria: copy.backAria(workshop.title),
          nav: workshop.title,
        }}
        lead={kitLead(workshop, locale)}
      >
        <div id="download" data-kit-download="" className="mt-8 scroll-mt-24">
          <WorkshopMaterialLink workshopSlug={workshop.slug} material={material} className={SITE_BUTTON}>
            {copy.downloadAction}
          </WorkshopMaterialLink>
          <p className="mt-6 text-[1.0625rem] leading-relaxed">
            <span data-kit-filename="" className="font-mono text-[0.9375rem] [overflow-wrap:anywhere]">
              <FileName name={kit.fileName} />
            </span>
            <span className="block tabular-nums">
              {[material.sizeLabel?.replace(" ", "\u00a0"), files ? DETAIL_COPY[locale].material.files(files) : undefined]
                .filter(Boolean)
                .join(", ")}
              . {copy.free}
            </span>
          </p>
        </div>
      </WorkshopBand>

      <section aria-labelledby="kit-contents-heading" className={cx(SITE_CONTAINER, "pt-16 lg:pt-28")}>
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <h2 id="kit-contents-heading" className={SITE_H2}>
              {copy.insideHeading}
            </h2>
            <ul data-kit-contents="" className="mt-8 border-b border-border">
              {kit.contents.map((item) => (
                <li
                  key={item.name}
                  className="grid gap-x-8 gap-y-1 border-t border-border py-3.5 sm:grid-cols-[17rem_minmax(0,1fr)]"
                >
                  <span className="font-mono text-[0.9375rem] leading-relaxed [overflow-wrap:anywhere]">
                    <FileName name={item.name} />
                  </span>
                  <span className={BODY}>{item.description}</span>
                </li>
              ))}
            </ul>
          </div>
          <KitSheet slug={workshop.slug} locale={locale} className="self-start lg:sticky lg:top-28" />
        </div>
      </section>

      {workshop.slug === "esg-berichte-mit-ki" ? (
        <ClaudeKitSetup locale={locale} howTo={howTo} className={SECTION} />
      ) : (
        <section aria-labelledby="kit-home-heading" className={cx(SITE_CONTAINER, SECTION)}>
          <div className={SPLIT}>
            <div>
              <h2 id="kit-home-heading" className={SITE_H2}>
                {copy.homeHeading}
              </h2>
              <p className={cx(BODY, "mt-5 max-w-[46ch] text-muted-foreground")}>{howTo}</p>
            </div>
            <NumberedLines lines={setup} data-kit-setup-list="" />
          </div>
        </section>
      )}

      <section aria-labelledby="kit-steps-heading" className={cx(SITE_CONTAINER, SECTION)}>
        <h2 id="kit-steps-heading" className={SITE_H2}>
          {kit.stepsHeading}
        </h2>
        <ol data-kit-steps="" className="mt-8 lg:mt-10">
          {kit.steps.map((step) => (
            <li key={step.tag} data-kit-step="" className={cx(SPLIT, "gap-y-5 border-t border-foreground pt-5 pb-10")}>
              <h3 className={SITE_H3}>
                {step.tag}: {step.title}
              </h3>
              <Step step={step} workshop={workshop} locale={locale} />
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="kit-rules-heading" className={cx(SITE_CONTAINER, "pt-12 lg:pt-16")}>
        <div data-kit-rules="" className={SPLIT}>
          <h2 id="kit-rules-heading" className={SITE_H2}>
            {kit.rulesHeading}
          </h2>
          <NumberedLines lines={kit.rulesShort ?? kit.rules} />
        </div>
      </section>

      <footer className={cx(SITE_CONTAINER, "pt-16 lg:pt-24")}>
        <p className={cx(BODY, "border-t border-border pt-6 text-muted-foreground")}>{kit.fictionalNote}</p>
      </footer>
    </article>
  );
}

/** A numbered list with lines between its rows. */
function NumberedLines({
  lines,
  ...rest
}: {
  readonly lines: readonly string[];
  readonly "data-kit-setup-list"?: string;
}) {
  return (
    <ol {...rest} className="border-b border-border [counter-reset:line]">
      {lines.map((line) => (
        <li
          key={line}
          className={cx(
            BODY,
            NUMBERED_ROW,
            "border-t border-border py-4",
          )}
        >
          <span className="max-w-[62ch] [overflow-wrap:anywhere]">{line}</span>
        </li>
      ))}
    </ol>
  );
}

/**
 * What stands between a line and its result: nothing more than a space after
 * "=", ":" or an open sentence ("beginnt am"), an equals sign after a bare
 * sum, a comma otherwise.
 */
export function resultJoint(text: string): string {
  if (/(?:[=:]|\b(?:am|dem|on|from|the))$/.test(text)) return " ";
  return /^[\d\s.,+\u2212-]+$/.test(text) ? " = " : ", ";
}

/** What goes in, what happens, what comes out, and the kit's own hint. */
function Step({ step, workshop, locale }: Props & { readonly step: WorkshopKitStep }) {
  const copy = KIT_PAGE_COPY[locale];
  const labels = workshop.kit?.labels;
  // "Du rechnest …" names who acts; "Zählt die Monate …" needs its subject.
  const action = /^(Du|You|Claude)\b/.test(step.action) || labels?.action ? copy.actionLabel : copy.claudeLabel;
  return (
    <div>
      <dl className="grid gap-y-3">
        <Fact label={copy.inLabel}>{step.input}</Fact>
        <Fact label={action}>{step.action}</Fact>
        <Fact label={copy.outLabel}>{step.output}</Fact>
        {step.file ? (
          <Fact label={copy.fileLabel}>
            <span className="font-mono text-[0.9375rem] [overflow-wrap:anywhere]">{step.file}</span>
          </Fact>
        ) : null}
        {step.line ? (
          <Fact label={copy.resultLabel}>
            <span className="tabular-nums">
              {step.line.text}
              {resultJoint(step.line.text)}
              <strong>{step.line.result}</strong>
            </span>
          </Fact>
        ) : null}
        {step.segments ? (
          <Fact label={copy.resultLabel}>
            <span className="tabular-nums">
              {step.segments.map((segment) => `${segment.label}: ${segment.display ?? segment.value}`).join(", ")}
            </span>
          </Fact>
        ) : null}
      </dl>
      {step.note ? (
        <p className={cx(BODY, "mt-4 max-w-[62ch] text-muted-foreground")}>{step.note}</p>
      ) : null}
    </div>
  );
}

function Fact({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <div className="grid gap-x-6 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
      <dt className={cx(BODY, "font-bold")}>{label}</dt>
      <dd className={cx(BODY, "max-w-[56ch]")}>{children}</dd>
    </div>
  );
}
