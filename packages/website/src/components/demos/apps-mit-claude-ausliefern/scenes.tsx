"use client";

import type { CSSProperties } from "react";
import { GlasChip, GlasToggle } from "@/components/demos/glas";
import type { W08Copy } from "@/lib/demo-cases/apps-mit-claude-ausliefern/copy";
import { applyRuns, targetFor, TARGETS, triggerFor, type Model, type Service, type TargetId } from "@/lib/demo-cases/apps-mit-claude-ausliefern/model";
import type { Fmt } from "./fmt";

/** What every scene needs: the model, one language pack and the formatter. */
export interface Base {
  readonly model: Model;
  readonly copy: W08Copy;
  readonly fmt: Fmt;
}

export type Sort = "alone" | "ask";

/** The share of an arrival: item `index` of `count` appears one after the other while the beat's progress runs 0 to 1. */
export const arrival = (progress: number, index: number, count: number): number => Math.min(1, Math.max(0, progress * count - index));

const arrive = (share: number): CSSProperties => ({ opacity: share, transform: `translateY(${Math.round((1 - share) * 8)}px)` });

const nameOf = (copy: W08Copy, service: Service): string => copy.services[service.id]?.name ?? service.id;

/** The facts of one service as chips: public, login, state, schedule, people. */
function Facts({ copy, fmt, service }: { readonly copy: W08Copy; readonly fmt: Fmt; readonly service: Service }) {
  return (
    <p className="w08-facts" data-w08-facts="">
      {service.isPublic ? <GlasChip kind="status">{copy.attrs.public}</GlasChip> : null}
      {service.login ? <GlasChip kind="status">{copy.attrs.login}</GlasChip> : null}
      {service.stateful ? <GlasChip kind="status">{copy.attrs.stateful}</GlasChip> : null}
      {service.schedule ? <GlasChip kind="status">{copy.attrs.schedule}</GlasChip> : null}
      {service.people > 0 ? <GlasChip kind="status">{fmt.t(copy.attrs.people ?? "", { n: fmt.int(service.people) })}</GlasChip> : null}
    </p>
  );
}

