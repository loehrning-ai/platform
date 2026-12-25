import type { W07Copy } from "@/features/workshops/ursachen-mit-ki-finden/case/copy";
import type { Model, StratumId, SuspectId } from "@/features/workshops/ursachen-mit-ki-finden/case/model";
import { SUSPECTS } from "@/features/workshops/ursachen-mit-ki-finden/case/model";
import type { Fmt } from "./fmt";
import { AXIS_Y, BAND_H, bandMid, bandTop, dayX, linePath, PLOT_LEFT, PLOT_RIGHT, scaleY, stepPath, STRATUM_ORDER, TERRAIN_BASE, TERRAIN_TOP, levels } from "./geometry";

/**
 * What each scene draws over the section: marks in the viewBox of section.tsx. They never carry a row of
 * the kit, only counts and dates computed from it. The accent class w07-root is used for the cause only.
 */

interface Base {
  readonly model: Model;
  readonly copy: W07Copy;
  readonly fmt: Fmt;
}

const indexOf = (model: Model, iso: string): number => model.series.days.indexOf(iso);
const maxOf = (values: readonly number[]): number => values.reduce((max, value) => Math.max(max, value), 0);

/** The root: from a point on the terrain down to a point in a layer, with two side roots. Drawn as one path. */
export function rootPath(x: number, top: number, bottom: number): string {
  const mid = top + (bottom - top) * 0.55;
  return `M${x} ${top}C${x} ${mid - 20} ${x - 3} ${mid} ${x} ${bottom}M${x} ${mid - 20}C${x - 14} ${mid - 8} ${x - 22} ${mid} ${x - 30} ${mid + 18}M${x} ${mid + 30}C${x + 14} ${mid + 36} ${x + 24} ${mid + 48} ${x + 34} ${mid + 70}`;
}

/**
 * Scene 1: a pointer shortcut over the layers. The chips under the drawing are the real control (44 px,
 * focusable, named), so the rows are hidden from assistive tech, and w07.css lets them take the pointer
 * only where a row is tall enough to hit (1024 px and wider).
 */
export function PickOverlay({ onPick }: { readonly onPick: (id: StratumId) => void }) {
  return (
    <g data-w07-picks="" aria-hidden="true">
      {STRATUM_ORDER.map((id) => (
        <rect
          key={id}
          className="w07-hit"
          x={PLOT_LEFT}
          y={bandTop(id)}
          width={PLOT_RIGHT - PLOT_LEFT}
          height={BAND_H}
          data-pick={id}
          onClick={() => onPick(id)}
        />
      ))}
    </g>
  );
}

/** Scene 2: the first low day, the drop, the log pins and the missing courier entry. */
export function TimeOverlay({ model, copy, fmt, pins }: Base & { readonly pins: number }) {
  const { series, facts } = model;
  const count = series.days.length;
  const low = indexOf(model, facts.firstLowDay);
  const deploy = indexOf(model, facts.deployDate);
  const boundary = indexOf(model, facts.boundary);
  const x = (day: number) => dayX(day, count);
  return (
    <g data-w07-time="" style={{ opacity: pins }}>
      <text className="w07-note" x={x(low) - 6} y={TERRAIN_TOP + 2} textAnchor="end">
        {`${copy.zeit.lowLabel} ${fmt.date(facts.firstLowDay)}`}
      </text>
      <text className="w07-note w07-note-n" x={x(low) + 8} y={TERRAIN_TOP + 22}>
        {fmt.t(copy.zeit.dropLabel, { drop: fmt.signed(-facts.deDropPct, 0) })}
      </text>
      <path className="w07-s w07-leader" d={`M${x(boundary)} ${bandTop("courier") + BAND_H}V${AXIS_Y - 14}`} />
      <text className="w07-note w07-note-aux" x={x(boundary) - 4} y={AXIS_Y - 6} textAnchor="end">
        {copy.zeit.noCourier}
      </text>
      <text className="w07-note w07-note-aux" x={x(deploy) + 5} y={AXIS_Y - 6}>
        {fmt.t(copy.zeit.pinLabel, { date: fmt.date(facts.deployDate) })}
      </text>
    </g>
  );
}

export const suspectDay = (model: Model, id: SuspectId): number => {
  const { facts } = model;
  const iso = { deploy: facts.deployDate, meta: facts.metaDate, payment: facts.paymentDate, goods_demand: facts.firstLowDay, delivery: facts.boundary }[id];
  return indexOf(model, iso);
};

