"use client";

/**
 * Help & support: a chat that answers questions about moving abroad and about
 * Nasuru, only from the pages our researchers verified, and hands over to a
 * person on WhatsApp when asked. One conversation per browser tab session.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useState } from "react";
import { CONTACT } from "@/lib/company";
import { ai, unwrap } from "./client";
import type { components } from "./schema";

type Schemas = components["schemas"];
export type HelpMessage = Schemas["HelpMessage"];
export type HelpConversation = Schemas["HelpConversation"];
export type HelpCitation = Schemas["HelpCitation"];

export const HELP_MAX_CHARS = 1000;
const STORAGE_KEY = "nasuru.help.conversation";

export const helpKeys = {
  conversation: (id: string) => ["ai", "help", id] as const,
};

/** The WhatsApp link to a person, with the question typed in for them. */
export function whatsappLink(question?: string): string {
  const text = question?.trim()
    ? `Hello Nasuru, I need help with: ${question.trim().slice(0, 300)}`
    : "Hello Nasuru, I need help.";
  return `${CONTACT.whatsappHref}?text=${encodeURIComponent(text)}`;
}

/** The last thing the person asked, so the hand-over carries it. */
export function lastQuestion(messages: readonly HelpMessage[]): string {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    if (messages[index].role === "user") return messages[index].text ?? "";
  }
  return "";
}

function readStoredId(): string | null {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeId(id: string | null) {
  try {
    if (id) window.sessionStorage.setItem(STORAGE_KEY, id);
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Private mode: the conversation just won't survive a reload.
  }
}

/**
 * The current conversation: polled every two seconds while an answer is being
 * written. A conversation that no longer exists (another account, deleted) is
 * forgotten so the next message starts a fresh one.
 */
export function useHelpConversation() {
  const client = useQueryClient();
  // The app frame only renders after the session loads in the browser, so
  // sessionStorage is always there by the time this runs.
  const [id, setId] = useState<string | null>(() =>
    typeof window === "undefined" ? null : readStoredId(),
  );

  const query = useQuery({
    queryKey: helpKeys.conversation(id ?? ""),
    queryFn: () =>
      unwrap(
        ai.GET("/api/ai/v1/help/conversations/{conversation_id}/", {
          params: { path: { conversation_id: id! } },
        }),
      ),
    enabled: Boolean(id),
    retry: false,
    refetchInterval: (q) => (q.state.data?.answering ? 2000 : false),
  });

  // A conversation we can't load is treated as none: the next message starts fresh.
  const current = query.isError ? null : id;

  const send = useMutation({
    mutationFn: (input: { message: string; route?: string }) =>
      unwrap(
        ai.POST("/api/ai/v1/help/messages/", {
          body: { message: input.message, route: input.route ?? "", conversation: current },
          headers: { "Idempotency-Key": crypto.randomUUID() },
        }),
      ),
    onSuccess: (conversation) => {
      client.setQueryData(helpKeys.conversation(conversation.id), conversation);
      storeId(conversation.id);
      setId(conversation.id);
    },
  });

  const reset = () => {
    storeId(null);
    setId(null);
    send.reset();
  };

  return { conversation: query.data, send, reset };
}

/**
 * The route the person is looking at, so "can my spouse come?" is answered for
 * that route. Route pages register it; the assistant reads it.
 */
type HelpRouteState = { route: string; setRoute: (route: string) => void };
export const HelpRouteContext = createContext<HelpRouteState>({ route: "", setRoute: () => {} });

export function useHelpRouteState(): HelpRouteState {
  const [route, setRoute] = useState("");
  return { route, setRoute };
}

/** Call on a route page: questions asked there are about this route. */
export function useHelpRoute(code: string) {
  const { setRoute } = useContext(HelpRouteContext);
  useEffect(() => {
    setRoute(code);
    return () => setRoute("");
  }, [code, setRoute]);
}

export function useCurrentHelpRoute(): string {
  return useContext(HelpRouteContext).route;
}

/** Fired by any "Ask Nasuru" button to open the assistant. */
export const OPEN_HELP_EVENT = "nasuru:open-help";
export function openHelp() {
  window.dispatchEvent(new Event(OPEN_HELP_EVENT));
}
