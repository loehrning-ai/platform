"use client";

import type { ReactNode } from "react";
import { SITE_BUTTON_QUIET, SITE_H2, SITE_H3 } from "@/components/site/classes";
import { CommandBlock } from "@/features/open-source/components/command-block";
import { CommandCopyButton } from "@/features/open-source/components/command-copy-button";
import type { Locale } from "@/lib/i18n/locale";
import { CV_LIVE_COPY } from "@/features/open-source/lib/cv-live/copy";
import type { CvLiveState } from "@/features/open-source/lib/cv-live/live-data";
import { CV_LIVE_COMMAND } from "@/features/open-source/lib/cv-live/pin";

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/yaml" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const TEXT = "max-w-[60ch] text-pretty text-[1.0625rem] leading-relaxed";

function Row({
  title,
  children,
}: {
  readonly title: string;
  readonly children: ReactNode;
}) {
  return (
    <div className="grid gap-x-16 gap-y-3 border-t border-foreground py-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-9">
      <h3 className={SITE_H3}>{title}</h3>
      <div className="min-w-0 space-y-4">{children}</div>
    </div>
  );
}

/** A sentence of the copy; `backticks` mark a command inside it. */
function Sentence({ text }: { readonly text: string }) {
  return (
    <p className={TEXT}>
      {text.split("`").map((part, index) =>
        index % 2 ? (
          <code key={index} className="font-mono text-[0.9375rem] [overflow-wrap:anywhere]">
            {part}
          </code>
        ) : (
          part
        ),
      )}
    </p>
  );
}

/** What a visitor takes along: PDF, cv.yaml, build command, text for Claude. */
export function CvLiveTakeHome({
  locale,
  state,
  yaml,
}: {
  readonly locale: Locale;
  readonly state: CvLiveState;
  readonly yaml: string;
}) {
  const copy = CV_LIVE_COPY[locale];
  const pdfName = state.pdf?.href.split("/").at(-1) ?? "";

  return (
    <section aria-labelledby="cv-live-take-home" data-cv-take-home="">
      <h2 id="cv-live-take-home" className={SITE_H2}>
        {copy.takeHome}
      </h2>
      <p className="mt-5 max-w-[56ch] text-lg leading-relaxed">{copy.takeHomeLead}</p>
      <div className="mt-8 border-b border-foreground lg:mt-10">
        <Row title={copy.pdfTitle}>
          {state.pdf ? (
            <>
              <p className={`${TEXT} break-words`}>
                {copy.pdfFile(pdfName, Math.round(state.pdf.sizeBytes / 1024))}
              </p>
              <a href={state.pdf.href} download className={SITE_BUTTON_QUIET} data-cv-pdf="">
                {copy.pdfButton}
              </a>
            </>
          ) : (
            <p className={TEXT}>{state.exitCode === 1 ? copy.noPdf : copy.pdfMissing}</p>
          )}
        </Row>
        <Row title={copy.yamlTitle}>
          <p className={TEXT}>{copy.yamlDetail}</p>
          <button
            type="button"
            className={SITE_BUTTON_QUIET}
            data-cv-yaml=""
            onClick={() => download("cv.yaml", yaml)}
          >
            {copy.yamlButton}
          </button>
        </Row>
        <Row title={copy.promptTitle}>
          <p className={TEXT}>{copy.promptDetail}</p>
          <div className="flow-root rounded-md border border-border p-2">
            <CommandCopyButton
              command={copy.prompt}
              label={copy.promptLabel}
              locale={locale}
              className="float-right ml-3"
            />
            <p className="px-2 py-2 text-[1.0625rem] leading-relaxed">{copy.prompt}</p>
          </div>
        </Row>
        <Row title={copy.cliTitle}>
          {copy.cliDetail.map((text) => (
            <Sentence key={text} text={text} />
          ))}
          <CommandBlock command={CV_LIVE_COMMAND} label={copy.cliLabel} locale={locale} />
        </Row>
      </div>
    </section>
  );
}
