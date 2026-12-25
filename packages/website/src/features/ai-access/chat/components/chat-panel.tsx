"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/locale";
import { KI_BUTTON, KI_BUTTON_MAIN, KI_INPUT, KI_LABEL, KI_MESSAGE, KI_TEXT } from "@/features/ai-access/settings/controls";
import {
  decodeAccountChatEvent,
  type AccountChatStreamEvent,
} from "@/features/ai-access/chat/lib/protocol";
import {
  getLearningOwnerContext,
  getOwnedLocalLearningItem,
  setOwnedLocalLearningItem,
} from "@/features/courses/progress/lib/browser-learning-storage";
import { useLearningOwnerGeneration } from "@/features/courses/progress/lib/use-learning-owner-generation";
import { ACCOUNT_CHAT_ENDPOINT } from "../../settings/lib/agent-account-contract";
import { ndjsonLines, nextTurnId } from "../lib/chat-stream";
import {
  appendTurn,
  CHAT_TRANSCRIPT_STORAGE_KEY,
  parseStoredTranscript,
  replaceTurn,
  serializeTranscript,
  toRequestMessages,
  type ChatTurn,
} from "../lib/chat-transcript";
import { agentErrorMessage } from "../../settings/lib/error-messages";
import { AGENT_ACCOUNT_COPY } from "../../settings/lib/ki-copy";

/**
 * The account chat, with no provider SDK in the bundle.
 *
 * The route answers newline-delimited JSON, so reading it needs a fetch, a
 * reader, and a decoder. Everything an agent SDK would add here is server
 * work that has already happened by the time the first line arrives.
 *
 * The transcript lives in this browser under the account namespace of the
 * learning storage, so two accounts on one machine never see each other's
 * conversation, and a sign-out that changes the owner drops the panel back to
 * an empty transcript instead of showing the previous account's messages.
 */

export interface ChatLessonContext {
  /** Canonical lesson:// address the route accepts as reading context. */
  readonly uri: string;
  /** Short human label for the chip. */
  readonly label: string;
}

