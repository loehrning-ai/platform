"use client";

import { useEffect, useId, useRef, useState } from "react";
import { trackAgentTokenSurface } from "@/lib/analytics/events";
import type { Locale } from "@/lib/i18n/locale";
import { KI_BUTTON, KI_BUTTON_MAIN, KI_INPUT, KI_LABEL, KI_MESSAGE, KI_TEXT } from "@/features/ai-access/settings/controls";
import type { AgentTokenView, RegionOutcome } from "@/features/ai-access/settings/lib/account-agent-data";
import {
  AGENT_TOKENS_ENDPOINT,
  MAX_ACTIVE_TOKENS,
  TOKEN_NAME_MAX_LENGTH,
} from "@/features/ai-access/settings/lib/agent-account-contract";
import { agentErrorMessage } from "@/features/ai-access/settings/lib/error-messages";
import { AGENT_ACCOUNT_COPY } from "@/features/ai-access/settings/lib/ki-copy";
import { formatUtcMoment } from "@/features/ai-access/settings/lib/moment";

/**
 * Personal access tokens: mint once, list, revoke.
 *
 * The clear token exists in exactly one place after the mint response: the
 * panel below. It is held in component state, never written to storage, and
 * disappears with the first navigation or reload. That is the whole point of
 * showing it once, so nothing here may make it recoverable.
 *
 * Product events from this panel carry only the step (available, minted,
 * revoked, failed). The token name, prefix, id, owner and the clear token
 * never reach analytics.
 */

interface MintedToken {
  readonly id: string;
  readonly token: string;
  readonly name: string;
}

type Busy = { readonly kind: "mint" } | { readonly kind: "revoke"; readonly id: string };

