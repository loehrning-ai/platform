import type { ReactNode } from "react";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type { AgentRuntimeFeatures } from "@/lib/runtime-features";

/*
 * What the account does with a person's own AI programs and with their own
 * Anthropic key. Each part appears only where its function is switched on.
 * Facts come from src/features/ai-access and docs/agent-access.md.
 */

interface AgentAccessPrivacyProps {
  readonly locale: Locale;
  readonly agent: AgentRuntimeFeatures;
}

function AccountLink({ locale }: { readonly locale: Locale }) {
  const href = localizeHref("/konto/ki", locale);
  return (
    <a
      href={href}
      className="text-brand-orange underline underline-offset-4 hover:text-foreground"
    >
      {href}
    </a>
  );
}

const COPY: Record<
  Locale,
  {
    readonly tokens: (link: ReactNode) => ReactNode;
    readonly oauth: ReactNode;
    readonly events: (link: ReactNode) => ReactNode;
    readonly chat: (link: ReactNode) => ReactNode;
    readonly transcript: ReactNode;
    readonly basis: ReactNode;
    readonly retention: {
      readonly tokens: string;
      readonly oauth: string;
      readonly events: string;
      readonly key: string;
      readonly transcript: string;
    };
  }
> = {
  de: {
    tokens: (link) => (
      <>
        Unter {link} können Sie eigene KI-Programme mit dem Lernkonto
        verbinden. Dafür erzeugen Sie einen Zugriffsschlüssel. Supabase
        speichert den Namen, den Sie ihm geben, seine ersten Zeichen, einen
        SHA-256-Prüfwert und die Zeitpunkte der Erstellung, der letzten Nutzung
        und des Zurückziehens. Der Schlüssel selbst wird einmal angezeigt und
        nicht gespeichert. Ein verbundenes Programm kann Ihren Lernfortschritt
        und Ihren nächsten Lernschritt lesen. Ändern oder löschen kann es
        nichts. Was danach mit diesen Daten geschieht, bestimmt der Anbieter
        des Programms, das Sie verbunden haben.
      </>
    ),
    oauth: (
      <>
        Statt eines Schlüssels können Sie einem Programm eine Freigabe
        erteilen. Vorher zeigt die Seite /oauth/consent, wie das Programm heißt,
        wohin es Sie weiterleitet und welche Berechtigungen es verlangt. Stimmen
        Sie zu, erhält das Programm von Supabase ein Zugriffstoken und je nach
        Berechtigung Ihre Nutzerkennung und Ihre E-Mail-Adresse. Der
        Anmeldedienst Supabase behandelt das Token wie Ihre eigene Anmeldung.
        Ziehen Sie die Freigabe zurück, gilt ein bereits ausgestelltes Token
        noch bis zu seinem Ablauf.
      </>
    ),
    events: (link) => (
      <>
        Greift ein verbundenes Programm oder der Chat im Lernkonto auf die
        Plattform zu, speichert Supabase die Kontokennung, den Namen oder die
        Kennung des Programms, das benutzte Werkzeug, Erfolg oder Fehler, die
        Dauer und den Zeitpunkt. Suchanfragen, Inhalte und Ergebnisse stehen
        nicht in diesem Protokoll. Die letzten 50 Einträge sehen Sie unter{" "}
        {link}.
      </>
    ),
    chat: (link) => (
      <>
        Für den Chat unter {link} hinterlegen Sie Ihren eigenen API-Schlüssel
        von Anthropic. Er wird mit AES-256-GCM verschlüsselt in Supabase
        gespeichert, zusammen mit seinen letzten vier Zeichen und den
        Zeitpunkten der Speicherung und der letzten Prüfung. Schreiben Sie eine
        Nachricht, sendet der Server sie mit Ihrem Schlüssel an Anthropic PBC
        (USA). Mitgesendet werden bis zu 24 Nachrichten des bisherigen Verlaufs,
        die Kennung der Lektion, aus der Sie kommen, und die Ergebnisse der
        Werkzeuge, die der Chat benutzt. Dazu kann Ihr Lernfortschritt gehören.
        Für die Verarbeitung bei Anthropic gilt Ihr eigener Vertrag mit
        Anthropic, auch für die Aufbewahrungsdauer.
      </>
    ),
    transcript: (
      <>
        Der Chatverlauf wird nicht auf dem Server gespeichert. Er liegt nur in
        Ihrem Browser, getrennt nach Lernkonto.
      </>
    ),
    basis: (
      <>
        Rechtsgrundlage für diese Funktionen ist Art. 6 Abs. 1 lit. b DSGVO, für
        das Zugriffsprotokoll Art. 6 Abs. 1 lit. f DSGVO. Das berechtigte
        Interesse liegt darin, Zugriffe auf ein Lernkonto nachvollziehen und
        Missbrauch erkennen zu können.
      </>
    ),
    retention: {
      tokens:
        "Angaben zu Zugriffsschlüsseln für KI-Programme: bis zur Kontolöschung, auch wenn der Schlüssel schon zurückgezogen ist.",
      oauth:
        "Freigaben für KI-Programme: bis Sie sie zurückziehen oder das Lernkonto löschen.",
      events:
        "Zugriffsprotokoll der KI-Programme: 30 Tage; ein täglicher Löschjob entfernt ältere Einträge.",
      key: "Eigener API-Schlüssel von Anthropic: bis Sie ihn oder das Lernkonto löschen.",
      transcript:
        "Chatverlauf im Lernkonto: im Browser, bis Sie ihn oder die Browserdaten löschen.",
    },
  },
  en: {
    tokens: (link) => (
      <>
        At {link} you can connect your own AI programs to the learning account.
        You do this by creating an access token. Supabase stores the name you
        give it, its first characters, a SHA-256 digest, and the times it was
        created, last used, and revoked. The token itself is shown once and is
        not stored. A connected program can read your learning progress and
        your next learning step. It cannot change or delete anything. What
        happens to this data afterwards is decided by the provider of the
        program you connected.
      </>
    ),
    oauth: (
      <>
        Instead of a token you can grant a program access. The page
        /oauth/consent first shows what the program is called, where it will
        send you, and which permissions it asks for. If you agree, the program
        receives an access token from Supabase and, depending on the
        permission, your user ID and your email address. The sign-in service
        Supabase treats this token like your own sign-in. If you withdraw the
        grant, a token already issued remains valid until it expires.
      </>
    ),
    events: (link) => (
      <>
        When a connected program or the chat in the learning account accesses
        the platform, Supabase stores the account identifier, the name or
        identifier of the program, the tool used, success or failure, the
        duration, and the time. Search queries, content, and results are not
        part of this log. You can see the last 50 entries at {link}.
      </>
    ),
    chat: (link) => (
      <>
        For the chat at {link} you store your own Anthropic API key. It is kept
        in Supabase, encrypted with AES-256-GCM, together with its last four
        characters and the times it was stored and last checked. When you write
        a message, the server sends it to Anthropic PBC (USA) with your key. It
        also sends up to 24 messages of the conversation so far, the identifier
        of the lesson you came from, and the results of the tools the chat
        uses. These can include your learning progress. Processing at Anthropic
        is governed by your own contract with Anthropic, including how long
        data is kept there.
      </>
    ),
    transcript: (
      <>
        The conversation is not stored on the server. It exists only in your
        browser, separately for each learning account.
      </>
    ),
    basis: (
      <>
        The legal basis for these functions is Article 6(1)(b) GDPR, and for the
        access log Article 6(1)(f) GDPR. The legitimate interest is being able
        to trace access to a learning account and to detect misuse.
      </>
    ),
    retention: {
      tokens:
        "Details of access tokens for AI programs: until the account is deleted, even if the token has already been revoked.",
      oauth:
        "Grants for AI programs: until you withdraw them or delete the learning account.",
      events:
        "Access log of AI programs: 30 days; a daily deletion job removes older entries.",
      key: "Your own Anthropic API key: until you delete it or the learning account.",
      transcript:
        "Conversation in the account chat: in the browser until you delete it or the browser data.",
    },
  },
};

