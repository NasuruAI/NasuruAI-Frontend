"use client";

/**
 * The help chat itself: messages, the answer's quoted sources, suggested
 * questions and the ask box. Shared by the floating assistant and /ai/help.
 * A person is always one tap away on WhatsApp.
 */

import { Button } from "@/components/shadcn/ui/button";
import { Textarea } from "@/components/shadcn/ui/textarea";
import { ExternalLink, MessageCircle, Quote, RotateCcw, SendHorizontal } from "lucide-react";
import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api";
import {
  HELP_MAX_CHARS,
  type HelpCitation,
  type HelpMessage,
  lastQuestion,
  useCurrentHelpRoute,
  useHelpConversation,
  whatsappLink,
} from "@/lib/ai/help";
import { cx } from "../cx";

export const SUGGESTIONS = [
  "How much money do I need to show for a UK student visa?",
  "What is the Opportunity Card in Germany?",
  "How do I spot a fake job offer?",
  "What does the Nasuru subscription include?",
] as const;

/** A WhatsApp hand-over link styled as a button. */
export function WhatsAppButton({
  question,
  size = "sm",
  label = "Chat with a person on WhatsApp",
  className,
}: {
  question?: string;
  size?: "sm" | "default";
  label?: string;
  className?: string;
}) {
  return (
    <Button asChild size={size} variant="outline" className={className}>
      <a href={whatsappLink(question)} target="_blank" rel="noopener noreferrer">
        <MessageCircle aria-hidden className="text-success" />
        {label}
        <span className="sr-only"> (opens WhatsApp)</span>
      </a>
    </Button>
  );
}

function Citations({ citations }: { citations: readonly HelpCitation[] }) {
  if (!citations.length) return null;
  return (
    <ul className="mt-3 space-y-2" aria-label="Where this comes from">
      {citations.map((citation, index) => (
        <li key={`${citation.source_id}-${index}`} className="rounded-r-sm bg-surface p-2.5">
          <blockquote className="flex gap-2 text-body-s text-ink">
            <Quote aria-hidden className="mt-0.5 size-3.5 shrink-0 text-subtle" />
            {citation.quote}
          </blockquote>
          {citation.url.startsWith("http") ? (
            <a
              href={citation.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-caption text-accent underline underline-offset-3"
            >
              {citation.name}
              <ExternalLink aria-hidden className="size-3" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            <a
              href={citation.url}
              className="mt-1 inline-block text-caption text-accent underline underline-offset-3"
            >
              {citation.name}
            </a>
          )}
          {citation.page_changed && (
            <span className="ml-2 text-caption text-warning">The page has changed since.</span>
          )}
        </li>
      ))}
    </ul>
  );
}

function Bubble({ message, question }: { message: HelpMessage; question: string }) {
  if (message.role === "user") {
    return (
      <li className="flex justify-end">
        <p className="max-w-[85%] rounded-r-lg rounded-br-sm bg-accent px-3.5 py-2.5 text-body whitespace-pre-line text-on-accent">
          {message.text}
        </p>
      </li>
    );
  }
  if (message.kind === "answering") {
    return (
      <li className="flex">
        <p
          role="status"
          className="flex items-center gap-2 rounded-r-lg rounded-bl-sm bg-sunken px-3.5 py-2.5 text-body text-muted"
        >
          <span aria-hidden className="flex gap-1">
            <span className="size-1.5 animate-pulse rounded-full bg-subtle" />
            <span className="size-1.5 animate-pulse rounded-full bg-subtle [animation-delay:150ms]" />
            <span className="size-1.5 animate-pulse rounded-full bg-subtle [animation-delay:300ms]" />
          </span>
          Reading our verified pages…
        </p>
      </li>
    );
  }
  return (
    <li className="flex">
      <div
        className={cx(
          "max-w-[92%] rounded-r-lg rounded-bl-sm px-3.5 py-2.5",
          message.kind === "failed" ? "bg-danger-bg" : "bg-sunken",
        )}
      >
        <p className="text-body whitespace-pre-line text-ink">{message.text}</p>
        {message.partial && (
          <p className="mt-2 text-body-s text-warning">
            Part of the answer couldn&apos;t be checked against our pages, so it was left out.
          </p>
        )}
        <Citations citations={message.citations} />
        {message.offer_support && <WhatsAppButton question={question} className="mt-3" />}
      </div>
    </li>
  );
}

export function HelpChat({ className }: { className?: string }) {
  const route = useCurrentHelpRoute();
  const { conversation, send, reset } = useHelpConversation();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const messages = conversation?.messages ?? [];
  const answering = Boolean(conversation?.answering) || send.isPending;

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [messages.length, answering]);

  const ask = (text: string) => {
    const message = text.trim();
    if (!message || answering) return;
    setError("");
    send.mutate(
      { message, route },
      {
        onSuccess: () => setDraft(""),
        onError: (err: unknown) =>
          setError(err instanceof ApiError ? err.message : "We couldn't send that. Try again."),
      },
    );
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    ask(draft);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      ask(draft);
    }
  };

  return (
    <div className={cx("flex min-h-0 flex-col", className)}>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
        {messages.length === 0 ? (
          <div className="space-y-4">
            <p className="text-body text-ink">
              Ask anything about studying, working or moving abroad, or about using Nasuru. Answers
              come only from pages our researchers have checked, with the exact words quoted.
            </p>
            <ul className="space-y-2" aria-label="Suggested questions">
              {SUGGESTIONS.map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    onClick={() => ask(suggestion)}
                    disabled={answering}
                    className="w-full rounded-r-md border border-line bg-surface px-3 py-2 text-left text-body-s text-ink transition hover:border-line-strong hover:bg-sunken disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol className="space-y-3" aria-label="Conversation">
            {messages.map((message, index) => (
              <Bubble
                key={message.id}
                message={message}
                question={lastQuestion(messages.slice(0, index + 1))}
              />
            ))}
          </ol>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={submit} className="space-y-2 border-t border-line px-4 py-3">
        <label htmlFor="help-message" className="sr-only">
          Your question
        </label>
        <Textarea
          id="help-message"
          rows={2}
          maxLength={HELP_MAX_CHARS}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask a question, or type “talk to a person”"
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? "help-error" : undefined}
        />
        {error && (
          <p id="help-error" role="alert" className="text-body-s text-danger">
            {error}
          </p>
        )}
        <div className="flex items-center justify-between gap-2">
          {messages.length > 0 ? (
            <Button type="button" variant="ghost" size="sm" onClick={reset} disabled={answering}>
              <RotateCcw aria-hidden /> New chat
            </Button>
          ) : (
            <span />
          )}
          <Button
            type="submit"
            size="sm"
            loading={send.isPending}
            disabled={!draft.trim() || answering}
          >
            <SendHorizontal aria-hidden /> Send
          </Button>
        </div>
      </form>
    </div>
  );
}
