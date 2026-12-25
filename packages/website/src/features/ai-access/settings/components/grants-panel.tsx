"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n/locale";
import { KI_BUTTON, KI_MESSAGE, KI_TEXT } from "@/features/ai-access/settings/controls";
import type { OAuthGrantView, RegionOutcome } from "@/features/ai-access/settings/lib/account-agent-data";
import { OAUTH_GRANTS_ENDPOINT } from "@/features/ai-access/settings/lib/agent-account-contract";
import { agentErrorMessage } from "@/features/ai-access/settings/lib/error-messages";
import { AGENT_ACCOUNT_COPY } from "@/features/ai-access/settings/lib/ki-copy";
import { formatUtcMoment } from "@/features/ai-access/settings/lib/moment";

/**
 * Granted OAuth clients, with the withdrawal that makes the list meaningful.
 *
 * Three outcomes, and they are not interchangeable. `not-configured` means
 * this deployment issues no grants at all, so the region explains the access
 * key path instead of showing an empty list that implies grants exist.
 * `unavailable` means the list could not be read, which must never render as
 * "nothing has access". Only a successful read shows an empty state.
 */

export function GrantsPanel({
  locale,
  ownerId,
  initial,
  oauthServerReady,
}: {
  readonly locale: Locale;
  readonly ownerId: string;
  readonly initial: RegionOutcome<OAuthGrantView>;
  readonly oauthServerReady: boolean;
}) {
  const copy = AGENT_ACCOUNT_COPY[locale];
  const [grants, setGrants] = useState<readonly OAuthGrantView[]>(
    initial.ok ? initial.items : [],
  );
  const [revoking, setRevoking] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const notConfigured =
    !oauthServerReady || (!initial.ok && initial.reason === "not-configured");

  if (notConfigured) {
    return (
      <div>
        <p className="text-lg font-bold">{copy.grantsSetupTitle}</p>
        <p className={`mt-1 ${KI_TEXT}`}>
          {copy.grantsSetupBody}
        </p>
      </div>
    );
  }

  if (!initial.ok) {
    return (
      <p
        role="alert"
        className={KI_TEXT}
      >
        {copy.grantsUnavailable}
      </p>
    );
  }

  async function handleRevoke(clientId: string) {
    setRevoking(clientId);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(OAUTH_GRANTS_ENDPOINT, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expectedOwnerId: ownerId, clientId }),
      });
      const payload = (await response.json().catch(() => null)) as {
        readonly error?: unknown;
      } | null;
      if (!response.ok) {
        setError(
          agentErrorMessage(
            "grant",
            payload?.error,
            locale,
            copy.grantUnknownError,
          ),
        );
        return;
      }
      setGrants((current) =>
        current.filter((grant) => grant.clientId !== clientId),
      );
      setNotice(copy.grantRevokedNotice);
    } catch {
      setError(copy.grantUnknownError);
    } finally {
      setRevoking(null);
    }
  }

  return (
    <div>
      {error ? (
        <p
          role="alert"
          className={`mb-4 ${KI_MESSAGE}`}
        >
          {error}
        </p>
      ) : null}
      {notice ? (
        <p
          role="status"
          className={`mb-4 ${KI_MESSAGE}`}
        >
          {notice}
        </p>
      ) : null}

      {grants.length === 0 ? (
        <p className={KI_TEXT}>
          {copy.grantsEmpty}
        </p>
      ) : (
        <ul
          aria-label={copy.grantsListLabel}
          className="border-b border-hairline"
        >
          {grants.map((grant) => (
            <li
              key={grant.clientId}
              className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3 border-t border-hairline py-5"
            >
              <div className="min-w-0">
                <p className="break-words text-lg font-bold">
                  {grant.clientName ?? grant.clientId}
                </p>
                <p className="mt-1 break-all font-mono text-[0.9375rem] text-muted-foreground">
                  {grant.clientId}
                </p>
                <p className={`mt-1 ${KI_TEXT}`}>
                  {copy.grantScopesLabel}
                  {": "}
                  {grant.scopes.length > 0
                    ? grant.scopes.join(", ")
                    : copy.grantNoScopes}
                </p>
                {grant.grantedAt ? (
                  <p className={`mt-1 ${KI_TEXT}`}>
                    {copy.grantGranted(
                      formatUtcMoment(grant.grantedAt, locale) ??
                        grant.grantedAt,
                    )}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => handleRevoke(grant.clientId)}
                disabled={revoking !== null}
                className={KI_BUTTON}
              >
                {revoking === grant.clientId
                  ? copy.grantRevoking
                  : copy.grantRevoke}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
