"use client";

import type { CSSProperties } from "react";
import { GlasChip } from "@/components/demos/glas";
import type { W09Copy } from "@/lib/demo-cases/betrieb-kosten-stilllegung/copy";
import type { AppCost, Model } from "@/lib/demo-cases/betrieb-kosten-stilllegung/model";
import type { Fmt } from "./fmt";

/** What every scene needs: the model, one language pack and the formatter. */
export interface Base {
  readonly model: Model;
  readonly copy: W09Copy;
  readonly fmt: Fmt;
}

export type Per = "active" | "account";

/** The share of an arrival: item `index` of `count` appears one after the other while the beat's progress runs 0 to 1. */
export const arrival = (progress: number, index: number, count: number): number => Math.min(1, Math.max(0, progress * count - index));

export const arrive = (share: number): CSSProperties => ({ opacity: share, transform: `translateY(${Math.round((1 - share) * 8)}px)` });

const noteOf = (copy: W09Copy, app: string): string => copy.apps[app]?.note ?? "";

/** Beat 1: the app cards with their accounts; the visitor picks the one they think costs most per active person. */
export function KostenStage({ model, copy, fmt, pick, onPick, locked, progress }: Base & { readonly pick: string | null; readonly onPick: (app: string) => void; readonly locked: boolean; readonly progress: number }) {
  const apps = [...model.costs].sort((a, b) => (a.app < b.app ? -1 : 1));
  return (
    <div className="w09-cards" role="group" aria-label={copy.kosten.group} data-w09-cards="kosten">
      {apps.map((row, index) => (
        <article key={row.app} className="w09-card" style={arrive(arrival(progress, index, apps.length))} data-w09-app={row.app} data-picked={pick === row.app ? "" : undefined}>
          <GlasChip
            kind="filter"
            selected={pick === row.app}
            onClick={() => {
              if (!locked) onPick(row.app);
            }}
            label={row.app}
          >
            {row.app}
          </GlasChip>
          <p className="w09-note">{noteOf(copy, row.app)}</p>
          <p className="w09-count">{fmt.t(copy.kosten.accounts, { n: fmt.int(row.accounts) })}</p>
        </article>
      ))}
    </div>
  );
}

const valueOf = (row: AppCost, per: Per): number | null => (per === "active" ? row.perActive : row.perAccount);

/** Beat 2: one bar per app, the cost per active person (or per account), fixed solid and variable dashed. */
export function RechnungStage({ model, copy, fmt, per, pick, progress }: Base & { readonly per: Per; readonly pick: string | null; readonly progress: number }) {
  const r = copy.rechnung;
  const rows = [...model.costs].sort((a, b) => (valueOf(b, per) ?? 0) - (valueOf(a, per) ?? 0) || (a.app < b.app ? -1 : 1));
  const top = Math.max(1, ...rows.map((row) => valueOf(row, per) ?? 0));
  const leader = rows[0]?.app;
  const t = model.totals;
  return (
    <div className="w09-bill" data-w09-bill={per}>
      <section className="w09-bars" aria-label={fmt.t(r.chartLabel, { month: fmt.month(model.facts.billMonth) })}>
        <h3>{fmt.t(r.chartLabel, { month: fmt.month(model.facts.billMonth) })}</h3>
        <ol>
          {rows.map((row, index) => {
            const value = valueOf(row, per);
            const share = arrival(progress, index, rows.length);
            const width = value === null ? 0 : (value / top) * 100 * share;
            const fixedShare = row.totalCents > 0 ? (row.fixedCents / row.totalCents) * 100 : 0;
            const flagged = per === "active" && row.app === leader;
            return (
              <li key={row.app} className="w09-bar-row" data-w09-bar={row.app}>
                <span className="w09-bar-name">
                  {row.app}
                  {pick === row.app ? <span className="w09-mine">{r.yours}</span> : null}
                </span>
                <span className="w09-bar-track" aria-hidden="true">
                  <span className="w09-bar" style={{ width: `${width}%` }} data-flag={flagged ? "" : undefined}>
                    <span className="w09-bar-fixed" style={{ width: `${fixedShare}%` }} />
                    <span className="w09-bar-var" style={{ width: `${100 - fixedShare}%` }} />
                  </span>
                </span>
                <span className="w09-bar-value" data-flag={flagged ? "" : undefined}>
                  {value === null ? r.noActive : fmt.t(copy.eur, { eur: fmt.eur(value) })}
                </span>
                <span className="w09-bar-meta">{fmt.t(r.activeOf, { active: fmt.int(row.active), accounts: fmt.int(row.accounts) })}</span>
              </li>
            );
          })}
        </ol>
        <p className="w09-legend" aria-hidden="true">
          <span className="w09-key w09-key-fixed" /> {r.fixed} <span className="w09-key w09-key-var" /> {r.variable}
        </p>
      </section>
      <section className="w09-sums" data-w09-sums="">
        <p>{fmt.t(r.totals, { fixed: fmt.eur(t.fixedCents), variable: fmt.eur(t.variableCents), bill: fmt.eur(t.billCents) })}</p>
        <p>{fmt.t(r.seats, { n: fmt.int(t.seatCount), eur: fmt.eur(t.seatsCents) })}</p>
        <p>{fmt.t(r.shared, { eur: fmt.eur(t.sharedCents) })}</p>
      </section>
    </div>
  );
}

