"use client";

import { useRef, type PointerEvent } from "react";
import { GlasButton, GlasChip } from "@/components/demos/glas";
import type { W07Copy } from "@/lib/demo-cases/ursachen-mit-ki-finden/copy";
import type { Model, StratumId } from "@/lib/demo-cases/ursachen-mit-ki-finden/model";
import { STRATA } from "@/lib/demo-cases/ursachen-mit-ki-finden/model";
import type { Fmt } from "./fmt";
import { bandTop, BAND_H, dayX, PLOT_LEFT, PLOT_RIGHT, TERRAIN_TOP, VIEW_H, VIEW_W, xDay } from "./geometry";
import { healthLine, notesBefore, subjectLine, type MorningView, type TableStatus } from "./morning";
import { CopyAction } from "./panels";

/**
 * The morning check (scene 7): the stake's pen writes one stroke per morning along the foot of the section, the
 * layers carry data only up to yesterday, and the digest card beside it is the e-mail of that morning, counted
 * by morning.ts from the kit's rows. No accent here: a flag is a symptom, not the cause, so it is ink; an uncertain
 * flag is grey. The drawing takes a drag as a pointer shortcut; the slider under it is the real control.
 */

interface Base {
  readonly model: Model;
  readonly copy: W07Copy;
  readonly fmt: Fmt;
}

/** The strip sits on the axis line: strokes stand on STRIP_Y. */
export const STRIP_Y = 386;
const STROKE_CALM = 6;
const STROKE_FLAG = 14;
const RANK: Readonly<Record<TableStatus, number>> = { ok: 0, thin: 1, late: 2, missing: 3 };

/** The worst data health of each layer's tables, for the layer labels. */
export function strataStatus(view: MorningView): Readonly<Record<StratumId, TableStatus>> {
  const out = {} as Record<StratumId, TableStatus>;
  for (const stratum of STRATA) {
    const items = view.health.filter((item) => stratum.tables.includes(item.table));
    out[stratum.id] = items.reduce<TableStatus>((worst, item) => (RANK[item.status] > RANK[worst] ? item.status : worst), "ok");
  }
  return out;
}

export const segmentName = (copy: W07Copy, segment: { readonly country: string; readonly band: "heavy" | "light" }): string => `${segment.country} ${copy.digest.bands[segment.band]}`;

/** The marks over the section: one stroke per morning, the stake at today's morning, the envelope when it flags. */
export function MorningOverlay({
  model,
  views,
  at,
  written,
  from,
  to,
  onPick,
}: {
  readonly model: Model;
  readonly views: readonly MorningView[];
  readonly at: number;
  /** The last morning the pen has written so far (the beat's opening motion). */
  readonly written: number;
  readonly from: number;
  readonly to: number;
  readonly onPick: (at: number) => void;
}) {
  const count = model.series.days.length;
  const view = views[at - from];
  const flagged = (view?.flagged.length ?? 0) > 0;
  const unsure = (view?.unsure.length ?? 0) > 0;
  const deHeavy = view?.flagged.some((segment) => segment.country === "DE" && segment.band === "heavy") ?? false;
  const x = dayX(at, count);
  const drag = useRef<number | null>(null);
  const pick = (event: PointerEvent<SVGRectElement>) => {
    const svg = event.currentTarget.ownerSVGElement;
    const matrix = svg?.getScreenCTM();
    if (!svg || !matrix) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    onPick(Math.min(to, Math.max(from, xDay(point.x, count))));
  };
  const shop = bandTop("shop");
  return (
    <g data-w07-morning="" data-flagged={flagged ? "" : undefined} data-unsure={unsure ? "" : undefined}>
      {deHeavy ? (
        <rect
          className="w07-am-pair"
          x={dayX(at - 2, count) - 3}
          y={shop + 1}
          width={dayX(at - 1, count) - dayX(at - 2, count) + 6}
          height={BAND_H - 2}
          data-w07-pair=""
        />
      ) : null}
      <g className="w07-am-strip" data-w07-strip="">
        <path className="w07-am-base" d={`M${dayX(from, count)} ${STRIP_Y}H${dayX(to, count)}`} />
        {views.map((entry, step) => {
          const day = from + step;
          if (day > written) return null;
          const up = entry.flagged.length > 0;
          const top = STRIP_Y - (up ? STROKE_FLAG : STROKE_CALM);
          const state = entry.exit === model.morning.exit.calm ? "calm" : up ? (entry.unsure.length > 0 ? "unsure" : "flag") : "data";
          return (
            <g key={day} className="w07-am-mark" data-state={state} data-now={day === at ? "" : undefined}>
              <path d={`M${dayX(day, count)} ${STRIP_Y}V${top}`} />
              {up ? <rect x={dayX(day, count) - 2.5} y={top - 5} width={5} height={5} /> : null}
            </g>
          );
        })}
      </g>
      <g className="w07-am-stake" style={{ transform: `translateX(${x}px)` }} data-w07-stake="">
        <path className="w07-am-post" d={`M0 ${TERRAIN_TOP - 4}V${STRIP_Y + 4}`} />
        <path className="w07-am-pen" d={`M0 ${STRIP_Y + 6}l-4 -6h8Z`} />
        <g className="w07-am-env" data-up={flagged ? "" : undefined} data-unsure={unsure ? "" : undefined}>
          <rect x={-11} y={TERRAIN_TOP - 2} width={22} height={15} rx={1.5} />
          <path d={`M-11 ${TERRAIN_TOP - 2}l11 8 11-8`} />
        </g>
      </g>
      <rect
        className="w07-am-hit"
        x={PLOT_LEFT}
        y={0}
        width={PLOT_RIGHT - PLOT_LEFT}
        height={VIEW_H}
        aria-hidden="true"
        data-w07-scrub=""
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture?.(event.pointerId);
          drag.current = event.pointerId;
          pick(event);
        }}
        onPointerMove={(event) => {
          if (drag.current === event.pointerId) pick(event);
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      />
    </g>
  );
}