/** Scene 3: the borehole of the picked suspect from the terrain down to its layer, and its core sample. */
export function DrillOverlay({ model, suspect, drilled }: Pick<Base, "model"> & { readonly suspect: SuspectId | null; readonly drilled: ReadonlySet<SuspectId> }) {
  const count = model.series.days.length;
  return (
    <g data-w07-drill="">
      {SUSPECTS.filter((entry) => drilled.has(entry.id) || entry.id === suspect).map((entry) => {
        const x = dayX(suspectDay(model, entry.id), count);
        const bottom = bandMid(entry.stratum);
        const active = entry.id === suspect;
        return (
          <g key={entry.id} className={active ? "w07-hole is-active" : "w07-hole"} data-hole={entry.id} data-active={active ? "" : undefined}>
            <path className="w07-s w07-hole-line" d={`M${x} ${TERRAIN_BASE}V${bottom}`} pathLength={1} />
            <rect className="w07-core" x={x - 5} y={bottom - 11} width={10} height={22} rx={3} fill={`url(#w07-h-${entry.stratum})`} />
          </g>
        );
      })}
    </g>
  );
}

/**
 * Width of one monospace character in viewBox units at the phone's label size (24px, 0.6 em). A label that
 * would run past the plot's right edge is drawn to the left of its line instead, so no phone clips it.
 */
const NOTE_CHAR = 14.4;
const runsOut = (x: number, text: string): boolean => x + 8 + text.length * NOTE_CHAR > PLOT_RIGHT;

/** The levels of Germany's heavy parcels around a day, and the step line the join compares. */
export function JoinOverlay({ model, copy, fmt, at, snapped }: Base & { readonly at: number; readonly snapped: boolean }) {
  const { series } = model;
  const count = series.days.length;
  const heavy = series.orders.DE.heavy;
  const max = Math.ceil(maxOf(series.orders.DE.total) * 1.1);
  const y = (value: number) => scaleY(value, 0, max, TERRAIN_TOP + 6, TERRAIN_BASE - 2);
  const level = levels(heavy, at);
  const x = dayX(at, count);
  const from = Math.max(0, at - 28);
  const reading = fmt.t(copy.join.reading, { before: fmt.num(level.before, 1), after: fmt.num(level.after, 1) });
  const flip = runsOut(x, reading);
  return (
    <g data-w07-join="" data-snapped={snapped ? "" : undefined}>
      <path className="w07-s w07-heavy" d={linePath(heavy, y)} />
      <path className="w07-s w07-step" d={stepPath(level.before, level.after, at, count, y, from)} />
      <path className="w07-s w07-rowline" d={`M${x} ${TERRAIN_TOP}V${bandTop("courier") + BAND_H}`} />
      <rect className="w07-row" x={x - 3} y={bandTop("courier") + 2} width={6} height={BAND_H - 4} />
      <text className="w07-note" x={flip ? x - 8 : x + 8} y={TERRAIN_TOP + 12} textAnchor={flip ? "end" : "start"}>
        {reading}
      </text>
      {snapped ? <path className="w07-root" d={rootPath(x, TERRAIN_BASE - 4, bandMid("courier"))} pathLength={1} data-w07-root="" /> : null}
    </g>
  );
}

/** Scene 5: the Austria seal, the prediction and (after the seal opens) what happened. */
export function AustriaOverlay({ model, copy, fmt, guess, open }: Base & { readonly guess: number; readonly open: boolean }) {
  const { series, facts } = model;
  const count = series.days.length;
  const truth = indexOf(model, facts.atFrom);
  const max = Math.ceil(maxOf(series.orders.AT.total) * 1.1);
  const y = (value: number) => scaleY(value, 0, max, TERRAIN_TOP + 6, TERRAIN_BASE - 2);
  const gx = dayX(guess, count);
  const predicted = `${copy.austria.predicted} ${fmt.date(series.days[guess] as string)}`;
  const flip = runsOut(gx, predicted);
  return (
    <g data-w07-austria="" data-open={open ? "" : undefined}>
      {open ? (
        <>
          <path className="w07-s w07-heavy" d={linePath(series.orders.AT.heavy, y)} />
          <path className="w07-root" d={rootPath(dayX(truth, count), TERRAIN_BASE - 4, bandMid("courier"))} pathLength={1} data-w07-root="" />
        </>
      ) : (
        <g className="w07-seal">
          <rect x={PLOT_LEFT} y={TERRAIN_TOP} width={PLOT_RIGHT - PLOT_LEFT} height={TERRAIN_BASE - TERRAIN_TOP} />
          <text className="w07-note" x={(PLOT_LEFT + PLOT_RIGHT) / 2} y={(TERRAIN_TOP + TERRAIN_BASE) / 2 + 4} textAnchor="middle">
            {copy.austria.sealed}
          </text>
        </g>
      )}
      <path className="w07-s w07-guess" d={`M${gx} ${TERRAIN_TOP}V${bandTop("courier") + BAND_H}`} />
      <text className="w07-note" x={flip ? gx - 8 : gx + 8} y={bandTop("courier") - 6} textAnchor={flip ? "end" : "start"}>
        {predicted}
      </text>
    </g>
  );
}