/** Beat 1: four service cards, each with the four targets to choose from. */
export function ZielStage({ model, copy, fmt, picks, onPick, locked, progress }: Base & { readonly picks: Readonly<Record<string, TargetId | null>>; readonly onPick: (service: string, target: TargetId) => void; readonly locked: boolean; readonly progress: number }) {
  return (
    <div className="w08-cards" data-w08-cards="ziel">
      {model.services.map((service, index) => (
        <article key={service.id} className="w08-card" style={arrive(arrival(progress, index, model.services.length))} data-w08-service={service.id}>
          <header>
            <h3>{nameOf(copy, service)}</h3>
            <p className="w08-note">{copy.services[service.id]?.note}</p>
          </header>
          <Facts copy={copy} fmt={fmt} service={service} />
          <div className="w08-picks" role="group" aria-label={fmt.t(copy.ziel.pick, { service: nameOf(copy, service) })}>
            {TARGETS.map((target) => (
              <GlasChip
                key={target}
                kind="filter"
                selected={picks[service.id] === target}
                onClick={() => {
                  if (!locked) onPick(service.id, target);
                }}
                label={`${nameOf(copy, service)}: ${copy.targets[target]}`}
              >
                {copy.targets[target]}
              </GlasChip>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

/** Beat 2: the map of the kit: target, region, trigger and the rule that decides, with the visitor's pick marked. */
export function WegStage({ model, copy, fmt, picks, progress }: Base & { readonly picks: Readonly<Record<string, TargetId | null>>; readonly progress: number }) {
  return (
    <div className="w08-cards" data-w08-cards="weg">
      {model.services.map((service, index) => {
        const target = targetFor(service);
        const mine = picks[service.id] ?? null;
        return (
          <article key={service.id} className="w08-card w08-route" style={arrive(arrival(progress, index, model.services.length))} data-w08-service={service.id} data-target={target}>
            <header>
              <h3>{nameOf(copy, service)}</h3>
              <p className="w08-note">{copy.services[service.id]?.note}</p>
            </header>
            <Facts copy={copy} fmt={fmt} service={service} />
            <dl className="w08-route-list">
              <div>
                <dt>{copy.weg.target}</dt>
                <dd>
                  <b>{copy.targets[target]}</b>
                </dd>
              </div>
              <div>
                <dt>{copy.weg.region}</dt>
                <dd>{copy.region}</dd>
              </div>
              <div>
                <dt>{copy.weg.trigger}</dt>
                <dd>{copy.triggers[triggerFor(target)]}</dd>
              </div>
              <div>
                <dt>{copy.weg.why}</dt>
                <dd>{copy.weg.rules[target]}</dd>
              </div>
            </dl>
            {mine ? (
              <p className="w08-yours" data-match={mine === target ? "" : undefined} data-w08-mine={mine === target ? "match" : "differs"}>
                {copy.weg.yours}: {copy.targets[mine]}, {mine === target ? copy.weg.match : copy.weg.differs}
              </p>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}

/** Beat 3: twelve actions to sort, and the toy script run twice. */
export function FreigabeStage({
  model,
  copy,
  fmt,
  sorted,
  onSort,
  fixed,
  onFixed,
  progress,
}: Base & { readonly sorted: Readonly<Record<string, Sort | undefined>>; readonly onSort: (id: string, sort: Sort) => void; readonly fixed: boolean; readonly onFixed: (value: boolean) => void; readonly progress: number }) {
  const runs = applyRuns(model.apply, fixed);
  const f = copy.freigabe;
  return (
    <div className="w08-freigabe" data-w08-freigabe="">
      <ol className="w08-actions" aria-label={f.group}>
        {model.actions.map((action, index) => {
          const choice = sorted[action.id];
          const right = choice === undefined ? null : (choice === "alone") === action.alone;
          return (
            <li key={action.id} className="w08-action" style={arrive(arrival(progress, index, model.actions.length))} data-w08-action={action.id} data-right={right === null ? undefined : right ? "yes" : "no"}>
              <span className="w08-id">{action.id}</span>
              <span className="w08-text">{action.text}</span>
              <span className="w08-sort" role="group" aria-label={`${action.id}: ${action.text}`}>
                <GlasChip kind="filter" selected={choice === "alone"} onClick={() => onSort(action.id, "alone")}>
                  {f.alone}
                </GlasChip>
                <GlasChip kind="filter" selected={choice === "ask"} onClick={() => onSort(action.id, "ask")}>
                  {f.ask}
                </GlasChip>
              </span>
              {right === null ? null : (
                <span className="w08-verdict" data-w08-verdict={right ? "right" : "other"}>
                  {right ? f.right : f.other}: {f.reasons[action.id]}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <section className="w08-script" aria-label={f.scriptTitle} data-w08-script="">
        <h3>{f.scriptTitle}</h3>
        <p>{f.scriptHint}</p>
        <pre className="w08-code" data-w08-line={fixed ? "fixed" : "shipped"}>
          {fixed ? f.fixLine : f.shippedLine}
        </pre>
        <GlasToggle checked={fixed} onChange={onFixed} label={f.toggle} description={f.toggleNote} />
        <ul className="w08-runs">
          <li>{fmt.t(f.run1, { n: runs.firstChanges })}</li>
          <li data-w08-second={runs.secondChanges}>{fmt.t(f.run2, { n: runs.secondChanges })}</li>
          <li data-flag={runs.fail > 0 ? "" : undefined}>{fmt.t(f.verify, { line: `OK ${runs.ok} OPEN ${runs.open} FAIL ${runs.fail}` })}</li>
        </ul>
      </section>
    </div>
  );
}

/** True when the visitor sorted an action as the answer key does. */
export const isRight = (model: Model, id: string, sort: Sort | undefined): boolean => sort !== undefined && (sort === "alone") === (model.actions.find((action) => action.id === id)?.alone ?? false);
