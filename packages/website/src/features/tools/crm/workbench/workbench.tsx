"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { SITE_BUTTON } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { CrmApp } from "../app/crm-app";
import { changeShape } from "../app/transition";
import { CRM_COPY, listOf } from "../crm-copy";
import { SPEICHENHOF } from "../data/speichenhof";
import type { ViewId, WishId } from "../model";
import { SYSTEMS, wishById, type SystemId } from "../wishes";
import { connect, scrollBackUp } from "./connect";
import { START, canPick, connectedSystems, fulfil, nextWish, pick, show, stateFromSearch, undo } from "./state";
import { SystemsRow, SystemsText, SystemsTree } from "./systems";
import { WishDetail } from "./wish-detail";
import { WishList, wishRowId } from "./wish-list";
import "./workbench.css";

const NONE: ReadonlySet<SystemId> = new Set();
const SENTENCE =
  "font-headline font-semibold tracking-[-0.008em] text-pretty text-[clamp(1.5rem,1.2rem+0.7vw,2.125rem)] leading-[1.18]";

export function Workbench({ locale }: { readonly locale: Locale }) {
  const copy = CRM_COPY[locale].bench;
  const [state, setState] = useState(START);
  const [busy, setBusy] = useState<WishId | null>(null);
  const [message, setMessage] = useState("");
  /** After a change the next sentence waits until the app has settled. */
  const [arriving, setArriving] = useState(false);
  const bench = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLHeadingElement>(null);
  const running = useRef<AbortController | null>(null);

  // The page is cached for everybody, so only the browser may read the address.
  useLayoutEffect(() => {
    const wanted = stateFromSearch(window.location.search);
    if (wanted) setState(wanted);
  }, []);
  useEffect(() => () => running.current?.abort(), []);

  const { done, shown, view } = state;
  const next = nextWish(state);
  const wish = next ? wishById(next) : null;
  const wishes = useMemo(() => new Set(done), [done]);
  const connected = useMemo(() => connectedSystems(done), [done]);
  const used = useMemo(() => (busy ? new Set(wishById(busy).systems) : NONE), [busy]);
  const fresh = useMemo(() => new Set([...used].filter((id) => !connected.has(id))), [used, connected]);

  // The button has gone with the last wish, so the keyboard goes on at the closing sentence.
  useLayoutEffect(() => {
    if (arriving && !next) end.current?.focus({ preventScroll: true });
  }, [arriving, next]);

  const stop = () => {
    running.current?.abort();
    running.current = null;
    setBusy(null);
  };

  const build = async (id: WishId) => {
    if (busy) return;
    const control = new AbortController();
    running.current = control;
    setBusy(id);
    const isNew = wishById(id).systems.some((system) => !connected.has(system));
    await connect(bench.current, isNew, control.signal);
    if (control.signal.aborted) return;
    running.current = null;
    const after = fulfil(state, id);
    changeShape(() => {
      setState(after);
      setBusy(null);
      setArriving(true);
    });
    const systems = connectedSystems(after.done);
    setMessage(
      copy.announce(
        wishById(id).text[locale].short,
        listOf(SYSTEMS.filter((system) => systems.has(system.id)).map(({ text }) => text[locale].name), locale),
      ),
    );
  };

  const choose = async (id: WishId) => {
    stop();
    setArriving(false);
    const control = new AbortController();
    running.current = control;
    if (!done.includes(id)) {
      setState((now) => pick(now, id));
      await scrollBackUp(bench.current, "wish", control.signal);
      return;
    }
    await scrollBackUp(bench.current, "window", control.signal);
    if (!control.signal.aborted) changeShape(() => setState((now) => pick(now, id)));
  };

  const takeBack = (id: WishId) => {
    stop();
    setArriving(false);
    changeShape(() => setState(undo(state, id)));
    setMessage(copy.undone(wishById(id).text[locale].short));
    // The button that was pressed is gone now.
    window.requestAnimationFrame(() => document.getElementById(wishRowId(id))?.focus({ preventScroll: true }));
  };

  const setView = useCallback((view: ViewId) => setState((now) => show(now, view)), []);

  return (
    <section aria-labelledby="bench-title" data-band="blue" className="crm-bench text-[1.0625rem]" ref={bench}>
      <h2 id="bench-title" className="sr-only">{copy.title}</h2>
      <p aria-live="polite" className="sr-only">{message}</p>
      <div className="mx-auto grid w-full max-w-[112rem] gap-x-[var(--bench-gap)] px-5 pb-14 pt-6 sm:px-8 lg:grid-cols-[clamp(16rem,25vw,23rem)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:px-12 lg:pb-20 lg:pt-7">
        <div data-crm-wish="" className="lg:min-h-[19rem]">
          {wish ? (
            <>
              <div key={wish.id} className={cx(arriving && "crm-next")}>
                <p className="font-bold text-[var(--day-soft)]">{copy.wishFrom(copy.names[wish.speaker], done.length === 0)}</p>
                <p className={cx(SENTENCE, "mt-2 min-h-[4.72em] sm:min-h-[2.36em] lg:min-h-[4.72em]")}>{copy.quote(wish.text[locale].sentence)}</p>
              </div>
              <div className="relative mt-5 flex items-center">
                <button
                  type="button"
                  className={cx(SITE_BUTTON, "min-h-14 px-8 text-lg")}
                  aria-disabled={busy !== null || undefined}
                  disabled={!canPick(state, wish.id)}
                  onClick={() => build(wish.id)}
                >
                  {copy.build}
                </button>
                <span aria-hidden="true" className="crm-wish-line" data-busy={busy ? "" : undefined} />
              </div>
            </>
          ) : (
            <div className={cx(arriving && "crm-next")}>
              <h3 ref={end} tabIndex={-1} className={cx(SENTENCE, "outline-none")}>{copy.end.title}</h3>
              <p className="mt-3 leading-relaxed">{copy.end.text}</p>
              <a href="#app-mitnehmen" className={cx(SITE_BUTTON, "mt-5")}>{copy.end.action}</a>
            </div>
          )}
        </div>

        <div className="mt-[var(--bench-gap)] min-w-0 lg:row-span-2 lg:mt-0">
          <SystemsRow connected={connected} used={used} fresh={fresh} locale={locale} />
          <div data-crm-window="" className="-mx-5 sm:mx-0">
            <CrmApp data={SPEICHENHOF} wishes={wishes} view={view} onView={setView} locale={locale} />
          </div>
          <SystemsTree connected={connected} used={used} fresh={fresh} locale={locale} />
          <SystemsText connected={connected} locale={locale} />
          {shown ? (
            <div className="mt-10">
              <WishDetail id={shown} locale={locale} />
            </div>
          ) : null}
        </div>

        <div className="mt-10 lg:mt-8">
          <WishList
            done={done}
            next={next}
            shown={shown}
            open={done.includes("list")}
            locale={locale}
            onPick={choose}
            onUndo={takeBack}
          />
          <p className="mt-8 leading-relaxed text-[var(--day-soft)]">{copy.honest}</p>
        </div>
      </div>
    </section>
  );
}
