"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  SITE_CONTAINER,
  SITE_H1,
  SITE_LEAD,
  SITE_LINK,
} from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import { COURSE_CATALOG } from "@/features/courses/catalog/catalog";
import { localizeCatalog } from "@/features/courses/catalog/catalog-copy";
import type { CourseSlug } from "@/features/courses/core/types";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import {
  clearAccountLocalLearningData,
  getActiveProgressAccountId,
  resetCourse,
} from "@/features/courses/progress/lib/store";
import {
  beginAccountDeletion,
  cancelAccountDeletion,
  confirmAccountDeletion,
  getAccountDeletionControlState,
} from "@/features/courses/progress/lib/account-deletion-control";
import {
  type AccountDeletionLockLease,
  withAccountDeletionOriginLock,
} from "@/features/courses/progress/lib/account-deletion-lock";
import { ProgressSyncNotice } from "@/features/account/progress-sync/progress-sync-notice";
import { KONTO_H2, KONTO_TEXT } from "@/features/account/overview/components/section-frame";
import { isDefiniteDeleteFailure } from "@/features/account/privacy/lib/deletion-response-policy";

/** The heading on the left, the explanation and the controls on the right. */
const ROW =
  "grid gap-x-16 gap-y-6 border-t border-foreground py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:py-20";

const FOCUS =
  "outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-foreground";

const CONTROL = `${FOCUS} inline-flex min-h-11 max-w-full cursor-pointer items-center justify-center rounded-md border px-5 py-2 text-center text-[1.0625rem] font-bold leading-snug disabled:cursor-not-allowed disabled:border-track disabled:bg-track disabled:text-muted-foreground`;
const CONTROL_MAIN =
  "border-brand-orange bg-brand-orange text-white hover:border-kupfer-dark hover:bg-kupfer-dark";
const CONTROL_QUIET = "border-foreground bg-background hover:bg-card-hover";
const CONTROL_DANGER =
  "border-red-700 bg-background text-destructive hover:bg-card-hover";
/** The second, final press of a reset or a deletion. */
const CONTROL_CONFIRM = "border-red-700 bg-red-700 text-white hover:bg-red-800";
const CONTROL_CANCEL = `${FOCUS} inline-flex min-h-11 cursor-pointer items-center text-[1.0625rem] font-bold underline decoration-1 underline-offset-[5px] hover:decoration-[3px]`;
const DISCLOSURE = `${FOCUS} flex min-h-11 w-fit cursor-pointer items-center text-[1.0625rem] font-bold underline decoration-1 underline-offset-[5px] hover:decoration-[3px] [&::-webkit-details-marker]:hidden`;

function localized(locale: Locale, de: string, en: string): string {
  return locale === "en" ? en : de;
}

function exportPreflightErrorMessage(
  locale: Locale,
  errorCode: unknown,
  status: number,
): string {
  switch (errorCode) {
    case "account_owner_mismatch":
      return localized(
        locale,
        "Die Kontozuordnung hat sich geändert. Lade die Seite neu und starte den Export erneut.",
        "The account assignment changed. Reload the page and start the export again.",
      );
    case "auth_not_configured":
      return localized(
        locale,
        "Der Datenexport ist in dieser Umgebung nicht eingerichtet.",
        "Data export is not configured in this environment.",
      );
    case "auth_unavailable":
      return localized(
        locale,
        "Die Anmeldung lässt sich gerade nicht prüfen. Es wurde kein Export gestartet.",
        "Your sign-in cannot be checked right now. No export was started.",
      );
    case "export_store_unavailable":
      return localized(
        locale,
        "Der Export-Speicher ist gerade nicht erreichbar.",
        "The export store is unavailable right now.",
      );
    case "unauthorized":
      return localized(
        locale,
        "Deine Anmeldung ist abgelaufen. Melde dich neu an und starte den Export erneut.",
        "Your sign-in has expired. Sign in again and restart the export.",
      );
    default:
      return localized(
        locale,
        `Der Datenexport konnte nicht vorbereitet werden (Fehler ${status}).`,
        `The data export could not be prepared (error ${status}).`,
      );
  }
}