/** The slider's track spans the mornings' columns, so the thumb stands under the stake. */
export function sliderInset(model: Model, from: number, to: number): { readonly marginLeft: string; readonly marginRight: string } {
  const count = model.series.days.length;
  const share = (day: number) => (100 * dayX(day, count)) / VIEW_W;
  // Never past the drawing's edge: at the last morning the thumb may stand a few pixels left of the stake.
  return { marginLeft: `max(0px, calc(${share(from).toFixed(2)}% - 19px))`, marginRight: `max(0px, calc(${(100 - share(to)).toFixed(2)}% - 19px))` };
}

const pct = (value: number, usual: number): string => `${Math.round(usual === 0 ? 100 : (100 * value) / usual)}`;

/** The morning report: subject, data status first, the movement table, nearby and announced, the hand-off. */
export function MorningCard({ model, copy, fmt, view, open, onHandoff }: Base & { readonly view: MorningView; readonly open: boolean; readonly onHandoff: () => void }) {
  const m = copy.morning;
  const d = copy.digest;
  const { rules } = model.morning;
  const alarm = view.exit !== model.morning.exit.calm;
  const exitKind = view.exit === model.morning.exit.data ? "data" : view.exit === model.morning.exit.flagged ? "flagged" : "calm";
  const bad = view.health.filter((item) => item.status !== "ok");
  const missingTables = (["change_log", "courier_services"] as const).filter((table) => view.health.find((item) => item.table === table)?.present === false);
  const summary = view.noVerdict?.kind === "tables"
    ? fmt.t(m.noCountLine, { tables: view.noVerdict.tables.join(", ") })
    : view.noVerdict
      ? fmt.t(m.staleLine, { missing: view.noVerdict.missing, total: view.noVerdict.total })
      : view.flagged.length > 0
        ? fmt.t(m.flagged, { segments: fmt.t(view.flagged.length === 1 ? m.segments.one : m.segments.many, { n: view.flagged.length }), pct: rules.flagDayPct, short: rules.flagShort })
        : fmt.t(m.calm, { pct: rules.flagDayPct });
  const offset = (days: number) => (days === 0 ? m.sameDay : days > 0 ? fmt.t(m.daysAfter, { n: days }) : fmt.t(m.daysBefore, { n: -days }));
  return (
    <article className="w07-mail w07-am-card" data-w07-morning-card="" data-exit={exitKind} aria-label={subjectLine(view, m)}>
      <header>
        <p className="w07-mail-subject" data-w07-subject="">
          {subjectLine(view, m)}
        </p>
        <GlasChip kind="status">{fmt.t(m.exit[exitKind], { code: view.exit })}</GlasChip>
      </header>
      <p className="w07-am-health" data-w07-health="" data-bad={bad.length > 0 ? "" : undefined}>
        {healthLine(view, m)}
      </p>
      {bad.length > 0 ? (
        <ul className="w07-am-bad" data-w07-bad="">
          {bad.map((item) => (
            <li key={item.table}>
              <span>{m.tables[item.table] ?? item.table}</span>
              <b>{m.status[item.status]}</b>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="w07-mail-sum">{summary}</p>
      {view.unsure.length > 0 ? <p className="w07-am-unsure">{fmt.t(m.uncertainLine, { tables: view.unsure.join(", ") })}</p> : null}
      {view.segments.length > 0 ? (
        <table className="w07-moves w07-am-moves">
          <thead>
            <tr>
              <th scope="col" />
              <th scope="col">{d.dayBefore}</th>
              <th scope="col">{d.yesterday}</th>
              <th scope="col" />
            </tr>
          </thead>
          <tbody>
            {view.segments.map((segment) => {
              const unsure = segment.uncertain.length > 0;
              return (
                <tr key={`${segment.country}-${segment.band}`} data-flagged={segment.flagged && !unsure ? "" : undefined} data-unsure={unsure ? "" : undefined}>
                  <th scope="row">{segmentName(copy, segment)}</th>
                  <td>{`${segment.seen[0]} (${pct(segment.seen[0], segment.usual[0])} %)`}</td>
                  <td>{`${segment.seen[1]} (${pct(segment.seen[1], segment.usual[1])} %)`}</td>
                  <td>{segment.flagged ? (unsure ? m.uncertainWord : m.flagWord) : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : null}
      {view.flagged.length > 0 ? (
        <>
          <h4>{d.nearTitle}</h4>
          <ul className="w07-near" data-w07-near="">
            {missingTables.map((table) => (
              <li key={table} className="w07-am-gap">
                {fmt.t(m.nearMissing, { table })}
              </li>
            ))}
            {view.near.map((block) => (
              <li key={`${block.country}-${block.band}`}>
                {fmt.t(m.nearLow, { segment: segmentName(copy, block), date: fmt.date(block.firstLow) })}
                <ul>
                  {block.items.map((item) => (
                    <li key={`${item.kind}-${item.row.id}`}>
                      {item.kind === "courier"
                        ? fmt.t(d.courierLine, { date: fmt.date(item.date), service: item.row.service, days: fmt.days(item.row.daysMin, item.row.daysMax), cost: item.row.cost })
                        : fmt.t(d.changeLine, { date: fmt.date(item.date), text: item.row.text })}
                      <span className="w07-am-off">{offset(item.offset)}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {missingTables.includes("courier_services") || view.announced.length > 0 ? (
        <>
          <h4>{d.announcedTitle}</h4>
          <ul className="w07-near" data-w07-announced="">
            {missingTables.includes("courier_services") ? (
              <li className="w07-am-gap">{m.announcedMissing}</li>
            ) : (
              view.announced.map((row) => <li key={row.id}>{fmt.t(d.announcedLine, { country: row.country, service: row.service, date: fmt.date(row.from), days: fmt.days(row.daysMin, row.daysMax), cost: row.cost })}</li>)
            )}
          </ul>
        </>
      ) : null}
      <footer className="w07-am-foot">
        <GlasButton variant="fill" size="compact" icon="send" disabled={!alarm} onClick={onHandoff} aria-expanded={open} aria-controls="w07-handoff" data-w07-handoff-open="">
          {m.handoff}
        </GlasButton>
        {alarm ? null : <span className="w07-hint">{m.handoffQuiet}</span>}
      </footer>
    </article>
  );
}

/**
 * The hand-off: the kit's prompts/on-alert.md as the zip ships it, with the morning's digest, the file of known causes the
 * prompt reads first, and the notes before it (the same files SCHEDULING.md pipes to Claude).
 */
export function HandOff({ model, copy, view, onClose }: Omit<Base, "fmt"> & { readonly view: MorningView; readonly onClose: () => void }) {
  const m = copy.morning;
  const files = [`outbox/digest-${view.asOf}.eml`, "known-causes.md", ...notesBefore(model, view.asOf)];
  return (
    <section className="w07-handoff" id="w07-handoff" data-w07-handoff="" aria-label={`${m.handoffTitle}: prompts/on-alert.md`}>
      <header>
        <h3>
          {m.handoffTitle} <code>prompts/on-alert.md</code>
        </h3>
        <span className="w07-hint">{m.handoffFrom}</span>
      </header>
      <p className="w07-handoff-files">
        <span className="w07-label">{m.attached}</span>
        {files.map((file) => (
          <GlasChip key={file} kind="file">
            {file}
          </GlasChip>
        ))}
      </p>
      <pre className="w07-handoff-text" data-w07-prompt="">
        {model.morning.onAlert}
      </pre>
      <p className="w07-actions">
        <CopyAction text={model.morning.onAlert} label={m.copyPrompt} done={copy.digest.copied} />
        <GlasButton variant="plain" size="compact" onClick={onClose} data-w07-handoff-close="">
          {m.close}
        </GlasButton>
      </p>
      <p className="w07-hint">{m.handoffNote}</p>
    </section>
  );
}