export function ChatPanel({
  locale,
  ownerId,
  models,
  hasKey,
  lesson,
}: {
  readonly locale: Locale;
  readonly ownerId: string;
  readonly models: readonly string[];
  readonly hasKey: boolean;
  readonly lesson: ChatLessonContext | null;
}) {
  const copy = AGENT_ACCOUNT_COPY[locale];
  const messageFieldId = useId();
  const modelFieldId = useId();
  const ownerGeneration = useLearningOwnerGeneration();
  const [loadedGeneration, setLoadedGeneration] = useState<number | null>(null);
  const [turns, setTurns] = useState<readonly ChatTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [model, setModel] = useState(models[0] ?? "");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lessonAttached, setLessonAttached] = useState(true);
  const abortRef = useRef<AbortController | null>(null);

  // Load once per owner. A changed generation means a different account (or an
  // unresolved one), so the previous transcript must not stay on screen.
  useEffect(() => {
    let restored: readonly ChatTurn[] = [];
    if (getLearningOwnerContext().kind !== "unknown") {
      try {
        restored = parseStoredTranscript(
          getOwnedLocalLearningItem(CHAT_TRANSCRIPT_STORAGE_KEY),
        );
      } catch {
        restored = [];
      }
    }
    setTurns(restored);
    setLoadedGeneration(ownerGeneration);
  }, [ownerGeneration]);

  // Persist only what was loaded for this exact owner, so an in-flight
  // account switch cannot write one account's messages into another's key.
  useEffect(() => {
    if (loadedGeneration !== ownerGeneration) return;
    const owner = getLearningOwnerContext();
    if (owner.kind === "unknown" || owner.generation !== ownerGeneration) return;
    try {
      setOwnedLocalLearningItem(
        CHAT_TRANSCRIPT_STORAGE_KEY,
        serializeTranscript(turns),
        ownerGeneration,
      );
    } catch {
      // Storage can be unavailable (private mode, blocked site data). The
      // conversation continues in memory.
    }
  }, [turns, loadedGeneration, ownerGeneration]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const ready = loadedGeneration === ownerGeneration;

  const applyEvent = useCallback(
    (event: AccountChatStreamEvent, answerId: string) => {
      if (event.type === "text") {
        // Appending inside the updater keeps the accumulated answer in state
        // rather than in a mutable box beside it, so a delta can never be
        // applied to a stale copy of the turn.
        setTurns((current) =>
          replaceTurn(current, answerId, (turn) => ({
            ...turn,
            content: turn.content + event.text,
          })),
        );
        return;
      }
      if (event.type === "tool") {
        setTurns((current) =>
          replaceTurn(current, answerId, (turn) =>
            turn.tools.includes(event.name)
              ? turn
              : { ...turn, tools: [...turn.tools, event.name] },
          ),
        );
        return;
      }
      if (event.type === "error") {
        setError(
          agentErrorMessage("chat", event.error, locale, copy.chatUnknownError),
        );
      }
    },
    [copy.chatUnknownError, locale],
  );

  async function handleSend(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (question.length === 0 || streaming || !hasKey || !ready) return;

    const askedTurn: ChatTurn = {
      id: nextTurnId("user"),
      role: "user",
      content: question,
      tools: [],
    };
    const answerId = nextTurnId("assistant");
    const withQuestion = appendTurn(turns, askedTurn);
    const messages = toRequestMessages(withQuestion);

    setTurns(
      appendTurn(withQuestion, {
        id: answerId,
        role: "assistant",
        content: "",
        tools: [],
      }),
    );
    setDraft("");
    setError(null);
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const response = await fetch(ACCOUNT_CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          expectedOwnerId: ownerId,
          locale,
          ...(model ? { model } : {}),
          ...(lesson && lessonAttached ? { lessonUri: lesson.uri } : {}),
          messages,
        }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          readonly error?: unknown;
        } | null;
        setError(
          agentErrorMessage(
            "chat",
            payload?.error,
            locale,
            copy.chatUnknownError,
          ),
        );
        return;
      }
      if (!response.body) {
        setError(copy.chatUnknownError);
        return;
      }
      for await (const line of ndjsonLines(response.body)) {
        const decoded = decodeAccountChatEvent(line);
        if (decoded) applyEvent(decoded, answerId);
      }
    } catch (streamError) {
      // A deliberate stop is not a failure; the partial answer stays.
      if (!(streamError instanceof Error && streamError.name === "AbortError")) {
        setError(copy.chatUnknownError);
      }
    } finally {
      abortRef.current = null;
      setStreaming(false);
      // An answer that produced no text at all would otherwise sit in the
      // transcript as an empty bubble and be replayed as an empty message.
      setTurns((current) =>
        current.filter(
          (turn) => turn.id !== answerId || turn.content.length > 0,
        ),
      );
    }
  }

  function handleClear() {
    abortRef.current?.abort();
    setTurns([]);
    setError(null);
  }

  return (
    <div className="mt-12">
      {models.length > 1 ? (
        <div className="max-w-sm">
          <label
            htmlFor={modelFieldId}
            className={KI_LABEL}
          >
            {copy.modelLabel}
          </label>
          <select
            id={modelFieldId}
            value={model}
            onChange={(event) => setModel(event.target.value)}
            disabled={streaming}
            className={KI_INPUT}
          >
            {models.map((candidate) => (
              <option key={candidate} value={candidate}>
                {candidate}
              </option>
            ))}
          </select>
          <p className={`mt-1 ${KI_TEXT}`}>
            {copy.modelHint}
          </p>
        </div>
      ) : (
        <p className={KI_TEXT}>
          {copy.modelLabel}
          {": "}
          {model}
        </p>
      )}

      {lesson && lessonAttached ? (
        <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="text-[1.0625rem] font-bold">
            {copy.chatLessonChip(lesson.label)}
          </span>
          <button
            type="button"
            onClick={() => setLessonAttached(false)}
            className={KI_BUTTON}
          >
            {copy.chatLessonRemove}
          </button>
        </p>
      ) : null}

      <section
        aria-label={copy.chatLogLabel}
        className="mt-4 border-y border-foreground"
      >
        {turns.length === 0 ? (
          <p className={`py-6 ${KI_TEXT}`}>
            {copy.chatEmpty}
          </p>
        ) : (
          <ul>
            {turns.map((turn) => (
              <li
                key={turn.id}
                className="border-t border-hairline py-5 first:border-t-0"
              >
                <p className="text-[1.0625rem] font-bold">
                  {turn.role === "user"
                    ? copy.chatRoleUser
                    : copy.chatRoleAssistant}
                </p>
                <p className="mt-1 max-w-[65ch] whitespace-pre-wrap break-words text-[1.0625rem] leading-relaxed">
                  {turn.content}
                </p>
                {turn.tools.length > 0 ? (
                  <p className={`mt-2 ${KI_TEXT}`}>
                    {copy.chatToolUsed(turn.tools.join(", "))}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <p role="status" className={`mt-2 min-h-7 ${KI_TEXT}`}>
        {streaming ? copy.chatSending : ""}
      </p>

      {error ? (
        <p
          role="alert"
          className={`mt-2 ${KI_MESSAGE}`}
        >
          {error}
        </p>
      ) : null}
      {!hasKey ? (
        <p className={`mt-2 ${KI_TEXT}`}>
          {copy.chatNeedsKey}
        </p>
      ) : null}

      <form onSubmit={handleSend} className="mt-4">
        <label
          htmlFor={messageFieldId}
          className={KI_LABEL}
        >
          {copy.chatLabel}
        </label>
        <textarea
          id={messageFieldId}
          name="message"
          rows={3}
          value={draft}
          placeholder={copy.chatPlaceholder}
          onChange={(event) => setDraft(event.target.value)}
          disabled={!hasKey || streaming}
          className={KI_INPUT}
        />
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={!hasKey || streaming || !ready || draft.trim().length === 0}
            className={KI_BUTTON_MAIN}
          >
            {streaming ? copy.chatSending : copy.chatSend}
          </button>
          {streaming ? (
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              className={KI_BUTTON}
            >
              {copy.chatStop}
            </button>
          ) : null}
          {turns.length > 0 ? (
            <button type="button" onClick={handleClear} className={KI_BUTTON}>
              {copy.chatClear}
            </button>
          ) : null}
        </div>
      </form>

      <p className={`mt-4 ${KI_TEXT}`}>
        {copy.chatTranscriptNote}
      </p>
    </div>
  );
}