function unknownDeleteStatusMessage(locale: Locale): string {
  return localized(
    locale,
    "Der Löschstatus ist unklar. Sende die Löschung nicht erneut. Lade die Seite neu: Klappt keine Anmeldung mehr, ist das Konto gelöscht. Sonst schreib an tim@loehrning.ai.",
    "The deletion status is unclear. Do not submit the deletion again. Reload the page: if you cannot sign in, the account is deleted. Otherwise email tim@loehrning.ai.",
  );
}

/**
 * The message for a refusal whose control flow provably ended before the
 * account was deleted. Every code reaching here passed
 * `isDefiniteDeleteFailure`, so the account still exists and a retry is safe;
 * only the two codes that need their own instruction get one.
 */
function definiteDeleteFailureMessage(
  locale: Locale,
  errorCode: unknown,
  status: number,
): string {
  if (status === 403 && errorCode === "reauthentication_required") {
    return localized(
      locale,
      "Zur Sicherheit: Melde dich ab und erneut mit einer verfügbaren Anmeldemethode an. Danach ist die Kontolöschung 15 Minuten lang freigegeben.",
      "For security, sign out and sign in again with an available sign-in method. Account deletion then stays unlocked for 15 minutes.",
    );
  }
  if (status === 503 && errorCode === "pre_delete_incomplete") {
    return localized(
      locale,
      "Ein Vorbereitungsschritt der Löschung ist fehlgeschlagen. Konto, Anmeldung und Daten sind unverändert. Versuche es später erneut.",
      "A preparation step of the deletion failed. Account, sign-in and data are unchanged. Try again later.",
    );
  }
  return localized(locale, `Fehler ${status}`, `Error ${status}`);
}

type PrivacyControl = "export" | "reset" | "delete";

interface ControlFailure {
  readonly control: PrivacyControl;
  readonly message: string;
}

/** Shown right above the button that failed, not at the top of the page. */
function FailureMessage({
  control,
  failure,
}: {
  readonly control: PrivacyControl;
  readonly failure: ControlFailure | null;
}) {
  return failure?.control === control ? (
    <p
      role="alert"
      className="mt-6 max-w-[62ch] text-lg font-bold leading-relaxed text-destructive"
    >
      {failure.message}
    </p>
  ) : null;
}

