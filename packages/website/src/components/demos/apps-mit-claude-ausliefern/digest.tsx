"use client";

import { useState } from "react";
import { GlasButton, GlasChip } from "@/components/demos/glas";
import { ownSheet, type OwnCounts } from "@/lib/demo-cases/apps-mit-claude-ausliefern/model";
import type { Base } from "./scenes";

export interface TakeFiles {
  readonly kit: { readonly href: string; readonly download: string; readonly size: string };
  readonly skill: { readonly href: string; readonly download: string; readonly size: string };
  readonly shown: readonly string[];
}

export function CopyAction({ text, label, done }: { readonly text: string; readonly label: string; readonly done: string }) {
  const [copied, setCopied] = useState<string | null>(null);
  const shown = copied === text;
  return (
    <GlasButton
      variant="fill"
      size="compact"
      icon={shown ? "check" : "copy"}
      data-w08-copy=""
      onClick={() => {
        navigator.clipboard?.writeText(text).then(
          () => setCopied(text),
          () => setCopied(null),
        );
      }}
    >
      {shown ? done : label}
    </GlasButton>
  );
}

/** The sheet of the visitor's counts as plain text: numbers only, never a name. */
export function sheetText({ copy, fmt }: Pick<Base, "copy" | "fmt">, counts: OwnCounts): string {
  const sheet = ownSheet(counts);
  const l = copy.own.lines;
  return [
    copy.digest.sheetHeading,
    fmt.t(l.services, { n: sheet.services }),
    fmt.t(l.promotions, { n: sheet.promotions }),
    fmt.t(l.migrations, { n: sheet.migrations }),
    fmt.t(l.silence, { n: sheet.silenceAlerts }),
    fmt.t(l.paths, { n: sheet.pathChecks }),
  ].join("\n");
}

/** The take-home rows: kit, skill, instructions, the step 1 prompt, the prompt for the own app, the sheet. */
export function TakeHome({ model, copy, fmt, files, counts }: Base & { readonly files: TakeFiles; readonly counts: OwnCounts }) {
  const d = copy.digest;
  const row = (id: keyof typeof d.rows, action: React.ReactNode, values: Readonly<Record<string, string | number>> = {}) => (
    <li key={id} data-w08-take={id}>
      <span className="w08-take-text">{fmt.t(d.rows[id].line, values)}</span>
      {action}
    </li>
  );
  return (
    <section className="w08-take" id="mitnehmen" data-w08-takehome="">
      <h3>{d.takeTitle}</h3>
      <p>{d.takeLead}</p>
      <ul>
        {row(
          "kit",
          <GlasButton variant="prominent" size="compact" icon="download" href={files.kit.href} download={files.kit.download}>
            {fmt.t(d.rows.kit.button, { size: files.kit.size })}
          </GlasButton>,
          { n: model.facts.fileCount },
        )}
        {row(
          "skill",
          <GlasButton variant="fill" size="compact" icon="download" href={files.skill.href} download={files.skill.download}>
            {fmt.t(d.rows.skill.button, { size: files.skill.size })}
          </GlasButton>,
        )}
        {row("instructions", <CopyAction text={model.instructions} label={d.rows.instructions.button} done={d.copied} />)}
        {row("prompt", <CopyAction text={model.prompts.step1} label={d.rows.prompt.button} done={d.copied} />)}
        {row("own", <CopyAction text={model.prompts.ownApp} label={d.rows.own.button} done={d.copied} />)}
        {row("sheet", <CopyAction text={sheetText({ copy, fmt }, counts)} label={d.rows.sheet.button} done={d.copied} />)}
      </ul>
      <p className="w08-chips">
        {files.shown.map((name) => (
          <GlasChip key={name} kind="file">
            {name}
          </GlasChip>
        ))}
      </p>
    </section>
  );
}

/** Shown while no take is accepted: the window of the recording is empty, and no answer is ever written by hand. */
export function NotRecorded({ copy }: Pick<Base, "copy">) {
  return (
    <section className="w08-norec" data-w08-norecorded="" aria-label={copy.claude.title}>
      <h3>{copy.claude.title}</h3>
      <p>{copy.claude.lead}</p>
      <p className="w08-norec-state">
        <b>{copy.claude.none}</b> {copy.claude.noneNote}
      </p>
    </section>
  );
}