export function TokensPanel({
  locale,
  ownerId,
  initial,
  agentAccessReady,
}: {
  readonly locale: Locale;
  readonly ownerId: string;
  readonly initial: RegionOutcome<AgentTokenView>;
  readonly agentAccessReady: boolean;
}) {
  const copy = AGENT_ACCOUNT_COPY[locale];
  const nameFieldId = useId();
  const [tokens, setTokens] = useState<readonly AgentTokenView[]>(
    initial.ok ? initial.items : [],
  );
  const [name, setName] = useState("");
  const [busy, setBusy] = useState<Busy | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [minted, setMinted] = useState<MintedToken | null>(null);
  const [copied, setCopied] = useState(false);
  const availabilityReported = useRef(false);

  useEffect(() => {
    if (!agentAccessReady || availabilityReported.current) return;
    availabilityReported.current = true;
    trackAgentTokenSurface("available");
  }, [agentAccessReady]);

  const unavailable = !initial.ok;
  const activeCount = tokens.filter((token) => token.revokedAt === null).length;
  const limitReached = activeCount >= MAX_ACTIVE_TOKENS;

  async function handleMint(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length === 0) {
      setError(copy.tokenNameRequired);
      return;
    }
    if (limitReached) {
      setError(copy.tokenLimitReached);
      return;
    }
    setBusy({ kind: "mint" });
    setError(null);
    setCopied(false);
    try {
      const response = await fetch(AGENT_TOKENS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expectedOwnerId: ownerId, name: trimmed }),
      });
      const payload = (await response.json().catch(() => null)) as {
        readonly error?: unknown;
        readonly id?: unknown;
        readonly token?: unknown;
        readonly name?: unknown;
        readonly prefix?: unknown;
        readonly createdAt?: unknown;
      } | null;
      if (!response.ok) {
        trackAgentTokenSurface("failed");
        setError(
          agentErrorMessage(
            "token",
            payload?.error,
            locale,
            copy.tokenUnknownError,
          ),
        );
        return;
      }
      if (
        typeof payload?.id !== "string" ||
        typeof payload.token !== "string" ||
        typeof payload.name !== "string" ||
        typeof payload.prefix !== "string" ||
        typeof payload.createdAt !== "string"
      ) {
        trackAgentTokenSurface("failed");
        setError(copy.tokenUnknownError);
        return;
      }
      trackAgentTokenSurface("minted");
      setMinted({ id: payload.id, token: payload.token, name: payload.name });
      setTokens((current) => [
        {
          id: payload.id as string,
          name: payload.name as string,
          prefix: payload.prefix as string,
          createdAt: payload.createdAt as string,
          lastUsedAt: null,
          revokedAt: null,
        },
        ...current,
      ]);
      setName("");
    } catch {
      trackAgentTokenSurface("failed");
      setError(copy.tokenUnknownError);
    } finally {
      setBusy(null);
    }
  }

  async function handleRevoke(tokenId: string) {
    setBusy({ kind: "revoke", id: tokenId });
    setError(null);
    try {
      const response = await fetch(AGENT_TOKENS_ENDPOINT, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expectedOwnerId: ownerId, tokenId }),
      });
      const payload = (await response.json().catch(() => null)) as {
        readonly error?: unknown;
        readonly revokedAt?: unknown;
      } | null;
      if (!response.ok) {
        trackAgentTokenSurface("failed");
        setError(
          agentErrorMessage(
            "token",
            payload?.error,
            locale,
            copy.tokenUnknownError,
          ),
        );
        return;
      }
      trackAgentTokenSurface("revoked");
      const revokedAt =
        typeof payload?.revokedAt === "string"
          ? payload.revokedAt
          : new Date().toISOString();
      setTokens((current) =>
        current.map((token) =>
          token.id === tokenId ? { ...token, revokedAt } : token,
        ),
      );
      if (minted?.id === tokenId) setMinted(null);
    } catch {
      trackAgentTokenSurface("failed");
      setError(copy.tokenUnknownError);
    } finally {
      setBusy(null);
    }
  }

  async function handleCopy(token: string) {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
    } catch {
      // Clipboard access can be denied. The token is on screen and
      // selectable, so this stays silent rather than raising an error the
      // student cannot act on.
      setCopied(false);
    }
  }

  return (
    <div>
      {unavailable ? (
        <p role="alert" className={KI_TEXT}>
          {copy.tokensUnavailable}
        </p>
      ) : null}

      <form onSubmit={handleMint} className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-64">
          <label
            htmlFor={nameFieldId}
            className={KI_LABEL}
          >
            {copy.tokenNameLabel}
          </label>
          <input
            id={nameFieldId}
            name="tokenName"
            type="text"
            value={name}
            maxLength={TOKEN_NAME_MAX_LENGTH}
            autoComplete="off"
            placeholder={copy.tokenNamePlaceholder}
            onChange={(event) => setName(event.target.value)}
            disabled={!agentAccessReady || busy !== null}
            className={KI_INPUT}
          />
        </div>
        <button
          type="submit"
          disabled={!agentAccessReady || busy !== null || limitReached}
          className={KI_BUTTON_MAIN}
        >
          {busy?.kind === "mint" ? copy.tokenCreating : copy.tokenCreate}
        </button>
      </form>

      <p className={`mt-3 ${KI_TEXT}`}>
        {copy.tokenActiveCount(activeCount, MAX_ACTIVE_TOKENS)}
      </p>
      {limitReached ? (
        <p className={`mt-2 ${KI_TEXT}`}>
          {copy.tokenLimitReached}
        </p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className={`mt-4 ${KI_MESSAGE}`}
        >
          {error}
        </p>
      ) : null}

      {minted ? (
        <div className="mt-7 border-y border-foreground py-6">
          <p className="text-xl font-bold">{copy.tokenOnceTitle}</p>
          <p className="mt-1 max-w-[62ch] text-[1.0625rem] leading-relaxed">
            {copy.tokenOnceBody}
          </p>
          <code className="mt-4 block w-full break-all border border-hairline px-4 py-3 font-mono text-[0.9375rem]">
            {minted.token}
          </code>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleCopy(minted.token)}
              className={KI_BUTTON}
            >
              {copied ? copy.tokenCopied : copy.tokenCopy}
            </button>
            <button
              type="button"
              onClick={() => {
                setMinted(null);
                setCopied(false);
              }}
              className={KI_BUTTON}
            >
              {copy.tokenDismiss}
            </button>
          </div>
        </div>
      ) : null}

      {tokens.length === 0 ? (
        <p className={`mt-4 ${KI_TEXT}`}>
          {unavailable ? copy.tokensUnavailable : copy.tokensEmpty}
        </p>
      ) : (
        <ul className="mt-8 border-b border-hairline">
          {tokens.map((token) => (
            <li
              key={token.id}
              className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3 border-t border-hairline py-5"
            >
              <div className="min-w-0">
                <p className="break-words text-lg font-bold">{token.name}</p>
                <p className="mt-1 font-mono text-[0.9375rem] text-muted-foreground">
                  {token.prefix}
                </p>
                <p className={`mt-1 ${KI_TEXT}`}>
                  {copy.tokenCreated(
                    formatUtcMoment(token.createdAt, locale) ?? token.createdAt,
                  )}
                </p>
                <p className={KI_TEXT}>
                  {token.lastUsedAt
                    ? copy.tokenLastUsed(
                        formatUtcMoment(token.lastUsedAt, locale) ??
                          token.lastUsedAt,
                      )
                    : copy.tokenNeverUsed}
                </p>
              </div>
              {token.revokedAt ? (
                <span className={KI_TEXT}>
                  {copy.tokenRevokedAt(
                    formatUtcMoment(token.revokedAt, locale) ?? token.revokedAt,
                  )}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleRevoke(token.id)}
                  disabled={busy !== null}
                  className={KI_BUTTON}
                >
                  {busy?.kind === "revoke" && busy.id === token.id
                    ? copy.tokenRevoking
                    : copy.tokenRevoke}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
