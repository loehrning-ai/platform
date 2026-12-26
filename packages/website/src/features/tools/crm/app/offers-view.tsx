"use client";

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import type { OfferStage } from "../data/types";
import { OFFER_WAIT_DAYS, QUERIES, type OfferRow } from "../queries";
import { APP_COPY } from "./app-copy";
import { ago } from "./calls";
import { Count } from "./count";
import { euro } from "./format";
import { MoveMenu } from "./move-menu";
import { columns, withDecisions, withMove, type Move, type Moves } from "./state";
import { changeShape, customerShape, offerShape, shape } from "./transition";
import type { AppState } from "./use-app-state";
import { useCardDrag } from "./use-card-drag";

/** An offer that has gone out and waits for an answer. */
const isOut = (offer: OfferRow) => offer.stage === "sent" || offer.stage === "followed";

export function OffersView({
  state,
  mail,
  onOpenMail,
  locale,
}: {
  readonly state: AppState;
  /** Whether Claude has drafted mails for the offers that wait. */
  readonly mail: boolean;
  readonly onOpenMail: (customerId: string) => void;
  readonly locale: Locale;
}) {
  const copy = APP_COPY[locale];
  const board = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<OfferStage>("sent");
  const [message, setMessage] = useState("");
  const [focus, setFocus] = useState<string | null>(null);
  const { original, answers, moves, moveOffer } = state;

  const say = (move: Move) => {
    const after = columnsWith(withMove(moves, move));
    const column = after.find(({ stage }) => stage === move.stage);
    const offer = column?.rows.find(({ id }) => id === move.id);
    if (offer && column) setMessage(copy.offers.moved(offer.name, copy.stages[move.stage], euro(column.net, locale)));
  };
  const { drag, flying, take } = useCardDrag(board, (move) => {
    moveOffer(move);
    say(move);
  });

  const columnsWith = useCallback(
    (all: Moves) => columns(QUERIES.offers.run(withDecisions(original, answers, all), { locale }), all),
    [original, answers, locale],
  );
  // While a card is held, the board already shows what it would look like.
  const held = drag?.id;
  const over = drag?.over;
  const settled = useMemo(() => columnsWith(moves), [columnsWith, moves]);
  const preview = useMemo(
    () => (held && over ? columnsWith(withMove(moves, { id: held, ...over })) : settled),
    [columnsWith, moves, settled, held, over],
  );
  const all = preview.flatMap((column) => column.rows);
  const heldOffer = all.find((row) => row.id === held);

  const moveByMenu = (offer: OfferRow, stage: OfferStage) => {
    const move = { id: offer.id, stage, index: 0 };
    changeShape(() => {
      moveOffer(move);
      setFocus(offer.id);
    });
    say(move);
  };
  // The card is a new element in its new column; the focus follows it there.
  useLayoutEffect(() => {
    if (!focus) return;
    const button = board.current?.querySelector<HTMLElement>(`[data-move="${focus}"]`);
    const target = button?.offsetParent ? button : board.current?.querySelector<HTMLElement>("[data-band-button][aria-expanded=true]");
    target?.focus({ preventScroll: true });
    setFocus(null);
  }, [focus]);

  const face = (offer: OfferRow, menu: boolean) => (
    <OfferFace
      offer={offer}
      mail={mail && isOut(offer) && offer.days >= OFFER_WAIT_DAYS ? (state.released[offer.customer_id] ? "released" : "open") : null}
      onOpenMail={() => onOpenMail(offer.customer_id)}
      menu={
        menu ? (
          <MoveMenu
            offerId={offer.id}
            label={copy.offers.moveFor(offer.name, offer.title)}
            stage={offer.stage}
            onMove={(stage) => moveByMenu(offer, stage)}
            locale={locale}
          />
        ) : null
      }
      locale={locale}
    />
  );

  const cardsOf = (stage: OfferStage) => {
    const cards = (settled.find((column) => column.stage === stage)?.rows ?? []).map((offer, index) => (
      <li
        key={offer.id}
        data-card={offer.id}
        data-held={offer.id === held ? "" : undefined}
        className="crm-card"
        onPointerDown={(event) => take(event, offer.id, { stage, index })}
        {...shape(offerShape(offer.id), customerShape(offer.customer_id))}
      >
        {face(offer, true)}
      </li>
    ));
    if (!drag || drag.over.stage !== stage) return cards;
    // The held card stays in the document, hidden: a finger's events end with the element it touched.
    const origin = drag.from.stage === stage && drag.from.index < drag.over.index ? 1 : 0;
    const slot = <li key="slot" data-slot="" aria-hidden="true" className="crm-slot" style={{ height: drag.height }} />;
    return cards.toSpliced(drag.over.index + origin, 0, slot);
  };

  return (
    <div className="crm-scroll relative flex-1">
      <p aria-live="polite" className="sr-only">{message}</p>
      <div
        ref={board}
        className="crm-board"
        data-holding={drag ? (drag.bands ? "bands" : "cards") : undefined}
      >
        {preview.map((column) => (
          <section
            key={column.stage}
            aria-labelledby={`crm-stage-${column.stage}`}
            data-drop={column.stage}
            data-stage={column.stage}
            data-open={open === column.stage ? "" : undefined}
            data-target={drag?.over.stage === column.stage && drag.from.stage !== column.stage ? "" : undefined}
            className="crm-column"
          >
            <header className="crm-column-head">
              <h3 id={`crm-stage-${column.stage}`} className="font-headline text-[1.25rem] font-semibold leading-tight">
                {copy.stages[column.stage]}
              </h3>
              <p className="crm-column-sum font-headline text-[1.25rem] font-semibold leading-tight">
                <Count value={column.net} format={(value) => euro(value, locale)} />
              </p>
              <p className="crm-column-count">{copy.offers.count(column.rows.length)}</p>
              <button
                type="button"
                data-band-button=""
                aria-expanded={open === column.stage}
                aria-label={copy.offers.show(copy.stages[column.stage])}
                onClick={() => setOpen(column.stage)}
                className="absolute inset-0 cursor-pointer outline-offset-[-3px]! @min-[44rem]/win:hidden"
              />
            </header>
            <ul className="crm-column-cards">
              {cardsOf(column.stage)}
              {column.rows.length === 0 ? <li className="crm-column-empty py-2">{copy.offers.empty}</li> : null}
            </ul>
          </section>
        ))}
      </div>
      {heldOffer && drag
        ? // Outside the window, which would otherwise cut it off and count as its frame.
          createPortal(
            <div
              ref={flying}
              aria-hidden="true"
              inert
              className="crm-card crm-card-lifted"
              style={{ width: drag.width, height: drag.height }}
            >
              {face(heldOffer, true)}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

function OfferFace({
  offer,
  mail,
  onOpenMail,
  menu,
  locale,
}: {
  readonly offer: OfferRow;
  readonly mail: "open" | "released" | null;
  readonly onOpenMail: () => void;
  readonly menu: React.ReactNode;
  readonly locale: Locale;
}) {
  const copy = APP_COPY[locale].offers;
  const waits = isOut(offer) && offer.days >= OFFER_WAIT_DAYS;
  return (
    <>
      <p className="font-headline text-[1.0625rem] font-semibold leading-[1.2] [overflow-wrap:anywhere]">{offer.name}</p>
      <p className="mt-1 text-[0.9375rem] leading-[1.35] [hyphens:auto]">{offer.title.replace(/(\d) /g, "$1\u00a0")}</p>
      <div className="-mb-2.5 mt-0.5 flex h-9 items-center justify-between gap-2">
        <span className="font-bold tabular-nums">{euro(offer.net, locale)}</span>
        {menu}
      </div>
      <p className={cx("pb-2.5 pt-1.5 text-[0.9375rem] leading-[1.35]", waits ? "font-bold text-[#b73a15]" : "text-[#4f4640]")}>
        {waits ? copy.waiting(offer.days) : ago(offer.days, locale)}
      </p>
      {mail ? (
        <button
          type="button"
          onClick={onOpenMail}
          className={cx(
            "-mx-3 flex min-h-11 w-[calc(100%+1.5rem)] cursor-pointer items-center border-t border-[#121212] px-3 text-left text-[0.9375rem] font-bold leading-tight outline-offset-[-3px]! hover:underline",
            mail === "open" ? "bg-[var(--crm-acid)]" : "bg-white",
          )}
        >
          {mail === "open" ? copy.draft : copy.released}
        </button>
      ) : null}
    </>
  );
}