/** Beat 3: the planted app, its three parts and its bill lines; the pause stops only what reaches the web project. */
export function PauseStage({ model, copy, fmt, paused, progress }: Base & { readonly paused: boolean; readonly progress: number }) {
  const p = copy.pause;
  const cost = model.costs.find((row) => row.app === model.facts.app);
  if (!cost) return null;
  const stopped = new Set(paused ? model.pause.stopped.map((line) => line.line) : []);
  const runningCents = paused ? model.pause.runningCents : cost.totalCents;
  const fact = model.dated.noPause;
  return (
    <div className="w09-pause" data-w09-pause={paused ? "paused" : "running"}>
      <section className="w09-parts" aria-label={model.facts.app}>
        <h3>{model.facts.app}</h3>
        <ul>
          <li className="w09-part" data-w09-part="web" data-off={paused ? "" : undefined}>
            <b>{p.web}</b> <GlasChip kind="status">{paused ? p.paused : p.running}</GlasChip>
          </li>
          <li className="w09-part" data-w09-part="db">
            <b>{p.database}</b> <GlasChip kind="status">{p.running}</GlasChip>
            <span className="w09-note">{fmt.t(p.accounts, { n: fmt.int(cost.accounts) })}</span>
          </li>
          <li className="w09-part" data-w09-part="job" data-flag={paused ? "" : undefined}>
            <b>{fmt.t(p.job, { job: model.facts.job })}</b> <GlasChip kind="status">{p.running}</GlasChip>
            <span className="w09-mails" aria-hidden="true" data-w09-mails="">
              <i />
              <i />
              <i />
            </span>
          </li>
        </ul>
      </section>
      <section className="w09-lines" aria-label={fmt.t(p.sum, { running: fmt.eur(runningCents), total: fmt.eur(cost.totalCents) })}>
        <ul>
          {cost.lines.map((line, index) => {
            const off = stopped.has(line.line);
            return (
              <li key={line.line} className="w09-line" style={arrive(arrival(progress, index, cost.lines.length))} data-w09-line={line.item} data-off={off ? "" : undefined}>
                <span>{off ? <s>{copy.items[line.item] ?? line.item}</s> : (copy.items[line.item] ?? line.item)}</span>
                <span className="w09-amount">{fmt.t(copy.eur, { eur: fmt.eur(line.cents) })}</span>
                <span className="w09-state">{off ? p.stopped : p.running}</span>
              </li>
            );
          })}
        </ul>
        <p className="w09-sum" data-flag={paused ? "" : undefined} data-w09-sum="">
          {fmt.t(p.sum, { running: fmt.eur(runningCents), total: fmt.eur(cost.totalCents) })}
        </p>
      </section>
      <section className="w09-facts">
        <p>{fmt.t(p.mails, { job: model.facts.job, n: fmt.int(model.facts.mails), month: fmt.month(model.facts.billMonth) })}</p>
        <p>{fmt.t(p.contract, { date: fmt.date(model.facts.contractEnd) })}</p>
        <p className="w09-cite" data-w09-fact={fact.id}>
          {fmt.t(p.fact, { text: fact.text, date: fact.pageDate ? fmt.date(fact.pageDate) : "", read: fmt.date(fact.read) })}
        </p>
      </section>
    </div>
  );
}
