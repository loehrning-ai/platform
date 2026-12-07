"use client";

import { useState, type ReactNode } from "react";
import { GlasButton, GlasChip } from "@/components/demos/glas";
import { ownSheet, type OwnApp } from "@/lib/demo-cases/betrieb-kosten-stilllegung/model";
import { sheetLines } from "./scenes-close";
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
      data-w09-copy=""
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
export function sheetText({ copy, fmt }: Pick<Base, "copy" | "fmt">, apps: readonly OwnApp[]): string {
  const sheet = ownSheet(apps);
  const lines = sheetLines({ copy, fmt }, apps).map((line) => line.text);
  const first = sheet.first === null ? [] : [fmt.t(copy.own.first, { n: sheet.first + 1 })];
  return [copy.digest.sheetHeading, ...(lines.length > 0 ? lines : [copy.own.empty]), ...first].join("\n");
}

/** The take-home rows: kit, skill, instructions, the step 1 prompt, the prompt for the own apps, the sheet. */
export function TakeHome({ model, copy, fmt, files, apps }: Base & { readonly files: TakeFiles; readonly apps: readonly OwnApp[] }) {
  const d = copy.digest;
  const row = (id: keyof typeof d.rows, action: ReactNode, values: Readonly<Record<string, string | number>> = {}) => (
    <li key={id} data-w09-take={id}>
      <span className="w09-take-text">{fmt.t(d.rows[id].line, values)}</span>
      {action}
    </li>
  );
  return (
    <section className="w09-take" id="mitnehmen" data-w09-takehome="">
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
        {row("own", <CopyAction text={model.prompts.ownApps} label={d.rows.own.button} done={d.copied} />)}
        {row("sheet", <CopyAction text={sheetText({ copy, fmt }, apps)} label={d.rows.sheet.button} done={d.copied} />)}
      </ul>
      <p className="w09-chips">
        {files.shown.map((name) => (
          <GlasChip key={name} kind="file">
            {name}
          </GlasChip>
        ))}
      </p>
    </section>
  );
}
