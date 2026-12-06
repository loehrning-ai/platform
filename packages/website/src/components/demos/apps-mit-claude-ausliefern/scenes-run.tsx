"use client";

import { useMemo } from "react";
import { GlasChip, GlasSlider } from "@/components/demos/glas";
import { ownSheet, snapshotAt, TARGETS, type Alert, type Check, type Deployment, type OwnCounts, type TargetId } from "@/lib/demo-cases/apps-mit-claude-ausliefern/model";
import type { Base } from "./scenes";
import { arrival } from "./scenes";

/** The two accounts of the toy bindings and the token each one is meant for. */
export const ACCOUNTS = ["sa-deploy", "sa-check"] as const;
export type AccountId = (typeof ACCOUNTS)[number];
export const WANTED: Readonly<Record<AccountId, "a" | "b">> = { "sa-deploy": "a", "sa-check": "b" };

/** Beat 4: two tokens, two accounts, four conditions each; the page shows which token gets in. */
export function BindungStage({ model, copy, fmt, choices, onChoose, progress }: Base & { readonly choices: Readonly<Record<AccountId, string | null>>; readonly onChoose: (account: AccountId, option: string) => void; readonly progress: number }) {
  const claims = model.claims;
  const b = copy.bindung;
  const file = { a: claims.workflows.a, b: claims.workflows.b };
  const label = (id: string): string => fmt.t(b.options[id as keyof typeof b.options], { file: id === "release" ? file.a : file.b });
  return (
    <div className="w08-bind" data-w08-bind="">
      <section className="w08-tokens" aria-label={`${fmt.t(b.tokenA, { file: file.a })}, ${fmt.t(b.tokenB, { file: file.b })}`} style={{ opacity: arrival(progress, 0, 1) }}>
        <p className="w08-token" data-token="a">
          <b>{fmt.t(b.tokenA, { file: file.a })}</b>
        </p>
        <p className="w08-token" data-token="b">
          <b>{fmt.t(b.tokenB, { file: file.b })}</b>
        </p>
        <p className="w08-same">{fmt.t(b.same, { n: claims.same.length })}</p>
        <p className="w08-differ">{fmt.t(b.differ, { names: fmt.list(claims.differ) })}</p>
      </section>
      {ACCOUNTS.map((account) => {
        const chosen = choices[account];
        const option = claims.options.find((entry) => entry.id === chosen) ?? null;
        const wanted = WANTED[account];
        const right = option !== null && option.passes[wanted] && !option.passes[wanted === "a" ? "b" : "a"];
        const who = option === null ? "" : option.passes.a && option.passes.b ? b.both : option.passes.a ? fmt.t(b.only, { file: file.a }) : option.passes.b ? fmt.t(b.only, { file: file.b }) : b.nobody;
        return (
          <section key={account} className="w08-account" data-w08-account={account} data-right={option === null ? undefined : right ? "yes" : "no"}>
            <h3>{b.accounts[account]}</h3>
            <div className="w08-picks" role="group" aria-label={fmt.t(b.group, { account })}>
              {claims.options.map((entry) => (
                <GlasChip key={entry.id} kind="filter" selected={chosen === entry.id} onClick={() => onChoose(account, entry.id)} label={`${account}: ${label(entry.id)}`}>
                  {label(entry.id)}
                </GlasChip>
              ))}
            </div>
            {option ? (
              <>
                <pre className="w08-code w08-cond" aria-label={b.condition}>
                  {option.condition}
                </pre>
                <p className="w08-gets">
                  {fmt.t(b.gets, { who })}
                  {" "}
                  <GlasChip kind="status">{right ? b.ok : b.open}</GlasChip>
                </p>
              </>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}

/** The one blocking check: true when a check meets every rule. */
export const blocks = (check: Check): boolean => check.misses.length === 0;

/** The deployments of the planted service, oldest first, that the way back is chosen among. */
export const revisionsOf = (deployments: readonly Deployment[], service: string): readonly Deployment[] => deployments.filter((row) => row.service === service && row.revision.startsWith("rev-"));

/** What a chosen revision is: running now, failed, the way back, or older. */
export function revisionRole(row: Deployment, rollback: { readonly current: string; readonly revision: string }): "current" | "failed" | "back" | "older" {
  if (row.revision === rollback.current) return "current";
  if (row.revision === rollback.revision) return "back";
  if (row.state === "failed") return "failed";
  return "older";
}

/** The four rules of the one blocking check in words, with the limits of the kit filled in. */
export function ruleLabels({ model, copy, fmt }: Base): Readonly<Record<"head" | "minutes" | "flake" | "path", string>> {
  const c = copy.tor.criteria;
  return { head: c.head, minutes: fmt.t(c.minutes, { n: model.facts.maxMinutes }), flake: fmt.t(c.flake, { n: fmt.num(model.facts.maxFlakePct, 0) }), path: c.path };
}

/** Beat 5: the ten checks, the four rules, and the revisions to go back to. */
export function TorStage({ model, copy, fmt, check, revision, onCheck, onRevision, progress }: Base & { readonly check: string | null; readonly revision: string | null; readonly onCheck: (id: string) => void; readonly onRevision: (revision: string) => void; readonly progress: number }) {
  const t = copy.tor;
  const picked = model.checks.find((entry) => entry.id === check) ?? null;
  const revisions = revisionsOf(model.deployments, model.facts.service);
  const chosen = revisions.find((row) => row.revision === revision) ?? null;
  const rules = ruleLabels({ model, copy, fmt });
  const role = chosen ? revisionRole(chosen, model.rollback) : null;
  const verdictFor = {
    current: fmt.t(t.verdictCurrent, { commit: chosen?.commit ?? "" }),
    failed: t.verdictFailed,
    back: fmt.t(t.verdictBack, { revision: model.rollback.revision, digest: model.rollback.digest }),
    older: t.verdictOlder,
  };
  return (
    <div className="w08-gate" data-w08-gate="">
      <section className="w08-checks" aria-label={t.checksTitle}>
        <h3>{t.checksTitle}</h3>
        <ul>
          {model.checks.map((entry, index) => (
            <li key={entry.id} style={{ opacity: arrival(progress, index, model.checks.length) }} data-w08-check={entry.name} data-blocks={picked?.id === entry.id ? (blocks(entry) ? "yes" : "no") : undefined}>
              <GlasChip kind="filter" selected={check === entry.id} onClick={() => onCheck(entry.id)} label={fmt.t(t.pickCheck, { name: entry.name })}>
                {entry.name}
              </GlasChip>
              <span className="w08-check-facts">{`${t.runsOn[entry.runsOn] ?? entry.runsOn}, ${fmt.num(entry.minutes, 0)} min, ${fmt.num(entry.flakePct, 1)} %, ${t.covers[entry.covers] ?? entry.covers}`}</span>
            </li>
          ))}
        </ul>
        {picked ? (
          <div className="w08-crit" data-w08-crit="">
            <ul>
              {(["head", "minutes", "flake", "path"] as const).map((rule) => (
                <li key={rule} data-met={picked.misses.includes(rule) ? "no" : "yes"}>
                  {rules[rule]}: {picked.misses.includes(rule) ? t.unmet : t.met}
                </li>
              ))}
            </ul>
            <p className="w08-verdict" data-flag={blocks(picked) ? undefined : ""}>
              {blocks(picked) ? t.blocks : fmt.t(t.advisory, { misses: picked.misses.map((miss) => rules[miss]).join(t.missesJoin) })}
            </p>
          </div>
        ) : null}
      </section>
      <section className="w08-back" aria-label={fmt.t(t.backTitle, { service: copy.services[model.facts.service]?.name ?? model.facts.service })}>
        <h3>{fmt.t(t.backTitle, { service: copy.services[model.facts.service]?.name ?? model.facts.service })}</h3>
        <ul>
          {revisions.map((row) => (
            <li key={row.revision} data-w08-revision={row.revision} data-state={row.state}>
              <GlasChip kind="filter" selected={revision === row.revision} onClick={() => onRevision(row.revision)} label={fmt.t(t.pickRevision, { revision: row.revision })}>
                {row.revision}
              </GlasChip>
              <span className="w08-check-facts">{fmt.t(t.revision, { revision: row.revision, commit: row.commit, event: t.events[row.event] ?? row.event, state: t.states[row.state] ?? row.state })}</span>
            </li>
          ))}
        </ul>
        {role ? (
          <p className="w08-verdict" data-w08-role={role} data-flag={role === "back" ? undefined : ""}>
            {verdictFor[role]}
          </p>
        ) : null}
      </section>
    </div>
  );
}

/** A cell of the strips is half an hour; its state is the worst of the moments inside it (every ten minutes). */
const CELL = 1800;
const MOMENTS = [0, 600, 1200];

/** The cells of the two strips: one per half hour of the window. */
function cellsOf(model: Base["model"]): readonly { readonly dashboard: "ok" | "down"; readonly truth: "ok" | "down" | "signin" | "silent" }[] {
  const count = Math.round((model.facts.windowEnd - model.facts.windowStart) / CELL);
  return Array.from({ length: count }, (_, index) => {
    const shots = MOMENTS.map((offset) => snapshotAt(model.log, model.facts.windowStart + index * CELL + offset, model.rules));
    const down = shots.some((shot) => shot.rows.some((row) => row.down));
    const signin = shots.some((shot) => shot.rows.some((row) => row.onSignIn));
    const silent = shots.some((shot) => shot.rows.some((row) => row.silent));
    return { dashboard: down ? ("down" as const) : ("ok" as const), truth: down ? ("down" as const) : signin ? ("signin" as const) : silent ? ("silent" as const) : ("ok" as const) };
  });
}

/** Alerts that have fired by the moment shown; without the rules only an outage raises one. */
export const alertsShown = (alerts: readonly Alert[], at: number, rules: boolean): readonly Alert[] => alerts.filter((alert) => alert.at <= at && (rules || !alert.needsRule));

/** Beat 6: the 24 hour log at one moment, the dashboard and what the path and the pulse say. */
export function PulsStage({ model, copy, fmt, at, rules, progress }: Base & { readonly at: number; readonly rules: boolean; readonly progress: number }) {
  const p = copy.puls;
  const shot = useMemo(() => snapshotAt(model.log, at, model.rules), [model.log, model.rules, at]);
  const cells = useMemo(() => cellsOf(model), [model]);
  const index = Math.floor((at - model.facts.windowStart) / CELL);
  const shown = alertsShown(model.alerts, at, rules);
  const service = (id: string): string => p.rows[id] ?? id;
  return (
    <div className="w08-pulse" data-w08-pulse="" style={{ opacity: Math.max(0.4, arrival(progress, 0, 1)) }}>
      <p className="w08-dash" data-green={shot.dashboardGreen ? "yes" : "no"} data-w08-dashboard={shot.dashboardGreen ? "green" : "red"}>
        {shot.dashboardGreen ? p.dashboardGreen : p.dashboardRed}
      </p>
      <ul className="w08-rows" aria-label={fmt.t(p.sliderValue, { time: fmt.time(at) })}>
        {shot.rows.map((row) => (
          <li key={row.component} data-w08-row={row.component}>
            <b>{service(row.component)}</b>
            <span data-w08-cell="dashboard">{row.status === null ? p.pathNone : fmt.t(p.status, { status: row.status })}</span>
            <span data-w08-cell="path" data-flag={row.onSignIn ? "" : undefined}>
              {row.path === null ? p.pathNone : fmt.t(row.onSignIn ? p.pathSignIn : p.pathOk, { path: row.path })}
            </span>
            <span data-w08-cell="beat" data-flag={row.silent ? "" : undefined}>
              {row.beatAgeMin === null ? p.beatNone : fmt.t(row.silent ? p.beatSilent : p.beatAge, { n: row.beatAgeMin })}
            </span>
          </li>
        ))}
      </ul>
      <div className="w08-strips" aria-hidden="true">
        {(["dashboard", "truth"] as const).map((strip) => (
          <div key={strip} className="w08-strip" data-strip={strip}>
            <span className="w08-strip-label">{p.strips[strip]}</span>
            <span className="w08-cells">
              {cells.map((cell, cellIndex) => (
                <i key={cellIndex} data-s={cellIndex > index ? "future" : cell[strip]} data-flag={cellIndex <= index && (cell[strip] === "signin" || cell[strip] === "silent") ? "" : undefined} />
              ))}
            </span>
          </div>
        ))}
        <p className="w08-axis">
          <span>{fmt.time(model.facts.windowStart)}</span>
          <span>{fmt.time(model.facts.windowStart + 12 * 3600)}</span>
          <span>{fmt.time(model.facts.windowEnd)}</span>
        </p>
      </div>
      <section className="w08-alerts" aria-label={p.alertsTitle}>
        <h3>{p.alertsTitle}</h3>
        {shown.length === 0 ? (
          <p>{p.alertsNone}</p>
        ) : (
          <ul>
            {shown.map((alert) => (
              <li key={`${alert.kind}-${alert.component}-${alert.at}`} data-w08-alert={alert.kind} data-flag={alert.kind === "down" ? undefined : ""}>
                {fmt.t(p.alertLine[alert.kind], { time: fmt.time(alert.at), service: service(alert.component) })}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

const MAX_OWN = 5;

/** Beat 7: the visitor's own services as four counts; the sheet below shows only numbers. */
export function OwnStage({ copy, fmt, counts, onCount, progress }: Pick<Base, "copy" | "fmt"> & { readonly counts: OwnCounts; readonly onCount: (route: TargetId, value: number) => void; readonly progress: number }) {
  const o = copy.own;
  const sheet = ownSheet(counts);
  return (
    <div className="w08-own" data-w08-own="">
      <section className="w08-counts" aria-label={o.group}>
        {TARGETS.map((route) => (
          <div key={route} className="w08-slider">
            <GlasSlider
              label={o.sliders[route]}
              value={counts[route]}
              min={0}
              max={MAX_OWN}
              step={1}
              bigStep={1}
              onChange={(value) => onCount(route, value)}
              format={(value) => fmt.t(o.sliderValue, { n: value })}
              valueText={(value) => `${o.sliders[route]}: ${fmt.t(o.sliderValue, { n: value })}`}
            />
          </div>
        ))}
      </section>
      <section className="w08-sheet" aria-label={o.sheetTitle} data-w08-sheet="" style={{ opacity: Math.max(0.5, arrival(progress, 0, 1)) }}>
        <h3>{o.sheetTitle}</h3>
        {sheet.services === 0 ? (
          <p>{o.empty}</p>
        ) : (
          <ul>
            <li>{fmt.t(o.lines.services, { n: sheet.services })}</li>
            <li>{fmt.t(o.lines.promotions, { n: sheet.promotions })}</li>
            <li>{fmt.t(o.lines.migrations, { n: sheet.migrations })}</li>
            <li>{fmt.t(o.lines.silence, { n: sheet.silenceAlerts })}</li>
            <li>{fmt.t(o.lines.paths, { n: sheet.pathChecks })}</li>
          </ul>
        )}
        <p className="w08-note">{o.note}</p>
      </section>
    </div>
  );
}
