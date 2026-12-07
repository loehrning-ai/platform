"use client";

import { GlasChip, GlasSlider } from "@/components/demos/glas";
import { firstBroken, ownSheet, RINGS, rulesMet, type OwnApp, type RingId } from "@/lib/demo-cases/betrieb-kosten-stilllegung/model";
import { arrival, arrive, type Base } from "./scenes";

export type DnsWhen = "last" | "first";

/** Ring radii of the small drawing: read innermost, access outermost. */
const RADIUS: Readonly<Record<RingId, number>> = { read: 22, reversible: 40, delete: 58, access: 76 };

/** Where the dot of action `index` of `count` in a ring sits: spread around the ring, never random. */
function dotAt(ring: RingId, index: number, count: number): { readonly x: number; readonly y: number } {
  const angle = ((index + 0.5) / Math.max(1, count)) * Math.PI * 2 - Math.PI / 2;
  return { x: Math.round(Math.cos(angle) * RADIUS[ring] * 10) / 10, y: Math.round(Math.sin(angle) * RADIUS[ring] * 10) / 10 };
}

/** Beat 4: every action with four ring chips; once placed, the key's ring, who presses and the reason. */
export function RingeStage({ model, copy, fmt, placed, onPlace, progress }: Base & { readonly placed: Readonly<Record<string, RingId | undefined>>; readonly onPlace: (id: string, ring: RingId) => void; readonly progress: number }) {
  const g = copy.ringe;
  const members = (ring: RingId) => model.actions.filter((action) => placed[action.id] === ring);
  const fact = model.dated.backups;
  return (
    <div className="w09-rings" data-w09-rings="">
      <figure className="w09-ring-figure" aria-hidden="true">
        <svg viewBox="-90 -90 180 180" className="w09-ring-svg">
          {RINGS.map((ring) => (
            <circle key={ring} className="w09-ring" data-ring={ring} r={RADIUS[ring]} cx="0" cy="0" />
          ))}
          {RINGS.flatMap((ring) =>
            members(ring).map((action, index, all) => {
              const at = dotAt(ring, index, all.length);
              return <circle key={action.id} className="w09-ring-dot" data-flag={action.ring !== ring ? "" : undefined} r="5" cx="0" cy="0" style={{ transform: `translate(${at.x}px, ${at.y}px)` }} />;
            }),
          )}
        </svg>
        <figcaption>
          {RINGS.map((ring) => (
            <span key={ring} className="w09-ring-key">
              {g.rings[ring]} {members(ring).length}
            </span>
          ))}
        </figcaption>
      </figure>
      <ul className="w09-actions">
        {model.actions.map((action, index) => {
          const mine = placed[action.id];
          const right = mine === action.ring;
          return (
            <li key={action.id} className="w09-action" style={arrive(arrival(progress, index, model.actions.length))} data-w09-action={action.id}>
              <p className="w09-action-head">
                <b>{action.id}</b> {action.text}
              </p>
              <p className="w09-target">{action.target}</p>
              <div className="w09-picks" role="group" aria-label={fmt.t(g.group, { id: action.id })}>
                {RINGS.map((ring) => (
                  <GlasChip key={ring} kind="filter" selected={mine === ring} onClick={() => onPlace(action.id, ring)} label={`${action.id}: ${g.chips[ring]}`}>
                    {g.chips[ring]}
                  </GlasChip>
                ))}
              </div>
              {mine ? (
                <p className="w09-verdict" data-w09-verdict={right ? "right" : "other"}>
                  <span data-flag={right ? undefined : ""}>{right ? g.right : fmt.t(g.other, { ring: g.rings[action.ring] })}</span>
                  {". "}
                  {fmt.t(g.who, { who: action.person ? g.person : g.alone })}
                  {". "}
                  {g.reasons[action.key] ?? ""}
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
      <p className="w09-cite" data-w09-fact={fact.id}>
        {fmt.t(g.fact, { text: fact.text, read: fmt.date(fact.read) })}
      </p>
    </div>
  );
}

/** Beat 5: the steps in the chosen order, the rules they meet, the way back of the marked steps, and the gap in DNS. */
export function ReihenfolgeStage({ model, copy, fmt, when, progress }: Base & { readonly when: DnsWhen; readonly progress: number }) {
  const o = copy.reihenfolge;
  const order = when === "first" ? model.orders.right : model.orders.dnsLast;
  const byId = new Map(model.steps.map((step) => [step.id, step]));
  const broken = firstBroken(order, model.rules);
  const met = rulesMet(order, model.rules);
  const flagged = new Set(broken ? [broken.before, broken.after] : []);
  const fact = model.dated.dnsFirst;
  return (
    <div className="w09-order" data-w09-order={when}>
      <section className="w09-gap" data-w09-gap={when} aria-label={model.facts.cname}>
        <p className="w09-dns">
          <span className="w09-dns-box" data-off={when === "first" ? "" : undefined}>
            <small>{o.name}</small> {when === "first" ? <s>{model.facts.cname}</s> : model.facts.cname}
          </span>
          <span className="w09-dns-link" aria-hidden="true" data-off={when === "first" ? "" : undefined} />
          <span className="w09-dns-box" data-flag={when === "last" ? "" : undefined}>
            <small>{o.target}</small> {model.facts.target}
            {when === "last" ? <GlasChip kind="status">{o.foreign}</GlasChip> : null}
          </span>
        </p>
        <p className="w09-note" data-flag={when === "last" ? "" : undefined}>
          {when === "last" ? o.freed : o.gone}
        </p>
        <p className="w09-met" data-w09-met={met}>
          {fmt.t(o.met, { n: met, total: model.rules.length })}.{" "}
          <span data-flag={broken ? "" : undefined}>{broken ? fmt.t(o.broken, { before: broken.before, after: broken.after }) : o.allMet}</span>
        </p>
      </section>
      <ol className="w09-steps" aria-label={o.listLabel}>
        {order.map((id, index) => {
          const step = byId.get(id);
          if (!step) return null;
          const back = step.marked ? o.backs[step.key] : undefined;
          return (
            <li key={id} className="w09-step" style={arrive(arrival(progress, index, order.length))} data-w09-step={id} data-flag={flagged.has(id) ? "" : undefined}>
              <span className="w09-step-n">{index + 1}</span>
              <span className="w09-step-text">
                <b>{id}</b> {step.text}
                {back ? <span className="w09-back">{fmt.t(o.back, { line: back })}</span> : null}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="w09-cite" data-w09-fact={fact.id}>
        {fmt.t(o.fact, { text: fact.text, date: fact.pageDate ? fmt.date(fact.pageDate) : "", read: fmt.date(fact.read) })}
      </p>
    </div>
  );
}

export const OWN_APPS = 3;
export const MAX_ACTIVE = 500;
export const MAX_FIXED = 200;

/** Beat 6: up to three of the visitor's apps, counts only (sliders, no text field); the sheet says which to check first. */
export function OwnStage({ copy, fmt, apps, onChange, progress }: Pick<Base, "copy" | "fmt"> & { readonly apps: readonly OwnApp[]; readonly onChange: (index: number, app: OwnApp) => void; readonly progress: number }) {
  const o = copy.own;
  const sheet = ownSheet(apps);
  return (
    <div className="w09-own" data-w09-own="">
      <section className="w09-counts" aria-label={o.group}>
        {apps.map((app, index) => {
          const name = fmt.t(o.app, { n: index + 1 });
          return (
            <div key={name} className="w09-own-app" data-w09-own-app={index + 1}>
              <h3>{name}</h3>
              <GlasSlider
                label={o.active}
                value={app.active}
                min={0}
                max={MAX_ACTIVE}
                step={1}
                bigStep={10}
                onChange={(value) => onChange(index, { ...app, active: value })}
                format={(value) => fmt.t(o.activeValue, { n: fmt.int(value) })}
                valueText={(value) => `${name}, ${o.active}: ${fmt.t(o.activeValue, { n: fmt.int(value) })}`}
              />
              <GlasSlider
                label={o.fixed}
                value={app.fixedEur}
                min={0}
                max={MAX_FIXED}
                step={1}
                bigStep={5}
                onChange={(value) => onChange(index, { ...app, fixedEur: value })}
                format={(value) => fmt.t(o.fixedValue, { n: fmt.int(value) })}
                valueText={(value) => `${name}, ${o.fixed}: ${fmt.t(o.fixedValue, { n: fmt.int(value) })}`}
              />
            </div>
          );
        })}
      </section>
      <section className="w09-sheet" aria-label={o.sheetTitle} data-w09-sheet="" style={{ opacity: Math.max(0.5, arrival(progress, 0, 1)) }}>
        <h3>{o.sheetTitle}</h3>
        {sheet.counted === 0 ? <p>{o.empty}</p> : <ul>{sheetLines({ copy, fmt }, apps).map((line) => <li key={line.index} data-flag={line.index === sheet.first ? "" : undefined}>{line.text}</li>)}</ul>}
        {sheet.first === null ? null : <p className="w09-first">{fmt.t(o.first, { n: sheet.first + 1 })}</p>}
        <p className="w09-note">{o.note}</p>
      </section>
    </div>
  );
}

/** One line per counted app: cost per active person, or the idle or free note. Numbers only, never a name. */
export function sheetLines({ copy, fmt }: Pick<Base, "copy" | "fmt">, apps: readonly OwnApp[]): readonly { readonly index: number; readonly text: string }[] {
  const o = copy.own;
  return ownSheet(apps)
    .rows.filter((row) => row.active > 0 || row.fixedEur > 0)
    .map((row) => ({
      index: row.index,
      text: row.fixedEur === 0 ? fmt.t(o.rowFree, { n: row.index + 1 }) : row.idle ? fmt.t(o.rowIdle, { n: row.index + 1, fixed: fmt.int(row.fixedEur) }) : fmt.t(o.row, { n: row.index + 1, eur: fmt.eur(row.perActive ?? 0) }),
    }));
}
