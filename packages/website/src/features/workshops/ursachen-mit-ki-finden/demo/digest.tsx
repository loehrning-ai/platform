"use client";

import { GlasButton, GlasChip } from "@/features/workshops/demos/components/glas";
import { digestView } from "./claim";
import { healthLine, morningView } from "./morning";
import { CopyAction, type Base } from "./panels";

export interface TakeFiles {
  readonly kit: { readonly href: string; readonly download: string; readonly size: string };
  readonly skill: { readonly href: string; readonly download: string; readonly size: string };
  readonly shown: readonly string[];
}

const pct = (value: number): string => `${Math.round(value)}`;

/** An example briefing as a small section drawing: the movement table, what sits nearby, what is announced. */
export function DigestCard({ model, copy, fmt, asOf }: Base & { readonly asOf: string }) {
  const d = copy.digest;
  const view = digestView(model, asOf);
  const flagged = view.flagged;
  return (
    <article className="w07-mail" data-w07-mail="" aria-label={fmt.t(d.subject, { date: fmt.dateLong(asOf) })}>
      <header>
        <p className="w07-mail-subject">{fmt.t(d.subject, { date: fmt.dateLong(asOf) })}</p>
        <GlasChip kind="status">{d.invented}</GlasChip>
      </header>
      <p className="w07-am-health" data-w07-health="">
        {healthLine(morningView(model, model.series.days.indexOf(asOf)), copy.morning)}
      </p>
      <p className="w07-mail-sum">{fmt.t(d.summary, { segments: fmt.t(flagged.length === 1 ? copy.morning.segments.one : copy.morning.segments.many, { n: flagged.length }), pct: model.morning.rules.flagDayPct, short: model.morning.rules.flagShort })}</p>
      <h4>{d.tableTitle}</h4>
      <table className="w07-moves">
        <caption>{d.tableHint}</caption>
        <thead>
          <tr>
            <th scope="col" />
            <th scope="col">{d.dayBefore}</th>
            <th scope="col">{d.yesterday}</th>
          </tr>
        </thead>
        <tbody>
          {view.moves.map((move) => (
            <tr key={`${move.country}-${move.band}`} data-flagged={move.flagged ? "" : undefined}>
              <th scope="row">{`${move.country} ${d.bands[move.band]}`}</th>
              <td>{`${move.dayBefore} (${pct(move.pctBefore)} %)`}</td>
              <td>{`${move.yesterday} (${pct(move.pctYesterday)} %)`}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h4>{d.nearTitle}</h4>
      <p className="w07-hint">{d.nearHint}</p>
      <ul className="w07-near">
        {view.near.map((entry) =>
          entry.kind === "courier" ? (
            <li key={entry.row.id}>{fmt.t(d.courierLine, { date: fmt.dateLong(entry.date), service: entry.row.service, days: fmt.days(entry.row.daysMin, entry.row.daysMax), cost: entry.row.cost })}</li>
          ) : (
            <li key={entry.row.id}>{fmt.t(d.changeLine, { date: fmt.dateLong(entry.date), text: entry.row.text })}</li>
          ),
        )}
      </ul>
      <h4>{d.announcedTitle}</h4>
      <ul className="w07-near">
        {view.announced.map((row) => (
          <li key={row.id}>{fmt.t(d.announcedLine, { country: row.country, service: row.service, date: fmt.dateLong(row.from), days: fmt.days(row.daysMin, row.daysMax), cost: row.cost })}</li>
        ))}
      </ul>
      <p className="w07-mail-foot">{d.lastLine}</p>
      <p className="w07-mail-foot">{d.sentence}</p>
      <pre className="w07-handoff-text" data-w07-briefing="">
        {model.briefing}
      </pre>
    </article>
  );
}

/** The take-home rows: kit, skill, instructions, the step 4 prompt, the briefing sentence. */
export function TakeHome({ model, copy, fmt, files }: Base & { readonly files: TakeFiles }) {
  const d = copy.digest;
  const row = (id: keyof typeof d.rows, action: React.ReactNode) => (
    <li key={id} data-w07-take={id}>
      <span className="w07-take-text">{d.rows[id].line}</span>
      {action}
    </li>
  );
  return (
    <section className="w07-take" id="mitnehmen" data-w07-takehome="">
      <h3>{d.takeTitle}</h3>
      <p>{d.takeLead}</p>
      <ul>
        {row(
          "kit",
          <GlasButton variant="prominent" size="compact" icon="download" href={files.kit.href} download={files.kit.download}>
            {fmt.t(d.rows.kit.button, { size: files.kit.size })}
          </GlasButton>,
        )}
        {row(
          "skill",
          <GlasButton variant="fill" size="compact" icon="download" href={files.skill.href} download={files.skill.download}>
            {d.rows.skill.button}
          </GlasButton>,
        )}
        {row("instructions", <CopyAction text={model.instructions} label={d.rows.instructions.button} done={d.copied} />)}
        {row("prompt", <CopyAction text={model.prompts.step4} label={d.rows.prompt.button} done={d.copied} />)}
        {row("briefing", <CopyAction text={model.briefing} label={d.rows.briefing.button} done={d.copied} />)}
      </ul>
      <p className="w07-chips">
        {files.shown.map((name) => (
          <GlasChip key={name} kind="file">
            {name}
          </GlasChip>
        ))}
      </p>
    </section>
  );
}

export function NotRecorded({ copy }: Pick<Base, "copy">) {
  return (
    <section className="w07-norec" data-w07-norecorded="" aria-label={copy.claude.title}>
      <h3>{copy.claude.title}</h3>
      <p>{copy.claude.lead}</p>
      <p className="w07-norec-state">
        <b>{copy.claude.none}</b> {copy.claude.noneNote}
      </p>
    </section>
  );
}

