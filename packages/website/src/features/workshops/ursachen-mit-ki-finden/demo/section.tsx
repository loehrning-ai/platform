import { Fragment, useMemo, type ReactNode } from "react";
import type { W07Copy } from "@/features/workshops/ursachen-mit-ki-finden/case/copy";
import type { Model, StratumId } from "@/features/workshops/ursachen-mit-ki-finden/case/model";
import type { Fmt } from "./fmt";
import { areaPath, AXIS_Y, BAND_H, bandMid, bandTop, dayX, linePath, partShare, PLOT_LEFT, PLOT_RIGHT, scaleY, STRATUM_ORDER, TERRAIN_BASE, TERRAIN_TOP, VIEW_H, VIEW_W } from "./geometry";
import { GlyphMark, STRATUM_GLYPHS } from "./glyphs";

/**
 * The section drawing: a cut through the shop's data. The terrain on top is what everyone looks at (the
 * order line of one country), the eight bands under it are the layers, one per source, all on the same
 * time axis. Each band draws what its source can show; scenes put their own marks over it as children, in
 * the same viewBox coordinates. Hatches are the layer's own, so the layers differ by pattern, not by colour.
 */

const HATCHES: Readonly<Record<StratumId, string>> = {
  ads: "M0 8L8 0",
  web: "M0 4H8M4 0V8",
  shop: "M1 1h1M5 5h1",
  stock: "M0 4H8M2 0V4M6 4V8",
  pay: "M0 5Q2 1 4 5T8 5",
  courier: "M0 0L8 8",
  support: "M2 2h1M6 6h1",
  log: "M0 4H8",
};

const maxOf = (values: readonly number[]): number => values.reduce((max, value) => Math.max(max, value), 0);

export interface SectionProps {
  readonly model: Model;
  readonly copy: W07Copy;
  readonly fmt: Fmt;
  /** 0 to 1: how far the layers have filled in and their row counts have run up. */
  readonly fill?: number;
  readonly pick?: StratumId | null;
  readonly dim?: readonly StratumId[];
  readonly terrain?: "de" | "at";
  /** Draw the first low day as a dashed line down through every layer. */
  readonly lowDay?: boolean;
  /** Layers whose series the scene draws itself. */
  readonly skip?: readonly StratumId[];
  /** Morning briefing: only the days before this index carry data (the morning knows nothing later). */
  readonly until?: number;
  /** Morning briefing: layers whose export is missing, drawn as an empty dashed slot. */
  readonly missing?: readonly StratumId[];
  /** Morning briefing: a word under a layer's name instead of its row count (its data health). */
  readonly status?: Partial<Readonly<Record<StratumId, string>>>;
  /** Leave out the axis ticks (the morning strip sits there). */
  readonly noTicks?: boolean;
  readonly label: string;
  readonly children?: ReactNode;
  readonly className?: string;
}

function bandArt(model: Model, id: StratumId): ReactNode {
  const { series } = model;
  const top = bandTop(id) + 4;
  const bottom = bandTop(id) + BAND_H - 4;
  const count = series.days.length;
  const line = (values: readonly number[], max = maxOf(values), min = 0) => linePath(values, (value) => scaleY(value, min, max || 1, top, bottom));
  switch (id) {
    case "ads":
      return (
        <>
          <path className="w07-s" d={line(series.metaSpendDe)} />
          <path className="w07-s w07-s-2" d={line(series.googleSpendDe)} />
        </>
      );
    case "web":
      return <path className="w07-s" d={line(series.sessionsDe)} />;
    case "shop":
      return (
        <>
          <path className="w07-s w07-s-2" d={line(series.orders.DE.light, maxOf(series.orders.DE.light) * 1.1)} />
          <path className="w07-s" d={line(series.orders.DE.heavy, maxOf(series.orders.DE.heavy) * 1.1)} />
        </>
      );
    case "stock":
      return <path className="w07-s" d={line(series.outOfStock, Math.max(1, maxOf(series.outOfStock)))} />;
    case "pay":
      return <path className="w07-s" d={line(series.payFail, maxOf(series.payFail) * 1.1)} />;
    case "courier": {
      const rows = model.courier.filter((row) => row.band === "over_2kg");
      const lanes = ["DE", "AT", "NL"] as const;
      const index = new Map(series.days.map((day, at) => [day, at]));
      return (
        <>
          {rows.map((row) => {
            const lane = lanes.indexOf(row.country);
            const y = bandMid("courier") + (lane - 1) * 7;
            const from = Math.max(0, index.get(row.from) ?? 0);
            const to = row.to === "" ? count - 1 : Math.min(count - 1, index.get(row.to) ?? count - 1);
            const current = row.to === "";
            return (
              <Fragment key={row.id}>
                <path className={current ? "w07-s w07-lane-now" : "w07-s w07-lane"} d={`M${dayX(from, count)} ${y}H${dayX(to, count)}`} />
                {current && from > 0 ? <path className="w07-s" d={`M${dayX(from, count)} ${y - 4}V${y + 4}`} /> : null}
              </Fragment>
            );
          })}
        </>
      );
    }
    case "support":
      return <path className="w07-s" d={line(series.tickets, maxOf(series.tickets) * 1.1)} />;
    case "log": {
      const index = new Map(series.days.map((day, at) => [day, at]));
      return (
        <>
          {model.log.map((row) => {
            const at = index.get(row.date);
            if (at === undefined) return null;
            const x = dayX(at, count);
            return <path key={row.id} className="w07-s w07-pin" d={`M${x} ${top - 1}V${bottom + 1}`} />;
          })}
        </>
      );
    }
  }
}