export function AgentAccessPrivacy({ locale, agent }: AgentAccessPrivacyProps) {
  if (!agent.agentAccess && !agent.oauthServer && !agent.byoChat) return null;
  const copy = COPY[locale];
  const link = <AccountLink locale={locale} />;
  return (
    <>
      {agent.agentAccess ? <p className="mt-2">{copy.tokens(link)}</p> : null}
      {agent.oauthServer ? <p className="mt-2">{copy.oauth}</p> : null}
      {agent.agentAccess || agent.byoChat ? (
        <p className="mt-2">{copy.events(link)}</p>
      ) : null}
      {agent.byoChat ? (
        <>
          <p className="mt-2">{copy.chat(link)}</p>
          <p className="mt-2">{copy.transcript}</p>
        </>
      ) : null}
      <p className="mt-2">{copy.basis}</p>
    </>
  );
}

export function AgentAccessRetention({
  locale,
  agent,
}: AgentAccessPrivacyProps) {
  const copy = COPY[locale].retention;
  return (
    <>
      {agent.agentAccess ? <li>{copy.tokens}</li> : null}
      {agent.oauthServer ? <li>{copy.oauth}</li> : null}
      {agent.agentAccess || agent.byoChat ? <li>{copy.events}</li> : null}
      {agent.byoChat ? (
        <>
          <li>{copy.key}</li>
          <li>{copy.transcript}</li>
        </>
      ) : null}
    </>
  );
}
