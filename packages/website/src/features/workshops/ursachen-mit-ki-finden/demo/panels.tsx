"use client";

import { useState } from "react";
import { GlasButton, GlasChip } from "@/features/workshops/demos/components/glas";
import type { W07Copy } from "@/features/workshops/ursachen-mit-ki-finden/case/copy";
import type { Model, StratumId, SuspectId } from "@/features/workshops/ursachen-mit-ki-finden/case/model";
import { SUSPECTS } from "@/features/workshops/ursachen-mit-ki-finden/case/model";
import { shareFor, suspectSlots } from "./claim";
import type { Fmt } from "./fmt";
import { GlyphIcon, STRATUM_GLYPHS } from "./glyphs";
import { STRATUM_ORDER } from "./geometry";

/** The HTML next to the drawing: the core sample, the readouts, the own beat and the take-home. */

export interface Base {
  readonly model: Model;
  readonly copy: W07Copy;
  readonly fmt: Fmt;
}

export function CopyAction({ text, label, done }: { readonly text: string; readonly label: string; readonly done: string }) {
  const [copied, setCopied] = useState<string | null>(null);
  const shown = copied === text;
  return (
    <GlasButton
      variant="fill"
      size="compact"
      icon={shown ? "check" : "copy"}
      data-w07-copy=""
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

/** Scene 3: one core sample. Its verdict word is plain text; only the supported suspect gets the root colour. */
export function CoreSample({ model, copy, fmt, suspect, threshold }: Base & { readonly suspect: SuspectId; readonly threshold: number | null; }) {
  const h = copy.bohren;
  const s = h.suspects[suspect];
  const slots = suspectSlots(model, fmt, suspect);
  const verdict = model.drill[suspect].verdict;
  const stratum = SUSPECTS.find((entry) => entry.id === suspect)?.stratum as StratumId;
  const share = shareFor(model, suspect);
  const own = threshold !== null && threshold >= 0 && (suspect === "meta" || suspect === "payment" || suspect === "delivery");
  return (
    <section className="w07-core-card" data-w07-core={suspect} data-verdict={verdict} aria-live="polite">
      <header>
        <GlyphIcon id={STRATUM_GLYPHS[stratum][0] as never} size={20} />
        <h3>{fmt.t(s.title, slots)}</h3>
      </header>
      <p className="w07-label">{h.testLabel}</p>
      <p>{s.test}</p>
      <p className="w07-label">{h.verdictLabel}</p>
      <p className="w07-verdict" data-verdict={verdict}>
        <b>{copy.verdicts[verdict]}</b> {fmt.t(s.result, slots)}
      </p>
      {own ? <p className="w07-own-check">{fmt.t(share >= (threshold as number) ? h.held : h.failed, { share, n: threshold as number })}</p> : null}
    </section>
  );
}

export function DrillIdle({ copy, layer }: { readonly copy: W07Copy; readonly layer: StratumId | null }) {
  const text = layer === "shop" || layer === "support" ? copy.bohren.noSuspect[layer] : copy.bohren.captionStart[1];
  return (
    <section className="w07-core-card is-idle" data-w07-core="idle">
      <p>{text}</p>
    </section>
  );
}

/** Scene 4: the readout under the drawing while the courier row slides. */
export function JoinReadout({ model, copy, fmt, at, snapped }: Base & { readonly at: number; readonly snapped: boolean }) {
  const { facts, series } = model;
  const rows = model.courier.filter((row) => row.country === "DE" && row.band === "over_2kg");
  const day = series.days[at] as string;
  const valid = rows.find((row) => row.from <= day && (row.to === "" || row.to >= day));
  return (
    <dl className="w07-readout" data-w07-readout="" data-snapped={snapped ? "" : undefined}>
      <div>
        <dt>{copy.join.rowLabel}</dt>
        <dd>{`${fmt.date(day)}  ${valid ? fmt.t(copy.join.rowLine, { service: valid.service, days: fmt.days(valid.daysMin, valid.daysMax) }) : ""}`}</dd>
      </div>
      {snapped ? (
        <>
          <div>
            <dt>{copy.join.heavy}</dt>
            <dd>{fmt.t(copy.join.reading, { before: fmt.num(facts.deHeavyBase, 1), after: fmt.num(facts.deHeavyAfter, 1) })}</dd>
          </div>
          <div>
            <dt>{copy.join.pass}</dt>
            <dd>{fmt.t(copy.join.reading, { before: `${fmt.num(facts.shipPassBase, 1)} %`, after: `${fmt.num(facts.shipPassAfter, 1)} %` })}</dd>
          </div>
        </>
      ) : null}
    </dl>
  );
}

/** Scene 6: two sources and one change; nothing but the choice is kept, and nothing leaves the page. */
export function OwnPanel({ copy, fmt, sources, change, onSource, onChange }: Pick<Base, "copy" | "fmt"> & { readonly sources: readonly StratumId[]; readonly change: number | null; readonly onSource: (id: StratumId) => void; readonly onChange: (index: number) => void }) {
  const o = copy.own;
  const ready = sources.length === 2 && change !== null;
  const line = ready ? fmt.t(o.line, { a: copy.strata[sources[0] as StratumId], b: copy.strata[sources[1] as StratumId], c: o.changes[change as number] as string }) : o.lineEmpty;
  return (
    <section className="w07-own" data-w07-own="">
      <p className="w07-label">{o.sources}</p>
      <div className="w07-picks" role="group" aria-label={o.sources}>
        {STRATUM_ORDER.map((id) => (
          <GlasChip key={id} kind="filter" selected={sources.includes(id)} onClick={() => onSource(id)} icon={undefined}>
            {copy.strata[id]}
          </GlasChip>
        ))}
      </div>
      <p className="w07-label">{o.change}</p>
      <div className="w07-picks" role="group" aria-label={o.change}>
        {o.changes.map((name, index) => (
          <GlasChip key={name} kind="filter" selected={change === index} onClick={() => onChange(index)}>
            {name}
          </GlasChip>
        ))}
      </div>
      <p className="w07-count" data-w07-count="">
        {fmt.t(o.counts, { sources: sources.length, change: change === null ? 0 : 1 })}
      </p>
      <p className="w07-line" data-ready={ready ? "" : undefined} data-w07-line="">
        {line}
      </p>
      <p className="w07-actions">{ready ? <CopyAction text={line} label={o.copy} done={o.copied} /> : null}</p>
      <p className="w07-note-line">{o.note}</p>
    </section>
  );
}