/** The clip of the morning briefing: the drawing ends at yesterday's column. */
const UNTIL_CLIP = "w07-until";

export function Section({ model, copy, fmt, fill = 1, pick = null, dim = [], terrain = "de", lowDay = false, skip = [], until, missing = [], status, noTicks = false, label, children, className }: SectionProps) {
  const { series, facts } = model;
  const count = series.days.length;
  const country = terrain === "de" ? series.orders.DE.total : series.orders.AT.total;
  const art = useMemo(() => Object.fromEntries(STRATUM_ORDER.map((id) => [id, bandArt(model, id)])) as Record<StratumId, ReactNode>, [model]);
  const ridgeMax = Math.ceil(maxOf(country) * 1.1);
  const ridgeY = (value: number) => scaleY(value, 0, ridgeMax, TERRAIN_TOP + 6, TERRAIN_BASE - 2);
  const lowAt = series.days.indexOf(facts.firstLowDay);
  const axis = [0, series.days.indexOf("2026-10-01"), series.days.indexOf("2026-11-01"), count - 1];
  const clipped = until !== undefined;
  const clipRight = clipped ? dayX(Math.max(0, until - 1), count) + 1.5 : PLOT_RIGHT;
  const clip = clipped ? `url(#${UNTIL_CLIP})` : undefined;
  return (
    <svg className={className ? `w07-svg ${className}` : "w07-svg"} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label={label} data-w07-section="" data-terrain={terrain}>
      <defs>
        {STRATUM_ORDER.map((id) => (
          <pattern key={id} id={`w07-h-${id}`} width="8" height="8" patternUnits="userSpaceOnUse">
            <path className="w07-hatch" d={HATCHES[id]} />
          </pattern>
        ))}
        <pattern id="w07-h-terrain" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path className="w07-hatch" d="M0 0V6" />
        </pattern>
        {clipped ? (
          <clipPath id={UNTIL_CLIP}>
            <rect x={0} y={0} width={clipRight} height={VIEW_H} />
          </clipPath>
        ) : null}
      </defs>
      <g className="w07-terrain" data-w07-terrain="" clipPath={clip}>
        <path className="w07-area" d={areaPath(country, ridgeY, TERRAIN_BASE)} fill="url(#w07-h-terrain)" />
        <path className="w07-ridge" d={linePath(country, ridgeY)} />
        <path className="w07-base" d={`M${PLOT_LEFT} ${TERRAIN_BASE}H${PLOT_RIGHT}`} />
      </g>
      {STRATUM_ORDER.map((id, order) => {
        const share = partShare(fill, order, STRATUM_ORDER.length);
        const rows = Math.round(model.rows[id] * share);
        const glyphs = STRATUM_GLYPHS[id];
        const y = bandTop(id);
        return (
          <g
            key={id}
            className="w07-band"
            data-stratum={id}
            data-picked={pick === id ? "" : undefined}
            data-dim={dim.includes(id) ? "" : undefined}
            data-missing={missing.includes(id) ? "" : undefined}
            style={{ opacity: share === 0 ? 0 : 0.35 + 0.65 * share }}
          >
            <g className="w07-band-body" clipPath={clip}>
              <rect className="w07-band-face" x={PLOT_LEFT} y={y} width={PLOT_RIGHT - PLOT_LEFT} height={BAND_H} fill={`url(#w07-h-${id})`} />
              {skip.includes(id) ? null : art[id]}
            </g>
            <rect className="w07-band-edge" x={PLOT_LEFT} y={y} width={PLOT_RIGHT - PLOT_LEFT} height={BAND_H} />
            {glyphs.length === 2 ? (
              <>
                <GlyphMark id={glyphs[0] as never} x={2} y={y + 4} size={20} />
                <GlyphMark id={glyphs[1] as never} x={26} y={y + 4} size={20} />
              </>
            ) : (
              <GlyphMark id={glyphs[0] as never} x={14} y={y + 2} size={24} />
            )}
            <g className="w07-lbl">
              <rect className="w07-lbl-bg" x={PLOT_LEFT + 4} y={y + 3} width={118} height={BAND_H - 6} />
              <text className="w07-t" x={PLOT_LEFT + 9} y={y + 13}>
                {copy.strata[id]}
              </text>
              {status?.[id] !== undefined ? (
                <text className="w07-t w07-t-n" x={PLOT_LEFT + 9} y={y + 23} data-w07-status={id}>
                  {status[id]}
                </text>
              ) : (
                <text className="w07-t w07-t-n" x={PLOT_LEFT + 9} y={y + 23} data-count={model.rows[id]}>
                  {fmt.int(rows)} {copy.rowsUnit}
                </text>
              )}
            </g>
          </g>
        );
      })}
      {lowDay && lowAt >= 0 ? (
        <path className="w07-low" d={`M${dayX(lowAt, count)} ${TERRAIN_TOP}V${AXIS_Y - 6}`} data-w07-low="" />
      ) : null}
      <g className="w07-axis">
        {axis.map((day) => (
          <Fragment key={day}>
            {noTicks ? null : <path className="w07-tick" d={`M${dayX(day, count)} ${AXIS_Y - 6}V${AXIS_Y}`} />}
            <text className="w07-t w07-t-axis" x={dayX(day, count)} y={AXIS_Y + 9} textAnchor={day === 0 ? "start" : day === count - 1 ? "end" : "middle"}>
              {fmt.date(series.days[day] as string)}
            </text>
          </Fragment>
        ))}
      </g>
      {children}
    </svg>
  );
}