export function DatenschutzClient({
  locale = "de",
}: {
  readonly locale?: Locale;
}) {
  const courses = localizeCatalog(COURSE_CATALOG, locale);
  const [exportState, setExportState] = useState<
    "idle" | "loading" | "started" | "error"
  >("idle");
  const [resetStates, setResetStates] = useState<
    Record<string, "idle" | "confirming" | "loading" | "done" | "error">
  >({});
  const [deleteState, setDeleteState] = useState<
    "idle" | "confirming" | "loading" | "error" | "unknown"
  >("idle");
  const [failure, setFailure] = useState<ControlFailure | null>(null);
  const fail = (control: PrivacyControl, message: string) =>
    setFailure({ control, message });
  const resetButtonRefs = useRef<
    Partial<Record<CourseSlug, HTMLButtonElement | null>>
  >({});
  const deleteButtonRef = useRef<HTMLButtonElement | null>(null);

  async function handleExport() {
    setExportState("loading");
    setFailure(null);
    const accountId = getActiveProgressAccountId();
    if (!accountId) {
      setExportState("error");
      fail(
        "export",
        localized(
          locale,
          "Die Kontozuordnung ist noch nicht sicher bestätigt. Lade die Seite neu und starte den Export dann erneut.",
          "The account assignment is not yet safely verified. Reload the page, then restart the export.",
        ),
      );
      return;
    }
    try {
      const res = await fetch("/api/account/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expectedOwnerId: accountId,
          preflight: true,
        }),
      });
      const payload = (await res.json().catch(() => null)) as {
        readonly error?: unknown;
        readonly ready?: unknown;
        readonly ownerId?: unknown;
      } | null;
      if (!res.ok) {
        throw new Error(
          exportPreflightErrorMessage(locale, payload?.error, res.status),
        );
      }
      if (payload?.ready !== true || payload.ownerId !== accountId) {
        throw new Error(
          localized(
            locale,
            "Der Datenexport konnte nicht sicher vorbereitet werden.",
            "The data export could not be prepared safely.",
          ),
        );
      }
      if (getActiveProgressAccountId() !== accountId) {
        throw new Error(
          localized(
            locale,
            "Die Kontozuordnung hat sich während des Exports geändert. Es wurde keine Datei gespeichert.",
            "The account assignment changed during export. No file was saved.",
          ),
        );
      }

      // Submit the actual export as a native attachment download. The browser
      // streams the response directly to its download manager; the page never
      // holds the potentially large JSON body, parsed object, and Blob in
      // memory at the same time.
      const form = document.createElement("form");
      form.method = "POST";
      form.action = "/api/account/export";
      form.hidden = true;
      form.acceptCharset = "UTF-8";
      const owner = document.createElement("input");
      owner.type = "hidden";
      owner.name = "expectedOwnerId";
      owner.value = accountId;
      form.appendChild(owner);
      const language = document.createElement("input");
      language.type = "hidden";
      language.name = "locale";
      language.value = locale;
      form.appendChild(language);
      document.body.appendChild(form);
      try {
        form.requestSubmit();
      } finally {
        form.remove();
      }
      // A successful Content-Disposition response starts a browser-managed
      // download without navigating away. An early server failure deliberately
      // renders its small, accessible error document in this tab instead of
      // disappearing inside a hidden frame.
      setExportState("started");
    } catch (err) {
      setExportState("error");
      fail(
        "export",
        err instanceof Error
          ? err.message
          : localized(locale, "Unbekannter Fehler", "Unknown error"),
      );
    }
  }

  async function handleResetCourse(slug: CourseSlug) {
    if ((resetStates[slug] ?? "idle") !== "confirming") {
      setResetStates((states) => ({ ...states, [slug]: "confirming" }));
      setFailure(null);
      return;
    }

    setResetStates((s) => ({ ...s, [slug]: "loading" }));
    setFailure(null);
    const accountId = getActiveProgressAccountId();
    if (!accountId) {
      setResetStates((states) => ({ ...states, [slug]: "error" }));
      fail(
        "reset",
        localized(
          locale,
          "Die Kontozuordnung ist noch nicht sicher bestätigt. Lade die Seite neu und setze den Kurs dann zurück.",
          "The account assignment is not yet safely verified. Reload the page, then reset the course.",
        ),
      );
      return;
    }
    try {
      const res = await fetch("/api/account/reset-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseSlug: slug,
          expectedOwnerId: accountId,
        }),
      });
      if (!res.ok) {
        throw new Error(
          localized(locale, `Fehler ${res.status}`, `Error ${res.status}`),
        );
      }
      const body = (await res.json()) as {
        readonly ownerId?: unknown;
        readonly resetAt?: unknown;
      };
      if (
        body.ownerId !== accountId ||
        typeof body.resetAt !== "string" ||
        !Number.isFinite(Date.parse(body.resetAt))
      ) {
        throw new Error(
          localized(
            locale,
            "Ungültige Reset-Bestätigung",
            "Invalid reset confirmation",
          ),
        );
      }
      if (getActiveProgressAccountId() !== accountId) {
        throw new Error(
          localized(
            locale,
            "Die Kontozuordnung hat sich während des Zurücksetzens geändert. Lokale Daten sind unverändert.",
            "The account assignment changed during the reset. Local data is unchanged.",
          ),
        );
      }
      // Delete the matching browser slice only after the server confirms the
      // row deletion. Otherwise the monotonic sync layer can recreate the
      // deleted server progress from stale local state.
      resetCourse(slug, body.resetAt);
      setResetStates((s) => ({ ...s, [slug]: "done" }));
    } catch (err) {
      setResetStates((s) => ({ ...s, [slug]: "error" }));
      fail(
        "reset",
        err instanceof Error
          ? err.message
          : localized(locale, "Unbekannter Fehler", "Unknown error"),
      );
    }
  }

  function cancelResetCourse(slug: CourseSlug) {
    resetButtonRefs.current[slug]?.focus();
    setResetStates((states) => ({ ...states, [slug]: "idle" }));
  }

  function cancelDelete() {
    deleteButtonRef.current?.focus();
    setDeleteState("idle");
  }

  async function performAccountDeletion(
    accountId: string,
    lease: AccountDeletionLockLease,
  ) {
    const deletionEpoch = beginAccountDeletion(accountId);
    if (!deletionEpoch) {
      const existing = getAccountDeletionControlState();
      if (existing.phase === "pending" || existing.phase === "confirmed") {
        setDeleteState("unknown");
        fail(
          "delete",
          localized(
            locale,
            "In diesem Browser läuft bereits eine Kontolöschung oder wartet auf Bestätigung, deshalb wurde keine weitere Anfrage gesendet. Lade die Seite neu und prüfe den Kontostatus.",
            "An account deletion is already running or awaiting confirmation in this browser, so no further request was sent. Reload the page and check the account status.",
          ),
        );
      } else {
        setDeleteState("error");
        fail(
          "delete",
          localized(
            locale,
            "Die Löschung konnte lokal nicht sicher vorbereitet werden. Es wurde keine Löschanfrage gesendet. Lade die Seite neu und prüfe, ob der Browser Website-Daten speichern darf.",
            "The deletion could not be prepared safely in the browser. No deletion request was sent. Reload the page and check that the browser may store site data.",
          ),
        );
      }
      return;
    }

    let res: Response;
    try {
      res = await fetch("/api/account/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expectedOwnerId: accountId }),
      });
    } catch {
      // A lost client response cannot prove whether the server committed the
      // deletion. Keep sync paused and local data untouched.
      setDeleteState("unknown");
      fail(
        "delete",
        localized(
          locale,
          "Wegen eines Verbindungsfehlers ist der Löschstatus unklar. Sende die Löschung nicht erneut. Lade die Seite neu: Klappt keine Anmeldung mehr, ist das Konto gelöscht. Sonst schreib an tim@loehrning.ai.",
          "Because of a connection error, the deletion status is unclear. Do not submit the deletion again. Reload the page: if you cannot sign in, the account is deleted. Otherwise email tim@loehrning.ai.",
        ),
      );
      return;
    }

    const body = (await res.json().catch(() => null)) as {
      readonly error?: unknown;
      readonly deleted?: unknown;
      readonly ownerId?: unknown;
    } | null;

    if (!res.ok) {
      // Only exact application errors whose control flow ends before deletion,
      // or whose reconciliation confirms the account still exists, are safe
      // to cancel. A proxy/CDN error or unknown payload can arrive after the
      // server committed, so it must keep synchronization paused.
      if (!isDefiniteDeleteFailure(body?.error, res.status)) {
        setDeleteState("unknown");
        fail("delete", unknownDeleteStatusMessage(locale));
        return;
      }

      if (!cancelAccountDeletion(deletionEpoch)) {
        // The server rejected the request before deletion, but another tab or
        // a failed storage write prevented durable release of the local sync
        // barrier. Do not enable another request until ownership is reconciled.
        setDeleteState("unknown");
        fail(
          "delete",
          localized(
            locale,
            "Der Server hat die Löschung abgelehnt, aber die lokale Sperre konnte nicht sicher aufgehoben werden. Sende sie nicht erneut, lade die Seite neu und prüfe den Kontostatus.",
            "The server rejected the deletion, but the local block could not be released safely. Do not resubmit; reload the page and check the account status.",
          ),
        );
        return;
      }
      setDeleteState("error");
      fail(
        "delete",
        definiteDeleteFailureMessage(locale, body?.error, res.status),
      );
      return;
    }

    if (body?.deleted !== true || body.ownerId !== accountId) {
      // An invalid success payload has the same ambiguity as a lost response.
      setDeleteState("unknown");
      fail(
        "delete",
        localized(
          locale,
          "Der Server hat die Löschung nicht eindeutig bestätigt. Sende sie nicht erneut; deine lokalen Lerndaten bleiben, bis der Kontostatus geklärt ist.",
          "The server did not confirm the deletion unambiguously. Do not resubmit; your local learning data stays until the account status is resolved.",
        ),
      );
      return;
    }

    if (!confirmAccountDeletion(deletionEpoch, accountId, lease)) {
      // The server deleted the account, but the browser could not publish the
      // complete cross-tab cleanup protocol. Do not redirect while another tab
      // may still need explicit recovery.
      setDeleteState("unknown");
      fail(
        "delete",
        localized(
          locale,
          "Das Konto ist gelöscht, aber die lokale Bereinigung konnte nicht vollständig koordiniert werden. Die Synchronisierung bleibt gesperrt; öffne die Seite in keinem weiteren Tab und schreib an tim@loehrning.ai.",
          "The account is deleted, but the local cleanup could not be coordinated completely. Sync stays blocked; do not open the page in other tabs and contact tim@loehrning.ai.",
        ),
      );
      return;
    }
    // The active owner may have changed while the request was in flight.
    // Delete only the account identity captured before the request.
    clearAccountLocalLearningData(accountId);
    window.location.href = localizeHref("/", locale);
  }

  async function handleDelete() {
    if (deleteState !== "confirming") {
      setDeleteState("confirming");
      return;
    }
    const accountId = getActiveProgressAccountId();
    if (!accountId) {
      setDeleteState("error");
      fail(
        "delete",
        localized(
          locale,
          "Die Kontozuordnung ist noch nicht sicher bestätigt. Lade die Seite neu und starte die Löschung dann erneut.",
          "The account assignment is not yet safely verified. Reload the page, then restart the deletion.",
        ),
      );
      return;
    }

    // One origin-global Web Lock makes DELETE single-flight across tabs and
    // accounts. The deletion scalar and storage cutover are also global; two
    // account-specific locks could otherwise publish competing generations.
    setDeleteState("loading");
    setFailure(null);
    const result = await withAccountDeletionOriginLock(
      { ifAvailable: true },
      (lease) => performAccountDeletion(accountId, lease),
    );
    if (result.kind === "acquired") return;
    if (result.kind === "contended") {
      setDeleteState("unknown");
      fail(
        "delete",
        localized(
          locale,
          "In einem anderen Tab läuft bereits eine Kontolöschung. Warte dort auf das Ergebnis und lade diese Seite danach neu; von hier wurde nichts gesendet.",
          "An account deletion is already running in another tab. Wait for the result there, then reload this page; nothing was sent from here.",
        ),
      );
      return;
    }
    if (result.kind === "operation-failed") {
      setDeleteState("unknown");
      fail("delete", unknownDeleteStatusMessage(locale));
      return;
    }
    setDeleteState("error");
    fail(
      "delete",
      localized(
        locale,
        "Die Löschsperre konnte nicht sicher aktiviert werden, deshalb ist hier keine sichere tabübergreifende Kontolöschung möglich. Es wurde keine Löschanfrage gesendet.",
        "The deletion lock could not be activated safely, so no safe cross-tab account deletion is possible here. No deletion request was sent.",
      ),
    );
  }

  return (
    <section aria-labelledby="account-privacy-title" className="break-words">
      <div className={cx(SITE_CONTAINER, "pb-10 pt-8 lg:pb-16 lg:pt-14")}>
        <nav
          aria-label={localized(
            locale,
            "Kontonavigation",
            "Account navigation",
          )}
        >
          <Link
            href={localizeHref("/konto", locale)}
            className={cx(SITE_LINK, "text-[1.0625rem]")}
          >
            {localized(locale, "Zurück zum Konto", "Back to account")}
          </Link>
        </nav>

        <h1
          id="account-privacy-title"
          className={cx(SITE_H1, "mt-5 max-w-[18ch] hyphens-auto lg:mt-8")}
        >
          {localized(
            locale,
            "Datenschutz & Datenverwaltung",
            "Privacy and data management",
          )}
        </h1>
        <p
          className={cx(SITE_LEAD, "mt-6 max-w-[52ch] text-muted-foreground")}
        >
          {localized(
            locale,
            "Du kannst deine Daten exportieren, den Kursfortschritt zurücksetzen oder das Konto löschen.",
            "Export your data, reset course progress or delete your account.",
          )}
        </p>

        <ProgressSyncNotice
          locale={locale}
          className="mt-8 max-w-[62ch] text-[1.0625rem] font-bold leading-relaxed"
        />
      </div>

      <article data-privacy-control="export" className={SITE_CONTAINER}>
        <div className={ROW}>
          <h2 className={KONTO_H2}>
            {localized(
              locale,
              "Meine Daten exportieren (Art. 20 DSGVO)",
              "Export my data (Article 20 GDPR)",
            )}
          </h2>
          <div className="min-w-0">
            <p className={KONTO_TEXT}>
              {localized(
                locale,
                "Du erhältst eine JSON-Datei mit E-Mail-Adresse, Kursfortschritt, historischen Quizversuchen, Dokumenten aus dem Lebenslauf-Editor und Exportzeitpunkt.",
                "You receive a JSON file with your email address, course progress, historical quiz attempts, resume editor documents and the export time.",
              )}
            </p>
            <p className={cx(KONTO_TEXT, "mt-3")}>
              {localized(
                locale,
                "Dazu kommen deine Identitätsdaten aus der Anmeldung, einzeln je verknüpfter Anmeldeidentität: Anmeldeverfahren, Kontokennung beim Anmeldedienst und Bestätigungsstatus der E-Mail, bei Google oder GitHub auch Name und Profilbild-Adresse, bei GitHub der Benutzername.",
                "It also holds your identity data from sign-in, listed for each linked sign-in identity: sign-in method, account identifier at the sign-in service and email verification status, with Google or GitHub also name and profile-picture address, with GitHub the username.",
              )}
            </p>
            <p className={cx(KONTO_TEXT, "mt-3")}>
              {localized(locale, "Prüfe, dass", "Check that")}{" "}
              <code className="font-mono text-[0.9em] text-foreground">
                export_complete
              </code>{" "}
              {localized(locale, "auf", "is set to")}{" "}
              <code className="font-mono text-[0.9em] text-foreground">
                true
              </code>
              {localized(locale, " steht. Das Feld", ". The field")}{" "}
              <code className="font-mono text-[0.9em] text-foreground">
                sections
              </code>{" "}
              {localized(
                locale,
                "nennt jeden Datenbereich mit Status, auch Werkzeug-Dokumente, sobald dieser Server sie betreibt. So siehst du, ob ein Bereich leer oder unlesbar war.",
                "lists every data area with its status, including tool documents once this server hosts them, so you can tell an empty area from an unreadable one.",
              )}
            </p>
            <FailureMessage control="export" failure={failure} />
            <button
              type="button"
              onClick={handleExport}
              disabled={exportState === "loading"}
              aria-busy={exportState === "loading"}
              className={cx(CONTROL, CONTROL_MAIN, "mt-6")}
            >
              {exportState === "loading"
                ? localized(locale, "Wird exportiert…", "Exporting…")
                : exportState === "started"
                  ? localized(locale, "Erneut herunterladen", "Download again")
                  : localized(locale, "Daten herunterladen", "Download data")}
            </button>
            {exportState === "started" ? (
              <p
                role="status"
                aria-live="polite"
                className={cx(KONTO_TEXT, "mt-4")}
              >
                {localized(
                  locale,
                  "Der Download wurde angefordert. Öffne die JSON-Datei erst, wenn er fertig ist, und prüfe den Marker",
                  "The download was requested. Open the JSON file once it has finished and check the marker",
                )}{" "}
                <code className="font-mono text-[0.9em] text-foreground">
                  export_complete
                </code>
                .
              </p>
            ) : null}
          </div>
        </div>
      </article>

      <article data-privacy-control="reset" className={SITE_CONTAINER}>
        <div className={ROW}>
          <h2 className={KONTO_H2}>
            {localized(
              locale,
              "Kursfortschritt zurücksetzen",
              "Reset course progress",
            )}
          </h2>
          <div className="min-w-0">
            <details>
              <summary className={DISCLOSURE}>
                {localized(
                  locale,
                  "Was zurückgesetzt wird",
                  "What a reset deletes",
                )}
              </summary>
              <p className={cx(KONTO_TEXT, "mt-1")}>
                {localized(
                  locale,
                  "Löscht Lektionen, Quiz- und Abschlussstatus eines Kurses auf dem Server und in diesem Browser. Andere Kurse sowie kursübergreifende XP, Badges, Streaks und Checkpoints bleiben. Der Server behält den Reset-Zeitpunkt als Schutz gegen veraltete Geräte; er steht im Export und verschwindet mit dem Konto.",
                  "Deletes lesson, quiz and completion status for one course on the server and in this browser. Other courses and cross-course XP, badges, streaks and checkpoints stay. The server keeps the reset time to guard against stale devices; it appears in the export and is deleted with the account.",
                )}
              </p>
            </details>
            <FailureMessage control="reset" failure={failure} />
            <ul className="mt-4 border-b border-hairline">
              {/*
                COURSE_CATALOG is the canonical list of live courses using the
                unified local and server progress engine. Raw slugs never become
                labels on this compliance-sensitive page.
              */}
              {courses.map((course) => {
                const slug = course.slug;
                const state = resetStates[slug] ?? "idle";
                const confirmationId = `reset-confirmation-${slug}`;
                const resetAction =
                  state === "loading"
                    ? localized(locale, "Zurücksetzen…", "Resetting…")
                    : state === "done"
                      ? localized(locale, "Zurückgesetzt", "Reset")
                      : state === "confirming"
                        ? localized(
                            locale,
                            "Ja, endgültig zurücksetzen",
                            "Yes, reset permanently",
                          )
                        : localized(locale, "Zurücksetzen", "Reset");
                const cancelAction = localized(locale, "Abbrechen", "Cancel");
                return (
                  <li
                    key={slug}
                    className="grid min-w-0 gap-3 border-t border-hairline py-4"
                  >
                    <div className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                      <span className="min-w-0 break-words text-lg font-bold">
                        {course.title}
                      </span>
                      <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2">
                        <button
                          ref={(node) => {
                            resetButtonRefs.current[slug] = node;
                          }}
                          type="button"
                          onClick={() => handleResetCourse(slug)}
                          disabled={state === "loading" || state === "done"}
                          aria-label={`${resetAction}: ${course.title}`}
                          aria-busy={state === "loading"}
                          aria-expanded={state === "confirming"}
                          aria-controls={
                            state === "confirming" ? confirmationId : undefined
                          }
                          aria-describedby={
                            state === "confirming" ? confirmationId : undefined
                          }
                          className={cx(
                            CONTROL,
                            state === "confirming"
                              ? CONTROL_CONFIRM
                              : CONTROL_QUIET,
                          )}
                        >
                          {resetAction}
                        </button>
                        {state === "confirming" ? (
                          <button
                            type="button"
                            onClick={() => cancelResetCourse(slug)}
                            aria-label={`${cancelAction}: ${course.title}`}
                            className={CONTROL_CANCEL}
                          >
                            {cancelAction}
                          </button>
                        ) : null}
                      </div>
                    </div>
                    {state === "confirming" ? (
                      <p
                        id={confirmationId}
                        role="alert"
                        className="max-w-[62ch] text-[1.0625rem] font-bold leading-relaxed text-destructive"
                      >
                        {localized(
                          locale,
                          `Fortschritt für ${course.title} wirklich zurücksetzen? Lektionen, Quiz- und Abschlussstatus werden auf dem Server und in diesem Browser gelöscht.`,
                          `Reset progress for ${course.title}? Lesson, quiz and completion status will be deleted on the server and in this browser.`,
                        )}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </article>

      <article data-privacy-control="delete" className={SITE_CONTAINER}>
        <div className={ROW}>
          <h2 className={KONTO_H2}>
            {localized(
              locale,
              "Konto löschen (Art. 17 DSGVO)",
              "Delete account (Article 17 GDPR)",
            )}
          </h2>
          <div className="min-w-0">
            <p className="max-w-[62ch] text-[1.0625rem] leading-relaxed">
              {localized(
                locale,
                "Löscht dauerhaft dein Lernkonto, deine E-Mail-Adresse, den Kursfortschritt auf dem Server, historische Bewertungsversuche und den bei der Anmeldung gespeicherten Identitätsdatensatz, bei Google samt Kontokennung, Name und Profilbild-Adresse. Das lässt sich nicht rückgängig machen.",
                "Permanently deletes your learning account, email address, server-side course progress, historical assessment attempts and the identity record stored at sign-in, with Google including account identifier, name and profile-picture address. This cannot be undone.",
              )}
            </p>
            <details className="mt-3">
              <summary className={DISCLOSURE}>
                {localized(
                  locale,
                  "Technische Lösch- und Sperrmarker",
                  "Technical deletion and stale-tab markers",
                )}
              </summary>
              <p className={cx(KONTO_TEXT, "mt-1")}>
                {localized(
                  locale,
                  "Pseudonyme Zähler zum Missbrauchsschutz und zwischengespeicherte KI-Antworten enthalten keine rohe Kontokennung und laufen nach den Fristen der Datenschutzerklärung aus. Nach der Löschung bleibt ein lokaler Löschmarker mit der technischen Kontokennung höchstens 30 Tage, damit auch pausierte Tabs ihre Lerndaten entfernen. Danach sperren eine zufällige technische Generation und eine per SHA-256 aus der Kontokennung abgeleitete Löschkennung ohne rohe Kontokennung veraltete Tabs dauerhaft. Es bleiben höchstens 128 solcher Kennungen; bei mehr ersetzt eine globale Generation die einzelnen, nur die Kennung der laufenden Löschung bleibt, damit sie sich sicher erneut verarbeiten lässt.",
                  "Pseudonymous abuse-prevention counters and cached AI responses hold no raw account identifier and expire under the periods in the privacy policy. After deletion, a local deletion marker with the technical account identifier stays for at most 30 days, so suspended tabs also remove their learning data. After that, a random technical generation and a deletion identifier derived with SHA-256 from the account identifier, without the raw identifier, block stale tabs permanently. At most 128 such identifiers are kept; beyond that, a global generation replaces the individual ones, and only the current deletion's identifier stays so it can be processed again safely.",
                )}
              </p>
            </details>
            {deleteState === "confirming" ? (
              <p
                id="delete-account-confirmation"
                role="alert"
                className="mt-6 max-w-[62ch] text-lg font-bold leading-relaxed text-destructive"
              >
                {localized(
                  locale,
                  "Bist du sicher? Lernkonto, E-Mail-Adresse, Fortschritt und Bewertungsversuche werden endgültig gelöscht.",
                  "Are you sure? Learning account, email address, progress and assessment attempts will be deleted for good.",
                )}
              </p>
            ) : null}
            <FailureMessage control="delete" failure={failure} />
            <div className="mt-5 flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2">
              <button
                ref={deleteButtonRef}
                type="button"
                onClick={handleDelete}
                disabled={
                  deleteState === "loading" || deleteState === "unknown"
                }
                aria-busy={deleteState === "loading"}
                aria-expanded={deleteState === "confirming"}
                aria-controls={
                  deleteState === "confirming"
                    ? "delete-account-confirmation"
                    : undefined
                }
                className={cx(
                  CONTROL,
                  deleteState === "confirming"
                    ? CONTROL_CONFIRM
                    : CONTROL_DANGER,
                )}
              >
                {deleteState === "loading"
                  ? localized(locale, "Wird gelöscht…", "Deleting…")
                  : deleteState === "unknown"
                    ? localized(
                        locale,
                        "Löschstatus unklar",
                        "Deletion status unknown",
                      )
                    : deleteState === "confirming"
                      ? localized(
                          locale,
                          "Ja, Konto endgültig löschen",
                          "Yes, delete account permanently",
                        )
                      : localized(locale, "Konto löschen", "Delete account")}
              </button>
              {deleteState === "confirming" ? (
                <button
                  type="button"
                  onClick={cancelDelete}
                  className={CONTROL_CANCEL}
                >
                  {localized(locale, "Abbrechen", "Cancel")}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}
